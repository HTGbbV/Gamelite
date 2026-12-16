import type { DieId } from './dice.interface';
import type { Combatant } from './combatant.interface';

export type EnemyTier = 1 | 2 | 3 | 4;

export interface EnemyTemplate {
  readonly id: string;
  readonly name: string;
  readonly creatureType: string;
  readonly tier: EnemyTier;
  readonly maxHp: number;
  /** Daño natural: se suma después de resolver la defensa. */
  readonly baseDamage: number;
  readonly attackDie: DieId;
  readonly defenseDie: DieId;
  readonly xpReward: number;
}

export interface EnemyInstance extends Combatant {
  readonly kind: 'enemy';
  readonly id: string;
  readonly creatureType: string;
  readonly tier: EnemyTier;
  readonly xpReward: number;
}
