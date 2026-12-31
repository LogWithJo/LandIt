import { useNavigate, useSearch } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ExternalLink } from 'lucide-react';
import {
  Table as ShadcnTable,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';
import { getJobsView } from '@/pages/jobs/model/jobs-search-results';
import { ErrorState } from '@/shared/ui/route-states';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/shared/ui/tooltip';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { ApplyButton } from '@/shared/ui/apply-button';
import { DeleteSavedJobButton } from '@/features/delete-job/ui/delete-saved-job-button';
import NoJobs from '../no-jobs';
import { JobsSkeleton } from '../jobs-skeleton';
import { jobsQueryOptions } from '@/entities/jobs/api/jobs.queries';
import InterviewTables from './interview-tables';
import { MobileJobCards } from './mobile-job-cards';
import { OfferActionCell } from './offer-action-cell';
import { ClosedJobActions } from './closed-job-actions';
import { JobOutcomeActions } from '@/features/update-job/ui/job-outcome-actions';

function Table() {
  const search = useSearch({ from: '/_authenticated/_app/jobs/' });
  const { data: jobs, isError, isPending } = useQuery(jobsQueryOptions(search));
  const { data } = getJobsView(jobs, search);
  const { stage } = search;
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isSavedTab = stage === 'saved';
  const isAppliedTab = stage === 'applied';
  const isClosedTab = search.view === 'closed';

  if (isPending) {
    return <JobsSkeleton />;
  }

  if (isError && !jobs) {
    return <ErrorState />;
  }

  if (data.length === 0) {
    return <NoJobs hasSearch={Boolean(search.q?.trim())} />;
  }

  if (stage === 'interview') {
    return (
      <>
        <MobileJobCards jobs={data} stage={stage} isClosedTab={false} />
        <div className="hidden md:block">
          <InterviewTables jobs={data} />
        </div>
      </>
    );
  }

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat(i18n.language, {
      month: 'short',
      day: 'numeric',
    }).format(new Date(date));

  return (
    <TooltipProvider>
      <MobileJobCards jobs={data} stage={stage} isClosedTab={isClosedTab} />
      <div className="hidden min-w-0 overflow-x-auto rounded-xl border border-border/60 bg-card/40 md:block">
        <ShadcnTable className="min-w-[760px]">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[35%] ps-6 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t('jobs.table.title')}
              </TableHead>
              <TableHead className="w-[25%] text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t('jobs.table.company')}
              </TableHead>
              <TableHead className="w-[15%] text-center text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t('jobs.table.applyType')}
              </TableHead>
              <TableHead className="w-[15%] text-center text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t(isClosedTab ? 'jobs.table.outcomeAt' : 'jobs.table.savedAt')}
              </TableHead>
              <TableHead className="w-auto whitespace-nowrap pe-6 text-center text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t('jobs.table.link')}
              </TableHead>
              {isSavedTab && !isClosedTab && (
                <TableHead className="w-[15%] pe-6 text-center text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t('jobs.table.actions')}
                </TableHead>
              )}
              {isAppliedTab && (
                <TableHead className="w-[25%] text-center text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t('jobs.table.actions')}
                </TableHead>
              )}
              {stage === 'offer' && (
                <TableHead className="w-[25%] text-center text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t('jobs.table.actions')}
                </TableHead>
              )}
              {isClosedTab && (
                <TableHead className="w-[20%] text-center text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t('jobs.table.actions')}
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((job) => (
              <TableRow
                key={job.id}
                role="link"
                tabIndex={0}
                className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                onClick={(event) => {
                  if (
                    event.target instanceof HTMLElement &&
                    event.target.closest('a, button')
                  ) {
                    return;
                  }
                  void navigate({
                    to: '/jobs/$jobId',
                    params: { jobId: String(job.id) },
                  });
                }}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' && event.key !== ' ') return;
                  if (
                    event.target instanceof HTMLElement &&
                    event.target.closest('a, button')
                  ) {
                    return;
                  }
                  event.preventDefault();
                  void navigate({
                    to: '/jobs/$jobId',
                    params: { jobId: String(job.id) },
                  });
                }}
              >
                <TableCell className="break-words ps-6 font-medium text-foreground">
                  <Tooltip>
                    <TooltipTrigger className="block max-w-full break-words text-start capitalize">
                      {job.title}
                    </TooltipTrigger>
                    <TooltipContent side="top">{job.title}</TooltipContent>
                  </Tooltip>
                </TableCell>
                <TableCell className="max-w-56 break-words capitalize">
                  {job.company}
                </TableCell>
                <TableCell className="text-center">
                  <Badge
                    variant={
                      job.apply_type === 'external' ? 'outline' : 'default'
                    }
                    className={
                      job.apply_type === 'easy_apply'
                        ? 'border-teal-500/20 bg-teal-500/10 text-teal-700 dark:text-teal-300'
                        : 'whitespace-nowrap'
                    }
                  >
                    {t(`jobs.applyTypes.${job.apply_type}`)}
                  </Badge>
                </TableCell>
                <TableCell className="text-center text-muted-foreground">
                  {formatDate(
                    isClosedTab
                      ? (job.outcome_at ?? job.saved_at)
                      : job.saved_at,
                  )}
                </TableCell>
                <TableCell className="pe-6 text-center">
                  <Button
                    nativeButton={false}
                    variant="ghost"
                    size="icon"
                    className="size-11 text-muted-foreground hover:bg-primary/10 hover:text-primary"
                    render={
                      <a href={job.url} target="_blank" rel="noreferrer" />
                    }
                    aria-label={t('jobs.table.openLink')}
                  >
                    <ExternalLink />
                  </Button>
                </TableCell>
                {isSavedTab && !isClosedTab && (
                  <TableCell className="w-auto whitespace-nowrap pe-6 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <ApplyButton jobId={job.id} jobUrl={job.url} size="sm" />
                      <DeleteSavedJobButton jobId={job.id} />
                    </div>
                  </TableCell>
                )}
                {isAppliedTab && (
                  <TableCell onClick={(event) => event.stopPropagation()}>
                    <JobOutcomeActions variant="inline" jobId={job.id} />
                  </TableCell>
                )}
                {stage === 'offer' && (
                  <TableCell
                    onClick={(event) => event.stopPropagation()}
                    className="text-center"
                  >
                    <OfferActionCell jobId={job.id} outcome={job.outcome} />
                  </TableCell>
                )}
                {isClosedTab && (
                  <TableCell
                    onClick={(event) => event.stopPropagation()}
                    className="text-center"
                  >
                    <ClosedJobActions jobId={job.id} />
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </ShadcnTable>
      </div>
    </TooltipProvider>
  );
}

export default Table;
