import { supabase } from '@/shared/api/supabase';
import i18n from '@/shared/config/i18n';
import { reportError } from '@/shared/lib/errors';
import { jobSchema, type Job } from '@/entities/jobs/model/jobs.schema';
import { toast } from 'sonner';
import { addJobSchema, type AddJobInput } from '../model/add-job.schema';

function reportAndThrow(error: unknown): never {
  reportError(error);
  throw error;
}

export async function addJob(props: AddJobInput): Promise<Job> {
  const parsedInput = addJobSchema.safeParse(props);
  if (!parsedInput.success) {
    return reportAndThrow({
      name: 'ValidationError',
      status: 422,
    });
  }

  if (!supabase) {
    return reportAndThrow(new Error('Supabase is not configured'));
  }

  const jobInput = {
    title: parsedInput.data.title,
    company: parsedInput.data.company,
    description: parsedInput.data.desc,
    url: parsedInput.data.url,
    apply_type: parsedInput.data.apply_type,
  };

  const { data: userData, error: authError } = await supabase.auth.getUser();
  if (authError) {
    return reportAndThrow(authError);
  }
  if (!userData.user) {
    return reportAndThrow({
      name: 'AuthenticationError',
      status: 401,
    });
  }

  const { data, error } = await supabase
    .from('jobs')
    .insert({
      ...jobInput,
      user_id: userData.user.id,
    })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      toast.error(i18n.t('errors.duplicateNote'), { id: 'duplicate-note' });
    }
    return reportAndThrow(error);
  }

  const parsedJob = jobSchema.safeParse(data);
  if (!parsedJob.success) {
    return reportAndThrow(new Error('Invalid job response'));
  }

  return parsedJob.data;
}
