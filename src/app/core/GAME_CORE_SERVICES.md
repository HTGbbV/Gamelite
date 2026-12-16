# Núcleo de partida, combate y niveles

## Orden de uso

1. Crear el héroe inicial con `HeroService.create(template)`.
2. Iniciar la partida con `GameStateService.startRun(hero)`.
3. Crear enemigos con `EnemyService.spawn()` o `spawnRandom()`.
4. Iniciar el combate con `CombatService.startCombat(enemies)`.
5. Ejecutar una ronda cada vez con `CombatService.playRound()` hasta que el estado deje de ser `active`.

```ts
const hero = heroService.create(heroTemplate);
gameStateService.startRun(hero);

const enemies = [enemyService.spawn('goblin')];
combatService.startCombat(enemies);

while (gameStateService.snapshot.activeCombat?.status === 'active') {
  combatService.playRound();
}
```

El ejemplo representa la secuencia de llamadas; en la interfaz se debe ejecutar `playRound()` desde la acción de avanzar el combate, no bloquear la pantalla con un bucle.

## GameStateService

- `state$` expone el estado de la partida como observable.
- `snapshot` devuelve el estado actual.
- `startRun(hero)` inicia una partida en la etapa 1.
- `addPartyMember(member)` incorpora héroes o compañeros, con un máximo de cuatro integrantes.
- `removePartyMember(id)` retira y devuelve un integrante (no durante combate).
- `replacePartyMember(member)` actualiza un integrante existente.
- `setStage(stage)` cambia entre las cuatro etapas (no durante combate).
- `resetRun()` vuelve al estado inicial.

## CombatService

- `startCombat(enemies, options?)` crea el combate a partir del equipo actual.
- `playRound()` resuelve una ronda completa: tiradas de defensa al inicio, ataques de aliados y después ataques enemigos.
- `setBossTargetMode('boss' | 'minions')` cambia el objetivo preferente en un combate con jefe identificado.
- El modo `random` elige objetivos vivos aleatoriamente.
- Cada unidad usa sus dados equipados; los enemigos conservan los dados definidos en su plantilla.
- Los PV supervivientes del equipo se sincronizan con el estado de la partida.
- Al ganar se suma la experiencia indicada por los enemigos derrotados. Al perder, la partida pasa a `lost` y se conserva el registro del combate.

Para un jefe con dos esbirros, pasa `bossInstanceId` y comienza con `targetMode: 'boss'` o `'minions'`. La selección de minions elige aleatoriamente entre los esbirros vivos; si ya no quedan, el objetivo vuelve a ser el jefe u otro enemigo vivo.

## LevelService

- `awardExperience(amount)` acumula experiencia de la partida.
- `levelUpHero(heroInstanceId, levels?)` sube manualmente uno o más niveles a un héroe del equipo usando la progresión existente de `HeroService` (+1 daño natural y +1 fuerza por nivel).

No se automatiza la subida al alcanzar una cantidad de experiencia porque todavía no se ha acordado el umbral por nivel. Tampoco se implementa una conversión de compañeros sacrificados a niveles: esa equivalencia sigue pendiente de diseño.

## Reglas que se mantienen

- Equipo máximo: cuatro personajes entre héroes y compañeros.
- El combate es automático y se resuelve por rondas.
- Los ataques no suman `baseDamage` al comparar las tiradas: el servicio de dados lo añade después de resolver la defensa.
- Se conservan las reglas de dados de `DICE_RULES.md`.
- `strength` aumenta al subir de nivel, pero no altera el combate hasta que se defina su función.
