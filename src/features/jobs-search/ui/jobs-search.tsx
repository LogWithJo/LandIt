import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useLocation, useNavigate, useSearch } from '@tanstack/react-router';
import { Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useDebounce } from '@/shared/lib/use-debounce';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';

// Shared by the desktop and mobile versions
function useJobsSearch() {
  const { q } = useSearch({ from: '/_authenticated/_app/jobs/' });
  const navigate = useNavigate({ from: '/jobs/' });
  const lastRouteQuery = useRef(q);
  const [inputState, setInputState] = useState(() => ({
    query: q,
    value: q ?? '',
  }));
  const value = inputState.query === q ? inputState.value : (q ?? '');
  const debouncedValue = useDebounce(value, 400);

  const setValue = (nextValue: string) =>
    setInputState({ query: q, value: nextValue });

  const clearSearch = () => {
    setValue('');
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

  return { q, value, setValue, clearSearch };
}

export function JobsSearch() {
  const { q, value, setValue, clearSearch } = useJobsSearch();
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);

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
        onChange={(event) => setValue(event.currentTarget.value)}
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

export function JobsMobileSearch() {
  const pathname = useLocation({ select: (location) => location.pathname });
  // The layout renders this on every /jobs/* page, but `q` exists on the list only
  if (pathname !== '/jobs' && pathname !== '/jobs/') return null;

  return <MobileSearchField />;
}

function MobileSearchField() {
  const { q, value, setValue, clearSearch } = useJobsSearch();
  const { t } = useTranslation();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // Start expanded if the URL already has a query
  const [open, setOpen] = useState(() => Boolean(q));

  // Animates between the icon's position and the full header width
  const animate = (direction: 'normal' | 'reverse') => {
    const overlay = overlayRef.current!;
    const field = fieldRef.current!;
    const bounds = overlay.getBoundingClientRect();
    const icon = triggerRef.current!.getBoundingClientRect();
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const options: KeyframeAnimationOptions = {
      duration: reduced ? 0 : 300,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      direction,
      fill: 'forwards',
    };

    return [
      overlay.animate([{ opacity: 0 }, { opacity: 1 }], options),
      field.animate(
        [
          {
            left: `${icon.left - bounds.left}px`,
            right: `${bounds.right - icon.right}px`,
          },
          { left: '1rem', right: '1rem' },
        ],
        options,
      ),
    ];
  };

  const openSearch = () => {
    // Render first, then focus within the same tap so the keyboard opens
    flushSync(() => setOpen(true));
    animate('normal');
    inputRef.current?.focus({ preventScroll: true });
  };

  const closeSearch = () => {
    clearSearch();
    const animations = animate('reverse');
    void Promise.all(animations.map((animation) => animation.finished)).then(
      () => {
        flushSync(() => setOpen(false));
        animations.forEach((animation) => animation.cancel());
        triggerRef.current?.focus();
      },
    );
  };

  return (
    <>
      <Button
        aria-expanded={open}
        aria-label={t('jobs.search.label')}
        onClick={openSearch}
        ref={triggerRef}
        size="icon"
        type="button"
        variant="ghost"
      >
        <Search aria-hidden="true" />
      </Button>

      {/* Covers the h-14 layout header (SidebarInset is the positioned parent) */}
      <div
        className={cn(
          'absolute inset-x-0 top-0 z-20 h-[calc(3.5rem-1px)] bg-background md:hidden',
          !open && 'invisible',
        )}
        ref={overlayRef}
      >
        <div
          className="absolute inset-x-4 top-1/2 flex h-10 -translate-y-1/2 items-center overflow-hidden rounded-4xl border border-transparent bg-input/50 focus-within:border-ring"
          ref={fieldRef}
        >
          <Search
            aria-hidden="true"
            className="ms-3 size-4 shrink-0 text-muted-foreground"
          />
          <Input
            aria-label={t('jobs.search.label')}
            autoComplete="off"
            className="h-full min-w-0 flex-1 border-0 bg-transparent px-2 focus-visible:border-transparent focus-visible:ring-0"
            enterKeyHint="search"
            onChange={(event) => setValue(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.preventDefault();
                closeSearch();
              }
            }}
            placeholder={t('jobs.search.placeholder')}
            ref={inputRef}
            value={value}
          />
          <Button
            aria-label={t('jobs.search.clear')}
            className="me-1 shrink-0"
            onClick={closeSearch}
            size="icon-sm"
            type="button"
            variant="ghost"
          >
            <X aria-hidden="true" />
          </Button>
        </div>
      </div>
    </>
  );
}
