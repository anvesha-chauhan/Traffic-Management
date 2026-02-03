/**
 * Adaptive traffic signal logic based on real-time density.
 * Green duration is proportional to traffic density (min 10s, max 90s).
 */

const MIN_GREEN = 10;
const MAX_GREEN = 90;
const YELLOW_DURATION = 3;

export function calculateGreenDuration(density, vehicleCount) {
  // Base duration on density (0-100) and vehicle count
  const densityFactor = density / 100;
  const countFactor = Math.min(vehicleCount / 20, 1);
  const combined = (densityFactor * 0.6 + countFactor * 0.4);
  const duration = Math.round(MIN_GREEN + combined * (MAX_GREEN - MIN_GREEN));
  return Math.min(Math.max(duration, MIN_GREEN), MAX_GREEN);
}

export function getNextSignalDirection(intersection) {
  if (!intersection.lanes || intersection.lanes.length === 0) return 'north';
  
  const currentIndex = intersection.lanes.findIndex(
    (l) => l.direction === intersection.activeSignal
  );
  const nextIndex = (currentIndex + 1) % intersection.lanes.length;
  return intersection.lanes[nextIndex].direction;
}

export function selectHighestDensityLane(lanes) {
  if (!lanes || lanes.length === 0) return null;
  return lanes.reduce((max, lane) =>
    (lane.currentDensity > max.currentDensity ? lane : max)
  );
}

export { MIN_GREEN, MAX_GREEN, YELLOW_DURATION };
