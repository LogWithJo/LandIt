import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Languages,
  Laptop,
  LogOut,
  Moon,
  Palette,
  Sun,
  UserRound,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getSession, signOut } from '@/shared/api/auth';
import { getTheme, setTheme, themes } from '@/shared/config/theme';
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/ui/avatar';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';

const languages = { en: 'English', ar: 'العربية' } as const;
const demoUser = {
  name: 'Alex Morgan',
  email: 'alex@example.com',
};
const themeIcons = {
  light: Sun,
  dark: Moon,
  system: Laptop,
} as const;

export function SettingsPage() {
  const { t, i18n } = useTranslation();
  const [current, setCurrent] = useState(getTheme);
  const { data: session } = useQuery({
    queryKey: ['session'],
    queryFn: getSession,
  });
  const user = session?.user;
  const name: string =
    user?.user_metadata.full_name ??
    user?.user_metadata.user_name ??
    demoUser.name;
  const email = user?.email ?? demoUser.email;

  return (
    <div className="mx-auto grid w-full max-w-4xl min-w-0 gap-5 px-2 sm:px-4 max-md:space-y-3 max-md:px-4 max-md:pt-3">
      <Card className="hidden overflow-hidden border-sidebar-border/60 bg-card shadow-sm md:block">
        <CardHeader className="border-b border-sidebar-border/60 bg-sidebar/30 px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shadow-sm">
              <UserRound aria-hidden="true" className="size-4" />
            </span>
            <CardTitle className="text-base">{t('settings.profile')}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-5 sm:gap-4 sm:px-6">
          <Avatar className="size-12 ring-2 ring-sidebar-border/60">
            <AvatarImage src={user?.user_metadata.avatar_url} alt={name} />
            <AvatarFallback>{name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="break-words font-medium tracking-tight">{name}</p>
            <p className="break-all text-sm text-muted-foreground">{email}</p>
          </div>
          <Button
            className="min-h-11 shrink-0 px-4"
            variant="destructive"
            onClick={() => void signOut()}
          >
            <LogOut aria-hidden="true" className="size-4" />
            {t('auth.signOut')}
          </Button>
        </CardContent>
      </Card>

      <Card className="hidden overflow-hidden border-sidebar-border/60 bg-card shadow-sm md:block">
        <CardHeader className="border-b border-sidebar-border/60 bg-sidebar/30 px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-xl bg-sidebar-accent text-sidebar-accent-foreground">
              <Palette aria-hidden="true" className="size-4" />
            </span>
            <CardTitle className="text-base">{t('settings.theme')}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="grid w-full gap-2 px-6 py-5 sm:grid-cols-3">
          {themes.map((theme) => (
            <Button
              key={theme}
              className="w-full justify-center gap-2"
              variant={current === theme ? 'default' : 'outline'}
              aria-pressed={current === theme}
              onClick={() => {
                setTheme(theme);
                setCurrent(theme);
              }}
            >
              {(() => {
                const Icon = themeIcons[theme];
                return <Icon aria-hidden="true" className="size-4" />;
              })()}
              {t(`settings.themes.${theme}`)}
            </Button>
          ))}
        </CardContent>
      </Card>

      <Card className="hidden overflow-hidden border-sidebar-border/60 bg-card shadow-sm md:block">
        <CardHeader className="border-b border-sidebar-border/60 bg-sidebar/30 px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-xl bg-sidebar-accent text-sidebar-accent-foreground">
              <Languages aria-hidden="true" className="size-4" />
            </span>
            <CardTitle className="text-base">
              {t('settings.language')}
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="grid w-full gap-2 px-6 py-5 sm:grid-cols-2">
          {Object.entries(languages).map(([code, label]) => (
            <Button
              key={code}
              className="w-full justify-center gap-2"
              variant={i18n.language === code ? 'default' : 'outline'}
              aria-pressed={i18n.language === code}
              onClick={() => void i18n.changeLanguage(code)}
            >
              <Languages aria-hidden="true" className="size-4" />
              {label}
            </Button>
          ))}
        </CardContent>
      </Card>
      <Card className="flex w-full flex-row items-center justify-between gap-3 rounded-xl border border-border/60 bg-card p-3.5 md:hidden">
        <div className="flex min-w-0 flex-1 flex-row items-center gap-3 text-start">
          <Avatar className="size-10 shrink-0">
            <AvatarImage src={user?.user_metadata.avatar_url} alt={name} />
            <AvatarFallback>{name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-medium">{name}</p>
            <p className="truncate text-xs text-muted-foreground">{email}</p>
          </div>
        </div>
        <Button
          variant="destructive"
          size="icon"
          className="size-9 shrink-0 rounded-lg"
          aria-label="Sign out"
          onClick={() => void signOut()}
        >
          <LogOut aria-hidden="true" className="size-4" />
        </Button>
      </Card>
      <Card className="flex w-full flex-row items-center justify-between gap-3 rounded-xl border border-border/60 bg-card p-3.5 md:hidden">
        <div className="flex shrink-0 flex-row items-center gap-2.5">
          <Palette
            aria-hidden="true"
            className="size-4 text-muted-foreground"
          />
          <span className="text-sm font-medium">{t('settings.theme')}</span>
        </div>
        <div className="flex shrink-0 flex-row items-center gap-1 rounded-lg border border-border/60 p-1">
          {themes.map((theme) => {
            const Icon = themeIcons[theme];
            return (
              <Button
                key={theme}
                size="icon"
                className="size-9 rounded-md"
                variant={current === theme ? 'default' : 'ghost'}
                aria-label={t(`settings.themes.${theme}`)}
                aria-pressed={current === theme}
                onClick={() => {
                  setTheme(theme);
                  setCurrent(theme);
                }}
              >
                <Icon aria-hidden="true" className="size-4" />
              </Button>
            );
          })}
        </div>
      </Card>
      <Card className="flex w-full flex-row items-center justify-between gap-3 rounded-xl border border-border/60 bg-card p-3.5 md:hidden">
        <div className="flex shrink-0 flex-row items-center gap-2.5">
          <Languages
            aria-hidden="true"
            className="size-4 text-muted-foreground"
          />
          <span className="text-sm font-medium">{t('settings.language')}</span>
        </div>
        <div className="flex shrink-0 flex-row items-center gap-1">
          {Object.entries(languages).map(([code, label]) => (
            <Button
              key={code}
              size="sm"
              className="rounded-md px-3 py-1.5 text-xs font-medium"
              variant={i18n.language === code ? 'default' : 'outline'}
              aria-pressed={i18n.language === code}
              onClick={() => void i18n.changeLanguage(code)}
            >
              {code === 'en' ? 'EN' : label}
            </Button>
          ))}
        </div>
      </Card>
    </div>
  );
}
