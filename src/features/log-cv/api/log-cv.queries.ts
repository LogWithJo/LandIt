import { useMutation, useQueryClient } from '@tanstack/react-query';
import { saveCv } from './log-cv.api';

export function useLogCv() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      cv,
    }: {
      userId: string;
      cv: Record<string, unknown>;
    }) => saveCv(userId, { cv_content: cv }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile'] }),
  });
}
