import { inject, Injectable } from '@angular/core';
import { AuthService } from './auth-service';

export type Collection = 'palettes' | 'garments' | 'outfits' | 'photos';

// What is needed to check the photo password. It does not allow to find it
export interface KeyInfo {
  salt: string;
  check: string;
}

export interface RemoteDoc {
  id: string;
  data: Record<string, unknown>;
  syncedAt: number; // server time of the last write
}

// Firestore, one document for each palette, garment or outfit: users/{uid}/{collection}/{id}
@Injectable({ providedIn: 'root' })
export class RemoteStorageService {
  private auth = inject(AuthService);

  // The documents written after `since`
  async changed(uid: string, name: Collection, since: number): Promise<RemoteDoc[]> {
    const { sdk, db } = await this.firestore();
    const result = await this.limit(sdk.getDocs(sdk.query(
      sdk.collection(db, 'users', uid, name),
      sdk.where('syncedAt', '>', sdk.Timestamp.fromMillis(since)),
    )));
    return result.docs.map((doc) => {
      const data = doc.data();
      return { id: doc.id, data, syncedAt: data['syncedAt'].toMillis() };
    });
  }

  async put(uid: string, name: Collection, id: string, data: object): Promise<void> {
    const { sdk, db } = await this.firestore();
    await this.limit(sdk.setDoc(
      sdk.doc(db, 'users', uid, name, id), { ...data, syncedAt: sdk.serverTimestamp() }));
  }

  async removeAll(uid: string): Promise<void> {
    const { sdk, db } = await this.firestore();
    for (const name of ['outfits', 'garments', 'palettes']) await this.clear(uid, name);
    await this.removePhotos(uid);
  }

  async removePhotos(uid: string): Promise<void> {
    await this.clear(uid, 'photos');
    const { sdk, db } = await this.firestore();
    await this.limit(sdk.deleteDoc(sdk.doc(db, 'users', uid, 'private', 'photos')));
  }

  async getKeyInfo(uid: string): Promise<KeyInfo | undefined> {
    const { sdk, db } = await this.firestore();
    const doc = await this.limit(sdk.getDoc(sdk.doc(db, 'users', uid, 'private', 'photos')));
    return doc.data() as KeyInfo | undefined;
  }

  async setKeyInfo(uid: string, info: KeyInfo): Promise<void> {
    const { sdk, db } = await this.firestore();
    await this.limit(sdk.setDoc(sdk.doc(db, 'users', uid, 'private', 'photos'), info));
  }

  private async clear(uid: string, name: string): Promise<void> {
    const { sdk, db } = await this.firestore();
    const result = await this.limit(sdk.getDocs(sdk.collection(db, 'users', uid, name)));
    for (const doc of result.docs) await this.limit(sdk.deleteDoc(doc.ref));
  }

  // The "lite" SDK is small and has no cache of its own: the local database is SQLite
  private async firestore() {
    await this.auth.ready;
    const [{ getApp }, sdk] = await Promise.all([
      import('firebase/app'), import('firebase/firestore/lite'),
    ]);
    return { sdk, db: sdk.getFirestore(getApp()) };
  }

  // Without a connection a request could wait forever
  private limit<T>(request: Promise<T>): Promise<T> {
    let timer: ReturnType<typeof setTimeout>;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('Request timed out')), 30_000);
    });
    return Promise.race([request, timeout]).finally(() => clearTimeout(timer));
  }
}