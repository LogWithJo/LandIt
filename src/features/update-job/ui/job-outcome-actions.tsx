import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Loader2, MoreHorizontal } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/shared/ui/button';
import {
  useMarkJobNoResponse,
  useMarkJobRejected,
} from '../api/update-job.query';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';

type JobOutcomeActionsProps = {
  jobId: number;
  variant: 'inline' | 'menu' | 'buttons';
};

export function JobOutcomeActions({ jobId, variant }: JobOutcomeActionsProps) {
  const noResponse = useMarkJobNoResponse();
  const rejected = useMarkJobRejected();
  const navigate = useNavigate();
  const [action, setAction] = useState<'no_response' | 'rejected' | null>(null);
  const mutation = action === 'no_response' ? noResponse : rejected;
  const { t } = useTranslation();
  const isMenu = variant === 'menu';

  const logInterview = () =>
    void navigate({
      to: '/jobs/$jobId/log-interview',
      params: { jobId: String(jobId) },
    });

  const dropdown = (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            size={isMenu ? 'icon' : 'sm'}
            variant={isMenu ? 'ghost' : 'outline'}
            className={isMenu ? 'size-8 shrink-0' : undefined}
            aria-label={t('jobs.table.actions')}
          />
        }
      >
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {isMenu && (
          <DropdownMenuItem onClick={logInterview}>
            {t('jobs.table.logInterview')}
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={() => setAction('no_response')}>
          {t('jobs.table.noResponse')}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setAction('rejected')}>
          {t('jobs.table.rejected')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const confirmDialog = (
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
            disabled={mutation.isPending}
          >
            {t('jobs.table.cancel')}
          </Button>
          <Button
            variant={action === 'rejected' ? 'destructive' : 'default'}
            disabled={mutation.isPending}
            onClick={() =>
              mutation.mutate(jobId, { onSuccess: () => setAction(null) })
            }
          >
            {mutation.isPending && (
              <Loader2 className="me-2 h-4 w-4 animate-spin" />
            )}
            {t('jobs.table.confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
  if (variant === 'buttons') {
    return (
      <>
        <div className="flex w-full flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            className="flex-1"
            onClick={logInterview}
          >
            {t('jobs.table.logInterview')}
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="flex-1"
            onClick={() => setAction('no_response')}
          >
            {t('jobs.table.noResponse')}
          </Button>
          <Button
            size="sm"
            variant="destructive"
            className="flex-1"
            onClick={() => setAction('rejected')}
          >
            {t('jobs.table.rejected')}
          </Button>
        </div>
        {confirmDialog}
      </>
    );
  }

  if (isMenu) {
    // Menu and dialog are portals, but their React events still bubble to a
    // clickable parent card, so stop them here.
    return (
      <div
        className="shrink-0"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.stopPropagation();
          }
        }}
      >
        {dropdown}
        {confirmDialog}
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center justify-center gap-2">
        <Button size="sm" variant="outline" onClick={logInterview}>
          {t('jobs.table.logInterview')}
        </Button>
        {dropdown}
      </div>
      {confirmDialog}
    </>
  );
}
