'use server';

import { supabaseAdmin } from '@/lib/supabase/server';

export async function submitFeedback(data: {
  task_id: string;
  volunteer_id: string;
  before_photo?: string;
  after_photo?: string;
  completion_status: string;
  rating: number;
  comments?: string;
}) {
  const { data: feedback, error } = await supabaseAdmin
    .from('feedback')
    .insert(data)
    .select()
    .single();

  if (error) return { success: false, error: error.message };

  // Update task status if completed
  if (data.completion_status === 'completed') {
    await supabaseAdmin
      .from('tasks')
      .update({ status: 'completed', updated_at: new Date().toISOString() })
      .eq('id', data.task_id);

    // Update issue status
    const { data: task } = await supabaseAdmin
      .from('tasks')
      .select('issue_id')
      .eq('id', data.task_id)
      .single();

    if (task?.issue_id) {
      await supabaseAdmin
        .from('issues')
        .update({ status: 'resolved', updated_at: new Date().toISOString() })
        .eq('id', task.issue_id);
    }
  }

  return { success: true, data: feedback };
}

export async function getFeedback(taskId: string) {
  const { data, error } = await supabaseAdmin
    .from('feedback')
    .select('*, profiles!feedback_volunteer_id_fkey(*)')
    .eq('task_id', taskId);

  if (error) return { success: false, error: error.message, data: [] };
  return { success: true, data: data || [] };
}
