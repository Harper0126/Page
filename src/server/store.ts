import { randomBytes } from 'node:crypto';
import { getDb } from './db';
import { galleryItems as staticGalleryItems, type GalleryCategory } from '@/data/gallery';

export interface DbPost {
  id: number;
  slug: string;
  lang: string;
  title: string;
  titleEn: string | null;
  summary: string;
  summaryEn: string | null;
  content: string;
  contentEn: string | null;
  tags: string[];
  relatedProject: string | null;
  coverImage: string | null;
  status: 'published' | 'draft';
  source: string;
  publishedAt: string;
  updatedAt: string;
}

export interface DbGalleryItem {
  id: number;
  plate: string;
  src: string;
  titleZh: string;
  titleEn: string | null;
  captionZh: string;
  captionEn: string | null;
  category: GalleryCategory;
  locationZh: string;
  locationEn: string | null;
  meta: string;
  takenDate: string;
  source: string;
  createdAt: string;
}

export interface DbNowUpdate {
  id: number;
  contentZh: string;
  contentEn: string | null;
  location: string | null;
  mood: string | null;
  source: string;
  createdAt: string;
}

export type ProjectStatus = 'active' | 'shipped' | 'archived' | 'experiment';
export type ProjectCategory = 'web' | 'tool' | 'design' | 'ai' | 'experiment';
export type ProjectCoverStyle = 'paper-grid' | 'ink-wave' | 'dot-matrix' | 'archival-lines';

export interface DbProject {
  id: number;
  slug: string;
  title: string;
  titleEn: string | null;
  summary: string;
  summaryEn: string | null;
  content: string;
  contentEn: string | null;
  year: number;
  status: ProjectStatus;
  category: ProjectCategory;
  tags: string[];
  featured: boolean;
  role: string;
  roleEn: string | null;
  stack: string[];
  demoUrl: string | null;
  repoUrl: string | null;
  relatedPosts: string[];
  coverStyle: ProjectCoverStyle;
  coverImage: string | null;
  order: number | null;
  publishStatus: 'published' | 'draft';
  source: string;
  createdAt: string;
  updatedAt: string;
}

export interface DbMediaFile {
  id: string;
  filename: string;
  mimeType: string;
  size: number;
  exifJson: string | null;
  createdAt: string;
}

function parseTags(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((t) => String(t).trim()).filter(Boolean);
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((t) => String(t).trim()).filter(Boolean);
        }
      } catch {}
    }
    return trimmed
      .split(/[,，]/)
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return [];
}

function rowToPost(row: Record<string, unknown>): DbPost {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    lang: String(row.lang || 'zh'),
    title: String(row.title),
    titleEn: row.title_en ? String(row.title_en) : null,
    summary: String(row.summary || ''),
    summaryEn: row.summary_en ? String(row.summary_en) : null,
    content: String(row.content || ''),
    contentEn: row.content_en ? String(row.content_en) : null,
    tags: parseTags(row.tags),
    relatedProject: row.related_project ? String(row.related_project) : null,
    coverImage: row.cover_image ? String(row.cover_image) : null,
    status: row.status === 'draft' ? 'draft' : 'published',
    source: String(row.source || 'web'),
    publishedAt: String(row.published_at),
    updatedAt: String(row.updated_at),
  };
}

function rowToGallery(row: Record<string, unknown>): DbGalleryItem {
  const cat = String(row.category || 'places');
  const validCat: GalleryCategory =
    cat === 'craft' || cat === 'notes' ? cat : 'places';
  return {
    id: Number(row.id),
    plate: String(row.plate),
    src: String(row.src),
    titleZh: String(row.title_zh),
    titleEn: row.title_en ? String(row.title_en) : null,
    captionZh: String(row.caption_zh || ''),
    captionEn: row.caption_en ? String(row.caption_en) : null,
    category: validCat,
    locationZh: String(row.location_zh || ''),
    locationEn: row.location_en ? String(row.location_en) : null,
    meta: String(row.meta || 'Photo'),
    takenDate: String(row.taken_date),
    source: String(row.source || 'web'),
    createdAt: String(row.created_at),
  };
}

function rowToNow(row: Record<string, unknown>): DbNowUpdate {
  return {
    id: Number(row.id),
    contentZh: String(row.content_zh),
    contentEn: row.content_en ? String(row.content_en) : null,
    location: row.location ? String(row.location) : null,
    mood: row.mood ? String(row.mood) : null,
    source: String(row.source || 'web'),
    createdAt: String(row.created_at),
  };
}

function generateSlug(title: string, requested?: string): string {
  const candidate = (requested || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  let base = candidate;
  if (!base) {
    const ascii = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    if (ascii.length >= 3) {
      base = ascii.slice(0, 48);
    } else {
      const d = new Date();
      const stamp = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
      base = `post-${stamp}-${randomBytes(2).toString('hex')}`;
    }
  }

  const db = getDb();
  let slug = base;
  let counter = 2;
  const check = db.prepare('SELECT id FROM posts WHERE slug = ?');
  while (check.get(slug)) {
    slug = `${base}-${counter}`;
    counter += 1;
  }
  return slug;
}

/* ---------- Posts ---------- */
export function listDbPosts(options?: { includeDrafts?: boolean }): DbPost[] {
  const db = getDb();
  const rows = options?.includeDrafts
    ? db.prepare('SELECT * FROM posts ORDER BY published_at DESC, id DESC').all()
    : db
        .prepare("SELECT * FROM posts WHERE status = 'published' ORDER BY published_at DESC, id DESC")
        .all();
  return (rows as Record<string, unknown>[]).map(rowToPost);
}

export function getDbPostById(id: number): DbPost | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM posts WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  return row ? rowToPost(row) : null;
}

export function getDbPostBySlug(slug: string): DbPost | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM posts WHERE slug = ?').get(slug) as
    | Record<string, unknown>
    | undefined;
  return row ? rowToPost(row) : null;
}

export interface CreatePostInput {
  slug?: string;
  title: string;
  titleEn?: string;
  summary?: string;
  summaryEn?: string;
  content: string;
  contentEn?: string;
  tags?: string[] | string;
  relatedProject?: string | null;
  coverImage?: string | null;
  status?: 'published' | 'draft';
  source?: string;
  publishedAt?: string;
}

export function createDbPost(input: CreatePostInput): DbPost {
  const db = getDb();
  const now = new Date().toISOString();
  const slug = generateSlug(input.title, input.slug);
  const tags = parseTags(input.tags);
  const publishedAt = input.publishedAt || now;
  const status = input.status === 'draft' ? 'draft' : 'published';

  const result = db
    .prepare(
      `INSERT INTO posts
        (slug, lang, title, title_en, summary, summary_en, content, content_en, tags, related_project, cover_image, status, source, published_at, updated_at)
       VALUES
        (?, 'zh', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug,
      input.title.trim(),
      input.titleEn?.trim() || null,
      (input.summary || '').trim(),
      input.summaryEn?.trim() || null,
      input.content || '',
      input.contentEn || null,
      JSON.stringify(tags),
      input.relatedProject?.trim() || null,
      input.coverImage?.trim() || null,
      status,
      input.source || 'web',
      publishedAt,
      now
    );

  return getDbPostById(Number(result.lastInsertRowid))!;
}

export function updateDbPost(id: number, input: Partial<CreatePostInput>): DbPost | null {
  const existing = getDbPostById(id);
  if (!existing) return null;

  const db = getDb();
  const now = new Date().toISOString();
  const tags = input.tags !== undefined ? parseTags(input.tags) : existing.tags;

  db.prepare(
    `UPDATE posts SET
      title = ?,
      title_en = ?,
      summary = ?,
      summary_en = ?,
      content = ?,
      content_en = ?,
      tags = ?,
      related_project = ?,
      cover_image = ?,
      status = ?,
      published_at = ?,
      updated_at = ?
     WHERE id = ?`
  ).run(
    input.title !== undefined ? input.title.trim() : existing.title,
    input.titleEn !== undefined ? input.titleEn.trim() || null : existing.titleEn,
    input.summary !== undefined ? input.summary.trim() : existing.summary,
    input.summaryEn !== undefined ? input.summaryEn.trim() || null : existing.summaryEn,
    input.content !== undefined ? input.content : existing.content,
    input.contentEn !== undefined ? input.contentEn || null : existing.contentEn,
    JSON.stringify(tags),
    input.relatedProject !== undefined
      ? input.relatedProject?.trim() || null
      : existing.relatedProject,
    input.coverImage !== undefined
      ? input.coverImage?.trim() || null
      : existing.coverImage,
    input.status !== undefined
      ? input.status === 'draft'
        ? 'draft'
        : 'published'
      : existing.status,
    input.publishedAt !== undefined ? input.publishedAt : existing.publishedAt,
    now,
    id
  );

  return getDbPostById(id);
}

export function deleteDbPost(id: number): boolean {
  const db = getDb();
  const res = db.prepare('DELETE FROM posts WHERE id = ?').run(id);
  return Number(res.changes) > 0;
}

/* ---------- Gallery ---------- */
export function listDbGallery(): DbGalleryItem[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM gallery_items ORDER BY created_at DESC, id DESC')
    .all();
  return (rows as Record<string, unknown>[]).map(rowToGallery);
}

export interface CreateGalleryInput {
  src: string;
  titleZh: string;
  titleEn?: string;
  captionZh?: string;
  captionEn?: string;
  category?: GalleryCategory;
  locationZh?: string;
  locationEn?: string;
  meta?: string;
  takenDate?: string;
  source?: string;
}

export function createDbGalleryItem(input: CreateGalleryInput): DbGalleryItem {
  const db = getDb();
  const countRow = db
    .prepare('SELECT COUNT(*) as cnt FROM gallery_items')
    .get() as { cnt: number };
  const nextNumber = staticGalleryItems.length + Number(countRow?.cnt || 0) + 1;
  const plate = String(nextNumber).padStart(2, '0');
  const now = new Date();
  const takenDate =
    input.takenDate?.trim() ||
    `${now.getUTCFullYear()}.${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
  const validCat: GalleryCategory =
    input.category === 'craft' || input.category === 'notes' ? input.category : 'places';

  const result = db
    .prepare(
      `INSERT INTO gallery_items
        (plate, src, title_zh, title_en, caption_zh, caption_en, category, location_zh, location_en, meta, taken_date, source, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      plate,
      input.src.trim(),
      input.titleZh.trim(),
      input.titleEn?.trim() || null,
      (input.captionZh || '').trim(),
      input.captionEn?.trim() || null,
      validCat,
      (input.locationZh || '').trim(),
      input.locationEn?.trim() || null,
      (input.meta || 'Photo').trim(),
      takenDate,
      input.source || 'web',
      now.toISOString()
    );

  const row = db
    .prepare('SELECT * FROM gallery_items WHERE id = ?')
    .get(Number(result.lastInsertRowid)) as Record<string, unknown>;
  return rowToGallery(row);
}

export function deleteDbGalleryItem(id: number): boolean {
  const db = getDb();
  const res = db.prepare('DELETE FROM gallery_items WHERE id = ?').run(id);
  return Number(res.changes) > 0;
}

/* ---------- Now Updates ---------- */
export function listDbNowUpdates(limit = 30): DbNowUpdate[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM now_updates ORDER BY created_at DESC, id DESC LIMIT ?')
    .all(limit);
  return (rows as Record<string, unknown>[]).map(rowToNow);
}

export interface CreateNowInput {
  contentZh: string;
  contentEn?: string;
  location?: string;
  mood?: string;
  source?: string;
}

export function createDbNowUpdate(input: CreateNowInput): DbNowUpdate {
  const db = getDb();
  const now = new Date().toISOString();
  const result = db
    .prepare(
      `INSERT INTO now_updates (content_zh, content_en, location, mood, source, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.contentZh.trim(),
      input.contentEn?.trim() || null,
      input.location?.trim() || null,
      input.mood?.trim() || null,
      input.source || 'web',
      now
    );

  const row = db
    .prepare('SELECT * FROM now_updates WHERE id = ?')
    .get(Number(result.lastInsertRowid)) as Record<string, unknown>;
  return rowToNow(row);
}

export function deleteDbNowUpdate(id: number): boolean {
  const db = getDb();
  const res = db.prepare('DELETE FROM now_updates WHERE id = ?').run(id);
  return Number(res.changes) > 0;
}

function normalizeProjectStatus(raw: unknown): ProjectStatus {
  const val = String(raw || '').trim();
  if (val === 'shipped' || val === 'archived' || val === 'experiment') return val;
  return 'active';
}

function normalizeProjectCategory(raw: unknown): ProjectCategory {
  const val = String(raw || '').trim();
  if (val === 'tool' || val === 'design' || val === 'ai' || val === 'experiment') return val;
  return 'web';
}

function normalizeCoverStyle(raw: unknown): ProjectCoverStyle {
  const val = String(raw || '').trim();
  if (val === 'ink-wave' || val === 'dot-matrix' || val === 'archival-lines') return val;
  return 'paper-grid';
}

function normalizeYear(raw: unknown): number {
  const num = Number(raw);
  if (Number.isFinite(num) && Number.isInteger(num) && num >= 1970 && num <= 2100) {
    return num;
  }
  return new Date().getUTCFullYear();
}

function normalizeOrder(raw: unknown): number | null {
  if (raw === null || raw === undefined || raw === '') return null;
  const num = Number(raw);
  if (Number.isFinite(num) && Number.isInteger(num)) return num;
  return null;
}

function rowToProject(row: Record<string, unknown>): DbProject {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    titleEn: row.title_en ? String(row.title_en) : null,
    summary: String(row.summary || ''),
    summaryEn: row.summary_en ? String(row.summary_en) : null,
    content: String(row.content || ''),
    contentEn: row.content_en ? String(row.content_en) : null,
    year: normalizeYear(row.year),
    status: normalizeProjectStatus(row.status),
    category: normalizeProjectCategory(row.category),
    tags: parseTags(row.tags),
    featured: Number(row.featured) === 1,
    role: String(row.role || ''),
    roleEn: row.role_en ? String(row.role_en) : null,
    stack: parseTags(row.stack),
    demoUrl: row.demo_url ? String(row.demo_url) : null,
    repoUrl: row.repo_url ? String(row.repo_url) : null,
    relatedPosts: parseTags(row.related_posts),
    coverStyle: normalizeCoverStyle(row.cover_style),
    coverImage: row.cover_image ? String(row.cover_image) : null,
    order: row.sort_order !== null && row.sort_order !== undefined ? Number(row.sort_order) : null,
    publishStatus: row.publish_status === 'draft' ? 'draft' : 'published',
    source: String(row.source || 'web'),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function generateProjectSlug(title: string, requested?: string): string {
  const candidate = (requested || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  let base = candidate;
  if (!base) {
    const ascii = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    if (ascii.length >= 3) {
      base = ascii.slice(0, 48);
    } else {
      const d = new Date();
      const stamp = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
      base = `project-${stamp}-${randomBytes(2).toString('hex')}`;
    }
  }

  const db = getDb();
  let slug = base;
  let counter = 2;
  const check = db.prepare('SELECT id FROM projects WHERE slug = ?');
  while (check.get(slug)) {
    slug = `${base}-${counter}`;
    counter += 1;
  }
  return slug;
}

/* ---------- Projects ---------- */
export function listDbProjects(options?: { includeDrafts?: boolean }): DbProject[] {
  const db = getDb();
  const rows = options?.includeDrafts
    ? db
        .prepare(
          'SELECT * FROM projects ORDER BY featured DESC, year DESC, COALESCE(sort_order, 99) ASC, id DESC'
        )
        .all()
    : db
        .prepare(
          "SELECT * FROM projects WHERE publish_status = 'published' ORDER BY featured DESC, year DESC, COALESCE(sort_order, 99) ASC, id DESC"
        )
        .all();
  return (rows as Record<string, unknown>[]).map(rowToProject);
}

export function getDbProjectById(id: number): DbProject | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  return row ? rowToProject(row) : null;
}

export function getDbProjectBySlug(slug: string): DbProject | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM projects WHERE slug = ?').get(slug) as
    | Record<string, unknown>
    | undefined;
  return row ? rowToProject(row) : null;
}

export interface CreateProjectInput {
  slug?: string;
  title: string;
  titleEn?: string | null;
  summary?: string;
  summaryEn?: string | null;
  content?: string;
  contentEn?: string | null;
  year?: number;
  status?: ProjectStatus;
  category?: ProjectCategory;
  tags?: string[] | string;
  featured?: boolean;
  role?: string;
  roleEn?: string | null;
  stack?: string[] | string;
  demoUrl?: string | null;
  repoUrl?: string | null;
  relatedPosts?: string[] | string;
  coverStyle?: ProjectCoverStyle;
  coverImage?: string | null;
  order?: number | null;
  publishStatus?: 'published' | 'draft';
  source?: string;
}

export function createDbProject(input: CreateProjectInput): DbProject {
  const db = getDb();
  const now = new Date().toISOString();
  const slug = generateProjectSlug(input.title, input.slug);
  const tags = parseTags(input.tags);
  const stack = parseTags(input.stack);
  const relatedPosts = parseTags(input.relatedPosts);
  const year = normalizeYear(input.year);
  const status = normalizeProjectStatus(input.status);
  const category = normalizeProjectCategory(input.category);
  const coverStyle = normalizeCoverStyle(input.coverStyle);
  const order = normalizeOrder(input.order);
  const publishStatus = input.publishStatus === 'draft' ? 'draft' : 'published';

  const result = db
    .prepare(
      `INSERT INTO projects
        (slug, title, title_en, summary, summary_en, content, content_en, year, status, category, tags, featured, role, role_en, stack, demo_url, repo_url, related_posts, cover_style, cover_image, sort_order, publish_status, source, created_at, updated_at)
       VALUES
        (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug,
      input.title.trim(),
      input.titleEn?.trim() || null,
      (input.summary || '').trim(),
      input.summaryEn?.trim() || null,
      input.content || '',
      input.contentEn || null,
      year,
      status,
      category,
      JSON.stringify(tags),
      input.featured ? 1 : 0,
      (input.role || '').trim(),
      input.roleEn?.trim() || null,
      JSON.stringify(stack),
      input.demoUrl?.trim() || null,
      input.repoUrl?.trim() || null,
      JSON.stringify(relatedPosts),
      coverStyle,
      input.coverImage?.trim() || null,
      order,
      publishStatus,
      input.source || 'web',
      now,
      now
    );

  return getDbProjectById(Number(result.lastInsertRowid))!;
}

export function updateDbProject(
  id: number,
  input: Partial<CreateProjectInput>
): DbProject | null {
  const existing = getDbProjectById(id);
  if (!existing) return null;

  const db = getDb();
  const now = new Date().toISOString();
  const tags = input.tags !== undefined ? parseTags(input.tags) : existing.tags;
  const stack = input.stack !== undefined ? parseTags(input.stack) : existing.stack;
  const relatedPosts =
    input.relatedPosts !== undefined ? parseTags(input.relatedPosts) : existing.relatedPosts;

  db.prepare(
    `UPDATE projects SET
      title = ?,
      title_en = ?,
      summary = ?,
      summary_en = ?,
      content = ?,
      content_en = ?,
      year = ?,
      status = ?,
      category = ?,
      tags = ?,
      featured = ?,
      role = ?,
      role_en = ?,
      stack = ?,
      demo_url = ?,
      repo_url = ?,
      related_posts = ?,
      cover_style = ?,
      cover_image = ?,
      sort_order = ?,
      publish_status = ?,
      updated_at = ?
     WHERE id = ?`
  ).run(
    input.title !== undefined ? input.title.trim() : existing.title,
    input.titleEn !== undefined ? input.titleEn?.trim() || null : existing.titleEn,
    input.summary !== undefined ? input.summary.trim() : existing.summary,
    input.summaryEn !== undefined ? input.summaryEn?.trim() || null : existing.summaryEn,
    input.content !== undefined ? input.content : existing.content,
    input.contentEn !== undefined ? input.contentEn || null : existing.contentEn,
    input.year !== undefined ? normalizeYear(input.year) : existing.year,
    input.status !== undefined ? normalizeProjectStatus(input.status) : existing.status,
    input.category !== undefined ? normalizeProjectCategory(input.category) : existing.category,
    JSON.stringify(tags),
    input.featured !== undefined ? (input.featured ? 1 : 0) : existing.featured ? 1 : 0,
    input.role !== undefined ? input.role.trim() : existing.role,
    input.roleEn !== undefined ? input.roleEn?.trim() || null : existing.roleEn,
    JSON.stringify(stack),
    input.demoUrl !== undefined ? input.demoUrl?.trim() || null : existing.demoUrl,
    input.repoUrl !== undefined ? input.repoUrl?.trim() || null : existing.repoUrl,
    JSON.stringify(relatedPosts),
    input.coverStyle !== undefined ? normalizeCoverStyle(input.coverStyle) : existing.coverStyle,
    input.coverImage !== undefined ? input.coverImage?.trim() || null : existing.coverImage,
    input.order !== undefined ? normalizeOrder(input.order) : existing.order,
    input.publishStatus !== undefined
      ? input.publishStatus === 'draft'
        ? 'draft'
        : 'published'
      : existing.publishStatus,
    now,
    id
  );

  return getDbProjectById(id);
}

export function deleteDbProject(id: number): boolean {
  const db = getDb();
  const res = db.prepare('DELETE FROM projects WHERE id = ?').run(id);
  return Number(res.changes) > 0;
}

/* ---------- Media ---------- */
export function recordMediaFile(input: {
  id: string;
  filename: string;
  mimeType: string;
  size: number;
  exifJson?: string | null;
}): DbMediaFile {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO media_files (id, filename, mime_type, size, exif_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    input.id,
    input.filename,
    input.mimeType,
    input.size,
    input.exifJson || null,
    now
  );

  return {
    id: input.id,
    filename: input.filename,
    mimeType: input.mimeType,
    size: input.size,
    exifJson: input.exifJson || null,
    createdAt: now,
  };
}

export function getMediaFile(id: string): DbMediaFile | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM media_files WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  if (!row) return null;
  return {
    id: String(row.id),
    filename: String(row.filename),
    mimeType: String(row.mime_type),
    size: Number(row.size),
    exifJson: row.exif_json ? String(row.exif_json) : null,
    createdAt: String(row.created_at),
  };
}
