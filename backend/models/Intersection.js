import mongoose from 'mongoose';

const laneSchema = new mongoose.Schema({
  direction: { type: String, enum: ['north', 'south', 'east', 'west'], required: true },
  laneId: { type: String, required: true },
  currentDensity: { type: Number, default: 0, min: 0, max: 100 },
  vehicleCount: { type: Number, default: 0 },
  greenDuration: { type: Number, default: 30, min: 10, max: 120 },
});

const intersectionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  lanes: [laneSchema],
  activeSignal: { type: String, enum: ['north', 'south', 'east', 'west'], default: 'north' },
  signalState: { type: String, enum: ['green', 'yellow', 'red'], default: 'red' },
  lastUpdated: { type: Date, default: Date.now },
  isAdaptive: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.model('Intersection', intersectionSchema);
