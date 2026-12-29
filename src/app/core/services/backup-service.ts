import { inject, Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { hexToLab } from '../color/conversions';
import { DatabaseService, Statement } from './database-service';

type Row = Record<string, unknown>;

export interface Backup {
  app: 'iris';
  format: 1;
  palette: Row[];
  palette_color: Row[];
  garment: Row[];
  garment_color: Row[];
  garment_photo?: Row[]; // missing in older backups
}

// Only these columns are exported and imported
const TABLES = {
  palette: ['id', 'name', 'wada_volume', 'wada_id', 'created_at', 'updated_at'],
  garment: ['id', 'name', 'category', 'material', 'created_at', 'updated_at', 'archived_at'],
  palette_color: ['palette_id', 'position', 'hex', 'proportion'],
  garment_color: ['garment_id', 'position', 'hex', 'weight', 'source'],
  garment_photo: ['garment_id', 'data', 'shades'],
};

const GROUPS = [
  { parent: 'palette', child: 'palette_color', key: 'palette_id' },
  { parent: 'garment', child: 'garment_color', key: 'garment_id' },
] as const;

@Injectable({ providedIn: 'root' })
export class BackupService {
  private database = inject(DatabaseService);

  async create(): Promise<Backup> {
    const data: Record<string, Row[]> = {};
    for (const { parent, child, key } of GROUPS) {
      data[parent] = await this.database.query<Row>(
        `SELECT ${TABLES[parent].join(', ')} FROM ${parent} WHERE deleted_at IS NULL`,
      );
      data[child] = await this.database.query<Row>(
        `SELECT ${TABLES[child].join(', ')} FROM ${child}
         WHERE ${key} IN (SELECT id FROM ${parent} WHERE deleted_at IS NULL)`,
      );
    }
    data['garment_photo'] = await this.database.query<Row>(
      `SELECT ${TABLES.garment_photo.join(', ')} FROM garment_photo
       WHERE garment_id IN (SELECT id FROM garment WHERE deleted_at IS NULL)`,
    );
    return { app: 'iris', format: 1, ...data } as Backup;
  }

  // Opens the share sheet on Android, downloads the file in the browser
  async export(): Promise<void> {
    const name = `iris-backup-${new Date().toISOString().slice(0, 10)}.json`;
    const text = JSON.stringify(await this.create());

    if (Capacitor.isNativePlatform()) {
      const { uri } = await Filesystem.writeFile({
        path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8,
      });
      await Share.share({ title: name, files: [uri] });
    } else {
      const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      Object.assign(document.createElement('a'), { href: url, download: name }).click();
      URL.revokeObjectURL(url);
    }
  }

  // Adds what is missing and never overwrites. Returns the number of items added
  async import(text: string): Promise<number> {
    const backup = this.parse(text);
    const statements: Statement[] = [];
    let added = 0;

    for (const { parent, child, key } of GROUPS) {
      const existing = new Map(
        (await this.database.query<Row>(`SELECT id, deleted_at FROM ${parent}`))
          .map((row) => [row['id'], row['deleted_at']]),
      );
      for (const item of backup[parent]) {
        const id = item['id'];
        const colors = backup[child].filter((c) => c[key] === id);
        const known = existing.has(id);
        if (colors.length === 0 || (known && existing.get(id) === null)) continue;

        // A deleted item is replaced by the one in the backup
        if (known) {
          if (parent === 'garment') {
            statements.push({ statement: 'DELETE FROM garment_photo WHERE garment_id = ?', values: [id] });
          }
          statements.push(
            { statement: `DELETE FROM ${child} WHERE ${key} = ?`, values: [id] },
            { statement: `DELETE FROM ${parent} WHERE id = ?`, values: [id] },
          );
        }
        statements.push(this.insert(parent, item));
        for (const color of colors) {
          const extra = child === 'garment_color' ? this.lab(color['hex'] as string) : {};
          statements.push(this.insert(child, color, extra));
        }
        const photo = parent === 'garment'
          && backup.garment_photo?.find((p) => p['garment_id'] === id);
        if (photo) statements.push(this.insert('garment_photo', photo));
        added++;
      }
    }
    if (statements.length) await this.database.transaction(statements);
    return added;
  }

  async deleteAll(): Promise<void> {
    await this.database.transaction(
      ['garment_photo', 'garment_color', 'garment', 'palette_color', 'palette']
        .map((table) => ({ statement: `DELETE FROM ${table}`, values: [] })),
    );
  }

  // The file comes from outside, so it is checked before use
  private parse(text: string): Backup {
    const invalid = new Error('Invalid backup file');
    let data: Backup;
    try {
      data = JSON.parse(text);
    } catch {
      throw invalid;
    }
    const tables = ['palette', 'palette_color', 'garment', 'garment_color'] as const;
    const valid = data?.app === 'iris' && data.format === 1
      && tables.every((t) => Array.isArray(data[t]))
      && [...data.palette, ...data.garment].every(
        (row) => typeof row?.['id'] === 'string' && typeof row['name'] === 'string')
      && [...data.palette_color, ...data.garment_color].every(
        (row) => /^#[0-9a-f]{6}$/i.test(String(row?.['hex'])))
      && (data.garment_photo === undefined || (Array.isArray(data.garment_photo)
        && data.garment_photo.every(
          (row) => String(row?.['data']).startsWith('data:image/jpeg;base64,')
            && this.validShades(row['shades']))));
    if (!valid) throw invalid;
    return data;
  }

  private validShades(value: unknown): boolean {
    if (value === null || value === undefined) return true;
    try {
      const shades: unknown = JSON.parse(String(value));
      const hex = /^#[0-9a-f]{6}$/i;
      return Array.isArray(shades) && shades.every(
        (s) => hex.test(String(s?.hex)) && (s.of === null || hex.test(String(s.of))));
    } catch {
      return false;
    }
  }

  private insert(table: keyof typeof TABLES, row: Row, extra: Row = {}): Statement {
    const columns = [...TABLES[table], ...Object.keys(extra)];
    return {
      statement: `INSERT INTO ${table} (${columns.join(', ')})
        VALUES (${columns.map(() => '?').join(', ')})`,
      values: columns.map((c) => extra[c] ?? row[c] ?? null),
    };
  }

  private lab(hex: string): Row {
    const { L, a, b } = hexToLab(hex);
    return { lab_l: L, lab_a: a, lab_b: b };
  }
}