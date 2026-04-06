'use server';

import { supabaseAdmin } from '@/lib/supabase/server';

export async function getNotifications(userId: string) {
  const { data, error } = await supabaseAdmin
    .from('notifications')
    .select('*')
    .eq('recipient_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) return { success: false, error: error.message, data: [] };
  return { success: true, data: data || [] };
}

export async function markNotificationRead(notificationId: string) {
  const { error } = await supabaseAdmin
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId);

  if (error) return { success: false, error: error.message };
  return { success: true };
}

export async function markAllNotificationsRead(userId: string) {
  const { error } = await supabaseAdmin
    .from('notifications')
    .update({ is_read: true })
    .eq('recipient_id', userId)
    .eq('is_read', false);

  if (error) return { success: false, error: error.message };
  return { success: true };
}

export async function sendNotification(data: {
  recipient_id: string;
  message: string;
  type: string;
  metadata?: Record<string, unknown>;
}) {
  const { error } = await supabaseAdmin.from('notifications').insert(data);

  if (error) return { success: false, error: error.message };
  return { success: true };
}
