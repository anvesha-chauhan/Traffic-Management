import { useState, useEffect } from 'react';
import styles from './SignalLight.module.css';

const YELLOW_DURATION = 3;

export default function SignalLight({ state, label, duration, lastUpdated }) {
  const [countdown, setCountdown] = useState(null);
  const states = ['red', 'yellow', 'green'];
  const labels = { north: 'N', south: 'S', east: 'E', west: 'W' };
  const dir = (labels[label] || label).toUpperCase();

  useEffect(() => {
    if (!lastUpdated) return;
    const interval = setInterval(() => {
      const elapsed = (Date.now() - new Date(lastUpdated).getTime()) / 1000;
      if (state === 'green' && duration != null) {
        const remaining = Math.max(0, Math.ceil(duration - elapsed));
        setCountdown(remaining);
      } else if (state === 'yellow') {
        const remaining = Math.max(0, Math.ceil(YELLOW_DURATION - elapsed));
        setCountdown(remaining);
      } else {
        setCountdown(null);
      }
    }, 500);
    return () => clearInterval(interval);
  }, [state, duration, lastUpdated]);

  return (
    <div className={styles.wrapper}>
      <div className={styles.lights}>
        {states.map((s) => (
          <div
            key={s}
            className={`${styles.bulb} ${styles[s]} ${s === state ? styles.on : ''}`}
            title={s}
          />
        ))}
      </div>
      <div className={styles.info}>
        <span className={styles.direction}>{dir}</span>
        {duration != null && state === 'green' && <span className={styles.duration}>{duration}s green</span>}
        {countdown != null && countdown > 0 && (
          <span className={styles.countdown}>{countdown}s</span>
        )}
      </div>
    </div>
  );
}
