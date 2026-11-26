import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, RefreshCw, SkipForward, X } from 'lucide-react';
import {
  ActiveModifier,
  GameCard,
  GameSettings,
} from '../types/game';
import {
  drawNextCard,
  filterCardsByCategory,
  resetSeenIdsForPool,
} from '../game/engine';
import { DeckExhaustedCard } from './DeckExhaustedCard';
import { GameToolbar } from './GameToolbar';
import { PlayerAvatar } from './PlayerAvatar';

interface YoNuncaScreenProps {
  allCards: GameCard[];
  seenIds: string[];
  settings: GameSettings;
  activeModifiers: ActiveModifier[];
  onUpdateSeenIds: (ids: string[]) => void;
  onRecordRound: (payload: {
    player: 1 | 2;
    p1DidIt: boolean;
    p2DidIt: boolean;
    skipped: boolean;
    cardText: string;
  }) => void;
  onRevealFeedback?: () => void;
}

export const YoNuncaScreen: React.FC<YoNuncaScreenProps> = ({
  allCards,
  seenIds,
  settings,
  activeModifiers,
  onUpdateSeenIds,
  onRecordRound,
  onRevealFeedback,
}) => {
  const pool = useMemo(
    () => filterCardsByCategory(allCards, 'yo_nunca'),
    [allCards]
  );

  const [currentCard, setCurrentCard] = useState<GameCard | null>(null);
  const [deckExhausted, setDeckExhausted] = useState(false);
  const [questionCount, setQuestionCount] = useState(1);
  const [activeTurn, setActiveTurn] = useState<1 | 2>(1);
  const [p1Answer, setP1Answer] = useState<'yes' | 'no' | null>(null);
  const [p2Answer, setP2Answer] = useState<'yes' | 'no' | null>(null);

  const drawQuestion = (
    currentSeen: string[],
    incrementCount: boolean,
    switchTurn: boolean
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
    setP1Answer(null);
    setP2Answer(null);
    if (incrementCount) {
      setQuestionCount((c) => c + 1);
    }
    if (switchTurn) {
      setActiveTurn((t) => (t === 1 ? 2 : 1));
    }
  };

  useEffect(() => {
    if (!deckExhausted && (!currentCard || !pool.some((c) => c.id === currentCard.id))) {
      drawQuestion(seenIds, false, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool]);

  const handleResetDeck = () => {
    const cleanedSeen = resetSeenIdsForPool(pool, seenIds);
    onUpdateSeenIds(cleanedSeen);
    drawQuestion(cleanedSeen, false, false);
  };

  const bothAnswered = p1Answer !== null && p2Answer !== null;

  const handleContinue = () => {
    if (currentCard) {
      onRecordRound({
        player: activeTurn,
        p1DidIt: p1Answer === 'yes',
        p2DidIt: p2Answer === 'yes',
        skipped: false,
        cardText: currentCard.text,
      });
    }
    drawQuestion(seenIds, true, true);
  };

  const handleSkip = () => {
    if (currentCard) {
      onRecordRound({
        player: activeTurn,
        p1DidIt: false,
        p2DidIt: false,
        skipped: true,
        cardText: currentCard.text,
      });
    }
    drawQuestion(seenIds, true, true);
  };

  const remainingUnseen = pool.filter((c) => !seenIds.includes(c.id)).length;

  return (
    <div className="space-y-6 pb-8">
      <GameToolbar
        title="Yo nunca"
        counterLabel={`Tarjeta ${questionCount} · ${remainingUnseen} de ${pool.length} disponibles sin repetir`}
        activeTurn={activeTurn}
        settings={settings}
        activeModifiers={activeModifiers}
        onResetDeck={handleResetDeck}
      />

      {deckExhausted ? (
        <DeckExhaustedCard
          categoryLabel="Yo nunca"
          totalCount={pool.length}
          onResetDeck={handleResetDeck}
        />
      ) : (
        <>
          {currentCard && (
            <div
              key={currentCard.id}
              className="animate-card-in rounded-3xl bg-gradient-to-br from-[#240c1d] via-[#170915] to-[#0f060e] border border-rose-500/25 p-6 sm:p-8 shadow-2xl shadow-black/60 min-h-[210px] flex flex-col justify-between"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-rose-300/90 mb-4">
                <span>
                  YO NUNCA{currentCard.isCustom ? ' · CARTA PROPIA' : ''}
                </span>
                <span className="tabular-nums text-[#c2aab6]">
                  #{questionCount}
                </span>
              </div>

              <p className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-white leading-snug">
                {currentCard.text}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#bba2af]">
                  Respondan con sinceridad o salten la tarjeta sin explicaciones.
                </p>
                <button
                  type="button"
                  onClick={() => drawQuestion(seenIds, false, false)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw size={14} />
                  <span>Siguiente tarjeta</span>
                </button>
              </div>
            </div>
          )}

          {/* Both Players Responses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[#140914] border border-white/10 p-4 space-y-3">
              <div className="flex items-center gap-3">
                <PlayerAvatar
                  avatar={settings.player1.avatar}
                  playerNumber={1}
                  size="sm"
                />
                <span className="font-semibold text-sm text-white">
                  {settings.player1.name}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setP1Answer('yes')}
                  className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    p1Answer === 'yes'
                      ? 'bg-rose-600 border-rose-400 text-white shadow-md shadow-rose-950/60'
                      : 'bg-[#09050A] border-white/15 text-[#d7c0cb] hover:border-rose-500/40'
                  }`}
                >
                  <Check size={16} />
                  <span>Lo he hecho</span>
                </button>
                <button
                  type="button"
                  onClick={() => setP1Answer('no')}
                  className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    p1Answer === 'no'
                      ? 'bg-white/15 border-white/40 text-white'
                      : 'bg-[#09050A] border-white/15 text-[#d7c0cb] hover:border-white/30'
                  }`}
                >
                  <X size={16} />
                  <span>Nunca</span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-[#140914] border border-white/10 p-4 space-y-3">
              <div className="flex items-center gap-3">
                <PlayerAvatar
                  avatar={settings.player2.avatar}
                  playerNumber={2}
                  size="sm"
                />
                <span className="font-semibold text-sm text-white">
                  {settings.player2.name}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setP2Answer('yes')}
                  className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    p2Answer === 'yes'
                      ? 'bg-fuchsia-600 border-fuchsia-400 text-white shadow-md shadow-fuchsia-950/60'
                      : 'bg-[#09050A] border-white/15 text-[#d7c0cb] hover:border-fuchsia-500/40'
                  }`}
                >
                  <Check size={16} />
                  <span>Lo he hecho</span>
                </button>
                <button
                  type="button"
                  onClick={() => setP2Answer('no')}
                  className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    p2Answer === 'no'
                      ? 'bg-white/15 border-white/40 text-white'
                      : 'bg-[#09050A] border-white/15 text-[#d7c0cb] hover:border-white/30'
                  }`}
                >
                  <X size={16} />
                  <span>Nunca</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleContinue}
              className={`min-h-[54px] px-6 py-3.5 rounded-2xl font-semibold text-base flex items-center justify-center gap-2 transition-all cursor-pointer ${
                bothAnswered
                  ? 'bg-gradient-to-r from-rose-600 to-[#9f1239] hover:from-rose-500 hover:to-rose-600 text-white shadow-lg shadow-rose-950/60'
                  : 'bg-gradient-to-r from-rose-700/80 to-[#9f1239]/80 hover:from-rose-600 hover:to-[#9f1239] text-white'
              }`}
            >
              <span>Continuar turno</span>
              <ArrowRight size={19} />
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
        </>
      )}
    </div>
  );
};
