import JobsPage from '@/pages/jobs/ui/jobs-page';
import { createFileRoute, stripSearchParams } from '@tanstack/react-router';
import {
  jobFilterCountsQueryOptions,
  jobsQueryOptions,
} from '@/entities/jobs/api/jobs.queries';
import {
  jobsSearchSchema,
  defaultJobsSearch,
} from '@/entities/jobs/model/jobs.schema';

export const Route = createFileRoute('/_authenticated/_app/jobs/')({
  validateSearch: jobsSearchSchema,
  loaderDeps: ({ search }) => {
    const isSearching = Boolean(search.q?.trim());

    return {
      stage: isSearching ? 'saved' : (search.stage ?? 'saved'),
      view: isSearching ? undefined : search.view,
      q: search.q,
      offset: isSearching ? 0 : search.offset,
      limit: isSearching ? defaultJobsSearch.limit : search.limit,
    };
  },
  search: {
    middlewares: [stripSearchParams(defaultJobsSearch)],
  },
  loader: ({ context, deps }) => {
    void context.queryClient.prefetchQuery(jobsQueryOptions(deps));
    if (!deps.q?.trim()) {
      void context.queryClient.prefetchQuery(jobFilterCountsQueryOptions());
    }
  },
  component: JobsPage,
});
