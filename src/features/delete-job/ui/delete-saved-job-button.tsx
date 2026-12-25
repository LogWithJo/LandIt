import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useDeleteSavedJob } from '../api/delete-job.query';
import { reportError } from '@/shared/lib/errors';
import { DeleteJobButton } from '@/shared/ui/delete-job-button';
import { SuccessMsg } from '@/shared/ui/success-msg';
import { Button } from '@/shared/ui/button';
import { Loader2, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';

export function DeleteSavedJobButton({ jobId }: { jobId: string | number }) {
  const { t } = useTranslation();
  const deleteSavedJob = useDeleteSavedJob();
  const [isSuccess, setIsSuccess] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  useEffect(() => {
    if (!isSuccess) return;
    const timer = window.setTimeout(() => setIsSuccess(false), 1600);
    return () => window.clearTimeout(timer);
  }, [isSuccess]);

  const confirmDelete = () => {
    setIsConfirmOpen(false);
    deleteSavedJob.mutate(jobId, {
      onSuccess: () => setIsSuccess(true),
      onError: (error) => {
        const normalized = reportError(error);
        toast.error(t(normalized.messageKey), { id: 'delete-job-error' });
      },
    });
  };

  return (
    <>
      <DeleteJobButton
        label={t('jobs.table.delete')}
        disabled={deleteSavedJob.isPending}
        onClick={() => setIsConfirmOpen(true)}
      />
      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <DialogContent
          showCloseButton={false}
          className="w-[calc(100%-2rem)] max-w-md rounded-2xl p-6 sm:p-8"
        >
          <DialogHeader className="items-center text-center space-y-3">
            {/* Visual destructive cue */}
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <Trash2 className="h-6 w-6" />
            </div>

            <div className="space-y-1.5">
              <DialogTitle className="text-lg font-semibold">
                {t('jobs.deleteConfirm.title')}
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground">
                {t('jobs.deleteConfirm.description')}
              </DialogDescription>
            </div>
          </DialogHeader>

          <DialogFooter className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-center">
            <Button
              variant="outline"
              className="w-full sm:flex-1"
              disabled={deleteSavedJob.isPending}
              onClick={() => setIsConfirmOpen(false)}
            >
              {t('jobs.deleteConfirm.cancel')}
            </Button>
            <Button
              variant="destructive"
              className="w-full sm:flex-1"
              disabled={deleteSavedJob.isPending}
              onClick={confirmDelete}
            >
              {deleteSavedJob.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {t('jobs.deleteConfirm.confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {isSuccess ? <SuccessMsg title={t('jobs.deleteSuccess')} /> : null}
    </>
  );
}
