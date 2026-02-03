import { Link, useLocation } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import styles from './Layout.module.css';

export default function Layout({ children }) {
  const location = useLocation();
  const { connected } = useSocket();

  const nav = [
    { path: '/', label: 'Dashboard' },
    { path: '/intersections', label: 'Intersections' },
    { path: '/analytics', label: 'Analytics' },
    { path: '/logs', label: 'Logs' },
  ];

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          <span className={styles.logoIcon}>◉</span>
          Traffic Management
        </Link>
        <nav className={styles.nav}>
          {nav.map(({ path, label }) => (
            <Link
              key={path}
              to={path}
              className={path === location.pathname ? styles.navActive : styles.navLink}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className={`${styles.live} ${connected ? styles.liveOn : ''}`}>
          <span className={styles.dot} />
          {connected ? 'Live' : 'Offline'}
        </div>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
