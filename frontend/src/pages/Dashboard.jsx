import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import { api } from '../api/api';
import IntersectionCard from '../components/IntersectionCard';
import styles from './Dashboard.module.css';

export default function Dashboard() {
  const [intersections, setIntersections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const { socket, connected } = useSocket();

  const filtered = search.trim()
    ? intersections.filter((i) =>
        i.name?.toLowerCase().includes(search.trim().toLowerCase())
      )
    : intersections;

  const fetchIntersections = async () => {
    try {
      const data = await api.getIntersections();
      setIntersections(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIntersections();
  }, []);

  useEffect(() => {
    if (!socket) return;
    socket.on('signal-update', () => fetchIntersections());
    return () => socket.off('signal-update');
  }, [socket]);

  const handleUpdateDensity = async (id, laneUpdates) => {
    try {
      await api.updateDensity(id, laneUpdates);
      await fetchIntersections();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSimulate = async (id) => {
    try {
      await api.simulateTraffic(id);
      await fetchIntersections();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleForceNext = async (id) => {
    try {
      await api.forceNextSignal(id);
      await fetchIntersections();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className={styles.loading}>Loading intersections…</div>;
  if (error) return <div className={styles.error}>Error: {error}</div>;

  return (
    <div className={styles.dashboard}>
      <div className={styles.hero}>
        <h1>Traffic Management Dashboard</h1>
        <p>
          Monitor traffic density in real time. Signals adjust automatically based on density for
          smoother flow. {connected ? 'Live updates active.' : 'Reconnecting…'}
        </p>
      </div>
      <div className={styles.toolbar}>
        <input
          type="search"
          placeholder="Search intersections…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={styles.search}
        />
      </div>
      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statValue}>{intersections.length}</span>
          <span className={styles.statLabel}>Intersections</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>{connected ? 'Live' : 'Offline'}</span>
          <span className={styles.statLabel}>Status</span>
        </div>
      </div>
      <div className={styles.grid}>
        {intersections.length === 0 ? (
          <div className={styles.empty}>
            <p>No intersections yet.</p>
            <Link to="/intersections" className={styles.cta}>
              Add intersection
            </Link>
          </div>
        ) : filtered.length === 0 ? (
          <div className={styles.empty}>
            <p>No intersections match &quot;{search}&quot;.</p>
          </div>
        ) : (
          filtered.map((i) => (
            <IntersectionCard
              key={i._id}
              intersection={i}
              onUpdateDensity={handleUpdateDensity}
              onRefresh={fetchIntersections}
              onSimulate={handleSimulate}
              onForceNext={handleForceNext}
            />
          ))
        )}
      </div>
    </div>
  );
}
