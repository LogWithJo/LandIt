import { supabase } from '@/shared/api/supabase';
import { saveCvSchema, type SaveCvInput } from '../model/log-cv.schema';

export async function saveCv(userId: string, input: SaveCvInput) {
  const payload = saveCvSchema.parse(input);
  if (!supabase) throw new Error('Supabase is not configured');
  const result = await supabase.from('profiles').upsert({
    id: userId,
    cv_content: JSON.stringify(payload.cv_content),
    updated_at: new Date().toISOString(),
  });
  if (result.error) throw result.error;
}
