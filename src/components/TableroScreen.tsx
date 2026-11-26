import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  Crown,
  Dices,
  Flag,
  Flame,
  HeartHandshake,
  HelpCircle,
  History,
  RefreshCw,
  RotateCcw,
  SkipForward,
  Sparkles,
  Users,
  Wand2,
  Zap,
} from 'lucide-react';
import {
  BOARD_TILES,
  CATEGORY_META,
  EVENT_THEME_LABELS,
  SURPRISE_EVENTS,
} from '../data/eventos';
import {
  advanceBoardPlayer,
  applyBoardEventEffect,
  createInitialBoardState,
  drawNextCard,
  drawRandomEvent,
  filterCardsByCategory,
  getBoustrophedonLayout,
  resetSeenIdsForPool,
} from '../game/engine';
import {
  BoardMoveLog,
  BoardState,
  BoardTile,
  BoardTileType,
  GameCard,
  GameCategory,
  GameSettings,
  SurpriseEvent,
} from '../types/game';
import { ConfirmModal } from './ConfirmModal';
import { Dice3D } from './Dice3D';
import { PlayerAvatar } from './PlayerAvatar';

interface TableroScreenProps {
  boardState: BoardState;
  allCards: GameCard[];
  seenIds: string[];
  seenEventIds: string[];
  settings: GameSettings;
  onUpdateBoard: (next: BoardState) => void;
  onUpdateSeenIds: (ids: string[]) => void;
  onUpdateSeenEventIds: (ids: string[]) => void;
  onTriggerSurpriseEvent: (ev: SurpriseEvent) => void;
  onRecordTileOutcome: (payload: {
    player: 1 | 2;
    tile: BoardTile;
    completed: boolean;
    detail: string;
  }) => void;
  onOpenGlobalStats: () => void;
  onRollSound: () => void;
  onStepSound: () => void;
  onRevealSound: () => void;
  onVictorySound: () => void;
}

interface ActiveTileChallenge {
  player: 1 | 2;
  roll: number;
  fromTile: number;
  tile: BoardTile;
  card?: GameCard | null;
  event?: SurpriseEvent | null;
  eventNote?: string;
  reshuffledNotice?: string | null;
  awaitingCategoryPick?: boolean;
  chosenCategory?: GameCategory;
}

export const TableroScreen: React.FC<TableroScreenProps> = ({
  boardState,
  allCards,
  seenIds,
  seenEventIds,
  settings,
  onUpdateBoard,
  onUpdateSeenIds,
  onUpdateSeenEventIds,
  onTriggerSurpriseEvent,
  onRecordTileOutcome,
  onOpenGlobalStats,
  onRollSound,
  onStepSound,
  onRevealSound,
  onVictorySound,
}) => {
  const [rolling, setRolling] = useState(false);
  const [stepping, setStepping] = useState(false);
  const [diceFace, setDiceFace] = useState<number>(boardState.lastRoll ?? 1);
  const [displayPositions, setDisplayPositions] = useState<{
    1: number;
    2: number;
  }>(boardState.positions);
  const [challenge, setChallenge] = useState<ActiveTileChallenge | null>(null);
  const [columns, setColumns] = useState<number>(4);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const computeCols = () => {
      if (typeof window === 'undefined') return 4;
      if (window.innerWidth >= 1024) return 8;
      if (window.innerWidth >= 640) return 5;
      return 4;
    };
    const onResize = () => setColumns(computeCols());
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!stepping) {
      setDisplayPositions(boardState.positions);
    }
  }, [boardState.positions, stepping]);

  const drawCardForCategory = (
    cat: GameCategory,
    currentSeen: string[]
  ): { card: GameCard | null; reshuffledNotice: string | null } => {
    const pool = filterCardsByCategory(allCards, cat);
    if (pool.length === 0) {
      return { card: null, reshuffledNotice: null };
    }
    const res = drawNextCard(pool, currentSeen);
    if (!res.exhausted && res.card) {
      onUpdateSeenIds(res.nextSeenIds);
      return { card: res.card, reshuffledNotice: null };
    }

    // Category pool exhausted: reset only this category's seen IDs so board keeps flowing
    const cleanedSeen = resetSeenIdsForPool(pool, currentSeen);
    const retry = drawNextCard(pool, cleanedSeen);
    onUpdateSeenIds(retry.nextSeenIds);
    const catName = CATEGORY_META.find((c) => c.id === cat)?.label ?? cat;
    return {
      card: retry.card,
      reshuffledNotice: `Se completaron las tarjetas de ${catName}; el mazo se barajó de nuevo sin repetir.`,
    };
  };

  const openTileChallenge = (
    player: 1 | 2,
    roll: number,
    fromTile: number,
    landedTile: BoardTile,
    updatedBoardState: BoardState
  ) => {
    onRevealSound();

    if (
      landedTile.type === 'verdad' ||
      landedTile.type === 'reto' ||
      landedTile.type === 'yo_nunca' ||
      landedTile.type === 'sin_censura' ||
      landedTile.type === 'doble_desafio' ||
      landedTile.type === 'sorpresa'
    ) {
      const { card, reshuffledNotice } = drawCardForCategory(
        landedTile.type,
        seenIds
      );
      setChallenge({
        player,
        roll,
        fromTile,
        tile: landedTile,
        card,
        reshuffledNotice,
      });
      return;
    }

    if (landedTile.type === 'evento') {
      const evRes = drawRandomEvent(SURPRISE_EVENTS, seenEventIds);
      onUpdateSeenEventIds(evRes.nextSeenIds);
      onTriggerSurpriseEvent(evRes.event);

      const { nextState, effectNote } = applyBoardEventEffect(
        updatedBoardState,
        evRes.event,
        player,
        BOARD_TILES.length - 1
      );
      setDisplayPositions(nextState.positions);

      if (nextState.winner !== null) {
        onVictorySound();
        const goalTile = BOARD_TILES[BOARD_TILES.length - 1];
        const winLog: BoardMoveLog = {
          id: `log-${Date.now()}`,
          player,
          roll,
          fromTile,
          toTile: goalTile.index,
          tileLabel: goalTile.label,
          outcome: 'meta',
          summary: `${evRes.event.title}: ¡Llegó a la Gran Final (casilla 40)!`,
          timestamp: Date.now(),
        };
        onUpdateBoard({
          ...nextState,
          moveLog: [winLog, ...nextState.moveLog].slice(0, 30),
        });
        onRecordTileOutcome({
          player,
          tile: goalTile,
          completed: true,
          detail: `${evRes.event.title} · Victoria en casilla 40`,
        });
        return;
      }

      onUpdateBoard(nextState);

      if (evRes.event.effectType === 'choose_category') {
        setChallenge({
          player,
          roll,
          fromTile,
          tile: landedTile,
          event: evRes.event,
          eventNote: effectNote,
          awaitingCategoryPick: true,
        });
      } else if (evRes.event.effectType === 'surprise_card') {
        const { card, reshuffledNotice } = drawCardForCategory(
          'sorpresa',
          seenIds
        );
        setChallenge({
          player,
          roll,
          fromTile,
          tile: landedTile,
          event: evRes.event,
          card,
          reshuffledNotice,
          eventNote: effectNote,
        });
      } else if (
        evRes.event.effectType === 'both_answer' ||
        evRes.event.effectType === 'both_dare' ||
        evRes.event.effectType === 'hypothetical_both' ||
        evRes.event.effectType === 'jealousy_fantasy'
      ) {
        const { card, reshuffledNotice } = drawCardForCategory(
          'doble_desafio',
          seenIds
        );
        setChallenge({
          player,
          roll,
          fromTile,
          tile: landedTile,
          event: evRes.event,
          card,
          reshuffledNotice,
          eventNote: effectNote,
        });
      } else if (evRes.event.effectType === 'cross_question') {
        const { card, reshuffledNotice } = drawCardForCategory(
          'verdad',
          seenIds
        );
        setChallenge({
          player,
          roll,
          fromTile,
          tile: landedTile,
          event: evRes.event,
          card,
          reshuffledNotice,
          eventNote: effectNote,
        });
      } else {
        setChallenge({
          player,
          roll,
          fromTile,
          tile: landedTile,
          event: evRes.event,
          eventNote: effectNote,
        });
      }
    }
  };

  const handleRollDice = () => {
    if (rolling || stepping || challenge || boardState.winner !== null) return;
    setRolling(true);
    onRollSound();

    const activePlayer = boardState.currentTurn;
    const startPos = boardState.positions[activePlayer];
    let ticks = 0;

    const rollInterval = setInterval(() => {
      ticks += 1;
      setDiceFace(Math.floor(Math.random() * 6) + 1);
      if (ticks >= 7) {
        clearInterval(rollInterval);
        const finalRoll = Math.floor(Math.random() * 6) + 1;
        setDiceFace(finalRoll);
        setRolling(false);
        setStepping(true);

        const { nextState, landedIndex } = advanceBoardPlayer(
          boardState,
          finalRoll,
          BOARD_TILES.length - 1
        );

        let stepPos = startPos;
        const stepInterval = setInterval(() => {
          if (stepPos < landedIndex) {
            stepPos += 1;
            onStepSound();
            setDisplayPositions((prev) => ({
              ...prev,
              [activePlayer]: stepPos,
            }));
          } else {
            clearInterval(stepInterval);
            setStepping(false);

            const landedTile = BOARD_TILES[landedIndex];
            if (nextState.winner !== null) {
              onVictorySound();
              const winLog: BoardMoveLog = {
                id: `log-${Date.now()}`,
                player: activePlayer,
                roll: finalRoll,
                fromTile: startPos,
                toTile: landedIndex,
                tileLabel: landedTile.label,
                outcome: 'meta',
                summary: '¡Llegó a la Gran Final (casilla 40)!',
                timestamp: Date.now(),
              };
              const finalBoardState: BoardState = {
                ...nextState,
                moveLog: [winLog, ...nextState.moveLog].slice(0, 30),
              };
              onUpdateBoard(finalBoardState);
              onRecordTileOutcome({
                player: activePlayer,
                tile: landedTile,
                completed: true,
                detail: 'Victoria en la casilla 40',
              });
              return;
            }

            onUpdateBoard(nextState);
            openTileChallenge(
              activePlayer,
              finalRoll,
              startPos,
              landedTile,
              nextState
            );
          }
        }, 140);
      }
    }, 65);
  };

  const handleSwapCard = () => {
    if (!challenge) return;
    const cat: GameCategory =
      challenge.chosenCategory ??
      (challenge.tile.type === 'verdad' ||
      challenge.tile.type === 'reto' ||
      challenge.tile.type === 'yo_nunca' ||
      challenge.tile.type === 'sin_censura' ||
      challenge.tile.type === 'doble_desafio' ||
      challenge.tile.type === 'sorpresa'
        ? challenge.tile.type
        : challenge.card?.category ?? 'verdad');

    const { card, reshuffledNotice } = drawCardForCategory(cat, seenIds);
    onRevealSound();
    setChallenge({ ...challenge, card, reshuffledNotice });
  };

  const handlePickCategoryFromEvent = (cat: GameCategory) => {
    if (!challenge) return;
    const { card, reshuffledNotice } = drawCardForCategory(cat, seenIds);
    onRevealSound();
    setChallenge({
      ...challenge,
      awaitingCategoryPick: false,
      chosenCategory: cat,
      card,
      reshuffledNotice,
    });
  };

  const handleResolveChallenge = (completed: boolean) => {
    if (!challenge) return;
    const pointsAdded = completed
      ? challenge.tile.type === 'sin_censura' ||
        challenge.tile.type === 'doble_desafio'
        ? 2
        : 1
      : 0;

    const detail =
      challenge.card?.text ??
      (challenge.event
        ? `${challenge.event.title}: ${challenge.event.description}`
        : challenge.tile.label);

    const newLog: BoardMoveLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      player: challenge.player,
      roll: challenge.roll,
      fromTile: challenge.fromTile,
      toTile: challenge.tile.index,
      tileLabel: challenge.tile.label,
      outcome:
        challenge.tile.type === 'evento' && !challenge.card
          ? 'evento'
          : completed
            ? 'cumplido'
            : 'saltado',
      summary: detail,
      timestamp: Date.now(),
    };

    const nextBoardStats =
      challenge.player === 1
        ? {
            ...boardState.boardStats,
            p1Completed: boardState.boardStats.p1Completed + (completed ? 1 : 0),
            p1Skipped: boardState.boardStats.p1Skipped + (!completed ? 1 : 0),
            p1Points: boardState.boardStats.p1Points + pointsAdded,
          }
        : {
            ...boardState.boardStats,
            p2Completed: boardState.boardStats.p2Completed + (completed ? 1 : 0),
            p2Skipped: boardState.boardStats.p2Skipped + (!completed ? 1 : 0),
            p2Points: boardState.boardStats.p2Points + pointsAdded,
          };

    onUpdateBoard({
      ...boardState,
      boardStats: nextBoardStats,
      moveLog: [newLog, ...boardState.moveLog].slice(0, 30),
    });

    onRecordTileOutcome({
      player: challenge.player,
      tile: challenge.tile,
      completed,
      detail,
    });
    setChallenge(null);
  };

  const handleResetBoard = () => {
    setChallenge(null);
    setRolling(false);
    setStepping(false);
    setDiceFace(1);
    const fresh = createInitialBoardState();
    setDisplayPositions(fresh.positions);
    onUpdateBoard(fresh);
  };

  const activePlayerObj =
    boardState.currentTurn === 1 ? settings.player1 : settings.player2;

  const p1Progress = Math.round(
    (displayPositions[1] / (BOARD_TILES.length - 1)) * 100
  );
  const p2Progress = Math.round(
    (displayPositions[2] / (BOARD_TILES.length - 1)) * 100
  );

  const snakeCells = getBoustrophedonLayout(BOARD_TILES, columns);

  const tileMeta = (type: BoardTileType) => {
    switch (type) {
      case 'verdad':
        return {
          classes: 'bg-[#240b29] border-fuchsia-400/35 text-fuchsia-100',
          icon: <HelpCircle size={14} className="text-fuchsia-300 shrink-0" />,
          labelText: 'Verdad',
        };
      case 'reto':
        return {
          classes: 'bg-[#2d0c19] border-rose-500/40 text-rose-100',
          icon: <Zap size={14} className="text-rose-400 shrink-0" />,
          labelText: 'Reto',
        };
      case 'yo_nunca':
        return {
          classes: 'bg-[#1c0d29] border-purple-400/35 text-purple-100',
          icon: (
            <HeartHandshake size={14} className="text-purple-300 shrink-0" />
          ),
          labelText: 'Yo Nunca',
        };
      case 'evento':
        return {
          classes: 'bg-[#281611] border-amber-400/40 text-amber-100',
          icon: <Sparkles size={14} className="text-amber-300 shrink-0" />,
          labelText: 'Evento',
        };
      case 'sin_censura':
        return {
          classes: 'bg-[#3d0818] border-rose-500/60 text-rose-100',
          icon: <Flame size={14} className="text-rose-400 shrink-0" />,
          labelText: 'Sin Censura',
        };
      case 'doble_desafio':
        return {
          classes: 'bg-[#17122f] border-violet-400/45 text-violet-100',
          icon: <Users size={14} className="text-violet-300 shrink-0" />,
          labelText: 'Doble Des.',
        };
      case 'sorpresa':
        return {
          classes: 'bg-[#2a0c23] border-pink-400/45 text-pink-100',
          icon: <Wand2 size={14} className="text-pink-300 shrink-0" />,
          labelText: 'Sorpresa',
        };
      case 'meta':
        return {
          classes:
            'bg-gradient-to-br from-rose-600/45 to-amber-500/30 border-amber-300/75 text-amber-50',
          icon: <Crown size={15} className="text-amber-300 shrink-0" />,
          labelText: 'Meta 40',
        };
      case 'inicio':
      default:
        return {
          classes: 'bg-[#1c131d] border-white/30 text-white',
          icon: <Flag size={14} className="text-rose-200 shrink-0" />,
          labelText: 'Salida',
        };
    }
  };

  return (
    <div className="space-y-5 pb-10">
      {/* Header + Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
            Tablero principal · 40 casillas
          </h2>
          <p className="text-xs text-[#c2aab6] tabular-nums mt-0.5">
            NOCHE SIN CENSURA · {boardState.turnsTaken} lanzamientos realizados
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (boardState.turnsTaken > 0 && boardState.winner === null) {
              setConfirmReset(true);
            } else {
              handleResetBoard();
            }
          }}
          className="min-h-[48px] px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-[#e6d1db] inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <RotateCcw size={14} />
          <span>Reiniciar tablero</span>
        </button>
      </div>

      {/* Progress & Position Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[
          {
            num: 1 as const,
            profile: settings.player1,
            pos: displayPositions[1],
            pct: p1Progress,
            barColor: 'bg-rose-500',
            badgeColor: 'text-rose-300',
          },
          {
            num: 2 as const,
            profile: settings.player2,
            pos: displayPositions[2],
            pct: p2Progress,
            barColor: 'bg-fuchsia-500',
            badgeColor: 'text-fuchsia-300',
          },
        ].map((p) => (
          <div
            key={p.num}
            className={`rounded-2xl bg-[#140914] border p-3.5 space-y-2 ${
              boardState.currentTurn === p.num && boardState.winner === null
                ? 'border-rose-500/50'
                : 'border-white/10'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <PlayerAvatar
                  avatar={p.profile.avatar}
                  playerNumber={p.num}
                  size="sm"
                  active={
                    boardState.currentTurn === p.num &&
                    boardState.winner === null
                  }
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">
                    {p.profile.name}
                  </p>
                  <p className={`text-xs ${p.badgeColor} tabular-nums`}>
                    Casilla {p.pos + 1} de 40
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-[#d7c0cb] tabular-nums">
                {p.pct}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className={`h-full ${p.barColor} transition-all duration-200`}
                style={{ width: `${Math.max(4, p.pct)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Turn & 6-Face Die Bar */}
      {boardState.winner === null ? (
        <div className="rounded-2xl bg-gradient-to-r from-[#250b1d] to-[#140914] border border-rose-500/35 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 w-full sm:w-auto">
            <PlayerAvatar
              avatar={activePlayerObj.avatar}
              playerNumber={boardState.currentTurn}
              size="md"
              active
            />
            <div>
              <p className="text-xs text-rose-300 font-medium">
                {boardState.pendingExtraRoll
                  ? '¡Turno extra! Vuelve a lanzar'
                  : 'Turno actual'}
              </p>
              <p className="text-lg font-semibold text-white">
                {activePlayerObj.name}
              </p>
              {boardState.skipNextTurnFor && (
                <p className="text-[11px] text-amber-300">
                  Próximo turno cedido para{' '}
                  {boardState.skipNextTurnFor === 1
                    ? settings.player1.name
                    : settings.player2.name}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3.5 w-full sm:w-auto justify-end">
            <Dice3D value={diceFace} rolling={rolling} />
            <button
              type="button"
              disabled={rolling || stepping || challenge !== null}
              onClick={handleRollDice}
              className="flex-1 sm:flex-initial min-h-[54px] px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-[#9f1239] hover:from-rose-500 hover:to-rose-600 disabled:opacity-50 text-white font-semibold text-base flex items-center justify-center gap-2 shadow-lg shadow-rose-950/60 cursor-pointer whitespace-nowrap"
            >
              <Dices size={20} />
              <span>
                {rolling
                  ? 'Girando...'
                  : stepping
                    ? 'Avanzando...'
                    : 'Lanzar dado'}
              </span>
            </button>
          </div>
        </div>
      ) : (
        <section
          aria-label="Resultados finales del tablero"
          className="animate-card-in rounded-3xl bg-gradient-to-br from-[#350c20] via-[#1c0916] to-[#0e050c] border border-amber-400/50 p-6 sm:p-8 shadow-2xl space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-amber-300 shrink-0">
                <Crown size={28} />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">
                  Meta Alcanzada · Casilla 40
                </p>
                <h3 className="font-display text-3xl sm:text-4xl font-bold text-white">
                  ¡Ganó{' '}
                  {boardState.winner === 1
                    ? settings.player1.name
                    : settings.player2.name}
                  !
                </h3>
              </div>
            </div>

            <div className="text-xs text-[#e2ccd7] tabular-nums">
              {boardState.turnsTaken} lanzamientos totales
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                name: settings.player1.name,
                avatar: settings.player1.avatar,
                num: 1 as const,
                completed: boardState.boardStats.p1Completed,
                skipped: boardState.boardStats.p1Skipped,
                points: boardState.boardStats.p1Points,
                pos: boardState.positions[1] + 1,
              },
              {
                name: settings.player2.name,
                avatar: settings.player2.avatar,
                num: 2 as const,
                completed: boardState.boardStats.p2Completed,
                skipped: boardState.boardStats.p2Skipped,
                points: boardState.boardStats.p2Points,
                pos: boardState.positions[2] + 1,
              },
            ].map((p) => (
              <div
                key={p.num}
                className="rounded-2xl bg-[#09050A]/70 border border-white/10 p-4 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <PlayerAvatar
                    avatar={p.avatar}
                    playerNumber={p.num}
                    size="sm"
                  />
                  <div>
                    <p className="font-semibold text-white text-sm">
                      {p.name}
                    </p>
                    <p className="text-xs text-[#bba2af] tabular-nums">
                      Casilla {p.pos}/40
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {settings.scoringEnabled && (
                    <div>
                      <span className="text-[#bba2af]">Puntos:</span>{' '}
                      <strong className="text-white tabular-nums">
                        {p.points}
                      </strong>
                    </div>
                  )}
                  <div>
                    <span className="text-[#bba2af]">Cumplidos:</span>{' '}
                    <strong className="text-white tabular-nums">
                      {p.completed}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#bba2af]">Saltados:</span>{' '}
                    <strong className="text-white tabular-nums">
                      {p.skipped}
                    </strong>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleResetBoard}
              className="flex-1 min-h-[50px] px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-[#9f1239] hover:from-rose-500 hover:to-rose-600 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw size={17} />
              <span>Jugar otra partida</span>
            </button>
            <button
              type="button"
              onClick={onOpenGlobalStats}
              className="min-h-[50px] px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <BarChart3 size={17} />
              <span>Estadísticas e historial</span>
            </button>
          </div>
        </section>
      )}

      {/* Visual Snake-Path 40-Tile Board */}
      <section aria-label="Camino visual del tablero">
        <div className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-8 gap-1.5 sm:gap-2">
          {snakeCells.map((cell) => {
            const { tile, stepDir } = cell;
            const meta = tileMeta(tile.type);
            const p1Here = displayPositions[1] === tile.index;
            const p2Here = displayPositions[2] === tile.index;

            return (
              <div
                key={tile.index}
                data-testid={`board-tile-${tile.index + 1}`}
                className={`relative rounded-2xl border p-2 min-h-[76px] sm:min-h-[84px] flex flex-col justify-between transition-all duration-150 ${
                  meta.classes
                } ${
                  p1Here || p2Here
                    ? 'ring-2 ring-white/90 shadow-lg shadow-rose-950/60 scale-[1.02] z-10'
                    : ''
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-bold tabular-nums opacity-85">
                    {tile.index + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    {meta.icon}
                    {stepDir === 'right' && (
                      <ArrowRight
                        size={11}
                        className="opacity-45 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    {stepDir === 'left' && (
                      <ArrowLeft
                        size={11}
                        className="opacity-45 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    {stepDir === 'down' && (
                      <ArrowDown
                        size={11}
                        className="opacity-55 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </div>

                <p className="text-[11px] sm:text-xs font-semibold leading-tight mt-1 truncate">
                  {meta.labelText}
                </p>

                <div className="flex items-center gap-1 min-h-[20px] mt-1">
                  {p1Here && (
                    <span
                      title={settings.player1.name}
                      data-testid="board-pawn-1"
                      className="inline-flex items-center justify-center px-1 py-0.5 rounded-md bg-rose-600 border border-rose-300/60 text-white text-[9px] sm:text-[10px] font-bold shadow-sm truncate min-w-0"
                    >
                      1·
                      {p2Here
                        ? settings.player1.name.slice(0, 2)
                        : settings.player1.name.slice(0, 4)}
                    </span>
                  )}
                  {p2Here && (
                    <span
                      title={settings.player2.name}
                      data-testid="board-pawn-2"
                      className="inline-flex items-center justify-center px-1 py-0.5 rounded-md bg-fuchsia-600 border border-fuchsia-300/60 text-white text-[9px] sm:text-[10px] font-bold shadow-sm truncate min-w-0"
                    >
                      2·
                      {p1Here
                        ? settings.player2.name.slice(0, 2)
                        : settings.player2.name.slice(0, 4)}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Mobile Thumb-Zone Roll Button */}
      {boardState.winner === null && (
        <div className="sm:hidden">
          <button
            type="button"
            disabled={rolling || stepping || challenge !== null}
            onClick={handleRollDice}
            className="w-full min-h-[52px] px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-[#9f1239] hover:from-rose-500 hover:to-rose-600 disabled:opacity-50 text-white font-semibold text-base flex items-center justify-center gap-2 shadow-lg shadow-rose-950/60 cursor-pointer"
          >
            <Dices size={20} />
            <span>
              {rolling
                ? 'Girando...'
                : stepping
                  ? 'Avanzando...'
                  : `Lanzar dado (${activePlayerObj.name})`}
            </span>
          </button>
        </div>
      )}

      {/* Movement History Log */}
      <section
        aria-label="Historial de movimientos del tablero"
        className="rounded-2xl bg-[#140914] border border-white/10 p-4 sm:p-5 space-y-3"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <History size={16} className="text-rose-400" />
            <span>Historial de movimientos</span>
          </div>
          <span className="text-xs text-[#bba2af] tabular-nums">
            {boardState.moveLog.length} registros
          </span>
        </div>

        {boardState.moveLog.length === 0 ? (
          <p className="text-xs text-[#a58b99]">
            Lancen el dado para comenzar el recorrido desde la casilla 1.
          </p>
        ) : (
          <ul className="divide-y divide-white/10">
            {boardState.moveLog.slice(0, 8).map((entry) => {
              const pName =
                entry.player === 1
                  ? settings.player1.name
                  : settings.player2.name;
              return (
                <li
                  key={entry.id}
                  className="py-2.5 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-white">
                      {pName} sacó {entry.roll} · Casilla {entry.toTile + 1} (
                      {entry.tileLabel})
                    </p>
                    <p className="text-[#cbb4c1] mt-0.5 leading-relaxed">
                      {entry.summary}
                    </p>
                  </div>
                  <span className="text-[11px] font-medium text-rose-300 shrink-0 capitalize">
                    {entry.outcome}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Active Tile Modal */}
      {challenge &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tile-modal-title"
          >
          <div className="animate-card-in w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-gradient-to-b from-[#280b1f] to-[#120710] border border-rose-500/45 p-6 sm:p-7 shadow-2xl space-y-5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-rose-300">
                Casilla {challenge.tile.index + 1} · {challenge.tile.label}
              </span>
              <span className="text-[#d7c0cb]">
                {challenge.player === 1
                  ? settings.player1.name
                  : settings.player2.name}{' '}
                (sacó {challenge.roll})
              </span>
            </div>

            {challenge.reshuffledNotice && (
              <div className="rounded-xl bg-rose-950/60 border border-rose-500/30 px-3 py-2 text-xs text-rose-200">
                {challenge.reshuffledNotice}
              </div>
            )}

            {challenge.awaitingCategoryPick ? (
              <div className="space-y-4">
                <h3
                  id="tile-modal-title"
                  className="font-display text-2xl sm:text-3xl font-semibold text-white"
                >
                  {challenge.event?.title}: elige la categoría para tu pareja
                </h3>
                <p className="text-sm text-[#d7c0cb]">
                  {challenge.event?.description}
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      { id: 'verdad', label: 'Verdad' },
                      { id: 'reto', label: 'Reto' },
                      { id: 'yo_nunca', label: 'Yo Nunca' },
                      { id: 'sin_censura', label: 'Sin Censura' },
                      { id: 'doble_desafio', label: 'Doble Desafío' },
                      { id: 'sorpresa', label: 'Sorpresa' },
                    ] as { id: GameCategory; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handlePickCategoryFromEvent(opt.id)}
                      className="min-h-[50px] px-4 py-3 rounded-2xl bg-rose-600/20 hover:bg-rose-600/35 border border-rose-500/40 text-white font-semibold text-sm cursor-pointer"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {challenge.event && (
                  <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 px-3.5 py-2.5 text-xs text-amber-200 space-y-1">
                    <p className="font-semibold text-amber-300">
                      {EVENT_THEME_LABELS[challenge.event.theme]} ·{' '}
                      {challenge.event.title}
                    </p>
                    <p>{challenge.event.description}</p>
                    {challenge.eventNote && (
                      <p className="font-semibold text-white">
                        {challenge.eventNote}
                      </p>
                    )}
                  </div>
                )}

                <h3
                  id="tile-modal-title"
                  className="font-display text-2xl sm:text-3xl font-semibold text-white leading-snug"
                >
                  {challenge.card
                    ? challenge.card.text
                    : challenge.event?.description}
                </h3>

                {(challenge.tile.type === 'doble_desafio' ||
                  challenge.event?.effectType === 'both_answer' ||
                  challenge.event?.effectType === 'both_dare' ||
                  challenge.event?.effectType === 'hypothetical_both' ||
                  challenge.event?.effectType === 'jealousy_fantasy') && (
                  <p className="text-xs text-fuchsia-200">
                    Dinámica compartida: participan ambos jugadores con
                    consentimiento mutuo.
                  </p>
                )}

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#bba2af]">
                    Sin castigos si deciden saltar
                  </span>
                  {challenge.card && (
                    <button
                      type="button"
                      onClick={handleSwapCard}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw size={14} />
                      <span>Siguiente tarjeta</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleResolveChallenge(true)}
                    className="min-h-[50px] px-5 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-[#9f1239] hover:from-rose-500 hover:to-rose-600 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Check size={18} />
                    <span>Continuar turno</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleResolveChallenge(false)}
                    className="min-h-[50px] px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <SkipForward size={17} />
                    <span>Saltar tarjeta</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>,
        document.body
      )}

      <ConfirmModal
        open={confirmReset}
        title="Reiniciar tablero"
        message="¿Seguro que desean reiniciar el tablero? Volverán a la casilla 1 y se limpiará el historial de esta partida."
        confirmLabel="Sí, reiniciar"
        onConfirm={() => {
          setConfirmReset(false);
          handleResetBoard();
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
};
