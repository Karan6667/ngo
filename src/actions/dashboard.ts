'use server';

import { supabaseAdmin } from '@/lib/supabase/server';

export async function getPredictions() {
  const { data, error } = await supabaseAdmin
    .from('predictions')
    .select('*')
    .order('grid_row', { ascending: true })
    .order('grid_col', { ascending: true });

  if (error) return { success: false, error: error.message, data: [] };
  return { success: true, data: data || [] };
}

export async function getVolunteers() {
  const { data, error } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .eq('role', 'user')
    .order('created_at', { ascending: false });

  if (error) return { success: false, error: error.message, data: [] };
  return { success: true, data: data || [] };
}

export async function getDashboardMetrics() {
  const [issuesRes, tasksRes, volunteersRes, resolvedRes] = await Promise.all([
    supabaseAdmin.from('issues').select('id', { count: 'exact' }).in('status', ['open', 'assigned', 'in_progress']),
    supabaseAdmin.from('tasks').select('id', { count: 'exact' }).in('status', ['pending', 'active']),
    supabaseAdmin.from('profiles').select('id', { count: 'exact' }).eq('role', 'user'),
    supabaseAdmin.from('issues').select('id', { count: 'exact' }).eq('status', 'resolved'),
  ]);

  const totalIssues = (issuesRes.count || 0) + (resolvedRes.count || 0);
  const resolutionRate = totalIssues > 0
    ? Math.round(((resolvedRes.count || 0) / totalIssues) * 100)
    : 0;

  return {
    activeIssues: issuesRes.count || 0,
    activeTasks: tasksRes.count || 0,
    totalVolunteers: volunteersRes.count || 0,
    resolutionRate,
  };
}
