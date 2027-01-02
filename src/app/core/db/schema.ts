export const DB_NAME = 'iris';
export const DB_VERSION = 7;

const PALETTE = `
CREATE TABLE IF NOT EXISTS palette (
  id          TEXT PRIMARY KEY,
  user_id     TEXT,                 -- NULL = created without an account
  name        TEXT NOT NULL,
  wada_volume INTEGER CHECK (wada_volume IN (1, 2)),
  wada_id     INTEGER,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL,
  deleted_at  INTEGER,
  version     INTEGER               -- NULL = never synced
);`;

const PALETTE_COLOR = `
CREATE TABLE IF NOT EXISTS palette_color (
  palette_id TEXT NOT NULL REFERENCES palette(id) ON DELETE CASCADE,
  position   INTEGER NOT NULL CHECK (position >= 0),
  hex        TEXT NOT NULL,
  proportion REAL CHECK (proportion > 0 AND proportion <= 1),
  PRIMARY KEY (palette_id, position)
);`;

const GARMENT = `
CREATE TABLE IF NOT EXISTS garment (
  id          TEXT PRIMARY KEY,
  user_id     TEXT,                 -- NULL = created without an account
  name        TEXT NOT NULL,
  category    TEXT NOT NULL CHECK (category IN
              ('top','knitwear','trousers','outerwear','dress','shoes','accessory')),
  material    TEXT CHECK (material IN
              ('cotton','linen','wool','silk','denim','leather','synthetic','other')),
  photo_path  TEXT,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL,
  archived_at INTEGER,
  deleted_at  INTEGER,
  version     INTEGER               -- NULL = never synced
);`;

const GARMENT_COLOR = `
CREATE TABLE IF NOT EXISTS garment_color (
  garment_id TEXT NOT NULL REFERENCES garment(id) ON DELETE CASCADE,
  position   INTEGER NOT NULL CHECK (position >= 0),
  hex        TEXT NOT NULL,
  lab_l      REAL NOT NULL,
  lab_a      REAL NOT NULL,
  lab_b      REAL NOT NULL,
  weight     REAL NOT NULL CHECK (weight > 0 AND weight <= 1),
  source     TEXT NOT NULL CHECK (source IN ('auto','manual')),
  PRIMARY KEY (garment_id, position)
);`;

// Photos are stored as JPEG data URLs, so they work on every platform and in backups
const GARMENT_PHOTO = `
CREATE TABLE IF NOT EXISTS garment_photo (
  garment_id TEXT PRIMARY KEY REFERENCES garment(id) ON DELETE CASCADE,
  data       TEXT NOT NULL
);`;

// JSON list of the merged and removed colors, needed to recompute the percentages
const PHOTO_SHADES = 'ALTER TABLE garment_photo ADD COLUMN shades TEXT;';

const OUTFIT = `
CREATE TABLE IF NOT EXISTS outfit (
  id         TEXT PRIMARY KEY,
  user_id    TEXT,                 -- NULL = created without an account
  name       TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  deleted_at INTEGER,
  version    INTEGER               -- NULL = never synced
);`;

const OUTFIT_GARMENT = `
CREATE TABLE IF NOT EXISTS outfit_garment (
  outfit_id  TEXT NOT NULL REFERENCES outfit(id) ON DELETE CASCADE,
  garment_id TEXT NOT NULL REFERENCES garment(id) ON DELETE CASCADE,
  position   INTEGER NOT NULL CHECK (position >= 0),
  PRIMARY KEY (outfit_id, garment_id)
);`;

// Where the last download of each account stopped
const SYNC_STATE = `
CREATE TABLE IF NOT EXISTS sync_state (
  user_id TEXT PRIMARY KEY,
  cursor  INTEGER NOT NULL
);`;

// Photos used to be online unencrypted: sending the garments again removes them
const RESEND_GARMENTS = 'UPDATE garment SET version = NULL WHERE version IS NOT NULL;';

export const MIGRATIONS = [
  { toVersion: 1, statements: [PALETTE, PALETTE_COLOR] },
  { toVersion: 2, statements: [GARMENT, GARMENT_COLOR] },
  { toVersion: 3, statements: [GARMENT_PHOTO] },
  { toVersion: 4, statements: [PHOTO_SHADES] },
  { toVersion: 5, statements: [OUTFIT, OUTFIT_GARMENT] },
  { toVersion: 6, statements: [SYNC_STATE] },
  { toVersion: 7, statements: [RESEND_GARMENTS] },
];