import { jobQueryOptions } from '@/entities/jobs/api/jobs.queries';
import { createFileRoute } from '@tanstack/react-router';
import { Outlet } from '@tanstack/react-router';

export const Route = createFileRoute('/_authenticated/jobs/$jobId')({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(jobQueryOptions(params.jobId)),
  component: () => <Outlet />,
});
