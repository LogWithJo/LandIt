import { supabase } from '@/shared/api/supabase';
import {
  GetJobsParams,
  GetJobsResult,
  JobFilterCount,
  type Job,
  jobSchema,
  stageSchema,
  jobsResponseSchema,
} from '../model/jobs.schema';
import { reportError } from '@/shared/lib/errors';

export function reportAndThrow(error: unknown): never {
  reportError(error);
  throw error;
}

export async function getJobs({
  stage,
  offset = 0,
  limit = 10,
}: GetJobsParams): Promise<GetJobsResult> {
  if (!supabase) {
    return reportAndThrow(new Error('Supabase is not configured'));
  }

  const from = Math.max(0, offset);
  const to = from + Math.max(1, limit) - 1;
  const { data, count, error } = await supabase
    .from('jobs')
    .select('*', { count: 'exact' })
    .eq('stage', stage)
    .order('saved_at', { ascending: false })
    .range(from, to);

  if (error) {
    return reportAndThrow(error);
  }

  const parsedResponse = jobsResponseSchema.safeParse({
    data: data ?? [],
    count: count ?? 0,
  });

  if (!parsedResponse.success) {
    return reportAndThrow(new Error('Invalid jobs response'));
  }

  return parsedResponse.data;
}

export async function getJob(jobId: string): Promise<Job> {
  if (!supabase) {
    return reportAndThrow(new Error('Supabase is not configured'));
  }

  const parsedJobId = Number(jobId);
  if (!Number.isInteger(parsedJobId) || parsedJobId < 1) {
    return reportAndThrow(new Error('Invalid job id'));
  }

  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('id', parsedJobId)
    .single();

  if (error) {
    return reportAndThrow(error);
  }

  const parsedJob = jobSchema.safeParse(data);
  if (!parsedJob.success) {
    return reportAndThrow(new Error('Invalid job response'));
  }

  return parsedJob.data;
}

export async function getJobFilterCounts(): Promise<JobFilterCount[]> {
  if (!supabase) {
    return reportAndThrow(new Error('Supabase is not configured'));
  }

  const { data, error } = await supabase.from('jobs').select('*');

  if (error) {
    return reportAndThrow(error);
  }

  const parsedJobs = jobSchema.array().safeParse(data ?? []);

  if (!parsedJobs.success) {
    return reportAndThrow(new Error('Invalid jobs response'));
  }

  return stageSchema.options.map((stage) => ({
    stage,
    count: parsedJobs.data.filter((job) => job.stage === stage).length,
  }));
}
