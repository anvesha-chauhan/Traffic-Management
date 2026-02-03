import { useEffect, useState } from 'react';
import { api } from '../api/api';
import styles from './Logs.module.css';

export default function Logs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [intersectionFilter, setIntersectionFilter] = useState('');
  const [intersections, setIntersections] = useState([]);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    api.getIntersections().then(setIntersections).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = intersectionFilter ? { intersectionId: intersectionFilter, limit: 100 } : { limit: 100 };
    api
      .getLogs(params)
      .then(setLogs)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [intersectionFilter]);

  if (loading && logs.length === 0) return <div className={styles.loading}>Loading logs…</div>;
  const handleExport = () => {
    setExporting(true);
    const headers = ['Time', 'Intersection', 'Active Signal', 'State', 'Density by Lane'];
    const rows = logs.map((log) => [
      new Date(log.timestamp).toISOString(),
      log.intersectionName || '',
      log.activeSignal || '',
      log.signalState || '',
      (log.densityByLane || []).map((d) => `${d.direction}:${d.density}%`).join('; '),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `traffic-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    setExporting(false);
  };

  if (error) return <div className={styles.error}>Error: {error}</div>;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>Traffic Logs</h1>
        <div className={styles.headerActions}>
          <select
          value={intersectionFilter}
          onChange={(e) => setIntersectionFilter(e.target.value)}
          className={styles.select}
        >
          <option value="">All intersections</option>
          {intersections.map((i) => (
            <option key={i._id} value={i._id}>
              {i.name}
            </option>
          ))}
        </select>
          <button type="button" className={styles.exportBtn} onClick={handleExport} disabled={exporting || logs.length === 0}>
            {exporting ? 'Exporting…' : 'Export CSV'}
          </button>
        </div>
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Time</th>
              <th>Intersection</th>
              <th>Active signal</th>
              <th>State</th>
              <th>Density by lane</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} className={styles.empty}>
                  No logs yet. Traffic data will appear as signals run.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log._id}>
                  <td className={styles.time}>
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td>{log.intersectionName}</td>
                  <td className={styles.cap}>{log.activeSignal}</td>
                  <td>
                    <span className={styles[log.signalState] || ''}>{log.signalState || '—'}</span>
                  </td>
                  <td>
                    <div className={styles.density}>
                      {log.densityByLane?.map((d) => (
                        <span key={d.direction} className={styles.lane}>
                          {d.direction}: {d.density}% ({d.vehicleCount} v)
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
