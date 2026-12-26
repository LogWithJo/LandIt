import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import { SuccessMsg } from '@/shared/ui/success-msg';

type OfferOutcome = 'pending' | 'accepted' | 'declined';
type OfferActionButtonsProps = {
  outcome: OfferOutcome;
  isPending?: boolean;
  onConfirm: (outcome: 'accepted' | 'declined') => Promise<void>;
};

export function OfferActionButtons({
  outcome,
  isPending = false,
  onConfirm,
}: OfferActionButtonsProps) {
  const { t } = useTranslation();
  const [action, setAction] = useState<'accepted' | 'declined' | null>(null);
  const [visibleOutcome, setVisibleOutcome] = useState<OfferOutcome>(outcome);
  const [success, setSuccess] = useState(false);

  useEffect(() => setVisibleOutcome(outcome), [outcome]);
  useEffect(() => {
    if (!success) return;
    const timer = window.setTimeout(() => setSuccess(false), 1600);
    return () => window.clearTimeout(timer);
  }, [success]);

  const confirm = async () => {
    if (!action) return;
    const selected = action;
    setAction(null);
    try {
      await onConfirm(selected);
      setVisibleOutcome(selected);
      setSuccess(true);
    } catch {
      // The parent owns translated mutation error reporting.
    }
  };

  const isResolved =
    visibleOutcome === 'accepted' || visibleOutcome === 'declined';

  return (
    <>
      {isResolved ? (
        <Badge
          variant={visibleOutcome === 'accepted' ? 'default' : 'destructive'}
        >
          {t(
            visibleOutcome === 'accepted'
              ? 'jobs.outcomes.accepted'
              : 'jobs.outcomes.declined',
          )}
        </Badge>
      ) : (
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            size="sm"
            onClick={() => setAction('accepted')}
            disabled={isPending}
          >
            {t('jobs.offer.accept')}
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => setAction('declined')}
            disabled={isPending}
          >
            {t('jobs.offer.decline')}
          </Button>
        </div>
      )}
      <Dialog
        open={action !== null}
        onOpenChange={(open) => !open && setAction(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t(`jobs.offer.confirm.${action ?? 'accepted'}`)}
            </DialogTitle>
            <DialogDescription>
              {t('jobs.offer.confirmDescription')}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setAction(null)}
              disabled={isPending}
            >
              {t('jobs.table.cancel')}
            </Button>
            <Button
              variant={action === 'declined' ? 'destructive' : 'default'}
              onClick={confirm}
              disabled={isPending}
            >
              {isPending && (
                <Loader2 data-icon="inline-start" className="animate-spin" />
              )}
              {t('jobs.table.confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {success && (
        <SuccessMsg
          title={t(
            visibleOutcome === 'accepted'
              ? 'jobs.offer.success.accepted'
              : 'jobs.offer.success.declined',
          )}
        />
      )}
    </>
  );
}
