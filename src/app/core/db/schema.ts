export const DB_NAME = 'iris';
export const DB_VERSION = 1;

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

export const MIGRATIONS = [
    
    {
        toVersion: 1,
        statements: [PALETTE, PALETTE_COLOR]
    },
    
];