// Conversion: hsv -> HEX 
// h ∈ [0, 360), s ∈ [0,1], v ∈ [0,1]
export function hsvToHex(h: number, s:number, v: number): string {

    const channel = (n: number) => {

        const k = (n + h/60) % 6;
        const value = v * (1 - s*Math.max(0, Math.min(k, 4-k, 1)));

        return Math.round(value*255).toString(16).padStart(2, '0');

    };

    return `#${channel(5)}${channel(3)}${channel(1)}`.toUpperCase();

}