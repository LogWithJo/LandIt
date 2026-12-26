import { z } from 'zod';

export const cvContentSchema = z.record(z.string(), z.unknown());

export const cvProfileSchema = z.object({
  id: z.string().uuid(),
  cv_content: z.string().nullable(),
  updated_at: z.string().datetime({ offset: true }).nullable(),
});

export type CvContent = z.infer<typeof cvContentSchema>;
export type CvProfile = z.infer<typeof cvProfileSchema>;

export function parseCvContent(value: string | null): CvContent | null {
  if (!value) return null;
  try {
    const parsed: unknown = JSON.parse(value);
    const result = cvContentSchema.safeParse(parsed);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
