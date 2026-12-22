import i18n from '@/shared/config/i18n';
import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

function notify(error: unknown) {
  console.error(error); // وبعدين Sentry هنا
  toast.error(i18n.t('states.error'), { id: 'global-error' });
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: notify }),
  mutationCache: new MutationCache({ onError: notify }),
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});
