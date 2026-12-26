import { supabase } from '@/shared/api/supabase';
import { reportError } from '@/shared/lib/errors';
import { cvProfileSchema } from '../model/get-cv.schema';

export async function getCv(userId: string) {
  if (!supabase) throw new Error('Supabase is not configured');
  const { data, error } = await supabase
    .from('profiles')
    .select('id, cv_content, updated_at')
    .eq('id', userId)
    .maybeSingle();
  if (error) {
    reportError(error);
    throw error;
  }
  return data ? cvProfileSchema.parse(data) : null;
}
