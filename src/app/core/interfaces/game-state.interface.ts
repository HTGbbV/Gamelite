import type { CompanionInstance } from './companion.interface';
import type { EnemyInstance } from './enemy.interface';
import type { HeroInstance } from './hero.interface';

export type PartyMember = HeroInstance | CompanionInstance;
export type RunStatus = 'idle' | 'running' | 'won' | 'lost';
export type CombatStatus = 'active' | 'won' | 'lost';
export type BossTargetMode = 'random' | 'boss' | 'minions';

export interface CombatLogEntry {
  readonly round: number;
  readonly actorId: string;
  readonly actorName: string;
  readonly targetId: string;
  readonly targetName: string;
  readonly attackRoll: number;
  readonly attackRolls: readonly number[];
  readonly defenseRoll: number;
  readonly damage: number;
  readonly message: string;
}

export interface CombatState {
  readonly id: string;
  readonly round: number;
  readonly status: CombatStatus;
  readonly allies: readonly PartyMember[];
  readonly enemies: readonly EnemyInstance[];
  readonly bossInstanceId?: string;
  readonly targetMode: BossTargetMode;
  readonly log: readonly CombatLogEntry[];
  readonly xpAwarded: number;
}

export interface GameState {
  readonly status: RunStatus;
  readonly stage: 1 | 2 | 3 | 4;
  readonly party: readonly PartyMember[];
  readonly experience: number;
  readonly activeCombat: CombatState | null;
}
