import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Copy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Alert, AlertDescription } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Textarea } from '@/shared/ui/textarea';
import { FeedbackButton } from '@/shared/ui/feedback-button';
import { SuccessMsg } from '@/shared/ui/success-msg';
import { normalizeError, type ErrorMessageKey } from '@/shared/lib/errors';
import { useLogCv } from '../api/log-cv.queries';
import { saveCvSchema } from '../model/log-cv.schema';
import { getSession } from '@/shared/api/auth';

const prompt = `You are an expert CV/resume parser. I will give you raw, unformatted text copied directly from a CV (Ctrl+A / Ctrl+V).\n\nYour task is to analyze the text, detect every section/topic that actually exists in the CV, and extract the content into a single clean JSON object.\n\nRules:\n1. Return ONLY a valid JSON object inside a \`\`\`json code block — no intro, no explanation, no extra text.\n2. Dynamically create top-level snake_case keys based on sections actually found.\n3. Do not invent, guess, summarize, or drop details. Omit missing data or set it to null.\n4. Group repeated items as arrays of objects.\n\nRaw CV Text:\n"""\n[Paste CV text here]\n"""`;

export function LogCvPage() {
  const { t } = useTranslation();
  const mutation = useLogCv();
  const [step, setStep] = useState(1);
  const [raw, setRaw] = useState('');
  const [json, setJson] = useState('');
  const [errorKey, setErrorKey] = useState<ErrorMessageKey | null>(null);
  const [success, setSuccess] = useState(false);
  const promptText = prompt.replace(
    '[Paste CV text here]',
    raw.trim() || t('logCv.rawPlaceholder'),
  );
  useEffect(() => {
    if (!success) return;
    const timer = window.setTimeout(() => {
      window.location.assign('/dashboard');
    }, 1600);
    return () => window.clearTimeout(timer);
  }, [success]);
  const parsed = (() => {
    try {
      return saveCvSchema.safeParse({ cv_content: JSON.parse(json) });
    } catch {
      return { success: false } as const;
    }
  })();
  const submit = async () => {
    if (!parsed.success) {
      setErrorKey('errors.validation');
      return;
    }
    const session = await getSession();
    if (!session?.user.id) {
      setErrorKey('errors.authentication');
      return;
    }
    mutation.mutate(
      { userId: session.user.id, cv: parsed.data.cv_content },
      {
        onSuccess: () => setSuccess(true),
        onError: (e) => setErrorKey(normalizeError(e).messageKey),
      },
    );
  };
  if (success) return <SuccessMsg title={t('logCv.success')} />;
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col justify-center gap-5 px-4 py-6 md:py-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold">{t('logCv.title')}</h1>
        <p className="text-muted-foreground">{t('logCv.description')}</p>
      </div>
      <section className="rounded-2xl border border-border/60 bg-card p-6 shadow-lg md:p-8">
        <div className="mb-5 flex items-center justify-between gap-3 text-sm">
          <span className="sr-only">
            {t('logCv.step', { current: step, total: 3 })}
          </span>
          <ol
            className="flex w-full items-center gap-2 text-xs text-muted-foreground md:text-sm"
            aria-label={t('logCv.step', { current: step, total: 3 })}
          >
            {[
              t('logCv.rawStep'),
              t('logCv.aiStep'),
              t('logCv.confirmStep'),
            ].map((label, index) => {
              const itemStep = index + 1;
              return (
                <li
                  key={label}
                  className="flex min-w-0 flex-1 items-center gap-2"
                >
                  <span
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full border ${itemStep <= step ? 'border-primary bg-primary text-primary-foreground' : 'border-border/60 bg-muted text-muted-foreground'}`}
                  >
                    {itemStep}
                  </span>
                  <span
                    className={
                      itemStep === step
                        ? 'truncate font-medium text-foreground'
                        : 'hidden truncate sm:inline'
                    }
                  >
                    {label}
                  </span>
                  {itemStep < 3 && (
                    <span
                      className={`h-px flex-1 ${itemStep < step ? 'bg-primary' : 'bg-border/60'}`}
                      aria-hidden="true"
                    />
                  )}
                </li>
              );
            })}
          </ol>
        </div>
        {errorKey && (
          <Alert variant="destructive">
            <AlertDescription>{t(errorKey)}</AlertDescription>
          </Alert>
        )}
        {step === 1 && (
          <div className="flex flex-col gap-4">
            <Textarea
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              placeholder={t('logCv.rawPlaceholder')}
              aria-label={t('logCv.rawLabel')}
              spellCheck={false}
              rows={12}
              className="h-[260px] resize-none overflow-y-auto md:h-[300px]"
            />
            <div className="mt-1 flex items-center justify-end border-t border-border/50 pt-4">
              <Button
                className="gap-2 px-6"
                disabled={!raw.trim()}
                onClick={() => {
                  setErrorKey(null);
                  setStep(2);
                }}
              >
                {t('logCv.continue')}{' '}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Button>
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="flex flex-col gap-4">
            <Textarea
              value={promptText}
              readOnly
              aria-label={t('logCv.promptLabel')}
              rows={14}
              className="h-[260px] resize-none overflow-y-auto md:h-[300px]"
            />
            <div className="flex flex-wrap gap-2">
              <FeedbackButton
                label={t('logCv.copyPrompt')}
                doneLabel={t('logCv.copiedPrompt')}
                icon={<Copy aria-hidden="true" />}
                onAction={() => navigator.clipboard.writeText(promptText)}
                className="h-9"
              />
              <Button
                nativeButton={false}
                className="h-9"
                render={
                  <a
                    href={`https://chatgpt.com/?q=${encodeURIComponent(promptText)}`}
                    target="_blank"
                    rel="noreferrer"
                  />
                }
              >
                {t('logCv.openChatgpt')}{' '}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Button>
              <Button
                nativeButton={false}
                variant="outline"
                className="h-9"
                render={
                  <a
                    href={`https://claude.ai/new?q=${encodeURIComponent(promptText)}`}
                    target="_blank"
                    rel="noreferrer"
                  />
                }
              >
                {t('logCv.openClaude')}
              </Button>
            </div>
            <div className="mt-1 flex items-center justify-between border-t border-border/50 pt-4">
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => setStep(1)}
              >
                <ArrowLeft aria-hidden="true" className="size-4" />{' '}
                {t('logCv.back')}
              </Button>
              <Button className="gap-2 px-6" onClick={() => setStep(3)}>
                {t('logCv.continue')}{' '}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Button>
            </div>
          </div>
        )}
        {step === 3 && (
          <div className="flex flex-col gap-4">
            <Textarea
              value={json}
              onChange={(e) => {
                setJson(e.target.value);
                setErrorKey(null);
              }}
              placeholder={t('logCv.jsonPlaceholder')}
              aria-label={t('logCv.jsonLabel')}
              spellCheck={false}
              rows={14}
              className="h-[260px] resize-none overflow-y-auto font-mono text-sm leading-relaxed md:h-[300px]"
            />
            <div className="mt-1 flex items-center justify-between border-t border-border/50 pt-4">
              <Button variant="ghost" onClick={() => setStep(2)}>
                {t('logCv.back')}
              </Button>
              <Button
                disabled={!parsed.success || mutation.isPending}
                onClick={() => void submit()}
              >
                {t('logCv.save')}
              </Button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
