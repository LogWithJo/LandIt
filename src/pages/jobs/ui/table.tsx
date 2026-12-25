import { useNavigate, useSearch } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ExternalLink } from 'lucide-react';
import {
  Table as ShadcnTable,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/shared/ui/tooltip';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { ApplyButton } from '@/shared/ui/apply-button';
import { DeleteSavedJobButton } from '@/features/delete-job/ui/delete-saved-job-button';
import NoJobs from './no-jobs';
import { jobsQueryOptions } from '@/entities/jobs/api/jobs.queries';

function Table() {
  const search = useSearch({ from: '/_authenticated/_app/jobs/' });
  const { data: jobs } = useQuery(jobsQueryOptions(search));
  const data = jobs?.data ?? [];
  const { stage } = search;
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isSavedTab = stage === 'saved';

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat(i18n.language, {
      month: 'short',
      day: 'numeric',
    }).format(new Date(date));

  if (data.length === 0) {
    return <NoJobs />;
  }

  return (
    <TooltipProvider>
      <div className="overflow-hidden rounded-xl border border-border/60 bg-card/40">
        <ShadcnTable className="table-fixed">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[35%] ps-6">
                {t('jobs.table.title')}
              </TableHead>
              <TableHead className="w-[25%]">
                {t('jobs.table.company')}
              </TableHead>
              <TableHead className="w-[15%] text-center">
                {t('jobs.table.applyType')}
              </TableHead>
              <TableHead className="w-[15%] text-center">
                {t('jobs.table.savedAt')}
              </TableHead>
              <TableHead className="w-[10%] pe-6 text-center">
                {t('jobs.table.link')}
              </TableHead>
              {isSavedTab && (
                <TableHead className="w-[10%] pe-6 text-center">
                  {t('jobs.table.apply')}
                </TableHead>
              )}
              {isSavedTab && (
                <TableHead className="w-[10%] pe-6 text-center">
                  {t('jobs.table.delete')}
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((job) => (
              <TableRow
                key={job.id}
                role="link"
                tabIndex={0}
                className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                onClick={(event) => {
                  if (
                    event.target instanceof HTMLElement &&
                    event.target.closest('a, button')
                  ) {
                    return;
                  }
                  void navigate({
                    to: '/jobs/$jobId',
                    params: { jobId: String(job.id) },
                  });
                }}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' && event.key !== ' ') return;
                  if (
                    event.target instanceof HTMLElement &&
                    event.target.closest('a, button')
                  ) {
                    return;
                  }
                  event.preventDefault();
                  void navigate({
                    to: '/jobs/$jobId',
                    params: { jobId: String(job.id) },
                  });
                }}
              >
                <TableCell className="ps-6 font-bold">
                  <Tooltip>
                    <TooltipTrigger className="block max-w-full truncate text-start capitalize">
                      {job.title}
                    </TooltipTrigger>
                    <TooltipContent side="top">{job.title}</TooltipContent>
                  </Tooltip>
                </TableCell>
                <TableCell className="truncate capitalize">
                  {job.company}
                </TableCell>
                <TableCell className="text-center">
                  <Badge
                    variant={
                      job.apply_type === 'external' ? 'outline' : 'default'
                    }
                    className={
                      job.apply_type === 'easy_apply'
                        ? 'border-primary/30 bg-primary/15 text-indigo-300'
                        : undefined
                    }
                  >
                    {t(`jobs.applyTypes.${job.apply_type}`)}
                  </Badge>
                </TableCell>
                <TableCell className="text-center text-muted-foreground">
                  {formatDate(job.saved_at)}
                </TableCell>
                <TableCell className="pe-6 text-center">
                  <Button
                    nativeButton={false}
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:bg-primary/10 hover:text-primary"
                    render={
                      <a href={job.url} target="_blank" rel="noreferrer" />
                    }
                    aria-label={t('jobs.table.openLink')}
                  >
                    <ExternalLink />
                  </Button>
                </TableCell>
                {isSavedTab && (
                  <TableCell className="pe-6 text-center">
                    <ApplyButton jobId={job.id} jobUrl={job.url} size="sm" />
                  </TableCell>
                )}
                {isSavedTab && (
                  <TableCell className="pe-6 text-center">
                    <DeleteSavedJobButton jobId={job.id} />
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </ShadcnTable>
      </div>
    </TooltipProvider>
  );
}

export default Table;
