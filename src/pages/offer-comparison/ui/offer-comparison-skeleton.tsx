import { Card, CardContent, CardHeader } from '@/shared/ui/card';
import { Skeleton } from '@/shared/ui/skeleton';

const offerRows = Array.from({ length: 5 });

export function OfferComparisonSkeleton() {
  return (
    <main className="min-w-0 flex-1 bg-background" aria-busy="true">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-4 pt-3 md:px-6 md:py-6 lg:px-8">
        <header className="hidden flex-col gap-2 md:flex" aria-hidden="true">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </header>

        <div className="flex flex-col gap-8" aria-hidden="true">
          <section className="flex flex-col gap-4">
            <Skeleton className="h-6 w-36" />
            <div className="grid grid-cols-2 items-end gap-3 md:grid-cols-3 md:gap-5">
              {[1, 2, 3].map((rank) => (
                <OfferPodiumSkeleton key={rank} rank={rank} />
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex w-full items-center justify-between gap-2 md:w-auto">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-8 w-24 rounded-md md:hidden" />
              </div>
              <div className="hidden items-center gap-2 md:flex">
                <div className="flex items-center gap-1 rounded-lg border border-border/60 bg-card p-1">
                  {[1, 2, 3, 4].map((index) => (
                    <Skeleton className="h-8 w-16 rounded-md" key={index} />
                  ))}
                </div>
                <Skeleton className="h-8 w-24 rounded-md" />
              </div>
              <div className="flex items-center gap-1.5 md:hidden">
                {[1, 2, 3, 4].map((index) => (
                  <Skeleton className="h-8 flex-1 rounded-md" key={index} />
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {offerRows.map((_, index) => (
                <OfferRowSkeleton key={index} />
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function OfferPodiumSkeleton({ rank }: { rank: number }) {
  const rankClass =
    rank === 1
      ? 'order-1 col-span-2 min-h-0 rounded-xl border-primary/50 bg-card p-4 md:order-2 md:col-span-1 md:min-h-[260px] md:p-0 md:py-8'
      : rank === 2
        ? 'order-2 col-span-2 min-h-0 rounded-xl border-border/60 bg-card/70 p-3 md:order-1 md:col-span-1 md:min-h-[220px] md:p-0 md:py-6'
        : 'order-3 col-span-2 min-h-0 rounded-xl border-border/40 bg-card/40 p-3 md:col-span-1 md:min-h-[190px] md:p-0 md:py-5';

  return (
    <Card className={rankClass}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 p-0 pb-3 md:p-6 md:pb-4">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </CardHeader>
      <CardContent className="flex flex-col gap-3 p-0 md:p-6">
        <Skeleton className="h-4 w-40 max-w-full" />
        <div className="flex flex-col gap-3 border-t border-border/50 pt-3">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              className="flex items-center justify-between gap-4"
              key={index}
            >
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-3 w-20" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function OfferRowSkeleton() {
  return (
    <article className="flex flex-col gap-3 rounded-xl border border-border/60 bg-card px-3.5 py-4 md:flex-row md:items-center md:justify-between md:gap-4 md:p-4">
      <div className="flex items-start justify-between gap-3 md:items-center">
        <Skeleton className="size-7 shrink-0 rounded-full" />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Skeleton className="h-5 w-48 max-w-full" />
          <Skeleton className="hidden h-4 w-32 max-w-full md:block" />
          <Skeleton className="hidden h-3 w-40 max-w-full md:block" />
        </div>
        <Skeleton className="h-5 w-20 shrink-0 rounded-full md:hidden" />
      </div>

      <div className="hidden shrink-0 flex-col items-end gap-2 md:flex">
        <Skeleton className="h-5 w-24 rounded-full" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-3 w-20" />
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border/50 pt-3 md:hidden">
        <Skeleton className="h-4 w-28 max-w-[60%]" />
        <Skeleton className="h-5 w-20 rounded-full" />
      </div>
      <div className="flex items-center justify-between gap-3 md:hidden">
        <Skeleton className="h-3 w-36 max-w-[60%]" />
        <Skeleton className="h-3 w-20" />
      </div>
    </article>
  );
}
