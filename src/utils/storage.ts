import {
  BoardState,
  GameCard,
  GameSettings,
  MatchStats,
} from '../types/game';
import {
  createInitialBoardState,
  createInitialSettings,
  createInitialStats,
} from '../game/engine';

const KEYS = {
  settings: 'nsc_settings_v2',
  stats: 'nsc_stats_v2',
  customCards: 'nsc_custom_cards_v2',
  seenCards: 'nsc_seen_cards_v2',
  board: 'nsc_board_v2',
};

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSettings(): GameSettings {
  const defaults = createInitialSettings();
  const saved = safeRead<Partial<GameSettings>>(KEYS.settings, {});
  return {
    ...defaults,
    ...saved,
    player1: { ...defaults.player1, ...(saved.player1 ?? {}) },
    player2: { ...defaults.player2, ...(saved.player2 ?? {}) },
  };
}

export function saveSettings(settings: GameSettings): void {
  safeWrite(KEYS.settings, settings);
}

export function loadStats(): MatchStats {
  const defaults = createInitialStats();
  const saved = safeRead<Partial<MatchStats>>(KEYS.stats, {});
  return {
    ...defaults,
    ...saved,
    p1: { ...defaults.p1, ...(saved.p1 ?? {}) },
    p2: { ...defaults.p2, ...(saved.p2 ?? {}) },
    boardGamesWon: {
      ...defaults.boardGamesWon,
      ...(saved.boardGamesWon ?? {}),
    },
    history: Array.isArray(saved.history) ? saved.history : [],
  };
}

export function saveStats(stats: MatchStats): void {
  safeWrite(KEYS.stats, stats);
}

export function loadCustomCards(): GameCard[] {
  const saved = safeRead<GameCard[]>(KEYS.customCards, []);
  if (Array.isArray(saved) && saved.length > 0) return saved;
  // Migrate v1 custom cards seamlessly if present
  const legacy = safeRead<GameCard[]>('nsc_custom_cards_v1', []);
  return Array.isArray(legacy) ? legacy : [];
}

export function saveCustomCards(cards: GameCard[]): void {
  safeWrite(KEYS.customCards, cards);
}

export function loadSeenCardIds(): string[] {
  const saved = safeRead<string[]>(KEYS.seenCards, []);
  return Array.isArray(saved) ? saved : [];
}

export function saveSeenCardIds(ids: string[]): void {
  safeWrite(KEYS.seenCards, ids);
}

export function loadBoardState(): BoardState {
  const defaults = createInitialBoardState();
  const saved = safeRead<Partial<BoardState>>(KEYS.board, {});
  return {
    ...defaults,
    ...saved,
    positions: {
      1: Math.min(
        39,
        Math.max(0, saved.positions?.[1] ?? defaults.positions[1])
      ),
      2: Math.min(
        39,
        Math.max(0, saved.positions?.[2] ?? defaults.positions[2])
      ),
    },
    boardStats: {
      ...defaults.boardStats,
      ...(saved.boardStats ?? {}),
    },
    moveLog: Array.isArray(saved.moveLog) ? saved.moveLog : [],
  };
}

export function saveBoardState(state: BoardState): void {
  safeWrite(KEYS.board, state);
}
