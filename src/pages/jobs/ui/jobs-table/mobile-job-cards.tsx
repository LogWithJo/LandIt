import { Link, useNavigate } from '@tanstack/react-router';
import type { KeyboardEvent, MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ExternalLink, MoreHorizontal } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { ApplyButton } from '@/shared/ui/apply-button';
import type { Job } from '@/entities/jobs/model/jobs.schema';
import { ClosedJobActions } from './closed-job-actions';
import { OfferActionCell } from './offer-action-cell';
import { JobOutcomeActions } from '@/features/update-job/ui/job-outcome-actions';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';

export function MobileJobCards({
  jobs,
  stage,
  isClosedTab,
}: {
  jobs: Job[];
  stage: string;
  isClosedTab: boolean;
}) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const dateLabel = (job: Job) =>
    new Intl.DateTimeFormat(i18n.language, {
      month: 'short',
      day: 'numeric',
    }).format(
      new Date(isClosedTab ? (job.outcome_at ?? job.saved_at) : job.saved_at),
    );
  const openJob = (jobId: Job['id']) =>
    navigate({ to: '/jobs/$jobId', params: { jobId: String(jobId) } });
  const handleCardClick = (
    event: MouseEvent<HTMLElement>,
    jobId: Job['id'],
  ) => {
    if ((event.target as HTMLElement).closest('button, a, [role="menuitem"]')) {
      return;
    }
    void openJob(jobId);
  };
  const handleCardKeyDown = (
    event: KeyboardEvent<HTMLElement>,
    jobId: Job['id'],
  ) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    void openJob(jobId);
  };
  if (!jobs.length) return null;
  return (
    <div className="space-y-3 md:hidden">
      {jobs.map((job) => (
        <article
          key={job.id}
          onClick={(event) => handleCardClick(event, job.id)}
          onKeyDown={(event) => handleCardKeyDown(event, job.id)}
          role="link"
          tabIndex={0}
          className="space-y-3 rounded-xl border border-border/60 bg-card p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="font-semibold text-foreground">{job.title}</p>

            {stage === 'applied' && !isClosedTab && (
              <JobOutcomeActions jobId={Number(job.id)} variant="menu" />
            )}

            {(stage === 'offer' || isClosedTab) && (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      size="icon"
                      variant="ghost"
                      className="size-8 shrink-0"
                      aria-label={t('jobs.table.actions')}
                    />
                  }
                >
                  <MoreHorizontal />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {stage === 'offer' && (
                    <DropdownMenuItem>
                      {t('jobs.offer.decline')}
                    </DropdownMenuItem>
                  )}
                  {isClosedTab && (
                    <DropdownMenuItem>
                      {t('jobs.table.delete')}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <span>{job.company}</span>
            <span aria-hidden="true">·</span>
            <span>{dateLabel(job)}</span>
            <Badge
              className={
                job.apply_type === 'easy_apply'
                  ? 'border-teal-500/20 bg-teal-500/10 text-teal-600 dark:text-teal-400'
                  : ''
              }
              variant="outline"
            >
              {t(`jobs.applyTypes.${job.apply_type}`)}
            </Badge>
          </div>
          <div className="flex items-center justify-between gap-3">
            <Button
              nativeButton={false}
              variant="ghost"
              size="icon"
              className="size-9 text-muted-foreground"
              render={<a href={job.url} target="_blank" rel="noreferrer" />}
              aria-label={t('jobs.table.openLink')}
            >
              <ExternalLink />
            </Button>
            {stage === 'saved' && !isClosedTab && (
              <ApplyButton jobId={job.id} jobUrl={job.url} size="sm" />
            )}
            {stage === 'applied' && (
              <Button
                size="sm"
                onClick={() =>
                  navigate({
                    to: '/jobs/$jobId/log-interview',
                    params: { jobId: String(job.id) },
                  })
                }
              >
                {t('jobs.table.logInterview')}
              </Button>
            )}
            {stage === 'interview' && (
              <Button
                size="sm"
                nativeButton={false}
                render={<Link to="/interviews" />}
              >
                {t('interviews.actions.changeDate')}
              </Button>
            )}
            {stage === 'offer' && (
              <OfferActionCell jobId={job.id} outcome={job.outcome} />
            )}
            {isClosedTab && <ClosedJobActions jobId={job.id} />}
          </div>
        </article>
      ))}
    </div>
  );
}
