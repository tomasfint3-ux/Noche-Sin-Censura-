import test from 'node:test';
import assert from 'node:assert/strict';
import { YO_NUNCA_CARDS } from '../data/yoNunca';
import { QUIEN_MAS_PROBABLE_CARDS } from '../data/quienMasProbable';
import { VERDAD_O_RETO_CARDS } from '../data/verdadOReto';
import { SIN_CENSURA_CARDS } from '../data/sinCensura';
import { DOBLE_DESAFIO_CARDS } from '../data/dobleDesafio';
import { SORPRESA_CARDS } from '../data/sorpresa';
import { BOARD_TILES, SURPRISE_EVENTS } from '../data/eventos';
import {
  advanceBoardPlayer,
  applyBoardEventEffect,
  createInitialBoardState,
  drawNextCard,
  drawRandomEvent,
  evaluateMostLikelyVotes,
  filterCardsByCategory,
  getBoustrophedonLayout,
  getPointsMultiplier,
  pickSurpriseCard,
  resetSeenIdsForPool,
  tickModifiers,
} from './engine';

test('todas las colecciones independientes y el tablero de 40 casillas están listos', () => {
  assert.ok(YO_NUNCA_CARDS.length >= 30);
  assert.ok(QUIEN_MAS_PROBABLE_CARDS.length >= 25);
  assert.ok(VERDAD_O_RETO_CARDS.filter((c) => c.category === 'verdad').length >= 13);
  assert.ok(VERDAD_O_RETO_CARDS.filter((c) => c.category === 'reto').length >= 12);
  assert.ok(SIN_CENSURA_CARDS.length >= 24);
  assert.ok(DOBLE_DESAFIO_CARDS.length >= 10);
  assert.ok(SORPRESA_CARDS.length >= 8);
  assert.ok(SURPRISE_EVENTS.length >= 24);
  assert.equal(BOARD_TILES.length, 40);

  const types = new Set(BOARD_TILES.map((t) => t.type));
  for (const required of [
    'inicio',
    'verdad',
    'reto',
    'yo_nunca',
    'evento',
    'sin_censura',
    'doble_desafio',
    'sorpresa',
    'meta',
  ] as const) {
    assert.ok(types.has(required), `Falta casilla tipo ${required}`);
  }
});

test('filterCardsByCategory filtra cada categoría de forma independiente', () => {
  const all = [
    ...YO_NUNCA_CARDS,
    ...VERDAD_O_RETO_CARDS,
    ...SIN_CENSURA_CARDS,
    ...DOBLE_DESAFIO_CARDS,
    ...SORPRESA_CARDS,
  ];
  const verdades = filterCardsByCategory(all, 'verdad');
  const dobles = filterCardsByCategory(all, 'doble_desafio');
  assert.ok(verdades.length > 0 && verdades.every((c) => c.category === 'verdad'));
  assert.ok(dobles.length > 0 && dobles.every((c) => c.category === 'doble_desafio'));
});

test('drawNextCard no repite tarjetas hasta agotar el mazo y resetSeenIdsForPool lo reinicia', () => {
  const samplePool = YO_NUNCA_CARDS.slice(0, 4);
  let seen: string[] = [];
  const drawnIds = new Set<string>();

  for (let i = 0; i < 4; i++) {
    const res = drawNextCard(samplePool, seen, () => 0);
    assert.ok(res.card);
    assert.equal(res.exhausted, false);
    assert.ok(!drawnIds.has(res.card.id));
    drawnIds.add(res.card.id);
    seen = res.nextSeenIds;
  }

  // Al agotar, reporta exhausted = true y card = null hasta reiniciar el mazo
  const resExhausted = drawNextCard(samplePool, seen, () => 0);
  assert.equal(resExhausted.exhausted, true);
  assert.equal(resExhausted.card, null);

  // Al reiniciar el mazo de esta categoría, conserva otras categorías vistas y permite robar de nuevo
  const otherCategoryCardId = SIN_CENSURA_CARDS[0].id;
  const resetSeen = resetSeenIdsForPool(samplePool, [...seen, otherCategoryCardId]);
  assert.ok(resetSeen.includes(otherCategoryCardId));
  const resAfterReset = drawNextCard(samplePool, resetSeen, () => 0);
  assert.equal(resAfterReset.exhausted, false);
  assert.ok(resAfterReset.card);
});

test('evaluateMostLikelyVotes detecta consenso y suma votos correctamente', () => {
  const agreeBoth = evaluateMostLikelyVotes(1, 1);
  assert.equal(agreeBoth.agreed, true);
  assert.equal(agreeBoth.p1VotesAdded, 2);
  assert.equal(agreeBoth.p2VotesAdded, 0);

  const split = evaluateMostLikelyVotes(1, 2);
  assert.equal(split.agreed, false);
  assert.equal(split.p1VotesAdded, 1);
  assert.equal(split.p2VotesAdded, 1);
});

test('advanceBoardPlayer y applyBoardEventEffect ejecutan turnos, saltos, intercambio y meta 40', () => {
  let state = createInitialBoardState();
  const r1 = advanceBoardPlayer(state, 4);
  assert.equal(r1.landedIndex, 4);
  assert.equal(r1.nextState.positions[1], 4);
  assert.equal(r1.nextState.currentTurn, 2);
  assert.equal(r1.nextState.winner, null);

  const swapEv = SURPRISE_EVENTS.find((e) => e.effectType === 'swap_positions')!;
  const swapped = applyBoardEventEffect(
    { ...r1.nextState, positions: { 1: 10, 2: 3 } },
    swapEv,
    1
  );
  assert.equal(swapped.nextState.positions[1], 3);
  assert.equal(swapped.nextState.positions[2], 10);

  const extraEv = SURPRISE_EVENTS.find((e) => e.effectType === 'extra_roll')!;
  const extra = applyBoardEventEffect(r1.nextState, extraEv, 1);
  assert.equal(extra.nextState.currentTurn, 1);
  assert.equal(extra.nextState.pendingExtraRoll, true);

  const skipEv = SURPRISE_EVENTS.find((e) => e.effectType === 'skip_turn')!;
  const skippedState = applyBoardEventEffect(r1.nextState, skipEv, 1).nextState;
  const afterP2 = advanceBoardPlayer(skippedState, 2).nextState;
  assert.equal(afterP2.currentTurn, 2);
  assert.equal(afterP2.skipNextTurnFor, null);

  const adv3 = SURPRISE_EVENTS.find((e) => e.effectType === 'advance_3')!;
  const resAdv = applyBoardEventEffect(
    { ...createInitialBoardState(), positions: { 1: 10, 2: 2 } },
    adv3,
    1
  );
  assert.equal(resAdv.nextState.positions[1], 13);

  const ret2 = SURPRISE_EVENTS.find((e) => e.effectType === 'retreat_2')!;
  const resRet = applyBoardEventEffect(
    { ...createInitialBoardState(), positions: { 1: 1, 2: 2 } },
    ret2,
    1
  );
  assert.equal(resRet.nextState.positions[1], 0);

  state = { ...createInitialBoardState(), positions: { 1: 37, 2: 26 }, currentTurn: 1 };
  const rWin = advanceBoardPlayer(state, 5);
  assert.equal(rWin.landedIndex, 39);
  assert.equal(rWin.nextState.winner, 1);
});

test('getBoustrophedonLayout ordena el tablero en camino serpenteante', () => {
  const layout = getBoustrophedonLayout(BOARD_TILES, 4);
  assert.equal(layout.length, 40);
  assert.deepEqual(
    layout.slice(0, 4).map((c) => c.tile.index),
    [0, 1, 2, 3]
  );
  assert.deepEqual(
    layout.slice(4, 8).map((c) => c.tile.index),
    [7, 6, 5, 4]
  );
  assert.equal(layout[3].stepDir, 'down');
  assert.equal(layout[4].stepDir, 'down');
});

test('modificadores y pickSurpriseCard funcionan sin repeticiones', () => {
  const dbl = SURPRISE_EVENTS.find((e) => e.effectType === 'double_points')!;
  const mods = [{ event: dbl, remainingRounds: 2 }];
  assert.equal(getPointsMultiplier(mods), 2);
  const after1 = tickModifiers(mods);
  assert.equal(after1.length, 1);
  const after2 = tickModifiers(after1);
  assert.equal(after2.length, 0);
  assert.equal(getPointsMultiplier(after2), 1);

  const mixed = [...YO_NUNCA_CARDS.slice(0, 3), ...SORPRESA_CARDS.slice(0, 3)];
  const surprise = pickSurpriseCard(mixed, [], () => 0.2);
  assert.ok(surprise.card);
  assert.equal(surprise.exhausted, false);
  assert.ok(surprise.nextSeenIds.includes(surprise.card.id));

  const evDraw = drawRandomEvent(SURPRISE_EVENTS.slice(0, 2), [], () => 0);
  assert.ok(evDraw.event);
});
