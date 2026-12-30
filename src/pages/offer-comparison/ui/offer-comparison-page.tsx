import { useMemo, useState } from 'react';
import { Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { offerJobsQueryOptions } from '@/entities/jobs/api/jobs.queries';
import type { Job } from '@/entities/jobs/model/jobs.schema';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/shared/ui/empty';
import { ErrorState } from '@/shared/ui/route-states';
import { OfferComparisonSkeleton } from './offer-comparison-skeleton';

type SortDirection = 'asc' | 'desc';
type WorkModeFilter = 'all' | 'remote' | 'hybrid' | 'onsite';

export default function OfferComparisonPage() {
  const { t } = useTranslation();
  const offersQuery = useQuery(offerJobsQueryOptions());
  const [direction, setDirection] = useState<SortDirection>('desc');
  const [modeFilter, setModeFilter] = useState<WorkModeFilter>('all');

  const offers = useMemo(
    () =>
      [...(offersQuery.data ?? [])].sort(
        (a, b) => b.offer_details!.salary_net - a.offer_details!.salary_net,
      ),
    [offersQuery.data],
  );
  const sortedOffers = direction === 'desc' ? offers : [...offers].reverse();
  const filteredOffers = sortedOffers.filter(
    (job) =>
      modeFilter === 'all' || job.offer_details?.work_mode === modeFilter,
  );
  const bestOffers = offers.slice(0, 3);

  if (offersQuery.isPending) return <OfferComparisonSkeleton />;
  if (offersQuery.isError) return <ErrorState />;

  return (
    <main className="min-w-0 flex-1">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-4 pt-3 md:px-6 md:py-6 lg:px-8">
        <header className="hidden md:block">
          <h1 className="text-3xl font-semibold tracking-tight">
            {t('offerComparison.title')}
          </h1>
          <p className="text-muted-foreground">
            {t('offerComparison.description')}
          </p>
        </header>
        {offers.length === 0 ? (
          <Empty className="rounded-xl border py-16">
            <EmptyHeader>
              <EmptyTitle>{t('offerComparison.empty.title')}</EmptyTitle>
              <EmptyDescription>
                {t('offerComparison.empty.description')}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <>
            <section
              aria-labelledby="best-offers-heading"
              className="flex flex-col gap-4"
            >
              <h2
                id="best-offers-heading"
                className="whitespace-nowrap text-lg font-semibold tracking-tight"
              >
                {t('offerComparison.bestTitle')}
              </h2>
              <div className="grid grid-cols-2 items-end gap-3 md:grid-cols-3 md:items-end md:gap-5">
                {[0, 1, 2].map((index) => {
                  const job = bestOffers[index];
                  return job ? (
                    <BestOfferCard key={job.id} job={job} rank={index + 1} />
                  ) : (
                    <PodiumPlaceholder
                      key={index}
                      rank={index + 1}
                      compact={index === 2 && bestOffers.length === 2}
                    />
                  );
                })}
              </div>
            </section>
            <section
              aria-labelledby="all-offers-heading"
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex w-full items-center justify-between gap-2 md:w-auto">
                  <h2
                    id="all-offers-heading"
                    className="whitespace-nowrap text-lg font-semibold tracking-tight"
                  >
                    {t('offerComparison.allTitle')}
                  </h2>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="md:hidden"
                    onClick={() =>
                      setDirection(direction === 'desc' ? 'asc' : 'desc')
                    }
                  >
                    {t('offerComparison.table.salary')}{' '}
                    {direction === 'desc' ? '↓' : '↑'}
                  </Button>
                </div>
                <div className="hidden flex-wrap items-center gap-2 md:flex">
                  <div className="flex rounded-lg border border-border/60 bg-card p-1">
                    {(
                      ['all', 'remote', 'hybrid', 'onsite'] as WorkModeFilter[]
                    ).map((mode) => (
                      <Button
                        key={mode}
                        type="button"
                        size="sm"
                        variant={modeFilter === mode ? 'secondary' : 'ghost'}
                        onClick={() => setModeFilter(mode)}
                      >
                        {mode === 'all'
                          ? 'All'
                          : t(`jobs.offer.workModes.${mode}`)}
                      </Button>
                    ))}
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setDirection(direction === 'desc' ? 'asc' : 'desc')
                    }
                  >
                    {t('offerComparison.table.salary')}{' '}
                    {direction === 'desc' ? '↓' : '↑'}
                    <span className="sr-only">
                      {t('offerComparison.table.sortSalary')}
                    </span>
                  </Button>
                </div>
                <div className="flex w-full items-center gap-1.5 md:hidden">
                  {(
                    ['all', 'remote', 'hybrid', 'onsite'] as WorkModeFilter[]
                  ).map((mode) => (
                    <Button
                      key={mode}
                      type="button"
                      size="sm"
                      className="flex-1 justify-center px-2 py-1.5 text-xs"
                      variant={modeFilter === mode ? 'secondary' : 'ghost'}
                      onClick={() => setModeFilter(mode)}
                    >
                      {mode === 'all'
                        ? 'All'
                        : t(`jobs.offer.workModes.${mode}`)}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-3">
                {filteredOffers.map((job, index) => (
                  <a
                    href={job.url}
                    target="_blank"
                    rel="noreferrer"
                    key={job.id}
                    className="space-y-3.5 rounded-xl border border-border/60 bg-card px-3.5 py-4 transition-colors hover:border-border md:flex md:items-center md:justify-between md:gap-4 md:space-y-0 md:p-4"
                  >
                    <div className="flex items-start justify-between gap-3 md:items-center">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                        #{index + 1}
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-base leading-snug font-semibold text-foreground md:truncate">
                          {job.title}
                        </h3>
                        <p className="hidden truncate text-sm text-muted-foreground md:block">
                          {job.company}
                        </p>
                        <p className="hidden truncate text-xs text-muted-foreground md:block">
                          {job.apply_type === 'easy_apply'
                            ? 'Easy apply'
                            : 'External'}{' '}
                          · {formatDate(job.saved_at)}
                        </p>
                      </div>
                      <span className="whitespace-nowrap font-bold text-primary md:hidden">
                        {formatSalary(
                          job.offer_details!.salary_net,
                          t('offerComparison.currency'),
                        )}
                      </span>
                    </div>
                    <div className="hidden shrink-0 items-center gap-3 md:flex">
                      <div className="text-end">
                        <Badge variant="outline">
                          {t(
                            `jobs.offer.workModes.${job.offer_details!.work_mode}`,
                          )}
                        </Badge>
                        <span className="font-semibold text-foreground">
                          {formatSalary(
                            job.offer_details!.salary_net,
                            t('offerComparison.currency'),
                          )}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {formatAnnualSalary(
                            job.offer_details!.salary_net,
                            t('offerComparison.currency'),
                          )}
                        </span>
                      </div>
                    </div>
                    <div className="mt-1 flex items-center justify-between border-t border-border/50 pt-3 text-xs leading-relaxed text-muted-foreground md:hidden">
                      <span className="font-medium text-foreground/80">
                        {job.company}
                      </span>
                      <Badge variant="outline">
                        {t(
                          `jobs.offer.workModes.${job.offer_details!.work_mode}`,
                        )}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs leading-relaxed text-muted-foreground md:hidden">
                      <span>
                        {job.apply_type === 'easy_apply'
                          ? 'Easy apply'
                          : 'External'}{' '}
                        · {formatDate(job.saved_at)}
                      </span>
                      <span>
                        {formatAnnualSalary(
                          job.offer_details!.salary_net,
                          t('offerComparison.currency'),
                        )}
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}

function BestOfferCard({ job, rank }: { job: Job; rank: number }) {
  const { t } = useTranslation();
  return (
    <Card
      className={
        rank === 1
          ? 'order-1 col-span-2 min-h-0 rounded-xl border-primary/50 bg-card p-4 shadow-sm ring-1 ring-primary/20 md:order-2 md:col-span-1 md:min-h-[260px] md:p-0 md:py-8'
          : rank === 2
            ? 'order-2 col-span-2 min-h-0 rounded-xl border-border/60 bg-card/70 p-3 text-muted-foreground md:order-1 md:col-span-1 md:min-h-[220px] md:p-0 md:py-6'
            : 'order-3 col-span-2 min-h-0 rounded-xl border-border/40 bg-card/40 p-3 text-muted-foreground md:col-span-1 md:min-h-[190px] md:p-0 md:py-5'
      }
    >
      <CardHeader className="p-0 pb-2.5 md:p-6 md:pb-4">
        <CardTitle className="flex items-center justify-between gap-2 text-base font-semibold tracking-tight">
          <span className="flex items-center gap-2">
            <Trophy aria-hidden="true" />
            {rank === 1 ? '1st' : rank === 2 ? '2nd' : '3rd'} Place
          </span>
          <Badge variant={rank === 1 ? 'default' : 'secondary'}>
            {formatSalary(
              job.offer_details!.salary_net,
              t('offerComparison.currency'),
            )}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2.5 p-0 md:p-6">
        <p className="text-sm font-semibold text-foreground">{job.title}</p>
        <dl className="mt-3 grid gap-2 border-t border-border/50 pt-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Annual est.</dt>
            <dd className="font-medium">
              {formatAnnualSalary(
                job.offer_details!.salary_net,
                t('offerComparison.currency'),
              )}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">
              {t('offerComparison.table.provider')}
            </dt>
            <dd className="text-end font-medium">{job.company}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Apply type</dt>
            <dd className="font-medium">
              {job.apply_type === 'easy_apply' ? 'Easy apply' : 'External'}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Benefits</dt>
            <dd className="max-w-[65%] text-end text-xs text-muted-foreground">
              {benefitsPreview(job)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">
              {t('offerComparison.table.workMode')}
            </dt>
            <dd>
              <Badge variant="outline">
                {t(`jobs.offer.workModes.${job.offer_details!.work_mode}`)}
              </Badge>
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}

function PodiumPlaceholder({
  rank,
  compact = false,
}: {
  rank: number;
  compact?: boolean;
}) {
  const place = rank === 1 ? '1st' : rank === 2 ? '2nd' : '3rd';
  return (
    <Card
      className={`${compact ? 'order-3 col-span-2 min-h-[72px] py-3 md:col-span-1 md:min-h-[190px] md:py-0' : rank === 1 ? 'order-1 col-span-2 md:order-2 md:col-span-1 md:min-h-[260px]' : rank === 2 ? 'order-2 md:order-1 md:col-span-1 md:min-h-[220px]' : 'order-3 min-h-[110px] md:col-span-1 md:min-h-[190px]'} flex flex-col items-center justify-center rounded-xl border-dashed border-border/50 bg-transparent px-3 text-center text-muted-foreground/60 md:px-0`}
    >
      <p className="font-semibold">{place} Place</p>
      <p className="mt-1 text-sm">Add more offers to compare</p>
    </Card>
  );
}

function formatSalary(salary: number, currency: string) {
  return `${salary.toLocaleString()} ${currency}`;
}

function formatAnnualSalary(salary: number, currency: string) {
  return `${(salary * 12).toLocaleString()} ${currency}/yr`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value));
}

function benefitsPreview(job: Job) {
  const details = job.offer_details;
  if (!details) return '—';
  const benefits = [
    details.has_social_insurance ? 'Social insurance' : '',
    details.equipment_provided ? 'Equipment' : '',
    details.flexible_hours ? 'Flexible hours' : '',
    details.pto_days ? `${details.pto_days} PTO days` : '',
  ].filter(Boolean);
  return benefits.join(' · ') || '—';
}
