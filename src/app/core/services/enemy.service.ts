import { Injectable } from '@angular/core';

import enemiesData from '../data/enemies.json';
import type { EnemyInstance, EnemyTemplate, EnemyTier } from '../interfaces/enemy.interface';

@Injectable({ providedIn: 'root' })
export class EnemyService {
  private readonly templates = new Map<string, EnemyTemplate>(
    (enemiesData as EnemyTemplate[]).map((template) => [template.id, template]),
  );
  private nextInstanceId = 0;

  getTemplate(id: string): EnemyTemplate {
    const template = this.templates.get(id);
    if (!template) throw new Error(`Enemigo desconocido: ${id}`);
    return template;
  }

  /** Crea una instancia independiente; las plantillas JSON nunca se modifican. */
  spawn(templateId: string, floor = 1): EnemyInstance {
    const template = this.getTemplate(templateId);
    const maxHp = Math.round(template.maxHp * (1 + (floor - 1) * 0.15));
    return {
      ...template,
      maxHp,
      currentHp: maxHp,
      instanceId: `enemy-${++this.nextInstanceId}`,
    };
  }

  spawnRandom(tier: EnemyTier, floor = 1): EnemyInstance {
    const candidates = [...this.templates.values()].filter((template) => template.tier === tier);
    if (candidates.length === 0) throw new Error(`No hay enemigos configurados para el tier ${tier}`);
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    return this.spawn(pick.id, floor);
  }
}
