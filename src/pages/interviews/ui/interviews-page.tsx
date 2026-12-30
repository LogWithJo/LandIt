import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { CalendarDays, ChevronUp, Clock3, MoreHorizontal } from 'lucide-react';
import type { Job } from '@/entities/jobs/model/jobs.schema';
import { jobsQueryOptions } from '@/entities/jobs/api/jobs.queries';
import { useInterviewUpdate } from '@/features/update-job/api/update-job.query';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { ErrorState } from '@/shared/ui/route-states';
import { SuccessMsg } from '@/shared/ui/success-msg';
import { InterviewsSkeleton } from './interviews-skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';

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
  if (query.isPending) return <InterviewsSkeleton />;
  if (query.isError) return <ErrorState />;
  const visible =
    search.filter === 'all'
      ? (['upcoming', 'Unset', 'finished'] as SectionKey[])
      : [search.filter as SectionKey];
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
    <main className="min-h-full min-w-0 flex-1 bg-background">
      <div className="mx-auto flex min-h-full w-full max-w-[1440px] flex-col gap-5 bg-transparent px-4 pt-3 md:px-6 md:py-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="hidden md:block">
            <h1 className="text-3xl font-semibold tracking-tight">
              {t('interviews.title')}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {t('interviews.description')}
            </p>
          </div>
          <div className="flex max-w-full items-center gap-1 overflow-x-auto bg-transparent border-0 p-0 shadow-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mt-0">
            {(['all', 'upcoming', 'Unset', 'finished'] as const).map(
              (filter) => (
                <Button
                  key={filter}
                  variant="ghost"
                  className={
                    search.filter === filter
                      ? 'h-9 shrink-0 rounded-md bg-primary px-3 text-xs text-primary-foreground hover:bg-primary hover:text-primary-foreground'
                      : 'h-9 shrink-0 rounded-md border border-border/60 bg-transparent px-3 text-xs text-muted-foreground hover:bg-transparent hover:text-foreground'
                  }
                  onClick={() => void navigate({ search: { filter } })}
                >
                  {t(`interviews.filters.${filter}`)}
                </Button>
              ),
            )}
          </div>
        </div>
        {visible.map((key) => (
          <InterviewSection
            key={key}
            section={key}
            jobs={sections[key]}
            collapsed={
              search.filter === 'all' &&
              (closed[key] || sections[key].length === 0)
            }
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
            locale={i18n.language}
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
              <Button
                disabled={!date || update.isPending}
                onClick={confirmDate}
              >
                {t('interviews.date.confirm')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        {success && <SuccessMsg title={t('interviews.success')} />}
      </div>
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
  locale,
  t,
}: {
  section: SectionKey;
  jobs: Job[];
  collapsed: boolean;
  onToggle: () => void;
  onReject: (job: Job) => void;
  onCancel: (job: Job) => void;
  onDate: (job: Job, mode: 'set' | 'change') => void;
  locale: string;
  t: TFunction;
}) {
  const title =
    section === 'finished'
      ? t('interviews.sections.finished')
      : section === 'upcoming'
        ? t('interviews.sections.upcoming')
        : t('interviews.sections.Unset');
  return (
    <section
      className={jobs.length === 0 && collapsed ? 'hidden md:block' : ''}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-3 border-b border-border/50 bg-transparent pb-3 px-0 py-0 hover:bg-transparent focus-within:bg-transparent">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <CardTitle className="min-w-0 text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:text-base sm:normal-case sm:tracking-tight sm:text-foreground">
            {title}
          </CardTitle>
          <Badge variant="secondary" className="rounded-full px-2">
            {jobs.length}
          </Badge>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="size-9 shrink-0 hover:bg-transparent max-sm:hidden"
          aria-label={t('interviews.toggle')}
          onClick={onToggle}
        >
          <ChevronUp className={collapsed ? 'rotate-180' : ''} />
        </Button>
      </CardHeader>
      {!collapsed && (
        <CardContent className="space-y-4 px-0 pt-3">
          {jobs.length === 0 ? (
            <div className="flex items-center gap-2 px-1 py-2 text-sm text-muted-foreground">
              <CalendarDays className="size-4" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">
                {t(`interviews.empty.${section}`)}
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3 md:hidden">
                {jobs.map((job) => (
                  <article
                    key={job.id}
                    className="space-y-3 rounded-xl border border-border/60 bg-card p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="grid size-12 shrink-0 place-items-center rounded-lg bg-primary/10 px-2.5 py-1.5 text-center text-primary">
                          {job.interview_at ? (
                            <>
                              <span className="text-[10px] font-medium uppercase">
                                {new Intl.DateTimeFormat('en', {
                                  month: 'short',
                                }).format(new Date(job.interview_at))}
                              </span>
                              <span className="text-lg font-semibold leading-none tabular-nums">
                                {new Date(job.interview_at).getDate()}
                              </span>
                            </>
                          ) : (
                            <CalendarDays
                              className="size-5"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <Link
                            className="block break-words font-semibold text-foreground hover:underline"
                            to="/jobs/$jobId"
                            params={{ jobId: String(job.id) }}
                          >
                            {job.title}
                          </Link>
                          <p className="break-words text-sm text-muted-foreground">
                            {job.company}
                          </p>
                          {job.interview_at && (
                            <p className="flex items-center gap-1.5 text-xs font-medium text-foreground/80">
                              <Clock3 className="size-3.5" aria-hidden="true" />
                              {new Intl.DateTimeFormat(undefined, {
                                hour: 'numeric',
                                minute: '2-digit',
                              }).format(new Date(job.interview_at))}
                            </p>
                          )}
                        </div>
                      </div>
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
                          {section === 'upcoming' && (
                            <DropdownMenuItem onSelect={() => onCancel(job)}>
                              {t('interviews.actions.cancel')}
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem onSelect={() => onReject(job)}>
                            {t('interviews.actions.reject')}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    {section === 'upcoming' && (
                      <Button
                        className="w-full"
                        onClick={() => onDate(job, 'change')}
                      >
                        {t('interviews.actions.changeDate')}
                      </Button>
                    )}
                    {section === 'finished' && (
                      <Button
                        className="w-full"
                        render={<a href={`/jobs/${job.id}/log-offer`} />}
                      >
                        {t('interviews.actions.logOffer')}
                      </Button>
                    )}
                    {section === 'Unset' && (
                      <Button
                        className="w-full"
                        onClick={() => onDate(job, 'set')}
                      >
                        {t('interviews.actions.setDate')}
                      </Button>
                    )}
                  </article>
                ))}
              </div>
              <div className="hidden space-y-3 md:block">
                {jobs.map((job) => (
                  <div
                    key={job.id}
                    className="flex items-center justify-between gap-4 rounded-xl border border-border/60 bg-card p-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="grid size-12 shrink-0 place-items-center rounded-lg bg-primary/10 text-center text-primary">
                        {job.interview_at ? (
                          <>
                            <span className="text-[10px] font-medium uppercase">
                              {new Intl.DateTimeFormat(locale, {
                                month: 'short',
                              }).format(new Date(job.interview_at))}
                            </span>
                            <span className="text-lg font-semibold leading-none tabular-nums">
                              {new Date(job.interview_at).getDate()}
                            </span>
                          </>
                        ) : (
                          <CalendarDays className="size-5" aria-hidden="true" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <Link
                          className="block truncate font-semibold text-foreground hover:underline"
                          to="/jobs/$jobId"
                          params={{ jobId: String(job.id) }}
                        >
                          {job.title}
                        </Link>
                        <p className="truncate text-sm text-muted-foreground">
                          {job.company}
                          {job.interview_at
                            ? ` · ${new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(new Date(job.interview_at))}`
                            : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {section === 'finished' && (
                        <Button
                          size="sm"
                          render={<a href={`/jobs/${job.id}/log-offer`} />}
                        >
                          {t('interviews.actions.logOffer')}
                        </Button>
                      )}
                      {section === 'upcoming' && (
                        <Button size="sm" onClick={() => onDate(job, 'change')}>
                          {t('interviews.actions.changeDate')}
                        </Button>
                      )}
                      {section === 'Unset' && (
                        <Button size="sm" onClick={() => onDate(job, 'set')}>
                          {t('interviews.actions.setDate')}
                        </Button>
                      )}
                      {section !== 'Unset' && (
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
                            {section === 'upcoming' && (
                              <DropdownMenuItem onSelect={() => onCancel(job)}>
                                {t('interviews.actions.cancel')}
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem onSelect={() => onReject(job)}>
                              {t('interviews.actions.reject')}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      )}
    </section>
  );
}
