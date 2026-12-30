import { Card, CardContent, CardHeader } from '@/shared/ui/card';
import { Skeleton } from '@/shared/ui/skeleton';

const skillPlaceholders = Array.from({ length: 6 });
const languagePlaceholders = Array.from({ length: 2 });
const entryPlaceholders = Array.from({ length: 2 });

export function CvPageSkeleton() {
  return (
    <main className="min-w-0 flex-1 bg-background" aria-busy="true">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-4 md:px-6 md:py-6 lg:px-8">
        <header
          className="sticky top-0 z-10 -mx-4 mb-6 hidden items-center justify-between gap-4 border-b border-border/60 bg-background/80 px-4 py-3 backdrop-blur-md md:flex md:-mx-6 md:px-6 lg:-mx-8 lg:px-8"
          aria-hidden="true"
        >
          <div className="flex flex-col gap-2">
            <Skeleton className="h-7 w-36" />
            <Skeleton className="h-3 w-28" />
          </div>
          <Skeleton className="h-9 w-24 rounded-lg" />
        </header>

        <div className="flex flex-col gap-6" aria-hidden="true">
          <Card className="rounded-xl border border-border/60 bg-card p-4 shadow-sm md:p-0">
            <CardContent className="p-0 md:p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="flex min-w-0 items-start gap-4">
                  <Skeleton className="size-16 shrink-0 rounded-full" />
                  <div className="flex min-w-0 flex-col gap-2 pt-1">
                    <Skeleton className="h-7 w-48 max-w-full" />
                    <Skeleton className="h-4 w-64 max-w-full" />
                    <Skeleton className="h-3 w-32 max-w-full" />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 md:justify-end">
                  <Skeleton className="h-9 w-24 rounded-lg" />
                  <Skeleton className="h-9 w-20 rounded-lg" />
                  <Skeleton className="h-9 w-20 rounded-lg" />
                </div>
              </div>
              <Skeleton className="mt-4 h-16 w-full max-w-4xl" />
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <aside className="flex flex-col gap-4 md:gap-6 lg:col-span-4">
              <Card className="rounded-xl border border-border/60 bg-card shadow-sm">
                <CardHeader className="gap-3 p-4 md:px-6 md:pt-6">
                  <Skeleton className="h-4 w-28" />
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2 p-4 pt-0 md:px-6 md:pb-6">
                  {skillPlaceholders.map((_, index) => (
                    <Skeleton className="h-6 w-16 rounded-md" key={index} />
                  ))}
                </CardContent>
              </Card>

              <Card className="rounded-xl border border-border/60 bg-card shadow-sm">
                <CardHeader className="gap-3 p-4 md:px-6 md:pt-6">
                  <Skeleton className="h-4 w-20" />
                </CardHeader>
                <CardContent className="flex flex-col gap-2 p-4 pt-0 md:px-6 md:pb-6">
                  {languagePlaceholders.map((_, index) => (
                    <div
                      className="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-muted/30 px-3 py-2"
                      key={index}
                    >
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </div>
                  ))}
                </CardContent>
              </Card>

              <CvSectionSkeleton />
            </aside>

            <section className="flex flex-col gap-4 md:gap-6 lg:col-span-8">
              <CvSectionSkeleton />
              <CvSectionSkeleton />
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}

function CvSectionSkeleton() {
  return (
    <Card className="rounded-xl border border-border/60 bg-card shadow-sm">
      <CardHeader className="gap-3 p-4 md:px-6 md:pt-6">
        <Skeleton className="h-4 w-24" />
      </CardHeader>
      <CardContent className="flex flex-col gap-5 p-4 pt-0 md:px-6 md:pb-6">
        {entryPlaceholders.map((_, index) => (
          <div className="flex flex-col gap-3" key={index}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-2">
                <Skeleton className="h-5 w-48 max-w-full" />
                <Skeleton className="h-4 w-36 max-w-full" />
              </div>
              <Skeleton className="h-3 w-24 shrink-0" />
            </div>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-5/6" />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
