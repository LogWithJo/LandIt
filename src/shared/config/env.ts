import { z } from 'zod';
export const env = z
  .object({
    VITE_SUPABASE_URL: z.string().url().optional().or(z.literal('')),
    VITE_SUPABASE_PUBLISHABLE_KEY: z.string().optional(),
  })
  .parse(import.meta.env);
