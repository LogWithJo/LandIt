import JobsPage from '@/pages/jobs/ui/jobs-page';
import { createFileRoute, stripSearchParams } from '@tanstack/react-router';
import {
  jobFilterCountsQueryOptions,
  jobsQueryOptions,
} from '@/entities/jobs/api/jobs.queries';
import {
  type JobFilterCountsResult,
  jobsSearchSchema,
  type GetJobsResult,
  defaultJobsSearch,
} from '@/entities/jobs/model/jobs.schema';
import { reportError } from '@/shared/lib/errors';
import { JobsSkeleton } from '@/pages/jobs/ui/jobs-skeleton';

export const Route = createFileRoute('/_authenticated/_app/jobs/')({
  validateSearch: jobsSearchSchema,
  loaderDeps: ({ search }) => ({
    stage: search.stage ?? 'saved',
    view: search.view,
    offset: search.offset,
    limit: search.limit,
  }),
  search: {
    middlewares: [stripSearchParams(defaultJobsSearch)],
  },
  loader: async ({
    context,
    deps,
  }): Promise<GetJobsResult & { filterCounts: JobFilterCountsResult }> => {
    try {
      const [jobs, filterCounts] = await Promise.all([
        context.queryClient.fetchQuery(jobsQueryOptions(deps)),
        context.queryClient.fetchQuery(jobFilterCountsQueryOptions()),
      ]);

      return { ...jobs, filterCounts };
    } catch (error) {
      reportError(error);
      throw error;
    }
  },
  pendingComponent: JobsSkeleton,
  component: JobsPage,
});
