import { inject, Injectable, signal } from '@angular/core';
import { decrypt, deriveKey, encrypt, randomSalt } from '../crypto/photo-crypto';
import { KeyStoreService, PhotoKey } from './key-store-service';
import { RemoteStorageService } from './remote-storage-service';

export class WrongPassword extends Error {}

const CHECK = 'iris'; // encrypted on the server to recognize the right password

// Turns the sync of the photos on and off: it is on when this device has the key
@Injectable({ providedIn: 'root' })
export class PhotoKeyService {
  private remote = inject(RemoteStorageService);
  private store = inject(KeyStoreService);

  readonly enabled = signal(false);

  // True if a password was already chosen for this account, maybe on another device
  async hasPassword(uid: string): Promise<boolean> {
    return !!(await this.remote.getKeyInfo(uid));
  }

  // The first time it chooses the password, then it checks it
  async enable(uid: string, password: string): Promise<void> {
    const info = await this.remote.getKeyInfo(uid);
    const salt = info?.salt ?? randomSalt();
    const key = await deriveKey(password, salt);
    if (info) {
      const check = await decrypt(key, info.check, CHECK).catch(() => null);
      if (check !== CHECK) throw new WrongPassword();
    } else {
      await this.remote.setKeyInfo(uid, { salt, check: await encrypt(key, CHECK, CHECK) });
    }
    await this.store.set(uid, { key, salt, ready: false });
    this.enabled.set(true);
  }

  // The key to use now. It is dropped if the password was changed or removed elsewhere
  async current(uid: string): Promise<PhotoKey | undefined> {
    const saved = await this.store.get(uid);
    if (saved && (await this.remote.getKeyInfo(uid))?.salt !== saved.salt) {
      await this.forget(uid);
      return undefined;
    }
    this.enabled.set(!!saved);
    return saved;
  }

  async refresh(uid: string): Promise<void> {
    this.enabled.set(!!(await this.store.get(uid)));
  }

  markReady(uid: string, key: PhotoKey): Promise<void> {
    return this.store.set(uid, { ...key, ready: true });
  }

  // Only this device stops syncing the photos
  async forget(uid: string): Promise<void> {
    await this.store.delete(uid);
    this.enabled.set(false);
  }

  // The online copies and the password are removed, for every device
  async removeOnline(uid: string): Promise<void> {
    await this.remote.removePhotos(uid);
    await this.forget(uid);
  }
}