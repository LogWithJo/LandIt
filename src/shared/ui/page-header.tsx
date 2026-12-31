import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/button';
import { SidebarTrigger } from '@/shared/ui/sidebar';

type PageHeaderProps = {
  title: string;
  description: string;
  showNewJob?: boolean;
  showSidebarTrigger?: boolean;
  trailingContent?: ReactNode;
  className?: string;
};

export function PageHeader({
  title,
  description,
  showNewJob = false,
  showSidebarTrigger = false,
  trailingContent,
  className,
}: PageHeaderProps) {
  const { t } = useTranslation();

  return (
    <header
      className={`group/header flex min-h-14 items-center gap-4 border-b border-border/60 px-4 py-2 pb-4 ${className ?? ''}`}
    >
      {showSidebarTrigger && (
        <SidebarTrigger className="hidden md:inline-flex" />
      )}
      <div className="flex min-w-0 flex-1 items-center justify-between gap-4 transition-[opacity,visibility] duration-300 motion-reduce:transition-none max-md:group-has-[[data-search-open=true]]/header:invisible max-md:group-has-[[data-search-open=true]]/header:opacity-0">
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold tracking-tight">
            {title}
          </h1>
          <p className="text-xs text-muted-foreground md:truncate">
            {description}
          </p>
        </div>
        {(trailingContent || showNewJob) && (
          <div className="flex shrink-0 items-center gap-2">
            {trailingContent}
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
        )}
      </div>
    </header>
  );
}
