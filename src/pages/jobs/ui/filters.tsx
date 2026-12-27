import { Link, useSearch } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { jobFilters, type Filter } from '@/pages/jobs/model/filters';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { cn } from '@/shared/lib/utils';
import { jobFilterCountsQueryOptions } from '@/entities/jobs/api/jobs.queries';
import { useTranslation } from 'react-i18next';
import { useEffect, useRef } from 'react';

function Filters() {
  const { stage, view } = useSearch({ from: '/_authenticated/_app/jobs/' });
  const activeFilter: Filter = view === 'closed' ? 'closed' : stage;
  const { t } = useTranslation();
  const { data: filterCounts } = useQuery(jobFilterCountsQueryOptions());
  const tabsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    tabsRef.current
      ?.querySelector<HTMLElement>('[aria-current="page"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [activeFilter]);

  return (
    <div
      ref={tabsRef}
      className="flex w-full min-w-0 flex-wrap items-center gap-1.5 rounded-xl border border-border/60 bg-card p-1.5 md:gap-1 md:rounded-lg md:bg-muted/50 md:p-1"
      role="group"
      aria-label="Job filters"
    >
      {jobFilters.map((filter) => {
        const isActive = activeFilter === filter.value;
        const count =
          filter.value === 'closed'
            ? (filterCounts?.closed ?? 0)
            : ((filterCounts?.stages ?? []).find(
                ({ stage: filterStage }) => filterStage === filter.value,
              )?.count ?? 0);

        return (
          <Button
            key={filter.value}
            nativeButton={false}
            size="sm"
            variant="ghost"
            render={
              <Link
                to="."
                search={(current) => ({
                  ...current,
                  stage: filter.value === 'closed' ? undefined : filter.value,
                  view: filter.value === 'closed' ? 'closed' : undefined,
                  offset: 0,
                })}
                replace
                preload="intent"
                aria-current={isActive ? 'page' : undefined}
              />
            }
            className={cn(
              'inline-flex min-w-[30%] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors md:h-11 md:min-w-0 md:gap-2 md:rounded-md md:px-3 md:text-sm',
              isActive
                ? 'border-transparent bg-primary text-primary-foreground md:shadow-sm md:hover:bg-primary md:hover:text-primary-foreground'
                : 'bg-muted/40 text-muted-foreground hover:bg-muted md:bg-transparent md:hover:bg-background/50',
            )}
          >
            <filter.icon data-icon="inline-start" aria-hidden="true" />
            {filter.value === 'closed'
              ? t('jobs.stages.closed')
              : t(`jobs.stages.${filter.value}`)}
            <Badge
              variant="secondary"
              className={cn(
                'rounded-full px-1.5 text-xs tabular-nums md:px-2',
                isActive
                  ? 'bg-primary-foreground/20 text-primary-foreground'
                  : 'bg-muted text-muted-foreground',
              )}
            >
              {count}
            </Badge>
          </Button>
        );
      })}
    </div>
  );
}

export default Filters;
