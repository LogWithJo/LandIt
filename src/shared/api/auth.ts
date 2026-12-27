import type { AuthProvider } from '../config/auth';
import { env } from '../config/env';
import { supabase } from './supabase';

export async function getSession() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function getProfile(userId: string) {
  if (!supabase) return null;
  const result = await supabase
    .from('profiles')
    .select('id, cv_content, updated_at')
    .eq('id', userId)
    .maybeSingle();
  if (result.error) throw result.error;
  return result.data;
}

export async function signInAsRecruiter() {
  if (!supabase) throw new Error('Supabase is not configured');
  if (!env.VITE_RECRUITER_DEMO_EMAIL || !env.VITE_RECRUITER_DEMO_PASSWORD) {
    throw new Error('Recruiter demo credentials are not configured');
  }
  const { error } = await supabase.auth.signInWithPassword({
    email: env.VITE_RECRUITER_DEMO_EMAIL,
    password: env.VITE_RECRUITER_DEMO_PASSWORD,
  });
  if (error) throw error;
}

export async function signInWith(
  provider: AuthProvider,
  redirect = '/dashboard',
) {
  if (!supabase) throw new Error('Supabase is not configured');
  const url = new URL('/login', window.location.origin);
  url.searchParams.set('redirect', redirect);
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: url.href },
  });
  if (error) throw error;
}

export async function signOut() {
  const result = await supabase?.auth.signOut();
  if (result?.error) throw result.error;
}
