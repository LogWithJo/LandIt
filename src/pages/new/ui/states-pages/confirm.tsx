import { useTranslation } from 'react-i18next';
import { ArrowLeft, Check, ExternalLink } from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import type { AiParsedJob } from '@/entities/jobs/model/jobs.schema';
function getTemporaryJob(): AiParsedJob | null {
  return null;
}

function Confirm() {
  const { t } = useTranslation();
  const job = getTemporaryJob();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm font-medium text-primary">
          <Check aria-hidden="true" />
          <span>{t('newJob.validJson')}</span>
        </div>
        <Button type="button" variant="outline">
          {t('newJob.edit')}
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
        <p className="text-sm leading-6 text-muted-foreground">
          {job?.description ?? t('newJob.noDescription')}
        </p>
      </div>
      <div className="flex items-center justify-between gap-3">
        <Button type="button" variant="outline">
          <ArrowLeft data-icon="inline-start" aria-hidden="true" />
          {t('newJob.back')}
        </Button>
        <Button type="button">
          <Check data-icon="inline-start" aria-hidden="true" />
          {t('newJob.saveToJobs')}
        </Button>
      </div>
    </div>
  );
}

export default Confirm;
