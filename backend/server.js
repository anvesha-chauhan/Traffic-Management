import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import connectDB from './config/db.js';
import intersectionRoutes from './routes/intersectionRoutes.js';
import Intersection from './models/Intersection.js';
import { getNextSignalDirection, selectHighestDensityLane, YELLOW_DURATION } from './utils/trafficLogic.js';
import { logTrafficSnapshot } from './controllers/intersectionController.js';

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173', methods: ['GET', 'POST'] },
});

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());
app.use('/api/intersections', intersectionRoutes);

app.post('/api/intersections/:id/force-next', async (req, res) => {
  try {
    const intersection = await Intersection.findById(req.params.id);
    if (!intersection) return res.status(404).json({ message: 'Intersection not found' });
    const nextDirection = intersection.isAdaptive
      ? (selectHighestDensityLane(intersection.lanes)?.direction || getNextSignalDirection(intersection))
      : getNextSignalDirection(intersection);
    intersection.activeSignal = nextDirection;
    intersection.signalState = 'green';
    intersection.lastUpdated = new Date();
    await intersection.save();
    await logTrafficSnapshot(intersection);
    clearTimers(req.params.id);
    startSignalCycle(req.params.id);
    io.emit('signal-update', { intersectionId: String(req.params.id), intersection: intersection.toObject() });
    res.json(intersection);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'Traffic Management API' }));

// Real-time signal cycle simulation per intersection
const signalTimers = new Map(); // { green, yellow, red }

function clearTimers(intersectionId) {
  const timers = signalTimers.get(intersectionId);
  if (timers) {
    if (timers.green) clearTimeout(timers.green);
    if (timers.yellow) clearTimeout(timers.yellow);
    if (timers.red) clearTimeout(timers.red);
    signalTimers.delete(intersectionId);
  }
}

function startSignalCycle(intersectionId) {
  if (signalTimers.get(intersectionId)) return;
  runCycle(intersectionId);
}

async function runCycle(intersectionId) {
  const intersection = await Intersection.findById(intersectionId);
  if (!intersection) {
    clearTimers(intersectionId);
    return;
  }
  const lane = intersection.lanes?.find((l) => l.direction === intersection.activeSignal);
  const greenDuration = (lane?.greenDuration || 30) * 1000;

  intersection.signalState = 'green';
  intersection.lastUpdated = new Date();
  await intersection.save();
  await logTrafficSnapshot(intersection);
  io.emit('signal-update', { intersectionId: String(intersectionId), intersection: intersection.toObject() });

  const greenT = setTimeout(async () => {
    const doc = await Intersection.findById(intersectionId);
    if (!doc) { clearTimers(intersectionId); return; }
    doc.signalState = 'yellow';
    doc.lastUpdated = new Date();
    await doc.save();
    io.emit('signal-update', { intersectionId: String(intersectionId), intersection: doc.toObject() });

    const yellowT = setTimeout(async () => {
      const fresh = await Intersection.findById(intersectionId);
      if (!fresh) { clearTimers(intersectionId); return; }
      const nextDirection = fresh.isAdaptive
        ? (selectHighestDensityLane(fresh.lanes)?.direction || getNextSignalDirection(fresh))
        : getNextSignalDirection(fresh);
      fresh.activeSignal = nextDirection;
      fresh.signalState = 'red';
      fresh.lastUpdated = new Date();
      await fresh.save();
      io.emit('signal-update', { intersectionId: String(intersectionId), intersection: fresh.toObject() });

      const redT = setTimeout(() => runCycle(intersectionId), 1000);
      const timers = signalTimers.get(intersectionId) || {};
      timers.red = redT;
      signalTimers.set(intersectionId, timers);
    }, YELLOW_DURATION * 1000);
    const timers = signalTimers.get(intersectionId) || {};
    timers.yellow = yellowT;
    signalTimers.set(intersectionId, timers);
  }, greenDuration);
  signalTimers.set(intersectionId, { green: greenT });
}

function stopSignalCycle(intersectionId) {
  clearTimers(intersectionId);
}

io.on('connection', (socket) => {
  socket.emit('connected', { message: 'Connected to Traffic Management real-time feed' });

  socket.on('start-cycle', (intersectionId) => {
    startSignalCycle(intersectionId);
  });
  socket.on('stop-cycle', (intersectionId) => {
    stopSignalCycle(intersectionId);
  });
});

// Start cycles for all intersections on server start
Intersection.find().then((intersections) => {
  intersections.forEach((i) => startSignalCycle(i._id.toString()));
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  connectDB();
});
