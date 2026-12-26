import { useMutation, useQueryClient } from '@tanstack/react-query';
import { editCv } from './edit-cv.api';
import type { EditCvInput } from '../model/edit-cv.schema';

export function useEditCv() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, input }: { userId: string; input: EditCvInput }) =>
      editCv(userId, input),
    onSuccess: (_data, variables) =>
      queryClient.invalidateQueries({ queryKey: ['get-cv', variables.userId] }),
  });
}
