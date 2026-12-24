import {
  AiParsedJob,
  aiParsedJobSchema,
} from '@/entities/jobs/model/jobs.schema';

export function parseAiJob(raw: string): AiParsedJob | null {
  try {
    const result = aiParsedJobSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
