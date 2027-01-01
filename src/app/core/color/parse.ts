// "#ff7a59", "FF7A59" or the short form "f00" -> "#FF7A59"; null if it is not a color
export function parseHex(text: string): string | null {
  const digits = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text.trim())?.[1];
  if (!digits) return null;
  const full = digits.length === 3 ? [...digits].map((d) => d + d).join('') : digits;
  return `#${full.toUpperCase()}`;
}

// Three integers from 0 to 255 written as text; null if one is missing or out of range
export function parseRgb(r: string, g: string, b: string): string | null {
  const channels = [r, g, b].map((text) => (/^\d{1,3}$/.test(text.trim()) ? Number(text) : NaN));
  if (!channels.every((c) => c <= 255)) return null;
  return `#${channels.map((c) => c.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}