import { getPredictions } from '@/actions/predictions';
import { supabaseAdmin } from '@/lib/supabase/server';
import styles from '../admin.module.css';

export default async function HeatmapPage() {
  const { data: predictions } = await getPredictions();
  
  // Create 8x8 grid map
  const gridMap = new Map();
  if (predictions) {
    predictions.forEach(p => {
      gridMap.set(`${p.grid_row}-${p.grid_col}`, p);
    });
  }

  const cells = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      cells.push({ row: r, col: c });
    }
  }

  // Get active issues for mapping
  const { data: issues } = await supabaseAdmin.from('issues').select('latitude, longitude, issue_type, priority_score').in('status', ['open', 'assigned', 'in_progress']);

  return (
    <div className="animate-fade-in-up">
      <div className={styles['panel-header']}>
        <h1 className={styles['panel-title']} style={{ fontSize: '28px' }}>Predictive Risk Heatmap</h1>
      </div>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
        AI-generated forecast for the next 14 days based on historical issue patterns, topography, and real-time inputs.
      </p>

      <div className="grid-2">
        <div className={`${styles.panel} stagger-1`}>
          <div className={styles['heatmap-container']}>
            {cells.map((cell) => {
              const p = gridMap.get(`${cell.row}-${cell.col}`);
              const riskClass = p ? `risk-${p.risk_level}` : 'risk-none';
              
              return (
                <div 
                  key={`${cell.row}-${cell.col}`} 
                  className={`${styles['heatmap-cell']} ${styles[riskClass]} animate-pop-in`}
                  style={{ animationDelay: `${(cell.row * 8 + cell.col) * 0.01}s` }}
                >
                  {p && (
                    <div className={styles['cell-info']}>
                      <div style={{ fontWeight: 'bold', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px', marginBottom: '8px', color: 'var(--text-primary)' }}>
                        {p.area}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span>Risk Type:</span> <span style={{ color: 'var(--text-primary)' }}>{p.risk_type}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span>Forecast:</span> 
                          <span style={{ 
                            color: p.risk_level === 'critical' ? 'var(--critical)' : p.risk_level === 'high' ? 'var(--danger)' : 'var(--warning)',
                            textTransform: 'uppercase',
                            fontWeight: 'bold'
                          }}>{p.risk_level}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span>Confidence:</span> <span>{Math.round((p.confidence_score || 0) * 100)}%</span>
                        </div>
                        <p style={{ marginTop: '8px', fontSize: '12px', lineHeight: '1.4' }}>{p.description}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginTop: '24px', fontSize: '12px', color: 'var(--text-secondary)' }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><div style={{ width: '12px', height: '12px', background: 'rgba(214, 48, 49, 0.3)', border: '1px solid var(--critical)' }}></div> Critical</div>
             <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><div style={{ width: '12px', height: '12px', background: 'rgba(225, 112, 85, 0.2)', border: '1px solid var(--danger)' }}></div> High</div>
             <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><div style={{ width: '12px', height: '12px', background: 'rgba(253, 203, 110, 0.2)', border: '1px solid var(--warning)' }}></div> Medium</div>
             <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><div style={{ width: '12px', height: '12px', background: 'rgba(0, 184, 148, 0.2)', border: '1px solid var(--success)' }}></div> Low</div>
          </div>
        </div>

        <div className={`${styles.panel} stagger-2`} style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 className={styles['panel-title']} style={{ marginBottom: '24px' }}>AI Insights</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
            <div className="glass-card" style={{ padding: '16px', borderLeft: '4px solid var(--critical)' }}>
              <h4 style={{ color: 'var(--text-primary)', marginBottom: '4px' }}>Imminent Risk: Sector F1 & B1</h4>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Historic patterns indicate a 96% probability of industrial hazards in these nodes within 24 hours.</p>
            </div>
            <div className="glass-card" style={{ padding: '16px', borderLeft: '4px solid var(--danger)' }}>
              <h4 style={{ color: 'var(--text-primary)', marginBottom: '4px' }}>Flood Pattern Developing</h4>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Rising water tables across Row 3 suggest preventative sandbagging is required in Sectors D1-D2.</p>
            </div>
            <div className="glass-card" style={{ padding: '16px', borderLeft: '4px solid var(--warning)' }}>
              <h4 style={{ color: 'var(--text-primary)', marginBottom: '4px' }}>Resource Reallocation</h4>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Suggest moving 30% of idle volunteers from Sector H to Sector F ahead of predicted high-risk window.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
