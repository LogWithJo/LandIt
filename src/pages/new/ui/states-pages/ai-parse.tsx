import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clipboard,
  Copy,
  ExternalLink,
  Trash2,
} from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { FeedbackButton } from '@/shared/ui/feedback-button';
import { Textarea } from '@/shared/ui/textarea';
import { normalizeError, type ErrorMessageKey } from '@/shared/lib/errors';
import {
  aiParsedJobSchema,
  type AiParsedJob,
} from '@/entities/jobs/model/jobs.schema';
import {
  AI_PROVIDERS,
  buildAiPrompt,
  buildAiPromptUrl,
} from '../../lib/build-api-prompt-url';

function AIParse({
  onContinue,
  onBack,
  pageContent,
  jobUrl,
  aiOutput,
}: {
  aiOutput: AiParsedJob | null;
  onContinue: (aiOutput: AiParsedJob) => void;
  onBack: () => void;
  pageContent: string;
  jobUrl: string;
}) {
  const { t } = useTranslation();
  const [errorKey, setErrorKey] = useState<ErrorMessageKey | null>(null);
  const [jsonInput, setJsonInput] = useState(() =>
    aiOutput ? JSON.stringify(aiOutput, null, 2) : '',
  );

  const parsedJson = (() => {
    try {
      return aiParsedJobSchema.safeParse(JSON.parse(jsonInput));
    } catch {
      return { success: false } as const;
    }
  })();
  const isValidJson = parsedJson.success;

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(buildAiPrompt(pageContent, jobUrl));
      setErrorKey(null);
    } catch (error) {
      setErrorKey(normalizeError(error).messageKey);
    }
  };

  const handlePasteJson = async () => {
    try {
      setJsonInput(await navigator.clipboard.readText());
      setErrorKey(null);
    } catch (error) {
      setErrorKey(normalizeError(error).messageKey);
    }
  };

  const handleConfirmJson = () => {
    if (!parsedJson.success) {
      setErrorKey('errors.validation');
      return;
    }
    setErrorKey(null);
    onContinue(parsedJson.data);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-7">
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="whitespace-nowrap text-sm font-semibold">
              <span className="me-2 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs text-primary">
                1
              </span>
              {t('newJob.launchAiStep')}
            </h2>
            <FeedbackButton
              label={t('newJob.copyPrompt')}
              doneLabel={t('newJob.copiedPrompt')}
              icon={<Copy aria-hidden="true" />}
              onAction={handleCopyPrompt}
              className="shrink-0 whitespace-nowrap px-2.5"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-2">
            {AI_PROVIDERS.map((provider, index) => (
              <Button
                key={provider.id}
                nativeButton={false}
                variant={index === 0 ? 'default' : 'outline'}
                className="h-10 w-full text-sm"
                render={
                  <a
                    href={buildAiPromptUrl(provider.id, pageContent, jobUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                <span className="md:hidden">{provider.label} ↗</span>
                <span className="hidden md:inline">
                  {t('newJob.openIn')} {provider.label}
                </span>
                <ExternalLink data-icon="inline-end" aria-hidden="true" />
              </Button>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">
              <span className="me-2 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs text-primary">
                2
              </span>
              {t('newJob.pasteJsonStep')}
            </h2>
            <div className="flex items-center gap-2">
              {jsonInput && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setJsonInput('')}
                  aria-label={t('newJob.clearJson')}
                  title={t('newJob.clearJson')}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              )}
              <FeedbackButton
                label={t('newJob.pasteClipboard')}
                doneLabel={t('newJob.pastedClipboard')}
                icon={<Clipboard aria-hidden="true" />}
                onAction={handlePasteJson}
              />
            </div>
          </div>
          <Textarea
            value={jsonInput}
            onChange={(event) => {
              setJsonInput(event.target.value);
              setErrorKey(null);
            }}
            placeholder={t('newJob.pasteJsonOutput')}
            aria-label={t('newJob.aiJsonOutput')}
            className="h-[160px] min-h-[160px] max-h-[160px] resize-none overflow-y-auto border-border/60 bg-background/60 font-mono text-xs leading-relaxed"
          />
          <div className="flex items-center gap-2 text-sm">
            {isValidJson ? (
              <>
                <CheckCircle2
                  className="size-4 text-emerald-500"
                  aria-hidden="true"
                />
                <span className="text-emerald-600 dark:text-emerald-400">
                  {t('newJob.validJsonDetected')}
                </span>
              </>
            ) : (
              <span className="text-muted-foreground">
                {t('newJob.waitingForJson')}
              </span>
            )}
          </div>
          {errorKey && (
            <p className="text-sm text-destructive" role="alert">
              {t(errorKey)}
            </p>
          )}
        </section>
      </div>

      <div className="flex flex-col gap-2.5 border-t border-border/60 pt-4 md:flex-row md:items-center md:justify-between md:gap-4">
        <span className="order-1 text-center text-xs text-muted-foreground md:order-2 md:text-sm">
          {t('newJob.stepProgress', { current: 2, total: 3 })}
          <span className="mx-2" aria-hidden="true">
            ·
          </span>
          {t('newJob.nextStep', { step: t('newJob.confirmStepLabel') })}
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
            onClick={handleConfirmJson}
            disabled={!isValidJson}
          >
            {t('newJob.confirmJson')}
            <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default AIParse;
