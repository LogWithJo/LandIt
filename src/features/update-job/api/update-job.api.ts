import { reportAndThrow } from '@/entities/jobs/api/jobs.api';
import {
  UpdateJobInput,
  Job,
  jobSchema,
} from '@/entities/jobs/model/jobs.schema';
import { supabase } from '@/shared/api/supabase';

export async function updateJob(
  jobId: string,
  input: UpdateJobInput,
): Promise<Job> {
  if (!supabase) return reportAndThrow(new Error('Supabase is not configured'));

  const parsedJobId = Number(jobId);
  if (!Number.isInteger(parsedJobId) || parsedJobId < 1) {
    return reportAndThrow(new Error('Invalid job id'));
  }

  const { data, error } = await supabase
    .from('jobs')
    .update(input)
    .eq('id', parsedJobId)
    .select('*')
    .single();

  if (error) return reportAndThrow(error);

  const parsedJob = jobSchema.safeParse(data);
  if (!parsedJob.success)
    return reportAndThrow(new Error('Invalid job response'));
  return parsedJob.data;
}
