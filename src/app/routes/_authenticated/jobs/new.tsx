import NewJobPage from '@/pages/new/ui/new-job-page';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_authenticated/jobs/new')({
  component: NewJobPage,
});
