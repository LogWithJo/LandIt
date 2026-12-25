import { supabase } from '@/shared/api/supabase';
import { reportError } from '@/shared/lib/errors';
import { deleteJobInputSchema } from '../model/delete-job.schema';

function reportAndThrow(error: unknown): never {
  reportError(error);
  throw error;
}

export async function deleteJob(jobId: string | number): Promise<number> {
  const parsedInput = deleteJobInputSchema.safeParse({ jobId });
  if (!parsedInput.success) {
    return reportAndThrow({ name: 'ValidationError', status: 422 });
  }

  if (!supabase) return reportAndThrow(new Error('Supabase is not configured'));

  const { error } = await supabase
    .from('jobs')
    .delete()
    .eq('id', parsedInput.data.jobId);

  if (error) return reportAndThrow(error);

  return parsedInput.data.jobId;
}
