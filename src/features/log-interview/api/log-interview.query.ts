import { useMutation, useQueryClient } from '@tanstack/react-query';
import { jobsKeys } from '@/entities/jobs/model/jobs.keys';
import { logInterview } from './log-interview.api';
import type { LogInterviewInput } from '../model/log-interview.schema';

export function useLogInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: LogInterviewInput) => logInterview(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: jobsKeys.all,
        refetchType: 'active',
      });
    },
  });
}
