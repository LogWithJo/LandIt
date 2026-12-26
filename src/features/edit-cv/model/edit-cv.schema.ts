import { z } from 'zod';
import { cvContentSchema } from '@/features/get-cv/model/get-cv.schema';

export const editCvSchema = z.object({ cv_content: cvContentSchema });
export type EditCvInput = z.infer<typeof editCvSchema>;
