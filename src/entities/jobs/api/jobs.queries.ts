import { queryOptions } from '@tanstack/react-query';
import { getJobFilterCounts, getJobs } from './jobs.api';
import type { GetJobsParams } from '../model/jobs.schema';
import { jobsKeys } from '../model/jobs.keys';

export function jobsQueryOptions(params: GetJobsParams) {
  return queryOptions({
    queryKey: jobsKeys.list(params),
    queryFn: () => getJobs(params),
  });
}

export function jobFilterCountsQueryOptions() {
  return queryOptions({
    queryKey: jobsKeys.filterCounts(),
    queryFn: getJobFilterCounts,
  });
}
