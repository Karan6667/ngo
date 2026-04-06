'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { getVolunteerMatches } from '@/actions/matches';
import { submitFeedback } from '@/actions/feedback';
import styles from '../user.module.css';

export default function MyTasksPage() {
  const { user } = useUser();
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Feedback state
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [afterPhoto, setAfterPhoto] = useState('');
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user?.id) {
      loadTasks();
    }
  }, [user]);

  async function loadTasks() {
    if (!user?.id) return;
    setLoading(true);
    const { data } = await getVolunteerMatches(user.id);
    setMatches(data || []);
    setLoading(false);
  }

  const handleSubmitCompletion = async () => {
    if (!selectedTask || !user?.id) return;
    setIsSubmitting(true);
    
    // Auto-update match details (feedback/completion is handled in generic tasks/feedback scope normally, simulating action here)
    const res = await submitFeedback({
      task_id: selectedTask.task_id,
      volunteer_id: user.id,
      after_photo: afterPhoto,
      completion_status: 'completed',
      rating,
      comments
    });

    if (res.success) {
      setSelectedTask(null);
      await loadTasks(); // Refresh list to show task as completed
    }
    
    setIsSubmitting(false);
  };

  return (
    <div className="animate-fade-in-up">
      <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '24px' }}>My Missions</h1>

      {loading ? (
        <div className="animate-pulse">Loading your active missions...</div>
      ) : matches.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '40px', marginBottom: '16px' }}>🎯</div>
          You have no active missions. Check the Discover tab!
        </div>
      ) : (
        <div>
          {matches.map((match, idx) => {
            const task = match.tasks;
            const isCompleted = task?.status === 'completed';
            
            return (
               <div key={match.id} className={`${styles['task-card']} stagger-${(idx % 8) + 1}`}>
                 <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                   <span className={`badge ${isCompleted ? 'badge-low' : 'badge-medium'}`}>
                     {isCompleted ? 'COMPLETED ✅' : 'IN PROGRESS'}
                   </span>
                   <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                     {task?.location_name || 'Field Location'}
                   </span>
                 </div>
                 
                 <h2 style={{ fontSize: '18px', color: 'var(--text-primary)', marginBottom: '8px' }}>{task?.title}</h2>
                 <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                   {task?.description}
                 </p>
                 
                 {!isCompleted && !selectedTask && (
                   <button 
                     className="btn btn-success" 
                     style={{ width: '100%' }}
                     onClick={() => setSelectedTask(match)}
                   >
                     📸 Mark as Completed
                   </button>
                 )}
                 
                 {/* Proof of Completion UI */}
                 {selectedTask?.id === match.id && (
                   <div className="animate-scale-in" style={{ background: 'var(--bg-secondary)', padding: '16px', borderRadius: '12px', marginTop: '16px', border: '1px solid var(--border-subtle)' }}>
                     <h3 style={{ fontSize: '16px', marginBottom: '16px', color: 'var(--accent-secondary)' }}>Submit Proof of Completion</h3>
                     
                     <div style={{ marginBottom: '12px' }}>
                       <label style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px', display: 'block' }}>After Photo URL (Optional)</label>
                       <input 
                         className="input" 
                         value={afterPhoto} 
                         onChange={e => setAfterPhoto(e.target.value)} 
                         placeholder="https://..." 
                       />
                     </div>
                     
                     <div style={{ marginBottom: '12px' }}>
                       <label style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px', display: 'block' }}>Field Notes</label>
                       <textarea 
                         className="textarea" 
                         value={comments} 
                         onChange={e => setComments(e.target.value)} 
                         placeholder="What went well? Any issues?" 
                         style={{ minHeight: '60px' }}
                       />
                     </div>
                     
                     <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                       <button 
                         className="btn btn-ghost" 
                         style={{ flex: 1 }} 
                         onClick={() => setSelectedTask(null)}
                       >
                         Cancel
                       </button>
                       <button 
                         className="btn btn-primary" 
                         style={{ flex: 2 }} 
                         onClick={handleSubmitCompletion}
                         disabled={isSubmitting}
                       >
                         {isSubmitting ? 'Submitting...' : 'Submit Report'}
                       </button>
                     </div>
                   </div>
                 )}
               </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
