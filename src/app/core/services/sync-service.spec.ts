import { TestBed } from '@angular/core/testing';
import initSqlJs, { Database, SqlJsStatic } from 'sql.js';
import { MIGRATIONS } from '../db/schema';
import { AuthService } from './auth-service';
import { DatabaseService, Statement } from './database-service';
import { OutfitService } from './outfit-service';
import { PaletteService } from './palette-service';
import { RemoteDoc, RemoteStorageService } from './remote-storage-service';
import { SyncService } from './sync-service';
import { WardrobeService } from './wardrobe-service';

// A real SQLite database in memory, with the app's schema
function memoryDatabase(SQL: SqlJsStatic) {
  const db: Database = new SQL.Database();
  db.run('PRAGMA foreign_keys = ON');
  for (const { statements } of MIGRATIONS) statements.forEach((s) => db.run(s));
  return {
    async query(sql: string, values: any[] = []) {
      const statement = db.prepare(sql);
      statement.bind(values);
      const rows = [];
      while (statement.step()) rows.push(statement.getAsObject());
      statement.free();
      return rows;
    },
    async transaction(statements: Statement[]) {
      statements.forEach(({ statement, values }) => db.run(statement, values as any[]));
    },
  };
}

// The server, shared by the devices
function memoryServer() {
  const docs = new Map<string, RemoteDoc>();
  let clock = 0;
  return {
    async changed(uid: string, name: string, since: number) {
      return [...docs].filter(([key, d]) => key.startsWith(`${uid}/${name}/`) && d.syncedAt > since)
        .map(([, d]) => structuredClone(d));
    },
    async put(uid: string, name: string, id: string, data: object) {
      docs.set(`${uid}/${name}/${id}`,
        structuredClone({ id, data: data as Record<string, unknown>, syncedAt: ++clock }));
    },
  };
}

describe('SyncService', () => {
  let SQL: SqlJsStatic;
  let server: ReturnType<typeof memoryServer>;

  beforeAll(async () => (SQL = await initSqlJs()));
  beforeEach(() => (server = memoryServer()));

  function device() {
    const database = memoryDatabase(SQL);
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        { provide: DatabaseService, useValue: database },
        { provide: RemoteStorageService, useValue: server },
        { provide: AuthService, useValue: { user: () => ({ uid: 'u1' }) } },
      ],
    });
    return {
      sync: TestBed.inject(SyncService),
      wardrobe: TestBed.inject(WardrobeService),
      outfits: TestBed.inject(OutfitService),
      palettes: TestBed.inject(PaletteService),
    };
  }

  const draft = {
    name: 'Shirt', category: 'top' as const, material: null,
    colors: [{ hex: '#AA0000', weight: 1, source: 'auto' as const }],
    photo: 'data:image/jpeg;base64,AAAA',
  };
  const wait = () => new Promise((resolve) => setTimeout(resolve, 3));

  it('copies everything to a second device', async () => {
    const phone = device();
    const id = await phone.wardrobe.create(draft);
    await phone.outfits.create({ name: 'Monday', garmentIds: [id] });
    await phone.palettes.create('Sea', ['#001122', '#334455']);
    expect(await phone.sync.sync()).toBe(true);

    const tablet = device();
    expect(await tablet.sync.sync()).toBe(true);
    expect((await tablet.wardrobe.get(id))?.photo).toBe(draft.photo);
    expect((await tablet.outfits.list())[0].garments[0].name).toBe('Shirt');
    expect((await tablet.palettes.list())[0].colors).toEqual(['#001122', '#334455']);
  });

  it('keeps the last change that reaches the server', async () => {
    const phone = device();
    const tablet = device();
    const id = await phone.wardrobe.create(draft);
    await phone.sync.sync();
    await tablet.sync.sync();

    await wait();
    await tablet.wardrobe.update(id, { ...draft, name: 'From the tablet' });
    await phone.wardrobe.update(id, { ...draft, name: 'From the phone' });
    await phone.sync.sync();
    await tablet.sync.sync(); // arrives later
    await phone.sync.sync();
    expect((await phone.wardrobe.get(id))?.name).toBe('From the tablet');
  });

  it('lets a deletion win over a change', async () => {
    const phone = device();
    const tablet = device();
    const id = await phone.wardrobe.create(draft);
    await phone.sync.sync();
    await tablet.sync.sync();

    await wait();
    await phone.wardrobe.remove(id);
    await tablet.wardrobe.update(id, { ...draft, name: 'Too late' });
    await phone.sync.sync();
    await tablet.sync.sync();
    expect(await tablet.wardrobe.get(id)).toBeUndefined();
    await phone.sync.sync();
    expect(await phone.wardrobe.get(id)).toBeUndefined();
  });

  it('reports a failure and keeps the changes for later', async () => {
    const phone = device();
    await phone.wardrobe.create(draft);
    const put = server.put;
    server.put = () => Promise.reject(new Error('offline'));
    expect(await phone.sync.sync()).toBe(false);
    expect(phone.sync.status()).toBe('error');

    server.put = put;
    expect(await phone.sync.sync()).toBe(true);
    const tablet = device();
    await tablet.sync.sync();
    expect((await tablet.wardrobe.list()).length).toBe(1);
  });
});