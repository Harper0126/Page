import React, { useMemo, useState } from 'react';
import { Folder, Search, X } from 'lucide-react';
import { getUI, localePath, type Lang } from '@/i18n/ui';

export interface PostListItem {
  slug: string;
  title: string;
  summary: string;
  year: number;
  dateLabel: string;
  tags: string[];
  readingTime: number;
  relatedProject?: { slug: string; title: string };
}

interface Props {
  lang: Lang;
  posts: PostListItem[];
}

export default function WritingFilter({ lang, posts }: Props) {
  const t = getUI(lang);
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [query, setQuery] = useState('');

  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of posts) {
      for (const tag of post.tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (selectedTag !== 'all' && !post.tags.includes(selectedTag)) return false;
      if (!q) return true;
      const haystack = `${post.title} ${post.summary} ${post.tags.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [posts, selectedTag, query]);

  const groupedByYear = useMemo(() => {
    const map = new Map<number, PostListItem[]>();
    for (const post of filtered) {
      const list = map.get(post.year) ?? [];
      list.push(post);
      map.set(post.year, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0] - a[0]);
  }, [filtered]);

  return (
    <div>
      {/* Search & Tag Filter */}
      <div className="mb-10 space-y-4 border-y border-[var(--border)] py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--fg-subtle)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.writing.searchPlaceholder}
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-card)] py-1.5 pr-8 pl-8.5 text-[13.5px] text-[var(--fg)] placeholder:text-[var(--fg-subtle)] transition-colors focus:border-[var(--border-strong)] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[var(--fg-subtle)] hover:text-[var(--fg)]"
                aria-label={t.controls.close}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <span className="font-mono text-[11.5px] text-[var(--fg-subtle)] tabular-nums">
            {filtered.length} {t.writing.countUnit}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedTag('all')}
            className={`rounded-full px-2.5 py-1 text-[12px] transition-colors ${
              selectedTag === 'all'
                ? 'bg-[var(--fg)] font-medium text-[var(--bg)]'
                : 'text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]'
            }`}
          >
            {t.writing.all}
          </button>
          {allTags.map(([tag, count]) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(active ? 'all' : tag)}
                className={`rounded-full border px-2.5 py-0.5 text-[12px] transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                    : 'border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]'
                }`}
              >
                {tag} <span className="ml-0.5 font-mono text-[10px] opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grouped Archive */}
      {groupedByYear.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--border-strong)] py-16 text-center text-sm text-[var(--fg-subtle)]">
          {t.writing.empty}
        </div>
      ) : (
        <div className="space-y-12">
          {groupedByYear.map(([year, items]) => (
            <section key={year}>
              <div className="mb-4 flex items-baseline gap-3">
                <h2 className="font-mono text-sm font-medium tracking-wider text-[var(--fg)] tabular-nums">
                  {year}
                </h2>
                <span className="h-px flex-1 bg-[var(--border)]" />
              </div>

              <div className="divide-y divide-[var(--border)]">
                {items.map((post) => (
                  <article key={post.slug} className="group py-5">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-6">
                      <time className="w-28 shrink-0 font-mono text-[12px] text-[var(--fg-subtle)] tabular-nums">
                        {post.dateLabel}
                      </time>

                      <div className="min-w-0 flex-1">
                        <h3 className="font-serif text-[1.28rem] font-medium leading-snug text-[var(--fg)]">
                          <a
                            href={localePath(lang, `/writing/${post.slug}`)}
                            className="transition-colors group-hover:text-[var(--accent)]"
                          >
                            {post.title}
                          </a>
                        </h3>
                        <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--fg-muted)]">
                          {post.summary}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[11px] text-[var(--fg-subtle)]">
                          <span>
                            {post.readingTime} {t.writing.readTimeUnit}
                          </span>
                          {post.tags.map((tag) => (
                            <span key={tag} className="text-[var(--fg-muted)]">
                              #{tag}
                            </span>
                          ))}
                          {post.relatedProject && (
                            <a
                              href={localePath(lang, `/projects/${post.relatedProject.slug}`)}
                              className="inline-flex items-center gap-1 rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[var(--fg-muted)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
                            >
                              <Folder className="h-3 w-3" />
                              <span>{post.relatedProject.title}</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
