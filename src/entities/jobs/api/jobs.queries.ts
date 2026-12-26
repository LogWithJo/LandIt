import { queryOptions } from '@tanstack/react-query';
import { getJob, getJobFilterCounts, getJobs, getOfferJobs } from './jobs.api';
import type { GetJobsParams } from '../model/jobs.schema';
import { jobsKeys } from '../model/jobs.keys';

export function jobsQueryOptions(params: GetJobsParams) {
  return queryOptions({
    queryKey: jobsKeys.list(params),
    queryFn: () => getJobs(params),
  });
}

export function jobQueryOptions(jobId: string) {
  return queryOptions({
    queryKey: jobsKeys.detail(jobId),
    queryFn: () => getJob(jobId),
  });
}

export function jobFilterCountsQueryOptions() {
  return queryOptions({
    queryKey: jobsKeys.filterCounts(),
    queryFn: getJobFilterCounts,
  });
}

export function offerJobsQueryOptions() {
  return queryOptions({
    queryKey: [...jobsKeys.all, 'offers'] as const,
    queryFn: getOfferJobs,
  });
}
