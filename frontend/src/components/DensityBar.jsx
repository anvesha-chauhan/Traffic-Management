import { useState, useEffect } from 'react';
import styles from './DensityBar.module.css';

export default function DensityBar({
  direction,
  density = 0,
  vehicleCount = 0,
  isActive,
  onDensityChange,
}) {
  const [edit, setEdit] = useState(false);
  const [d, setD] = useState(String(density));
  const [v, setV] = useState(String(vehicleCount));
  const labels = { north: 'North', south: 'South', east: 'East', west: 'West' };

  useEffect(() => {
    if (!edit) {
      setD(String(density));
      setV(String(vehicleCount));
    }
  }, [density, vehicleCount, edit]);

  const handleSave = () => {
    const densityNum = Math.min(100, Math.max(0, Number(d) || 0));
    const vehicleNum = Math.max(0, Number(v) || 0);
    setD(String(densityNum));
    setV(String(vehicleNum));
    onDensityChange?.(densityNum, vehicleNum);
    setEdit(false);
  };

  const level =
    (density ?? 0) <= 33 ? 'low' : (density ?? 0) <= 66 ? 'medium' : 'high';

  return (
    <div className={`${styles.row} ${isActive ? styles.active : ''}`}>
      <span className={styles.label}>{labels[direction] || direction}</span>
      <div className={styles.barWrap}>
        <div
          className={`${styles.bar} ${styles[level]}`}
          style={{ width: `${Math.min(100, density ?? 0)}%` }}
        />
      </div>
      <span className={styles.value}>{density ?? 0}%</span>
      <span className={styles.count}>{vehicleCount ?? 0} vehicles</span>
      {onDensityChange && (
        <>
          {!edit ? (
            <button
              type="button"
              className={styles.editBtn}
              onClick={() => setEdit(true)}
              aria-label="Edit density"
            >
              Edit
            </button>
          ) : (
            <div className={styles.editForm}>
              <input
                type="number"
                min="0"
                max="100"
                value={d}
                onChange={(e) => setD(e.target.value)}
                placeholder="Density %"
                className={styles.input}
              />
              <input
                type="number"
                min="0"
                value={v}
                onChange={(e) => setV(e.target.value)}
                placeholder="Vehicles"
                className={styles.input}
              />
              <button type="button" className={styles.saveBtn} onClick={handleSave}>
                Save
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
