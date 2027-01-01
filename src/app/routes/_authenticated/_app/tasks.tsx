import { createFileRoute } from '@tanstack/react-router';
import DailyTasksPage from '@/pages/daily-tasks/ui/daily-tasks-page';

export const Route = createFileRoute('/_authenticated/_app/tasks')({
  component: DailyTasksPage,
});
