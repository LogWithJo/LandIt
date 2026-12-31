import { useTranslation } from 'react-i18next';
import type { Job } from '@/entities/jobs/model/jobs.schema';
import { OfferActionButtons } from '@/shared/ui/offer-action-buttons';
import {
  useAcceptOffer,
  useDeclineOffer,
} from '@/features/update-job/api/update-job.query';
import { reportError } from '@/shared/lib/errors';
import { toast } from 'sonner';

export function OfferActionCell({
  jobId,
  outcome,
}: {
  jobId: number;
  outcome: Job['outcome'];
}) {
  const accept = useAcceptOffer();
  const decline = useDeclineOffer();
  const { t } = useTranslation();
  const mutation = (selected: 'accepted' | 'declined') =>
    selected === 'accepted' ? accept : decline;
  return (
    <OfferActionButtons
      outcome={
        outcome === 'accepted' || outcome === 'declined' ? outcome : 'pending'
      }
      isPending={accept.isPending || decline.isPending}
      onConfirm={async (selected) => {
        await mutation(selected).mutateAsync(jobId, {
          onError: (error) => {
            const normalized = reportError(error);
            toast.error(t(normalized.messageKey), {
              id: 'offer-outcome-error',
            });
          },
        });
      }}
    />
  );
}
