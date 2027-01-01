import { z } from 'zod';

export const dailyTaskKeys = [
  'job_applications',
  'linkedin_connection',
  'linkedin_post',
  'linkedin_comments',
  'interview_preps',
] as const;

export const dailyTaskKeySchema = z.enum(dailyTaskKeys);

export const dailyTaskCompletionSchema = z.object({
  user_id: z.string().uuid(),
  task_date: z.string(),
  task_key: dailyTaskKeySchema,
  completed: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const dailyTaskCompletionsSchema = z.array(dailyTaskCompletionSchema);

export type DailyTaskKey = z.infer<typeof dailyTaskKeySchema>;
export type DailyTaskCompletion = z.infer<typeof dailyTaskCompletionSchema>;

export const dailyTaskLabelKeys = {
  job_applications: 'tasks.items.jobApplications',
  linkedin_connection: 'tasks.items.linkedinConnection',
  linkedin_post: 'tasks.items.linkedinPost',
  linkedin_comments: 'tasks.items.linkedinComments',
  interview_preps: 'tasks.items.interviewPreps',
} as const satisfies Record<DailyTaskKey, string>;
