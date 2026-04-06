import { getIssues, updateIssueStatus } from '@/actions/issues';
import styles from '../admin.module.css';

export default async function LiveIssuesPage() {
  const { data: issues } = await getIssues();

  return (
    <div className="animate-fade-in-up">
      <div className={styles['panel-header']}>
        <h1 className={styles['panel-title']} style={{ fontSize: '28px' }}>Live Issue Feed</h1>
      </div>

      <div style={{ display: 'grid', gap: '20px' }}>
        {(issues || []).map((issue, index) => (
          <div key={issue.id} className={`glass-card stagger-${(index % 8) + 1}`} style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', alignItems: 'center' }}>
            
            {/* Visual Indicator */}
            <div style={{ width: '80px', height: '80px', borderRadius: '12px', background: 'var(--bg-secondary)', overflow: 'hidden', flexShrink: 0, position: 'relative' }}>
              {issue.photo_url ? (
                <img src={issue.photo_url} alt="Issue" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px' }}>
                  {issue.issue_type.includes('Fire') ? '🔥' : 
                   issue.issue_type.includes('Flood') ? '🌊' : 
                   issue.issue_type.includes('Health') ? '🏥' : '🚨'}
                </div>
              )}
            </div>

            {/* Core Info */}
            <div style={{ flex: 1, minWidth: '300px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                <span className={`badge badge-${issue.severity === 'critical' ? 'critical' : issue.severity === 'high' ? 'high' : 'medium'}`}>
                  {issue.severity.toUpperCase()}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(issue.created_at).toLocaleString()}</span>
              </div>
              
              <h3 style={{ fontSize: '18px', marginBottom: '4px', color: 'var(--text-primary)' }}>{issue.issue_type} - {issue.location_name}</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {issue.description || 'No description provided.'}
              </p>
            </div>

            {/* AI Insights & Priority */}
            <div style={{ width: '250px', background: 'var(--bg-secondary)', padding: '16px', borderRadius: '8px', borderLeft: '3px solid var(--accent-primary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                <span>AI Priority Score</span>
                <span style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>{issue.priority_score}/100</span>
              </div>
              <div className="progress-bar">
                <div 
                  className="progress-bar-fill" 
                  style={{ width: `${issue.priority_score}%`, background: issue.priority_score > 80 ? 'var(--critical)' : 'var(--accent-primary)' }} 
                />
              </div>
              <div style={{ marginTop: '12px', fontSize: '12px', color: 'var(--text-muted)' }}>
                <strong>Est. Risk:</strong> {issue.people_at_risk} people
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '150px' }}>
               <span className={`badge`} style={{ textAlign: 'center', padding: '8px', background: issue.status === 'resolved' ? 'rgba(0,184,148,0.1)' : 'rgba(255,255,255,0.05)', color: issue.status === 'resolved' ? 'var(--success)' : 'var(--text-primary)' }}>
                 Status: {issue.status.toUpperCase()}
               </span>
               {issue.status === 'open' && (
                 <button className="btn btn-primary" style={{ padding: '8px' }}>Generate Task</button>
               )}
            </div>

          </div>
        ))}
        {(!issues || issues.length === 0) && (
          <div className="panel" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
            No live issues reported.
          </div>
        )}
      </div>
    </div>
  );
}
