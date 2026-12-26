import { createFileRoute } from '@tanstack/react-router';
import { redirect } from '@tanstack/react-router';
import { jobQueryOptions } from '@/entities/jobs/api/jobs.queries';
import LogInterviewPage from '@/pages/log-interview/ui/log-interview-page';

export const Route = createFileRoute(
  '/_authenticated/jobs/$jobId/log-interview',
)({
  loader: async ({ context, params }) => {
    const job = await context.queryClient.fetchQuery(
      jobQueryOptions(params.jobId),
    );
    if (job.stage !== 'applied') {
      throw redirect({ to: '/jobs/$jobId', params: { jobId: params.jobId } });
    }
    return job;
  },
  component: LogInterviewPage,
});
