import { z } from 'zod';

export const applyTypeSchema = z.enum(['easy_apply', 'external']);
export const stageSchema = z.enum(['saved', 'applied', 'interview', 'offer']);
export const outcomeSchema = z.enum([
  'pending',
  'rejected',
  'no_response',
  'accepted',
  'declined',
]);

export const jobSchema = z.object({
  id: z.number().int(),
  user_id: z.string().uuid(),
  title: z.string().min(1, 'Title is required'),
  company: z.string().min(1, 'Company is required'),
  description: z.string().nullable(),
  url: z.string().url('Must be a valid URL'),
  apply_type: applyTypeSchema,
  stage: stageSchema,
  saved_at: z.string(),
  interview_at: z.string().nullable(),
  interview_logged_at: z.string().nullable(),
  outcome_at: z.string().nullable(),
  outcome: outcomeSchema,
});

export const aiParsedJobSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  company: z.string().trim().min(1, 'Company is required'),
  description: z.string().trim().min(1, 'Description is required'),
  url: z.string().trim().url('Must be a valid URL'),
  apply_type: applyTypeSchema,
});

export const createJobSchema = jobSchema.omit({
  id: true,
  user_id: true,
  saved_at: true,
});

export const updateJobSchema = createJobSchema.partial();

export const jobsSearchSchema = z.object({
  stage: stageSchema.default('saved'),
  view: z.enum(['closed']).optional(),
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const defaultJobsSearch: z.infer<typeof jobsSearchSchema> = {
  stage: 'saved',
  limit: 20,
  offset: 0,
};

export const jobsResponseSchema = z.object({
  data: z.array(jobSchema),
  count: z.number().int().nonnegative(),
});

export type AiParsedJob = z.infer<typeof aiParsedJobSchema>;
export type ApplyType = z.infer<typeof applyTypeSchema>;
export type Stage = z.infer<typeof stageSchema>;
export type Outcome = z.infer<typeof outcomeSchema>;
export type Job = z.infer<typeof jobSchema>;
export type CreateJobInput = z.infer<typeof createJobSchema>;
export type UpdateJobInput = z.infer<typeof updateJobSchema>;
export type GetJobsParams = z.infer<typeof jobsSearchSchema>;
export type GetJobsResult = z.infer<typeof jobsResponseSchema>;
export type JobFilterCount = { stage: Stage; count: number };
export type JobFilterCountsResult = {
  stages: JobFilterCount[];
  closed: number;
};
