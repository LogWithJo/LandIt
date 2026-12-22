import { RouterProvider } from '@tanstack/react-router';
import { QueryClientProviderApp } from './query-client-provider';
import { router } from './router';
import { DirectionProvider } from '@base-ui/react/direction-provider';
import { Toaster } from 'sonner';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, AlertDescription } from '@/shared/ui/alert';
import { reportError } from '@/shared/lib/errors';

export function AppProviders() {
  const { i18n, t } = useTranslation();
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    const onError = (event: ErrorEvent) => {
      if (
        /Loading chunk|dynamically imported module|Failed to fetch dynamically imported/i.test(
          event.message,
        )
      ) {
        event.preventDefault();
        const key = 'chunk-reload-attempted';
        if (!sessionStorage.getItem(key)) {
          sessionStorage.setItem(key, '1');
          window.location.reload();
        }
      } else {
        reportError(event.error);
      }
    };
    const onRejection = (event: PromiseRejectionEvent) =>
      reportError(event.reason);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);
  return (
    <DirectionProvider direction={i18n.dir()}>
      <QueryClientProviderApp>
        <Toaster />
        {!online && (
          <Alert role="status">
            <AlertDescription>{t('app.offline')}</AlertDescription>
          </Alert>
        )}
        <RouterProvider router={router} />
      </QueryClientProviderApp>
    </DirectionProvider>
  );
}
