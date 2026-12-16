import type { DieId } from './dice.interface';
import type { Combatant } from './combatant.interface';

export interface CompanionInstance extends Combatant {
  readonly kind: 'companion';
  readonly sourceEnemyId: string;
  /** Los compañeros no suben de nivel mediante el sistema de héroes. */
  readonly level: 1;
  ownedDice: DieId[];
}
