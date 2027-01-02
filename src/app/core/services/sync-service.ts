import { effect, inject, Injectable, signal, untracked } from '@angular/core';
import { hexToLab } from '../color/conversions';
import { decrypt, encrypt } from '../crypto/photo-crypto';
import { AuthService } from './auth-service';
import { DatabaseService, Statement } from './database-service';
import { PhotoKey } from './key-store-service';
import { PhotoKeyService } from './photo-key-service';
import { Collection, RemoteDoc, RemoteStorageService } from './remote-storage-service';

type Row = Record<string, any>;

// version = the updated_at already on the server; NULL = never sent;
// RESTORED = brought back from a backup, so it wins over a deletion
const RESTORED = -1;

// Garments come before the outfits that use them
const TABLES: { table: 'palette' | 'garment' | 'outfit'; name: Collection }[] = [
  { table: 'palette', name: 'palettes' },
  { table: 'garment', name: 'garments' },
  { table: 'outfit', name: 'outfits' },
];

type Table = keyof typeof COLUMNS;

const COLUMNS = {
  palette: ['name', 'wada_volume', 'wada_id', 'created_at', 'updated_at'],
  garment: ['name', 'category', 'material', 'created_at', 'updated_at', 'archived_at'],
  outfit: ['name', 'created_at', 'updated_at'],
};

@Injectable({ providedIn: 'root' })
export class SyncService {
  private auth = inject(AuthService);
  private database = inject(DatabaseService);
  private remote = inject(RemoteStorageService);
  private photoKeys = inject(PhotoKeyService);

  readonly status = signal<'idle' | 'syncing' | 'error'>('idle');
  readonly lastSync = signal<number | null>(null);

  private running: Promise<boolean> | null = null;
  private again = false;

  // Syncs at login, when the app is opened again or the network returns,
  // and a few seconds after each change
  start(): void {
    effect(() => {
      if (this.auth.user()?.uid) untracked(() => this.sync());
    });
    effect((onCleanup) => {
      if (!this.database.changes()) return;
      const timer = setTimeout(() => this.sync(), 3000);
      onCleanup(() => clearTimeout(timer));
    });
    addEventListener('online', () => this.sync());
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) this.sync();
    });
  }

  // False if it could not complete. Calls made while it runs are served by one more round
  sync(): Promise<boolean> {
    if (this.running) {
      this.again = true;
      return this.running;
    }
    const uid = this.auth.user()?.uid;
    if (!uid) return Promise.resolve(false);

    this.running = (async () => {
      this.status.set('syncing');
      try {
        do {
          this.again = false;
          await this.claim(uid);
          // Download first, so that a deletion is known before sending
          const key = await this.photoKeys.current(uid);
          await this.pull(uid, key);
          await this.push(uid, key);
        } while (this.again);
        this.lastSync.set(Date.now());
        this.status.set('idle');
        return true;
      } catch (error) {
        console.error(error);
        this.status.set('error');
        return false;
      } finally {
        this.running = null;
      }
    })();
    return this.running;
  }

  // Removes the data from the account and keeps it on this device, as never synced
  async forget(uid: string): Promise<void> {
    await this.running;
    await this.remote.removeAll(uid);
    await this.database.transaction([
      ...TABLES.map(({ table }) => ({
        statement: `UPDATE ${table} SET user_id = NULL, version = NULL WHERE user_id = ?`,
        values: [uid],
      })),
      { statement: 'DELETE FROM sync_state WHERE user_id = ?', values: [uid] },
    ], true);
  }

  // Data created without an account now belongs to this one
  private async claim(uid: string): Promise<void> {
    await this.database.transaction(TABLES.map(({ table }) => ({
      statement: `UPDATE ${table} SET user_id = ? WHERE user_id IS NULL`,
      values: [uid],
    })), true);
  }

  private async pull(uid: string, key?: PhotoKey): Promise<void> {
    const [state] = await this.database.query<Row>(
      'SELECT cursor FROM sync_state WHERE user_id = ?', [uid]);
    const since: number = state?.['cursor'] ?? 0;
    let cursor = since;

    for (const { table, name } of TABLES) {
      const docs = await this.remote.changed(uid, name, since);
      const statements: Statement[] = [];
      for (const doc of docs) {
        statements.push(...await this.apply(uid, table, doc));
        cursor = Math.max(cursor, doc.syncedAt);
      }
      if (statements.length) await this.database.transaction(statements, true);
    }
    // Photos come after the garments they belong to
    if (key) cursor = Math.max(cursor, await this.pullPhotos(uid, key, since));
    if (cursor > since) {
      await this.database.transaction([{
        statement: 'INSERT OR REPLACE INTO sync_state (user_id, cursor) VALUES (?, ?)',
        values: [uid, cursor],
      }], true);
    }
  }

  // Returns the server time of the last photo read
  private async pullPhotos(uid: string, key: PhotoKey, since: number): Promise<number> {
    // The first time everything is exchanged, whatever was already read
    const docs = await this.remote.changed(uid, 'photos', key.ready ? since : 0);

    for (const { id, data } of docs) {
      // The first time nothing is removed from this device
      if (!key.ready && !data['data']) continue;

      const [garment] = await this.database.query<Row>(
        `SELECT g.version = g.updated_at AS clean, p.garment_id AS photo
         FROM garment g LEFT JOIN garment_photo p ON p.garment_id = g.id
         WHERE g.id = ? AND g.user_id = ? AND g.deleted_at IS NULL`, [id, uid]);
      // The first time a photo of this device wins, then a change not yet sent
      if (!garment || (key.ready ? !garment['clean'] : garment['photo'])) continue;

      const statements: Statement[] = [
        { statement: 'DELETE FROM garment_photo WHERE garment_id = ?', values: [id] }];
      if (data['data']) {
        try {
          const { photo, shades } = JSON.parse(await decrypt(key.key, data['data'] as string, id));
          statements.push({
            statement: 'INSERT INTO garment_photo (garment_id, data, shades) VALUES (?, ?, ?)',
            values: [id, photo, shades],
          });
        } catch (error) {
          console.error(error); // unreadable: keep what is here
          continue;
        }
      }
      await this.database.transaction(statements, true);
    }

    if (!key.ready) {
      const local = await this.database.query<Row>(
        `SELECT g.id FROM garment g JOIN garment_photo p ON p.garment_id = g.id
         WHERE g.user_id = ? AND g.deleted_at IS NULL`, [uid]);
      for (const { id } of local) await this.sendPhoto(uid, id, key);
      await this.photoKeys.markReady(uid, key);
    }
    return Math.max(0, ...docs.map((doc) => doc.syncedAt));
  }

  // Encrypted on this device; without a key it only removes the online copy
  private async sendPhoto(uid: string, id: string, key?: PhotoKey): Promise<void> {
    const [row] = key
      ? await this.database.query<Row>('SELECT data, shades FROM garment_photo WHERE garment_id = ?', [id])
      : [];
    const data = row
      ? await encrypt(key!.key, JSON.stringify({ photo: row['data'], shades: row['shades'] }), id)
      : null;
    await this.remote.put(uid, 'photos', id, { data });
  }

  // The statements that bring one document into the local database
  private async apply(uid: string, table: Table, { id, data }: RemoteDoc)
    : Promise<Statement[]> {
    const [local] = await this.database.query<Row>(
      `SELECT user_id, updated_at, version FROM ${table} WHERE id = ?`, [id]);
    if (local && local['user_id'] !== uid) return []; // belongs to another account

    if (data['deleted_at']) {
      // Deletions win over changes not yet sent
      if (!local || local['version'] === RESTORED) return [];
      return [{
        statement: `UPDATE ${table} SET deleted_at = ?, updated_at = ?, version = ? WHERE id = ?`,
        values: [data['deleted_at'], data['updated_at'], data['updated_at'], id],
      }];
    }
    // A local change not yet sent will reach the server later, so it wins
    if (local && local['version'] !== local['updated_at']) return [];

    const columns = COLUMNS[table];
    const values = columns.map((column) => data[column] ?? null);
    const parent: Statement = local
      ? {
          statement: `UPDATE ${table} SET ${columns.map((c) => `${c} = ?`).join(', ')},
            deleted_at = NULL, version = ? WHERE id = ?`,
          values: [...values, data['updated_at'], id],
        }
      : {
          statement: `INSERT INTO ${table} (id, user_id, ${columns.join(', ')}, version)
            VALUES (?, ?, ${columns.map(() => '?').join(', ')}, ?)`,
          values: [id, uid, ...values, data['updated_at']],
        };
    return [parent, ...await this.children(table, id, data)];
  }

  // Colors and garments are replaced as a whole; photos travel on their own
  private async children(table: Table, id: string, data: Row): Promise<Statement[]> {
    const clear = (child: string, key: string) =>
      ({ statement: `DELETE FROM ${child} WHERE ${key} = ?`, values: [id] });

    if (table === 'palette') {
      return [clear('palette_color', 'palette_id'), ...(data['colors'] as Row[]).map((c, position) => ({
        statement: 'INSERT INTO palette_color (palette_id, position, hex, proportion) VALUES (?, ?, ?, ?)',
        values: [id, position, c['hex'], c['proportion'] ?? null],
      }))];
    }
    if (table === 'garment') {
      const colors = (data['colors'] as Row[]).map((c, position) => {
        const { L, a, b } = hexToLab(c['hex']);
        return {
          statement: `INSERT INTO garment_color
            (garment_id, position, hex, lab_l, lab_a, lab_b, weight, source)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          values: [id, position, c['hex'], L, a, b, c['weight'], c['source']],
        };
      });
      return [clear('garment_color', 'garment_id'), ...colors];
    }
    // Only the garments that exist here: the database requires it
    const known = new Set(
      (await this.database.query<Row>('SELECT id FROM garment')).map((row) => row['id']));
    return [clear('outfit_garment', 'outfit_id'),
      ...(data['garments'] as string[]).filter((g) => known.has(g)).map((garment, position) => ({
        statement: 'INSERT INTO outfit_garment (outfit_id, garment_id, position) VALUES (?, ?, ?)',
        values: [id, garment, position],
      }))];
  }

  private async push(uid: string, key?: PhotoKey): Promise<void> {
    for (const { table, name } of TABLES) {
      const rows = await this.database.query<Row>(
        `SELECT id, deleted_at, ${COLUMNS[table].join(', ')} FROM ${table}
         WHERE user_id = ? AND (version IS NULL OR version <> updated_at)`, [uid]);
      for (const { id, deleted_at, ...row } of rows) {
        const data = deleted_at
          ? { deleted_at, updated_at: row['updated_at'] } // the content is not kept
          : { ...row, deleted_at: null, ...await this.content(table, id) };
        await this.remote.put(uid, name, id, data);
        // A deleted garment loses its online photo even if this device does not sync them
        if (table === 'garment' && (key || deleted_at)) {
          await this.sendPhoto(uid, id, deleted_at ? undefined : key);
        }
        // If it changed in the meantime, updated_at differs and it is sent again
        await this.database.transaction([{
          statement: `UPDATE ${table} SET version = ? WHERE id = ?`,
          values: [row['updated_at'], id],
        }], true);
      }
    }
  }

  private async content(table: Table, id: string): Promise<Row> {
    if (table === 'palette') {
      return { colors: await this.database.query<Row>(
        'SELECT hex, proportion FROM palette_color WHERE palette_id = ? ORDER BY position', [id]) };
    }
    if (table === 'garment') {
      const colors = await this.database.query<Row>(
        'SELECT hex, weight, source FROM garment_color WHERE garment_id = ? ORDER BY position', [id]);
      return { colors };
    }
    const links = await this.database.query<Row>(
      'SELECT garment_id FROM outfit_garment WHERE outfit_id = ? ORDER BY position', [id]);
    return { garments: links.map((l) => l['garment_id']) };
  }
}