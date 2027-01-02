// End-to-end encryption of the photos: AES-GCM with a key derived from the password (PBKDF2).
// Neither the password nor the key ever leaves the device

const ITERATIONS = 600_000;

export function randomSalt(): string {
  return toBase64(crypto.getRandomValues(new Uint8Array(16)));
}

// The key cannot be exported, not even by the app
export async function deriveKey(password: string, salt: string): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(password.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: fromBase64(salt), iterations: ITERATIONS },
    material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

// `context` ties the text to its place: it cannot be moved to another garment
export async function encrypt(key: CryptoKey, text: string, context: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12)); // new for every message
  const data = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(context) },
    key, new TextEncoder().encode(text));
  return `${toBase64(iv)}.${toBase64(new Uint8Array(data))}`;
}

// Fails with a wrong key, a wrong context or altered data
export async function decrypt(key: CryptoKey, message: string, context: string): Promise<string> {
  const [iv, data] = message.split('.').map(fromBase64);
  const text = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(context) }, key, data);
  return new TextDecoder().decode(text);
}

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  // In chunks: a photo is too long to be passed as arguments all at once
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

function fromBase64(text: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
}