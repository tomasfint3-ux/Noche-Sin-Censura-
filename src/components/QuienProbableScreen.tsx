import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Eye, RefreshCw, SkipForward, Sparkles } from 'lucide-react';
import {
  ActiveModifier,
  GameCard,
  GameSettings,
} from '../types/game';
import {
  drawNextCard,
  evaluateMostLikelyVotes,
  filterCardsByCategory,
  MostLikelyVote,
  resetSeenIdsForPool,
} from '../game/engine';
import { DeckExhaustedCard } from './DeckExhaustedCard';
import { GameToolbar } from './GameToolbar';
import { PlayerAvatar } from './PlayerAvatar';

interface QuienProbableScreenProps {
  allCards: GameCard[];
  seenIds: string[];
  settings: GameSettings;
  activeModifiers: ActiveModifier[];
  onUpdateSeenIds: (ids: string[]) => void;
  onRecordVotes: (payload: {
    agreed: boolean;
    p1VotesAdded: number;
    p2VotesAdded: number;
    cardText: string;
  }) => void;
  onSkipCard: (player: 1 | 2, cardText: string) => void;
  onRevealFeedback?: () => void;
}

export const QuienProbableScreen: React.FC<QuienProbableScreenProps> = ({
  allCards,
  seenIds,
  settings,
  activeModifiers,
  onUpdateSeenIds,
  onRecordVotes,
  onSkipCard,
  onRevealFeedback,
}) => {
  const pool = useMemo(
    () => filterCardsByCategory(allCards, 'quien_probable'),
    [allCards]
  );

  const [currentCard, setCurrentCard] = useState<GameCard | null>(null);
  const [deckExhausted, setDeckExhausted] = useState(false);
  const [roundNum, setRoundNum] = useState(1);
  const [activeTurn, setActiveTurn] = useState<1 | 2>(1);
  const [p1Pick, setP1Pick] = useState<MostLikelyVote | null>(null);
  const [p2Pick, setP2Pick] = useState<MostLikelyVote | null>(null);
  const [revealed, setRevealed] = useState(false);

  const drawQuestion = (
    currentSeen: string[],
    advanceRound: boolean
  ) => {
    const res = drawNextCard(pool, currentSeen);
    if (res.exhausted) {
      setCurrentCard(null);
      setDeckExhausted(true);
    } else {
      setDeckExhausted(false);
      setCurrentCard(res.card);
      onUpdateSeenIds(res.nextSeenIds);
      onRevealFeedback?.();
    }
    setP1Pick(null);
    setP2Pick(null);
    setRevealed(false);
    if (advanceRound) {
      setRoundNum((r) => r + 1);
      setActiveTurn((t) => (t === 1 ? 2 : 1));
    }
  };

  useEffect(() => {
    if (!deckExhausted && (!currentCard || !pool.some((c) => c.id === currentCard.id))) {
      drawQuestion(seenIds, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool]);

  const handleResetDeck = () => {
    const cleaned = resetSeenIdsForPool(pool, seenIds);
    onUpdateSeenIds(cleaned);
    drawQuestion(cleaned, false);
  };

  const voteLabel = (vote: MostLikelyVote | null) => {
    if (vote === 1) return settings.player1.name;
    if (vote === 2) return settings.player2.name;
    if (vote === 'both') return 'Ambos';
    return 'Pendiente';
  };

  const handleReveal = () => {
    if (!p1Pick || !p2Pick || !currentCard) return;
    const evaluation = evaluateMostLikelyVotes(p1Pick, p2Pick);
    setRevealed(true);
    onRecordVotes({
      ...evaluation,
      cardText: currentCard.text,
    });
  };

  const handleSkip = () => {
    if (currentCard) {
      onSkipCard(activeTurn, currentCard.text);
    }
    drawQuestion(seenIds, true);
  };

  const result =
    revealed && p1Pick && p2Pick
      ? evaluateMostLikelyVotes(p1Pick, p2Pick)
      : null;

  const remainingUnseen = pool.filter((c) => !seenIds.includes(c.id)).length;

  return (
    <div className="space-y-6 pb-8">
      <GameToolbar
        title="¿Quién es más probable?"
        counterLabel={`Ronda ${roundNum} · ${remainingUnseen} de ${pool.length} disponibles sin repetir`}
        activeTurn={activeTurn}
        settings={settings}
        activeModifiers={activeModifiers}
        onResetDeck={handleResetDeck}
      />

      {deckExhausted ? (
        <DeckExhaustedCard
          categoryLabel="¿Quién es más probable?"
          totalCount={pool.length}
          onResetDeck={handleResetDeck}
        />
      ) : (
        <>
          {currentCard && (
            <div
              key={currentCard.id}
              className="animate-card-in rounded-3xl bg-gradient-to-br from-[#230b20] via-[#150814] to-[#0e060e] border border-fuchsia-500/25 p-6 sm:p-8 shadow-2xl shadow-black/60 min-h-[190px] flex flex-col justify-between"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-fuchsia-300/90 mb-4">
                <span>
                  ¿QUIÉN ES MÁS PROBABLE?
                  {currentCard.isCustom ? ' · CARTA PROPIA' : ''}
                </span>
                <span className="tabular-nums text-[#c2aab6]">#{roundNum}</span>
              </div>

              <p className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-white leading-snug">
                {currentCard.text}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#bba2af]">
                  Cada uno elige en secreto quién encaja mejor, luego revelen sus
                  votos.
                </p>
                {!revealed && (
                  <button
                    type="button"
                    onClick={() => drawQuestion(seenIds, false)}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw size={14} />
                    <span>Siguiente tarjeta</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {!revealed ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#140914] border border-white/10 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <PlayerAvatar
                      avatar={settings.player1.avatar}
                      playerNumber={1}
                      size="sm"
                    />
                    <span className="text-sm font-semibold text-white">
                      Voto de {settings.player1.name}
                    </span>
                  </div>
                  <span className="text-xs text-rose-300">
                    {p1Pick ? 'Listo' : 'Elige'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {([1, 2, 'both'] as MostLikelyVote[]).map((opt) => (
                    <button
                      key={String(opt)}
                      type="button"
                      onClick={() => setP1Pick(opt)}
                      className={`min-h-[46px] px-2 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer truncate ${
                        p1Pick === opt
                          ? 'bg-rose-600 border-rose-400 text-white'
                          : 'bg-[#09050A] border-white/15 text-[#d7c0cb] hover:border-rose-500/40'
                      }`}
                    >
                      {voteLabel(opt)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-[#140914] border border-white/10 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <PlayerAvatar
                      avatar={settings.player2.avatar}
                      playerNumber={2}
                      size="sm"
                    />
                    <span className="text-sm font-semibold text-white">
                      Voto de {settings.player2.name}
                    </span>
                  </div>
                  <span className="text-xs text-fuchsia-300">
                    {p2Pick ? 'Listo' : 'Elige'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {([1, 2, 'both'] as MostLikelyVote[]).map((opt) => (
                    <button
                      key={String(opt)}
                      type="button"
                      onClick={() => setP2Pick(opt)}
                      className={`min-h-[46px] px-2 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer truncate ${
                        p2Pick === opt
                          ? 'bg-fuchsia-600 border-fuchsia-400 text-white'
                          : 'bg-[#09050A] border-white/15 text-[#d7c0cb] hover:border-fuchsia-500/40'
                      }`}
                    >
                      {voteLabel(opt)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="animate-card-in rounded-2xl bg-[#1b0b19] border border-rose-500/35 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-rose-300 font-semibold text-sm">
                  <Sparkles size={18} />
                  <span>
                    {result?.agreed
                      ? '¡Coincidencia total!'
                      : 'Opiniones divididas'}
                  </span>
                </div>
                <span className="text-xs text-[#c2aab6]">
                  {result?.agreed
                    ? settings.scoringEnabled
                      ? '+1 punto para cada uno'
                      : '¡Misma sintonía!'
                    : '¡Hora de comentarlo sin presiones!'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#09050A]/80 border border-white/10 p-3.5">
                  <p className="text-xs text-[#bba2af] mb-1">
                    {settings.player1.name} eligió:
                  </p>
                  <p className="text-base font-semibold text-white">
                    {voteLabel(p1Pick)}
                  </p>
                </div>
                <div className="rounded-xl bg-[#09050A]/80 border border-white/10 p-3.5">
                  <p className="text-xs text-[#bba2af] mb-1">
                    {settings.player2.name} eligió:
                  </p>
                  <p className="text-base font-semibold text-white">
                    {voteLabel(p2Pick)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {!revealed ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={!p1Pick || !p2Pick}
                onClick={handleReveal}
                className="min-h-[54px] px-6 py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-[#9f1239] disabled:opacity-40 disabled:cursor-not-allowed hover:from-rose-500 hover:to-rose-600 text-white font-semibold text-base flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Eye size={19} />
                <span>Revelar respuestas</span>
              </button>

              <button
                type="button"
                onClick={handleSkip}
                className="min-h-[54px] px-6 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-[#e6d1db] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <SkipForward size={18} />
                <span>Saltar tarjeta (sin castigo)</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => drawQuestion(seenIds, true)}
              className="w-full min-h-[54px] px-6 py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-[#9f1239] hover:from-rose-500 hover:to-rose-600 text-white font-semibold text-base flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>Continuar turno</span>
              <ArrowRight size={19} />
            </button>
          )}
        </>
      )}
    </div>
  );
};
