import { Skeleton } from '@/shared/ui/skeleton';

const sections = Array.from({ length: 3 });
const rows = Array.from({ length: 2 });

export function InterviewsSkeleton() {
  return (
    <main className="min-h-full min-w-0 flex-1 bg-background" aria-busy="true">
      <div className="mx-auto flex min-h-full w-full max-w-[1440px] flex-col gap-5 bg-transparent px-4 pt-3 md:px-6 md:py-6 lg:px-8">
        <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="hidden flex-col gap-2 md:flex">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-72" />
          </div>
          <div className="flex items-center gap-1 overflow-hidden">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton className="h-9 w-20 shrink-0 rounded-md" key={index} />
            ))}
          </div>
        </header>

        <div className="flex flex-col gap-5" aria-hidden="true">
          {sections.map((_, sectionIndex) => (
            <section className="min-w-0" key={sectionIndex}>
              <div className="flex items-center justify-between gap-3 border-b border-border/50 pb-3">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-5 w-28" />
                  <Skeleton className="h-5 w-8 rounded-full" />
                </div>
                <Skeleton className="hidden size-9 rounded-md sm:block" />
              </div>
              <div className="flex flex-col gap-3 pt-3">
                {rows.map((_, rowIndex) => (
                  <div key={rowIndex}>
                    <article className="flex flex-col gap-3 rounded-xl border border-border/60 bg-card p-4 md:hidden">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <Skeleton className="size-12 shrink-0 rounded-lg" />
                          <div className="flex min-w-0 flex-col gap-2">
                            <Skeleton className="h-4 w-40 max-w-full" />
                            <Skeleton className="h-4 w-28 max-w-full" />
                            <Skeleton className="h-3 w-16" />
                          </div>
                        </div>
                        <Skeleton className="size-8 shrink-0 rounded-md" />
                      </div>
                      <Skeleton className="h-9 w-full rounded-md" />
                    </article>

                    <div className="hidden items-center justify-between gap-4 rounded-xl border border-border/60 bg-card p-4 md:flex">
                      <div className="flex min-w-0 items-center gap-3">
                        <Skeleton className="size-12 shrink-0 rounded-lg" />
                        <div className="flex min-w-0 flex-col gap-2">
                          <Skeleton className="h-4 w-52 max-w-full" />
                          <Skeleton className="h-4 w-40 max-w-full" />
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Skeleton className="h-8 w-28 rounded-md" />
                        <Skeleton className="h-8 w-9 rounded-md" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
