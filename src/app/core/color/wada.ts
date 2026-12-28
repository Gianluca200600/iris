import { hexToLab, Lab } from './conversions';
import { deltaE00 } from './delta-e';

export interface RawWadaColor {
    name: string;
    hex: string;
    combinations: number[];
}

export interface WadaColor extends RawWadaColor {
    lab: Lab;
}

// HEX -> Lab
export function prepare(raw: readonly RawWadaColor[]): WadaColor[] {

    return raw.map(
        ({name, hex, combinations}) => ({name, hex, combinations, lab: hexToLab(hex)})
    );

}

// 3-nearest neighbours, sort by distance
export function kNearest(colors: readonly WadaColor[], hex: string, k = 3) {

    const target = hexToLab(hex);
    return colors
        .map((color) => ({color, distance: deltaE00(target, color.lab)}))
        .sort((x, y) => x.distance - y.distance)
        .slice(0, k);

}

// Colors forming a combination
export function combination(colors: readonly WadaColor[], id: number) {

    return colors.filter((c) => c.combinations.includes(id));

}