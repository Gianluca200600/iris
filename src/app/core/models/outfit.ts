import { Garment } from './garment';

export interface OutfitDraft {
  name: string;
  garmentIds: string[];
}

export interface Outfit {
  id: string;
  name: string;
  garments: Garment[]; // deleted garments are left out
}