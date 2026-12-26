import { createFileRoute, redirect } from '@tanstack/react-router';
import { getProfile, getSession } from '@/shared/api/auth';
import { LogCvPage } from '@/features/log-cv/ui/log-cv-page';

export const Route = createFileRoute('/_authenticated/log-cv')({
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) throw redirect({ href: '/login' });
    const profile = await getProfile(session.user.id);
    if (profile?.cv_content && profile.updated_at)
      throw redirect({ href: '/dashboard' });
  },
  component: LogCvPage,
});
