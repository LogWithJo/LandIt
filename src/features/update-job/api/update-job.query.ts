import { jobsKeys } from '@/entities/jobs/model/jobs.keys';
import { UpdateJobInput } from '@/entities/jobs/model/jobs.schema';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { updateJob } from './update-job.api';

export function useUpdateJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ jobId, input }: { jobId: string; input: UpdateJobInput }) =>
      updateJob(jobId, input),
    onSuccess: async (job) => {
      queryClient.setQueryData(jobsKeys.detail(String(job.id)), job);
      await queryClient.invalidateQueries({
        queryKey: jobsKeys.all,
        refetchType: 'all',
      });
    },
  });
}
