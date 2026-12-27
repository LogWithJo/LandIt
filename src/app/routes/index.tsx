import LandingPage from '@/pages/landing/ui/landing-page';
import { createFileRoute, redirect } from '@tanstack/react-router';
import { getSession } from '@/shared/api/auth';

export const Route = createFileRoute('/')({
  beforeLoad: async () => {
    if (await getSession()) {
      throw redirect({ href: '/jobs' });
    }
  },
  component: LandingPage,
});
