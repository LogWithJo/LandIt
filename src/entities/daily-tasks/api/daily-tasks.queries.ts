import { queryOptions } from '@tanstack/react-query';
import { getDailyTasks } from './daily-tasks.api';

export const dailyTasksQueryOptions = () =>
  queryOptions({
    queryKey: ['daily-tasks'],
    queryFn: getDailyTasks,
    staleTime: 0,
  });
