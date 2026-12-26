import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Trophy } from 'lucide-react';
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
import { ErrorState, PendingState } from '@/shared/ui/route-states';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';

type SortDirection = 'asc' | 'desc';

export default function OfferComparisonPage() {
  const { t } = useTranslation();
  const offersQuery = useQuery(offerJobsQueryOptions());
  const [direction, setDirection] = useState<SortDirection>('desc');

  const offers = useMemo(
    () =>
      [...(offersQuery.data ?? [])].sort(
        (a, b) => b.offer_details!.salary_net - a.offer_details!.salary_net,
      ),
    [offersQuery.data],
  );
  const sortedOffers = direction === 'desc' ? offers : [...offers].reverse();
  const bestOffers = offers.slice(0, 3);

  if (offersQuery.isPending) return <PendingState />;
  if (offersQuery.isError) return <ErrorState />;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 p-4 sm:p-6 lg:p-8">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">
          {t('offerComparison.title')}
        </h1>
        <p className="text-muted-foreground">
          {t('offerComparison.description')}
        </p>
      </header>
      {offers.length === 0 ? (
        <Empty className="border">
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
            <h2 id="best-offers-heading" className="text-xl font-semibold">
              {t('offerComparison.bestTitle')}
            </h2>
            <div className="grid gap-4 md:grid-cols-3">
              {bestOffers.map((job, index) => (
                <BestOfferCard key={job.id} job={job} rank={index + 1} />
              ))}
            </div>
          </section>
          <section
            aria-labelledby="all-offers-heading"
            className="flex flex-col gap-4"
          >
            <h2 id="all-offers-heading" className="text-xl font-semibold">
              {t('offerComparison.allTitle')}
            </h2>
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('offerComparison.table.offer')}</TableHead>
                      <TableHead>
                        {t('offerComparison.table.provider')}
                      </TableHead>
                      <TableHead>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setDirection(direction === 'desc' ? 'asc' : 'desc')
                          }
                          aria-label={t('offerComparison.table.sortSalary')}
                        >
                          {t('offerComparison.table.salary')}
                          {direction === 'desc' ? (
                            <ArrowDown aria-hidden="true" />
                          ) : (
                            <ArrowUp aria-hidden="true" />
                          )}
                        </Button>
                      </TableHead>
                      <TableHead>
                        {t('offerComparison.table.workMode')}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedOffers.map((job) => (
                      <TableRow key={job.id}>
                        <TableCell className="font-medium">
                          {job.title}
                        </TableCell>
                        <TableCell>{job.company}</TableCell>
                        <TableCell>
                          {formatSalary(
                            job.offer_details!.salary_net,
                            t('offerComparison.currency'),
                          )}
                        </TableCell>
                        <TableCell>
                          {t(
                            `jobs.offer.workModes.${job.offer_details!.work_mode}`,
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </section>
        </>
      )}
    </main>
  );
}

function BestOfferCard({ job, rank }: { job: Job; rank: number }) {
  const { t } = useTranslation();
  return (
    <Card className={rank === 1 ? 'border-primary' : undefined}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <Trophy aria-hidden="true" />
            {t('offerComparison.rank', { rank })}
          </span>
          <Badge variant={rank === 1 ? 'default' : 'secondary'}>
            {formatSalary(
              job.offer_details!.salary_net,
              t('offerComparison.currency'),
            )}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <p className="font-semibold">{job.title}</p>
        <p className="text-muted-foreground">{job.company}</p>
        <p className="text-sm">
          {t(`jobs.offer.workModes.${job.offer_details!.work_mode}`)}
        </p>
      </CardContent>
    </Card>
  );
}

function formatSalary(salary: number, currency: string) {
  return `${salary.toLocaleString()} ${currency}`;
}
