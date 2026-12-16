# Tipos de personajes

El sistema distingue tres tipos de unidades de combate. Comparten los campos necesarios para combatir, pero sus reglas de progresión y dados son distintas.

## Héroe (`HeroInstance`)

- Es el personaje principal y el único tipo que progresa por niveles.
- `HeroService.create(template)` crea un héroe de nivel 1 con sus PV completos y dados iniciales D3/D6.
- `levelUp(hero)` aumenta en 1 el nivel, el daño natural (`baseDamage`) y la fuerza (`strength`) por nivel.
- Puede equipar D3 y D6 desde el principio, D12 desde la stage 3 y D20 desde la stage 4, siempre que los haya conseguido.
- `addDie()` añade un dado a su colección; `equipDice()` selecciona por separado el dado de ataque y el de defensa.

## Compañero (`CompanionInstance`)

- Se recluta a partir de una instancia enemiga con `CompanionService.recruit(enemy)`.
- Conserva nombre, PV, daño natural, fuerza y dados de la criatura original, pero recibe un identificador propio y pasa a ser aliado.
- Tiene las reglas de tiradas extra de compañero: la mitad de probabilidad que un héroe (D3: 1/6; D6: 1/12).
- Puede usar D3 y D6 desde el principio y D20 en stage 4. No puede usar D12.
- No tiene progresión de nivel implementada, porque el acuerdo solo define subir de nivel a los héroes.

## Enemigo (`EnemyInstance`)

- Se crea desde `enemies.json` mediante `EnemyService.spawn()` o `spawnRandom()`.
- Sus dados de ataque y defensa vienen fijados por su plantilla y por tanto no elige equipamiento.
- No activa tiradas extra de D3/D6.
- Puede utilizar perfiles especiales `boss-d12` y `boss-d20`, que no forman parte de los dados coleccionables del jugador.
- Al reclutarlo, se crea una copia independiente como compañero; no se modifica la plantilla ni la instancia enemiga original.

## Límites deliberados

- El máximo de cuatro integrantes del equipo debe aplicarse en el futuro `GameStateService` al añadir héroes/compañeros; no se duplica esa regla dentro de los servicios de creación.
- La conversión de compañeros sacrificados en niveles del nuevo héroe todavía necesita una equivalencia acordada (por ejemplo, cuántos compañeros o puntos aporta cada sacrificio). No se inventa una fórmula aquí.
- `strength` queda almacenada y aumenta con el nivel, pero aún no modifica tiradas ni daño porque no se ha definido un efecto de juego para ella.
- Las plantillas concretas de héroes y sus estadísticas iniciales tampoco se inventan: `HeroService.create()` recibe una plantilla, que podrá venir de un JSON cuando definamos las clases/personajes iniciales.
