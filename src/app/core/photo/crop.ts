// The square cut from a photo: its center in image pixels and the zoom (1 = as large as possible)
export interface Crop {
  x: number;
  y: number;
  zoom: number;
}

export interface Size {
  width: number;
  height: number;
}

export const MAX_ZOOM = 8;

export function cropSide(image: Size, crop: Crop): number {
  return Math.min(image.width, image.height) / crop.zoom;
}

// Keeps the zoom in range and the square inside the photo
export function clampCrop(image: Size, { x, y, zoom }: Crop): Crop {
  const z = Math.min(MAX_ZOOM, Math.max(1, zoom));
  const half = cropSide(image, { x, y, zoom: z }) / 2;
  const clamp = (v: number, max: number) => Math.min(max - half, Math.max(half, v));
  return { x: clamp(x, image.width), y: clamp(y, image.height), zoom: z };
}

export function centerCrop(image: Size): Crop {
  return { x: image.width / 2, y: image.height / 2, zoom: 1 };
}

// Zooms by `factor` and moves: the image point under `from` goes under `to`.
// Points are fractions of the square on screen, from 0 to 1
export function transformCrop(
  image: Size, crop: Crop, from: [number, number], to: [number, number], factor = 1,
): Crop {
  const zoom = Math.min(MAX_ZOOM, Math.max(1, crop.zoom * factor));
  const before = cropSide(image, crop);
  const after = cropSide(image, { ...crop, zoom });
  return clampCrop(image, {
    x: crop.x + (from[0] - 0.5) * before - (to[0] - 0.5) * after,
    y: crop.y + (from[1] - 0.5) * before - (to[1] - 0.5) * after,
    zoom,
  });
}