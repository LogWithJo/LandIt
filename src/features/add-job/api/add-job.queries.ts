import { useMutation, useQueryClient } from '@tanstack/react-query';
import { addJob } from './add-job.api';
import type { AddJobInput } from '../model/add-job.schema';
import { jobsKeys } from '@/entities/jobs/model/jobs.keys';

export function useAddJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AddJobInput) => addJob(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: jobsKeys.all });
    },
  });
}
