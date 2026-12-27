import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  CheckCircle2,
  Clipboard,
  FileText,
  Link,
  X,
} from 'lucide-react';
import { z } from 'zod';
import { Input } from '@/shared/ui/input';
import { Textarea } from '@/shared/ui/textarea';
import { Button } from '@/shared/ui/button';
import { FeedbackButton } from '@/shared/ui/feedback-button';
import { Alert, AlertDescription } from '@/shared/ui/alert';
import { reportError, type ErrorMessageKey } from '@/shared/lib/errors';
import { captureStepSchema } from '../../model/capture-page.schema';

function Capture({
  onContinue,
}: {
  onContinue: (rawText: string, jobUrl: string) => void;
}) {
  const { t } = useTranslation();
  const [errorKey, setErrorKey] = useState<ErrorMessageKey | null>(null);
  const [rawText, setRawText] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  const isValidJobUrl = z.string().url().safeParse(jobUrl.trim()).success;

  const handlePaste = async () => {
    try {
      setRawText(await navigator.clipboard.readText());
      setErrorKey(null);
    } catch (error) {
      const normalized = reportError(error);
      setErrorKey(normalized.messageKey);
    }
  };

  const handlePasteUrl = async () => {
    try {
      setJobUrl(await navigator.clipboard.readText());
      setErrorKey(null);
    } catch (error) {
      const normalized = reportError(error);
      setErrorKey(normalized.messageKey);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const payload = captureStepSchema.safeParse({
      url: formData.get('url'),
      rawText: formData.get('rawText'),
    });

    if (!payload.success) {
      const normalized = reportError({
        name: 'ValidationError',
        status: 422,
      });
      setErrorKey(normalized.messageKey);
      return;
    }

    setErrorKey(null);
    onContinue(payload.data.rawText, payload.data.url);
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      {errorKey && (
        <Alert variant="destructive">
          <AlertDescription>{t(errorKey)}</AlertDescription>
        </Alert>
      )}
      <label className="block space-y-2 text-sm font-medium">
        <span className="flex w-full flex-wrap items-center justify-between gap-3 whitespace-nowrap">
          <span className="inline-flex items-center gap-2">
            <FileText
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
            {t('newJob.linkedinPageText')}
          </span>
          <span className="flex flex-wrap items-center gap-1.5 font-normal text-muted-foreground">
            <kbd className="hidden rounded border border-border bg-muted px-2 py-1 font-mono text-xs text-muted-foreground shadow-sm sm:inline-flex">
              {t('newJob.copySelectShortcut')}
            </kbd>
            <kbd className="hidden rounded border border-border bg-muted px-2 py-1 font-mono text-xs text-muted-foreground shadow-sm sm:inline-flex">
              {t('newJob.copyCopyShortcut')}
            </kbd>
            <span
              className="mx-1 hidden h-4 w-px bg-border md:block"
              aria-hidden="true"
            />
            <FeedbackButton
              label={t('newJob.pasteClipboard')}
              doneLabel={t('newJob.pastedClipboard')}
              icon={<Clipboard aria-hidden="true" />}
              onAction={handlePaste}
              className="border border-border/80 bg-transparent text-foreground hover:bg-muted"
            />
            {rawText.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setRawText('')}
                aria-label={t('newJob.clearLinkedInText')}
                title={t('newJob.clearLinkedInText')}
              >
                <X aria-hidden="true" />
              </Button>
            )}
          </span>
        </span>
        <Textarea
          name="rawText"
          value={rawText}
          onChange={(event) => setRawText(event.target.value)}
          placeholder={t('newJob.pasteLinkedInText')}
          aria-label={t('newJob.linkedinPageText')}
          spellCheck={false}
          maxLength={20000}
          rows={12}
          className="h-[200px] overflow-y-auto resize-none border-input bg-background leading-relaxed shadow-sm focus-visible:ring-2 md:h-[320px] [scrollbar-width:thin]"
        />
        <span className="block text-end text-xs font-normal text-muted-foreground">
          {t('newJob.textCharacterCount', { count: rawText.length })}
        </span>
        <span className="hidden text-sm font-normal text-muted-foreground md:block">
          {t('newJob.copyTip')}
        </span>
      </label>
      <label className="block space-y-2 text-sm font-medium">
        <span className="flex w-full items-center justify-between gap-3 whitespace-nowrap">
          <span className="flex items-center gap-2">
            <Link className="size-4 text-muted-foreground" aria-hidden="true" />
            {t('newJob.jobUrl')}
          </span>
          <FeedbackButton
            label={t('newJob.pasteUrl')}
            doneLabel={t('newJob.pastedUrl')}
            icon={<Clipboard aria-hidden="true" />}
            onAction={handlePasteUrl}
          />
        </span>
        <span className="relative block">
          <Input
            type="url"
            name="url"
            value={jobUrl}
            onChange={(event) => setJobUrl(event.target.value)}
            placeholder={t('newJob.urlPlaceholder')}
            aria-label={t('newJob.jobUrl')}
            className="min-h-11 pe-10 border-input bg-background shadow-sm focus-visible:ring-2"
          />
          {isValidJobUrl && (
            <CheckCircle2
              className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-emerald-500"
              aria-label={t('newJob.validUrl')}
            />
          )}
        </span>
      </label>
      <div className="flex flex-col items-stretch gap-3 border-t border-border/60 pt-4 md:flex-row md:items-center md:justify-between md:gap-4">
        <span className="text-center text-xs text-muted-foreground md:text-start md:text-sm">
          {t('newJob.stepProgress', { current: 1, total: 3 })}
          <span className="mx-2" aria-hidden="true">
            ·
          </span>
          {t('newJob.nextStep', { step: t('newJob.parseTitle') })}
        </span>
        <Button
          className="min-h-11 w-full justify-center disabled:cursor-not-allowed disabled:opacity-50 md:w-auto"
          type="submit"
          disabled={!rawText.trim() || !jobUrl.trim()}
        >
          {t('newJob.continue')}
          <ArrowRight data-icon="inline-end" aria-hidden="true" />
        </Button>
      </div>
    </form>
  );
}

export default Capture;
