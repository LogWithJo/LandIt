import { useTranslation } from 'react-i18next';
import { ArrowLeft, Check, ExternalLink } from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import type { AiParsedJob } from '@/entities/jobs/model/jobs.schema';
import { useAddJob } from '@/features/add-job/api/add-job.queries';
import { useNavigate } from '@tanstack/react-router';
import { useRef, useState } from 'react';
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
  const descriptionRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!isSuccess) return;
    const timer = window.setTimeout(() => {
      void navigate({ to: '/jobs' });
    }, 1600);
    return () => window.clearTimeout(timer);
  }, [isSuccess, navigate]);
  useEffect(() => {
    if (descriptionRef.current) descriptionRef.current.scrollTop = 0;
  }, [job?.description]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm font-medium text-primary">
          <Check aria-hidden="true" />
          <span className="whitespace-nowrap text-xs text-emerald-400 md:text-sm">
            Valid JSON · Ready
          </span>
        </div>
        <Button type="button" variant="outline" onClick={editaiOutput}>
          {t('newJob.editJson')}
        </Button>
      </div>
      <div className="space-y-3 rounded-lg border-0 p-0 md:border md:border-border/60 md:p-5">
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
          {job?.url ? (
            <>
              <span aria-hidden="true">·</span>
              <a
                className="inline-flex items-center gap-1.5 text-xs font-medium text-primary underline-offset-4 hover:underline"
                href={job.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                View on LinkedIn
                <ExternalLink
                  aria-hidden="true"
                  className="size-3.5 text-primary"
                />
              </a>
            </>
          ) : (
            <span>{t('newJob.noUrl')}</span>
          )}
        </p>
        <div className="my-4 border-t border-border/60" />
        <p
          ref={descriptionRef}
          className="line-clamp-5 whitespace-pre-line text-sm leading-relaxed text-muted-foreground"
        >
          {job?.description ?? t('newJob.noDescription')}
        </p>
      </div>
      {errorKey && (
        <Alert variant="destructive">
          <AlertDescription>{t(errorKey)}</AlertDescription>
        </Alert>
      )}
      <p className="text-sm text-muted-foreground">
        Stage: Saved · Outcome: Pending
      </p>
      <div className="flex flex-col gap-2.5 border-t border-border/60 pt-4 md:flex-row md:items-center md:justify-between md:gap-4">
        <span className="order-1 text-center text-xs text-muted-foreground md:order-2 md:text-sm">
          Step 3 of 3
        </span>
        <div className="order-2 flex w-full items-center gap-2.5 md:order-1 md:w-auto">
          <Button
            type="button"
            variant="outline"
            className="shrink-0"
            onClick={onBack}
          >
            <ArrowLeft data-icon="inline-start" aria-hidden="true" />
            {t('newJob.back')}
          </Button>
          <Button
            type="button"
            className="flex-1 justify-center md:flex-none"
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
