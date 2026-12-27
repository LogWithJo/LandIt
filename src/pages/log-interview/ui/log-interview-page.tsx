import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { jobQueryOptions } from '@/entities/jobs/api/jobs.queries';
import { useLogInterview } from '@/features/update-job/api/update-job.query';
import { Button } from '@/shared/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { PendingState, ErrorState } from '@/shared/ui/route-states';
import { SuccessMsg } from '@/shared/ui/success-msg';

export default function LogInterviewPage() {
  const { t } = useTranslation();
  const { jobId } = useParams({
    from: '/_authenticated/jobs/$jobId/log-interview',
  });
  const navigate = useNavigate({ from: '/jobs/$jobId/log-interview' });
  const query = useQuery(jobQueryOptions(jobId));
  const mutation = useLogInterview();
  const [date, setDate] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!success) return;
    const timeout = window.setTimeout(() => {
      void navigate({ to: '/interviews' });
    }, 900);
    return () => window.clearTimeout(timeout);
  }, [navigate, success]);

  if (query.isPending) return <PendingState />;
  if (query.isError || !query.data) return <ErrorState />;

  const submit = () => {
    if (!date) return;
    mutation.mutate(
      { jobId, interviewAt: new Date(date).toISOString() },
      { onSuccess: () => setSuccess(true) },
    );
  };

  if (success) {
    return (
      <SuccessMsg
        title={t('logInterview.success')}
        description={t('logInterview.redirecting')}
      />
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <Button
        nativeButton={false}
        variant="ghost"
        render={<Link to="/jobs/$jobId" params={{ jobId }} />}
        className="-ms-2 self-start text-muted-foreground"
      >
        <ArrowLeft data-icon="inline-start" aria-hidden="true" />
        {t('logInterview.back')}
      </Button>
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold">{t('logInterview.title')}</h1>
        <p className="text-muted-foreground">{t('logInterview.subtitle')}</p>
      </header>
      <Card className="max-md:space-y-4 max-md:rounded-xl max-md:border max-md:border-border/60 max-md:bg-card max-md:p-4">
        <CardHeader className="max-md:p-0">
          <CardDescription>{t('logInterview.helper')}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 max-md:p-0">
          <label htmlFor="interview-at" className="text-sm font-medium">
            {t('logInterview.label')}
          </label>
          <Input
            id="interview-at"
            type="datetime-local"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            aria-required="true"
          />
          {mutation.isError && (
            <p role="alert" className="text-sm text-destructive">
              {t('logInterview.error')}
            </p>
          )}
        </CardContent>
        <CardFooter className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end max-md:mt-5 max-md:w-full max-md:p-0 max-md:gap-2.5">
          <Button
            variant="ghost"
            className="h-11 w-full justify-center"
            onClick={() =>
              void navigate({ to: '/jobs/$jobId', params: { jobId } })
            }
          >
            {t('logInterview.cancel')}
          </Button>
          <Button
            className="h-11 w-full justify-center"
            disabled={!date || mutation.isPending}
            onClick={submit}
          >
            {t('logInterview.confirm')}
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
