import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Plus,
  TrendingUp,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getJobs } from '@/entities/jobs/api/jobs.api';
import {
  jobFilterCountsQueryOptions,
  offerJobsQueryOptions,
} from '@/entities/jobs/api/jobs.queries';
import type { Job, Stage } from '@/entities/jobs/model/jobs.schema';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { ErrorState, PendingState } from '@/shared/ui/route-states';

const stages: Stage[] = ['saved', 'applied', 'interview', 'offer'];
const surface =
  'rounded-xl border border-border/60 bg-card text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.08)]';

export default function DashboardPage() {
  const { t } = useTranslation();
  const counts = useQuery(jobFilterCountsQueryOptions());
  const offers = useQuery(offerJobsQueryOptions());
  const jobs = useQuery({
    queryKey: ['dashboard-jobs'],
    queryFn: () => getJobs({ stage: 'interview', limit: 100, offset: 0 }),
  });
  const activity = useQuery({
    queryKey: ['dashboard-activity'],
    queryFn: () =>
      Promise.all(
        stages
          .slice(1)
          .map((stage) => getJobs({ stage, limit: 100, offset: 0 })),
      ),
  });
  if (
    counts.isPending ||
    offers.isPending ||
    jobs.isPending ||
    activity.isPending
  )
    return <PendingState />;
  if (counts.isError || offers.isError || jobs.isError || activity.isError)
    return <ErrorState />;
  const countFor = (stage: Stage) =>
    counts.data.stages.find((item) => item.stage === stage)?.count ?? 0;
  const total = counts.data.stages.reduce((sum, item) => sum + item.count, 0);
  const applied =
    countFor('applied') + countFor('interview') + countFor('offer');
  const interviews = jobs.data.data
    .filter(
      (job) => job.interview_at && new Date(job.interview_at) >= new Date(),
    )
    .sort(
      (a, b) =>
        new Date(a.interview_at!).getTime() -
        new Date(b.interview_at!).getTime(),
    );
  const now = new Date();
  const start = new Date(now);
  start.setDate(now.getDate() - 83);
  const activityWeeks = Array.from({ length: 12 }, (_, index) => {
    const weekStart = new Date(start);
    weekStart.setDate(start.getDate() + index * 7);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);
    return {
      label: weekStart.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      }),
      count: activity.data
        .flatMap((result) => result.data)
        .filter((job) => {
          const date = new Date(job.saved_at);
          return date >= weekStart && date < weekEnd;
        }).length,
    };
  });
  const activityTotal = activityWeeks.reduce(
    (sum, week) => sum + week.count,
    0,
  );
  const maxActivity = Math.max(...activityWeeks.map((week) => week.count), 1);
  const chartPoints = activityWeeks
    .map(
      (week, index) =>
        `${(index / 11) * 100},${100 - (week.count / maxActivity) * 82}`,
    )
    .join(' ');
  return (
    <main className="min-w-0 flex-1 bg-background">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 px-4 py-4 sm:gap-6 sm:px-6 sm:py-6 lg:px-8">
        <header className="flex flex-wrap items-center justify-between gap-3 sm:items-end sm:gap-4">
          <div>
            <p className="mb-2 hidden text-xs font-semibold uppercase tracking-[0.2em] text-primary sm:block">
              {t('dashboard.eyebrow')}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {t('dashboard.title')}
            </h1>
            <p className="mt-1 hidden text-muted-foreground sm:block">
              {t('dashboard.description')}
            </p>
          </div>
          <Button
            className="hidden sm:inline-flex"
            nativeButton={false}
            render={<Link to="/jobs/new" />}
          >
            <Plus />
            {t('dashboard.addJob')}
          </Button>
        </header>
        <section
          className="grid grid-cols-2 gap-3 lg:grid-cols-4"
          aria-label={t('dashboard.overview')}
        >
          {stages.map((stage, index) => (
            <MetricCard
              key={stage}
              label={t(String(`dashboard.stages.${stage}`) as never)}
              value={countFor(stage)}
              icon={
                [BriefcaseBusiness, TrendingUp, CalendarDays, CheckCircle2][
                  index
                ]
              }
              stage={stage}
            />
          ))}
        </section>
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Card className={`${surface} min-w-0 lg:col-span-8`}>
            <CardHeader className="flex flex-row items-start justify-between gap-3">
              <div>
                <CardTitle className="text-sm font-medium">
                  {t('dashboard.activity.title')}
                </CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t('dashboard.activity.description')}
                </p>
              </div>
              <Badge variant="secondary" className="shrink-0">
                {t('dashboard.activity.period')}
              </Badge>
            </CardHeader>
            <CardContent className="min-w-0 overflow-hidden">
              <div className="relative h-[180px] sm:h-[260px]">
                <svg
                  className="size-full overflow-visible"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="xMidYMid meet"
                  role="img"
                  aria-label={t('dashboard.activity.title')}
                >
                  <defs>
                    <linearGradient
                      id="activity-fill"
                      x1="0"
                      x2="0"
                      y1="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="rgb(20 184 166)"
                        stopOpacity="0.2"
                      />
                      <stop
                        offset="100%"
                        stopColor="rgb(20 184 166)"
                        stopOpacity="0"
                      />
                    </linearGradient>
                  </defs>
                  <polygon
                    points={`0,100 ${chartPoints} 100,100`}
                    fill="url(#activity-fill)"
                  />
                  <line
                    x1="0"
                    y1="100"
                    x2="100"
                    y2="100"
                    className="stroke-border"
                    strokeWidth="1"
                  />
                  <polyline
                    points={chartPoints}
                    fill="none"
                    className="stroke-primary"
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx="100"
                    cy={100 - (activityWeeks[11].count / maxActivity) * 82}
                    r="4"
                    fill="rgb(45 212 191)"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>
              <div className="mt-3 flex justify-between text-xs text-muted-foreground">
                <span>{activityWeeks[0].label}</span>
                <span>{activityWeeks[11].label}</span>
              </div>
              {activityTotal <= 1 && (
                <p className="mt-4 text-sm font-light text-muted-foreground">
                  {t('dashboard.activity.lowData', { count: activityTotal })}
                </p>
              )}
            </CardContent>
          </Card>
          <Card className={`${surface} lg:col-span-4`}>
            <CardHeader>
              <CardTitle className="text-sm font-medium">
                {t('dashboard.pipeline.title')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4 sm:gap-5">
                <div className="relative grid size-20 shrink-0 sm:size-24 place-items-center">
                  <svg
                    className="absolute inset-0 size-full -rotate-90"
                    viewBox="0 0 100 100"
                    aria-hidden="true"
                  >
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      className="stroke-muted"
                      strokeWidth="10"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      className="stroke-primary"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={`${total ? (applied / total) * 264 : 0} 264`}
                    />
                  </svg>
                  <div className="relative grid size-14 place-items-center sm:size-16 rounded-full bg-card text-2xl font-semibold tabular-nums">
                    {applied}
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <p className="font-medium">{t('dashboard.funnel.active')}</p>
                  <p className="text-muted-foreground">
                    {total ? Math.round((applied / total) * 100) : 0}%{' '}
                    {t('dashboard.responseRate')}
                  </p>
                </div>
              </div>
              <div className="divide-y divide-border/50 text-sm">
                {[
                  ['applied', 'interview'],
                  ['interview', 'offer'],
                ].map(([from, to]) => (
                  <div key={to} className="flex justify-between py-2">
                    <span>
                      {t(String(`dashboard.stages.${from}`) as never)} →{' '}
                      {t(String(`dashboard.stages.${to}`) as never)}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {countFor(from as Stage)
                        ? Math.round(
                            (countFor(to as Stage) / countFor(from as Stage)) *
                              100,
                          )
                        : 0}
                      %
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card className={`${surface} lg:col-span-6`}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium">
                {t('dashboard.interviews.title')}
              </CardTitle>
              <Link className="text-primary" to="/interviews">
                <ArrowUpRight className="size-4" />
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {interviews.length ? (
                interviews
                  .slice(0, 3)
                  .map((job) => <InterviewRow key={job.id} job={job} />)
              ) : (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  {t('dashboard.interviews.empty')}
                </p>
              )}
            </CardContent>
          </Card>
          <Card className={`${surface} lg:col-span-6`}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium">
                {t('dashboard.bestOffers.title')}
              </CardTitle>
              <Link className="text-primary" to="/offer-comp">
                <ArrowUpRight className="size-4" />
              </Link>
            </CardHeader>
            <CardContent className="space-y-2">
              {offers.data.slice(0, 3).map((job) => (
                <div
                  key={job.id}
                  className="flex flex-col items-start gap-3 rounded-lg bg-muted/40 border border-border/50 p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="break-words font-medium">{job.company}</p>
                    <p className="line-clamp-1 text-sm text-muted-foreground">
                      {job.title}
                    </p>
                  </div>
                  <Badge
                    variant="secondary"
                    className="shrink-0 font-semibold tabular-nums"
                  >
                    {job.offer_details?.salary_net.toLocaleString()}{' '}
                    {t('dashboard.currency')}
                  </Badge>
                </div>
              ))}
              {!offers.data.length && (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  {t('dashboard.bestOffers.empty')}
                </p>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
function MetricCard({
  label,
  value,
  icon: Icon,
  stage,
}: {
  label: string;
  value: number;
  icon: typeof BriefcaseBusiness;
  stage: Stage;
}) {
  return (
    <Link to="/jobs" search={{ stage }} className="group">
      <Card
        className={`${surface} cursor-pointer transition-colors hover:border-teal-500/30`}
      >
        <CardContent className="flex items-start justify-between gap-3 p-3.5 sm:p-5">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {label}
            </p>
            <p className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl tabular-nums">
              {value}
            </p>
          </div>
          <span className="grid size-8 shrink-0 place-items-center sm:size-10 rounded-lg border border-teal-500/20 bg-teal-500/10 text-teal-600 dark:text-teal-400">
            <Icon className="size-4" aria-hidden="true" />
          </span>
        </CardContent>
      </Card>
    </Link>
  );
}
function InterviewRow({ job }: { job: Job }) {
  const { t } = useTranslation();
  const date = new Date(job.interview_at!);
  return (
    <div className="flex flex-col items-start gap-3 rounded-lg bg-muted/40 border border-border/50 p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="grid size-12 place-items-center rounded-lg border border-teal-500/20 bg-teal-500/10 text-center text-teal-300">
        <span className="text-[10px] font-medium uppercase">
          {date.toLocaleDateString(undefined, { month: 'short' })}
        </span>
        <span className="text-lg font-semibold leading-none tabular-nums">
          {date.getDate()}
        </span>
      </div>
      <div className="min-w-0">
        <p className="break-words font-medium">{job.title}</p>
        <p className="truncate text-sm text-muted-foreground">
          {job.company} ·{' '}
          {date.toLocaleTimeString(undefined, {
            hour: 'numeric',
            minute: '2-digit',
          })}
        </p>
      </div>
      <Link
        className="w-full rounded-lg border border-border/50 px-2 py-1 text-xs font-medium hover:bg-muted sm:w-auto"
        to="/jobs/$jobId"
        params={{ jobId: String(job.id) }}
      >
        {t('dashboard.interviews.open')}
      </Link>
      <Clock3 className="sr-only" />
    </div>
  );
}
