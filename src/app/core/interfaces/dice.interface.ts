/** Dados coleccionables y reglas de tirada del juego. */
export type DieId = 'd3' | 'd6' | 'd12' | 'd20' | string;
export type CombatantKind = 'hero' | 'companion' | 'enemy';

export interface ExtraRollRule {
  /** Probabilidad de activar la tirada extra (0..1). */
  readonly chance: number;
  readonly dieId: DieId;
  /** Número máximo de tiradas extra encadenadas. */
  readonly maxExtraRolls: number;
  /** Si true, la tirada extra no puede activar otra tirada extra. */
  readonly noChain: boolean;
}

export interface DieDefinition {
  readonly id: DieId;
  readonly name: string;
  readonly faces: readonly number[];
  readonly extraRoll?: ExtraRollRule;
}

export interface DieRollResult {
  readonly dieId: DieId;
  readonly rolls: readonly number[];
  readonly total: number;
  readonly extraRolls: readonly number[];
}

export interface DamageResolution {
  readonly attackRoll: number;
  readonly baseDamage: number;
  readonly defenseRoll: number;
  readonly defenseDieId: DieId;
  readonly rawDamage: number;
  readonly preventedDamage: number;
  readonly finalDamage: number;
  readonly fullyBlocked: boolean;
  readonly reason: string;
}

/** Tipos heredados del sistema D&D anterior; ModifierService los conserva por compatibilidad. */
export interface DiceExpression {
  readonly dice: number;
  readonly sides: number;
  readonly bonus: number;
}
export type RollKind = 'attack' | 'damage' | 'initiative';
export type ModifierDuration = 'permanent' | 'combat' | 'oneRoll';
export interface RollModifier {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly appliesTo: readonly RollKind[];
  readonly duration: ModifierDuration;
  readonly flatBonus?: number;
  readonly bonusDice?: DiceExpression;
  readonly mode?: 'advantage' | 'disadvantage';
}
