import { supabase } from '@/shared/api/supabase';
import {
  GetJobsParams,
  GetJobsResult,
  JobFilterCountsResult,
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
  view,
  q,
  offset = 0,
  limit = 10,
}: GetJobsParams): Promise<GetJobsResult> {
  const client = supabase;
  if (!client) {
    return reportAndThrow(new Error('Supabase is not configured'));
  }

  const from = Math.max(0, offset);
  const to = from + Math.max(1, limit) - 1;
  const searchTerm = q?.trim() ?? '';
  const isSearching = searchTerm !== '';

  const createQuery = () => {
    let query = client.from('jobs').select('*', { count: 'exact' });

    if (isSearching) {
      query = query.ilike('search_all_fields', `%${searchTerm}%`);
    } else if (view === 'closed') {
      query = query.in('outcome', ['no_response', 'rejected']);
    } else {
      query = query
        .eq('stage', stage)
        .not('outcome', 'in', '(no_response,rejected)');
    }

    return query
      .order('saved_at', { ascending: false })
      .order('id', { ascending: false });
  };

  let data: unknown[] | null;
  let count: number | null;
  if (isSearching) {
    const allJobs: unknown[] = [];
    let totalCount: number | null = null;

    while (totalCount === null || allJobs.length < totalCount) {
      const {
        data: page,
        count: pageCount,
        error,
      } = await createQuery().range(allJobs.length, allJobs.length + 999);

      if (error) {
        return reportAndThrow(error);
      }
      if (pageCount === null) {
        return reportAndThrow(new Error('Missing jobs search result count'));
      }

      totalCount = pageCount;
      allJobs.push(...(page ?? []));
      if (page?.length === 0 && allJobs.length < totalCount) {
        return reportAndThrow(new Error('Incomplete jobs search results'));
      }
    }

    data = allJobs;
    count = totalCount;
  } else {
    const {
      data: page,
      count: pageCount,
      error,
    } = await createQuery().range(from, to);

    if (error) {
      return reportAndThrow(error);
    }

    data = page;
    count = pageCount;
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

export async function getJobFilterCounts(): Promise<JobFilterCountsResult> {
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

  const openJobs = parsedJobs.data.filter(
    (job) => job.outcome !== 'no_response' && job.outcome !== 'rejected',
  );

  return {
    stages: stageSchema.options.map((stage) => ({
      stage,
      count: openJobs.filter((job) => job.stage === stage).length,
    })),
    closed: parsedJobs.data.filter(
      (job) => job.outcome === 'no_response' || job.outcome === 'rejected',
    ).length,
  };
}

export async function getOfferJobs(): Promise<Job[]> {
  if (!supabase) {
    return reportAndThrow(new Error('Supabase is not configured'));
  }

  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .not('offer_details', 'is', null)
    .order('saved_at', { ascending: false });

  if (error) return reportAndThrow(error);

  const parsedJobs = jobSchema.array().safeParse(data ?? []);
  if (!parsedJobs.success)
    return reportAndThrow(new Error('Invalid offers response'));

  return parsedJobs.data.filter((job) => job.offer_details !== null);
}
