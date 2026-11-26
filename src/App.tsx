import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { YO_NUNCA_CARDS } from './data/yoNunca';
import { QUIEN_MAS_PROBABLE_CARDS } from './data/quienMasProbable';
import { VERDAD_O_RETO_CARDS } from './data/verdadOReto';
import { SIN_CENSURA_CARDS } from './data/sinCensura';
import { DOBLE_DESAFIO_CARDS } from './data/dobleDesafio';
import { SORPRESA_CARDS } from './data/sorpresa';
import {
  createInitialBoardState,
  createInitialStats,
  getPointsMultiplier,
  tickModifiers,
} from './game/engine';
import {
  ActiveModifier,
  BoardState,
  BoardTile,
  GameCard,
  GameCategory,
  GameSettings,
  HistoryEntry,
  MatchStats,
  ScreenId,
  SurpriseEvent,
} from './types/game';
import { playSound, triggerHaptic } from './utils/feedback';
import {
  loadBoardState,
  loadCustomCards,
  loadSeenCardIds,
  loadSettings,
  loadStats,
  saveBoardState,
  saveCustomCards,
  saveSeenCardIds,
  saveSettings,
  saveStats,
} from './utils/storage';
import { AgeGateModal } from './components/AgeGateModal';
import { InstruccionesModal } from './components/InstruccionesModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { HomeScreen } from './components/HomeScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { YoNuncaScreen } from './components/YoNuncaScreen';
import { QuienProbableScreen } from './components/QuienProbableScreen';
import { VerdadORetoScreen } from './components/VerdadORetoScreen';
import { SinCensuraScreen } from './components/SinCensuraScreen';
import { DobleDesafioScreen } from './components/DobleDesafioScreen';
import { TableroScreen } from './components/TableroScreen';
import { SorprendenosScreen } from './components/SorprendenosScreen';
import { EventosScreen } from './components/EventosScreen';
import { MisCartasScreen } from './components/MisCartasScreen';
import { EstadisticasScreen } from './components/EstadisticasScreen';
import { NocheMixtaScreen } from './components/NocheMixtaScreen';

export default function App() {
  const [settings, setSettings] = useState<GameSettings>(() => {
    const loaded = loadSettings();
    if (
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('autostart') === '1'
    ) {
      return { ...loaded, ageVerified: true };
    }
    return loaded;
  });

  const [stats, setStats] = useState<MatchStats>(() => loadStats());
  const [customCards, setCustomCards] = useState<GameCard[]>(() =>
    loadCustomCards()
  );
  const [seenIds, setSeenIds] = useState<string[]>(() => loadSeenCardIds());
  const [seenEventIds, setSeenEventIds] = useState<string[]>([]);
  const [boardState, setBoardState] = useState<BoardState>(() =>
    loadBoardState()
  );
  const [activeModifiers, setActiveModifiers] = useState<ActiveModifier[]>([]);
  const [screen, setScreen] = useState<ScreenId>('home');
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveStats(stats);
  }, [stats]);

  useEffect(() => {
    saveCustomCards(customCards);
  }, [customCards]);

  useEffect(() => {
    saveSeenCardIds(seenIds);
  }, [seenIds]);

  useEffect(() => {
    saveBoardState(boardState);
  }, [boardState]);

  useEffect(() => {
    document.body.dataset.state = settings.ageVerified ? 'playing' : 'title';
  }, [settings.ageVerified]);

  const allCards = useMemo<GameCard[]>(
    () => [
      ...YO_NUNCA_CARDS,
      ...QUIEN_MAS_PROBABLE_CARDS,
      ...VERDAD_O_RETO_CARDS,
      ...SIN_CENSURA_CARDS,
      ...DOBLE_DESAFIO_CARDS,
      ...SORPRESA_CARDS,
      ...customCards,
    ],
    [customCards]
  );

  const feedback = (
    sound: 'tap' | 'flip' | 'dice' | 'reveal' | 'success' | 'event' | 'victory',
    hapticMs: number | number[] = 18
  ) => {
    playSound(sound, settings.soundEnabled);
    triggerHaptic(hapticMs, settings.vibrationEnabled);
  };

  const navigate = (next: ScreenId) => {
    feedback('tap', 16);
    setScreen(next);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleConfirmAge = () => {
    feedback('success', [20, 30, 20]);
    setSettings((prev) => ({ ...prev, ageVerified: true }));
  };

  const pushHistory = (
    prevStats: MatchStats,
    mode: string,
    summary: string,
    outcome?: HistoryEntry['outcome']
  ): HistoryEntry[] => [
    {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      mode,
      outcome,
      summary,
      timestamp: Date.now(),
    },
    ...prevStats.history.slice(0, 39),
  ];

  const activateSurpriseEvent = (ev: SurpriseEvent) => {
    feedback('event', [25, 40, 25]);
    setStats((prev) => ({
      ...prev,
      eventsTriggered: prev.eventsTriggered + 1,
      history: pushHistory(
        prev,
        'Evento especial',
        `${ev.title}: ${ev.description}`,
        'evento'
      ),
    }));
    if (
      ev.effectType === 'double_points' ||
      ev.effectType === 'immunity' ||
      ev.effectType === 'custom_rule'
    ) {
      setActiveModifiers((prev) => [
        ...prev,
        { event: ev, remainingRounds: ev.durationRounds },
      ]);
    }
  };

  const handleYoNuncaRound = ({
    player,
    p1DidIt,
    p2DidIt,
    skipped,
    cardText,
  }: {
    player: 1 | 2;
    p1DidIt: boolean;
    p2DidIt: boolean;
    skipped: boolean;
    cardText: string;
  }) => {
    feedback(skipped ? 'tap' : 'flip', 18);
    const mult = getPointsMultiplier(activeModifiers);
    const ptsMult = settings.scoringEnabled ? mult : 0;
    const key = player === 1 ? 'p1' : 'p2';

    setStats((prev) => ({
      ...prev,
      roundsPlayed: prev.roundsPlayed + 1,
      cardsUsed: prev.cardsUsed + 1,
      yoNuncaSeen: prev.yoNuncaSeen + 1,
      p1: {
        ...prev.p1,
        yoNuncaHits: prev.p1.yoNuncaHits + (!skipped && p1DidIt ? 1 : 0),
        questionsAnswered: prev.p1.questionsAnswered + (skipped ? 0 : 1),
        skippedCount:
          prev.p1.skippedCount + (skipped && key === 'p1' ? 1 : 0),
        points: prev.p1.points + (!skipped && p1DidIt ? 1 * ptsMult : 0),
      },
      p2: {
        ...prev.p2,
        yoNuncaHits: prev.p2.yoNuncaHits + (!skipped && p2DidIt ? 1 : 0),
        questionsAnswered: prev.p2.questionsAnswered + (skipped ? 0 : 1),
        skippedCount:
          prev.p2.skippedCount + (skipped && key === 'p2' ? 1 : 0),
        points: prev.p2.points + (!skipped && p2DidIt ? 1 * ptsMult : 0),
      },
      history: pushHistory(
        prev,
        'Yo nunca',
        cardText,
        skipped ? 'saltado' : 'completado'
      ),
    }));
    setActiveModifiers((prev) => tickModifiers(prev));
  };

  const handleQuienProbableVotes = ({
    agreed,
    p1VotesAdded,
    p2VotesAdded,
    cardText,
  }: {
    agreed: boolean;
    p1VotesAdded: number;
    p2VotesAdded: number;
    cardText: string;
  }) => {
    feedback('reveal', [20, 25, 20]);
    const mult = getPointsMultiplier(activeModifiers);
    const ptsMult = settings.scoringEnabled ? mult : 0;
    setStats((prev) => ({
      ...prev,
      roundsPlayed: prev.roundsPlayed + 1,
      cardsUsed: prev.cardsUsed + 1,
      quienProbableTotal: prev.quienProbableTotal + 1,
      quienProbableConsensus:
        prev.quienProbableConsensus + (agreed ? 1 : 0),
      p1: {
        ...prev.p1,
        mostLikelyVotesReceived: prev.p1.mostLikelyVotesReceived + p1VotesAdded,
        questionsAnswered: prev.p1.questionsAnswered + 1,
        points: prev.p1.points + (agreed ? 1 * ptsMult : 0),
      },
      p2: {
        ...prev.p2,
        mostLikelyVotesReceived: prev.p2.mostLikelyVotesReceived + p2VotesAdded,
        questionsAnswered: prev.p2.questionsAnswered + 1,
        points: prev.p2.points + (agreed ? 1 * ptsMult : 0),
      },
      history: pushHistory(
        prev,
        '¿Quién es más probable?',
        `${cardText} (${agreed ? 'Coincidencia' : 'Dividido'})`,
        'completado'
      ),
    }));
    setActiveModifiers((prev) => tickModifiers(prev));
  };

  const handleQuienProbableSkip = (player: 1 | 2, cardText: string) => {
    feedback('tap', 15);
    const key = player === 1 ? 'p1' : 'p2';
    setStats((prev) => ({
      ...prev,
      roundsPlayed: prev.roundsPlayed + 1,
      cardsUsed: prev.cardsUsed + 1,
      [key]: {
        ...prev[key],
        skippedCount: prev[key].skippedCount + 1,
      },
      history: pushHistory(
        prev,
        '¿Quién es más probable?',
        cardText,
        'saltado'
      ),
    }));
  };

  const handleVerdadORetoOutcome = ({
    player,
    kind,
    completed,
    cardText,
  }: {
    player: 1 | 2;
    kind: 'verdad' | 'reto';
    completed: boolean;
    cardText: string;
  }) => {
    feedback(completed ? 'success' : 'tap', completed ? [20, 30] : 15);
    const mult = getPointsMultiplier(activeModifiers);
    const ptsMult = settings.scoringEnabled ? mult : 0;
    const key = player === 1 ? 'p1' : 'p2';

    setStats((prev) => ({
      ...prev,
      roundsPlayed: prev.roundsPlayed + 1,
      cardsUsed: prev.cardsUsed + 1,
      [key]: {
        ...prev[key],
        truthsCompleted:
          prev[key].truthsCompleted + (completed && kind === 'verdad' ? 1 : 0),
        daresCompleted:
          prev[key].daresCompleted + (completed && kind === 'reto' ? 1 : 0),
        questionsAnswered:
          prev[key].questionsAnswered +
          (completed && kind === 'verdad' ? 1 : 0),
        skippedCount: prev[key].skippedCount + (!completed ? 1 : 0),
        points: prev[key].points + (completed ? 2 * ptsMult : 0),
      },
      history: pushHistory(
        prev,
        kind === 'verdad' ? 'Verdad' : 'Reto',
        `${player === 1 ? settings.player1.name : settings.player2.name}: ${cardText}`,
        completed ? 'completado' : 'saltado'
      ),
    }));
    setActiveModifiers((prev) => tickModifiers(prev));
  };

  const handleSinCensuraOutcome = ({
    player,
    completed,
    cardText,
  }: {
    player: 1 | 2;
    completed: boolean;
    cardText: string;
  }) => {
    feedback(completed ? 'success' : 'tap', completed ? [25, 35] : 15);
    const mult = getPointsMultiplier(activeModifiers);
    const ptsMult = settings.scoringEnabled ? mult : 0;
    const key = player === 1 ? 'p1' : 'p2';

    setStats((prev) => ({
      ...prev,
      roundsPlayed: prev.roundsPlayed + 1,
      cardsUsed: prev.cardsUsed + 1,
      [key]: {
        ...prev[key],
        confessionsCompleted:
          prev[key].confessionsCompleted + (completed ? 1 : 0),
        questionsAnswered: prev[key].questionsAnswered + (completed ? 1 : 0),
        skippedCount: prev[key].skippedCount + (!completed ? 1 : 0),
        points: prev[key].points + (completed ? 2 * ptsMult : 0),
      },
      history: pushHistory(
        prev,
        'Sin censura',
        `${player === 1 ? settings.player1.name : settings.player2.name}: ${cardText}`,
        completed ? 'completado' : 'saltado'
      ),
    }));
    setActiveModifiers((prev) => tickModifiers(prev));
  };

  const handleDobleDesafioOutcome = ({
    player,
    completed,
    cardText,
  }: {
    player: 1 | 2;
    completed: boolean;
    cardText: string;
  }) => {
    feedback(completed ? 'success' : 'tap', completed ? [25, 35] : 15);
    const mult = getPointsMultiplier(activeModifiers);
    const ptsMult = settings.scoringEnabled ? mult : 0;
    const key = player === 1 ? 'p1' : 'p2';

    setStats((prev) => ({
      ...prev,
      roundsPlayed: prev.roundsPlayed + 1,
      cardsUsed: prev.cardsUsed + 1,
      p1: {
        ...prev.p1,
        doubleChallengesCompleted:
          prev.p1.doubleChallengesCompleted + (completed ? 1 : 0),
        daresCompleted: prev.p1.daresCompleted + (completed ? 1 : 0),
        points: prev.p1.points + (completed ? 2 * ptsMult : 0),
        skippedCount:
          prev.p1.skippedCount + (!completed && key === 'p1' ? 1 : 0),
      },
      p2: {
        ...prev.p2,
        doubleChallengesCompleted:
          prev.p2.doubleChallengesCompleted + (completed ? 1 : 0),
        daresCompleted: prev.p2.daresCompleted + (completed ? 1 : 0),
        points: prev.p2.points + (completed ? 2 * ptsMult : 0),
        skippedCount:
          prev.p2.skippedCount + (!completed && key === 'p2' ? 1 : 0),
      },
      history: pushHistory(
        prev,
        'Doble desafío',
        cardText,
        completed ? 'completado' : 'saltado'
      ),
    }));
    setActiveModifiers((prev) => tickModifiers(prev));
  };

  const handleBoardTileOutcome = ({
    player,
    tile,
    completed,
    detail,
  }: {
    player: 1 | 2;
    tile: BoardTile;
    completed: boolean;
    detail: string;
  }) => {
    feedback(completed ? 'success' : 'tap', 20);
    const mult = getPointsMultiplier(activeModifiers);
    const ptsMult = settings.scoringEnabled ? mult : 0;
    const key = player === 1 ? 'p1' : 'p2';

    const isQuestionTile =
      tile.type === 'verdad' ||
      tile.type === 'yo_nunca' ||
      tile.type === 'sorpresa';
    const isDareTile =
      tile.type === 'reto' || tile.type === 'doble_desafio';

    setStats((prev) => ({
      ...prev,
      roundsPlayed: prev.roundsPlayed + 1,
      cardsUsed: prev.cardsUsed + 1,
      boardGamesWon:
        tile.type === 'meta'
          ? {
              ...prev.boardGamesWon,
              [player]: prev.boardGamesWon[player] + 1,
            }
          : prev.boardGamesWon,
      [key]: {
        ...prev[key],
        points:
          prev[key].points +
          (completed
            ? (tile.type === 'sin_censura' || tile.type === 'doble_desafio'
                ? 2
                : 1) * ptsMult
            : 0),
        truthsCompleted:
          prev[key].truthsCompleted +
          (completed && tile.type === 'verdad' ? 1 : 0),
        questionsAnswered:
          prev[key].questionsAnswered + (completed && isQuestionTile ? 1 : 0),
        daresCompleted:
          prev[key].daresCompleted + (completed && isDareTile ? 1 : 0),
        confessionsCompleted:
          prev[key].confessionsCompleted +
          (completed && tile.type === 'sin_censura' ? 1 : 0),
        doubleChallengesCompleted:
          prev[key].doubleChallengesCompleted +
          (completed && tile.type === 'doble_desafio' ? 1 : 0),
        skippedCount: prev[key].skippedCount + (!completed ? 1 : 0),
      },
      history: pushHistory(
        prev,
        `Tablero · ${tile.label}`,
        `${player === 1 ? settings.player1.name : settings.player2.name}: ${detail}`,
        completed ? 'completado' : 'saltado'
      ),
    }));
    setActiveModifiers((prev) => tickModifiers(prev));
  };

  const handleCardRoundWithCategory = (
    modeLabel: string,
    {
      player,
      category,
      completed,
      summary,
    }: {
      player: 1 | 2;
      category: GameCategory | 'evento';
      completed: boolean;
      summary: string;
    }
  ) => {
    feedback(completed ? 'success' : 'tap', 20);
    const mult = getPointsMultiplier(activeModifiers);
    const ptsMult = settings.scoringEnabled ? mult : 0;
    const key = player === 1 ? 'p1' : 'p2';

    const isQuestion =
      category === 'verdad' ||
      category === 'yo_nunca' ||
      category === 'quien_probable' ||
      category === 'sorpresa';

    setStats((prev) => ({
      ...prev,
      roundsPlayed: prev.roundsPlayed + 1,
      cardsUsed: prev.cardsUsed + 1,
      [key]: {
        ...prev[key],
        points: prev[key].points + (completed ? 2 * ptsMult : 0),
        truthsCompleted:
          prev[key].truthsCompleted +
          (completed && category === 'verdad' ? 1 : 0),
        daresCompleted:
          prev[key].daresCompleted +
          (completed && (category === 'reto' || category === 'doble_desafio')
            ? 1
            : 0),
        confessionsCompleted:
          prev[key].confessionsCompleted +
          (completed && category === 'sin_censura' ? 1 : 0),
        doubleChallengesCompleted:
          prev[key].doubleChallengesCompleted +
          (completed && category === 'doble_desafio' ? 1 : 0),
        questionsAnswered:
          prev[key].questionsAnswered + (completed && isQuestion ? 1 : 0),
        skippedCount: prev[key].skippedCount + (!completed ? 1 : 0),
      },
      history: pushHistory(
        prev,
        modeLabel,
        `${player === 1 ? settings.player1.name : settings.player2.name}: ${summary}`,
        category === 'evento'
          ? 'evento'
          : completed
            ? 'completado'
            : 'saltado'
      ),
    }));
    setActiveModifiers((prev) => tickModifiers(prev));
  };

  const handleAddCustomCard = (card: GameCard) => {
    feedback('success', 20);
    setCustomCards((prev) => [card, ...prev]);
  };

  const handleUpdateCustomCard = (updated: GameCard) => {
    feedback('success', 18);
    setCustomCards((prev) =>
      prev.map((c) => (c.id === updated.id ? updated : c))
    );
  };

  const handleDeleteCustomCard = (id: string) => {
    feedback('tap', 15);
    setCustomCards((prev) => prev.filter((c) => c.id !== id));
  };

  const handleResetMatch = () => {
    feedback('tap', 20);
    setStats(createInitialStats());
    setBoardState(createInitialBoardState());
    setActiveModifiers([]);
  };

  const handleResetSeenDeck = () => {
    feedback('flip', 18);
    setSeenIds([]);
    setSeenEventIds([]);
  };

  const seenCount = useMemo(() => {
    const seenSet = new Set(seenIds);
    return allCards.filter((c) => seenSet.has(c.id)).length;
  }, [allCards, seenIds]);

  return (
    <div className="min-h-screen bg-[#09050A] text-[#FAF3F6] flex flex-col">
      {!settings.ageVerified && <AgeGateModal onConfirm={handleConfirmAge} />}

      <InstruccionesModal
        open={showInstructions}
        onClose={() => setShowInstructions(false)}
      />

      {/* Compact Sticky Top Bar */}
      <header className="sticky top-0 z-30 h-14 bg-[#09050A]/90 backdrop-blur-md border-b border-white/10 pt-safe">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          {screen === 'home' ? (
            <button
              type="button"
              onClick={() => navigate('home')}
              className="font-display text-lg sm:text-xl font-bold tracking-wide text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              NOCHE SIN CENSURA
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('home')}
              className="min-h-[44px] px-3 -ml-2 rounded-xl text-sm font-semibold text-rose-200 hover:text-white hover:bg-white/5 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft size={18} />
              <span>Menú</span>
            </button>
          )}

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              aria-label={
                settings.soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'
              }
              onClick={() =>
                setSettings((prev) => ({
                  ...prev,
                  soundEnabled: !prev.soundEnabled,
                }))
              }
              className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-white/10 text-[#d7c0cb] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              {settings.soundEnabled ? (
                <Volume2 size={19} />
              ) : (
                <VolumeX size={19} />
              )}
            </button>

            <button
              type="button"
              aria-label="Ver estadísticas"
              onClick={() => navigate('estadisticas')}
              className={`min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                screen === 'estadisticas'
                  ? 'bg-rose-600/25 text-rose-200'
                  : 'hover:bg-white/10 text-[#d7c0cb] hover:text-white'
              }`}
            >
              <BarChart3 size={19} />
            </button>

            <button
              type="button"
              aria-label="Configuración"
              onClick={() => navigate('configuracion')}
              className={`min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                screen === 'configuracion'
                  ? 'bg-rose-600/25 text-rose-200'
                  : 'hover:bg-white/10 text-[#d7c0cb] hover:text-white'
              }`}
            >
              <Settings size={19} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-safe">
        <div key={screen} className="animate-screen-in">
          {screen === 'home' && (
            <HomeScreen
              settings={settings}
              stats={stats}
              boardState={boardState}
              customCount={customCards.length}
              totalCardsCount={allCards.length}
              seenCardsCount={seenCount}
              activeModifiers={activeModifiers}
              onNavigate={navigate}
              onOpenInstructions={() => {
                feedback('tap', 15);
                setShowInstructions(true);
              }}
            />
          )}

          {screen === 'noche_mixta' && (
            <NocheMixtaScreen
              allCards={allCards}
              seenIds={seenIds}
              seenEventIds={seenEventIds}
              settings={settings}
              activeModifiers={activeModifiers}
              onUpdateSeenIds={setSeenIds}
              onUpdateSeenEventIds={setSeenEventIds}
              onTriggerSurpriseEvent={activateSurpriseEvent}
              onCompleteMixedRound={(payload) =>
                handleCardRoundWithCategory('NOCHE SIN CENSURA', payload)
              }
              onOpenSettings={() => navigate('configuracion')}
              onRevealFeedback={() => feedback('flip', 14)}
            />
          )}

          {screen === 'sorprendenos' && (
            <SorprendenosScreen
              allCards={allCards}
              seenIds={seenIds}
              settings={settings}
              activeModifiers={activeModifiers}
              onUpdateSeenIds={setSeenIds}
              onCompleteCard={(payload) =>
                handleCardRoundWithCategory('Sorpresa', {
                  player: payload.player,
                  category: payload.category,
                  completed: payload.completed,
                  summary: payload.cardText,
                })
              }
              onAnimateTick={() => playSound('tap', settings.soundEnabled)}
              onRevealFeedback={() => feedback('reveal', 18)}
            />
          )}

          {screen === 'tablero' && (
            <TableroScreen
              boardState={boardState}
              allCards={allCards}
              seenIds={seenIds}
              seenEventIds={seenEventIds}
              settings={settings}
              onUpdateBoard={setBoardState}
              onUpdateSeenIds={setSeenIds}
              onUpdateSeenEventIds={setSeenEventIds}
              onTriggerSurpriseEvent={activateSurpriseEvent}
              onRecordTileOutcome={handleBoardTileOutcome}
              onOpenGlobalStats={() => navigate('estadisticas')}
              onRollSound={() => feedback('dice', [20, 30, 20])}
              onStepSound={() => feedback('tap', 10)}
              onRevealSound={() => feedback('reveal', 16)}
              onVictorySound={() => feedback('victory', [40, 40, 80])}
            />
          )}

          {screen === 'yo_nunca' && (
            <YoNuncaScreen
              allCards={allCards}
              seenIds={seenIds}
              settings={settings}
              activeModifiers={activeModifiers}
              onUpdateSeenIds={setSeenIds}
              onRecordRound={handleYoNuncaRound}
              onRevealFeedback={() => feedback('flip', 14)}
            />
          )}

          {screen === 'quien_probable' && (
            <QuienProbableScreen
              allCards={allCards}
              seenIds={seenIds}
              settings={settings}
              activeModifiers={activeModifiers}
              onUpdateSeenIds={setSeenIds}
              onRecordVotes={handleQuienProbableVotes}
              onSkipCard={handleQuienProbableSkip}
              onRevealFeedback={() => feedback('flip', 14)}
            />
          )}

          {screen === 'verdad_o_reto' && (
            <VerdadORetoScreen
              allCards={allCards}
              seenIds={seenIds}
              settings={settings}
              activeModifiers={activeModifiers}
              onUpdateSeenIds={setSeenIds}
              onCompleteCard={handleVerdadORetoOutcome}
              onRevealFeedback={() => feedback('flip', 14)}
            />
          )}

          {screen === 'sin_censura' && (
            <SinCensuraScreen
              allCards={allCards}
              seenIds={seenIds}
              settings={settings}
              activeModifiers={activeModifiers}
              onUpdateSeenIds={setSeenIds}
              onCompleteCard={handleSinCensuraOutcome}
              onRevealFeedback={() => feedback('flip', 16)}
            />
          )}

          {screen === 'doble_desafio' && (
            <DobleDesafioScreen
              allCards={allCards}
              seenIds={seenIds}
              settings={settings}
              activeModifiers={activeModifiers}
              onUpdateSeenIds={setSeenIds}
              onCompleteCard={handleDobleDesafioOutcome}
              onRevealFeedback={() => feedback('flip', 16)}
            />
          )}

          {screen === 'eventos' && (
            <EventosScreen
              seenEventIds={seenEventIds}
              activeModifiers={activeModifiers}
              onUpdateSeenEventIds={setSeenEventIds}
              onActivateEvent={activateSurpriseEvent}
              onClearModifiers={() => {
                feedback('tap', 15);
                setActiveModifiers([]);
              }}
            />
          )}

          {screen === 'mis_cartas' && (
            <MisCartasScreen
              customCards={customCards}
              onAddCard={handleAddCustomCard}
              onUpdateCard={handleUpdateCustomCard}
              onDeleteCard={handleDeleteCustomCard}
            />
          )}

          {screen === 'configuracion' && (
            <SettingsScreen
              settings={settings}
              onUpdateSettings={(next) => {
                feedback('tap', 15);
                setSettings(next);
              }}
              onResetMatch={handleResetMatch}
              onResetSeenDeck={handleResetSeenDeck}
              onStartPlaying={() => navigate('tablero')}
            />
          )}

          {screen === 'estadisticas' && (
            <EstadisticasScreen
              settings={settings}
              stats={stats}
              boardState={boardState}
              allCards={allCards}
              seenIds={seenIds}
              onResetStats={handleResetMatch}
            />
          )}
        </div>
      </main>

      <OfflineIndicator />
    </div>
  );
}
