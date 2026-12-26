import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { CalendarDays, Minus, Plus } from 'lucide-react';
import type { Job } from '@/entities/jobs/model/jobs.schema';
import { jobsQueryOptions } from '@/entities/jobs/api/jobs.queries';
import { useInterviewUpdate } from '@/features/update-job/api/update-job.query';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { PendingState, ErrorState } from '@/shared/ui/route-states';
import { SuccessMsg } from '@/shared/ui/success-msg';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';

type SectionKey = 'finished' | 'upcoming' | 'Unset';

export default function InterviewsPage() {
  const { t, i18n } = useTranslation();
  const search = useSearch({ from: '/_authenticated/_app/interviews' });
  const navigate = useNavigate({ from: '/interviews' });
  const query = useQuery(
    jobsQueryOptions({ stage: 'interview', limit: 100, offset: 0 }),
  );
  const update = useInterviewUpdate();
  const [closed, setClosed] = useState<Record<SectionKey, boolean>>({
    finished: false,
    upcoming: false,
    Unset: false,
  });
  const [dateJob, setDateJob] = useState<{
    job: Job;
    mode: 'set' | 'change';
  } | null>(null);
  const [success, setSuccess] = useState(false);
  const [date, setDate] = useState('');
  const now = Date.now();
  useEffect(() => {
    if (!success) return;
    const timeout = window.setTimeout(() => setSuccess(false), 900);
    return () => window.clearTimeout(timeout);
  }, [success]);
  const sections = useMemo(() => {
    const jobs = query.data?.data ?? [];
    return {
      finished: jobs
        .filter(
          (job) =>
            job.interview_at && new Date(job.interview_at).getTime() <= now,
        )
        .sort(
          (a, b) =>
            new Date(a.interview_at!).getTime() -
            new Date(b.interview_at!).getTime(),
        ),
      upcoming: jobs
        .filter(
          (job) =>
            job.interview_at && new Date(job.interview_at).getTime() > now,
        )
        .sort(
          (a, b) =>
            new Date(a.interview_at!).getTime() -
            new Date(b.interview_at!).getTime(),
        ),
      Unset: jobs
        .filter((job) => !job.interview_at)
        .sort(
          (a, b) =>
            new Date(a.saved_at).getTime() - new Date(b.saved_at).getTime(),
        ),
    };
  }, [query.data?.data, now]);
  if (query.isPending) return <PendingState />;
  if (query.isError) return <ErrorState />;
  const visible =
    search.filter === 'all'
      ? (['finished', 'upcoming', 'Unset'] as SectionKey[])
      : [search.filter as SectionKey];
  const formatDate = (value: string) =>
    new Intl.DateTimeFormat(i18n.language, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value));
  const reject = (job: Job) =>
    update.mutate(
      {
        jobId: String(job.id),
        input: { outcome: 'rejected', outcome_at: new Date().toISOString() },
      },
      { onSuccess: () => setSuccess(true) },
    );
  const cancel = (job: Job) =>
    update.mutate(
      { jobId: String(job.id), input: { interview_at: null } },
      { onSuccess: () => setSuccess(true) },
    );
  const confirmDate = () => {
    if (!dateJob || !date) return;
    update.mutate(
      {
        jobId: String(dateJob.job.id),
        input: { interview_at: new Date(date).toISOString() },
      },
      { onSuccess: () => setSuccess(true) },
    );
    setDateJob(null);
  };
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">{t('interviews.title')}</h1>
        <div className="flex gap-2">
          {(['all', 'finished', 'upcoming', 'Unset'] as const).map((filter) => (
            <Button
              key={filter}
              variant={search.filter === filter ? 'default' : 'outline'}
              onClick={() => void navigate({ search: { filter } })}
            >
              {t(`interviews.filters.${filter}`)}
            </Button>
          ))}
        </div>
      </div>
      {visible.map((key) => (
        <InterviewSection
          key={key}
          section={key}
          jobs={sections[key]}
          collapsed={search.filter === 'all' && closed[key]}
          onToggle={() =>
            setClosed((state) => ({ ...state, [key]: !state[key] }))
          }
          onReject={reject}
          onCancel={cancel}
          onDate={(job, mode) => {
            setDateJob({ job, mode });
            setDate(
              job.interview_at
                ? new Date(job.interview_at).toISOString().slice(0, 16)
                : '',
            );
          }}
          formatDate={formatDate}
          t={t}
        />
      ))}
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
      {success && <SuccessMsg title={t('interviews.success')} />}
    </main>
  );
}

function InterviewSection({
  section,
  jobs,
  collapsed,
  onToggle,
  onReject,
  onCancel,
  onDate,
  formatDate,
  t,
}: {
  section: SectionKey;
  jobs: Job[];
  collapsed: boolean;
  onToggle: () => void;
  onReject: (job: Job) => void;
  onCancel: (job: Job) => void;
  onDate: (job: Job, mode: 'set' | 'change') => void;
  formatDate: (value: string) => string;
  t: TFunction;
}) {
  const title =
    section === 'finished'
      ? t('interviews.sections.finished')
      : section === 'upcoming'
        ? t('interviews.sections.upcoming')
        : t('interviews.sections.Unset');
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>
          {collapsed ? (
            <Plus className="me-2 inline" aria-hidden="true" />
          ) : (
            <Minus className="me-2 inline" aria-hidden="true" />
          )}
          {title} <Badge variant="secondary">{jobs.length}</Badge>
        </CardTitle>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t('interviews.toggle')}
          onClick={onToggle}
        >
          {collapsed ? <Plus /> : <Minus />}
        </Button>
      </CardHeader>
      {!collapsed && (
        <CardContent>
          {jobs.length === 0 ? (
            <p className="text-muted-foreground">
              {t(`interviews.empty.${section}`)}
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('interviews.table.job')}</TableHead>
                  <TableHead>{t('interviews.table.company')}</TableHead>
                  <TableHead>{t('interviews.table.date')}</TableHead>
                  <TableHead>{t('interviews.table.actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {jobs.map((job) => (
                  <TableRow key={job.id}>
                    <TableCell>
                      <Link
                        className="font-medium underline-offset-4 hover:underline"
                        to="/jobs/$jobId"
                        params={{ jobId: String(job.id) }}
                      >
                        {job.title}
                      </Link>
                    </TableCell>
                    <TableCell>{job.company}</TableCell>
                    <TableCell>
                      {job.interview_at ? (
                        <span className="inline-flex items-center gap-2">
                          <CalendarDays aria-hidden="true" />
                          {formatDate(job.interview_at)}
                        </span>
                      ) : (
                        t('interviews.table.unset')
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-2">
                        {section === 'finished' && (
                          <Button
                            size="sm"
                            render={<a href={`/jobs/${job.id}/log-offer`} />}
                          >
                            {t('interviews.actions.logOffer')}
                          </Button>
                        )}
                        {section === 'upcoming' && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onDate(job, 'change')}
                            >
                              {t('interviews.actions.changeDate')}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onCancel(job)}
                            >
                              {t('interviews.actions.cancel')}
                            </Button>
                          </>
                        )}
                        {section === 'Unset' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onDate(job, 'set')}
                          >
                            {t('interviews.actions.setDate')}
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => onReject(job)}
                        >
                          {t('interviews.actions.reject')}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      )}
    </Card>
  );
}
