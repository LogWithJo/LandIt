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

export async function markJobNoResponse(jobId: string | number): Promise<Job> {
  return updateJob(String(jobId), {
    outcome: 'no_response',
    outcome_at: new Date().toISOString(),
  });
}

export async function markJobRejected(jobId: string | number): Promise<Job> {
  return updateJob(String(jobId), {
    outcome: 'rejected',
    outcome_at: new Date().toISOString(),
  });
}

export async function reopenJob(jobId: string | number): Promise<Job> {
  return updateJob(String(jobId), {
    outcome: 'pending',
    outcome_at: null,
  });
}

export async function acceptOffer(jobId: string | number): Promise<Job> {
  return updateJob(String(jobId), {
    outcome: 'accepted',
    outcome_at: new Date().toISOString(),
  });
}

export async function declineOffer(jobId: string | number): Promise<Job> {
  return updateJob(String(jobId), {
    outcome: 'declined',
    outcome_at: new Date().toISOString(),
  });
}

export async function logInterview(
  jobId: string | number,
  interviewAt: string,
): Promise<Job> {
  return updateJob(String(jobId), {
    stage: 'interview',
    outcome: 'pending',
    interview_at: interviewAt,
  });
}
