import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { getSession } from '@/shared/api/auth';

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: async ({ location }) => {
    if (!(await getSession())) {
      throw redirect({
        href: `/login?redirect=${encodeURIComponent(location.href)}`,
      });
    }
  },
  component: () => <Outlet />,
});
