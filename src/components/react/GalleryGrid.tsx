import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { getUI, type Lang } from '@/i18n/ui';
import type { GalleryCategory, GalleryItem } from '@/data/gallery';

interface Props {
  lang: Lang;
  items: GalleryItem[];
}

export default function GalleryGrid({ lang, items }: Props) {
  const t = getUI(lang);
  const [category, setCategory] = useState<'all' | GalleryCategory>('all');
  const [activeId, setActiveId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (category === 'all') return items;
    return items.filter((item) => item.category === category);
  }, [items, category]);

  const activeIndex = useMemo(() => {
    if (!activeId) return -1;
    return filtered.findIndex((i) => i.id === activeId);
  }, [filtered, activeId]);

  const activeItem = activeIndex >= 0 ? filtered[activeIndex] : null;

  useEffect(() => {
    if (!activeItem) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveId(null);
      } else if (e.key === 'ArrowRight') {
        setActiveId(filtered[(activeIndex + 1) % filtered.length].id);
      } else if (e.key === 'ArrowLeft') {
        setActiveId(filtered[(activeIndex - 1 + filtered.length) % filtered.length].id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeItem, activeIndex, filtered]);

  const cats: ('all' | GalleryCategory)[] = ['all', 'places', 'craft', 'notes'];

  return (
    <div>
      {/* Filter Bar */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-y border-[var(--border)] py-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {cats.map((cat) => {
            const active = category === cat;
            const label = cat === 'all' ? t.gallery.all : t.gallery.categories[cat];
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3 py-1 text-[12.5px] transition-colors ${
                  active
                    ? 'bg-[var(--fg)] font-medium text-[var(--bg)]'
                    : 'text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <span className="font-mono text-[11.5px] text-[var(--fg-subtle)] tabular-nums">
          {filtered.length} plates
        </span>
      </div>

      {/* Contact Sheet Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <figure
            key={item.id}
            className="paper-card group flex cursor-pointer flex-col overflow-hidden rounded-lg p-2.5"
            onClick={() => setActiveId(item.id)}
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded border border-[var(--border)] bg-[var(--bg-elevated)]">
              <img
                src={item.src}
                alt={item.title[lang]}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                loading="lazy"
              />
              <span className="absolute top-2 left-2 rounded border border-[var(--border)] bg-[var(--bg)]/88 px-1.5 py-0.5 font-mono text-[10px] text-[var(--fg-muted)] backdrop-blur-sm tabular-nums">
                {t.gallery.plate} {item.plate}
              </span>
            </div>

            <figcaption className="flex flex-1 flex-col px-1 pt-3 pb-1">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-serif text-[1.05rem] font-medium text-[var(--fg)] transition-colors group-hover:text-[var(--accent)]">
                  {item.title[lang]}
                </h3>
                <span className="shrink-0 font-mono text-[10.5px] text-[var(--fg-subtle)] tabular-nums">
                  {item.date}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-[var(--fg-muted)]">
                {item.caption[lang]}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>

      {/* Lightbox Modal */}
      {activeItem && (
        <div
          className="fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title[lang]}
          onClick={() => setActiveId(null)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-subtle)] tabular-nums">
                {t.gallery.plate} {activeItem.plate} · {activeItem.date} ·{' '}
                {activeItem.location[lang]}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setActiveId(
                      filtered[(activeIndex - 1 + filtered.length) % filtered.length].id
                    )
                  }
                  className="rounded p-1.5 text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
                  aria-label="Previous plate"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveId(filtered[(activeIndex + 1) % filtered.length].id)
                  }
                  className="rounded p-1.5 text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
                  aria-label="Next plate"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveId(null)}
                  className="ml-1 rounded p-1.5 text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
                  aria-label={t.controls.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Plate Image */}
            <div className="flex max-h-[60vh] items-center justify-center overflow-hidden bg-[var(--bg-elevated)] p-4">
              <img
                src={activeItem.src}
                alt={activeItem.title[lang]}
                className="max-h-[54vh] w-auto rounded border border-[var(--border)] object-contain shadow-sm"
              />
            </div>

            {/* Caption Strip */}
            <div className="border-t border-[var(--border)] px-6 py-4">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                <h3 className="font-serif text-xl font-medium text-[var(--fg)]">
                  {activeItem.title[lang]}
                </h3>
                <span className="font-mono text-[11px] text-[var(--fg-subtle)]">
                  {activeItem.meta}
                </span>
              </div>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--fg-muted)]">
                {activeItem.caption[lang]}
              </p>
              <p className="mt-3 font-mono text-[10.5px] text-[var(--fg-subtle)]">
                {t.gallery.lightboxHint}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
