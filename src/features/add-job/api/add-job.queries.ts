import { useMutation, useQueryClient } from '@tanstack/react-query';
import { addJob } from './add-job.api';
import type { AddJobInput } from '../model/add-job.schema';
import { jobsKeys } from '@/entities/jobs/model/jobs.keys';
import { useRouter } from '@tanstack/react-router';

export function useAddJob() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (input: AddJobInput) => addJob(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: jobsKeys.all,
        refetchType: 'active',
      });
      await router.invalidate();
    },
  });
}
