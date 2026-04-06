'use client';

import { useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { createIssue } from '@/actions/issues';
import styles from './admin.module.css';

export default function FieldIssueUpload() {
  const { user } = useUser();
  const [description, setDescription] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const [isGeneratingTask, setIsGeneratingTask] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleAnalyze = async () => {
    if (!description && !photoUrl) return;
    setIsAnalyzing(true);
    setAnalysis(null);

    try {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageDescription: description, imageUrl: photoUrl }),
      });
      const data = await res.json();
      if (data.success) {
        setAnalysis(data.analysis);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerateTask = async () => {
    if (!analysis || !user) return;
    setIsGeneratingTask(true);
    
    // Attempt Auto GPS (mocked if blocked)
    let lat = 0, lng = 0;
    if ("geolocation" in navigator) {
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject);
        });
        lat = pos.coords.latitude;
        lng = pos.coords.longitude;
      } catch (e) { console.log('Location not granted'); }
    }

    const formData = new FormData();
    formData.append('issue_type', analysis.issue_type);
    formData.append('category', analysis.category);
    formData.append('severity', analysis.severity);
    formData.append('description', description);
    formData.append('location_name', 'Auto-detected field location');
    formData.append('latitude', lat.toString());
    formData.append('longitude', lng.toString());
    formData.append('photo_url', photoUrl);
    formData.append('created_by', user.id);
    formData.append('priority_score', analysis.priority_score.toString());
    formData.append('people_at_risk', analysis.people_at_risk.toString());
    formData.append('ai_recommendation', analysis.recommendation);

    const res = await createIssue(formData);
    if (res.success) {
      setSuccess(true);
      setDescription('');
      setPhotoUrl('');
      setAnalysis(null);
      setTimeout(() => setSuccess(false), 3000);
    }
    setIsGeneratingTask(false);
  };

  return (
    <div className="animate-fade-in-up">
      <div className="grid-2">
        <div className={`${styles.panel} stagger-1`}>
          <div className={styles['panel-header']}>
            <h2 className={styles['panel-title']}>Field Issue Reporter</h2>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {success && (
              <div style={{ padding: '16px', background: 'rgba(0,184,148,0.1)', color: 'var(--success)', borderRadius: '8px' }}>
                Issue successfully created and pending task generation!
              </div>
            )}
            
            <div>
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Photo URL / Image Prompt</label>
              <input 
                type="text" 
                className="input" 
                placeholder="https://... or describe the image" 
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
              />
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Situation Description / Voice Note Text</label>
              <textarea 
                className="textarea" 
                placeholder="Describe what you are seeing..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <button 
              className="btn btn-primary" 
              onClick={handleAnalyze} 
              disabled={isAnalyzing || (!description && !photoUrl)}
              style={{ padding: '16px' }}
            >
              {isAnalyzing ? 'Analyzing with AI...' : '🧠 Analyze with Claude'}
            </button>
          </div>
        </div>

        <div className={`${styles.panel} stagger-2`}>
          <div className={styles['panel-header']}>
            <h2 className={styles['panel-title']}>AI Analysis Results</h2>
          </div>

          {!isAnalyzing && !analysis && (
             <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', textAlign: 'center' }}>
               Awaiting input.<br/>Fill details and analyze to see generated insights.
             </div>
          )}

          {isAnalyzing && (
            <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="animate-pulse" style={{ fontSize: '48px' }}>🧠</div>
            </div>
          )}

          {analysis && !isAnalyzing && (
            <div className="animate-scale-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <span className={`badge badge-${analysis.severity === 'critical' ? 'critical' : analysis.severity === 'high' ? 'high' : 'medium'}`}>
                  Severity: {analysis.severity.toUpperCase()}
                </span>
                <span className="badge badge-info">{analysis.category}</span>
              </div>

              <div>
                <h3 style={{ fontSize: '24px', margin: '0 0 8px 0', color: 'var(--text-primary)' }}>{analysis.issue_type}</h3>
                
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
                    <span>Priority Score</span>
                    <span style={{ fontWeight: 'bold' }}>{analysis.priority_score}/100</span>
                  </div>
                  <div className="progress-bar">
                    <div 
                      className="progress-bar-fill" 
                      style={{ 
                        width: `${analysis.priority_score}%`, 
                        background: analysis.priority_score > 80 ? 'var(--critical)' : 'var(--warning)' 
                      }} 
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                   <div style={{ background: 'var(--bg-secondary)', padding: '16px', borderRadius: '8px' }}>
                     <div style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '4px' }}>People At Risk</div>
                     <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--danger)' }}>{analysis.people_at_risk}</div>
                   </div>
                </div>

                <div style={{ background: 'rgba(108, 92, 231, 0.1)', border: '1px solid var(--border-primary)', padding: '16px', borderRadius: '8px' }}>
                  <div style={{ color: 'var(--accent-secondary)', fontSize: '12px', textTransform: 'uppercase', marginBottom: '8px', fontWeight: 'bold' }}>AI Recommendation</div>
                  <p style={{ fontSize: '14px', lineHeight: '1.6' }}>{analysis.recommendation}</p>
                </div>
              </div>

              <button 
                className="btn btn-success animate-pop-in" 
                onClick={handleGenerateTask}
                disabled={isGeneratingTask}
              >
                {isGeneratingTask ? 'Creating...' : '✅ Auto-Generate Tasks & Publish'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
