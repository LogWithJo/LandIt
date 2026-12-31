import { useTranslation } from 'react-i18next';
import { MoreHorizontal } from 'lucide-react';
import {
  Table as ShadcnTable,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';
import { Button } from '@/shared/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import { useState } from 'react';
import type { Job } from '@/entities/jobs/model/jobs.schema';
import { useInterviewUpdate } from '@/features/update-job/api/update-job.query';
import { Input } from '@/shared/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';

function InterviewTables({ jobs }: { jobs: Job[] }) {
  const { t, i18n } = useTranslation();
  const update = useInterviewUpdate();
  const [dateJob, setDateJob] = useState<{
    job: Job;
    mode: 'set' | 'change';
  } | null>(null);
  const [date, setDate] = useState('');
  const formatDate = (value: string) =>
    new Intl.DateTimeFormat(i18n.language, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value));
  const reject = (job: Job) =>
    update.mutate({
      jobId: String(job.id),
      input: { outcome: 'rejected', outcome_at: new Date().toISOString() },
    });
  const cancel = (job: Job) =>
    update.mutate({ jobId: String(job.id), input: { interview_at: null } });
  const confirmDate = () => {
    if (!dateJob || !date) return;
    update.mutate({
      jobId: String(dateJob.job.id),
      input: { interview_at: new Date(date).toISOString() },
    });
    setDateJob(null);
  };
  const openDate = (job: Job, mode: 'set' | 'change') => {
    setDateJob({ job, mode });
    setDate(
      job.interview_at
        ? new Date(job.interview_at).toISOString().slice(0, 16)
        : '',
    );
  };

  const getActions = (job: Job) => {
    const category =
      job.interview_at === null
        ? 'unset'
        : new Date(job.interview_at).getTime() > Date.now()
          ? 'upcoming'
          : 'finished';
    return (
      <>
        {category === 'finished' && (
          <Button size="sm" render={<a href={`/jobs/${job.id}/log-offer`} />}>
            {t('interviews.actions.logOffer')}
          </Button>
        )}
        {category === 'upcoming' && (
          <Button size="sm" onClick={() => openDate(job, 'change')}>
            {t('interviews.actions.changeDate')}
          </Button>
        )}
        {category === 'unset' && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => openDate(job, 'set')}
          >
            {t('interviews.actions.setDate')}
          </Button>
        )}
        {category !== 'unset' && (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  size="sm"
                  variant="outline"
                  aria-label={t('jobs.table.actions')}
                />
              }
            >
              <MoreHorizontal />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {category === 'upcoming' && (
                <DropdownMenuItem onSelect={() => cancel(job)}>
                  {t('interviews.actions.cancel')}
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onSelect={() => reject(job)}>
                {t('interviews.actions.reject')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </>
    );
  };

  return (
    <div className="min-w-0 overflow-x-auto rounded-xl border border-border/60 bg-card/40">
      <ShadcnTable className="table-fixed min-w-160">
        <TableHeader>
          <TableRow>
            <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {t('interviews.table.job')}
            </TableHead>
            <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {t('interviews.table.company')}
            </TableHead>
            <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {t('interviews.table.date')}
            </TableHead>
            <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {t('interviews.table.actions')}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {jobs.map((job) => (
            <TableRow key={job.id}>
              <TableCell className="font-medium">{job.title}</TableCell>
              <TableCell>{job.company}</TableCell>
              <TableCell>
                {job.interview_at
                  ? formatDate(job.interview_at)
                  : t('interviews.table.unset')}
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-2">{getActions(job)}</div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </ShadcnTable>
      <Dialog
        open={dateJob !== null}
        onOpenChange={(open) => !open && setDateJob(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t(`interviews.date.${dateJob?.mode ?? 'set'}Title`)}
            </DialogTitle>
          </DialogHeader>
          <label htmlFor="interview-date" className="text-sm font-medium">
            {t('interviews.date.label')}
          </label>
          <Input
            id="interview-date"
            type="datetime-local"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setDateJob(null)}>
              {t('interviews.actions.cancel')}
            </Button>
            <Button disabled={!date || update.isPending} onClick={confirmDate}>
              {t('interviews.date.confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
export default InterviewTables;
