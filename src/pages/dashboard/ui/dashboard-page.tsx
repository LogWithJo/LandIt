import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock3,
  DollarSign,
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
const chartHeights = [42, 58, 45, 72, 64, 86, 78, 92, 68, 81, 74, 96];

export default function DashboardPage() {
  const { t } = useTranslation();
  const counts = useQuery(jobFilterCountsQueryOptions());
  const offers = useQuery(offerJobsQueryOptions());
  const jobs = useQuery({
    queryKey: ['dashboard-jobs'],
    queryFn: () => getJobs({ stage: 'interview', limit: 100, offset: 0 }),
  });

  if (counts.isPending || offers.isPending || jobs.isPending)
    return <PendingState />;
  if (counts.isError || offers.isError || jobs.isError) return <ErrorState />;

  const countFor = (stage: Stage) =>
    counts.data.stages.find((item) => item.stage === stage)?.count ?? 0;
  const total = counts.data.stages.reduce((sum, item) => sum + item.count, 0);
  const interviews = jobs.data.data
    .filter(
      (job) => job.interview_at && new Date(job.interview_at) >= new Date(),
    )
    .sort(
      (a, b) =>
        new Date(a.interview_at!).getTime() -
        new Date(b.interview_at!).getTime(),
    );
  const maxSalary = Math.max(
    ...offers.data.map((job) => job.offer_details?.salary_net ?? 0),
    1,
  );
  const applied =
    countFor('applied') + countFor('interview') + countFor('offer');

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            {t('dashboard.eyebrow')}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            {t('dashboard.title')}
          </h1>
          <p className="mt-1 text-muted-foreground">
            {t('dashboard.description')}
          </p>
        </div>
        <Button nativeButton={false} render={<Link to="/jobs/new" />}>
          <Plus aria-hidden="true" />
          {t('dashboard.addJob')}
        </Button>
      </header>

      <section
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
        aria-label={t('dashboard.overview')}
      >
        {stages.map((stage, index) => (
          <MetricCard
            key={stage}
            label={t(`dashboard.stages.${stage}`)}
            value={countFor(stage)}
            icon={
              [BriefcaseBusiness, TrendingUp, CalendarDays, CheckCircle2][index]
            }
            stage={stage}
          />
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle>{t('dashboard.activity.title')}</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                {t('dashboard.activity.description')}
              </p>
            </div>
            <Badge variant="secondary">{t('dashboard.activity.period')}</Badge>
          </CardHeader>
          <CardContent>
            <div className="flex h-44 items-end gap-2 border-b border-border/70 pb-2">
              {chartHeights.map((height, index) => (
                <div key={index} className="group flex h-full flex-1 items-end">
                  <div
                    className="w-full rounded-t-md bg-primary/75 transition-all group-hover:bg-primary"
                    style={{ height: `${height}%` }}
                    title={`${height}%`}
                  />
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-between text-xs text-muted-foreground">
              <span>{t('dashboard.activity.older')}</span>
              <span>{t('dashboard.activity.today')}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.pipeline.title')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {stages.map((stage, index) => (
              <div key={stage}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{t(`dashboard.stages.${stage}`)}</span>
                  <span className="font-semibold">{countFor(stage)}</span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{
                      width: `${total ? Math.max(4, (countFor(stage) / Math.max(countFor('saved'), 1)) * 100) : 4}%`,
                      opacity: 1 - index * 0.12,
                    }}
                  />
                </div>
              </div>
            ))}
            <Link
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              to="/jobs"
            >
              {t('dashboard.viewAll')}
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <InsightCard
          title={t('dashboard.responseRate')}
          value={`${total ? Math.round((applied / total) * 100) : 0}%`}
          subtitle={t('dashboard.responseSubtitle')}
          icon={TrendingUp}
        />
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.funnel.title')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mx-auto flex max-w-xs items-center gap-5">
              <div
                className="relative grid size-28 place-items-center rounded-full"
                style={{
                  background: `conic-gradient(var(--primary) ${total ? (applied / total) * 360 : 0}deg, var(--muted) 0)`,
                }}
              >
                <div className="grid size-20 place-items-center rounded-full bg-card text-2xl font-semibold">
                  {applied}
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <p className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-primary" />
                  {t('dashboard.funnel.active')}
                </p>
                <p className="flex items-center gap-2 text-muted-foreground">
                  <span className="size-2 rounded-full bg-muted-foreground/40" />
                  {t('dashboard.funnel.remaining')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <InsightCard
          title={t('dashboard.offers.title')}
          value={`${offers.data.length}`}
          subtitle={t('dashboard.offers.subtitle')}
          icon={DollarSign}
          href="/offer-comp"
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t('dashboard.interviews.title')}</CardTitle>
            <Link
              className="text-sm font-medium text-primary hover:underline"
              to="/interviews"
            >
              {t('dashboard.viewAll')}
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
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t('dashboard.bestOffers.title')}</CardTitle>
            <Link
              className="text-sm font-medium text-primary hover:underline"
              to="/offer-comp"
            >
              {t('dashboard.viewAll')}
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            {offers.data.slice(0, 3).map((job) => (
              <div key={job.id}>
                <div className="mb-1 flex justify-between gap-4 text-sm">
                  <span className="truncate font-medium">
                    {job.company} · {job.title}
                  </span>
                  <span className="font-semibold">
                    {job.offer_details?.salary_net.toLocaleString()}{' '}
                    {t('dashboard.currency')}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-chart-2"
                    style={{
                      width: `${((job.offer_details?.salary_net ?? 0) / maxSalary) * 100}%`,
                    }}
                  />
                </div>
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
    <Link to="/jobs" search={{ stage }}>
      <Card className="transition-transform hover:-translate-y-0.5 hover:ring-primary/30">
        <CardContent className="flex items-center justify-between p-5">
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-2 text-3xl font-semibold tracking-tight">
              {value}
            </p>
            <p className="mt-1 text-xs text-primary">
              {t('dashboard.viewAll')} →
            </p>
          </div>
          <div className="grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary">
            <Icon aria-hidden="true" className="size-5" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
function InsightCard({
  title,
  value,
  subtitle,
  icon: Icon,
  href,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: typeof TrendingUp;
  href?: '/offer-comp';
}) {
  const content = (
    <CardContent className="flex items-center gap-4 p-5">
      <div className="grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary">
        <Icon aria-hidden="true" className="size-5" />
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="text-3xl font-semibold">{value}</p>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </div>
    </CardContent>
  );
  return href ? (
    <Link to={href}>
      <Card className="h-full hover:ring-primary/30">{content}</Card>
    </Link>
  ) : (
    <Card className="h-full">{content}</Card>
  );
}
function InterviewRow({ job }: { job: Job }) {
  const { t } = useTranslation();
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-muted/50 p-3">
      <div className="grid size-10 place-items-center rounded-xl bg-card text-primary">
        <Clock3 className="size-5" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{job.title}</p>
        <p className="truncate text-sm text-muted-foreground">{job.company}</p>
      </div>
      <time className="text-end text-xs font-medium text-muted-foreground">
        {new Date(job.interview_at!).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        })}
        <br />
        {new Date(job.interview_at!).toLocaleTimeString(undefined, {
          hour: 'numeric',
          minute: '2-digit',
        })}
      </time>
      <Link
        className="sr-only"
        to="/jobs/$jobId"
        params={{ jobId: String(job.id) }}
      >
        {t('dashboard.interviews.open')}
      </Link>
    </div>
  );
}
