import mongoose from 'mongoose';

const trafficLogSchema = new mongoose.Schema({
  intersectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Intersection', required: true },
  intersectionName: { type: String, required: true },
  densityByLane: [{
    direction: String,
    density: Number,
    vehicleCount: Number,
  }],
  activeSignal: { type: String },
  signalState: { type: String },
  timestamp: { type: Date, default: Date.now },
});

export default mongoose.model('TrafficLog', trafficLogSchema);
