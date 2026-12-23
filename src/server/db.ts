import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

let dbInstance: DatabaseSync | null = null;

export function getDataDir(): string {
  return process.env.DATA_DIR
    ? path.resolve(process.env.DATA_DIR)
    : path.resolve(process.cwd(), 'data');
}

export function getUploadsDir(): string {
  const dir = path.join(getDataDir(), 'uploads');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  const dataDir = getDataDir();
  fs.mkdirSync(dataDir, { recursive: true });
  fs.mkdirSync(path.join(dataDir, 'uploads'), { recursive: true });

  const dbPath = path.join(dataDir, 'folio.db');
  const db = new DatabaseSync(dbPath);

  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      lang TEXT NOT NULL DEFAULT 'zh',
      title TEXT NOT NULL,
      title_en TEXT,
      summary TEXT NOT NULL DEFAULT '',
      summary_en TEXT,
      content TEXT NOT NULL DEFAULT '',
      content_en TEXT,
      tags TEXT NOT NULL DEFAULT '[]',
      related_project TEXT,
      cover_image TEXT,
      status TEXT NOT NULL DEFAULT 'published',
      source TEXT NOT NULL DEFAULT 'web',
      published_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gallery_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plate TEXT NOT NULL,
      src TEXT NOT NULL,
      title_zh TEXT NOT NULL,
      title_en TEXT,
      caption_zh TEXT NOT NULL DEFAULT '',
      caption_en TEXT,
      category TEXT NOT NULL DEFAULT 'places',
      location_zh TEXT NOT NULL DEFAULT '',
      location_en TEXT,
      meta TEXT NOT NULL DEFAULT 'Photo',
      taken_date TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'web',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS now_updates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content_zh TEXT NOT NULL,
      content_en TEXT,
      location TEXT,
      mood TEXT,
      source TEXT NOT NULL DEFAULT 'web',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS media_files (
      id TEXT PRIMARY KEY,
      filename TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size INTEGER NOT NULL,
      exif_json TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      title_en TEXT,
      summary TEXT NOT NULL DEFAULT '',
      summary_en TEXT,
      content TEXT NOT NULL DEFAULT '',
      content_en TEXT,
      year INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      category TEXT NOT NULL DEFAULT 'web',
      tags TEXT NOT NULL DEFAULT '[]',
      featured INTEGER NOT NULL DEFAULT 0,
      role TEXT NOT NULL DEFAULT '',
      role_en TEXT,
      stack TEXT NOT NULL DEFAULT '[]',
      demo_url TEXT,
      repo_url TEXT,
      related_posts TEXT NOT NULL DEFAULT '[]',
      cover_style TEXT NOT NULL DEFAULT 'paper-grid',
      cover_image TEXT,
      sort_order INTEGER,
      publish_status TEXT NOT NULL DEFAULT 'published',
      source TEXT NOT NULL DEFAULT 'web',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  dbInstance = db;
  return db;
}
