import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import type { CombatState, GameState, PartyMember } from '../interfaces/game-state.interface';
import type { HeroInstance } from '../interfaces/hero.interface';

const INITIAL_STATE: GameState = {
  status: 'idle',
  stage: 1,
  party: [],
  experience: 0,
  activeCombat: null,
};

@Injectable({ providedIn: 'root' })
export class GameStateService {
  private readonly stateSubject = new BehaviorSubject<GameState>(INITIAL_STATE);
  readonly state$ = this.stateSubject.asObservable();

  get snapshot(): GameState {
    return this.stateSubject.value;
  }

  startRun(initialHero: HeroInstance): GameState {
    this.setState({
      status: 'running',
      stage: 1,
      party: [{ ...initialHero }],
      experience: 0,
      activeCombat: null,
    });
    return this.snapshot;
  }

  resetRun(): void {
    this.setState(INITIAL_STATE);
  }

  addPartyMember(member: PartyMember): void {
    const state = this.requireRunningRun();
    if (state.activeCombat?.status === 'active') throw new Error('No se puede modificar el equipo durante un combate');
    if (state.party.length >= 4) throw new Error('El equipo no puede superar los cuatro integrantes');
    if (state.party.some((current) => current.instanceId === member.instanceId)) {
      throw new Error('Este personaje ya forma parte del equipo');
    }
    this.setState({ ...state, party: [...state.party, { ...member }] });
  }

  removePartyMember(instanceId: string): PartyMember {
    const state = this.requireRunningRun();
    const member = state.party.find((item) => item.instanceId === instanceId);
    if (!member) throw new Error('No se encontró ese integrante del equipo');
    if (state.activeCombat?.status === 'active') throw new Error('No se puede modificar el equipo durante un combate');
    this.setState({ ...state, party: state.party.filter((item) => item.instanceId !== instanceId) });
    return member;
  }

  replacePartyMember(member: PartyMember): void {
    const state = this.requireRunningRun();
    if (!state.party.some((item) => item.instanceId === member.instanceId)) {
      throw new Error('El personaje no pertenece al equipo actual');
    }
    this.setState({
      ...state,
      party: state.party.map((item) => (item.instanceId === member.instanceId ? { ...member } : item)),
    });
  }

  setStage(stage: 1 | 2 | 3 | 4): void {
    const state = this.requireRunningRun();
    if (state.activeCombat?.status === 'active') throw new Error('No se puede cambiar de etapa durante un combate');
    this.setState({ ...state, stage });
  }

  addExperience(amount: number): void {
    if (!Number.isFinite(amount) || amount < 0) throw new Error('La experiencia debe ser un número no negativo');
    const state = this.requireRunningRun();
    this.setState({ ...state, experience: state.experience + amount });
  }

  setActiveCombat(combat: CombatState): void {
    this.requireRunningRun();
    this.setState({ ...this.snapshot, activeCombat: combat });
  }

  updateCombat(combat: CombatState): void {
    if (!this.snapshot.activeCombat) throw new Error('No hay ningún combate activo');
    this.setState({ ...this.snapshot, activeCombat: combat });
  }

  finishRun(status: 'won' | 'lost'): void {
    // Conserva el último combate para que su resultado y registro puedan mostrarse.
    this.setState({ ...this.snapshot, status });
  }

  private requireRunningRun(): GameState {
    if (this.snapshot.status !== 'running') throw new Error('No hay una partida en curso');
    return this.snapshot;
  }

  private setState(state: GameState): void {
    this.stateSubject.next(state);
  }
}
