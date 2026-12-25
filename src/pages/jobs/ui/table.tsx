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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/shared/ui/tooltip';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { Loader2 } from 'lucide-react';
import { ApplyButton } from '@/shared/ui/apply-button';
import { DeleteSavedJobButton } from '@/features/delete-job/ui/delete-saved-job-button';
import NoJobs from './no-jobs';
import { jobsQueryOptions } from '@/entities/jobs/api/jobs.queries';
import {
  useMarkJobNoResponse,
  useMarkJobRejected,
  useReopenJob,
} from '@/features/update-job/api/update-job.query';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import { useState } from 'react';

function AppliedJobActions({ jobId }: { jobId: number }) {
  const noResponse = useMarkJobNoResponse();
  const rejected = useMarkJobRejected();
  const [action, setAction] = useState<'no_response' | 'rejected' | null>(null);
  const mutation = action === 'no_response' ? noResponse : rejected;
  const { t } = useTranslation();

  return (
    <>
      <div className="flex flex-wrap justify-center gap-2">
        {/* Log interview is temporarily disabled until its detail flow is implemented. */}
        -{' '}
        {/*  <Button
          size="sm"
          variant="outline"
          onClick={() =>
            void navigate({
              to: '/jobs/$jobId/log-interview',
              params: { jobId: String(jobId) },
            })
          }
        >
          {t('jobs.table.logInterview')}
        </Button> */}{' '}
        <Button
          size="sm"
          variant="outline"
          onClick={() => setAction('no_response')}
        >
          {t('jobs.table.noResponse')}
        </Button>
        <Button
          size="sm"
          variant="destructive"
          onClick={() => setAction('rejected')}
        >
          {t('jobs.table.rejected')}
        </Button>
      </div>
      <Dialog
        open={action !== null}
        onOpenChange={(open) => !open && setAction(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('jobs.table.confirmOutcome')}</DialogTitle>
            <DialogDescription>
              {t('jobs.table.confirmOutcomeDescription')}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setAction(null)}
              disabled={mutation?.isPending}
            >
              {t('jobs.table.cancel')}
            </Button>
            <Button
              variant={action === 'rejected' ? 'destructive' : 'default'}
              disabled={mutation?.isPending}
              onClick={() =>
                mutation?.mutate(jobId, { onSuccess: () => setAction(null) })
              }
            >
              {mutation?.isPending && (
                <Loader2 className="me-2 h-4 w-4 animate-spin" />
              )}
              {t('jobs.table.confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Table() {
  const search = useSearch({ from: '/_authenticated/_app/jobs/' });
  const { data: jobs } = useQuery(jobsQueryOptions(search));
  const data = jobs?.data ?? [];
  const { stage } = search;
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isSavedTab = stage === 'saved';
  const isAppliedTab = stage === 'applied';
  const isClosedTab = search.view === 'closed';

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat(i18n.language, {
      month: 'short',
      day: 'numeric',
    }).format(new Date(date));

  if (data.length === 0) {
    return <NoJobs />;
  }

  return (
    <TooltipProvider>
      <div className="overflow-hidden rounded-xl border border-border/60 bg-card/40">
        <ShadcnTable className="table-fixed">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[35%] ps-6">
                {t('jobs.table.title')}
              </TableHead>
              <TableHead className="w-[25%]">
                {t('jobs.table.company')}
              </TableHead>
              <TableHead className="w-[15%] text-center">
                {t('jobs.table.applyType')}
              </TableHead>
              <TableHead className="w-[15%] text-center">
                {t(isClosedTab ? 'jobs.table.outcomeAt' : 'jobs.table.savedAt')}
              </TableHead>
              <TableHead className="w-[10%] pe-6 text-center">
                {t('jobs.table.link')}
              </TableHead>
              {isSavedTab && !isClosedTab && (
                <TableHead className="w-[10%] pe-6 text-center">
                  {t('jobs.table.apply')}
                </TableHead>
              )}
              {isAppliedTab && (
                <TableHead className="w-[25%] text-center">
                  {t('jobs.table.actions')}
                </TableHead>
              )}
              {isClosedTab && (
                <TableHead className="w-[20%] text-center">
                  {t('jobs.table.actions')}
                </TableHead>
              )}
              {isSavedTab && (
                <TableHead className="w-[10%] pe-6 text-center">
                  {t('jobs.table.delete')}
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
                <TableCell className="ps-6 font-bold">
                  <Tooltip>
                    <TooltipTrigger className="block max-w-full truncate text-start capitalize">
                      {job.title}
                    </TooltipTrigger>
                    <TooltipContent side="top">{job.title}</TooltipContent>
                  </Tooltip>
                </TableCell>
                <TableCell className="truncate capitalize">
                  {job.company}
                </TableCell>
                <TableCell className="text-center">
                  <Badge
                    variant={
                      job.apply_type === 'external' ? 'outline' : 'default'
                    }
                    className={
                      job.apply_type === 'easy_apply'
                        ? 'border-primary/30 bg-primary/15 text-indigo-300'
                        : undefined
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
                    className="text-muted-foreground hover:bg-primary/10 hover:text-primary"
                    render={
                      <a href={job.url} target="_blank" rel="noreferrer" />
                    }
                    aria-label={t('jobs.table.openLink')}
                  >
                    <ExternalLink />
                  </Button>
                </TableCell>
                {isSavedTab && !isClosedTab && (
                  <TableCell className="pe-6 text-center">
                    <ApplyButton jobId={job.id} jobUrl={job.url} size="sm" />
                  </TableCell>
                )}
                {isAppliedTab && (
                  <TableCell onClick={(event) => event.stopPropagation()}>
                    <AppliedJobActions jobId={job.id} />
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
                {isSavedTab && (
                  <TableCell className="pe-6 text-center">
                    <DeleteSavedJobButton jobId={job.id} />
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

function ClosedJobActions({ jobId }: { jobId: number }) {
  const reopen = useReopenJob();
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        {t('jobs.table.reopen')}
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('jobs.table.reopenConfirm')}</DialogTitle>
          <DialogDescription>
            {t('jobs.table.reopenConfirmDescription')}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={reopen.isPending}
          >
            {t('jobs.table.cancel')}
          </Button>
          <Button
            disabled={reopen.isPending}
            onClick={() =>
              reopen.mutate(jobId, { onSuccess: () => setOpen(false) })
            }
          >
            {reopen.isPending && (
              <Loader2 className="me-2 h-4 w-4 animate-spin" />
            )}
            {t('jobs.table.reopen')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default Table;
