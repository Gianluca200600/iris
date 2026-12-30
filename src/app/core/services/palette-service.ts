import { inject, Injectable } from '@angular/core';
import { DatabaseService } from './database-service';

export interface Palette {
  id: string;
  name: string;
  colors: string[];
}

interface Row { id: string; name: string; hex: string; }

@Injectable({ providedIn: 'root' })
export class PaletteService {
  private database = inject(DatabaseService);

  // Saves a combination from the first Wada volume
  async saveWada(wadaId: number, colors: string[]): Promise<void> {
    const id = crypto.randomUUID();
    const now = Date.now();
    await this.database.transaction([
      {
        statement: `INSERT INTO palette
          (id, name, wada_volume, wada_id, created_at, updated_at)
          VALUES (?, ?, 1, ?, ?, ?)`,
        values: [id, `Wada ${wadaId}`, wadaId, now, now],
      },
      ...colors.map((hex, position) => ({
        statement: `INSERT INTO palette_color (palette_id, position, hex)
          VALUES (?, ?, ?)`,
        values: [id, position, hex],
      })),
    ]);
  }

  // A palette made by the user
  async create(name: string, colors: string[]): Promise<string> {
    const id = crypto.randomUUID();
    const now = Date.now();
    await this.database.transaction([
      {
        statement: 'INSERT INTO palette (id, name, created_at, updated_at) VALUES (?, ?, ?, ?)',
        values: [id, name, now, now],
      },
      ...colors.map((hex, position) => ({
        statement: 'INSERT INTO palette_color (palette_id, position, hex) VALUES (?, ?, ?)',
        values: [id, position, hex],
      })),
    ]);
    return id;
  }

  // All saved palettes, newest first
  async list(): Promise<Palette[]> {
    const rows = await this.database.query<Row>(
      `SELECT p.id, p.name, c.hex
       FROM palette p JOIN palette_color c ON c.palette_id = p.id
       WHERE p.deleted_at IS NULL
       ORDER BY p.created_at DESC, p.id, c.position`,
    );
    const palettes = new Map<string, Palette>();
    for (const { id, name, hex } of rows) {
      const palette = palettes.get(id) ?? { id, name, colors: [] };
      palette.colors.push(hex);
      palettes.set(id, palette);
    }
    return [...palettes.values()];
  }

  // Undefined if the palette does not exist or was deleted
  async get(id: string): Promise<Palette | undefined> {
    return (await this.list()).find((p) => p.id === id);
  }

  async rename(id: string, name: string): Promise<void> {
    await this.database.transaction([
      {
        statement: 'UPDATE palette SET name = ?, updated_at = ? WHERE id = ?',
        values: [name, Date.now(), id],
      },
    ]);
  }

  // Soft delete: the row stays, so that the deletion can be synced later
  async remove(id: string): Promise<void> {
    const now = Date.now();
    await this.database.transaction([
      {
        statement: 'UPDATE palette SET deleted_at = ?, updated_at = ? WHERE id = ?',
        values: [now, now, id],
      },
    ]);
  }
}