import { headers } from 'next/headers';
import { Webhook } from 'svix';
import { supabaseAdmin } from '@/lib/supabase/server';

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    return new Response('Webhook secret not configured', { status: 500 });
  }

  const headerPayload = await headers();
  const svix_id = headerPayload.get('svix-id');
  const svix_timestamp = headerPayload.get('svix-timestamp');
  const svix_signature = headerPayload.get('svix-signature');

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response('Missing svix headers', { status: 400 });
  }

  const payload = await req.json();
  const body = JSON.stringify(payload);

  const wh = new Webhook(WEBHOOK_SECRET);
  let evt: { type: string; data: Record<string, unknown> };

  try {
    evt = wh.verify(body, {
      'svix-id': svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature,
    }) as { type: string; data: Record<string, unknown> };
  } catch (err) {
    console.error('Webhook verification failed:', err);
    return new Response('Invalid signature', { status: 400 });
  }

  if (evt.type === 'user.created') {
    const { id, email_addresses, first_name, last_name, image_url } = evt.data as {
      id: string;
      email_addresses: Array<{ email_address: string }>;
      first_name: string;
      last_name: string;
      image_url: string;
    };

    const email = email_addresses?.[0]?.email_address || '';
    const fullName = [first_name, last_name].filter(Boolean).join(' ') || 'User';

    const { error } = await supabaseAdmin.from('profiles').insert({
      clerk_id: id,
      email,
      full_name: fullName,
      role: 'user',
      avatar_url: image_url || '',
      skills: [],
      availability: 'available',
    });

    if (error) {
      console.error('Error inserting profile:', error);
      return new Response('Database error', { status: 500 });
    }
  }

  return new Response('OK', { status: 200 });
}
