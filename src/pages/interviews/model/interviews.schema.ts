import { z } from 'zod';

export const interviewsSearchSchema = z.object({
  filter: z.enum(['all', 'finished', 'upcoming', 'Unset']).default('all'),
});

export type InterviewFilter = z.infer<typeof interviewsSearchSchema>['filter'];
