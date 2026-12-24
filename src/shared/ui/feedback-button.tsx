import { useState, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { cn } from '@/shared/lib/utils';

type FeedbackButtonProps = {
  label: string;
  doneLabel: string;
  icon: ReactNode;
  onAction: () => void | Promise<void>;
  className?: string;
};

export function FeedbackButton({
  label,
  doneLabel,
  icon,
  onAction,
  className,
}: FeedbackButtonProps) {
  const [done, setDone] = useState(false);

  const handleClick = async () => {
    try {
      await onAction();
      setDone(true);
      window.setTimeout(() => setDone(false), 1500);
    } catch {
      // The action owns user-facing error handling.
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleClick}
      className={cn(
        'gap-1.5 transition-all duration-200 active:scale-95',
        done && 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400',
        className,
      )}
    >
      <span className="relative flex size-3.5 items-center justify-center">
        <span
          className={cn(
            'absolute transition-all duration-200',
            done
              ? 'scale-0 rotate-90 opacity-0'
              : 'scale-100 rotate-0 opacity-100',
          )}
        >
          {icon}
        </span>
        <Check
          className={cn(
            'absolute size-3.5 transition-all duration-200',
            done
              ? 'scale-100 rotate-0 opacity-100'
              : 'scale-0 -rotate-90 opacity-0',
          )}
        />
      </span>
      <span className="transition-colors duration-200">
        {done ? doneLabel : label}
      </span>
    </Button>
  );
}
