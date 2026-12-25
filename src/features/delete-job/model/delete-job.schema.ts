import { z } from 'zod';

export const deleteJobInputSchema = z.object({
  jobId: z.coerce.number().int().positive(),
});

export type DeleteJobInput = z.infer<typeof deleteJobInputSchema>;
