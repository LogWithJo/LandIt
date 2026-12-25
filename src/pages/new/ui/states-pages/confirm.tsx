import { useTranslation } from 'react-i18next';
import { ArrowLeft, Check, ExternalLink } from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import type { AiParsedJob } from '@/entities/jobs/model/jobs.schema';
import { useAddJob } from '@/features/add-job/api/add-job.queries';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useEffect } from 'react';
import { Alert, AlertDescription } from '@/shared/ui/alert';
import { normalizeError, type ErrorMessageKey } from '@/shared/lib/errors';
import { SuccessMsg } from '@/shared/ui/success-msg';

function Confirm({
  aiOutput: job,
  editaiOutput,
  onBack,
}: {
  aiOutput: AiParsedJob | null;
  editaiOutput: () => void;
  onBack: () => void;
}) {
  const { t } = useTranslation();
  const newJob = useAddJob();
  const navigate = useNavigate();
  const [errorKey, setErrorKey] = useState<ErrorMessageKey | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!isSuccess) return;
    const timer = window.setTimeout(() => {
      void navigate({ to: '/jobs' });
    }, 1600);
    return () => window.clearTimeout(timer);
  }, [isSuccess, navigate]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm font-medium text-primary">
          <Check aria-hidden="true" />
          <span className="text-emerald-400">{t('newJob.validJson')}</span>
        </div>
        <Button type="button" variant="outline" onClick={editaiOutput}>
          {t('newJob.editJson')}
        </Button>
      </div>
      <div className="rounded-lg border border-border/60 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-lg font-semibold">
            {job?.title ?? t('newJob.untitledJob')}
          </h1>
          {job && (
            <Badge variant="secondary">
              {t(`jobs.applyTypes.${job.apply_type}`)}
            </Badge>
          )}
        </div>
        <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>{job?.company ?? t('newJob.unknownCompany')}</span>
          <span aria-hidden="true">·</span>
          {job ? (
            <a
              className="inline-flex items-center gap-1 underline-offset-4 hover:underline"
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {job.url.replace(/^https?:\/\//, '')}
              <ExternalLink aria-hidden="true" />
            </a>
          ) : (
            <span>{t('newJob.noUrl')}</span>
          )}
        </p>
        <div className="my-4 border-t border-border/60" />
        <p className="subtle-scrollbar max-h-60 overflow-y-auto pe-2 whitespace-pre-line text-sm leading-6 text-muted-foreground">
          {job?.description ?? t('newJob.noDescription')}
        </p>
      </div>
      {errorKey && (
        <Alert variant="destructive">
          <AlertDescription>{t(errorKey)}</AlertDescription>
        </Alert>
      )}
      <p className="text-sm text-muted-foreground">
        {t('newJob.saveDefaults')}
      </p>
      <div className="flex items-center justify-between gap-4 border-t border-border/60 pt-4">
        <Button type="button" variant="ghost" onClick={onBack}>
          <ArrowLeft data-icon="inline-start" aria-hidden="true" />
          {t('newJob.back')}
        </Button>
        <span className="text-sm text-muted-foreground">
          {t('newJob.stepProgress', { current: 3, total: 3 })}
        </span>
        <Button
          type="button"
          onClick={() => {
            if (job) {
              setErrorKey(null);
              newJob.mutate(
                {
                  title: job.title,
                  company: job.company,
                  desc: job.description,
                  url: job.url,
                  apply_type: job.apply_type,
                },
                {
                  onSuccess: () => {
                    setIsSuccess(true);
                  },
                  onError: (error) => {
                    setErrorKey(normalizeError(error).messageKey);
                  },
                },
              );
            }
          }}
          disabled={!job || newJob.isPending}
        >
          <Check data-icon="inline-start" aria-hidden="true" />
          {t('newJob.saveToJobs')}
        </Button>
      </div>
      {isSuccess ? (
        <SuccessMsg
          title={t('newJob.saveSuccess')}
          description={job ? `${job.title} · ${job.company}` : undefined}
        />
      ) : null}
    </div>
  );
}

export default Confirm;
