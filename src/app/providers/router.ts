import { createRouter } from '@tanstack/react-router';
import { routeTree } from '../routeTree.gen';
import { supabase } from '@/shared/api/supabase';
import { queryClient } from './query-client';

supabase?.auth.onAuthStateChange((event) => {
  if (event === 'SIGNED_OUT') setTimeout(() => void router.invalidate(), 0);
});

import {
  ErrorState,
  NotFoundState,
  PendingState,
} from '@/shared/ui/route-states';

export const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: 'intent',
  defaultPendingComponent: PendingState,
  defaultErrorComponent: ErrorState,
  defaultNotFoundComponent: NotFoundState,
});
