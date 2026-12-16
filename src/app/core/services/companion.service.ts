import { Injectable } from '@angular/core';

import type { DieId } from '../interfaces/dice.interface';
import type { CompanionInstance } from '../interfaces/companion.interface';
import type { EnemyInstance } from '../interfaces/enemy.interface';

@Injectable({ providedIn: 'root' })
export class CompanionService {
  private nextInstanceId = 0;

  /** Recluta una copia del enemigo: conserva sus estadísticas, pero pasa al equipo del jugador. */
  recruit(enemy: EnemyInstance): CompanionInstance {
    return {
      instanceId: `companion-${++this.nextInstanceId}`,
      kind: 'companion',
      sourceEnemyId: enemy.id,
      name: enemy.name,
      maxHp: enemy.maxHp,
      currentHp: enemy.maxHp,
      baseDamage: enemy.baseDamage,
      attackDie: enemy.attackDie,
      defenseDie: enemy.defenseDie,
      level: 1,
      ownedDice: ['d3', 'd6'],
    };
  }

  equipDice(
    companion: CompanionInstance,
    attackDie: DieId,
    defenseDie: DieId,
    stage: number,
  ): CompanionInstance {
    this.assertAllowed(companion.ownedDice, attackDie, stage);
    this.assertAllowed(companion.ownedDice, defenseDie, stage);
    return { ...companion, attackDie, defenseDie };
  }

  addDie(companion: CompanionInstance, dieId: DieId): CompanionInstance {
    // El d12 es exclusivo de héroes; el d20 sí puede usarlo todo el equipo en stage 4.
    if (!['d3', 'd6', 'd12', 'd20'].includes(dieId)) {
      throw new Error(`El dado ${dieId} no es coleccionable por el jugador`);
    }
    if (dieId === 'd12') throw new Error('Los compañeros no pueden utilizar el d12');
    if (companion.ownedDice.includes(dieId)) return companion;
    return { ...companion, ownedDice: [...companion.ownedDice, dieId] };
  }

  private assertAllowed(owned: readonly DieId[], dieId: DieId, stage: number): void {
    if (!owned.includes(dieId)) throw new Error(`El compañero no posee el dado ${dieId}`);
    if (!['d3', 'd6', 'd12', 'd20'].includes(dieId)) {
      throw new Error(`El dado ${dieId} no es coleccionable por el jugador`);
    }
    if (dieId === 'd12') throw new Error('Los compañeros no pueden utilizar el d12');
    if (dieId === 'd20' && stage < 4) throw new Error('El d20 se desbloquea en la stage 4');
  }
}
