import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import {
  useMarkJobNoResponse,
  useMarkJobRejected,
} from '../api/update-job.query';

export function AppliedJobActions({ jobId }: { jobId: number }) {
  const noResponse = useMarkJobNoResponse();
  const rejected = useMarkJobRejected();
  const [action, setAction] = useState<'no_response' | 'rejected' | null>(null);
  const mutation = action === 'no_response' ? noResponse : rejected;
  const { t } = useTranslation();

  return (
    <>
      <div className="flex flex-wrap justify-center gap-2">
        {/* Log interview is temporarily disabled until its detail flow is implemented. */}
        {/*    <Button size="sm" variant="outline" onClick={() => void navigate({ to: '/jobs/$jobId/log-interview', params: { jobId: String(jobId) } })}>{t('jobs.table.logInterview')}</Button> */}
        <Button
          size="sm"
          variant="outline"
          onClick={() => setAction('no_response')}
        >
          {t('jobs.table.noResponse')}
        </Button>
        <Button
          size="sm"
          variant="destructive"
          onClick={() => setAction('rejected')}
        >
          {t('jobs.table.rejected')}
        </Button>
      </div>
      <Dialog
        open={action !== null}
        onOpenChange={(open) => !open && setAction(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('jobs.table.confirmOutcome')}</DialogTitle>
            <DialogDescription>
              {t('jobs.table.confirmOutcomeDescription')}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setAction(null)}
              disabled={mutation?.isPending}
            >
              {t('jobs.table.cancel')}
            </Button>
            <Button
              variant={action === 'rejected' ? 'destructive' : 'default'}
              disabled={mutation?.isPending}
              onClick={() =>
                mutation?.mutate(jobId, { onSuccess: () => setAction(null) })
              }
            >
              {mutation?.isPending && (
                <Loader2 className="me-2 h-4 w-4 animate-spin" />
              )}
              {t('jobs.table.confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
