import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarPlus,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Gift,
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
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/shared/ui/empty';
import { ErrorState } from '@/shared/ui/route-states';
import { DashboardSkeleton } from './dashboard-skeleton';

const stages: Stage[] = ['saved', 'applied', 'interview', 'offer'];
const surface =
  'rounded-xl border border-border/60 bg-card text-card-foreground shadow-sm';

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
    return <DashboardSkeleton />;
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
  const activityJobs = activity.data.flatMap((result) => result.data);
  const earliestActivityDate = activityJobs
    .map((job) => new Date(job.saved_at))
    .filter((date) => !Number.isNaN(date.getTime()))
    .sort((a, b) => a.getTime() - b.getTime())[0];
  const activityAgeDays = earliestActivityDate
    ? Math.max(
        0,
        Math.ceil(
          (now.getTime() - earliestActivityDate.getTime()) /
            (24 * 60 * 60 * 1000),
        ),
      )
    : 84;
  const activityPeriodDays =
    activityAgeDays < 84
      ? Math.min(84, Math.max(30, Math.ceil(activityAgeDays / 7) * 7))
      : 84;
  const activityWeekCount = Math.ceil(activityPeriodDays / 7);
  const start = new Date(now);
  start.setDate(now.getDate() - (activityPeriodDays - 1));
  const activityWeeks = Array.from(
    { length: activityWeekCount },
    (_, index) => {
      const weekStart = new Date(start);
      weekStart.setDate(
        start.getDate() + index * (activityPeriodDays / activityWeekCount),
      );
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(
        weekStart.getDate() + Math.ceil(activityPeriodDays / activityWeekCount),
      );
      return {
        label: weekStart.toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        }),
        count: activityJobs.filter((job) => {
          const date = new Date(job.saved_at);
          return date >= weekStart && date < weekEnd;
        }).length,
      };
    },
  );
  const activityTotal = activityWeeks.reduce(
    (sum, week) => sum + week.count,
    0,
  );
  const maxActivity = Math.max(...activityWeeks.map((week) => week.count), 1);
  const chartTickStep = Math.max(4, Math.ceil(maxActivity / 12) * 4);
  const chartMaximum = chartTickStep * 3;
  const chartPoints = activityWeeks
    .map(
      (week, index) =>
        `${12 + (index / Math.max(activityWeekCount - 1, 1)) * 88},${
          96 - (week.count / chartMaximum) * 78
        }`,
    )
    .join(' ');
  const chartTickValues = [chartMaximum, chartTickStep * 2, chartTickStep, 0];
  const chartTickYs = [18, 44, 70, 96];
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
                  {activityPeriodDays === 84
                    ? t('dashboard.activity.descriptionTwelveWeeks')
                    : activityPeriodDays === 30
                      ? t('dashboard.activity.descriptionThirtyDays')
                      : t('dashboard.activity.descriptionDays', {
                          count: activityPeriodDays,
                        })}
                </p>
              </div>
              <Badge variant="secondary" className="shrink-0">
                {activityPeriodDays === 84
                  ? t('dashboard.activity.periodTwelveWeeks')
                  : activityPeriodDays === 30
                    ? t('dashboard.activity.periodThirtyDays')
                    : t('dashboard.activity.periodDays', {
                        count: activityPeriodDays,
                      })}
              </Badge>
            </CardHeader>
            <CardContent className="min-w-0 overflow-hidden">
              <div className="relative h-45 sm:h-65">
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
                        stopColor="var(--chart-1)"
                        stopOpacity="0.25"
                      />
                      <stop
                        offset="100%"
                        stopColor="var(--chart-1)"
                        stopOpacity="0"
                      />
                    </linearGradient>
                  </defs>
                  {chartTickYs.map((y, index) => (
                    <g key={y}>
                      <line
                        x1="12"
                        y1={y}
                        x2="100"
                        y2={y}
                        stroke="var(--border)"
                        strokeOpacity="0.4"
                        strokeWidth="1"
                        vectorEffect="non-scaling-stroke"
                      />
                      <text
                        x="10"
                        y={y + 1.5}
                        fill="var(--muted-foreground)"
                        fontSize="7"
                        textAnchor="end"
                        className="tabular-nums"
                      >
                        {chartTickValues[index]}
                      </text>
                    </g>
                  ))}
                  <polygon
                    points={`12,96 ${chartPoints} 100,96`}
                    fill="url(#activity-fill)"
                  />
                  <polyline
                    points={chartPoints}
                    fill="none"
                    stroke="var(--chart-2)"
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx="100"
                    cy={96 - (activityWeeks.at(-1)!.count / chartMaximum) * 78}
                    r="4"
                    fill="var(--chart-2)"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>
              <div className="mt-3 flex justify-between text-xs text-muted-foreground tabular-nums">
                <span>{activityWeeks[0].label}</span>
                <span>{activityWeeks.at(-1)?.label}</span>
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
                      stroke="var(--border)"
                      strokeWidth="10"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke="var(--chart-2)"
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
                  <p className="text-muted-foreground tabular-nums">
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
                <Empty className="p-5">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <CalendarPlus aria-hidden="true" />
                    </EmptyMedia>
                    <EmptyTitle>
                      {t('dashboard.interviews.emptyTitle')}
                    </EmptyTitle>
                    <EmptyDescription>
                      {t('dashboard.interviews.empty')}
                    </EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent className="gap-3">
                    <Button
                      nativeButton={false}
                      render={<Link to="/jobs" search={{ stage: 'applied' }} />}
                      size="sm"
                      variant="secondary"
                    >
                      {t('dashboard.interviews.schedule')}
                    </Button>
                  </EmptyContent>
                </Empty>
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
                    <p className="wrap-break-word font-medium">{job.company}</p>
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
                <Empty className="p-5">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <Gift aria-hidden="true" />
                    </EmptyMedia>
                    <EmptyTitle>
                      {t('dashboard.bestOffers.emptyTitle')}
                    </EmptyTitle>
                    <EmptyDescription>
                      {t('dashboard.bestOffers.empty')}
                    </EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent className="gap-3">
                    <Button
                      nativeButton={false}
                      render={<Link to="/jobs/new" />}
                      size="sm"
                      variant="secondary"
                    >
                      {t('dashboard.bestOffers.addOffer')}
                    </Button>
                  </EmptyContent>
                </Empty>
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
  const { t } = useTranslation();
  return (
    <Link to="/jobs" search={{ stage }} className="group">
      <Card
        className={`${surface} cursor-pointer transition-colors hover:border-(--chart-2)/50`}
      >
        <CardContent className="flex items-start justify-between gap-3 p-3.5 sm:p-5">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {label}
            </p>
            <p className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl tabular-nums">
              {value}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {t(String(`dashboard.kpiLabels.${stage}`) as never)}
            </p>
          </div>
          <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-(--chart-2)/20 bg-(--chart-2)/10 text-(--chart-2) sm:size-10">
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
      <div className="grid size-12 place-items-center rounded-lg border border-border bg-muted text-center text-muted-foreground">
        <span className="text-[10px] font-medium uppercase">
          {date.toLocaleDateString(undefined, { month: 'short' })}
        </span>
        <span className="text-lg font-semibold leading-none tabular-nums">
          {date.getDate()}
        </span>
      </div>
      <div className="min-w-0">
        <p className="wrap-break-word font-medium">{job.title}</p>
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
