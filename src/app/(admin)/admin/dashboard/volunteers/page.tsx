import { getVolunteers } from '@/actions/dashboard';
import styles from '../admin.module.css';

export default async function VolunteersPage() {
  const { data: volunteers } = await getVolunteers();

  return (
    <div className="animate-fade-in-up">
      <div className={styles['panel-header']}>
        <h1 className={styles['panel-title']} style={{ fontSize: '28px' }}>Volunteer Management</h1>
      </div>

      <div className={`${styles.panel} stagger-1`}>
        <div style={{ overflowX: 'auto' }}>
          <table className={styles['data-table']}>
            <thead>
              <tr>
                <th>Profile</th>
                <th>Location</th>
                <th>Skills & Competencies</th>
                <th>Availability</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {(volunteers || []).map((v) => (
                <tr key={v.id} className="animate-fade-in">
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <img 
                        src={v.avatar_url || 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y'} 
                        alt="" 
                        style={{ width: '40px', height: '40px', borderRadius: '50%' }} 
                      />
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{v.full_name}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{v.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>
                    {v.location || 'Unspecified'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {(v.skills || []).length > 0 ? (
                        v.skills.map((s: string) => (
                          <span key={s} className="skill-pill">{s}</span>
                        ))
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Unassigned</span>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${v.availability === 'available' ? 'badge-low' : 'badge-medium'}`}>
                      {v.availability || 'available'}
                    </span>
                  </td>
                  <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    {new Date(v.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
              
              {(!volunteers || volunteers.length === 0) && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
                    No volunteers registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
