import Link from 'next/link';
import { UserButton } from '@clerk/nextjs';
import styles from './user.module.css';

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={styles['user-layout']}>
      <header className={styles['user-header']}>
        <div className={styles['logo']}>
          <span className={styles['logo-icon']}>🤝</span>
          <span className={styles['logo-text']}>SevaLink</span>
        </div>
        <UserButton />
      </header>
      
      <main className={styles['user-main']}>
        {children}
      </main>

      <nav className={styles['bottom-nav']}>
        <Link href="/user/dashboard" className={styles['nav-item']}>
          <div className={styles['nav-icon']}>⚡</div>
          <span>Discover</span>
        </Link>
        <Link href="/user/dashboard/tasks" className={styles['nav-item']}>
          <div className={styles['nav-icon']}>📋</div>
          <span>My Tasks</span>
        </Link>
        <Link href="/user/dashboard/notifications" className={styles['nav-item']}>
          <div className={styles['nav-icon']}>🔔</div>
          <span>Alerts</span>
        </Link>
      </nav>
    </div>
  );
}
