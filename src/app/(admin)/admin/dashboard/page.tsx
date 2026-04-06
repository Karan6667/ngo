import { getDashboardMetrics, getVolunteers } from '@/actions/dashboard';
import styles from './admin.module.css';

export default async function AdminDashboardOverview() {
  const metrics = await getDashboardMetrics();
  const { data: volunteers } = await getVolunteers();

  return (
    <div className="animate-fade-in-up">
      <div className={styles['metrics-grid']}>
        <div className={`${styles['metric-card']} glass-card stagger-1`}>
          <div className={styles['metric-label']}>Active Issues</div>
          <div className={styles['metric-value']}>{metrics.activeIssues}</div>
        </div>
        <div className={`${styles['metric-card']} glass-card stagger-2`}>
          <div className={styles['metric-label']}>Tasks in Progress</div>
          <div className={styles['metric-value']}>{metrics.activeTasks}</div>
        </div>
        <div className={`${styles['metric-card']} glass-card stagger-3`}>
          <div className={styles['metric-label']}>Available Volunteers</div>
          <div className={styles['metric-value']}>{metrics.totalVolunteers}</div>
        </div>
        <div className={`${styles['metric-card']} glass-card stagger-4`}>
          <div className={styles['metric-label']}>Resolution Rate</div>
          <div className={styles['metric-value']}>{metrics.resolutionRate}%</div>
        </div>
      </div>

      <div className="grid-2">
        <div className={`${styles.panel} stagger-5`}>
          <div className={styles['panel-header']}>
            <h2 className={styles['panel-title']}>Recent Volunteers</h2>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className={styles['data-table']}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Skills</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(volunteers || []).slice(0, 5).map((v) => (
                  <tr key={v.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {v.avatar_url && (
                          <img src={v.avatar_url} alt="" style={{ width: '24px', height: '24px', borderRadius: '50%' }} />
                        )}
                        {v.full_name}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                        {(v.skills || []).slice(0, 2).map((s: string) => (
                          <span key={s} className="skill-pill">{s}</span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${v.availability === 'available' ? 'badge-low' : 'badge-medium'}`}>
                        {v.availability}
                      </span>
                    </td>
                  </tr>
                ))}
                {(!volunteers || volunteers.length === 0) && (
                  <tr>
                    <td colSpan={3} style={{ textAlign: 'center', padding: '24px' }}>No volunteers yet</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className={`${styles.panel} stagger-6`}>
           <div className={styles['panel-header']}>
            <h2 className={styles['panel-title']}>System Status</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'var(--bg-secondary)', borderRadius: '8px' }}>
               <span>Database</span>
               <span className="badge badge-low">Online</span>
             </div>
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'var(--bg-secondary)', borderRadius: '8px' }}>
               <span>AI Vision Engine</span>
               <span className="badge badge-low">Operational</span>
             </div>
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'var(--bg-secondary)', borderRadius: '8px' }}>
               <span>Predictive Model</span>
               <span className="badge badge-low">Synced</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
