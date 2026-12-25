import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ExternalLink, LoaderCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { SuccessMsg } from '@/shared/ui/success-msg';
import { useUpdateJob } from '@/features/update-job/api/update-job.query';
import { reportError } from '@/shared/lib/errors';
import { jobQueryOptions } from '@/entities/jobs/api/jobs.queries';

function ApplyPage() {
  const { jobId } = useParams({ from: '/_authenticated/jobs/$jobId/apply' });
  const { data: job } = useQuery(jobQueryOptions(jobId));
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isSuccess, setIsSuccess] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const updateJob = useUpdateJob();

  useEffect(() => {
    const onFocus = () => {
      if (isSuccess) return;
      setIsFocused(true);
      window.setTimeout(() => setIsFocused(false), 300);
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [isSuccess]);

  useEffect(() => {
    if (!isSuccess) return;
    const timer = window.setTimeout(
      () => void navigate({ href: '/jobs' }),
      1600,
    );
    return () => window.clearTimeout(timer);
  }, [isSuccess, navigate]);

  if (!job) return null;

  const confirmApplication = () => {
    updateJob.mutate(
      { jobId: String(job.id), input: { stage: 'applied' } },
      {
        onSuccess: () => setIsSuccess(true),
        onError: (error) => {
          const normalized = reportError(error);
          toast.error(t(normalized.messageKey), { id: 'apply-error' });
        },
      },
    );
  };

  return (
    <main className="flex min-h-[100dvh] flex-col bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.08),_transparent_60%)] pt-4">
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 sm:px-6 lg:py-8">
        <div className="mb-4 flex items-center gap-3">
          <Button
            nativeButton={false}
            variant="ghost"
            render={<Link to="/jobs" />}
            className="-ms-2 text-zinc-400 hover:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            ← {t('apply.back')}
          </Button>
        </div>

        <Card className="flex flex-1 flex-col border-0 bg-transparent p-0 shadow-none ring-0 sm:flex-none sm:rounded-2xl sm:border sm:border-zinc-800/80 sm:bg-zinc-900/60 sm:p-8">
          <CardHeader className="flex flex-col items-start gap-3 p-0">
            <CardTitle className="text-2xl sm:text-3xl">{job.title}</CardTitle>
            <p className="text-muted-foreground">{job.company}</p>
            <Badge variant="secondary">
              {t(`jobs.applyTypes.${job.apply_type}`)}
            </Badge>
          </CardHeader>
          <CardContent className="mt-auto flex flex-col gap-3 p-0 pb-6 sm:mt-0 sm:pb-0">
            <Button
              size="lg"
              className={`h-12 w-full font-medium shadow-sm shadow-indigo-500/20 hover:-translate-y-0.5 hover:bg-primary/80 ${isFocused ? 'ring-4 ring-primary/30' : ''}`}
              disabled={updateJob.isPending}
              onClick={confirmApplication}
            >
              {updateJob.isPending ? (
                <LoaderCircle className="animate-spin" />
              ) : null}
              {t('apply.confirm')}
            </Button>
            <div className="grid grid-cols-2 gap-3">
              <Button
                nativeButton={false}
                variant="outline"
                size="default"
                render={<a href={job.url} target="_blank" rel="noreferrer" />}
                className="h-11 w-full text-zinc-300 hover:text-white"
              >
                <span className="truncate">{t('apply.openAgain')}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="outline"
                size="default"
                className="h-11 w-full text-zinc-300 hover:text-white"
                onClick={() => void navigate({ href: '/jobs' })}
              >
                {t('apply.notYetRemind')}
              </Button>
            </div>
          </CardContent>
        </Card>

        {isSuccess ? (
          <SuccessMsg
            title={t('apply.success')}
            description={`${job.title} · ${job.company}`}
          />
        ) : null}
      </div>
    </main>
  );
}

export default ApplyPage;
