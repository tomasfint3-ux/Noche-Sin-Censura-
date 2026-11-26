import React, { useEffect, useMemo, useState } from 'react';
import { Check, Flame, RefreshCw, SkipForward } from 'lucide-react';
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

interface SinCensuraScreenProps {
  allCards: GameCard[];
  seenIds: string[];
  settings: GameSettings;
  activeModifiers: ActiveModifier[];
  onUpdateSeenIds: (ids: string[]) => void;
  onCompleteCard: (payload: {
    player: 1 | 2;
    completed: boolean;
    cardText: string;
  }) => void;
  onRevealFeedback?: () => void;
}

export const SinCensuraScreen: React.FC<SinCensuraScreenProps> = ({
  allCards,
  seenIds,
  settings,
  activeModifiers,
  onUpdateSeenIds,
  onCompleteCard,
  onRevealFeedback,
}) => {
  const pool = useMemo(
    () => filterCardsByCategory(allCards, 'sin_censura'),
    [allCards]
  );

  const [currentCard, setCurrentCard] = useState<GameCard | null>(null);
  const [deckExhausted, setDeckExhausted] = useState(false);
  const [roundNum, setRoundNum] = useState(1);
  const [activeTurn, setActiveTurn] = useState<1 | 2>(1);

  const drawCard = (currentSeen: string[], advance: boolean) => {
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
    if (advance) {
      setRoundNum((r) => r + 1);
      setActiveTurn((t) => (t === 1 ? 2 : 1));
    }
  };

  useEffect(() => {
    if (!deckExhausted && (!currentCard || !pool.some((c) => c.id === currentCard.id))) {
      drawCard(seenIds, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool]);

  const handleResetDeck = () => {
    const cleaned = resetSeenIdsForPool(pool, seenIds);
    onUpdateSeenIds(cleaned);
    drawCard(cleaned, false);
  };

  const handleFinish = (completed: boolean) => {
    if (!currentCard) return;
    onCompleteCard({
      player: activeTurn,
      completed,
      cardText: currentCard.text,
    });
    drawCard(seenIds, true);
  };

  const activePlayerName =
    activeTurn === 1 ? settings.player1.name : settings.player2.name;

  const remainingUnseen = pool.filter((c) => !seenIds.includes(c.id)).length;

  return (
    <div className="space-y-6 pb-8">
      <GameToolbar
        title="Sin censura"
        counterLabel={`Ronda ${roundNum} · ${remainingUnseen} de ${pool.length} disponibles sin repetir`}
        activeTurn={activeTurn}
        settings={settings}
        activeModifiers={activeModifiers}
        onResetDeck={handleResetDeck}
      />

      {deckExhausted ? (
        <DeckExhaustedCard
          categoryLabel="Sin censura"
          totalCount={pool.length}
          onResetDeck={handleResetDeck}
        />
      ) : (
        <>
          {currentCard && (
            <div
              key={currentCard.id}
              className="animate-card-in rounded-3xl bg-gradient-to-br from-[#3d0a1a] via-[#200712] to-[#0e0409] border border-rose-500/45 p-6 sm:p-8 shadow-2xl shadow-rose-950/30 min-h-[240px] flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-semibold mb-4">
                <span className="inline-flex items-center gap-1.5 text-rose-300">
                  <Flame size={15} />
                  <span>
                    SIN CENSURA
                    {currentCard.sinCensuraKind
                      ? ` · ${currentCard.sinCensuraKind}`
                      : ''}
                    {currentCard.isCustom ? ' · CARTA PROPIA' : ''}
                  </span>
                </span>
                <span className="text-rose-200/80">{activePlayerName}</span>
              </div>

              <p className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-white leading-snug">
                {currentCard.text}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#d6bac5]">
                  Siempre con consentimiento mutuo y sin revelar nada que no
                  quieran.
                </span>
                <button
                  type="button"
                  onClick={() => drawCard(seenIds, false)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw size={14} />
                  <span>Siguiente tarjeta</span>
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleFinish(true)}
              className="min-h-[54px] px-6 py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-[#9f1239] hover:from-rose-500 hover:to-rose-600 text-white font-semibold text-base flex items-center justify-center gap-2 shadow-lg shadow-rose-950/60 cursor-pointer"
            >
              <Check size={19} />
              <span>Completado · Continuar turno</span>
            </button>

            <button
              type="button"
              onClick={() => handleFinish(false)}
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
