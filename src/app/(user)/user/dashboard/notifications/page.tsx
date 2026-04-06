'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { getNotifications, markAllNotificationsRead } from '@/actions/notifications';
import { supabase } from '@/lib/supabase/client';
import styles from '../user.module.css';

export default function NotificationsPage() {
  const { user } = useUser();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      loadNotifications();
      
      // Mark read when opening the page
      markAllNotificationsRead(user.id);
      
      // Real-time subscription
      const channel = supabase
        .channel('public:notifications')
        .on('postgres_changes', { 
            event: 'INSERT', 
            schema: 'public', 
            table: 'notifications',
            filter: `recipient_id=eq.${user.id}`
          }, 
          (payload) => {
            setNotifications((prev) => [payload.new, ...prev]);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user]);

  async function loadNotifications() {
    if (!user?.id) return;
    setLoading(true);
    const { data } = await getNotifications(user.id);
    setNotifications(data || []);
    setLoading(false);
  }

  const getIconForType = (type: string) => {
    switch(type) {
      case 'task_assignment': return '🎯';
      case 'team_update': return '👥';
      case 'completion': return '✅';
      case 'alert': return '🚨';
      default: return '📢';
    }
  };

  return (
    <div className="animate-fade-in-up">
      <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '24px' }}>Alerts & Activity</h1>
      
      {loading ? (
        <div className="animate-pulse">Loading notifications...</div>
      ) : notifications.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '40px', marginBottom: '16px' }}>📭</div>
          No notifications yet.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {notifications.map((n, index) => (
            <div 
              key={n.id} 
              className={`${styles['notification-card']} ${!n.is_read ? styles['notification-unread'] : ''} animate-fade-in`}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div style={{ fontSize: '24px' }}>{getIconForType(n.type)}</div>
              <div>
                <p style={{ fontSize: '14px', color: 'var(--text-primary)', marginBottom: '4px' }}>
                  {n.message}
                </p>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {new Date(n.created_at).toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
