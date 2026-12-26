import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { getProfile, getSession } from '@/shared/api/auth';

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: async ({ location }) => {
    const session = await getSession();
    if (!session) {
      throw redirect({
        href: `/login?redirect=${encodeURIComponent(location.href)}`,
      });
    }
    if (location.pathname !== '/log-cv') {
      const profile = await getProfile(session.user.id);
      if (!profile?.cv_content || !profile.updated_at)
        throw redirect({ href: '/log-cv' });
    }
  },
  component: () => <Outlet />,
});
