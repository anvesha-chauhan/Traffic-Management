import { useState } from 'react';
import styles from './AddIntersectionModal.module.css';

export default function AddIntersectionModal({ open, onClose, onSubmit }) {
  const [name, setName] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [isAdaptive, setIsAdaptive] = useState(true);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const latNum = parseFloat(lat);
    const lngNum = parseFloat(lng);
    if (!name.trim()) {
      setError('Name is required');
      return;
    }
    if (isNaN(latNum) || isNaN(lngNum)) {
      setError('Valid lat/lng required');
      return;
    }
    try {
      await onSubmit({
        name: name.trim(),
        location: { lat: latNum, lng: lngNum },
        isAdaptive,
      });
      setName('');
      setLat('');
      setLng('');
      setIsAdaptive(true);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to create');
    }
  };

  if (!open) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>Add intersection</h2>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className={styles.error}>{error}</div>}
          <label>
            Name
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Main & 5th"
              className={styles.input}
            />
          </label>
          <div className={styles.row}>
            <label>
              Latitude
              <input
                type="text"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                placeholder="e.g. 28.6139"
                className={styles.input}
              />
            </label>
            <label>
              Longitude
              <input
                type="text"
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                placeholder="e.g. 77.2090"
                className={styles.input}
              />
            </label>
          </div>
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={isAdaptive}
              onChange={(e) => setIsAdaptive(e.target.checked)}
            />
            Adaptive mode (signals adjust by density)
          </label>
          <div className={styles.actions}>
            <button type="button" className={styles.cancel} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className={styles.submit}>
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
