// How far two colors look, from their CIEDE2000 distance. Each level ends where the next begins
export const LEVELS = [
  { below: 1, label: 'Virtually identical', range: 'under 1', meaning: 'The eye can hardly tell them apart.' },
  { below: 4, label: 'Very close', range: '1 – 3.9', meaning: 'A slight difference, seen side by side.' },
  { below: 8, label: 'Close', range: '4 – 7.9', meaning: 'Clearly two shades of the same color.' },
  { below: 13, label: 'Similar', range: '8 – 12.9', meaning: 'Same family, but visibly different.' },
  { below: Infinity, label: 'Distant', range: '13 or more', meaning: 'Two different colors.' },
];

// It classifies the distance as it is shown, with one decimal
export function closeness(distance: number): string {
  const shown = Math.round(distance * 10) / 10;
  return LEVELS.find((level) => shown < level.below)!.label;
}