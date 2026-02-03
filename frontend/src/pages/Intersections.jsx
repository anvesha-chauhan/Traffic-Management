import { useEffect, useState } from 'react';
import { api } from '../api/api';
import IntersectionCard from '../components/IntersectionCard';
import AddIntersectionModal from '../components/AddIntersectionModal';
import styles from './Intersections.module.css';

export default function Intersections() {
  const [intersections, setIntersections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');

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

  const handleCreate = async (body) => {
    try {
      await api.createIntersection(body);
      setModalOpen(false);
      await fetchIntersections();
    } catch (err) {
      throw new Error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this intersection?')) return;
    try {
      await api.deleteIntersection(id);
      await fetchIntersections();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className={styles.loading}>Loading…</div>;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>Intersections</h1>
        <div className={styles.headerActions}>
          <input
            type="search"
            placeholder="Search…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={styles.search}
          />
          <button className={styles.addBtn} onClick={() => setModalOpen(true)}>
            + Add intersection
          </button>
        </div>
      </div>
      {error && <div className={styles.error}>{error}</div>}
      <div className={styles.grid}>
        {filtered.map((i) => (
          <div key={i._id} className={styles.cardWrap}>
            <IntersectionCard
              intersection={i}
              onUpdateDensity={handleUpdateDensity}
              onRefresh={fetchIntersections}
              onSimulate={handleSimulate}
              onForceNext={handleForceNext}
            />
            <button
              type="button"
              className={styles.delBtn}
              onClick={() => handleDelete(i._id)}
              aria-label="Delete"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
      <AddIntersectionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreate}
      />
    </div>
  );
}
