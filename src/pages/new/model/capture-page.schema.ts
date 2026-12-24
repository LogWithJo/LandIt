import { z } from 'zod';

export const captureStepSchema = z.object({
  url: z
    .string()
    .trim()
    .url('Please enter a valid URL')
    .refine((val) => val.includes('linkedin.com/jobs'), {
      message: 'Please paste a LinkedIn job URL',
    }),
  rawText: z.string().trim().min(50, 'Pasted job content is too short'),
});

export type CaptureStepInput = z.infer<typeof captureStepSchema>;
