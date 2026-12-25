import { useMutation, useQueryClient } from '@tanstack/react-query';
import { jobsKeys } from '@/entities/jobs/model/jobs.keys';
import { deleteJob } from './delete-job.api';

export function useDeleteSavedJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (jobId: string | number) => deleteJob(jobId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: jobsKeys.all,
        refetchType: 'active',
      });
    },
  });
}
