import { z } from 'zod';

export const profileSchema = z.object({
  id: z.string().uuid(),
  cv_content: z.string().nullable(),
  updated_at: z.string().datetime({ offset: true }).nullable(),
});

export const saveCvSchema = z.object({
  cv_content: z.record(z.string(), z.unknown()),
});

export type SaveCvInput = z.infer<typeof saveCvSchema>;
