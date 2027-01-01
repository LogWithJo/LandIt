import { supabase } from '@/shared/api/supabase';
import { reportError } from '@/shared/lib/errors';
import {
  dailyTaskCompletionsSchema,
  dailyTaskCompletionSchema,
  type DailyTaskCompletion,
  type DailyTaskKey,
} from '../model/daily-tasks.schema';

function getLocalTimezone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export async function getDailyTasks(): Promise<DailyTaskCompletion[]> {
  if (!supabase) throw new Error('Supabase is not configured');

  const { data, error } = await supabase.rpc('prepare_my_daily_tasks', {
    p_timezone: getLocalTimezone(),
  });
  if (error) {
    reportError(error);
    throw error;
  }

  return dailyTaskCompletionsSchema.parse(data);
}

export async function toggleDailyTask(
  taskKey: DailyTaskKey,
  completed: boolean,
): Promise<DailyTaskCompletion> {
  if (!supabase) throw new Error('Supabase is not configured');

  const { data, error } = await supabase.rpc('toggle_my_daily_task', {
    p_task_key: taskKey,
    p_completed: completed,
    p_timezone: getLocalTimezone(),
  });
  if (error) {
    reportError(error);
    throw error;
  }

  return dailyTaskCompletionSchema.parse(data);
}
