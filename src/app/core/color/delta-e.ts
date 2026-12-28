import type { Lab } from './conversions';

const RAD = Math.PI / 180;
const cos = (deg: number) => Math.cos(deg * RAD);
const sin = (deg: number) => Math.sin(deg * RAD);

// Distanza euclidea in Lab: ΔE76
export function deltaE76(p: Lab, q: Lab): number {

    return Math.hypot(p.L - q.L, p.a - q.a, p.b - q.b);

}

// Distanza adattata alla percezione in LCh: ΔE00
function chroma(C: number): number {

    return Math.sqrt(C ** 7 / (C ** 7 + 25 ** 7) );

} // circa 0 per i grigi e 1 per i colori saturi

function hue(a: number, b: number): number {

    const h = Math.atan2(b,a) / RAD;
    return h < 0 ? h + 360 : h; 

}

export function deltaE00(p: Lab, q:Lab): number {

    /* Correzione per i grigi */
    const meanChroma = (Math.hypot(p.a, p.b) + Math.hypot(q.a, q.b)) / 2;
    const G = 0.5 * (1 - chroma(meanChroma));
    const a1 = (1 + G) * p.a;
    const a2 = (1 + G) * q.a;
    const c1 = Math.hypot(a1, p.b);
    const c2 = Math.hypot(a2, q.b);
    const h1 = hue(a1, p.b);
    const h2 = hue(a2, q.b);

    /* Differenze */
    const achromatic = c1 * c2 === 0;
    const diff = h2 - h1;

    let dh = achromatic ? 0 : diff;
    if (dh > 180)
        dh -= 360;
    if (dh < -180)
        dh += 360;

    const dL = q.L - p.L;
    const dC = c2 - c1;
    const dH = 2 * Math.sqrt(c1 * c2) * sin(dh / 2);

    /* Medie */
    const L = (p.L + q.L) / 2;
    const C = (c1 + c2) / 2;
    
    let h = h1 + h2;
    if (!achromatic) {
        if (Math.abs(diff) > 180)
            h += h < 360 ? 360 : -360;
        h /= 2;
    }

    // Pesi
    const T = 1 - 0.17 * cos(h - 30) + 0.24 * cos(2 * h) + 0.32 * cos(3 * h + 6) - 0.2 * cos(4 * h - 63);
    const SL = 1 + (0.015 * (L - 50) ** 2) / Math.sqrt(20 + (L - 50) ** 2);
    const SC = 1 + 0.045 * C;
    const SH = 1 + 0.015 * C * T;

    // Rotazione
    const theta = 30 * Math.exp(-(((h - 275) / 25) ** 2))
    const RT = -2 * chroma(C) * sin(2 * theta);

    // Return
    const x = dL / SL;
    const y = dC / SC;
    const z = dH / SH;
    return Math.sqrt(x * x + y * y + z * z + RT * y * z);

}