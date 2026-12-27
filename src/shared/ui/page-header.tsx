import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/button';
import { SidebarTrigger } from '@/shared/ui/sidebar';

type PageHeaderProps = {
  title: string;
  description: string;
  showNewJob?: boolean;
  showSidebarTrigger?: boolean;
  className?: string;
};

export function PageHeader({
  title,
  description,
  showNewJob = false,
  showSidebarTrigger = false,
  className,
}: PageHeaderProps) {
  const { t } = useTranslation();

  return (
    <header
      className={`flex min-h-14 items-center gap-4 border-b border-border/60 px-4 py-2 pb-4 ${className ?? ''}`}
    >
      {showSidebarTrigger && (
        <SidebarTrigger className="hidden md:inline-flex" />
      )}
      <div className="flex min-w-0 flex-1 items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold tracking-tight">
            {title}
          </h1>
          <p className="text-xs text-muted-foreground md:truncate">
            {description}
          </p>
        </div>
        {showNewJob && (
          <Button
            nativeButton={false}
            className="hidden shrink-0 gap-2 md:inline-flex"
            render={<Link to="/jobs/new" />}
          >
            <Plus aria-hidden="true" />
            {t('nav.newJob')}
          </Button>
        )}
      </div>
    </header>
  );
}
