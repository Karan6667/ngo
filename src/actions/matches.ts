'use server';

import { supabaseAdmin } from '@/lib/supabase/server';

export async function recordSwipeDecision(data: {
  volunteer_id: string;
  task_id: string;
  decision: 'accepted' | 'skipped';
  match_score?: number;
}) {
  const { data: match, error } = await supabaseAdmin
    .from('matches')
    .insert({
      volunteer_id: data.volunteer_id,
      task_id: data.task_id,
      decision: data.decision,
      match_score: data.match_score || Math.floor(Math.random() * 30) + 70,
      decided_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) return { success: false, error: error.message };

  // If accepted, increment volunteers_assigned on the task
  if (data.decision === 'accepted') {
    const { data: task } = await supabaseAdmin
      .from('tasks')
      .select('volunteers_assigned, volunteers_needed')
      .eq('id', data.task_id)
      .single();

    if (task) {
      const newCount = (task.volunteers_assigned || 0) + 1;
      await supabaseAdmin
        .from('tasks')
        .update({
          volunteers_assigned: newCount,
          status: newCount >= task.volunteers_needed ? 'active' : 'pending',
          updated_at: new Date().toISOString(),
        })
        .eq('id', data.task_id);
    }

    // Send notification to the volunteer
    await supabaseAdmin.from('notifications').insert({
      recipient_id: data.volunteer_id,
      message: `You've been matched to a new task! Check your assignments.`,
      type: 'task_assignment',
    });
  }

  return { success: true, data: match };
}

export async function getVolunteerMatches(volunteerId: string) {
  const { data, error } = await supabaseAdmin
    .from('matches')
    .select('*, tasks(*, issues(*))')
    .eq('volunteer_id', volunteerId)
    .eq('decision', 'accepted')
    .order('created_at', { ascending: false });

  if (error) return { success: false, error: error.message, data: [] };
  return { success: true, data: data || [] };
}
