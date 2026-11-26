export type IntensityLevel =
  | 'SUAVE'
  | 'PICANTE'
  | 'ATREVIDO'
  | 'HOT'
  | 'SIN CENSURA';

export type ScreenId =
  | 'home'
  | 'noche_mixta'
  | 'tablero'
  | 'sorprendenos'
  | 'doble_desafio'
  | 'yo_nunca'
  | 'quien_probable'
  | 'verdad_o_reto'
  | 'sin_censura'
  | 'eventos'
  | 'mis_cartas'
  | 'configuracion'
  | 'estadisticas';

export type AvatarId =
  | 'wine_glass'
  | 'rose'
  | 'flame'
  | 'moon'
  | 'crown'
  | 'mask'
  | 'dice'
  | 'heart';

export interface PlayerProfile {
  id: 1 | 2;
  name: string;
  avatar: AvatarId;
}

export interface GameSettings {
  player1: PlayerProfile;
  player2: PlayerProfile;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  scoringEnabled: boolean;
  ageVerified: boolean;
}

export type GameCategory =
  | 'verdad'
  | 'reto'
  | 'yo_nunca'
  | 'quien_probable'
  | 'sin_censura'
  | 'doble_desafio'
  | 'sorpresa';

export type CardEntryType = 'pregunta' | 'reto';

export type SinCensuraKind = 'CONFESIÓN' | 'RETO' | 'RETO FINAL';

export interface GameCard {
  id: string;
  category: GameCategory;
  text: string;
  cardType?: CardEntryType;
  sinCensuraKind?: SinCensuraKind;
  intensity?: IntensityLevel;
  isInitial?: boolean;
  isCustom?: boolean;
}

export type EventTheme =
  | 'confesion_doble'
  | 'pregunta_cruzada'
  | 'reto_ambos'
  | 'cambio_turno'
  | 'carta_sorpresa'
  | 'desafio_especial'
  | 'celos_atraccion_fantasia'
  | 'situacion_hipotetica';

export type SurpriseEffectType =
  | 'double_points'
  | 'swap_turn'
  | 'direct_challenge'
  | 'immunity'
  | 'custom_rule'
  | 'swap_positions'
  | 'extra_roll'
  | 'skip_turn'
  | 'advance_2'
  | 'advance_3'
  | 'retreat_2'
  | 'choose_category'
  | 'both_answer'
  | 'partner_dare'
  | 'cross_question'
  | 'both_dare'
  | 'jealousy_fantasy'
  | 'hypothetical_both'
  | 'surprise_card';

export interface SurpriseEvent {
  id: string;
  title: string;
  description: string;
  theme: EventTheme;
  effectType: SurpriseEffectType;
  durationRounds: number;
}

export interface ActiveModifier {
  event: SurpriseEvent;
  remainingRounds: number;
}

export type BoardTileType =
  | 'inicio'
  | 'verdad'
  | 'reto'
  | 'yo_nunca'
  | 'evento'
  | 'sin_censura'
  | 'doble_desafio'
  | 'sorpresa'
  | 'meta';

export interface BoardTile {
  index: number; // 0 to 39
  label: string;
  type: BoardTileType;
}

export interface BoardSpecialChallenge {
  id: string;
  kind: 'bebida' | 'regla' | 'brindis' | 'accion';
  alcoholText: string;
  noAlcoholText: string;
}

export interface BoardMoveLog {
  id: string;
  player: 1 | 2;
  roll: number;
  fromTile: number;
  toTile: number;
  tileLabel: string;
  outcome: 'cumplido' | 'saltado' | 'evento' | 'meta';
  summary: string;
  timestamp: number;
}

export interface BoardSessionStats {
  p1Completed: number;
  p1Skipped: number;
  p1Points: number;
  p2Completed: number;
  p2Skipped: number;
  p2Points: number;
}

export interface PlayerStats {
  points: number;
  yoNuncaHits: number;
  truthsCompleted: number;
  daresCompleted: number;
  confessionsCompleted: number;
  doubleChallengesCompleted: number;
  mostLikelyVotesReceived: number;
  questionsAnswered: number;
  skippedCount: number;
}

export interface MatchStats {
  roundsPlayed: number;
  cardsUsed: number;
  yoNuncaSeen: number;
  quienProbableConsensus: number;
  quienProbableTotal: number;
  eventsTriggered: number;
  boardGamesWon: { 1: number; 2: number };
  p1: PlayerStats;
  p2: PlayerStats;
  history: HistoryEntry[];
}

export interface HistoryEntry {
  id: string;
  mode: string;
  category?: string;
  outcome?: 'completado' | 'saltado' | 'evento' | 'registrado';
  summary: string;
  timestamp: number;
}

export interface BoardState {
  positions: { 1: number; 2: number };
  currentTurn: 1 | 2;
  lastRoll: number | null;
  winner: 1 | 2 | null;
  turnsTaken: number;
  skipNextTurnFor: 1 | 2 | null;
  pendingExtraRoll: boolean;
  boardStats: BoardSessionStats;
  moveLog: BoardMoveLog[];
}
