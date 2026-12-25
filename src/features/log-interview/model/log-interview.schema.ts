import { z } from 'zod';
import { jobSchema } from '@/entities/jobs/model/jobs.schema';

export const logInterviewInputSchema = z.object({
  jobId: z.coerce.number().int().positive(),
  interview_at: z.string().datetime({ offset: true }),
});

export const logInterviewOutputSchema = jobSchema;

export type LogInterviewInput = z.infer<typeof logInterviewInputSchema>;
export type LogInterviewOutput = z.infer<typeof logInterviewOutputSchema>;
