import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';
import { Skeleton } from '@/shared/ui/skeleton';

const rows = Array.from({ length: 6 });
const columns = Array.from({ length: 6 });

export function JobsSkeleton() {
  return (
    <div className="min-w-0" aria-busy="true">
      <div className="flex flex-col gap-3 md:hidden">
        {rows.map((_, index) => (
          <article
            className="flex flex-col gap-3 rounded-xl border border-border/60 bg-card p-4"
            key={index}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
              <Skeleton className="size-8 shrink-0 rounded-md" />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <div className="flex items-center justify-between">
              <Skeleton className="size-9 rounded-md" />
              <Skeleton className="h-8 w-24 rounded-md" />
            </div>
          </article>
        ))}
      </div>

      <div className="hidden min-w-0 overflow-x-auto rounded-xl border border-border/60 bg-card/40 md:block">
        <Table className="min-w-[760px]">
          <TableHeader>
            <TableRow>
              {columns.map((_, index) => (
                <TableHead key={index}>
                  <Skeleton className="h-3 w-20" />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((_, rowIndex) => (
              <TableRow key={rowIndex}>
                {columns.map((_, columnIndex) => (
                  <TableCell key={columnIndex}>
                    <Skeleton
                      className={`h-4 ${
                        columnIndex === 0
                          ? 'w-3/4'
                          : columnIndex === 1
                            ? 'w-2/3'
                            : columnIndex === 2
                              ? 'w-16 rounded-full'
                              : columnIndex === 3
                                ? 'w-14'
                                : columnIndex === 4
                                  ? 'mx-auto size-8'
                                  : 'mx-auto h-8 w-20'
                      }`}
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
