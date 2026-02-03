import { useEffect, useState } from 'react';
import { api } from '../api/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import styles from './Analytics.module.css';

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [intersections, setIntersections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([api.getStats(), api.getIntersections()])
      .then(([s, i]) => {
        setStats(s);
        setIntersections(i);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className={styles.loading}>Loading analytics…</div>;
  if (error) return <div className={styles.error}>Error: {error}</div>;

  const laneData = intersections.flatMap((i) =>
    (i.lanes || []).map((l) => ({
      name: `${i.name} (${l.direction})`,
      density: l.currentDensity ?? 0,
      vehicles: l.vehicleCount ?? 0,
    }))
  ).slice(0, 12);

  const signalData = [
    { name: 'Green', value: intersections.filter((i) => i.signalState === 'green').length, color: '#22c55e' },
    { name: 'Yellow', value: intersections.filter((i) => i.signalState === 'yellow').length, color: '#eab308' },
    { name: 'Red', value: intersections.filter((i) => i.signalState === 'red').length, color: '#ef4444' },
  ].filter((d) => d.value > 0);

  return (
    <div className={styles.page}>
      <h1>Analytics</h1>
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <span className={styles.statValue}>{stats?.totalIntersections ?? 0}</span>
          <span className={styles.statLabel}>Intersections</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statValue}>{stats?.totalLanes ?? 0}</span>
          <span className={styles.statLabel}>Total Lanes</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statValue}>{stats?.averageDensity ?? 0}%</span>
          <span className={styles.statLabel}>Avg Density</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statValue}>{stats?.logsLastHour ?? 0}</span>
          <span className={styles.statLabel}>Logs (1h)</span>
        </div>
      </div>
      <div className={styles.charts}>
        {laneData.length > 0 && (
          <div className={styles.chartCard}>
            <h2>Density by Lane</h2>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={laneData} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-25} textAnchor="end" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="density" fill="var(--accent)" name="Density %" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
        {signalData.length > 0 && (
          <div className={styles.chartCard}>
            <h2>Current Signal States</h2>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={signalData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {signalData.map((entry, i) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
      {laneData.length === 0 && signalData.length === 0 && (
        <p className={styles.empty}>Add intersections and run signals to see analytics.</p>
      )}
    </div>
  );
}
