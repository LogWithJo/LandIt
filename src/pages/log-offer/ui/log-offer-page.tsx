import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { jobQueryOptions } from '@/entities/jobs/api/jobs.queries';
import {
  offerDetailsSchema,
  type OfferDetails,
} from '@/entities/jobs/model/jobs.schema';
import { useUpdateJob } from '@/features/update-job/api/update-job.query';
import { Button } from '@/shared/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/shared/ui/card';
import { Checkbox } from '@/shared/ui/checkbox';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { PendingState, ErrorState } from '@/shared/ui/route-states';
import { SuccessMsg } from '@/shared/ui/success-msg';
import { ToggleGroup, ToggleGroupItem } from '@/shared/ui/toggle-group';

const initial: OfferDetails = {
  salary_net: 0,
  bonus_annual: 0,
  commute_cost_money: 0,
  has_social_insurance: false,
  equipment_provided: false,
  work_mode: 'remote',
  days_in_office: 0,
  commute_time_minutes: 0,
  working_hours_per_day: 0,
  flexible_hours: false,
  pto_days: 0,
  learning_budget: 0,
  growth_score: 1,
};

export default function LogOfferPage() {
  const { t } = useTranslation();
  const { jobId } = useParams({
    from: '/_authenticated/jobs/$jobId/log-offer',
  });
  const navigate = useNavigate({ from: '/jobs/$jobId/log-offer' });
  const query = useQuery(jobQueryOptions(jobId));
  const mutation = useUpdateJob();
  const [form, setForm] = useState<OfferDetails>(initial);
  const [validationError, setValidationError] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!success) return;
    const id = window.setTimeout(
      () => void navigate({ to: '/jobs', search: { stage: 'interview' } }),
      900,
    );
    return () => window.clearTimeout(id);
  }, [navigate, success]);
  if (query.isPending) return <PendingState />;
  if (query.isError || !query.data) return <ErrorState />;
  if (success)
    return (
      <SuccessMsg
        title={t('logOffer.success')}
        description={t('logOffer.redirecting')}
      />
    );

  const setNumber = (key: keyof OfferDetails, value: string) =>
    setForm((current) => ({ ...current, [key]: Number(value) }));
  const numberField = (
    key: keyof OfferDetails,
    label: string,
    required = false,
  ) => (
    <div className="flex flex-col gap-2">
      <Label htmlFor={key}>
        {label}
        {required ? ' *' : ''}
      </Label>
      <Input
        id={key}
        type="number"
        min="0"
        value={form[key] as number}
        onChange={(event) => setNumber(key, event.target.value)}
        aria-required={required}
      />
    </div>
  );
  const checkField = (
    key: 'has_social_insurance' | 'equipment_provided' | 'flexible_hours',
    label: string,
  ) => (
    <Label className="flex items-center gap-2">
      <Checkbox
        checked={form[key]}
        onCheckedChange={(checked) =>
          setForm((current) => ({ ...current, [key]: checked === true }))
        }
      />
      {label}
    </Label>
  );
  const submit = () => {
    const parsed = offerDetailsSchema.safeParse(form);
    if (!parsed.success) {
      setValidationError(true);
      return;
    }
    setValidationError(false);
    mutation.mutate(
      { jobId, input: { stage: 'offer', offer_details: parsed.data } },
      { onSuccess: () => setSuccess(true) },
    );
  };
  const selectMode = (values: string[]) => {
    const value = values[0];
    if (!value) return;
    setForm((current) => ({
      ...current,
      work_mode: value as OfferDetails['work_mode'],
      days_in_office: value === 'remote' ? 0 : current.days_in_office,
      commute_time_minutes:
        value === 'remote' ? 0 : current.commute_time_minutes,
    }));
  };

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <Button
        nativeButton={false}
        variant="ghost"
        render={<Link to="/jobs/$jobId" params={{ jobId }} />}
        className="-ms-2 self-start text-muted-foreground"
      >
        <ArrowLeft data-icon="inline-start" aria-hidden="true" />
        {t('logOffer.back')}
      </Button>
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold">{t('logOffer.title')}</h1>
        <p className="text-muted-foreground">{t('logOffer.subtitle')}</p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>{t('logOffer.financials')}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {numberField('salary_net', t('logOffer.salary'), true)}
          {numberField('bonus_annual', t('logOffer.bonus'))}
          {numberField('commute_cost_money', t('logOffer.commuteCost'))}
          {checkField('has_social_insurance', t('logOffer.socialInsurance'))}
          {checkField('equipment_provided', t('logOffer.equipment'))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t('logOffer.time')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label>{t('logOffer.workMode')}</Label>
            <ToggleGroup
              value={[form.work_mode]}
              onValueChange={selectMode}
              variant="outline"
            >
              <ToggleGroupItem value="remote">
                {t('logOffer.remote')}
              </ToggleGroupItem>
              <ToggleGroupItem value="hybrid">
                {t('logOffer.hybrid')}
              </ToggleGroupItem>
              <ToggleGroupItem value="onsite">
                {t('logOffer.onsite')}
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
          {form.work_mode !== 'remote' && (
            <>
              {numberField('days_in_office', t('logOffer.daysInOffice'), true)}
              {numberField('commute_time_minutes', t('logOffer.commuteTime'))}
            </>
          )}
          {numberField(
            'working_hours_per_day',
            t('logOffer.workingHours'),
            true,
          )}
          {checkField('flexible_hours', t('logOffer.flexibleHours'))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t('logOffer.benefits')}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {numberField('pto_days', t('logOffer.pto'))}
          {numberField('learning_budget', t('logOffer.learning'))}
          {numberField('growth_score', t('logOffer.growth'))}
        </CardContent>
      </Card>
      <Card>
        <CardContent className="flex flex-col gap-3 p-6">
          {(validationError || mutation.isError) && (
            <p role="alert" className="text-sm text-destructive">
              {t('logOffer.error')}
            </p>
          )}
          <CardFooter className="flex flex-col-reverse gap-2 p-0 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              onClick={() =>
                void navigate({ to: '/jobs/$jobId', params: { jobId } })
              }
            >
              {t('logOffer.cancel')}
            </Button>
            <Button disabled={mutation.isPending} onClick={submit}>
              {t('logOffer.confirm')}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </main>
  );
}
