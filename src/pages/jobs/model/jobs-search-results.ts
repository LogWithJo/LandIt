import {
  stageSchema,
  type GetJobsParams,
  type GetJobsResult,
  type Job,
  type JobFilterCountsResult,
} from '@/entities/jobs/model/jobs.schema';

const isClosedJob = (job: Job) =>
  job.outcome === 'no_response' || job.outcome === 'rejected';

export function getJobsView(
  jobs: GetJobsResult | undefined,
  search: GetJobsParams,
): {
  data: Job[];
  count: number;
  filterCounts: JobFilterCountsResult | undefined;
} {
  const data = jobs?.data ?? [];

  if (!search.q?.trim()) {
    return {
      data,
      count: jobs?.count ?? 0,
      filterCounts: undefined,
    };
  }

  const openJobs = data.filter((job) => !isClosedJob(job));
  const closedJobs = data.filter(isClosedJob);
  const filterCounts: JobFilterCountsResult = {
    stages: stageSchema.options.map((stage) => ({
      stage,
      count: openJobs.filter((job) => job.stage === stage).length,
    })),
    closed: closedJobs.length,
  };
  const visibleJobs =
    search.view === 'closed'
      ? closedJobs
      : openJobs.filter((job) => job.stage === search.stage);
  const start = search.offset;

  return {
    data: visibleJobs.slice(start, start + search.limit),
    count: visibleJobs.length,
    filterCounts,
  };
}
