import { inject, Injectable } from '@angular/core';
import { hexToLab } from '../color/conversions';
import { Category, Garment, GarmentColor, GarmentDraft, Material } from '../models/garment';
import { DatabaseService, Statement } from './database-service';

interface Row {
  id: string;
  name: string;
  category: Category;
  material: Material | null;
  archived_at: number | null;
  hex: string;
  weight: number;
  source: GarmentColor['source'];
  photo?: string | null;
  shades?: string | null;
}

const SELECT = `SELECT g.id, g.name, g.category, g.material, g.archived_at,
         c.hex, c.weight, c.source,
         CASE WHEN c.position = 0 THEN p.data END AS photo,
         CASE WHEN c.position = 0 THEN p.shades END AS shades
  FROM garment g JOIN garment_color c ON c.garment_id = g.id
  LEFT JOIN garment_photo p ON p.garment_id = g.id
  WHERE g.deleted_at IS NULL`;

@Injectable({ providedIn: 'root' })
export class WardrobeService {
  private database = inject(DatabaseService);

  // Active garments by default, newest first
  async list(archived = false): Promise<Garment[]> {
    const filter = archived ? 'IS NOT NULL' : 'IS NULL';
    const rows = await this.database.query<Row>(
      `${SELECT} AND g.archived_at ${filter} ORDER BY g.created_at DESC, g.id, c.position`,
    );
    return this.group(rows);
  }

  async get(id: string): Promise<Garment | undefined> {
    const rows = await this.database.query<Row>(
      `${SELECT} AND g.id = ? ORDER BY c.position`,
      [id],
    );
    return this.group(rows)[0];
  }

  async create(draft: GarmentDraft): Promise<string> {
    const id = crypto.randomUUID();
    const now = Date.now();
    await this.database.transaction([
      {
        statement: `INSERT INTO garment
          (id, name, category, material, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?)`,
        values: [id, draft.name, draft.category, draft.material, now, now],
      },
      ...this.insertColors(id, draft.colors),
      ...this.savePhoto(id, draft),
    ]);
    return id;
  }

  async update(id: string, draft: GarmentDraft): Promise<void> {
    await this.database.transaction([
      {
        statement: `UPDATE garment SET name = ?, category = ?, material = ?, updated_at = ?
          WHERE id = ?`,
        values: [draft.name, draft.category, draft.material, Date.now(), id],
      },
      // Colors are replaced as a whole
      { statement: 'DELETE FROM garment_color WHERE garment_id = ?', values: [id] },
      ...this.insertColors(id, draft.colors),
      ...this.savePhoto(id, draft),
    ]);
  }

  archive(id: string): Promise<void> {
    return this.stamp(id, 'archived_at', Date.now());
  }

  restore(id: string): Promise<void> {
    return this.stamp(id, 'archived_at', null);
  }

  // Soft delete, so that the deletion can be synced later
  remove(id: string): Promise<void> {
    return this.stamp(id, 'deleted_at', Date.now());
  }

  private stamp(id: string, column: 'archived_at' | 'deleted_at', value: number | null) {
    return this.database.transaction([
      {
        statement: `UPDATE garment SET ${column} = ?, updated_at = ? WHERE id = ?`,
        values: [value, Date.now(), id],
      },
    ]);
  }

  // undefined keeps the saved photo, null removes it
  private savePhoto(id: string, { photo, shades }: GarmentDraft): Statement[] {
    if (photo === undefined) return [];
    const remove = { statement: 'DELETE FROM garment_photo WHERE garment_id = ?', values: [id] };
    if (!photo) return [remove];
    return [remove, {
      statement: 'INSERT INTO garment_photo (garment_id, data, shades) VALUES (?, ?, ?)',
      values: [id, photo, shades?.length ? JSON.stringify(shades) : null],
    }];
  }

  private insertColors(id: string, colors: GarmentColor[]): Statement[] {
    if (colors.length === 0) throw new Error('A garment needs at least one color');
    return colors.map(({ hex, weight, source }, position) => {
      const { L, a, b } = hexToLab(hex);
      return {
        statement: `INSERT INTO garment_color
          (garment_id, position, hex, lab_l, lab_a, lab_b, weight, source)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        values: [id, position, hex.toUpperCase(), L, a, b, weight, source],
      };
    });
  }

  // One row per color becomes one object per garment
  private group(rows: Row[]): Garment[] {
    const garments = new Map<string, Garment>();
    for (const { id, name, category, material, archived_at, hex, weight, source, photo, shades } of rows) {
      const garment = garments.get(id) ?? {
        id, name, category, material, archived: archived_at !== null, colors: [],
      };
      garment.colors.push({ hex, weight, source });
      if (photo) garment.photo = photo;
      if (shades) garment.shades = JSON.parse(shades);
      garments.set(id, garment);
    }
    return [...garments.values()];
  }
}