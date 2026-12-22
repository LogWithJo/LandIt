import { createFileRoute, redirect } from '@tanstack/react-router';
import { getSession } from '@/shared/api/auth';
import { LoginPage } from '@/pages/login/ui/login-page';

const safePath = (value: unknown) =>
  typeof value === 'string' && /^\/(?![/\\])[\w\-./?=&%#]*$/.test(value)
    ? value
    : undefined;

export const Route = createFileRoute('/login')({
  validateSearch: (search): { redirect?: string } => ({
    redirect: safePath(search.redirect),
  }),
  beforeLoad: async ({ search }) => {
    if (await getSession()) {
      throw redirect({ href: search.redirect ?? '/dashboard' });
    }
  },
  component: LoginPage,
});
