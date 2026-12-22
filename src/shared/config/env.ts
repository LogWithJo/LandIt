import { z } from 'zod';
const envSchema = z.object({
  VITE_SUPABASE_URL: z.union([z.string().url(), z.literal('')]),
  VITE_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
});

export const env = envSchema.parse(import.meta.env);
