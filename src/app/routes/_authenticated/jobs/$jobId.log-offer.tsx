import { createFileRoute, redirect } from '@tanstack/react-router';
import { jobQueryOptions } from '@/entities/jobs/api/jobs.queries';
import LogOfferPage from '@/pages/log-offer/ui/log-offer-page';

export const Route = createFileRoute('/_authenticated/jobs/$jobId/log-offer')({
  loader: async ({ context, params }) => {
    const job = await context.queryClient.fetchQuery(
      jobQueryOptions(params.jobId),
    );
    if (job.stage !== 'interview')
      throw redirect({ to: '/jobs/$jobId', params: { jobId: params.jobId } });
    return job;
  },
  component: LogOfferPage,
});
