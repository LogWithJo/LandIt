import { Card, CardContent, CardHeader } from '@/shared/ui/card';
import { Skeleton } from '@/shared/ui/skeleton';

const surface =
  'rounded-xl border border-border/60 bg-card text-card-foreground shadow-sm';

export function DashboardSkeleton() {
  return (
    <main className="min-w-0 flex-1 bg-background" aria-busy="true">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 px-4 py-4 sm:gap-6 sm:px-6 sm:py-6 lg:px-8">
        <header className="flex flex-wrap items-center justify-between gap-3 sm:items-end sm:gap-4">
          <div className="flex flex-col gap-2">
            <Skeleton className="hidden h-3 w-24 sm:block" />
            <Skeleton className="h-8 w-48 sm:h-9 sm:w-64" />
            <Skeleton className="hidden h-4 w-72 sm:block" />
          </div>
          <Skeleton className="hidden h-10 w-28 sm:block" />
        </header>

        <section
          className="grid grid-cols-2 gap-3 lg:grid-cols-4"
          aria-hidden="true"
        >
          {Array.from({ length: 4 }, (_, index) => (
            <Card className={surface} key={index}>
              <CardContent className="flex items-start justify-between gap-3 p-3.5 sm:p-5">
                <div className="flex min-w-0 flex-col gap-2">
                  <Skeleton className="h-4 w-20 sm:w-28" />
                  <Skeleton className="h-8 w-12 sm:h-9" />
                  <Skeleton className="h-3 w-16" />
                </div>
                <Skeleton className="size-8 shrink-0 rounded-lg sm:size-10" />
              </CardContent>
            </Card>
          ))}
        </section>

        <section
          className="grid grid-cols-1 gap-4 lg:grid-cols-12"
          aria-hidden="true"
        >
          <Card className={`${surface} min-w-0 lg:col-span-8`}>
            <CardHeader className="flex flex-row items-start justify-between gap-3">
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-48" />
              </div>
              <Skeleton className="h-6 w-24 shrink-0 rounded-full" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-45 w-full rounded-lg sm:h-65" />
              <div className="mt-3 flex justify-between">
                <Skeleton className="h-3 w-12" />
                <Skeleton className="h-3 w-12" />
              </div>
            </CardContent>
          </Card>

          <Card className={`${surface} lg:col-span-4`}>
            <CardHeader>
              <Skeleton className="h-4 w-28" />
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div className="flex items-center gap-4 sm:gap-5">
                <Skeleton className="size-20 shrink-0 rounded-full sm:size-24" />
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-28" />
                </div>
              </div>
              <div className="flex flex-col gap-4">
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-4 w-8" />
                </div>
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-4 w-8" />
                </div>
              </div>
            </CardContent>
          </Card>

          {Array.from({ length: 2 }, (_, index) => (
            <Card className={`${surface} lg:col-span-6`} key={index}>
              <CardHeader className="flex flex-row items-center justify-between">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="size-5 rounded" />
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {Array.from({ length: 3 }, (_, rowIndex) => (
                  <div
                    className="flex items-center gap-3 rounded-lg border border-border/50 bg-muted/40 p-3"
                    key={rowIndex}
                  >
                    {index === 0 && (
                      <Skeleton className="size-12 shrink-0 rounded-lg" />
                    )}
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                    <Skeleton className="h-6 w-16 shrink-0 rounded-full" />
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </section>
      </div>
    </main>
  );
}
