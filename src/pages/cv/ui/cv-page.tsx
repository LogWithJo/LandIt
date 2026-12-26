import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { getSession } from '@/shared/api/auth';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import {
  Empty,
  EmptyContent,
  EmptyHeader,
  EmptyTitle,
} from '@/shared/ui/empty';
import { ErrorState, PendingState } from '@/shared/ui/route-states';
import { cvQueryOptions } from '@/features/get-cv/api/get-cv.query';
import {
  parseCvContent,
  type CvContent,
} from '@/features/get-cv/model/get-cv.schema';

function title(value: string) {
  return value
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function DisplayValue({
  value,
  depth = 0,
}: {
  value: unknown;
  depth?: number;
}) {
  if (Array.isArray(value)) {
    return value.length ? (
      <div className="flex flex-col gap-3">
        {value.map((item, index) => (
          <div key={index} className="flex flex-col gap-2">
            {typeof item === 'object' && item !== null ? (
              <DisplayValue value={item} depth={depth + 1} />
            ) : (
              <p className="text-muted-foreground">{String(item)}</p>
            )}
          </div>
        ))}
      </div>
    ) : (
      <p className="text-muted-foreground">—</p>
    );
  }
  if (typeof value === 'object' && value !== null) {
    return (
      <div className="flex flex-col gap-4">
        {Object.entries(value).map(([key, child]) => (
          <div key={key} className="flex flex-col gap-1">
            <h3
              className={
                depth === 0
                  ? 'text-lg font-semibold'
                  : depth === 1
                    ? 'font-medium'
                    : 'text-sm font-medium'
              }
            >
              {title(key)}
            </h3>
            <DisplayValue value={child} depth={depth + 1} />
          </div>
        ))}
      </div>
    );
  }
  return (
    <p className="whitespace-pre-wrap text-muted-foreground">
      {value == null ? '—' : String(value)}
    </p>
  );
}

function CvContentDisplay({ content }: { content: CvContent }) {
  return (
    <div className="flex flex-col gap-5">
      {Object.entries(content).map(([key, value]) => (
        <Card key={key}>
          <CardHeader>
            <CardTitle>{title(key)}</CardTitle>
          </CardHeader>
          <CardContent>
            <DisplayValue value={value} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function CvPage() {
  const [userId, setUserId] = useState<string | null>(null);
  useEffect(() => {
    void getSession().then((session) => setUserId(session?.user.id ?? null));
  }, []);
  const query = useQuery({
    ...cvQueryOptions(userId ?? ''),
    enabled: Boolean(userId),
  });
  if (!userId || query.isPending) return <PendingState />;
  if (query.isError) return <ErrorState />;
  const content = parseCvContent(query.data?.cv_content ?? null);
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">CV</h1>
          {query.data?.updated_at && (
            <p className="text-sm text-muted-foreground">
              Updated {new Date(query.data.updated_at).toLocaleString()}
            </p>
          )}
        </div>
        <Button render={<Link to="/edit-cv" />}>Edit CV</Button>
      </header>
      {content && Object.keys(content).length ? (
        <CvContentDisplay content={content} />
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>No CV data found</EmptyTitle>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" render={<Link to="/edit-cv" />}>
              Edit CV
            </Button>
          </EmptyContent>
        </Empty>
      )}
    </main>
  );
}
