import JobsPage from '@/pages/jobs/ui/jobs-page';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_authenticated/jobs/')({
  component: JobsPage,
});
