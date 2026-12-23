import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ExternalLink,
  Eye,
  LayoutGrid,
  List,
  X,
} from 'lucide-react';
import { getUI, localePath, type Lang } from '@/i18n/ui';

export interface ProjectListItem {
  slug: string;
  title: string;
  summary: string;
  year: number;
  status: 'active' | 'shipped' | 'archived' | 'experiment';
  category: 'web' | 'tool' | 'design' | 'ai' | 'experiment';
  tags: string[];
  featured: boolean;
  role: string;
  stack: string[];
  demoUrl?: string;
  repoUrl?: string;
  coverStyle: 'paper-grid' | 'ink-wave' | 'dot-matrix' | 'archival-lines';
  coverImage?: string;
  relatedPosts: { slug: string; title: string; dateLabel: string }[];
}

interface Props {
  lang: Lang;
  projects: ProjectListItem[];
}

function CoverGraphic({
  style,
  coverImage,
  title,
}: {
  style: ProjectListItem['coverStyle'];
  coverImage?: string;
  title: string;
}) {
  if (coverImage) {
    return <img src={coverImage} alt={title} className="h-full w-full object-cover" />;
  }

  switch (style) {
    case 'archival-lines':
      return (
        <svg viewBox="0 0 640 400" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <rect width="640" height="400" fill="var(--bg-elevated)" />
          <g stroke="var(--border-strong)" strokeWidth="0.9" opacity="0.65">
            <line x1="56" y1="68" x2="584" y2="68" />
            <line x1="56" y1="128" x2="584" y2="128" />
            <line x1="56" y1="188" x2="584" y2="188" />
            <line x1="56" y1="248" x2="584" y2="248" />
            <line x1="56" y1="308" x2="584" y2="308" />
            <line x1="180" y1="44" x2="180" y2="356" />
            <line x1="460" y1="44" x2="460" y2="356" />
          </g>
          <rect
            x="180"
            y="128"
            width="280"
            height="120"
            fill="var(--bg-card)"
            stroke="var(--fg)"
            strokeWidth="1.2"
          />
          <line x1="210" y1="168" x2="430" y2="168" stroke="var(--fg)" strokeWidth="1.6" />
          <line x1="210" y1="194" x2="365" y2="194" stroke="var(--fg-subtle)" strokeWidth="1.2" />
          <line x1="210" y1="216" x2="395" y2="216" stroke="var(--fg-subtle)" strokeWidth="1.2" />
          <circle cx="430" cy="212" r="14" fill="var(--accent)" opacity="0.9" />
        </svg>
      );
    case 'paper-grid':
      return (
        <svg viewBox="0 0 640 400" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <rect width="640" height="400" fill="var(--bg-elevated)" />
          <g stroke="var(--border-strong)" strokeWidth="0.7" opacity="0.55">
            {Array.from({ length: 14 }).map((_, i) => (
              <line key={`v${i}`} x1={i * 48} y1="0" x2={i * 48} y2="400" />
            ))}
            {Array.from({ length: 9 }).map((_, i) => (
              <line key={`h${i}`} x1="0" y1={i * 48} x2="640" y2={i * 48} />
            ))}
          </g>
          <rect
            x="84"
            y="66"
            width="288"
            height="268"
            fill="var(--bg-card)"
            stroke="var(--border-strong)"
            strokeWidth="1.2"
          />
          <g stroke="var(--fg)" opacity="0.6" strokeWidth="1.2">
            <line x1="112" y1="108" x2="322" y2="108" />
            <line x1="112" y1="138" x2="340" y2="138" />
            <line x1="112" y1="168" x2="294" y2="168" />
            <line x1="112" y1="210" x2="332" y2="210" />
            <line x1="112" y1="240" x2="310" y2="240" />
            <line x1="112" y1="270" x2="260" y2="270" />
          </g>
          <rect x="312" y="124" width="60" height="24" fill="var(--accent)" opacity="0.18" />
          <line
            x1="372"
            y1="136"
            x2="412"
            y2="136"
            stroke="var(--accent)"
            strokeWidth="1.4"
            strokeDasharray="3 3"
          />
          <rect
            x="412"
            y="96"
            width="150"
            height="92"
            rx="4"
            fill="var(--bg-card)"
            stroke="var(--accent)"
            strokeWidth="1.2"
          />
          <line x1="430" y1="126" x2="538" y2="126" stroke="var(--accent)" strokeWidth="1.3" />
          <line x1="430" y1="148" x2="510" y2="148" stroke="var(--fg-subtle)" strokeWidth="1" />
          <line x1="430" y1="166" x2="486" y2="166" stroke="var(--fg-subtle)" strokeWidth="1" />
        </svg>
      );
    case 'ink-wave':
      return (
        <svg viewBox="0 0 640 400" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <rect width="640" height="400" fill="var(--bg-elevated)" />
          <g fill="none">
            <path
              d="M-20,250 C140,160 280,320 440,210 C540,145 600,190 660,160"
              stroke="var(--fg)"
              strokeWidth="1.8"
              opacity="0.85"
            />
            <path
              d="M-20,278 C150,194 295,342 455,238 C550,175 610,216 660,192"
              stroke="var(--fg-muted)"
              strokeWidth="1.15"
              opacity="0.6"
            />
            <path
              d="M-20,308 C160,228 310,368 470,268 C560,208 618,244 660,224"
              stroke="var(--fg-subtle)"
              strokeWidth="0.9"
              opacity="0.5"
            />
          </g>
          <g stroke="var(--border-strong)" strokeWidth="0.9">
            <line x1="64" y1="90" x2="260" y2="90" />
            <line x1="64" y1="116" x2="210" y2="116" />
            <line x1="64" y1="142" x2="290" y2="142" />
          </g>
          <rect x="64" y="106" width="88" height="20" rx="2" fill="var(--accent)" opacity="0.2" />
          <line x1="64" y1="116" x2="152" y2="116" stroke="var(--accent)" strokeWidth="1.6" />
        </svg>
      );
    case 'dot-matrix':
    default:
      return (
        <svg viewBox="0 0 640 400" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <rect width="640" height="400" fill="var(--bg-elevated)" />
          <g fill="var(--border-strong)" opacity="0.7">
            {Array.from({ length: 15 }).map((_, col) =>
              Array.from({ length: 9 }).map((__, row) => (
                <circle key={`${col}-${row}`} cx={44 + col * 39} cy={40 + row * 40} r="1.4" />
              ))
            )}
          </g>
          <rect x="96" y="180" width="52" height="140" fill="var(--fg)" opacity="0.16" />
          <rect x="172" y="146" width="52" height="174" fill="var(--fg)" opacity="0.26" />
          <rect x="248" y="108" width="52" height="212" fill="var(--fg)" opacity="0.45" />
          <rect x="324" y="68" width="52" height="252" fill="var(--accent)" opacity="0.82" />
          <line x1="72" y1="320" x2="568" y2="320" stroke="var(--fg)" strokeWidth="1.1" opacity="0.5" />
          <text
            x="412"
            y="114"
            fontFamily="Georgia, serif"
            fontStyle="italic"
            fontSize="38"
            fill="var(--fg)"
            opacity="0.85"
          >
            Aa
          </text>
          <text
            x="412"
            y="148"
            fontFamily="ui-monospace, monospace"
            fontSize="11"
            letterSpacing="2"
            fill="var(--fg-subtle)"
          >
            1.250 SCALE
          </text>
        </svg>
      );
  }
}

const statusDot: Record<ProjectListItem['status'], string> = {
  active: 'bg-[var(--accent)]',
  shipped: 'bg-emerald-600 dark:bg-emerald-400',
  archived: 'bg-[var(--fg-subtle)]',
  experiment: 'bg-amber-600 dark:bg-amber-400',
};

export default function ProjectExplorer({ lang, projects }: Props) {
  const t = getUI(lang);
  const [category, setCategory] = useState<'all' | ProjectListItem['category']>('all');
  const [viewMode, setViewMode] = useState<'cards' | 'index'>('cards');
  const [drawerSlug, setDrawerSlug] = useState<string | null>(null);

  const availableCategories = useMemo(() => {
    const set = new Set(projects.map((p) => p.category));
    return ['all', ...Array.from(set)] as ('all' | ProjectListItem['category'])[];
  }, [projects]);

  const filtered = useMemo(() => {
    if (category === 'all') return projects;
    return projects.filter((p) => p.category === category);
  }, [projects, category]);

  const drawerIndex = useMemo(() => {
    if (!drawerSlug) return -1;
    return filtered.findIndex((p) => p.slug === drawerSlug);
  }, [filtered, drawerSlug]);

  const activeProject = drawerIndex >= 0 ? filtered[drawerIndex] : null;

  useEffect(() => {
    if (!activeProject) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerSlug(null);
      } else if (e.key === 'ArrowRight') {
        const nextIdx = (drawerIndex + 1) % filtered.length;
        setDrawerSlug(filtered[nextIdx].slug);
      } else if (e.key === 'ArrowLeft') {
        const prevIdx = (drawerIndex - 1 + filtered.length) % filtered.length;
        setDrawerSlug(filtered[prevIdx].slug);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeProject, drawerIndex, filtered]);

  return (
    <div>
      {/* Filter & View Bar */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-y border-[var(--border)] py-3.5 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {availableCategories.map((cat) => {
            const active = category === cat;
            const label = cat === 'all' ? t.projects.all : t.categories[cat];
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3 py-1 text-[12.5px] transition-colors ${
                  active
                    ? 'bg-[var(--fg)] text-[var(--bg)] font-medium'
                    : 'text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-4 sm:justify-end">
          <span className="font-mono text-[11.5px] text-[var(--fg-subtle)] tabular-nums">
            {filtered.length} {t.projects.countUnit}
          </span>
          <div className="inline-flex rounded-md border border-[var(--border)] bg-[var(--bg-elevated)]/60 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs transition-colors ${
                viewMode === 'cards'
                  ? 'bg-[var(--bg-card)] text-[var(--fg)] shadow-sm'
                  : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
              }`}
              aria-pressed={viewMode === 'cards'}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>{t.projects.viewCards}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('index')}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs transition-colors ${
                viewMode === 'index'
                  ? 'bg-[var(--bg-card)] text-[var(--fg)] shadow-sm'
                  : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
              }`}
              aria-pressed={viewMode === 'index'}
            >
              <List className="h-3.5 w-3.5" />
              <span>{t.projects.viewIndex}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--border-strong)] py-16 text-center text-sm text-[var(--fg-subtle)]">
          {t.projects.empty}
        </div>
      ) : viewMode === 'cards' ? (
        /* Editorial Card Grid */
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {filtered.map((project, idx) => (
            <article
              key={project.slug}
              className="paper-card group flex flex-col overflow-hidden rounded-lg"
            >
              <a
                href={localePath(lang, `/projects/${project.slug}`)}
                className="relative block aspect-[16/10] overflow-hidden border-b border-[var(--border)]"
              >
                <div className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]">
                  <CoverGraphic
                    style={project.coverStyle}
                    coverImage={project.coverImage}
                    title={project.title}
                  />
                </div>
                <span className="absolute top-3 right-3 rounded border border-[var(--border)] bg-[var(--bg)]/88 px-2 py-0.5 font-mono text-[10.5px] text-[var(--fg-muted)] backdrop-blur-sm tabular-nums">
                  NO. {String(idx + 1).padStart(2, '0')} · {project.year}
                </span>
              </a>

              <div className="flex flex-1 flex-col p-5">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-subtle)]">
                    {t.categories[project.category]}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]/70 px-2 py-0.5 font-mono text-[10.5px] text-[var(--fg-muted)]">
                    <span className={`h-1.5 w-1.5 rounded-full ${statusDot[project.status]}`} />
                    {t.status[project.status]}
                  </span>
                </div>

                <h3 className="font-serif text-[1.35rem] font-medium leading-snug text-[var(--fg)]">
                  <a
                    href={localePath(lang, `/projects/${project.slug}`)}
                    className="transition-colors hover:text-[var(--accent)]"
                  >
                    {project.title}
                  </a>
                </h3>

                <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-[var(--fg-muted)]">
                  {project.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.stack.slice(0, 3).map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-[var(--border)] bg-[var(--bg-elevated)]/60 px-2 py-0.5 font-mono text-[10.5px] text-[var(--fg-muted)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-3.5 text-[12.5px]">
                  <button
                    type="button"
                    onClick={() => setDrawerSlug(project.slug)}
                    className="inline-flex items-center gap-1.5 text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{t.projects.quickView}</span>
                  </button>

                  <a
                    href={localePath(lang, `/projects/${project.slug}`)}
                    className="inline-flex items-center gap-1 font-medium text-[var(--accent)] transition-opacity hover:opacity-80"
                  >
                    <span>{t.projects.openCase}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        /* Compact Editorial Index Table */
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--border-strong)] font-mono text-[11px] uppercase tracking-wider text-[var(--fg-subtle)]">
                <th className="py-2.5 pr-4 font-normal">{t.projects.colYear}</th>
                <th className="py-2.5 pr-4 font-normal">{t.projects.colProject}</th>
                <th className="hidden py-2.5 pr-4 font-normal sm:table-cell">
                  {t.projects.colCategory}
                </th>
                <th className="hidden py-2.5 pr-4 font-normal md:table-cell">
                  {t.projects.colStatus}
                </th>
                <th className="py-2.5 text-right font-normal">{t.projects.colLinks}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((project) => (
                <tr
                  key={project.slug}
                  className="group border-b border-[var(--border)] transition-colors hover:bg-[var(--bg-elevated)]/65"
                >
                  <td className="py-4 pr-4 font-mono text-[12.5px] text-[var(--fg-subtle)] tabular-nums">
                    {project.year}
                  </td>
                  <td className="py-4 pr-4">
                    <a
                      href={localePath(lang, `/projects/${project.slug}`)}
                      className="font-serif text-[1.12rem] font-medium text-[var(--fg)] transition-colors group-hover:text-[var(--accent)]"
                    >
                      {project.title}
                    </a>
                    <p className="mt-0.5 line-clamp-1 max-w-md text-[12.5px] text-[var(--fg-muted)]">
                      {project.summary}
                    </p>
                  </td>
                  <td className="hidden py-4 pr-4 font-mono text-[11.5px] text-[var(--fg-muted)] sm:table-cell">
                    {t.categories[project.category]}
                  </td>
                  <td className="hidden py-4 pr-4 md:table-cell">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--fg-muted)]">
                      <span className={`h-1.5 w-1.5 rounded-full ${statusDot[project.status]}`} />
                      {t.status[project.status]}
                    </span>
                  </td>
                  <td className="py-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-3">
                      {project.relatedPosts.length > 0 && (
                        <span
                          className="hidden items-center gap-1 font-mono text-[11px] text-[var(--fg-subtle)] sm:inline-flex"
                          title={t.projects.relatedWriting}
                        >
                          <BookOpen className="h-3 w-3" />
                          {project.relatedPosts.length}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setDrawerSlug(project.slug)}
                        className="rounded border border-[var(--border)] px-2.5 py-1 text-xs text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-card)] hover:text-[var(--fg)]"
                      >
                        {t.projects.quickView}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Slide-Over Quick Preview Drawer */}
      {activeProject && (
        <div
          className="fade-in fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={activeProject.title}
          onClick={() => setDrawerSlug(null)}
        >
          <aside
            className="drawer-in flex h-full w-full max-w-lg flex-col border-l border-[var(--border-strong)] bg-[var(--bg)]"
            style={{ boxShadow: 'var(--shadow-drawer)' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--fg-subtle)] tabular-nums">
                <span>
                  {String(drawerIndex + 1).padStart(2, '0')} /{' '}
                  {String(filtered.length).padStart(2, '0')}
                </span>
                <span>·</span>
                <span>{t.categories[activeProject.category]}</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setDrawerSlug(
                      filtered[(drawerIndex - 1 + filtered.length) % filtered.length].slug
                    )
                  }
                  className="rounded p-1.5 text-[var(--fg-muted)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
                  aria-label={t.projects.prevProject}
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDrawerSlug(filtered[(drawerIndex + 1) % filtered.length].slug)
                  }
                  className="rounded p-1.5 text-[var(--fg-muted)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
                  aria-label={t.projects.nextProject}
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerSlug(null)}
                  className="ml-1 rounded p-1.5 text-[var(--fg-muted)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
                  aria-label={t.controls.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              <div className="aspect-[16/10] overflow-hidden rounded-md border border-[var(--border)]">
                <CoverGraphic
                  style={activeProject.coverStyle}
                  coverImage={activeProject.coverImage}
                  title={activeProject.title}
                />
              </div>

              <div className="mt-6 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-0.5 font-mono text-[10.5px] text-[var(--fg-muted)]">
                  <span className={`h-1.5 w-1.5 rounded-full ${statusDot[activeProject.status]}`} />
                  {t.status[activeProject.status]}
                </span>
                <span className="font-mono text-[11.5px] text-[var(--fg-subtle)] tabular-nums">
                  {activeProject.year}
                </span>
              </div>

              <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-[var(--fg)]">
                {activeProject.title}
              </h2>

              <p className="mt-3 text-[14.5px] leading-relaxed text-[var(--fg-muted)]">
                {activeProject.summary}
              </p>

              {/* Metadata Grid */}
              <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-[var(--border)] py-4 text-[13px]">
                <div>
                  <dt className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--fg-subtle)]">
                    {t.projects.role}
                  </dt>
                  <dd className="mt-1 text-[var(--fg)]">{activeProject.role}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--fg-subtle)]">
                    {t.projects.year}
                  </dt>
                  <dd className="mt-1 font-mono text-[var(--fg)] tabular-nums">
                    {activeProject.year}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--fg-subtle)]">
                    {t.projects.stack}
                  </dt>
                  <dd className="mt-1.5 flex flex-wrap gap-1.5">
                    {activeProject.stack.map((s) => (
                      <span
                        key={s}
                        className="rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--fg-muted)]"
                      >
                        {s}
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>

              {/* Linked Essays */}
              {activeProject.relatedPosts.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-subtle)]">
                    {t.projects.relatedWriting}
                  </h3>
                  <ul className="mt-2.5 divide-y divide-[var(--border)] rounded-md border border-[var(--border)] bg-[var(--bg-card)]">
                    {activeProject.relatedPosts.map((post) => (
                      <li key={post.slug}>
                        <a
                          href={localePath(lang, `/writing/${post.slug}`)}
                          className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-[13.5px] transition-colors hover:bg-[var(--bg-elevated)]"
                        >
                          <span className="truncate font-medium text-[var(--fg)]">
                            {post.title}
                          </span>
                          <span className="shrink-0 font-mono text-[11px] text-[var(--fg-subtle)] tabular-nums">
                            {post.dateLabel}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Drawer Footer */}
            <div className="border-t border-[var(--border)] bg-[var(--bg-elevated)]/60 px-6 py-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={localePath(lang, `/projects/${activeProject.slug}`)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[var(--fg)] px-4 py-2 text-[13.5px] font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
                >
                  <span>{t.projects.openCase}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                {activeProject.demoUrl && (
                  <a
                    href={activeProject.demoUrl}
                    target={activeProject.demoUrl.startsWith('http') ? '_blank' : undefined}
                    rel={activeProject.demoUrl.startsWith('http') ? 'noreferrer' : undefined}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-card)] px-3.5 py-2 text-[13px] text-[var(--fg)] transition-colors hover:bg-[var(--bg-hover)]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>{t.projects.liveDemo}</span>
                  </a>
                )}
                {activeProject.repoUrl && (
                  <a
                    href={activeProject.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-card)] px-3.5 py-2 text-[13px] text-[var(--fg)] transition-colors hover:bg-[var(--bg-hover)]"
                  >
                    <span>{t.projects.sourceCode}</span>
                  </a>
                )}
              </div>
              <p className="mt-2.5 text-center font-mono text-[10.5px] text-[var(--fg-subtle)]">
                {t.projects.drawerHint}
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
