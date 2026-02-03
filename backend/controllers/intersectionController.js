import Intersection from '../models/Intersection.js';
import TrafficLog from '../models/TrafficLog.js';
import {
  calculateGreenDuration,
  getNextSignalDirection,
  selectHighestDensityLane,
  YELLOW_DURATION,
} from '../utils/trafficLogic.js';

export const getIntersections = async (req, res) => {
  try {
    const intersections = await Intersection.find().sort({ createdAt: -1 });
    res.json(intersections);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getIntersectionById = async (req, res) => {
  try {
    const intersection = await Intersection.findById(req.params.id);
    if (!intersection) return res.status(404).json({ message: 'Intersection not found' });
    res.json(intersection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createIntersection = async (req, res) => {
  try {
    const { name, location, isAdaptive } = req.body;
    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ message: 'Name is required' });
    }
    if (!location || typeof location.lat !== 'number' || typeof location.lng !== 'number') {
      return res.status(400).json({ message: 'Valid location { lat, lng } is required' });
    }
    const defaultLanes = [
      { direction: 'north', laneId: 'N1', currentDensity: 0, vehicleCount: 0, greenDuration: 30 },
      { direction: 'south', laneId: 'S1', currentDensity: 0, vehicleCount: 0, greenDuration: 30 },
      { direction: 'east', laneId: 'E1', currentDensity: 0, vehicleCount: 0, greenDuration: 30 },
      { direction: 'west', laneId: 'W1', currentDensity: 0, vehicleCount: 0, greenDuration: 30 },
    ];
    const intersection = new Intersection({
      name: name.trim(),
      location: { lat: Number(location.lat), lng: Number(location.lng) },
      isAdaptive: isAdaptive !== false,
      lanes: Array.isArray(req.body.lanes) && req.body.lanes.length === 4 ? req.body.lanes : defaultLanes,
    });
    await intersection.save();
    res.status(201).json(intersection);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateIntersection = async (req, res) => {
  try {
    const intersection = await Intersection.findByIdAndUpdate(
      req.params.id,
      { ...req.body, lastUpdated: new Date() },
      { new: true, runValidators: true }
    );
    if (!intersection) return res.status(404).json({ message: 'Intersection not found' });
    res.json(intersection);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteIntersection = async (req, res) => {
  try {
    const intersection = await Intersection.findByIdAndDelete(req.params.id);
    if (!intersection) return res.status(404).json({ message: 'Intersection not found' });
    res.json({ message: 'Intersection deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateDensity = async (req, res) => {
  try {
    const { id } = req.params;
    const { laneUpdates } = req.body; // [{ direction, density, vehicleCount }, ...]
    const intersection = await Intersection.findById(id);
    if (!intersection) return res.status(404).json({ message: 'Intersection not found' });

    for (const update of laneUpdates) {
      const lane = intersection.lanes.find((l) => l.direction === update.direction);
      if (lane) {
        lane.currentDensity = Math.min(100, Math.max(0, update.density ?? lane.currentDensity));
        lane.vehicleCount = Math.max(0, update.vehicleCount ?? lane.vehicleCount);
        lane.greenDuration = calculateGreenDuration(lane.currentDensity, lane.vehicleCount);
      }
    }
    intersection.lastUpdated = new Date();
    await intersection.save();

    res.json(intersection);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const setSignalState = async (req, res) => {
  try {
    const { id } = req.params;
    const { activeSignal, signalState } = req.body;
    const intersection = await Intersection.findByIdAndUpdate(
      id,
      { activeSignal, signalState, lastUpdated: new Date() },
      { new: true }
    );
    if (!intersection) return res.status(404).json({ message: 'Intersection not found' });
    res.json(intersection);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getTrafficLogs = async (req, res) => {
  try {
    const { intersectionId, limit = 50 } = req.query;
    const query = intersectionId ? { intersectionId } : {};
    const limitNum = Math.min(Number(limit) || 50, 500);
    const logs = await TrafficLog.find(query).sort({ timestamp: -1 }).limit(limitNum).lean();
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const logTrafficSnapshot = async (intersection) => {
  try {
    await TrafficLog.create({
      intersectionId: intersection._id,
      intersectionName: intersection.name,
      densityByLane: intersection.lanes.map((l) => ({
        direction: l.direction,
        density: l.currentDensity,
        vehicleCount: l.vehicleCount,
      })),
      activeSignal: intersection.activeSignal,
      signalState: intersection.signalState,
    });
  } catch (err) {
    console.error('Log traffic error:', err);
  }
};

export const simulateTraffic = async (req, res) => {
  try {
    const intersection = await Intersection.findById(req.params.id);
    if (!intersection) return res.status(404).json({ message: 'Intersection not found' });
    const laneUpdates = intersection.lanes.map((lane) => {
      const density = Math.min(100, Math.max(0, lane.currentDensity + (Math.random() * 30 - 10)));
      const vehicleCount = Math.max(0, Math.round(lane.vehicleCount + (Math.random() * 4 - 2)));
      return {
        direction: lane.direction,
        density: Math.round(density * 10) / 10,
        vehicleCount,
      };
    });
    for (const update of laneUpdates) {
      const lane = intersection.lanes.find((l) => l.direction === update.direction);
      if (lane) {
        lane.currentDensity = update.density;
        lane.vehicleCount = update.vehicleCount;
        lane.greenDuration = calculateGreenDuration(lane.currentDensity, lane.vehicleCount);
      }
    }
    intersection.lastUpdated = new Date();
    await intersection.save();
    res.json(intersection);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getStats = async (req, res) => {
  try {
    const intersections = await Intersection.find().lean();
    const totalLanes = intersections.reduce((acc, i) => acc + (i.lanes?.length || 0), 0);
    const avgDensity =
      totalLanes > 0
        ? intersections.reduce(
            (acc, i) =>
              acc + (i.lanes || []).reduce((s, l) => s + (l.currentDensity ?? 0), 0),
            0
          ) / totalLanes
        : 0;
    const lastHour = new Date(Date.now() - 60 * 60 * 1000);
    const logCount = await TrafficLog.countDocuments({ timestamp: { $gte: lastHour } });
    res.json({
      totalIntersections: intersections.length,
      totalLanes,
      averageDensity: Math.round(avgDensity * 10) / 10,
      logsLastHour: logCount,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
