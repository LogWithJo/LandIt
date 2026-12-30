import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useDebounce } from '@/shared/lib/use-debounce';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';

export function JobsSearch() {
  const { q } = useSearch({ from: '/_authenticated/_app/jobs/' });
  const navigate = useNavigate({ from: '/jobs/' });
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const lastRouteQuery = useRef(q);
  const [inputState, setInputState] = useState(() => ({
    query: q,
    value: q ?? '',
  }));
  const value = inputState.query === q ? inputState.value : (q ?? '');
  const debouncedValue = useDebounce(value, 400);

  const clearSearch = () => {
    setInputState({ query: q, value: '' });
    void navigate({
      replace: true,
      search: (current) => ({
        ...current,
        q: undefined,
        offset: 0,
      }),
    });
  };

  useEffect(() => {
    if (q !== lastRouteQuery.current) {
      lastRouteQuery.current = q;
      return;
    }

    const nextQuery = debouncedValue.trim() || undefined;
    if (nextQuery === q) return;

    void navigate({
      replace: true,
      search: (current) => ({
        ...current,
        q: nextQuery,
        offset: 0,
      }),
    });
  }, [debouncedValue, navigate, q]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleShortcut);
    return () => document.removeEventListener('keydown', handleShortcut);
  }, []);

  return (
    <div className="group/search relative h-9 w-56 shrink-0 rounded-4xl border border-transparent bg-input/50 transition-colors focus-within:border-ring focus-within:ring-1 focus-within:ring-ring lg:w-72">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within/search:text-foreground"
      />
      <Input
        aria-label={t('jobs.search.label')}
        aria-keyshortcuts="Meta+K Control+K"
        autoComplete="off"
        className={cn(
          'h-full rounded-4xl border-0 bg-transparent ps-9 focus-visible:border-transparent focus-visible:ring-0',
          value.length > 0 ? 'pe-9' : 'pe-14',
        )}
        onChange={(event) =>
          setInputState({ query: q, value: event.currentTarget.value })
        }
        onKeyDown={(event) => {
          if (event.key === 'Escape' && (value.length > 0 || q)) {
            event.preventDefault();
            clearSearch();
          }
        }}
        placeholder={t('jobs.search.placeholder')}
        ref={inputRef}
        value={value}
      />
      {value.length === 0 ? (
        <kbd className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 rounded-4xl border border-border bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
          {t('jobs.search.shortcut')}
        </kbd>
      ) : (
        <Button
          aria-label={t('jobs.search.clear')}
          className="absolute end-1 top-1/2 -translate-y-1/2"
          onClick={clearSearch}
          size="icon-sm"
          type="button"
          variant="ghost"
        >
          <X aria-hidden="true" data-icon="inline-start" />
        </Button>
      )}
    </div>
  );
}
