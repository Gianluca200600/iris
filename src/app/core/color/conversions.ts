export type Vec = readonly [number, number, number];

export interface Lab {
    L: number; // Lightness
    a: number; // green–red opponent colors
    b: number; // blue-yellow opponent colors
}

// Conversion: HEX -> sRGB
export function hexToRgb(hex: string): Vec {

    const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  
    if (!match) 
        throw new Error(`HEX non valido: ${hex}`);
  
    const n = parseInt(match[1], 16);
    return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];

}

// Conversion: sRGB -> linearRGB
export function toLinear(v: number): number {

    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;

}

// Conversion: linearRGB -> XYZ 
const M: readonly Vec[] = 
[
    [0.4124564, 0.3575761, 0.1804375],
    [0.2126729, 0.7151522, 0.072175],
    [0.0193339, 0.119192, 0.9503041],
]; // conversion matrix

const WHITE = M.map(([r,g,b]) => r+g+b); // white [1,1,1]

export function linearToXYZ([r,g,b]: Vec): Vec {

    const row = ([x,y,z]: Vec) => x*r + y*g + z*b;
    return [row(M[0]), row(M[1]), row(M[2])];

}

// Conversion: XYZ -> Lab
const DELTA = 6 / 29;

function f(t: number): number {
    return t > DELTA ** 3 ? Math.cbrt(t) : t / (3 * DELTA ** 2) + 4 / 29;
} // f function calculation

export function xyzToLab([x,y,z]: Vec): Lab {

    const fx = f(x / WHITE[0]);
    const fy = f(y / WHITE[0]);
    const fz = f(z / WHITE[0]);

    return {
        L: 116*fy - 16,
        a: 500*(fx - fy),
        b: 200*(fy - fz)
    };

}

// Conversion: HEX -> Lab
export function hexToLab(hex: string): Lab {

    const [r,g,b] = hexToRgb(hex);
    return xyzToLab(linearToXYZ([toLinear(r), toLinear(g), toLinear(b)]));

}
