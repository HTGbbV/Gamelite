import { Injectable } from '@angular/core';

import diceData from '../data/dice.json';
import type {
  CombatantKind,
  DamageResolution,
  DieDefinition,
  DieId,
  DieRollResult,
} from '../interfaces/dice.interface';

/**
 * Resuelve las tiradas del juego. No conserva estado de combate:
 * el servicio recibe el tipo de combatiente y devuelve resultados reproducibles
 * si se le inyecta un generador aleatorio en las pruebas.
 */
@Injectable({ providedIn: 'root' })
export class DiceService {
  private readonly dice = new Map<string, DieDefinition>(
    (diceData as DieDefinition[]).map((die) => [die.id, die]),
  );

  getDie(id: DieId): DieDefinition {
    const die = this.dice.get(id);
    if (!die) throw new Error(`Dado desconocido: ${id}`);
    return die;
  }

  /** Dados que puede seleccionar el jugador según fase y tipo de unidad. */
  getAvailableDice(stage: number, actor: 'hero' | 'companion' | 'enemy' = 'hero'): DieDefinition[] {
    if (actor === 'enemy') return [];
    return [...this.dice.values()].filter((die) => {
      if (die.id === 'd3' || die.id === 'd6') return true;
      if (die.id === 'd12') return actor === 'hero' && stage >= 3;
      if (die.id === 'd20') return stage >= 4;
      return false; // los dados especiales de jefe nunca son seleccionables
    });
  }

  roll(dieId: DieId, actor: CombatantKind = 'hero', random: () => number = Math.random): DieRollResult {
    const rolls: number[] = [];
    const extraRolls: number[] = [];
    const rollFace = (id: DieId): number => {
      const faces = this.getDie(id).faces;
      return faces[Math.min(faces.length - 1, Math.floor(random() * faces.length))];
    };

    const primary = rollFace(dieId);
    rolls.push(primary);
    const rule = this.getDie(dieId).extraRoll;
    const chance = (rule?.chance ?? 0) * (actor === 'companion' ? 0.5 : actor === 'hero' ? 1 : 0);

    if (rule && chance > 0) {
      let extras = 0;
      let shouldRoll = random() < chance;
      while (shouldRoll && extras < rule.maxExtraRolls) {
        const extra = rollFace(rule.dieId);
        rolls.push(extra);
        extraRolls.push(extra);
        extras++;
        if (rule.noChain || extras >= rule.maxExtraRolls) break;
        shouldRoll = random() < chance;
      }
    }

    return { dieId, rolls, total: rolls.reduce((sum, value) => sum + value, 0), extraRolls };
  }

  /**
   * Defensa:
   * - d3: anula el ataque completo si supera la tirada rival o si esta es 12.
   * - d6/d12: resta la mitad (redondeo hacia abajo) del resultado defensivo
   *   al daño del dado; el daño natural queda intacto.
   * - d20: si supera la tirada rival reduce el daño total un 50%; si la duplica,
   *   reduce el daño total un 90%.
   */
  resolveDamage(
    attackRoll: number,
    baseDamage: number,
    defense: DieRollResult,
  ): DamageResolution {
    const rawDamage = Math.max(0, attackRoll) + Math.max(0, baseDamage);
    let preventedDamage = 0;
    let fullyBlocked = false;
    let reason = 'Sin reducción';

    if (defense.dieId === 'd3') {
      if (attackRoll === 12 || defense.total > attackRoll) {
        preventedDamage = rawDamage;
        fullyBlocked = true;
        reason = attackRoll === 12
          ? 'El d3 anula la tirada rival de 12'
          : 'El resultado del d3 supera el ataque';
      }
    } else if (defense.dieId === 'd20') {
      if (defense.total > attackRoll && defense.total >= attackRoll * 2) {
        preventedDamage = Math.floor(rawDamage * 0.9);
        reason = 'El d20 duplica la tirada rival: reduce el daño total un 90%';
      } else if (defense.total > attackRoll) {
        preventedDamage = Math.floor(rawDamage * 0.5);
        reason = 'El d20 supera la tirada rival: reduce el daño total un 50%';
      }
    } else {
      preventedDamage = Math.min(attackRoll, Math.floor(defense.total / 2));
      reason = 'La defensa reduce la mitad de su resultado (redondeo hacia abajo)';
    }

    return {
      attackRoll,
      baseDamage,
      defenseRoll: defense.total,
      defenseDieId: defense.dieId,
      rawDamage,
      preventedDamage,
      finalDamage: Math.max(0, rawDamage - preventedDamage),
      fullyBlocked,
      reason,
    };
  }
}
