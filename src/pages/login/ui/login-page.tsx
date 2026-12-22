import { useState } from 'react';
import { useSearch } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { signInWith } from '@/shared/api/auth';
import { authProviders, type AuthProvider } from '@/shared/config/auth';
import { Alert, AlertDescription } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';

const names: Record<AuthProvider, string> = {
  google: 'Google',
  github: 'GitHub',
};

export function LoginPage() {
  const { t } = useTranslation();
  const { redirect } = useSearch({ from: '/login' });
  const [failed, setFailed] = useState(false);

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-3 p-4">
      {failed && (
        <Alert variant="destructive">
          <AlertDescription>{t('auth.error')}</AlertDescription>
        </Alert>
      )}
      {authProviders.map((provider) => (
        <Button
          key={provider}
          onClick={() =>
            signInWith(provider, redirect).catch(() => setFailed(true))
          }
        >
          {t('auth.continueWith', { provider: names[provider] })}
        </Button>
      ))}
    </main>
  );
}
