import type { GetJobsParams } from '../model/jobs.schema';

export const jobsKeys = {
  all: ['jobs'] as const,
  list: (params: GetJobsParams) => [...jobsKeys.all, 'list', params] as const,
  search: (searchTerm: string) =>
    [...jobsKeys.all, 'search', searchTerm] as const,
  detail: (jobId: string) => [...jobsKeys.all, 'detail', jobId] as const,
  filterCounts: () => [...jobsKeys.all, 'filter-counts'] as const,
};
