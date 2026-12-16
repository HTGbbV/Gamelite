import { Injectable } from '@angular/core';

import modifiersData from '../data/modifiers.json';
import type { RollModifier } from '../interfaces/dice.interface';

@Injectable({ providedIn: 'root' })
export class ModifierService {
  private readonly modifiers = new Map<string, RollModifier>(
    (modifiersData as RollModifier[]).map((m) => [m.id, m]),
  );

  get(id: string): RollModifier {
    const modifier = this.modifiers.get(id);
    if (!modifier) {
      throw new Error(`Modificador desconocido: ${id}`);
    }
    return modifier;
  }

  getMany(ids: readonly string[]): RollModifier[] {
    return ids.map((id) => this.get(id));
  }
}