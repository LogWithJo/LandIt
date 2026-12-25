import { Check } from 'lucide-react';
import { Card, CardContent } from '@/shared/ui/card';

type SuccessMsgProps = {
  title: string;
  description?: string;
};

export function SuccessMsg({ title, description }: SuccessMsgProps) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-background/70 p-4 backdrop-blur-sm">
      <Card
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-sm animate-[apply-modal-in_500ms_cubic-bezier(0.34,1.56,0.64,1)] text-center"
      >
        <CardContent className="flex flex-col items-center gap-4 p-8">
          <div className="grid size-16 place-items-center rounded-full border-2 border-emerald-400 text-emerald-400">
            <Check className="size-8 animate-[apply-check_250ms_ease-out_450ms_both]" />
          </div>
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold">{title}</h2>
            {description ? (
              <p className="text-sm text-muted-foreground">{description}</p>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
