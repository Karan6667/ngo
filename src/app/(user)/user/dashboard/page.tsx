'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { motion, useMotionValue, useTransform, AnimatePresence } from 'framer-motion';
import { getAvailableTasks } from '@/actions/tasks';
import { recordSwipeDecision } from '@/actions/matches';
import styles from './user.module.css';

export default function SwipeTinderInterface() {
  const { user } = useUser();
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Motion values for the top card
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-30, 30]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);
  
  // Stamps opacity depending on drag amount
  const successOpacity = useTransform(x, [50, 150], [0, 1]);
  const dangerOpacity = useTransform(x, [-50, -150], [0, 1]);

  useEffect(() => {
    if (user?.id) {
      loadTasks();
    }
  }, [user]);

  async function loadTasks() {
    if (!user?.id) return;
    setLoading(true);
    const { data } = await getAvailableTasks(user.id);
    setTasks(data || []);
    setLoading(false);
  }

  const handleDragEnd = async (event: any, info: any) => {
    const swipeThreshold = 100;
    const isRightSwipe = info.offset.x > swipeThreshold;
    const isLeftSwipe = info.offset.x < -swipeThreshold;

    if (isRightSwipe || isLeftSwipe) {
       const task = tasks[0];
       const decision = isRightSwipe ? 'accepted' : 'skipped';
       
       // Handle UI optimistcally
       setTasks((prev) => prev.slice(1));

       // Send to backend
       if (user?.id) {
         await recordSwipeDecision({
           volunteer_id: user.id,
           task_id: task.id,
           decision
         });
       }
    }
  };

  const manualSwipe = async (dir: 'left' | 'right') => {
    if (tasks.length === 0) return;
    
    // Simple mock animation/timeout for button click before state update
    const task = tasks[0];
    const decision = dir === 'right' ? 'accepted' : 'skipped';
    
    setTasks((prev) => prev.slice(1));

    if (user?.id) {
      await recordSwipeDecision({
        volunteer_id: user.id,
        task_id: task.id,
        decision
      });
    }
  };

  if (loading) return <div className={styles['swipe-container']}><div className="animate-pulse">Locating tasks near you...</div></div>;

  return (
    <div className="animate-fade-in-up">
      <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '24px' }}>Discover Missions</h1>
      
      <div className={styles['swipe-container']}>
        {tasks.length === 0 ? (
          <div className="glass-card" style={{ textAlign: 'center', padding: '40px' }}>
             <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎉</div>
             <h3>You're all caught up!</h3>
             <p style={{ color: 'var(--text-secondary)' }}>No new tasks in your area right now. Rest well.</p>
             <button onClick={loadTasks} className="btn btn-ghost" style={{ marginTop: '24px' }}>Refresh</button>
          </div>
        ) : (
          <AnimatePresence>
            {tasks.map((task, index) => {
              const isTop = index === 0;
              
              if (index > 2) return null; // Only render top 3 for performance

              return (
                <motion.div
                  key={task.id}
                  className={styles['swipe-card']}
                  style={{
                    x: isTop ? x : 0,
                    rotate: isTop ? rotate : 0,
                    opacity: isTop ? opacity : 1 - (index * 0.1),
                    scale: 1 - (index * 0.05),
                    zIndex: tasks.length - index,
                    backgroundImage: `url(${task.issues?.photo_url || 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&auto=format&fit=crop'})`,
                  }}
                  drag={isTop ? 'x' : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  onDragEnd={isTop ? handleDragEnd : undefined}
                >
                  {isTop && (
                    <>
                      <motion.div className={`${styles.stamp} ${styles['stamp-join']}`} style={{ opacity: successOpacity }}>
                        JOIN
                      </motion.div>
                      <motion.div className={`${styles.stamp} ${styles['stamp-skip']}`} style={{ opacity: dangerOpacity }}>
                        SKIP
                      </motion.div>
                    </>
                  )}

                  <div className={styles['swipe-card-content']}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <span className="badge badge-critical">{task.urgency_level.toUpperCase()}</span>
                      <span className="badge badge-info">{task.issues?.issue_type}</span>
                    </div>
                    
                    <h2 style={{ fontSize: '24px', fontWeight: 700, color: 'white', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
                      {task.title}
                    </h2>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#e2e8f0', fontSize: '14px' }}>
                      <span>📍 {task.location_name || 'Near you'}</span>
                    </div>
                    
                    <p style={{ color: 'white', fontSize: '14px', marginTop: '8px', opacity: 0.9, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {task.description}
                    </p>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px', fontSize: '13px', color: '#cbd5e1' }}>
                       <span>👥 Volunteers Needed:</span>
                       <span style={{ fontWeight: 'bold', color: 'white' }}>{task.volunteers_assigned}/{task.volunteers_needed}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}

        {tasks.length > 0 && (
          <div className={styles['swipe-actions']}>
            <button className={`${styles['action-btn']} ${styles['btn-skip']}`} onClick={() => manualSwipe('left')}>
              ✕
            </button>
            <button className={`${styles['action-btn']} ${styles['btn-accept']}`} onClick={() => manualSwipe('right')}>
              ♥
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
