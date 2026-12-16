import { Injectable } from '@angular/core';

import type { DieId } from '../interfaces/dice.interface';
import type { HeroInstance, HeroTemplate } from '../interfaces/hero.interface';

@Injectable({ providedIn: 'root' })
export class HeroService {
  private nextInstanceId = 0;

  /** Crea tanto al héroe inicial como al héroe recibido tras derrotar a un jefe. */
  create(template: HeroTemplate): HeroInstance {
    return {
      ...template,
      kind: 'hero',
      templateId: template.id,
      instanceId: `hero-${++this.nextInstanceId}`,
      currentHp: template.maxHp,
      level: 1,
      attackDie: 'd6',
      defenseDie: 'd6',
      ownedDice: ['d3', 'd6'],
    };
  }

  /** Cada nivel aumenta el daño natural y la fuerza en un punto. */
  levelUp(hero: HeroInstance, levels = 1): HeroInstance {
    if (!Number.isInteger(levels) || levels < 1) {
      throw new Error('Los niveles deben ser un entero positivo');
    }
    return {
      ...hero,
      level: hero.level + levels,
      baseDamage: hero.baseDamage + levels,
      strength: hero.strength + levels,
    };
  }

  addDie(hero: HeroInstance, dieId: DieId): HeroInstance {
    if (!['d3', 'd6', 'd12', 'd20'].includes(dieId)) {
      throw new Error(`El dado ${dieId} no es coleccionable por el jugador`);
    }
    if (hero.ownedDice.includes(dieId)) return hero;
    return { ...hero, ownedDice: [...hero.ownedDice, dieId] };
  }

  equipDice(hero: HeroInstance, attackDie: DieId, defenseDie: DieId, stage: number): HeroInstance {
    this.assertOwnedAndUnlocked(hero.ownedDice, attackDie, stage);
    this.assertOwnedAndUnlocked(hero.ownedDice, defenseDie, stage);
    return { ...hero, attackDie, defenseDie };
  }

  private assertOwnedAndUnlocked(owned: readonly DieId[], dieId: DieId, stage: number): void {
    if (!owned.includes(dieId)) throw new Error(`El héroe no posee el dado ${dieId}`);
    if (dieId === 'd12' && stage < 3) throw new Error('El d12 se desbloquea en la stage 3');
    if (dieId === 'd20' && stage < 4) throw new Error('El d20 se desbloquea en la stage 4');
  }
}
