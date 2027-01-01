import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from '@tanstack/react-router';
import {
  Briefcase,
  CalendarDays,
  ChevronUp,
  GitCompareArrows,
  FileText,
  Home,
  LogOut,
  ListChecks,
  Plus,
  Settings,
  UserRound,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getSession, signOut } from '@/shared/api/auth';
import { navItems } from '@/shared/config/navigation';
import { Button } from '@/shared/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/ui/avatar';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@/shared/ui/sidebar';
import { TooltipProvider } from '@/shared/ui/tooltip';
import { JobsMobileSearch } from '@/features/jobs-search/ui/jobs-search';

function AppSidebar() {
  const APP_NAME = 'LandIt';
  const { t, i18n } = useTranslation();
  const { setOpenMobile } = useSidebar();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [user, setUser] = useState<{
    name: string;
    email: string;
    avatarUrl?: string;
  } | null>(null);
  const pathname = useLocation({ select: (location) => location.pathname });

  useEffect(() => {
    let isMounted = true;

    void getSession().then((session) => {
      if (!isMounted || !session?.user) return;

      const email = session.user.email ?? '';
      const name =
        session.user.user_metadata.full_name ??
        session.user.user_metadata.name ??
        session.user.user_metadata.user_name ??
        email;
      const avatarUrl = session.user.user_metadata.avatar_url;

      setUser({ name, email, avatarUrl });
    });

    return () => {
      isMounted = false;
    };
  }, []);
  const icons = {
    '/dashboard': Home,
    '/tasks': ListChecks,
    '/settings': Settings,
    '/jobs': Briefcase,
    '/interviews': CalendarDays,
    '/cv': FileText,
    '/offer-comp': GitCompareArrows,
  } as const;

  return (
    <Sidebar
      collapsible="icon"
      side={i18n.dir() === 'rtl' ? 'right' : 'left'}
      className="border-sidebar-border/60 bg-sidebar"
    >
      <div className="flex h-16 items-center gap-3 border-b border-sidebar-border/60 px-4 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:px-0">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground group-data-[collapsible=icon]:size-8">
          <Briefcase aria-hidden="true" className="size-4" />
        </div>
        <div className="min-w-0 group-data-[collapsible=icon]:hidden">
          <p className="truncate text-sm font-semibold tracking-tight text-sidebar-foreground">
            {APP_NAME}
          </p>
          <p className="truncate text-xs text-sidebar-foreground/60">
            {t('nav.jobTracker')}
          </p>
        </div>
      </div>
      <SidebarContent>
        <SidebarGroup className="px-3 py-5 group-data-[collapsible=icon]:px-0">
          <SidebarMenu className="group-data-[collapsible=icon]:items-center">
            {navItems.map((item) => (
              <SidebarMenuItem key={item.to}>
                <SidebarMenuButton
                  className="h-10 gap-3 border-0 px-3 text-sm font-medium data-active:bg-accent data-active:text-accent-foreground group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:p-0!"
                  isActive={pathname === item.to}
                  render={
                    <Link to={item.to} onClick={() => setOpenMobile(false)} />
                  }
                >
                  {(() => {
                    const Icon = icons[item.to as keyof typeof icons];
                    return Icon ? <Icon aria-hidden="true" /> : null;
                  })()}
                  <span className="group-data-[collapsible=icon]:hidden">
                    {t(item.labelKey)}
                  </span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border/60 p-3 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:py-3">
        <div className="relative group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
          {isUserMenuOpen && (
            <div className="absolute inset-x-0 bottom-full mb-2 rounded-lg border border-sidebar-border bg-sidebar p-1 shadow-lg">
              <Button
                className="h-9 w-full justify-start gap-2 px-3 text-sm"
                variant="destructive"
                onClick={() => void signOut()}
              >
                <LogOut aria-hidden="true" />
                {t('auth.signOut')}
              </Button>
            </div>
          )}
          <Button
            className="h-auto w-full justify-start gap-3 px-2 py-2 text-start group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:p-0"
            variant="ghost"
            aria-expanded={isUserMenuOpen}
            onClick={() => setIsUserMenuOpen((isOpen) => !isOpen)}
          >
            <Avatar className="size-8 shrink-0">
              <AvatarImage src={user?.avatarUrl} alt={user?.name ?? ''} />
              <AvatarFallback className="border border-border bg-secondary text-secondary-foreground">
                <UserRound aria-hidden="true" className="size-4" />
              </AvatarFallback>
            </Avatar>
            <span className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
              <span className="block truncate text-sm font-medium">
                {user?.name}
              </span>
              <span className="block truncate text-xs text-sidebar-foreground/60">
                {user?.email}
              </span>
            </span>
            <ChevronUp
              aria-hidden="true"
              className={`size-4 shrink-0 transition-transform group-data-[collapsible=icon]:hidden ${isUserMenuOpen ? '' : 'rotate-180'}`}
            />
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

export function AppLayout({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const pathname = useLocation({ select: (location) => location.pathname });
  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen={false}>
        <AppSidebar />
        <SidebarInset>
          <header className="flex h-14 items-center justify-between border-b px-4 md:hidden">
            <SidebarTrigger
              className="size-10"
              aria-label="Open navigation menu"
            />
            {pathname.startsWith('/cv') ||
            pathname.startsWith('/offer-comp') ||
            pathname.startsWith('/settings') ? (
              <div className="min-w-0 text-center">
                <p className="text-sm font-semibold tracking-tight">
                  {pathname.startsWith('/tasks')
                    ? t('nav.tasks')
                    : pathname.startsWith('/cv')
                      ? 'CV'
                      : pathname.startsWith('/offer-comp')
                        ? 'Offer comparison'
                        : 'Settings'}
                </p>
              </div>
            ) : (
              <span className="text-sm font-semibold tracking-tight">
                {pathname.startsWith('/jobs')
                  ? t('nav.jobs')
                  : pathname.startsWith('/interviews')
                    ? t('nav.interviews')
                    : pathname.startsWith('/tasks')
                      ? t('nav.tasks')
                      : 'LandIt'}
              </span>
            )}
            <div className="flex items-center gap-2">
              {pathname.startsWith('/jobs') && <JobsMobileSearch />}
              {pathname.startsWith('/cv') ? (
                <Button
                  nativeButton={false}
                  render={<Link to="/edit-cv" />}
                  className="h-9 px-2.5 text-xs"
                >
                  Edit CV
                </Button>
              ) : (
                <Button
                  nativeButton={false}
                  render={<Link to="/jobs/new" />}
                  className="h-9 gap-1.5 px-2.5"
                >
                  <Plus aria-hidden="true" className="size-4" />
                  <span className="text-xs">{t('dashboard.addJob')}</span>
                </Button>
              )}
            </div>
          </header>
          <main className="min-w-0 overflow-x-hidden p-4">{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
