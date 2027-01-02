import { decrypt, deriveKey, encrypt, randomSalt } from './photo-crypto';

describe('photo encryption', () => {
  it('gives the text back only with the same password and context', async () => {
    const salt = randomSalt();
    const key = await deriveKey('correct horse', salt);
    const message = await encrypt(key, 'a photo', 'garment-1');
    expect(message).not.toContain('a photo');
    expect(await decrypt(key, message, 'garment-1')).toBe('a photo');
    await expect(decrypt(key, message, 'garment-2')).rejects.toThrow();
    const other = await deriveKey('wrong horse', salt);
    await expect(decrypt(other, message, 'garment-1')).rejects.toThrow();
  });
});