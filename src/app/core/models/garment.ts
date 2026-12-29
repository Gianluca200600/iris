export const CATEGORIES = [
  'top', 'knitwear', 'trousers', 'outerwear', 'dress', 'shoes', 'accessory',
] as const;

export const MATERIALS = [
  'cotton', 'linen', 'wool', 'silk', 'denim', 'leather', 'synthetic', 'other',
] as const;

export type Category = (typeof CATEGORIES)[number];
export type Material = (typeof MATERIALS)[number];

export interface GarmentColor {
  hex: string;
  weight: number; // share of the garment surface, in (0, 1]
  source: 'auto' | 'manual';
}

// What the user fills in
export interface GarmentDraft {
  name: string;
  category: Category;
  material: Material | null;
  colors: GarmentColor[]; // the first one is the main color
}

export interface Garment extends GarmentDraft {
  id: string;
  archived: boolean;
}