'use server';

import { supabaseAdmin } from '@/lib/supabase/server';

interface PredictionResult {
  area: string;
  risk_type: string;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  confidence_score: number;
  description: string;
  grid_row?: number;
  grid_col?: number;
}

export async function getPredictions(): Promise<{
  success: boolean;
  data: PredictionResult[];
}> {
  // Fetch historical issue data
  const { data: issues } = await supabaseAdmin
    .from('issues')
    .select('issue_type, severity, location_name, created_at')
    .order('created_at', { ascending: false })
    .limit(200);

  if (!issues || issues.length === 0) {
    return { success: true, data: [] };
  }

  // Group issues by location and type
  const locationStats: Record<
    string,
    { count: number; types: Record<string, number>; severities: string[] }
  > = {};

  for (const issue of issues) {
    const loc = issue.location_name || 'Unknown';
    if (!locationStats[loc]) {
      locationStats[loc] = { count: 0, types: {}, severities: [] };
    }
    locationStats[loc].count++;
    locationStats[loc].types[issue.issue_type] =
      (locationStats[loc].types[issue.issue_type] || 0) + 1;
    locationStats[loc].severities.push(issue.severity);
  }

  // Generate predictions based on patterns
  const predictions: PredictionResult[] = [];

  for (const [area, stats] of Object.entries(locationStats)) {
    const mostCommonType = Object.entries(stats.types).sort(
      (a, b) => b[1] - a[1]
    )[0];

    const severityScore =
      stats.severities.reduce((acc, s) => {
        const scores: Record<string, number> = {
          critical: 4,
          high: 3,
          medium: 2,
          low: 1,
        };
        return acc + (scores[s] || 1);
      }, 0) / stats.severities.length;

    let risk_level: 'low' | 'medium' | 'high' | 'critical';
    if (severityScore >= 3.5) risk_level = 'critical';
    else if (severityScore >= 2.5) risk_level = 'high';
    else if (severityScore >= 1.5) risk_level = 'medium';
    else risk_level = 'low';

    const confidence = Math.min(
      0.95,
      0.3 + stats.count * 0.05 + severityScore * 0.1
    );

    predictions.push({
      area,
      risk_type: mostCommonType[0],
      risk_level,
      confidence_score: Math.round(confidence * 100) / 100,
      description: `Based on ${stats.count} historical incidents, ${area} shows ${risk_level} risk for ${mostCommonType[0]} events.`,
    });
  }

  return { success: true, data: predictions };
}
