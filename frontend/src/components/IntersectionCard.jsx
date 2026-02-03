import { useEffect } from 'react';
import { useSocket } from '../context/SocketContext';
import SignalLight from './SignalLight';
import DensityBar from './DensityBar';
import styles from './IntersectionCard.module.css';

export default function IntersectionCard({ intersection, onUpdateDensity, onRefresh, onSimulate, onForceNext }) {
  const { socket } = useSocket();
  const activeLane = intersection.lanes?.find((l) => l.direction === intersection.activeSignal);

  useEffect(() => {
    if (!socket || !intersection._id || !onRefresh) return;
    const handler = (payload) => {
      if (String(payload.intersectionId) === String(intersection._id)) onRefresh();
    };
    socket.on('signal-update', handler);
    return () => socket.off('signal-update', handler);
  }, [socket, intersection._id, onRefresh]);

  const handleDensityChange = (direction, density, vehicleCount) => {
    const laneUpdates = [{ direction, density: Number(density), vehicleCount: Number(vehicleCount) }];
    onUpdateDensity?.(intersection._id, laneUpdates);
  };

  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.name}>{intersection.name}</h3>
        <span className={styles.location}>
          {intersection.location?.lat?.toFixed(4)}, {intersection.location?.lng?.toFixed(4)}
        </span>
      </div>
      <div className={styles.signalRow}>
        <SignalLight
          state={intersection.signalState}
          label={intersection.activeSignal}
          duration={activeLane?.greenDuration}
          lastUpdated={intersection.lastUpdated}
        />
      </div>
      <div className={styles.lanes}>
        {intersection.lanes?.map((lane) => (
          <DensityBar
            key={lane.direction}
            direction={lane.direction}
            density={lane.currentDensity}
            vehicleCount={lane.vehicleCount}
            isActive={lane.direction === intersection.activeSignal}
            onDensityChange={(density, vehicleCount) =>
              handleDensityChange(lane.direction, density, vehicleCount)
            }
          />
        ))}
      </div>
      <div className={styles.actions}>
        {onSimulate && (
          <button type="button" className={styles.actionBtn} onClick={() => onSimulate(intersection._id)}>
            Simulate traffic
          </button>
        )}
        {onForceNext && (
          <button type="button" className={styles.actionBtnPrimary} onClick={() => onForceNext(intersection._id)}>
            Force next signal
          </button>
        )}
      </div>
      <div className={styles.footer}>
        <span className={intersection.isAdaptive ? styles.adaptive : styles.fixed}>
          {intersection.isAdaptive ? 'Adaptive' : 'Fixed'} mode
        </span>
        <span className={styles.updated}>
          Updated: {new Date(intersection.lastUpdated || Date.now()).toLocaleTimeString()}
        </span>
      </div>
    </article>
  );
}
