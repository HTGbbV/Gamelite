# Reglas actuales de dados

## Dados disponibles para el jugador

- **D3**: caras `[4, 0, 6]`. Cada héroe tiene un 1/3 de activar una tirada extra de D3; puede encadenarla hasta dos veces (máximo tres resultados contando el inicial). Se suman todos los resultados. Un compañero tiene la mitad de probabilidad (1/6).
- **D6**: caras `[1, 2, 3, 4, 5, 6]`. Tiene 1/6 de activar una tirada extra de D3, que no puede encadenarse. Para compañeros, 1/12.
- **D12**: caras del 1 al 12. Solo héroes y desbloqueado a partir del stage 3.
- **D20**: caras `[0,0,0,0,1,1,1,1,1,10,11,12,13,14,15,16,17,18,19,20]`. Solo stage 4; héroes y compañeros pueden usarlo.

Los enemigos no activan las tiradas extra de héroes/compañeros. `DiceService.getAvailableDice(stage, actor)` devuelve los dados seleccionables por fase y tipo de unidad. Los dados `boss-*` son perfiles internos para enemigos y no aparecen en esa lista.

## Daño y defensa

1. El atacante tira su dado. El resultado del dado se compara sin sumar el daño natural.
2. El daño natural (`baseDamage`) se añade después de resolver la defensa.
3. **Defensa D3**: anula todo el ataque (incluido el daño natural) si el resultado defensivo supera el resultado del dado de ataque, o si el atacante obtiene exactamente 12. La regla de múltiplos queda limitada al 12, según lo acordado.
4. **Defensa D6/D12**: reduce el daño del dado en la mitad del resultado defensivo, redondeando hacia abajo. No reduce el daño natural.
5. **Defensa D20**: si supera el resultado del dado atacante, reduce el daño total (incluido daño natural) un 50%; si lo duplica o supera, lo reduce un 90%. En caso de empate no reduce.

## API principal

```ts
const attack = diceService.roll(enemy.attackDie, 'enemy');
const defense = diceService.roll(hero.defenseDie, 'hero');
const damage = diceService.resolveDamage(
  attack.total,
  enemy.baseDamage,
  defense,
);
// Aplicar damage.finalDamage a los PV del defensor.
```

`roll()` devuelve tanto los resultados individuales como la suma, para poder mostrar los dados extra en el registro de combate. El servicio no decide objetivos ni ejecuta rondas completas; eso corresponde al futuro `CombatService`.


## Restricciones por tipo de personaje

- **Héroe**: puede seleccionar D3/D6 desde el principio, D12 desde stage 3 y D20 desde stage 4.
- **Compañero**: mismas opciones que el héroe salvo el D12; sus probabilidades de tirada extra son la mitad.
- **Enemigo**: usa los dados fijados en su plantilla. No recibe tiradas extra. Los perfiles `boss-*` son exclusivos de enemigos.
- La selección requiere que el personaje posea el dado. `HeroService` y `CompanionService` validan posesión y desbloqueo al equiparlo.
