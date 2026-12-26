import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import type { ReactNode } from 'react';
import {
  ArrowLeft,
  Banknote,
  Calendar,
  Car,
  Clock,
  FileText,
  Gift,
  GraduationCap,
  Laptop,
  Monitor,
  Palmtree,
  ShieldCheck,
  Sliders,
  Sparkles,
  Timer,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import type { Job } from '@/entities/jobs/model/jobs.schema';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Progress } from '@/shared/ui/progress';
import { Separator } from '@/shared/ui/separator';
import { OfferActionButtons } from '@/shared/ui/offer-action-buttons';
import {
  useAcceptOffer,
  useDeclineOffer,
} from '@/features/update-job/api/update-job.query';
import { reportError } from '@/shared/lib/errors';
import { toast } from 'sonner';

export default function OfferJobPage({ job }: { job: Job }) {
  const { t } = useTranslation();
  const accept = useAcceptOffer();
  const decline = useDeclineOffer();
  const offer = job.offer_details;
  if (!offer) return null;
  const money = (value: number) => `${value.toLocaleString()} EGP`;
  const workMode = t(`jobs.offer.workModes.${offer.work_mode}`);
  const days =
    offer.work_mode === 'remote' ? '0' : String(offer.days_in_office);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <Button
        nativeButton={false}
        variant="ghost"
        render={<Link to="/jobs" />}
        className="-ms-2 self-start text-muted-foreground"
      >
        <ArrowLeft data-icon="inline-start" aria-hidden="true" />
        {t('jobs.detail.back')}
      </Button>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{job.title}</h1>
          <p className="text-muted-foreground">{job.company}</p>
        </div>
        <OfferActionButtons
          outcome={
            job.outcome === 'accepted' || job.outcome === 'declined'
              ? job.outcome
              : 'pending'
          }
          isPending={accept.isPending || decline.isPending}
          onConfirm={async (selected) => {
            await (selected === 'accepted' ? accept : decline).mutateAsync(
              job.id,
              {
                onError: (error) => {
                  const normalized = reportError(error);
                  toast.error(t(normalized.messageKey), {
                    id: 'offer-outcome-error',
                  });
                },
              },
            );
          }}
        />
      </header>
      <div className="grid gap-4 md:grid-cols-3">
        <Kpi
          icon={<Wallet />}
          label={t('jobs.offer.netSalary')}
          value={`${money(offer.salary_net)} / mo`}
        />
        <Kpi
          icon={<Laptop />}
          label={t('jobs.offer.workMode')}
          value={`${workMode} · ${offer.days_in_office} ${t('jobs.offer.daysInOfficeShort')}`}
        />
        <Kpi
          icon={<TrendingUp />}
          label={t('jobs.offer.growthScore')}
          value={`${offer.growth_score} / 10`}
        />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <OfferCard icon={<Banknote />} title={t('jobs.offer.financials')}>
          <Detail
            icon={<Wallet />}
            label={t('jobs.offer.netSalary')}
            value={money(offer.salary_net)}
          />
          <Detail
            icon={<Gift />}
            label={t('jobs.offer.annualBonus')}
            value={money(offer.bonus_annual)}
          />
          <Detail
            icon={<Car />}
            label={t('jobs.offer.commuteCost')}
            value={money(offer.commute_cost_money)}
          />
          <Detail
            icon={<ShieldCheck />}
            label={t('jobs.offer.socialInsurance')}
            value={
              <Badge variant="outline">
                {offer.has_social_insurance
                  ? t('jobs.offer.included')
                  : t('jobs.offer.notIncluded')}
              </Badge>
            }
          />
          <Detail
            icon={<Monitor />}
            label={t('jobs.offer.equipment')}
            value={
              <Badge variant="outline">
                {offer.equipment_provided
                  ? t('jobs.offer.provided')
                  : t('jobs.offer.notProvided')}
              </Badge>
            }
          />
        </OfferCard>
        <OfferCard icon={<Clock />} title={t('jobs.offer.time')}>
          <Detail
            icon={<Laptop />}
            label={t('jobs.offer.workMode')}
            value={workMode}
          />
          <Detail
            icon={<Calendar />}
            label={t('jobs.offer.daysInOffice')}
            value={days}
          />
          <Detail
            icon={<Timer />}
            label={t('jobs.offer.commuteTime')}
            value={`${offer.commute_time_minutes} min`}
          />
          <Detail
            icon={<Clock />}
            label={t('jobs.offer.workingHours')}
            value={`${offer.working_hours_per_day} hrs / day`}
          />
          <Detail
            icon={<Sliders />}
            label={t('jobs.offer.flexibleHours')}
            value={
              <Badge variant="outline">
                {offer.flexible_hours
                  ? t('jobs.offer.yes')
                  : t('jobs.offer.no')}
              </Badge>
            }
          />
        </OfferCard>
        <OfferCard icon={<Sparkles />} title={t('jobs.offer.benefits')}>
          <Detail
            icon={<Palmtree />}
            label={t('jobs.offer.pto')}
            value={`${offer.pto_days} days / year`}
          />
          <Detail
            icon={<GraduationCap />}
            label={t('jobs.offer.learning')}
            value={`${money(offer.learning_budget)} / year`}
          />
          <div className="flex flex-col gap-2 py-2">
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="flex items-center gap-2">
                <TrendingUp aria-hidden="true" />
                {t('jobs.offer.growthScore')}
              </span>
              <span>{offer.growth_score} / 10</span>
            </div>
            <Progress
              value={offer.growth_score * 10}
              aria-label={t('jobs.offer.growthScore')}
            />
          </div>
        </OfferCard>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText aria-hidden="true" />
            {t('jobs.detail.description')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Separator className="mb-5" />
          <DescriptionContent
            description={job.description}
            fallback={t('jobs.detail.noDescription')}
          />
        </CardContent>
      </Card>
    </main>
  );
}

function Kpi({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <span className="text-muted-foreground">{icon}</span>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="font-semibold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
function OfferCard({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          {icon}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col divide-y divide-border">
        {children}
      </CardContent>
    </Card>
  );
}
function Detail({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 text-sm">
      <span className="flex items-center gap-2 font-medium">
        {icon}
        {label}
      </span>
      <span className="text-end text-muted-foreground">{value}</span>
    </div>
  );
}
function DescriptionContent({
  description,
  fallback,
}: {
  description: string | null;
  fallback: string;
}) {
  return description ? (
    <p className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
      {description}
    </p>
  ) : (
    <p className="text-sm leading-7 text-muted-foreground">{fallback}</p>
  );
}
