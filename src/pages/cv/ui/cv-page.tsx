import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ExternalLink, MapPin } from 'lucide-react';
import { getSession } from '@/shared/api/auth';
import { cvQueryOptions } from '@/features/get-cv/api/get-cv.query';
import {
  parseCvContent,
  type CvContent,
} from '@/features/get-cv/model/get-cv.schema';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/ui/avatar';
import {
  Empty,
  EmptyContent,
  EmptyHeader,
  EmptyTitle,
} from '@/shared/ui/empty';
import { ErrorState } from '@/shared/ui/route-states';
import { CvPageSkeleton } from './cv-page-skeleton';

const pretty = (v: string) =>
  v.replaceAll('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const keyOf = (v: unknown) =>
  String(v ?? '')
    .toLowerCase()
    .replaceAll('_', ' ');
const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown) =>
  v == null ? '' : typeof v === 'string' ? v : JSON.stringify(v);
const values = (v: unknown): unknown[] =>
  Array.isArray(v) ? v : v == null ? [] : [v];
const cleanValue = (v: unknown) =>
  typeof v === 'string' && v.trim().startsWith('{') ? '' : text(v);
const parseStructured = (v: unknown): unknown => {
  if (
    typeof v !== 'string' ||
    (!v.trim().startsWith('{') && !v.trim().startsWith('['))
  )
    return v;
  try {
    return JSON.parse(v) as unknown;
  } catch {
    return v;
  }
};
const itemHeading = (item: Record<string, unknown>, i: number) =>
  cleanValue(item.title ?? item.name ?? item.role ?? item.position) ||
  (i === -1 ? '' : '');
const itemMeta = (item: Record<string, unknown>) =>
  [item.company ?? item.organization ?? item.institution, item.location]
    .filter(Boolean)
    .map(cleanValue)
    .filter(Boolean)
    .join(' / ');
const itemDate = (item: Record<string, unknown>) =>
  cleanValue(item.duration ?? item.dates ?? item.year ?? item.period);
const externalUrl = (value: unknown) => {
  const url = cleanValue(value).trim();
  return url && /^(https?:\/\/|mailto:)/i.test(url)
    ? url
    : url
      ? `https://${url}`
      : '';
};
const isLanguageRecord = (value: unknown): value is Record<string, unknown> =>
  isRecord(value) &&
  ('language' in value || 'proficiency' in value || 'level' in value);
const parseSkillValues = (raw: unknown) => {
  const skills: string[] = [];
  const languages: Record<string, unknown>[] = [];
  const visit = (value: unknown) => {
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
        try {
          visit(JSON.parse(trimmed) as unknown);
          return;
        } catch {
          return;
        }
      }
      if (trimmed) skills.push(trimmed);
      return;
    }
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (isRecord(value)) {
      if (isLanguageRecord(value)) languages.push(value);
      else Object.values(value).forEach(visit);
    }
  };
  visit(raw);
  return { skills: [...new Set(skills)], languages };
};

function FieldList({ value }: { value: unknown }) {
  return Array.isArray(value) ? (
    <ul className="space-y-1.5 text-sm leading-relaxed text-muted-foreground">
      {value.map((item, i) => (
        <li key={i} className="flex gap-2">
          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary/60" />
          {isRecord(item) ? <ObjectFields value={item} /> : text(item)}
        </li>
      ))}
    </ul>
  ) : (
    <p className="max-w-[65ch] whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
      {text(value)}
    </p>
  );
}
function ObjectFields({ value }: { value: Record<string, unknown> }) {
  return (
    <span>
      {Object.entries(value).map(([k, v]) => (
        <span key={k} className="me-2">
          <span className="font-medium text-foreground">{pretty(k)}:</span>{' '}
          {text(v)}
        </span>
      ))}
    </span>
  );
}
function SectionCard({
  title,
  children,
  className = '',
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card
      className={`rounded-xl border border-border/60 bg-card p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] md:p-0 ${className}`}
    >
      <CardHeader className="p-0 pb-3 md:px-6 md:pt-6">
        <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0 md:p-6">{children}</CardContent>
    </Card>
  );
}
function Collection({
  title,
  value,
  projects = false,
}: {
  title: string;
  value: unknown;
  projects?: boolean;
}) {
  const items = values(value);
  return (
    <SectionCard title={title} className={projects ? 'xl:col-span-2' : ''}>
      <div
        className={
          projects ? 'flex flex-col gap-5' : 'divide-y divide-border/50'
        }
      >
        {items.map((item, i) => (
          <div key={i} className="min-w-0 py-4 first:pt-0 last:pb-0">
            {isRecord(item) ? (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-foreground">
                      {itemHeading(item, -1)}
                    </h3>
                    {itemMeta(item) && (
                      <p className="text-sm text-muted-foreground">
                        {itemMeta(item)}
                      </p>
                    )}
                  </div>
                  {itemDate(item) && (
                    <span className="whitespace-nowrap text-xs tabular-nums text-muted-foreground">
                      {itemDate(item)}
                    </span>
                  )}
                </div>
                <div className="mt-3 space-y-2">
                  {Object.entries(item)
                    .filter(
                      ([k]) =>
                        ![
                          'title',
                          'name',
                          'role',
                          'position',
                          'company',
                          'institution',
                          'organization',
                          'location',
                          'duration',
                          'dates',
                          'year',
                          'period',
                          'technologies',
                          'tech_stack',
                          'stack',
                          'url',
                          'link',
                          'website',
                        ].includes(k),
                    )
                    .map(([k, v]) => (
                      <FieldList key={k} value={v} />
                    ))}
                </div>
                {(item.technologies ?? item.tech_stack ?? item.stack) && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {values(
                      item.technologies ?? item.tech_stack ?? item.stack,
                    ).map((v, j) => (
                      <Badge
                        key={j}
                        variant="secondary"
                        className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-foreground"
                      >
                        {cleanValue(v)}
                      </Badge>
                    ))}
                  </div>
                )}
                {projects &&
                  Boolean(
                    externalUrl(item.url ?? item.link ?? item.website),
                  ) && (
                    <a
                      className="mt-3 inline-flex items-center gap-1 break-all text-sm text-primary hover:underline"
                      href={externalUrl(item.url ?? item.link ?? item.website)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {cleanValue(item.url ?? item.link ?? item.website)}{' '}
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                    </a>
                  )}
              </>
            ) : (
              <FieldList value={item} />
            )}
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

function CvContentDisplay({
  content,
  avatarUrl,
}: {
  content: CvContent;
  avatarUrl?: string;
}) {
  const entries = Object.entries(content);
  const find = (names: string[]) =>
    entries.find(([key]) =>
      names.some((name) => keyOf(key).includes(name)),
    )?.[1];
  const profile = find(['profile', 'personal']);
  const email = isRecord(profile) ? text(profile.email) : '';
  const summary =
    find(['summary', 'bio']) ??
    (isRecord(profile) ? profile.summary : undefined);
  const skills = find(['skill']);
  const parsedSkills = parseStructured(skills);
  const languages = find(['language']);
  const education = find(['education']);
  const experience = find(['experience', 'work']);
  const projects = find(['project']);
  const displayName =
    (isRecord(profile) ? text(profile.name ?? profile.full_name) : '') ||
    text(find(['name', 'full name'])) ||
    'CV';
  const languageSources = values(languages).concat(
    values(parsedSkills).flatMap((value) =>
      isLanguageRecord(value) ||
      (typeof value === 'string' &&
        value.trim().startsWith('{') &&
        value.includes('"language"'))
        ? [value]
        : [],
    ),
  );
  const languageItems = languageSources
    .map(parseStructured)
    .filter(
      (value): value is Record<string, unknown> =>
        isRecord(value) && Boolean(cleanValue(value.language ?? value.name)),
    );
  const normalizedSkills = parseSkillValues(parsedSkills);
  const skillItems = normalizedSkills.skills;
  const normalizedLanguages = [...languageItems, ...normalizedSkills.languages];
  const fallback = entries.filter(
    ([key]) =>
      ![
        'profile',
        'personal',
        'summary',
        'bio',
        'skill',
        'language',
        'education',
        'experience',
        'work',
        'project',
      ].some((name) => keyOf(key).includes(name)),
  );
  return (
    <div className="space-y-6">
      <Card
        id="overview"
        className="rounded-xl border border-border/60 bg-card p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] md:p-0"
      >
        <CardContent className="p-0 md:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <Avatar size="lg" className="size-16 shrink-0">
                <AvatarImage src={avatarUrl} alt="" />
                <AvatarFallback>
                  {displayName
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((value) => value[0])
                    .join('')
                    .toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <h2 className="text-2xl font-bold tracking-tight text-foreground">
                  {displayName}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {text(
                    isRecord(profile)
                      ? (profile.headline ?? profile.title ?? profile.role)
                      : '',
                  )}
                </p>
                {isRecord(profile) && Boolean(profile.location) && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {text(profile.location)}
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 md:justify-end">
              <Button
                size="sm"
                variant="outline"
                className="rounded-lg"
                disabled={!email}
                onClick={() => {
                  void navigator.clipboard.writeText(email);
                  toast.success('Email copied');
                }}
              >
                Copy email
              </Button>
              {isRecord(profile) && Boolean(profile.github) && (
                <Button
                  nativeButton={false}
                  size="sm"
                  variant="outline"
                  className="rounded-lg"
                  render={
                    <a
                      href={externalUrl(profile.github)}
                      target="_blank"
                      rel="noreferrer"
                    />
                  }
                >
                  <ExternalLink aria-hidden="true" />
                  GitHub
                </Button>
              )}
              {isRecord(profile) && Boolean(profile.linkedin) && (
                <Button
                  nativeButton={false}
                  size="sm"
                  variant="outline"
                  className="rounded-lg"
                  render={
                    <a
                      href={externalUrl(profile.linkedin)}
                      target="_blank"
                      rel="noreferrer"
                    />
                  }
                >
                  <ExternalLink aria-hidden="true" />
                  LinkedIn
                </Button>
              )}
            </div>
          </div>
          {Boolean(summary) && (
            <p className="mt-4 w-full max-w-4xl border-t border-border/50 pt-4 text-sm leading-relaxed text-muted-foreground">
              {text(summary)}
            </p>
          )}
        </CardContent>
      </Card>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="space-y-4 md:space-y-6 lg:col-span-4 lg:sticky lg:top-20 lg:self-start">
          {skillItems.length > 0 && (
            <SectionCard title="Technical skills">
              <div className="flex flex-wrap gap-1.5">
                {skillItems.map((value, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="rounded-md px-2.5 py-0.5 text-xs font-medium"
                  >
                    {cleanValue(value)}
                  </Badge>
                ))}
              </div>
            </SectionCard>
          )}
          {normalizedLanguages.length > 0 && (
            <SectionCard title="Languages">
              <div className="space-y-2">
                {normalizedLanguages.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-muted/30 px-3 py-2"
                  >
                    <span className="font-medium text-foreground">
                      {cleanValue(item.language ?? item.name)}
                    </span>
                    <Badge
                      variant="secondary"
                      className="font-normal text-muted-foreground"
                    >
                      {cleanValue(item.proficiency ?? item.level)}
                    </Badge>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}
          {Boolean(education) && (
            <Collection title="Education" value={education} />
          )}
        </aside>
        <section className="space-y-4 md:space-y-6 lg:col-span-8">
          {Boolean(experience) && (
            <Collection title="Experience" value={experience} />
          )}
          {Boolean(projects) && (
            <Collection title="Projects" value={projects} projects />
          )}
          {fallback.map(([key, value]) => (
            <SectionCard key={key} title={pretty(key)}>
              <FieldList value={value} />
            </SectionCard>
          ))}
        </section>
      </div>
    </div>
  );
}

export function CvPage() {
  const { t, i18n } = useTranslation();
  const [userId, setUserId] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>();
  useEffect(() => {
    void getSession().then((s) => {
      setUserId(s?.user.id ?? null);
      setAvatarUrl(s?.user.user_metadata?.avatar_url);
    });
  }, []);
  const query = useQuery({
    ...cvQueryOptions(userId ?? ''),
    enabled: Boolean(userId),
  });
  const content = useMemo(
    () => parseCvContent(query.data?.cv_content ?? null),
    [query.data?.cv_content],
  );
  if (!userId || query.isPending) return <CvPageSkeleton />;
  if (query.isError) return <ErrorState />;
  return (
    <main className="min-w-0 flex-1 bg-background">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-4 md:px-6 md:py-6 lg:px-8">
        <header className="sticky top-0 z-10 -mx-4 mb-6 hidden items-center justify-between gap-4 border-b border-border/60 bg-background/80 px-4 py-3 backdrop-blur-md md:flex md:-mx-6 md:px-6 lg:-mx-8 lg:px-8">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {t('nav.cv')}
            </h1>
            {query.data?.updated_at && (
              <p className="text-xs tabular-nums text-muted-foreground">
                {t('cvPage.updatedAt', {
                  date: new Intl.DateTimeFormat(i18n.language, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  }).format(new Date(query.data.updated_at)),
                })}
              </p>
            )}
          </div>
          <Button
            nativeButton={false}
            className="h-9 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm"
            render={<Link to="/edit-cv" />}
          >
            {t('cvPage.edit')}
          </Button>
        </header>
        {content && Object.keys(content).length ? (
          <CvContentDisplay content={content} avatarUrl={avatarUrl} />
        ) : (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>No CV data found</EmptyTitle>
            </EmptyHeader>
            <EmptyContent>
              <Button
                nativeButton={false}
                variant="outline"
                render={<Link to="/edit-cv" />}
              >
                {t('cvPage.edit')}
              </Button>
            </EmptyContent>
          </Empty>
        )}
      </div>
    </main>
  );
}
