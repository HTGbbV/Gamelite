import type { DieId } from './dice.interface';
import type { Combatant } from './combatant.interface';

export interface HeroTemplate {
  readonly id: string;
  readonly name: string;
  readonly maxHp: number;
  readonly baseDamage: number;
  readonly strength: number;
}

export interface HeroInstance extends Combatant {
  readonly kind: 'hero';
  readonly templateId: string;
  level: number;
  /** Atributo de progresión del héroe; su efecto en combate queda por definir. */
  strength: number;
  /** Dados que este héroe ha conseguido y puede equipar. */
  ownedDice: DieId[];
}
