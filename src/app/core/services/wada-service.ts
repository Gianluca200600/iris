import { Injectable } from '@angular/core';
import { combination, kNearest, prepare, WadaColor } from '../color/wada';

@Injectable({ providedIn: 'root' })
export class WadaService {

    private cache?: Promise<WadaColor[]>;
    
    // Only load datasetthe first time
    colors(): Promise<WadaColor[]> {
        return (this.cache ??= import('dictionary-of-colour-combinations')
        .then((m) => prepare(m.default)));
    }

    async nearest(hex: string, k = 3) {
        return kNearest(await this.colors(), hex, k);
    }

    async combination(id: number) {
        return combination(await this.colors(), id);
    }

}