import z from 'zod';

export type JobStage = 'saved' | 'interview' | 'applied' | 'offer';

export type GetJobsParams = {
  stage: JobStage;
  offset?: number;
  limit?: number;
};

export type GetJobsResult = {
  data: unknown[];
  count: number;
};

export const jobsResponseSchema = z.object({
  data: z.array(z.record(z.string(), z.unknown())),
  count: z.number().int().nonnegative(),
});
