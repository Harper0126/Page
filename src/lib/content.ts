import { getCollection, type CollectionEntry } from 'astro:content';
import { getUI, localePath, type Lang } from '@/i18n/ui';
import { labTools } from '@/data/lab';
import { galleryItems as staticGalleryItems, type GalleryItem } from '@/data/gallery';
import {
  listDbGallery,
  listDbNowUpdates,
  listDbPosts,
  listDbProjects,
  type DbNowUpdate,
} from '@/server/store';

export type ProjectEntry = CollectionEntry<'projects'>;
export type WritingEntry = CollectionEntry<'writing'>;

export interface ParsedEntryId {
  lang: Lang;
  slug: string;
}

export function parseEntryId(id: string): ParsedEntryId {
  const normalized = id.replace(/\\/g, '/').replace(/\.(md|mdx)$/i, '');
  const parts = normalized.split('/');
  if (parts[0] === 'zh' || parts[0] === 'en') {
    return {
      lang: parts[0],
      slug: parts.slice(1).join('/'),
    };
  }
  return { lang: 'zh', slug: normalized };
}

export function estimateReadingTime(body: string | undefined): number {
  if (!body) return 1;
  const cleaned = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/[#>*_[\]()!-]/g, ' ');
  const cjkChars = (cleaned.match(/[\u4e00-\u9fff\u3040-\u30ff]/g) || []).length;
  const latinWords = cleaned
    .replace(/[\u4e00-\u9fff\u3040-\u30ff]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = cjkChars / 320 + latinWords / 200;
  return Math.max(1, Math.round(minutes));
}

export interface LocalizedProject {
  slug: string;
  source: 'mdx' | 'db';
  entry?: ProjectEntry;
  dbId?: number;
  markdownBody?: string;
  data: ProjectEntry['data'];
  isFallback: boolean;
}

export interface LocalizedPost {
  slug: string;
  source: 'mdx' | 'db';
  entry?: WritingEntry;
  dbId?: number;
  markdownBody?: string;
  coverImage?: string | null;
  data: {
    title: string;
    summary: string;
    date: Date;
    tags: string[];
    draft: boolean;
    readingTime?: number;
    relatedProject?: string;
  };
  readingTime: number;
  isFallback: boolean;
}

export async function getProjects(lang: Lang): Promise<LocalizedProject[]> {
  const all = await getCollection('projects');
  const bySlug = new Map<string, { zh?: ProjectEntry; en?: ProjectEntry }>();

  for (const entry of all) {
    const parsed = parseEntryId(entry.id);
    const bucket = bySlug.get(parsed.slug) ?? {};
    bucket[parsed.lang] = entry;
    bySlug.set(parsed.slug, bucket);
  }

  const merged = new Map<string, LocalizedProject>();
  for (const [slug, bucket] of bySlug.entries()) {
    const preferred = bucket[lang];
    const fallback = bucket[lang === 'zh' ? 'en' : 'zh'];
    const chosen = preferred ?? fallback;
    if (!chosen) continue;
    merged.set(slug, {
      slug,
      source: 'mdx',
      entry: chosen,
      data: chosen.data,
      isFallback: !preferred,
    });
  }

  // Merge live SQLite projects (DB wins if same slug)
  try {
    const dbProjects = listDbProjects({ includeDrafts: false });
    for (const proj of dbProjects) {
      const useEn = lang === 'en' && Boolean(proj.titleEn || proj.contentEn);
      const title = useEn && proj.titleEn ? proj.titleEn : proj.title;
      const summary = useEn && proj.summaryEn ? proj.summaryEn : proj.summary;
      const markdownBody = useEn && proj.contentEn ? proj.contentEn : proj.content;
      const roleRaw = useEn && proj.roleEn ? proj.roleEn : proj.role;
      const role = roleRaw || (lang === 'en' ? 'Design & Development' : '设计与开发');

      merged.set(proj.slug, {
        slug: proj.slug,
        source: 'db',
        dbId: proj.id,
        markdownBody,
        data: {
          title,
          summary,
          year: proj.year,
          status: proj.status,
          category: proj.category,
          tags: proj.tags,
          featured: proj.featured,
          role,
          stack: proj.stack,
          demoUrl: proj.demoUrl ?? undefined,
          repoUrl: proj.repoUrl ?? undefined,
          relatedPosts: proj.relatedPosts,
          coverStyle: proj.coverStyle,
          coverImage: proj.coverImage ?? undefined,
          order: proj.order ?? undefined,
        },
        isFallback: lang === 'en' && !proj.titleEn,
      });
    }
  } catch {
    // Keep MDX projects working if DB is temporarily unavailable during edge checks
  }

  return Array.from(merged.values()).sort((a, b) => {
    if (a.data.featured !== b.data.featured) return a.data.featured ? -1 : 1;
    if (b.data.year !== a.data.year) return b.data.year - a.data.year;
    const orderA = a.data.order ?? 99;
    const orderB = b.data.order ?? 99;
    if (orderA !== orderB) return orderA - orderB;
    return a.data.title.localeCompare(b.data.title);
  });
}

export async function getPosts(lang: Lang): Promise<LocalizedPost[]> {
  const allMdx = await getCollection('writing');
  const bySlug = new Map<string, { zh?: WritingEntry; en?: WritingEntry }>();

  for (const entry of allMdx) {
    if (entry.data.draft) continue;
    const parsed = parseEntryId(entry.id);
    const bucket = bySlug.get(parsed.slug) ?? {};
    bucket[parsed.lang] = entry;
    bySlug.set(parsed.slug, bucket);
  }

  const merged = new Map<string, LocalizedPost>();

  for (const [slug, bucket] of bySlug.entries()) {
    const preferred = bucket[lang];
    const fallback = bucket[lang === 'zh' ? 'en' : 'zh'];
    const chosen = preferred ?? fallback;
    if (!chosen) continue;
    merged.set(slug, {
      slug,
      source: 'mdx',
      entry: chosen,
      data: chosen.data,
      readingTime: chosen.data.readingTime ?? estimateReadingTime(chosen.body),
      isFallback: !preferred,
    });
  }

  // Merge live SQLite posts (DB wins if same slug)
  try {
    const dbPosts = listDbPosts({ includeDrafts: false });
    for (const post of dbPosts) {
      const useEn = lang === 'en' && Boolean(post.titleEn || post.contentEn);
      const title = (useEn && post.titleEn) ? post.titleEn : post.title;
      const summary = (useEn && post.summaryEn) ? post.summaryEn : post.summary;
      const markdownBody = (useEn && post.contentEn) ? post.contentEn : post.content;
      const parsedDate = new Date(post.publishedAt);
      const safeDate = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

      merged.set(post.slug, {
        slug: post.slug,
        source: 'db',
        dbId: post.id,
        markdownBody,
        coverImage: post.coverImage,
        data: {
          title,
          summary,
          date: safeDate,
          tags: post.tags,
          draft: false,
          relatedProject: post.relatedProject ?? undefined,
        },
        readingTime: estimateReadingTime(markdownBody),
        isFallback: lang === 'en' && !post.titleEn,
      });
    }
  } catch {
    // Keep MDX posts working if DB is temporarily unavailable during edge checks
  }

  return Array.from(merged.values()).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime()
  );
}

export function getAllGalleryItems(): GalleryItem[] {
  try {
    const dbItems = listDbGallery().map<GalleryItem>((item) => ({
      id: `db-${item.id}`,
      plate: item.plate,
      src: item.src,
      title: {
        zh: item.titleZh,
        en: item.titleEn || item.titleZh,
      },
      caption: {
        zh: item.captionZh,
        en: item.captionEn || item.captionZh,
      },
      category: item.category,
      date: item.takenDate,
      location: {
        zh: item.locationZh || '随手拍',
        en: item.locationEn || item.locationZh || 'Snapshot',
      },
      meta: item.meta,
      aspect: 'landscape',
    }));
    return [...dbItems, ...staticGalleryItems];
  } catch {
    return staticGalleryItems;
  }
}

export function getNowLiveUpdates(): DbNowUpdate[] {
  try {
    return listDbNowUpdates(20);
  } catch {
    return [];
  }
}

export function getRelatedPostsForProject(
  posts: LocalizedPost[],
  projectSlug: string,
  explicitSlugs: string[]
): LocalizedPost[] {
  const explicitSet = new Set(explicitSlugs);
  const seen = new Set<string>();
  const matched: LocalizedPost[] = [];

  for (const post of posts) {
    if (explicitSet.has(post.slug) || post.data.relatedProject === projectSlug) {
      if (!seen.has(post.slug)) {
        seen.add(post.slug);
        matched.push(post);
      }
    }
  }

  return matched;
}

export function getRelatedProjectForPost(
  projects: LocalizedProject[],
  projectSlug?: string
): LocalizedProject | undefined {
  if (!projectSlug) return undefined;
  return projects.find((p) => p.slug === projectSlug);
}

export function getPrevNext<T extends { slug: string }>(
  items: T[],
  currentSlug: string
): { prev?: T; next?: T } {
  const idx = items.findIndex((item) => item.slug === currentSlug);
  if (idx === -1) return {};
  return {
    prev: idx > 0 ? items[idx - 1] : undefined,
    next: idx < items.length - 1 ? items[idx + 1] : undefined,
  };
}

export interface CommandItem {
  id: string;
  group: 'nav' | 'projects' | 'writing' | 'lab';
  title: string;
  subtitle?: string;
  href: string;
  keywords?: string;
}

export async function getCommandSearchItems(lang: Lang): Promise<CommandItem[]> {
  const t = getUI(lang);
  const [projects, posts] = await Promise.all([getProjects(lang), getPosts(lang)]);

  const navItems: CommandItem[] = [
    { id: 'nav-home', group: 'nav', title: t.nav.home, href: localePath(lang, '/') },
    { id: 'nav-projects', group: 'nav', title: t.nav.projects, href: localePath(lang, '/projects') },
    { id: 'nav-writing', group: 'nav', title: t.nav.writing, href: localePath(lang, '/writing') },
    { id: 'nav-lab', group: 'nav', title: t.nav.lab, href: localePath(lang, '/lab') },
    { id: 'nav-gallery', group: 'nav', title: t.nav.gallery, href: localePath(lang, '/gallery') },
    { id: 'nav-now', group: 'nav', title: t.nav.now, href: localePath(lang, '/now') },
    { id: 'nav-about', group: 'nav', title: t.nav.about, href: localePath(lang, '/about') },
  ];

  const projectItems: CommandItem[] = projects.map((p) => ({
    id: `proj-${p.slug}`,
    group: 'projects',
    title: p.data.title,
    subtitle: `${p.data.year} · ${t.categories[p.data.category]}`,
    href: localePath(lang, `/projects/${p.slug}`),
    keywords: [...p.data.tags, ...p.data.stack, p.data.summary].join(' '),
  }));

  const postItems: CommandItem[] = posts.map((post) => ({
    id: `post-${post.slug}`,
    group: 'writing',
    title: post.data.title,
    subtitle: `${post.readingTime} ${t.writing.readTimeUnit}`,
    href: localePath(lang, `/writing/${post.slug}`),
    keywords: [...post.data.tags, post.data.summary].join(' '),
  }));

  const labItems: CommandItem[] = labTools.map((tool) => ({
    id: `lab-${tool.id}`,
    group: 'lab',
    title: tool.title[lang],
    subtitle: tool.subtitle[lang],
    href: `${localePath(lang, '/lab')}#${tool.id}`,
    keywords: [...tool.tags, tool.description[lang]].join(' '),
  }));

  return [...navItems, ...projectItems, ...postItems, ...labItems];
}
