import JobsPage from '@/pages/jobs/ui/jobs-page';
import { createFileRoute, stripSearchParams } from '@tanstack/react-router';
import {
  jobFilterCountsQueryOptions,
  jobsQueryOptions,
} from '@/entities/jobs/api/jobs.queries';
import {
  type JobFilterCount,
  jobsSearchSchema,
  type GetJobsResult,
  defaultJobsSearch,
} from '@/entities/jobs/model/jobs.schema';
import { reportError } from '@/shared/lib/errors';

export const Route = createFileRoute('/_authenticated/_app/jobs/')({
  validateSearch: jobsSearchSchema,
  loaderDeps: ({ search }) => ({
    stage: search.stage ?? 'saved',
    offset: search.offset,
    limit: search.limit,
  }),
  search: {
    middlewares: [stripSearchParams(defaultJobsSearch)],
  },
  loader: async ({
    context,
    deps,
  }): Promise<GetJobsResult & { filterCounts: JobFilterCount[] }> => {
    try {
      const [jobs, filterCounts] = await Promise.all([
        context.queryClient.ensureQueryData(jobsQueryOptions(deps)),
        context.queryClient.ensureQueryData(jobFilterCountsQueryOptions()),
      ]);

      return { ...jobs, filterCounts };
    } catch (error) {
      reportError(error);
      throw error;
    }
  },
  component: JobsPage,
});
