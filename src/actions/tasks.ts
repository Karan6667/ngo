'use server';

import { supabaseAdmin } from '@/lib/supabase/server';

export async function createTask(data: {
  issue_id: string;
  title: string;
  description: string;
  volunteers_needed: number;
  urgency_level: string;
  deadline: string;
  location_name: string;
  latitude?: number;
  longitude?: number;
}) {
  const { data: task, error } = await supabaseAdmin
    .from('tasks')
    .insert({
      ...data,
      status: 'pending',
      volunteers_assigned: 0,
    })
    .select()
    .single();

  if (error) return { success: false, error: error.message };

  // Update issue status
  await supabaseAdmin
    .from('issues')
    .update({ status: 'assigned' })
    .eq('id', data.issue_id);

  return { success: true, data: task };
}

export async function getTasks(status?: string) {
  let query = supabaseAdmin
    .from('tasks')
    .select('*, issues(*)')
    .order('created_at', { ascending: false });

  if (status) {
    query = query.eq('status', status);
  }

  const { data, error } = await query;

  if (error) return { success: false, error: error.message, data: [] };
  return { success: true, data: data || [] };
}

export async function getAvailableTasks(volunteerId: string) {
  // Get tasks that this volunteer hasn't swiped on yet
  const { data: existingMatches } = await supabaseAdmin
    .from('matches')
    .select('task_id')
    .eq('volunteer_id', volunteerId);

  const swipedTaskIds = (existingMatches || []).map((m) => m.task_id);

  let query = supabaseAdmin
    .from('tasks')
    .select('*, issues(*)')
    .in('status', ['pending', 'active'])
    .order('created_at', { ascending: false });

  if (swipedTaskIds.length > 0) {
    query = query.not('id', 'in', `(${swipedTaskIds.join(',')})`);
  }

  const { data, error } = await query;

  if (error) return { success: false, error: error.message, data: [] };
  return { success: true, data: data || [] };
}

export async function updateTaskStatus(taskId: string, status: string) {
  const { error } = await supabaseAdmin
    .from('tasks')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', taskId);

  if (error) return { success: false, error: error.message };
  return { success: true };
}
