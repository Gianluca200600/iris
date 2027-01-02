import { Injectable } from '@angular/core';

export interface PhotoKey {
  key: CryptoKey;
  salt: string; // tells which password the key comes from
  ready: boolean; // the first exchange of the photos is done
}

// Keeps the keys on this device, in IndexedDB, which can store a CryptoKey as it is
@Injectable({ providedIn: 'root' })
export class KeyStoreService {
  private readonly memory = new Map<string, PhotoKey>(); // where IndexedDB is missing (tests)

  async get(uid: string): Promise<PhotoKey | undefined> {
    if (typeof indexedDB === 'undefined') return this.memory.get(uid);
    return this.run('readonly', (store) => store.get(uid));
  }

  async set(uid: string, value: PhotoKey): Promise<void> {
    if (typeof indexedDB === 'undefined') this.memory.set(uid, value);
    else await this.run('readwrite', (store) => store.put(value, uid));
  }

  async delete(uid: string): Promise<void> {
    if (typeof indexedDB === 'undefined') this.memory.delete(uid);
    else await this.run('readwrite', (store) => store.delete(uid));
  }

  private async run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest): Promise<T> {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('iris-keys', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('keys');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      return await new Promise<T>((resolve, reject) => {
        const transaction = db.transaction('keys', mode);
        const request = action(transaction.objectStore('keys'));
        transaction.oncomplete = () => resolve(request.result as T);
        transaction.onerror = () => reject(transaction.error);
      });
    } finally {
      db.close();
    }
  }
}