import Link from 'next/link';
import { UserButton } from '@clerk/nextjs';
import styles from './admin.module.css';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={styles['admin-layout']}>
      <aside className={styles['admin-sidebar']}>
        <div className={styles['sidebar-header']}>
          <div className={styles['logo-icon']}>🛡️</div>
          <span className={styles['logo-text']}>Command Center</span>
        </div>
        
        <nav className={styles['sidebar-nav']}>
          <Link href="/admin/dashboard" className={styles['nav-link']}>
            📊 Overview
          </Link>
          <Link href="/admin/dashboard/issues" className={styles['nav-link']}>
            🚨 Live Issues
          </Link>
          <Link href="/admin/dashboard/upload" className={styles['nav-link']}>
            📸 Upload Field Issue
          </Link>
          <Link href="/admin/dashboard/heatmap" className={styles['nav-link']}>
            🔮 Predictive Heatmap
          </Link>
          <Link href="/admin/dashboard/volunteers" className={styles['nav-link']}>
            👥 Volunteers
          </Link>
        </nav>
      </aside>

      <main className={styles['admin-main']}>
        <header className={styles['admin-header']}>
          <h1 className={styles['header-title']}>Admin Dashboard</h1>
          <UserButton />
        </header>
        <div className={styles['admin-content']}>
          {children}
        </div>
      </main>
    </div>
  );
}
