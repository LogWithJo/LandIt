import InterviewsPage from '@/pages/interviews/ui/interviews-page';
import { createFileRoute, stripSearchParams } from '@tanstack/react-router';
import { interviewsSearchSchema } from '@/pages/interviews/model/interviews.schema';

const defaultSearch = { filter: 'all' as const };

export const Route = createFileRoute('/_authenticated/_app/interviews')({
  validateSearch: interviewsSearchSchema,
  search: { middlewares: [stripSearchParams(defaultSearch)] },
  component: InterviewsPage,
});
