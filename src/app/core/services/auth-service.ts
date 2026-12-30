import { Injectable, signal } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import type { Auth, User } from 'firebase/auth';
import { firebaseConfig } from '../../../environments/firebase.config';
import { Account } from '../models/account';

const MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/wrong-password': 'Wrong password.',
  'auth/email-already-in-use': 'There is already an account with this email.',
  'auth/invalid-email': 'This email address is not valid.',
  'auth/weak-password': 'The password is too weak.',
  'auth/too-many-requests': 'Too many attempts. Try again later.',
  'auth/network-request-failed': 'No connection. Check your network and try again.',
};

// Empty when the user just closed the sign-in window: nothing to report
export function authMessage(error: unknown): string {
  const { code = '', message = '' } = (error ?? {}) as { code?: string; message?: string };
  if (/popup-closed|cancelled-popup|cancell?ed/i.test(`${code} ${message}`)) return '';
  return MESSAGES[code] ?? 'Something went wrong. Try again.';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  // False until the Firebase configuration is filled in
  readonly configured = !!firebaseConfig.apiKey;
  readonly user = signal<Account | null>(null);

  private auth?: Auth;
  // Resolves once the saved session, if any, has been restored
  readonly ready: Promise<void> = this.configured ? this.init() : Promise.resolve();

  async register(name: string, email: string, password: string): Promise<void> {
    const { sdk, auth } = await this.firebase();
    const { user } = await sdk.createUserWithEmailAndPassword(auth, email, password);
    await sdk.updateProfile(user, { displayName: name });
    this.apply(user);
    // The account works even if the message cannot be sent: it can be sent again
    await sdk.sendEmailVerification(user).catch((error) => console.error(error));
  }

  async login(email: string, password: string): Promise<void> {
    const { sdk, auth } = await this.firebase();
    const { user } = await sdk.signInWithEmailAndPassword(auth, email, password);
    this.apply(user);
  }

  async loginWithGoogle(): Promise<void> {
    const { sdk, auth } = await this.firebase();
    const { user } = Capacitor.isNativePlatform()
      ? await sdk.signInWithCredential(auth, await this.googleCredential(sdk))
      : await sdk.signInWithPopup(auth, new sdk.GoogleAuthProvider(), sdk.browserPopupRedirectResolver);
    this.apply(user);
  }

  async logout(): Promise<void> {
    const { sdk, auth } = await this.firebase();
    await sdk.signOut(auth);
    if (Capacitor.isNativePlatform()) {
      // So that the next Google login asks which account to use
      const { FirebaseAuthentication } = await import('@capacitor-firebase/authentication');
      await FirebaseAuthentication.signOut().catch((error) => console.error(error));
    }
    this.user.set(null);
  }

  async resetPassword(email: string): Promise<void> {
    const { sdk, auth } = await this.firebase();
    await sdk.sendPasswordResetEmail(auth, email);
  }

  async sendVerification(): Promise<void> {
    const { sdk, auth } = await this.firebase();
    await sdk.sendEmailVerification(auth.currentUser!);
  }

  // Deleting requires a recent login, so the user is asked to prove who they are again.
  // `beforeDelete` runs while the user can still access their data
  async deleteAccount(password: string, beforeDelete: () => Promise<void>): Promise<void> {
    const { sdk, auth } = await this.firebase();
    const user = auth.currentUser!;
    if (this.user()?.provider === 'password') {
      const credential = sdk.EmailAuthProvider.credential(user.email!, password);
      await sdk.reauthenticateWithCredential(user, credential);
    } else if (Capacitor.isNativePlatform()) {
      await sdk.reauthenticateWithCredential(user, await this.googleCredential(sdk));
    } else {
      await sdk.reauthenticateWithPopup(user, new sdk.GoogleAuthProvider(), sdk.browserPopupRedirectResolver);
    }
    await beforeDelete();
    await sdk.deleteUser(user);
    this.user.set(null);
  }

  // Android does not allow Google's web popup inside an app: the native window is used
  private async googleCredential(sdk: typeof import('firebase/auth')) {
    const { FirebaseAuthentication } = await import('@capacitor-firebase/authentication');
    const result = await FirebaseAuthentication.signInWithGoogle();
    return sdk.GoogleAuthProvider.credential(result.credential?.idToken);
  }

  private async firebase() {
    if (!this.configured) throw new Error('Firebase is not configured');
    await this.ready;
    return { sdk: await import('firebase/auth'), auth: this.auth! };
  }

  // The SDK is loaded only when needed, to keep the app start light
  private async init(): Promise<void> {
    const [{ initializeApp }, sdk] = await Promise.all([
      import('firebase/app'), import('firebase/auth'),
    ]);
    // initializeAuth without popups also works inside the Android WebView
    this.auth = sdk.initializeAuth(initializeApp(firebaseConfig), {
      persistence: [sdk.indexedDBLocalPersistence, sdk.browserLocalPersistence],
    });
    sdk.onAuthStateChanged(this.auth, (user) => this.apply(user));
    await this.auth.authStateReady();
  }

  private apply(user: User | null) {
    this.user.set(user && {
      uid: user.uid,
      email: user.email ?? '',
      name: user.displayName ?? '',
      verified: user.emailVerified,
      provider: user.providerData.some((p) => p.providerId === 'password') ? 'password' : 'google',
    });
  }
}