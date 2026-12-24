import { z } from 'zod';
import { applyTypeSchema } from '@/entities/jobs/model/jobs.schema';

export const addJobSchema = z.object({
  title: z.string().trim().min(1),
  company: z.string().trim().min(1),
  desc: z.string().trim().min(1),
  url: z.string().trim().url(),
  apply_type: applyTypeSchema,
});

export type AddJobInput = z.infer<typeof addJobSchema>;
