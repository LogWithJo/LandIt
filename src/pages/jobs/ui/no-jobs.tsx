import { Link, useNavigate } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  EmptyMedia,
} from '@/shared/ui/empty';
import { Button } from '@/shared/ui/button';

function NoJobs({ hasSearch = false }: { hasSearch?: boolean }) {
  const { t } = useTranslation();
  const navigate = useNavigate({ from: '/jobs/' });

  return (
    <Empty className="rounded-xl border border-border/60 bg-card/40 py-16">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Plus aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>
          {hasSearch ? t('jobs.empty.searchTitle') : t('jobs.empty.title')}
        </EmptyTitle>
        <EmptyDescription>
          {hasSearch
            ? t('jobs.empty.searchDescription')
            : t('jobs.empty.description')}
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        {hasSearch && (
          <Button
            onClick={() =>
              void navigate({
                replace: true,
                search: (current) => ({
                  ...current,
                  q: undefined,
                  offset: 0,
                }),
              })
            }
            variant="outline"
          >
            {t('jobs.search.clear')}
          </Button>
        )}
        <Button nativeButton={false} render={<Link to="/jobs/new" />}>
          <Plus data-icon="inline-start" aria-hidden="true" />
          {t('jobs.empty.addJob')}
        </Button>
      </EmptyContent>
    </Empty>
  );
}

export default NoJobs;
