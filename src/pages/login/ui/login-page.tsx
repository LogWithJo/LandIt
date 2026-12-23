import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  CircleUserRound,
  Globe2,
  LogIn,
  ShieldCheck,
} from 'lucide-react';
import { signInWith } from '@/shared/api/auth';
import { authProviders, type AuthProvider } from '@/shared/config/auth';
import { Alert, AlertDescription } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader } from '@/shared/ui/card';
import { useSearch } from '@tanstack/react-router';

const names: Record<AuthProvider, string> = {
  google: 'Google',
  github: 'GitHub',
};

const providerIcons: Record<AuthProvider, typeof Globe2> = {
  google: Globe2,
  github: CircleUserRound,
};

export function LoginPage() {
  const { t } = useTranslation();
  const { redirect, error, error_code, error_description } = useSearch({
    from: '/login',
  }) as {
    redirect?: string;
    error?: string;
    error_code?: string;
    error_description?: string;
  };
  const [failed, setFailed] = useState(
    Boolean(error || error_code || error_description),
  );

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-muted/30 p-4">
      <div className="pointer-events-none absolute -start-24 -top-24 size-72 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -end-24 -bottom-24 size-72 rounded-full bg-secondary blur-3xl" />

      <Card className="relative w-full max-w-md border-border/60 bg-card/95 shadow-2xl shadow-primary/5 backdrop-blur-sm">
        <CardHeader className="flex flex-col items-center px-6 pb-5 pt-8 text-center sm:px-10 sm:pt-10">
          <div className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20 ring-8 ring-primary/10">
            <LogIn aria-hidden="true" className="size-6" />
          </div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            {t('auth.loginTitle', { defaultValue: 'Welcome back' })}
          </h1>
          <p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">
            {t('auth.loginDescription', {
              defaultValue: 'Sign in to continue to your workspace.',
            })}
          </p>
        </CardHeader>

        <CardContent className="space-y-4 px-6 pb-8 sm:px-10 sm:pb-10">
          {failed && (
            <Alert variant="destructive">
              <AlertDescription>{t('auth.error')}</AlertDescription>
            </Alert>
          )}
          <div className="space-y-3">
            {authProviders.map((provider) => {
              const ProviderIcon = providerIcons[provider];

              return (
                <Button
                  className="h-11 w-full justify-between rounded-xl px-4 text-sm shadow-sm transition-transform hover:-translate-y-0.5 hover:shadow-md"
                  key={provider}
                  variant="outline"
                  onClick={() =>
                    signInWith(provider, redirect).catch(() => setFailed(true))
                  }
                >
                  <span className="flex items-center gap-3">
                    <ProviderIcon aria-hidden="true" className="size-5" />
                    {t('auth.continueWith', { provider: names[provider] })}
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 text-muted-foreground"
                  />
                </Button>
              );
            })}
          </div>
          <div className="flex items-center justify-center gap-2 pt-2 text-xs text-muted-foreground">
            <ShieldCheck aria-hidden="true" className="size-4 text-primary" />
            <span>
              {t('auth.secureSignIn', { defaultValue: 'Secure sign in' })}
            </span>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
