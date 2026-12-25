import { createFileRoute, redirect } from '@tanstack/react-router';
import { jobQueryOptions } from '@/entities/jobs/api/jobs.queries';
import ApplyPage from '@/pages/apply/ui/apply-page';

export const Route = createFileRoute('/_authenticated/jobs/$jobId/apply')({
  beforeLoad: async ({ context, params }) => {
    const job = await context.queryClient.ensureQueryData(
      jobQueryOptions(params.jobId),
    );

    if (job.stage !== 'saved') {
      throw redirect({ href: '/jobs' });
    }
  },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(jobQueryOptions(params.jobId)),
  component: ApplyPage,
});
