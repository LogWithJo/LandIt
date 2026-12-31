import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/button';
import { Loader2 } from 'lucide-react';
import { useReopenJob } from '@/features/update-job/api/update-job.query';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import { useState } from 'react';

export function ClosedJobActions({ jobId }: { jobId: number }) {
  const reopen = useReopenJob();
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        {t('jobs.table.reopen')}
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('jobs.table.reopenConfirm')}</DialogTitle>
          <DialogDescription>
            {t('jobs.table.reopenConfirmDescription')}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={reopen.isPending}
          >
            {t('jobs.table.cancel')}
          </Button>
          <Button
            disabled={reopen.isPending}
            onClick={() =>
              reopen.mutate(jobId, { onSuccess: () => setOpen(false) })
            }
          >
            {reopen.isPending && (
              <Loader2 className="me-2 h-4 w-4 animate-spin" />
            )}
            {t('jobs.table.reopen')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
