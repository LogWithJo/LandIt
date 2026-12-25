import { Link, useSearch } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { jobFilters, type Filter } from '@/pages/jobs/model/filters';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { cn } from '@/shared/lib/utils';
import { jobFilterCountsQueryOptions } from '@/entities/jobs/api/jobs.queries';
import { useTranslation } from 'react-i18next';

function Filters() {
  const { stage, view } = useSearch({ from: '/_authenticated/_app/jobs/' });
  const activeFilter: Filter = view === 'closed' ? 'closed' : stage;
  const { t } = useTranslation();
  const { data: filterCounts } = useQuery(jobFilterCountsQueryOptions());

  return (
    <div
      className="flex w-full items-center gap-1 overflow-x-auto rounded-lg border border-border/60 bg-muted/50 p-1"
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
              'h-8 flex-1 shrink-0 items-center gap-2 rounded-md px-3 text-base font-medium whitespace-nowrap transition-all duration-150',
              isActive
                ? 'border-primary/40 bg-card text-foreground shadow-sm ring-1 ring-border/50 hover:bg-card hover:text-foreground'
                : 'text-muted-foreground hover:bg-background/50 hover:text-foreground',
            )}
          >
            <filter.icon data-icon="inline-start" aria-hidden="true" />
            {filter.value === 'closed'
              ? t('jobs.stages.closed')
              : t(`jobs.stages.${filter.value}`)}
            <Badge
              variant="secondary"
              className="rounded-full bg-muted px-1.5 py-0.5 text-[11px] tabular-nums"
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
