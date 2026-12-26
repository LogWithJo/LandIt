import { jobsKeys } from '@/entities/jobs/model/jobs.keys';
import { UpdateJobInput } from '@/entities/jobs/model/jobs.schema';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import {
  markJobNoResponse,
  markJobRejected,
  reopenJob,
  updateJob,
  logInterview,
  acceptOffer,
  declineOffer,
} from './update-job.api';
import { useRouter } from '@tanstack/react-router';

export function useUpdateJob() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: ({ jobId, input }: { jobId: string; input: UpdateJobInput }) =>
      updateJob(jobId, input),
    onSuccess: async (job) => {
      queryClient.setQueryData(jobsKeys.detail(String(job.id)), job);
      await queryClient.invalidateQueries({
        queryKey: jobsKeys.all,
        refetchType: 'active',
      });
      await router.invalidate();
    },
  });
}

function useOutcomeMutation(
  mutationFn: (jobId: string | number) => Promise<unknown>,
) {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn,
    onSuccess: async (job) => {
      const updatedJob = job as { id: number };
      queryClient.setQueryData(jobsKeys.detail(String(updatedJob.id)), job);
      await queryClient.invalidateQueries({
        queryKey: jobsKeys.all,
        refetchType: 'active',
      });
      await router.invalidate();
    },
  });
}

export function useMarkJobNoResponse() {
  return useOutcomeMutation(markJobNoResponse);
}

export function useMarkJobRejected() {
  return useOutcomeMutation(markJobRejected);
}

export function useReopenJob() {
  return useOutcomeMutation(reopenJob);
}

export function useAcceptOffer() {
  return useOutcomeMutation(acceptOffer);
}

export function useDeclineOffer() {
  return useOutcomeMutation(declineOffer);
}

export function useInterviewUpdate() {
  return useUpdateJob();
}

export function useLogInterview() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: ({
      jobId,
      interviewAt,
    }: {
      jobId: string;
      interviewAt: string;
    }) => logInterview(jobId, interviewAt),
    onSuccess: async (job) => {
      queryClient.setQueryData(jobsKeys.detail(String(job.id)), job);
      await queryClient.invalidateQueries({
        queryKey: jobsKeys.all,
        refetchType: 'active',
      });
      await router.invalidate();
    },
  });
}
