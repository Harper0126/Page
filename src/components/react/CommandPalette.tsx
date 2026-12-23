import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Compass,
  FlaskConical,
  Folder,
  Languages,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { getUI, type Lang } from '@/i18n/ui';
import type { CommandItem } from '@/lib/content';

interface Props {
  lang: Lang;
  items: CommandItem[];
  switchLangHref: string;
}

type RenderEntry =
  | {
      kind: 'link';
      id: string;
      group: CommandItem['group'];
      title: string;
      subtitle?: string;
      href: string;
      keywords?: string;
    }
  | {
      kind: 'action';
      id: string;
      group: 'actions';
      title: string;
      action: () => void;
    };

export default function CommandPalette({ lang, items, switchLangHref }: Props) {
  const t = getUI(lang);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDark, setIsDark] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const syncDark = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    syncDark();

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        syncDark();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    const onCustomOpen = () => {
      syncDark();
      setOpen(true);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('open-command-palette', onCustomOpen);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('open-command-palette', onCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const entries: RenderEntry[] = useMemo(() => {
    const actions: RenderEntry[] = [
      {
        kind: 'action',
        id: 'action-theme',
        group: 'actions',
        title: t.palette.actionTheme,
        action: () => {
          const nextDark = document.documentElement.classList.toggle('dark');
          setIsDark(nextDark);
          try {
            localStorage.setItem('theme', nextDark ? 'dark' : 'light');
          } catch {}
          setOpen(false);
        },
      },
      {
        kind: 'action',
        id: 'action-lang',
        group: 'actions',
        title: t.palette.actionLang,
        action: () => {
          window.location.href = switchLangHref;
        },
      },
    ];

    const links: RenderEntry[] = items.map((item) => ({
      kind: 'link',
      ...item,
    }));

    const all = [...links, ...actions];
    const q = query.trim().toLowerCase();
    if (!q) return all;

    return all.filter((entry) => {
      const haystack =
        entry.kind === 'link'
          ? `${entry.title} ${entry.subtitle ?? ''} ${entry.keywords ?? ''}`.toLowerCase()
          : entry.title.toLowerCase();
      return haystack.includes(q);
    });
  }, [items, query, switchLangHref, t.palette.actionLang, t.palette.actionTheme]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const executeEntry = (entry: RenderEntry | undefined) => {
    if (!entry) return;
    if (entry.kind === 'action') {
      entry.action();
    } else {
      setOpen(false);
      window.location.href = entry.href;
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (entries.length ? (prev + 1) % entries.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        entries.length ? (prev - 1 + entries.length) % entries.length : 0
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      executeEntry(entries[activeIndex]);
    }
  };

  const groupLabels: Record<RenderEntry['group'], string> = {
    nav: t.palette.groupNav,
    projects: t.palette.groupProjects,
    writing: t.palette.groupWriting,
    lab: t.palette.groupLab,
    actions: t.palette.groupActions,
  };

  const groupOrder: RenderEntry['group'][] = ['nav', 'projects', 'writing', 'lab', 'actions'];

  const renderIcon = (entry: RenderEntry) => {
    if (entry.id === 'action-theme') {
      return isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />;
    }
    if (entry.id === 'action-lang') {
      return <Languages className="h-4 w-4" />;
    }
    switch (entry.group) {
      case 'projects':
        return <Folder className="h-4 w-4" />;
      case 'writing':
        return <BookOpen className="h-4 w-4" />;
      case 'lab':
        return <FlaskConical className="h-4 w-4" />;
      default:
        return <Compass className="h-4 w-4" />;
    }
  };

  if (!open) return null;

  let runningIndex = -1;

  return (
    <div
      className="fade-in fixed inset-0 z-50 flex items-start justify-center bg-black/35 px-4 pt-[12vh] backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={t.controls.search}
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[var(--fg-subtle)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder={t.palette.placeholder}
            className="w-full bg-transparent text-[14.5px] text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded p-1 text-[var(--fg-subtle)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
            aria-label={t.controls.close}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[52vh] overflow-y-auto px-2 py-2">
          {entries.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--fg-subtle)]">
              {t.palette.noResults}
            </p>
          ) : (
            groupOrder.map((groupKey) => {
              const groupEntries = entries.filter((item) => item.group === groupKey);
              if (groupEntries.length === 0) return null;
              return (
                <div key={groupKey} className="mb-2 last:mb-0">
                  <div className="px-2.5 pt-2 pb-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[var(--fg-subtle)]">
                    {groupLabels[groupKey]}
                  </div>
                  {groupEntries.map((entry) => {
                    runningIndex += 1;
                    const idx = runningIndex;
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => executeEntry(entry)}
                        className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors ${
                          isActive
                            ? 'bg-[var(--accent-soft)] text-[var(--fg)]'
                            : 'text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)]'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`shrink-0 ${
                              isActive ? 'text-[var(--accent)]' : 'text-[var(--fg-subtle)]'
                            }`}
                          >
                            {renderIcon(entry)}
                          </span>
                          <span className="truncate text-[13.5px] font-medium text-[var(--fg)]">
                            {entry.title}
                          </span>
                        </div>
                        {entry.kind === 'link' && entry.subtitle && (
                          <span className="shrink-0 font-mono text-[11px] text-[var(--fg-subtle)]">
                            {entry.subtitle}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        {/* Footer hints */}
        <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--bg-elevated)]/60 px-4 py-2 font-mono text-[10.5px] text-[var(--fg-subtle)]">
          <div className="flex items-center gap-3">
            <span>↑↓ {t.palette.hintMove}</span>
            <span>↵ {t.palette.hintSelect}</span>
          </div>
          <span>Esc {t.palette.hintClose}</span>
        </div>
      </div>
    </div>
  );
}
