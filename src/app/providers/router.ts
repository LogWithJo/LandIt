import { createRouter } from '@tanstack/react-router';
import { routeTree } from '../routeTree.gen';
import { supabase } from '@/shared/api/supabase';
import { queryClient } from './query-client';

import {
  ErrorState,
  NotFoundState,
  PendingState,
} from '@/shared/ui/route-states';

export const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPendingComponent: PendingState,
  defaultErrorComponent: ErrorState,
  defaultNotFoundComponent: NotFoundState,

  // 1. Preload data & code when hovering or focusing links
  defaultPreload: 'intent',
  defaultPreloadDelay: 50,

  // 2. Let TanStack Query own caching (prevents double-caching conflicts)
  defaultPreloadStaleTime: 0,

  // 3. Better UX for pending/loading transitions
  defaultPendingMs: 300, // Wait 300ms before showing spinner (avoids flash on fast loads)
  defaultPendingMinMs: 200, // If spinner shows, keep it for at least 200ms (smooth)

  // 4. Scroll & URL behavior
  scrollRestoration: true,
  defaultStructuralSharing: true, // Prevents unnecessary re-renders when search params update
});

let sessionLossRedirecting = false;

supabase?.auth.onAuthStateChange((event) => {
  if (event !== 'SIGNED_OUT') return;

  const currentPath = router.state.location.href;
  const wasAuthenticated = router.state.matches.some(
    (match) => match.routeId === '/_authenticated',
  );
  void queryClient.cancelQueries();
  queryClient.clear();

  if (wasAuthenticated && !sessionLossRedirecting) {
    sessionLossRedirecting = true;
    void router
      .navigate({
        href: `/login?redirect=${encodeURIComponent(currentPath)}`,
      })
      .finally(() => {
        sessionLossRedirecting = false;
      });
    return;
  }

  void router.invalidate();
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
