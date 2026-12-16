import { Injectable } from '@angular/core';

import type { HeroInstance } from '../interfaces/hero.interface';
import { GameStateService } from './game-state.service';
import { HeroService } from './hero.service';

/** Gestiona experiencia y niveles. No fija umbrales de XP aún no acordados. */
@Injectable({ providedIn: 'root' })
export class LevelService {
  constructor(
    private readonly gameState: GameStateService,
    private readonly heroService: HeroService,
  ) {}

  awardExperience(amount: number): void {
    this.gameState.addExperience(amount);
  }

  levelUpHero(heroInstanceId: string, levels = 1): HeroInstance {
    const hero = this.gameState.snapshot.party.find(
      (member): member is HeroInstance => member.kind === 'hero' && member.instanceId === heroInstanceId,
    );
    if (!hero) throw new Error('No se encontró ese héroe en el equipo');
    const upgraded = this.heroService.levelUp(hero, levels);
    this.gameState.replacePartyMember(upgraded);
    return upgraded;
  }
}
