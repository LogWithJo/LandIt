import { queryOptions } from '@tanstack/react-query';
import { getCv } from './get-cv.api';

export const cvQueryOptions = (userId: string) =>
  queryOptions({ queryKey: ['get-cv', userId], queryFn: () => getCv(userId) });
