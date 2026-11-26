import {
  ActiveModifier,
  BoardState,
  BoardTile,
  GameCard,
  GameCategory,
  GameSettings,
  MatchStats,
  SurpriseEvent,
} from '../types/game';
import { BOARD_TILES } from '../data/eventos';

export function getPointsMultiplier(modifiers: ActiveModifier[]): number {
  return modifiers.some((m) => m.event.effectType === 'double_points') ? 2 : 1;
}

export function tickModifiers(modifiers: ActiveModifier[]): ActiveModifier[] {
  return modifiers
    .map((m) => ({ ...m, remainingRounds: m.remainingRounds - 1 }))
    .filter((m) => m.remainingRounds > 0);
}

export function filterCardsByCategory(
  cards: GameCard[],
  category: GameCategory | GameCategory[]
): GameCard[] {
  const categories = Array.isArray(category) ? category : [category];
  return cards.filter((c) => categories.includes(c.category));
}

export interface DrawResult {
  card: GameCard | null;
  nextSeenIds: string[];
  exhausted: boolean;
  remainingAfterDraw: number;
}

export function drawNextCard(
  pool: GameCard[],
  seenIds: string[],
  rng: () => number = Math.random
): DrawResult {
  if (pool.length === 0) {
    return {
      card: null,
      nextSeenIds: seenIds,
      exhausted: false,
      remainingAfterDraw: 0,
    };
  }

  const seenSet = new Set(seenIds);
  const unseen = pool.filter((card) => !seenSet.has(card.id));

  if (unseen.length === 0) {
    return {
      card: null,
      nextSeenIds: seenIds,
      exhausted: true,
      remainingAfterDraw: 0,
    };
  }

  const index = Math.min(unseen.length - 1, Math.floor(rng() * unseen.length));
  const picked = unseen[index];
  return {
    card: picked,
    nextSeenIds: [...seenIds, picked.id],
    exhausted: false,
    remainingAfterDraw: unseen.length - 1,
  };
}

export function resetSeenIdsForPool(
  pool: GameCard[],
  seenIds: string[]
): string[] {
  const poolIds = new Set(pool.map((c) => c.id));
  return seenIds.filter((id) => !poolIds.has(id));
}

export function pickSurpriseCard(
  allCards: GameCard[],
  seenIds: string[],
  rng: () => number = Math.random
): {
  category: GameCategory;
  card: GameCard | null;
  nextSeenIds: string[];
  exhausted: boolean;
} {
  const seenSet = new Set(seenIds);
  const unseenAll = allCards.filter((c) => !seenSet.has(c.id));

  if (unseenAll.length === 0) {
    return {
      category: 'sorpresa',
      card: null,
      nextSeenIds: seenIds,
      exhausted: allCards.length > 0,
    };
  }

  const categoriesWithUnseen = Array.from(
    new Set(unseenAll.map((c) => c.category))
  );
  const pickedCat =
    categoriesWithUnseen[
      Math.min(
        categoriesWithUnseen.length - 1,
        Math.floor(rng() * categoriesWithUnseen.length)
      )
    ];

  const catPool = unseenAll.filter((c) => c.category === pickedCat);
  const index = Math.min(catPool.length - 1, Math.floor(rng() * catPool.length));
  const picked = catPool[index];

  return {
    category: picked.category,
    card: picked,
    nextSeenIds: [...seenIds, picked.id],
    exhausted: false,
  };
}

export function drawRandomEvent(
  events: SurpriseEvent[],
  seenEventIds: string[],
  rng: () => number = Math.random
): { event: SurpriseEvent; nextSeenIds: string[]; reshuffled: boolean } {
  const seenSet = new Set(seenEventIds);
  let available = events.filter((e) => !seenSet.has(e.id));
  let workingSeen = [...seenEventIds];
  let reshuffled = false;
  if (available.length === 0) {
    workingSeen = [];
    available = events;
    reshuffled = true;
  }
  const idx = Math.min(available.length - 1, Math.floor(rng() * available.length));
  const picked = available[idx];
  return {
    event: picked,
    nextSeenIds: [...workingSeen, picked.id],
    reshuffled,
  };
}

export type MostLikelyVote = 1 | 2 | 'both';

export interface MostLikelyResult {
  agreed: boolean;
  p1VotesAdded: number;
  p2VotesAdded: number;
}

export function evaluateMostLikelyVotes(
  p1Vote: MostLikelyVote,
  p2Vote: MostLikelyVote
): MostLikelyResult {
  const agreed = p1Vote === p2Vote;
  let p1VotesAdded = 0;
  let p2VotesAdded = 0;

  if (p1Vote === 1 || p1Vote === 'both') p1VotesAdded += 1;
  if (p2Vote === 1 || p2Vote === 'both') p1VotesAdded += 1;
  if (p1Vote === 2 || p1Vote === 'both') p2VotesAdded += 1;
  if (p2Vote === 2 || p2Vote === 'both') p2VotesAdded += 1;

  return {
    agreed,
    p1VotesAdded,
    p2VotesAdded,
  };
}

export function advanceBoardPlayer(
  state: BoardState,
  roll: number,
  maxTileIndex: number = BOARD_TILES.length - 1
): { nextState: BoardState; landedIndex: number } {
  const clampedRoll = Math.max(1, Math.min(6, Math.round(roll)));
  const activePlayer = state.currentTurn;
  const prevPos = state.positions[activePlayer];
  const landedIndex = Math.min(maxTileIndex, prevPos + clampedRoll);
  const reachedGoal = landedIndex >= maxTileIndex;

  const nextPositions = {
    ...state.positions,
    [activePlayer]: landedIndex,
  };

  let nextTurn: 1 | 2 = activePlayer === 1 ? 2 : 1;
  let nextSkip = state.skipNextTurnFor;

  if (!reachedGoal && nextSkip === nextTurn) {
    nextTurn = activePlayer;
    nextSkip = null;
  }

  return {
    landedIndex,
    nextState: {
      ...state,
      positions: nextPositions,
      currentTurn: reachedGoal ? activePlayer : nextTurn,
      lastRoll: clampedRoll,
      winner: reachedGoal ? activePlayer : null,
      turnsTaken: state.turnsTaken + 1,
      skipNextTurnFor: nextSkip,
      pendingExtraRoll: false,
    },
  };
}

export function applyBoardEventEffect(
  state: BoardState,
  event: SurpriseEvent,
  triggeredByPlayer: 1 | 2,
  maxTileIndex: number = BOARD_TILES.length - 1
): { nextState: BoardState; effectNote: string } {
  if (state.winner !== null) {
    return { nextState: state, effectNote: '' };
  }

  if (event.effectType === 'swap_positions') {
    return {
      nextState: {
        ...state,
        positions: {
          1: state.positions[2],
          2: state.positions[1],
        },
      },
      effectNote: '¡Se intercambiaron las fichas de ambos jugadores!',
    };
  }

  if (event.effectType === 'extra_roll') {
    return {
      nextState: {
        ...state,
        currentTurn: triggeredByPlayer,
        pendingExtraRoll: true,
      },
      effectNote: '¡Turno extra activado! Vuelves a lanzar el dado.',
    };
  }

  if (event.effectType === 'skip_turn') {
    return {
      nextState: {
        ...state,
        skipNextTurnFor: triggeredByPlayer,
      },
      effectNote: 'Tu próximo turno se cede automáticamente a tu pareja.',
    };
  }

  if (event.effectType === 'swap_turn') {
    const otherPlayer: 1 | 2 = triggeredByPlayer === 1 ? 2 : 1;
    return {
      nextState: {
        ...state,
        currentTurn: otherPlayer,
      },
      effectNote: 'Cambio inmediato de turno en la siguiente jugada.',
    };
  }

  if (
    event.effectType === 'advance_2' ||
    event.effectType === 'advance_3' ||
    event.effectType === 'retreat_2'
  ) {
    const delta =
      event.effectType === 'advance_3'
        ? 3
        : event.effectType === 'advance_2'
          ? 2
          : -2;
    const currentPos = state.positions[triggeredByPlayer];
    const nextPos = Math.max(0, Math.min(maxTileIndex, currentPos + delta));
    const reachedGoal = nextPos >= maxTileIndex;

    return {
      nextState: {
        ...state,
        positions: {
          ...state.positions,
          [triggeredByPlayer]: nextPos,
        },
        winner: reachedGoal ? triggeredByPlayer : state.winner,
      },
      effectNote:
        delta > 0
          ? `Avanzas automáticamente a la casilla ${nextPos + 1}.`
          : `Retrocedes a la casilla ${nextPos + 1}.`,
    };
  }

  return { nextState: state, effectNote: '' };
}

export interface SnakeBoardCell {
  tile: BoardTile;
  row: number;
  col: number;
  isReversedRow: boolean;
  stepDir: 'right' | 'left' | 'down' | 'end';
}

export function getBoustrophedonLayout(
  tiles: BoardTile[],
  columns: number
): SnakeBoardCell[] {
  const safeCols = Math.max(1, columns);
  const cells: SnakeBoardCell[] = [];

  const totalRows = Math.ceil(tiles.length / safeCols);
  for (let row = 0; row < totalRows; row++) {
    const start = row * safeCols;
    const slice = tiles.slice(start, start + safeCols);
    const isReversedRow = row % 2 === 1;
    const ordered = isReversedRow ? [...slice].reverse() : slice;

    ordered.forEach((tile, colIdx) => {
      const isLastTileOverall = tile.index === tiles.length - 1;
      const isLastInPathForRow =
        (!isReversedRow && colIdx === ordered.length - 1) ||
        (isReversedRow && colIdx === 0);

      let stepDir: SnakeBoardCell['stepDir'] = isReversedRow ? 'left' : 'right';
      if (isLastTileOverall) {
        stepDir = 'end';
      } else if (isLastInPathForRow) {
        stepDir = 'down';
      }

      cells.push({
        tile,
        row,
        col: colIdx,
        isReversedRow,
        stepDir,
      });
    });
  }

  return cells;
}

export function createInitialSettings(): GameSettings {
  return {
    player1: { id: 1, name: 'Jugador 1', avatar: 'rose' },
    player2: { id: 2, name: 'Jugador 2', avatar: 'flame' },
    soundEnabled: true,
    vibrationEnabled: true,
    scoringEnabled: true,
    ageVerified: false,
  };
}

export function createInitialStats(): MatchStats {
  return {
    roundsPlayed: 0,
    cardsUsed: 0,
    yoNuncaSeen: 0,
    quienProbableConsensus: 0,
    quienProbableTotal: 0,
    eventsTriggered: 0,
    boardGamesWon: { 1: 0, 2: 0 },
    p1: {
      points: 0,
      yoNuncaHits: 0,
      truthsCompleted: 0,
      daresCompleted: 0,
      confessionsCompleted: 0,
      doubleChallengesCompleted: 0,
      mostLikelyVotesReceived: 0,
      questionsAnswered: 0,
      skippedCount: 0,
    },
    p2: {
      points: 0,
      yoNuncaHits: 0,
      truthsCompleted: 0,
      daresCompleted: 0,
      confessionsCompleted: 0,
      doubleChallengesCompleted: 0,
      mostLikelyVotesReceived: 0,
      questionsAnswered: 0,
      skippedCount: 0,
    },
    history: [],
  };
}

export function createInitialBoardState(): BoardState {
  return {
    positions: { 1: 0, 2: 0 },
    currentTurn: 1,
    lastRoll: null,
    winner: null,
    turnsTaken: 0,
    skipNextTurnFor: null,
    pendingExtraRoll: false,
    boardStats: {
      p1Completed: 0,
      p1Skipped: 0,
      p1Points: 0,
      p2Completed: 0,
      p2Skipped: 0,
      p2Points: 0,
    },
    moveLog: [],
  };
}
