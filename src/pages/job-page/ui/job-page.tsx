import { Link, useParams } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { ApplyButton } from '@/shared/ui/apply-button';
import { DeleteSavedJobButton } from '@/features/delete-job/ui/delete-saved-job-button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Separator } from '@/shared/ui/separator';
import { jobQueryOptions } from '@/entities/jobs/api/jobs.queries';
import { PendingState, ErrorState } from '@/shared/ui/route-states';
import OfferJobPage from './offer-job-page';
import { JobOutcomeActions } from '@/features/update-job/ui/job-outcome-actions';

function JobPage() {
  const { jobId } = useParams({ from: '/_authenticated/jobs/$jobId' });
  const { t, i18n } = useTranslation();
  const query = useQuery(jobQueryOptions(jobId));
  const job = query.data;
  if (query.isPending) return <PendingState />;
  if (query.isError || !job) return <ErrorState />;
  if (job.stage === 'offer') return <OfferJobPage job={job} />;
  const formatDate = (date: string) =>
    new Intl.DateTimeFormat(i18n.language, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(date));
  const source = new URL(job.url).hostname.replace(/^www\./, '');
  const isSaved = job.stage === 'saved';
  const isApplied =
    job.stage === 'applied' &&
    job.outcome !== 'no_response' &&
    job.outcome !== 'rejected';

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          nativeButton={false}
          variant="ghost"
          render={<Link to="/jobs" />}
          className="-ms-2 text-muted-foreground"
        >
          <ArrowLeft data-icon="inline-start" aria-hidden="true" />
          {t('jobs.detail.back')}
        </Button>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-5 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-2">
            <CardTitle className="text-2xl font-semibold leading-snug tracking-tight sm:text-3xl">
              {job.title}
            </CardTitle>
            <p className="flex flex-wrap items-center gap-2 text-base text-muted-foreground">
              <span>{job.company}</span>
              <Badge variant="outline" className="text-xs">
                {t(`jobs.applyTypes.${job.apply_type}`)}
              </Badge>
              <span className="text-sm">
                {t('jobs.detail.savedOn', { date: formatDate(job.saved_at) })}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:shrink-0">
            {isSaved && (
              <ApplyButton jobId={job.id} jobUrl={job.url} size="lg" />
            )}

            {isApplied && (
              <JobOutcomeActions variant="buttons" jobId={job.id} />
            )}

            <Button
              nativeButton={false}
              variant="outline"
              size="lg"
              render={<a href={job.url} target="_blank" rel="noreferrer" />}
            >
              {t('jobs.detail.openSource')}
              <ExternalLink
                data-icon="inline-end"
                aria-hidden="true"
                className="h-3.5 w-3.5"
              />
            </Button>
            {isSaved && <DeleteSavedJobButton jobId={job.id} />}
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(16rem,0.8fr)]">
        <Card className="order-2 lg:order-1">
          <CardHeader className="px-6 pt-6 sm:px-8 sm:pt-8">
            <CardTitle
              id="job-description-title"
              className="text-lg font-semibold"
            >
              {t('jobs.detail.description')}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-6 pb-6 sm:px-8 sm:pb-8">
            <Separator className="mb-5" />
            <DescriptionContent
              description={job.description}
              fallback={t('jobs.detail.noDescription')}
            />
          </CardContent>
        </Card>

        <Card className="order-1 self-start lg:order-2 lg:sticky lg:top-6">
          <CardHeader className="px-6 pt-6 sm:px-8 sm:pt-8">
            <CardTitle
              id="application-status-title"
              className="text-lg font-semibold"
            >
              {t('jobs.detail.applicationStatus')}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-6 pb-6 sm:px-8 sm:pb-8">
            <Separator className="mb-3" />
            <div className="flex flex-col">
              <StatusRow
                label={t('jobs.detail.stage')}
                value={t(`jobs.stages.${job.stage}`)}
                badgeClassName="border-sky-500/20 bg-sky-500/10 text-sky-400"
              />
              <StatusRow
                label={t('jobs.detail.outcome')}
                value={t(`jobs.outcomes.${job.outcome}`)}
                badgeClassName="border-amber-500/20 bg-amber-500/10 text-amber-400"
              />
              <StatusRow
                label={t('jobs.detail.applyMethod')}
                value={t(`jobs.applyTypes.${job.apply_type}`)}
                badgeClassName="border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
              />
              <StatusRow
                label={t('jobs.detail.timeline')}
                value={t('jobs.detail.savedOn', {
                  date: formatDate(job.saved_at),
                })}
              />
              <div className="flex items-center justify-between gap-4 border-b border-border/50 py-2.5 last:border-b-0">
                <span className="text-sm font-medium">
                  {t('jobs.detail.sourceLink')}
                </span>
                <a
                  href={job.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-w-0 items-center gap-1.5 text-end text-sm text-sky-400 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="truncate">{source}</span>
                  <ExternalLink
                    data-icon="inline-end"
                    aria-hidden="true"
                    className="h-3.5 w-3.5"
                  />
                </a>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

const descriptionHeaders = new Set([
  'Key Responsibilities',
  'Required Skills & Qualifications',
  'Nice to Have',
]);

function DescriptionContent({
  description,
  fallback,
}: {
  description: string | null;
  fallback: string;
}) {
  const [expanded, setExpanded] = useState(false);
  if (!description) {
    return (
      <p className="text-sm leading-7 text-muted-foreground">{fallback}</p>
    );
  }

  const lines = description
    .replace(/\s*(?:…|\.\.\.)\s*more\s*$/i, '')
    .replace(/\.([A-Z])/g, '. $1')
    .replace(
      /(Working Model:|Experience Level:|Key Responsibilities|Required Skills & Qualifications|Nice to Have)/g,
      '\n$1',
    )
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const content: ReactNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (descriptionHeaders.has(line)) {
      const bullets: string[] = [];
      index += 1;
      while (index < lines.length && !descriptionHeaders.has(lines[index])) {
        bullets.push(lines[index].replace(/^[•*-]\s*/, ''));
        index += 1;
      }
      content.push(
        <section key={line}>
          <h3 className="mt-6 mb-2 font-semibold text-foreground">{line}</h3>
          <ul className="list-disc space-y-1.5 ps-5 text-sm leading-7 text-muted-foreground">
            {bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
        </section>,
      );
      continue;
    }

    content.push(
      <p
        key={`${line}-${index}`}
        className="text-sm leading-7 text-muted-foreground"
      >
        {line}
      </p>,
    );
    index += 1;
  }

  return (
    <>
      <div
        className={`flex flex-col gap-2 ${expanded ? '' : 'line-clamp-8'} md:line-clamp-none`}
      >
        {content}
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="mt-3 px-0 text-primary md:hidden"
        onClick={() => setExpanded((value) => !value)}
      >
        {expanded ? 'Show less' : 'Read more'}
      </Button>
    </>
  );
}

function StatusRow({
  label,
  value,
  badgeClassName,
}: {
  label: string;
  value: string;
  badgeClassName?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border/50 py-2.5 last:border-b-0">
      <span className="text-sm font-medium">{label}</span>
      {badgeClassName ? (
        <Badge variant="outline" className={badgeClassName}>
          {value}
        </Badge>
      ) : (
        <span className="text-end text-sm text-muted-foreground">{value}</span>
      )}
    </div>
  );
}

export default JobPage;
