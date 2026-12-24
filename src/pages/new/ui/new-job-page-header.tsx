import { Link } from '@tanstack/react-router';
import { ArrowLeft, Check } from 'lucide-react';
import { cn } from 'cn';
import { Button } from '@/shared/ui/button';
import { NEW_JOB_STEPS, type NewJobStep } from './new-job-page';

function NewJobPageHeader({
  pageStep,
  setPageStep,
}: {
  pageStep: NewJobStep;
  setPageStep: (step: NewJobStep) => void;
}) {
  return (
    <header className="sticky top-0 z-10 border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex min-h-14 max-w-5xl items-center justify-between gap-4 px-4">
        <Button
          nativeButton={false}
          variant="ghost"
          render={<Link to="/jobs" />}
          aria-label="Back to Jobs"
        >
          <ArrowLeft data-icon="inline-start" aria-hidden="true" />
          Back to Jobs
        </Button>

        <nav aria-label="New job progress" className="flex items-center gap-2">
          {NEW_JOB_STEPS.map((item, index) => {
            const passed = item.id < pageStep;
            const live = item.id === pageStep;
            const locked = item.id > pageStep;
            return (
              <div key={item.id} className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => passed && setPageStep(item.id)}
                  className={cn(
                    'flex items-center gap-2 rounded-md px-1 py-1 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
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
                  <span className={cn(live && 'font-medium text-foreground')}>
                    {item.label}
                  </span>
                </button>
                {index < NEW_JOB_STEPS.length - 1 && (
                  <span
                    className="relative h-0.5 w-10 overflow-hidden rounded-full bg-border sm:w-16"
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
        </nav>
      </div>
    </header>
  );
}

export default NewJobPageHeader;
