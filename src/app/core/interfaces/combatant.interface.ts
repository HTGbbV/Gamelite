import type { DieId, CombatantKind } from './dice.interface';

/** Campos comunes a cualquier unidad que participa en combate. */
export interface Combatant {
  readonly instanceId: string;
  readonly kind: CombatantKind;
  readonly name: string;
  readonly maxHp: number;
  currentHp: number;
  /** Daño natural: se añade después de aplicar la defensa. */
  baseDamage: number;
  attackDie: DieId;
  defenseDie: DieId;
}
