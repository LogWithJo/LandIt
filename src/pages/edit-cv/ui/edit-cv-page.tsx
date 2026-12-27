import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Plus, X } from 'lucide-react';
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
import { Badge } from '@/shared/ui/badge';
import { Input } from '@/shared/ui/input';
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
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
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
  const [newItem, setNewItem] = useState('');
  const isSkillList = path.some((part) => part.toLowerCase().includes('skill'));
  if (Array.isArray(value))
    return (
      <div className="space-y-3">
        {isSkillList && value.every((item) => typeof item === 'string') ? (
          <>
            <div className="flex flex-wrap gap-2">
              {value.map((item, index) => (
                <span
                  key={`${item}-${index}`}
                  className="inline-flex items-center gap-1 rounded-md border border-border/60 bg-muted px-2.5 py-1 text-sm text-foreground"
                >
                  {item}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    className="size-5 rounded-full text-muted-foreground hover:text-destructive"
                    aria-label={`Remove ${item}`}
                    onClick={() => onChange([...path, String(index)], '')}
                  >
                    <X aria-hidden="true" />
                  </Button>
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Input
                value={newItem}
                onChange={(event) => setNewItem(event.target.value)}
                placeholder="Add skill"
                className="h-9 max-w-xs"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  if (!newItem.trim()) return;
                  onChange([...path, String(value.length)], newItem.trim());
                  setNewItem('');
                }}
              >
                <Plus /> Add item
              </Button>
            </div>
          </>
        ) : null}
        {!isSkillList || !value.every((item) => typeof item === 'string')
          ? value.map((item, index) => (
              <details
                key={index}
                className="group rounded-xl border border-border/60 bg-background p-4"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Badge variant="outline" className="shrink-0">
                      {index + 1}
                    </Badge>
                    <h4 className="min-w-0 truncate text-sm font-medium leading-normal">
                      {isRecord(item)
                        ? textValue(
                            item.title ??
                              item.name ??
                              item.role ??
                              item.company ??
                              item.institution,
                          ) || title(path.at(-1) ?? '')
                        : `${title(path.at(-1) ?? '')} ${index + 1}`}
                    </h4>
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                  />
                </summary>
                <Editor
                  value={item}
                  path={[...path, String(index)]}
                  onChange={onChange}
                />
              </details>
            ))
          : null}
        {!isSkillList && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-lg"
            onClick={() => onChange([...path, String(value.length)], '')}
          >
            <Plus /> Add item
          </Button>
        )}
      </div>
    );
  if (typeof value !== 'object' || value === null)
    return (
      <Textarea
        className="border-input/80 bg-background transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
        value={textValue(value)}
        onChange={(event) => onChange(path, event.target.value)}
        aria-label={title(path.at(-1) ?? '')}
        rows={4}
      />
    );
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {Object.entries(value).map(([key, child]) => (
        <div key={key} className="flex flex-col gap-2">
          <label
            className={`text-xs font-medium leading-normal text-muted-foreground ${key.toLowerCase().includes('linkedin') ? 'md:col-span-2' : ''}`}
          >
            {title(key)}
          </label>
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
  const [initialContent, setInitialContent] = useState<string>('');
  useEffect(() => {
    void getSession().then((session) => setUserId(session?.user.id ?? null));
  }, []);
  const query = useQuery({
    ...cvQueryOptions(userId ?? ''),
    enabled: Boolean(userId),
  });
  useEffect(() => {
    if (query.data) {
      const parsed = parseCvContent(query.data.cv_content);
      setContent(parsed);
      setInitialContent(JSON.stringify(parsed));
    }
  }, [query.data]);
  const dirty = useMemo(
    () => Boolean(content) && JSON.stringify(content) !== initialContent,
    [content, initialContent],
  );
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
  const sections = [
    'personal info',
    'summary',
    'skills',
    'experience',
    'projects',
    'education',
    'languages',
  ];
  return (
    <main className="min-h-full bg-muted/30">
      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/80 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">Edit CV</h1>
            {dirty && (
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="size-2 rounded-full bg-amber-500" />
                Unsaved changes
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              className="rounded-lg"
              onClick={() => void navigate({ to: '/cv' })}
            >
              Cancel
            </Button>
            <Button
              className="h-9 rounded-lg px-4 text-sm font-medium"
              onClick={save}
              disabled={mutation.isPending}
            >
              Save Changes
            </Button>
          </div>
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <nav
          aria-label="CV sections"
          className="flex shrink-0 gap-1 overflow-x-auto pb-1 md:sticky md:top-20 md:w-56 md:flex-col md:self-start"
        >
          {sections.map((section) => (
            <a
              key={section}
              href={`#${section.replaceAll(' ', '-')}`}
              className="shrink-0 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-background hover:text-foreground"
            >
              {title(section)}
            </a>
          ))}
        </nav>
        <div className="w-full max-w-2xl space-y-5">
          {success && <SuccessMsg title="CV saved successfully" />}
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
            >
              {error === 'errors.validation'
                ? 'Please check the CV data.'
                : 'Unable to save the CV.'}
            </p>
          )}
          <div className="flex flex-col gap-5">
            {Object.entries(content).map(([key, value]) => (
              <Card
                key={key}
                id={key.replaceAll('_', '-')}
                className="rounded-xl border-border/60 bg-card p-0 shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
              >
                <CardHeader className="pb-3 pt-6">
                  <CardTitle className="text-base font-semibold leading-normal tracking-tight">
                    {title(key)}
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">
                    Update your {title(key).toLowerCase()} details.
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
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
        </div>
      </div>
    </main>
  );
}
