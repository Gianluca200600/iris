export const DB_NAME = 'iris';
export const DB_VERSION = 2;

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
);
`;

const PALETTE_COLOR = `
CREATE TABLE IF NOT EXISTS palette_color (
  palette_id TEXT NOT NULL REFERENCES palette(id) ON DELETE CASCADE,
  position   INTEGER NOT NULL CHECK (position >= 0),
  hex        TEXT NOT NULL,
  proportion REAL CHECK (proportion > 0 AND proportion <= 1),
  PRIMARY KEY (palette_id, position)
);
`;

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
);
`;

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
);
`;

export const MIGRATIONS = [
    
    {
        toVersion: 1,
        statements: [PALETTE, PALETTE_COLOR]
    },
    {
        toVersion: 2,
        statements: [GARMENT, GARMENT_COLOR]
    },
    
];