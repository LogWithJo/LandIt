import { Link } from '@tanstack/react-router';
import { ArrowLeft, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from 'cn';
import { Button } from '@/shared/ui/button';
import { NEW_JOB_STEPS, type NewJobStep } from '../model/new-jobs-steps.schema';

function NewJobPageHeader({ pageStep }: { pageStep: NewJobStep }) {
  const { t } = useTranslation();

  return (
    <header className="sticky top-0 z-10 border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex min-h-14 flex-col items-stretch gap-2 px-4 pt-3 pb-2 md:max-w-5xl md:flex-row md:items-center md:justify-between md:gap-4 md:px-4 md:py-0">
        <Button
          nativeButton={false}
          variant="ghost"
          render={<Link to="/jobs" />}
          className="min-h-11 justify-start px-2"
          aria-label={t('newJob.backToJobs')}
        >
          <ArrowLeft data-icon="inline-start" aria-hidden="true" />
          {t('newJob.backToJobs')}
        </Button>

        <nav
          aria-label={t('newJob.progressLabel')}
          className="w-full overflow-hidden md:w-auto md:overflow-visible"
        >
          <div className="flex w-full items-center justify-between gap-2">
            {NEW_JOB_STEPS.map((item, index) => {
              const passed = item.id < pageStep;
              const live = item.id === pageStep;
              const locked = item.id > pageStep;
              return (
                <div key={item.id} className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={locked}
                    onClick={() => undefined}
                    className={cn(
                      'flex items-center gap-2 rounded-md px-1 py-1 text-sm font-medium tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      live && 'opacity-100',
                      passed &&
                        'opacity-90 text-muted-foreground hover:text-foreground',
                      locked &&
                        'pointer-events-none grayscale opacity-40 blur-[0.5px]',
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-6 items-center justify-center rounded-full text-xs',
                        live &&
                          'bg-primary text-primary-foreground ring-2 ring-primary/30',
                        passed &&
                          'border border-primary/30 bg-primary/15 text-indigo-300',
                        locked &&
                          'border border-border bg-muted/40 text-muted-foreground',
                      )}
                    >
                      {passed ? (
                        <Check className="size-3.5" aria-hidden="true" />
                      ) : (
                        item.id
                      )}
                    </span>
                    <span
                      className={cn(
                        'whitespace-nowrap text-xs md:text-sm',
                        live && 'font-medium text-foreground',
                      )}
                    >
                      <span className="md:hidden">
                        {t(`newJob.${item.compactLabelKey}`)}
                      </span>
                      <span className="hidden md:inline">
                        {t(`newJob.${item.labelKey}`)}
                      </span>
                    </span>
                  </button>
                  {index < NEW_JOB_STEPS.length - 1 && (
                    <span
                      className="relative mx-2 h-px min-w-0 flex-1 overflow-hidden bg-border md:mx-0 md:h-0.5 md:w-16 md:flex-none md:rounded-full md:bg-border"
                      aria-hidden="true"
                    >
                      <span
                        className={cn(
                          'absolute inset-y-0 start-0 bg-primary transition-all duration-500 ease-out',
                          passed ? 'w-full' : 'w-0',
                        )}
                      />
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </nav>
      </div>
    </header>
  );
}

export default NewJobPageHeader;
