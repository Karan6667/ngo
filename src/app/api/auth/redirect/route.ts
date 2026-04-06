import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { supabaseAdmin } from '@/lib/supabase/server';

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  // Check user role in Supabase
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('role')
    .eq('clerk_id', userId)
    .single();

  if (profile?.role === 'admin') {
    redirect('/admin/dashboard');
  } else {
    redirect('/user/dashboard');
  }
}
