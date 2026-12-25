import JobPage from '@/pages/job-page/ui/job-page';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_authenticated/jobs/$jobId/')({
  component: JobPage,
});
