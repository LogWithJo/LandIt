import { RouterProvider } from '@tanstack/react-router';
import { QueryClientProviderApp } from './query-client-provider';
import { router } from './router';
import { useTranslation } from 'react-i18next';
import { DirectionProvider } from '@base-ui/react/direction-provider';
import { Toaster } from 'sonner';

export function AppProviders() {
  const { i18n } = useTranslation();
  return (
    <DirectionProvider direction={i18n.dir()}>
      <QueryClientProviderApp>
        <Toaster />
        <RouterProvider router={router} />
      </QueryClientProviderApp>
    </DirectionProvider>
  );
}
