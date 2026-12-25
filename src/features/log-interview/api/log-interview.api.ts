import { supabase } from '@/shared/api/supabase';
import { reportAndThrow } from '@/entities/jobs/api/jobs.api';
import {
  logInterviewInputSchema,
  logInterviewOutputSchema,
  type LogInterviewInput,
  type LogInterviewOutput,
} from '../model/log-interview.schema';

export async function logInterview(
  input: LogInterviewInput,
): Promise<LogInterviewOutput> {
  if (!supabase) return reportAndThrow(new Error('Supabase is not configured'));

  const parsedInput = logInterviewInputSchema.safeParse(input);
  if (!parsedInput.success) {
    return reportAndThrow({ name: 'ValidationError', status: 422 });
  }

  const { data, error } = await supabase
    .from('jobs')
    .update({
      interview_at: parsedInput.data.interview_at,
      interview_logged_at: new Date().toISOString(),
    })
    .eq('id', parsedInput.data.jobId)
    .select('*')
    .single();

  if (error) return reportAndThrow(error);

  const parsedOutput = logInterviewOutputSchema.safeParse(data);
  if (!parsedOutput.success) {
    return reportAndThrow(new Error('Invalid log interview response'));
  }

  return parsedOutput.data;
}
