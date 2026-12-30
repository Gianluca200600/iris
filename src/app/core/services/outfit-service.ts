import { inject, Injectable } from '@angular/core';
import { Outfit, OutfitDraft } from '../models/outfit';
import { DatabaseService, Statement } from './database-service';
import { WardrobeService } from './wardrobe-service';

interface Row {
  id: string;
  name: string;
  garment_id: string | null;
}

const SELECT = `SELECT o.id, o.name, og.garment_id
  FROM outfit o LEFT JOIN outfit_garment og ON og.outfit_id = o.id
  WHERE o.deleted_at IS NULL`;

@Injectable({ providedIn: 'root' })
export class OutfitService {
  private database = inject(DatabaseService);
  private wardrobe = inject(WardrobeService);

  // Newest first
  async list(): Promise<Outfit[]> {
    const rows = await this.database.query<Row>(
      `${SELECT} ORDER BY o.created_at DESC, o.id, og.position`,
    );
    return this.group(rows);
  }

  async get(id: string): Promise<Outfit | undefined> {
    const rows = await this.database.query<Row>(`${SELECT} AND o.id = ? ORDER BY og.position`, [id]);
    return (await this.group(rows))[0];
  }

  async create(draft: OutfitDraft): Promise<string> {
    const id = crypto.randomUUID();
    const now = Date.now();
    await this.database.transaction([
      {
        statement: 'INSERT INTO outfit (id, name, created_at, updated_at) VALUES (?, ?, ?, ?)',
        values: [id, draft.name, now, now],
      },
      ...this.insertGarments(id, draft.garmentIds),
    ]);
    return id;
  }

  async update(id: string, draft: OutfitDraft): Promise<void> {
    await this.database.transaction([
      {
        statement: 'UPDATE outfit SET name = ?, updated_at = ? WHERE id = ?',
        values: [draft.name, Date.now(), id],
      },
      // The garments are replaced as a whole
      { statement: 'DELETE FROM outfit_garment WHERE outfit_id = ?', values: [id] },
      ...this.insertGarments(id, draft.garmentIds),
    ]);
  }

  // Soft delete, so that the deletion can be synced later
  remove(id: string): Promise<void> {
    const now = Date.now();
    return this.database.transaction([
      {
        statement: 'UPDATE outfit SET deleted_at = ?, updated_at = ? WHERE id = ?',
        values: [now, now, id],
      },
    ]);
  }

  private insertGarments(id: string, garmentIds: string[]): Statement[] {
    return garmentIds.map((garmentId, position) => ({
      statement: 'INSERT INTO outfit_garment (outfit_id, garment_id, position) VALUES (?, ?, ?)',
      values: [id, garmentId, position],
    }));
  }

  private async group(rows: Row[]): Promise<Outfit[]> {
    // Archived garments stay in the outfits they belong to
    const all = [...await this.wardrobe.list(false), ...await this.wardrobe.list(true)];
    const garments = new Map(all.map((g) => [g.id, g]));

    const outfits = new Map<string, Outfit>();
    for (const { id, name, garment_id } of rows) {
      const outfit = outfits.get(id) ?? { id, name, garments: [] };
      const garment = garment_id ? garments.get(garment_id) : undefined;
      if (garment) outfit.garments.push(garment);
      outfits.set(id, outfit);
    }
    return [...outfits.values()];
  }
}