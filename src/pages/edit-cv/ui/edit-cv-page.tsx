import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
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
import { SuccessMsg } from '@/shared/ui/success-msg';
import { Textarea } from '@/shared/ui/textarea';
import { normalizeError, type ErrorMessageKey } from '@/shared/lib/errors';
import { cvQueryOptions } from '@/features/get-cv/api/get-cv.query';
import {
  parseCvContent,
  type CvContent,
} from '@/features/get-cv/model/get-cv.schema';
import { useEditCv } from '@/features/edit-cv/api/edit-cv.query';
import { editCvSchema } from '@/features/edit-cv/model/edit-cv.schema';

function title(value: string) {
  return value
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}
function textValue(value: unknown) {
  return typeof value === 'object' && value !== null
    ? JSON.stringify(value, null, 2)
    : String(value ?? '');
}

function Editor({
  value,
  path,
  onChange,
}: {
  value: unknown;
  path: string[];
  onChange: (path: string[], value: string) => void;
}) {
  if (Array.isArray(value))
    return (
      <div className="flex flex-col gap-3">
        {value.map((item, index) => (
          <div key={index} className="flex flex-col gap-2">
            <h4 className="text-sm font-medium">{`${title(path.at(-1) ?? '')} ${index + 1}`}</h4>
            <Textarea
              value={textValue(item)}
              onChange={(event) =>
                onChange([...path, String(index)], event.target.value)
              }
              aria-label={`${title(path.at(-1) ?? '')} ${index + 1}`}
              rows={4}
            />
          </div>
        ))}
      </div>
    );
  if (typeof value !== 'object' || value === null)
    return (
      <Textarea
        value={textValue(value)}
        onChange={(event) => onChange(path, event.target.value)}
        aria-label={title(path.at(-1) ?? '')}
        rows={4}
      />
    );
  return (
    <div className="flex flex-col gap-4">
      {Object.entries(value).map(([key, child]) => (
        <div key={key} className="flex flex-col gap-2">
          <h3 className="font-medium">{title(key)}</h3>
          <Editor value={child} path={[...path, key]} onChange={onChange} />
        </div>
      ))}
    </div>
  );
}
function updateAtPath(
  root: CvContent,
  path: string[],
  value: string,
): CvContent {
  const copy = structuredClone(root) as Record<string, unknown>;
  let current: unknown = copy;
  path.slice(0, -1).forEach((part) => {
    current = Array.isArray(current)
      ? current[Number(part)]
      : (current as Record<string, unknown>)[part];
  });
  const key = path.at(-1) as string;
  const previous = Array.isArray(current)
    ? current[Number(key)]
    : (current as Record<string, unknown>)[key];
  let next: unknown = value;
  if (typeof previous === 'object' && previous !== null) {
    try {
      next = JSON.parse(value) as unknown;
    } catch {
      next = value;
    }
  }
  if (Array.isArray(current)) current[Number(key)] = next;
  else (current as Record<string, unknown>)[key] = next;
  return copy;
}

export function EditCvPage() {
  const navigate = useNavigate();
  const mutation = useEditCv();
  const [userId, setUserId] = useState<string | null>(null);
  const [content, setContent] = useState<CvContent | null>(null);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<ErrorMessageKey | null>(null);
  useEffect(() => {
    void getSession().then((session) => setUserId(session?.user.id ?? null));
  }, []);
  const query = useQuery({
    ...cvQueryOptions(userId ?? ''),
    enabled: Boolean(userId),
  });
  useEffect(() => {
    if (query.data) setContent(parseCvContent(query.data.cv_content));
  }, [query.data]);
  if (!userId || query.isPending) return <PendingState />;
  if (query.isError) return <ErrorState />;
  if (!content || !Object.keys(content).length)
    return (
      <main className="mx-auto flex w-full max-w-4xl p-6">
        <Empty>
          <EmptyHeader>
            <EmptyTitle>No CV data found to edit</EmptyTitle>
          </EmptyHeader>
          <EmptyContent>
            <Button
              variant="outline"
              onClick={() => void navigate({ to: '/cv' })}
            >
              Back to CV
            </Button>
          </EmptyContent>
        </Empty>
      </main>
    );
  const save = () => {
    const parsed = editCvSchema.safeParse({ cv_content: content });
    if (!parsed.success) {
      setError('errors.validation');
      return;
    }
    mutation.mutate(
      { userId, input: parsed.data },
      {
        onSuccess: () => {
          setSuccess(true);
          window.setTimeout(() => void navigate({ to: '/cv' }), 900);
        },
        onError: (value) => setError(normalizeError(value).messageKey),
      },
    );
  };
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">Edit CV</h1>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => void navigate({ to: '/cv' })}
          >
            Cancel
          </Button>
          <Button onClick={save} disabled={mutation.isPending}>
            Save Changes
          </Button>
        </div>
      </header>
      {success && <SuccessMsg title="CV saved successfully" />}
      {error && (
        <p role="alert" className="text-destructive">
          {error === 'errors.validation'
            ? 'Please check the CV data.'
            : 'Unable to save the CV.'}
        </p>
      )}
      <div className="flex flex-col gap-5">
        {Object.entries(content).map(([key, value]) => (
          <Card key={key}>
            <CardHeader>
              <CardTitle>{title(key)}</CardTitle>
            </CardHeader>
            <CardContent>
              <Editor
                value={value}
                path={[key]}
                onChange={(path, next) =>
                  setContent((current) =>
                    current ? updateAtPath(current, path, next) : current,
                  )
                }
              />
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}
