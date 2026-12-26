import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from '@tanstack/react-router';
import {
  Briefcase,
  CalendarDays,
  ChevronUp,
  FileText,
  Home,
  LogOut,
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
  useSidebar,
} from '@/shared/ui/sidebar';
import { TooltipProvider } from '@/shared/ui/tooltip';

function AppSidebar() {
  const APP_NAME = 'Northstar';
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
    '/settings': Settings,
    '/jobs': Briefcase,
    '/interviews': CalendarDays,
    '/cv': FileText,
  } as const;

  return (
    <Sidebar
      collapsible="icon"
      side={i18n.dir() === 'rtl' ? 'right' : 'left'}
      className="border-sidebar-border/60 bg-sidebar"
    >
      <div className="flex h-16 items-center gap-3 border-b border-sidebar-border/60 px-4 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:px-0">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground shadow-sm group-data-[collapsible=icon]:size-8">
          {user?.name.charAt(0).toUpperCase() ?? 'U'}
        </div>
        <div className="min-w-0 group-data-[collapsible=icon]:hidden">
          <p className="truncate text-sm font-semibold tracking-tight text-sidebar-foreground">
            {user?.name ?? APP_NAME}
          </p>
          <p className="truncate text-xs text-sidebar-foreground/60">
            Workspace
          </p>
        </div>
      </div>
      <SidebarContent>
        <div className="border-b border-sidebar-border/60 p-3 pb-4 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:py-3">
          <SidebarMenu className="group-data-[collapsible=icon]:items-center">
            <SidebarMenuItem>
              <SidebarMenuButton
                className="h-10 justify-center gap-2 px-3 text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground active:bg-primary/90 active:text-primary-foreground group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:p-0!"
                render={
                  <Link to="/jobs/new" onClick={() => setOpenMobile(false)} />
                }
              >
                <Plus aria-hidden="true" className="size-4 shrink-0" />
                <span className="group-data-[collapsible=icon]:hidden">
                  {t('nav.newJob')}
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
        <SidebarGroup className="px-3 py-5 group-data-[collapsible=icon]:px-0">
          <SidebarMenu className="group-data-[collapsible=icon]:items-center">
            {navItems.map((item) => (
              <SidebarMenuItem key={item.to}>
                <SidebarMenuButton
                  className="h-10 gap-3 px-3 text-sm font-medium group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:p-0!"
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
              <AvatarFallback className="bg-sidebar-accent text-sidebar-accent-foreground">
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
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <main className="p-4">{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
