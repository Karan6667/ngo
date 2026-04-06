'use server';

import { supabaseAdmin } from '@/lib/supabase/server';

export async function createIssue(formData: FormData) {
  const issue_type = formData.get('issue_type') as string;
  const category = formData.get('category') as string;
  const severity = formData.get('severity') as string;
  const description = formData.get('description') as string;
  const location_name = formData.get('location_name') as string;
  const latitude = parseFloat(formData.get('latitude') as string) || 0;
  const longitude = parseFloat(formData.get('longitude') as string) || 0;
  const photo_url = formData.get('photo_url') as string;
  const created_by = formData.get('created_by') as string;
  const priority_score = parseInt(formData.get('priority_score') as string) || 50;
  const people_at_risk = parseInt(formData.get('people_at_risk') as string) || 0;
  const ai_recommendation = formData.get('ai_recommendation') as string;

  const { data, error } = await supabaseAdmin.from('issues').insert({
    issue_type,
    category,
    severity,
    description,
    location_name,
    latitude,
    longitude,
    photo_url,
    created_by,
    priority_score,
    people_at_risk,
    ai_recommendation,
    status: 'open',
  }).select().single();

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data };
}

export async function getIssues() {
  const { data, error } = await supabaseAdmin
    .from('issues')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return { success: false, error: error.message, data: [] };
  return { success: true, data: data || [] };
}

export async function updateIssueStatus(issueId: string, status: string) {
  const { error } = await supabaseAdmin
    .from('issues')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', issueId);

  if (error) return { success: false, error: error.message };
  return { success: true };
}
