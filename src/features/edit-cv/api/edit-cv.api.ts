import { supabase } from '@/shared/api/supabase';
import { reportError } from '@/shared/lib/errors';
import { editCvSchema, type EditCvInput } from '../model/edit-cv.schema';

export async function editCv(userId: string, input: EditCvInput) {
  const payload = editCvSchema.parse(input);
  if (!supabase) throw new Error('Supabase is not configured');
  const { error } = await supabase
    .from('profiles')
    .update({
      cv_content: JSON.stringify(payload.cv_content),
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId);
  if (error) {
    reportError(error);
    throw error;
  }
}
