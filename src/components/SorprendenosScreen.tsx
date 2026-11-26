import React, { useEffect, useState } from 'react';
import { Check, RefreshCw, SkipForward, Sparkles } from 'lucide-react';
import { CATEGORY_META } from '../data/eventos';
import { pickSurpriseCard, resetSeenIdsForPool } from '../game/engine';
import {
  ActiveModifier,
  GameCard,
  GameCategory,
  GameSettings,
} from '../types/game';
import { DeckExhaustedCard } from './DeckExhaustedCard';
import { GameToolbar } from './GameToolbar';

interface SorprendenosScreenProps {
  allCards: GameCard[];
  seenIds: string[];
  settings: GameSettings;
  activeModifiers: ActiveModifier[];
  onUpdateSeenIds: (ids: string[]) => void;
  onCompleteCard: (payload: {
    player: 1 | 2;
    category: GameCategory;
    completed: boolean;
    cardText: string;
  }) => void;
  onAnimateTick?: () => void;
  onRevealFeedback?: () => void;
}

const CATEGORIES: GameCategory[] = CATEGORY_META.map((c) => c.id);

export const SorprendenosScreen: React.FC<SorprendenosScreenProps> = ({
  allCards,
  seenIds,
  settings,
  activeModifiers,
  onUpdateSeenIds,
  onCompleteCard,
  onAnimateTick,
  onRevealFeedback,
}) => {
  const [activeTurn, setActiveTurn] = useState<1 | 2>(1);
  const [spinning, setSpinning] = useState<boolean>(true);
  const [previewCat, setPreviewCat] = useState<GameCategory>('sorpresa');
  const [currentCard, setCurrentCard] = useState<GameCard | null>(null);
  const [deckExhausted, setDeckExhausted] = useState(false);
  const [drawnCount, setDrawnCount] = useState<number>(0);

  const categoryLabel = (cat: GameCategory) =>
    CATEGORY_META.find((c) => c.id === cat)?.label ?? cat;

  const triggerSurprise = (currentSeen: string[]) => {
    setSpinning(true);
    setDeckExhausted(false);
    let ticks = 0;
    const interval = setInterval(() => {
      ticks += 1;
      setPreviewCat(CATEGORIES[ticks % CATEGORIES.length]);
      onAnimateTick?.();

      if (ticks >= 6) {
        clearInterval(interval);
        const res = pickSurpriseCard(allCards, currentSeen);
        if (res.exhausted || !res.card) {
          setCurrentCard(null);
          setDeckExhausted(true);
        } else {
          onUpdateSeenIds(res.nextSeenIds);
          setPreviewCat(res.category);
          setCurrentCard(res.card);
          setDrawnCount((c) => c + 1);
          onRevealFeedback?.();
        }
        setSpinning(false);
      }
    }, 80);
    return interval;
  };

  useEffect(() => {
    const id = triggerSurprise(seenIds);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleResetDeck = () => {
    const cleaned = resetSeenIdsForPool(allCards, seenIds);
    onUpdateSeenIds(cleaned);
    triggerSurprise(cleaned);
  };

  const handleResolve = (completed: boolean) => {
    if (!currentCard || spinning) return;
    onCompleteCard({
      player: activeTurn,
      category: currentCard.category,
      completed,
      cardText: currentCard.text,
    });
    setActiveTurn((t) => (t === 1 ? 2 : 1));
    triggerSurprise(seenIds);
  };

  const activePlayerName =
    activeTurn === 1 ? settings.player1.name : settings.player2.name;

  const remainingUnseen = allCards.filter((c) => !seenIds.includes(c.id)).length;

  return (
    <div className="space-y-6 pb-8">
      <GameToolbar
        title="Sorpresa"
        counterLabel={`Carta #${Math.max(1, drawnCount)} · ${remainingUnseen} de ${allCards.length} tarjetas disponibles sin repetir`}
        activeTurn={activeTurn}
        settings={settings}
        activeModifiers={activeModifiers}
        onResetDeck={handleResetDeck}
      />

      {spinning ? (
        <div
          aria-live="polite"
          className="rounded-3xl bg-gradient-to-br from-[#350d25] via-[#1b0917] to-[#0f060e] border border-rose-500/45 p-8 shadow-2xl min-h-[250px] flex flex-col items-center justify-center text-center space-y-4"
        >
          <div className="w-16 h-16 rounded-2xl bg-rose-600/25 border border-rose-400/50 flex items-center justify-center text-rose-200 animate-spin">
            <Sparkles size={28} />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-300">
            Eligiendo tarjeta sorpresa sin repetir...
          </p>
          <p className="font-display text-3xl sm:text-4xl font-bold text-white">
            {categoryLabel(previewCat)}
          </p>
        </div>
      ) : deckExhausted ? (
        <DeckExhaustedCard
          categoryLabel="Sorpresa (todas las categorías)"
          totalCount={allCards.length}
          onResetDeck={handleResetDeck}
        />
      ) : (
        <>
          {currentCard && (
            <div
              key={currentCard.id}
              className="animate-card-in rounded-3xl bg-gradient-to-br from-[#320c21] via-[#180814] to-[#0d050c] border border-rose-500/40 p-6 sm:p-8 shadow-2xl min-h-[250px] flex flex-col justify-between"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-rose-300 mb-4">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles size={14} />
                  <span>
                    {categoryLabel(currentCard.category)}
                    {currentCard.isCustom ? ' · CARTA PROPIA' : ''}
                  </span>
                </span>
                <span className="text-[#d7c0cb]">Turno: {activePlayerName}</span>
              </div>

              <p className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-white leading-snug">
                {currentCard.text}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#bba2af]">
                  Todo es voluntario · Cero castigos por saltar
                </span>
                <button
                  type="button"
                  onClick={() => triggerSurprise(seenIds)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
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
              disabled={!currentCard}
              onClick={() => handleResolve(true)}
              className="min-h-[54px] px-6 py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-[#9f1239] hover:from-rose-500 hover:to-rose-600 disabled:opacity-50 text-white font-semibold text-base flex items-center justify-center gap-2 shadow-lg shadow-rose-950/60 cursor-pointer"
            >
              <Check size={19} />
              <span>Completado · Continuar turno</span>
            </button>

            <button
              type="button"
              disabled={!currentCard}
              onClick={() => handleResolve(false)}
              className="min-h-[54px] px-6 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 disabled:opacity-50 text-[#e6d1db] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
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
