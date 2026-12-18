-- NIMONAS WORLD LIBRARY: initial schema (Cloudflare D1 / SQLite)
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  display_name TEXT,
  pw_hash TEXT NOT NULL,            -- base64 PBKDF2-SHA256
  pw_salt TEXT NOT NULL,
  pw_iter INTEGER NOT NULL,
  role TEXT NOT NULL DEFAULT 'reader' CHECK (role IN ('reader','editor','reviewer','admin')),
  created_at INTEGER NOT NULL,
  last_login_at INTEGER
);
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,      -- SHA-256 of the cookie token; the token itself is never stored
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX sessions_user ON sessions(user_id);
CREATE TABLE login_attempts (
  key TEXT PRIMARY KEY,             -- hashed email|ip
  window_start INTEGER NOT NULL,
  count INTEGER NOT NULL
);
-- Personal library: bookmarks, progress, history, journeys, settings (private per user)
CREATE TABLE user_items (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  key TEXT NOT NULL,
  value TEXT,                       -- JSON
  deleted INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, kind, key)
);
-- Managed resources (added through the admin panel)
CREATE TABLE resources (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  original_title TEXT, authors TEXT, translators TEXT, editors TEXT, narrator TEXT,
  publisher TEXT, year TEXT, original_date TEXT, edition TEXT, isbn TEXT,
  language TEXT, original_language TEXT, category TEXT, subcategory TEXT, subjects TEXT, tags TEXT,
  description TEXT, description_ai INTEGER NOT NULL DEFAULT 0, author_bio TEXT,
  cover_url TEXT, page_count INTEGER, duration TEXT, difficulty TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','review','rights','approved','published','unavailable','removed')),
  created_by TEXT REFERENCES users(id),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  published_at INTEGER
);
CREATE INDEX resources_status ON resources(status);
CREATE INDEX resources_isbn ON resources(isbn);
CREATE TABLE resource_formats (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  resource_id TEXT NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('read','download','audio','video','external')),
  format TEXT, url TEXT NOT NULL, file_size TEXT,
  checked_at INTEGER, check_ok INTEGER
);
CREATE INDEX formats_resource ON resource_formats(resource_id);
CREATE TABLE rights (
  resource_id TEXT PRIMARY KEY REFERENCES resources(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'unknown' CHECK (status IN ('public_domain','open_access','cc','publisher_permission','external_only','unknown')),
  cc_license TEXT, source_url TEXT, license_url TEXT, institution TEXT, attribution TEXT, commercial TEXT,
  verified_at INTEGER, reviewer_id TEXT REFERENCES users(id)
);
CREATE TABLE reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL, url TEXT, details TEXT NOT NULL, email TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  created_at INTEGER NOT NULL
);
-- Anonymous usage tallies: no user id, no IP address.
CREATE TABLE events (
  day TEXT NOT NULL, event TEXT NOT NULL, resource TEXT NOT NULL DEFAULT '', query TEXT NOT NULL DEFAULT '', zero_results INTEGER NOT NULL DEFAULT 0,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, event, resource, query)
);
CREATE TABLE audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at INTEGER NOT NULL, user_id TEXT, action TEXT NOT NULL, target TEXT, detail TEXT
);
CREATE INDEX audit_at ON audit_log(at);
