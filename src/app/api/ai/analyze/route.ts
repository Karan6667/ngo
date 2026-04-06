import { NextRequest } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { imageDescription, imageUrl } = await req.json();

    const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

    if (!ANTHROPIC_API_KEY) {
      // Simulated AI response when no API key
      return Response.json({
        success: true,
        analysis: generateSimulatedAnalysis(imageDescription),
      });
    }

    // Real Anthropic API call
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: `You are an AI disaster/issue assessment system for an NGO volunteer coordination platform called SevaLink. Analyze the following field issue and return a structured JSON response.

Issue description: ${imageDescription}
${imageUrl ? `Image URL: ${imageUrl}` : ''}

Return ONLY valid JSON with this structure:
{
  "issue_type": "string (e.g., Flood, Fire, Infrastructure Damage, Health Hazard, Sanitation, Education, Environmental)",
  "category": "string (e.g., Natural Disaster, Public Health, Infrastructure, Environmental, Social)",
  "severity": "low | medium | high | critical",
  "people_at_risk": number,
  "priority_score": number (0-100),
  "recommendation": "string (2-3 sentence action recommendation)"
}`,
          },
        ],
      }),
    });

    const aiData = await response.json();
    const textContent = aiData.content?.[0]?.text || '';

    try {
      const analysis = JSON.parse(textContent);
      return Response.json({ success: true, analysis });
    } catch {
      return Response.json({
        success: true,
        analysis: generateSimulatedAnalysis(imageDescription),
      });
    }
  } catch (error) {
    console.error('AI Analysis error:', error);
    return Response.json(
      { success: false, error: 'Analysis failed' },
      { status: 500 }
    );
  }
}

function generateSimulatedAnalysis(description: string) {
  const desc = (description || '').toLowerCase();

  let issue_type = 'Infrastructure Damage';
  let category = 'Infrastructure';
  let severity: 'low' | 'medium' | 'high' | 'critical' = 'medium';
  let people_at_risk = 25;
  let priority_score = 55;
  let recommendation = 'Dispatch assessment team to evaluate the situation and coordinate with local authorities.';

  if (desc.includes('flood') || desc.includes('water') || desc.includes('rain')) {
    issue_type = 'Flood';
    category = 'Natural Disaster';
    severity = 'high';
    people_at_risk = 150;
    priority_score = 85;
    recommendation = 'Immediate evacuation of low-lying areas required. Deploy rescue boats and set up relief camps. Coordinate with NDRF teams.';
  } else if (desc.includes('fire') || desc.includes('burn') || desc.includes('smoke')) {
    issue_type = 'Fire';
    category = 'Natural Disaster';
    severity = 'critical';
    people_at_risk = 200;
    priority_score = 95;
    recommendation = 'Emergency fire response needed. Evacuate all residents within 500m radius. Contact fire department immediately.';
  } else if (desc.includes('health') || desc.includes('disease') || desc.includes('sick') || desc.includes('medical')) {
    issue_type = 'Health Hazard';
    category = 'Public Health';
    severity = 'high';
    people_at_risk = 80;
    priority_score = 75;
    recommendation = 'Deploy medical teams immediately. Set up temporary health camp. Distribute medicine and sanitization kits.';
  } else if (desc.includes('garbage') || desc.includes('waste') || desc.includes('sewer') || desc.includes('drain')) {
    issue_type = 'Sanitation';
    category = 'Environmental';
    severity = 'medium';
    people_at_risk = 50;
    priority_score = 60;
    recommendation = 'Organize cleanup drive with volunteers. Contact municipal corporation for heavy machinery. Distribute masks and gloves.';
  } else if (desc.includes('road') || desc.includes('bridge') || desc.includes('building') || desc.includes('crack')) {
    issue_type = 'Infrastructure Damage';
    category = 'Infrastructure';
    severity = 'high';
    people_at_risk = 100;
    priority_score = 80;
    recommendation = 'Cordon off the affected area immediately. Request structural engineering assessment. Arrange temporary alternative routes.';
  }

  return {
    issue_type,
    category,
    severity,
    people_at_risk,
    priority_score,
    recommendation,
  };
}
