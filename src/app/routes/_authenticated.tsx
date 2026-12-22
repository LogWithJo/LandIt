import { createFileRoute, Outlet } from '@tanstack/react-router';
import { AppLayout } from '@/widgets/app-layout/ui/app-layout';

export const Route = createFileRoute('/_authenticated')({
  // beforeLoad: async ({ location }) => {
  //   if (!(await getSession())) {
  //     throw redirect({ to: '/login', search: { redirect: location.href } });
  //   }
  // },
  component: () => (
    <AppLayout>
      <Outlet />
    </AppLayout>
  ),
});
