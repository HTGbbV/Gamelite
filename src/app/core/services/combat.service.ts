import { Injectable } from '@angular/core';

import type { Combatant } from '../interfaces/combatant.interface';
import type { EnemyInstance } from '../interfaces/enemy.interface';
import type { DieRollResult } from '../interfaces/dice.interface';
import type { BossTargetMode, CombatLogEntry, CombatState, PartyMember } from '../interfaces/game-state.interface';
import { DiceService } from './dice.service';
import { GameStateService } from './game-state.service';
import { LevelService } from './level.service';

@Injectable({ providedIn: 'root' })
export class CombatService {
  private nextCombatId = 0;

  constructor(
    private readonly dice: DiceService,
    private readonly gameState: GameStateService,
    private readonly levels: LevelService,
  ) {}

  startCombat(
    enemies: readonly EnemyInstance[],
    options: { bossInstanceId?: string; targetMode?: BossTargetMode } = {},
  ): CombatState {
    const state = this.gameState.snapshot;
    if (state.status !== 'running') throw new Error('Debes iniciar una partida antes de combatir');
    if (state.activeCombat?.status === 'active') throw new Error('Ya hay un combate en curso');
    if (state.party.length === 0 || !state.party.some((member) => member.currentHp > 0)) {
      throw new Error('No hay integrantes vivos para combatir');
    }
    if (enemies.length === 0) throw new Error('El combate necesita al menos un enemigo');
    const combat: CombatState = {
      id: `combat-${++this.nextCombatId}`,
      round: 0,
      status: 'active',
      allies: state.party.map((member) => ({ ...member })),
      enemies: enemies.map((enemy) => ({ ...enemy })),
      bossInstanceId: options.bossInstanceId,
      targetMode: options.targetMode ?? 'random',
      log: [],
      xpAwarded: 0,
    };
    this.gameState.setActiveCombat(combat);
    return combat;
  }

  setBossTargetMode(mode: 'boss' | 'minions'): void {
    const combat = this.requireActiveCombat();
    if (!combat.bossInstanceId) throw new Error('Este combate no tiene un jefe identificado');
    this.gameState.updateCombat({ ...combat, targetMode: mode });
  }

  /** Ejecuta una ronda completa: primero atacan los aliados y después los enemigos. */
  playRound(): CombatState {
    const current = this.requireActiveCombat();
    const allies = current.allies.map((member) => ({ ...member }));
    const enemies = current.enemies.map((enemy) => ({ ...enemy }));
    const round = current.round + 1;
    const log: CombatLogEntry[] = [...current.log];

    // Las defensas se tiran al inicio de la ronda y permanecen activas durante ella.
    const defenses = new Map<string, DieRollResult>();
    const attacks = new Map<string, DieRollResult>();
    for (const actor of [...allies, ...enemies]) {
      if (actor.currentHp > 0) {
        // Cada unidad deja preparadas ambas tiradas al inicio de la ronda.
        attacks.set(actor.instanceId, this.dice.roll(actor.attackDie, actor.kind));
        defenses.set(actor.instanceId, this.dice.roll(actor.defenseDie, actor.kind));
      }
    }

    for (const ally of allies) {
      if (ally.currentHp <= 0 || !enemies.some((enemy) => enemy.currentHp > 0)) continue;
      const target = this.chooseEnemyTarget(enemies, current);
      this.performAttack(ally, target, attacks, defenses, round, log);
    }

    for (const enemy of enemies) {
      if (enemy.currentHp <= 0 || !allies.some((ally) => ally.currentHp > 0)) continue;
      const target = this.randomLiving(allies);
      this.performAttack(enemy, target, attacks, defenses, round, log);
    }

    const alliesAlive = allies.some((ally) => ally.currentHp > 0);
    const enemiesAlive = enemies.some((enemy) => enemy.currentHp > 0);
    const status = !enemiesAlive ? 'won' : !alliesAlive ? 'lost' : 'active';
    const xpAwarded =
      status === 'won' ? enemies.reduce((sum, enemy) => sum + (enemy.currentHp <= 0 ? enemy.xpReward : 0), 0) : 0;
    const next: CombatState = {
      ...current,
      round,
      status,
      allies,
      enemies,
      log,
      xpAwarded: current.xpAwarded + xpAwarded,
    };

    this.gameState.updateCombat(next);
    // Refleja los PV restantes de los aliados en el equipo persistente.
    for (const ally of allies) this.gameState.replacePartyMember(ally);
    if (status === 'won' && xpAwarded > 0) this.levels.awardExperience(xpAwarded);
    if (status === 'lost') this.gameState.finishRun('lost');
    return next;
  }

  private performAttack(
    attacker: Combatant,
    target: Combatant,
    attacks: Map<string, DieRollResult>,
    defenses: Map<string, DieRollResult>,
    round: number,
    log: CombatLogEntry[],
  ): void {
    const attack = attacks.get(attacker.instanceId);
    const defense = defenses.get(target.instanceId);
    if (!attack) throw new Error(`No se encontró la tirada de ataque de ${attacker.name}`);
    if (!defense) throw new Error(`No se encontró la defensa de ${target.name}`);
    const resolution = this.dice.resolveDamage(attack.total, attacker.baseDamage, defense);
    target.currentHp = Math.max(0, target.currentHp - resolution.finalDamage);
    log.push({
      round,
      actorId: attacker.instanceId,
      actorName: attacker.name,
      targetId: target.instanceId,
      targetName: target.name,
      attackRoll: attack.total,
      attackRolls: attack.rolls,
      defenseRoll: defense.total,
      damage: resolution.finalDamage,
      message:
        resolution.finalDamage === 0
          ? `${attacker.name} ataca a ${target.name}, pero no le causa daño. ${resolution.reason}.`
          : `${attacker.name} causa ${resolution.finalDamage} de daño a ${target.name}. ${resolution.reason}.`,
    });
  }

  private chooseEnemyTarget(enemies: EnemyInstance[], combat: CombatState): EnemyInstance {
    const living = enemies.filter((enemy) => enemy.currentHp > 0);
    if (combat.bossInstanceId && combat.targetMode === 'boss') {
      const boss = living.find((enemy) => enemy.instanceId === combat.bossInstanceId);
      if (boss) return boss;
    }
    if (combat.bossInstanceId && combat.targetMode === 'minions') {
      const minions = living.filter((enemy) => enemy.instanceId !== combat.bossInstanceId);
      if (minions.length > 0) return this.randomLiving(minions);
    }
    return this.randomLiving(living);
  }

  private randomLiving<T extends Combatant>(combatants: T[]): T {
    const living = combatants.filter((combatant) => combatant.currentHp > 0);
    if (living.length === 0) throw new Error('No hay objetivos vivos');
    return living[Math.floor(Math.random() * living.length)];
  }

  private requireActiveCombat(): CombatState {
    const combat = this.gameState.snapshot.activeCombat;
    if (!combat || combat.status !== 'active') throw new Error('No hay ningún combate activo');
    return combat;
  }
}
