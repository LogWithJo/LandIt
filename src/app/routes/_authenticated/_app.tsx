import { AppLayout } from '@/widgets/app-layout/ui/app-layout';
import { createFileRoute, Outlet } from '@tanstack/react-router';

export const Route = createFileRoute('/_authenticated/_app')({
  component: () => (
    <AppLayout>
      <Outlet />
    </AppLayout>
  ),
});
