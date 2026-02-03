import 'dotenv/config';
import mongoose from 'mongoose';
import Intersection from '../models/Intersection.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/traffic_management';

const sampleIntersections = [
  {
    name: 'Main Street & 5th Avenue',
    location: { lat: 28.6139, lng: 77.209 },
    lanes: [
      { direction: 'north', laneId: 'N1', currentDensity: 25, vehicleCount: 5, greenDuration: 25 },
      { direction: 'south', laneId: 'S1', currentDensity: 40, vehicleCount: 8, greenDuration: 35 },
      { direction: 'east', laneId: 'E1', currentDensity: 60, vehicleCount: 12, greenDuration: 45 },
      { direction: 'west', laneId: 'W1', currentDensity: 15, vehicleCount: 3, greenDuration: 18 },
    ],
    activeSignal: 'east',
    signalState: 'green',
    isAdaptive: true,
  },
  {
    name: 'Central Square',
    location: { lat: 28.62, lng: 77.22 },
    lanes: [
      { direction: 'north', laneId: 'N1', currentDensity: 70, vehicleCount: 14, greenDuration: 55 },
      { direction: 'south', laneId: 'S1', currentDensity: 55, vehicleCount: 11, greenDuration: 42 },
      { direction: 'east', laneId: 'E1', currentDensity: 30, vehicleCount: 6, greenDuration: 28 },
      { direction: 'west', laneId: 'W1', currentDensity: 45, vehicleCount: 9, greenDuration: 38 },
    ],
    activeSignal: 'north',
    signalState: 'red',
    isAdaptive: true,
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');
    const existing = await Intersection.countDocuments();
    if (existing > 0) {
      console.log('Database already has intersections. Skipping seed.');
      process.exit(0);
      return;
    }
    await Intersection.insertMany(sampleIntersections);
    console.log('Seeded', sampleIntersections.length, 'intersections');
  } catch (err) {
    console.error(err);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
