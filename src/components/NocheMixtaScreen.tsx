import React, { useEffect, useState } from 'react';
import { Check, RefreshCw, Settings, SkipForward, Sparkles } from 'lucide-react';
import { CATEGORY_META, SURPRISE_EVENTS } from '../data/eventos';
import {
  drawNextCard,
  drawRandomEvent,
  filterCardsByCategory,
  resetSeenIdsForPool,
} from '../game/engine';
import {
  ActiveModifier,
  GameCard,
  GameCategory,
  GameSettings,
  SurpriseEvent,
} from '../types/game';
import { DeckExhaustedCard } from './DeckExhaustedCard';
import { GameToolbar } from './GameToolbar';

interface NocheMixtaScreenProps {
  allCards: GameCard[];
  seenIds: string[];
  seenEventIds: string[];
  settings: GameSettings;
  activeModifiers: ActiveModifier[];
  onUpdateSeenIds: (ids: string[]) => void;
  onUpdateSeenEventIds: (ids: string[]) => void;
  onTriggerSurpriseEvent: (ev: SurpriseEvent) => void;
  onCompleteMixedRound: (payload: {
    player: 1 | 2;
    category: GameCategory | 'evento';
    completed: boolean;
    summary: string;
  }) => void;
  onOpenSettings: () => void;
  onRevealFeedback?: () => void;
}

const MODE_SEQUENCE: GameCategory[] = [
  'verdad',
  'reto',
  'yo_nunca',
  'quien_probable',
  'sin_censura',
  'doble_desafio',
  'sorpresa',
];

export const NocheMixtaScreen: React.FC<NocheMixtaScreenProps> = ({
  allCards,
  seenIds,
  seenEventIds,
  settings,
  activeModifiers,
  onUpdateSeenIds,
  onUpdateSeenEventIds,
  onTriggerSurpriseEvent,
  onCompleteMixedRound,
  onOpenSettings,
  onRevealFeedback,
}) => {
  const [roundNum, setRoundNum] = useState(1);
  const [activeTurn, setActiveTurn] = useState<1 | 2>(1);
  const [currentCard, setCurrentCard] = useState<GameCard | null>(null);
  const [currentEvent, setCurrentEvent] = useState<SurpriseEvent | null>(null);
  const [deckExhausted, setDeckExhausted] = useState(false);

  const categoryTitle = (cat: GameCategory) =>
    CATEGORY_META.find((c) => c.id === cat)?.label ?? cat;

  const drawNextMixed = (nextRound: number, currentSeen: string[] = seenIds) => {
    if (nextRound > 1 && nextRound % 6 === 0) {
      const evRes = drawRandomEvent(SURPRISE_EVENTS, seenEventIds);
      onUpdateSeenEventIds(evRes.nextSeenIds);
      onTriggerSurpriseEvent(evRes.event);
      setCurrentEvent(evRes.event);
      setCurrentCard(null);
      setDeckExhausted(false);
      return;
    }

    // Try sequence starting from round index, falling back to any category with unseen cards
    const startOffset = (nextRound - 1) % MODE_SEQUENCE.length;
    for (let i = 0; i < MODE_SEQUENCE.length; i++) {
      const cat = MODE_SEQUENCE[(startOffset + i) % MODE_SEQUENCE.length];
      const pool = filterCardsByCategory(allCards, cat);
      const res = drawNextCard(pool, currentSeen);
      if (!res.exhausted && res.card) {
        onUpdateSeenIds(res.nextSeenIds);
        setCurrentCard(res.card);
        setCurrentEvent(null);
        setDeckExhausted(false);
        onRevealFeedback?.();
        return;
      }
    }

    setCurrentCard(null);
    setCurrentEvent(null);
    setDeckExhausted(true);
  };

  useEffect(() => {
    if (!currentCard && !currentEvent && !deckExhausted) {
      drawNextMixed(1, seenIds);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleResetDeck = () => {
    const cleaned = resetSeenIdsForPool(allCards, seenIds);
    onUpdateSeenIds(cleaned);
    drawNextMixed(roundNum, cleaned);
  };

  const handleResolve = (completed: boolean) => {
    const label = currentEvent
      ? currentEvent.title
      : currentCard?.text ?? 'Ronda';
    onCompleteMixedRound({
      player: activeTurn,
      category: currentEvent ? 'evento' : currentCard?.category ?? 'verdad',
      completed,
      summary: label,
    });
    const nextRound = roundNum + 1;
    setRoundNum(nextRound);
    setActiveTurn((t) => (t === 1 ? 2 : 1));
    drawNextMixed(nextRound, seenIds);
  };

  const activePlayerName =
    activeTurn === 1 ? settings.player1.name : settings.player2.name;

  const remainingUnseen = allCards.filter((c) => !seenIds.includes(c.id)).length;

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={onOpenSettings}
          className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-[#d7c0cb] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Settings size={14} />
          <span>Ajustar pareja y audio</span>
        </button>
      </div>

      <GameToolbar
        title="NOCHE SIN CENSURA · Partida rápida"
        counterLabel={`Ronda ${roundNum} · ${remainingUnseen} de ${allCards.length} tarjetas sin repetir`}
        activeTurn={activeTurn}
        settings={settings}
        activeModifiers={activeModifiers}
        onResetDeck={handleResetDeck}
      />

      {deckExhausted ? (
        <DeckExhaustedCard
          categoryLabel="Partida rápida"
          totalCount={allCards.length}
          onResetDeck={handleResetDeck}
        />
      ) : currentEvent ? (
        <div
          key={currentEvent.id}
          className="animate-card-in rounded-3xl bg-gradient-to-br from-[#2d0d22] via-[#170915] to-[#0f060e] border border-amber-400/40 p-6 sm:p-8 shadow-2xl min-h-[220px] flex flex-col justify-between"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
            <Sparkles size={16} />
            <span>EVENTO ESPECIAL</span>
          </div>
          <div className="my-4 space-y-2">
            <h3 className="font-display text-3xl font-bold text-white">
              {currentEvent.title}
            </h3>
            <p className="text-base text-[#e7d4dd]">
              {currentEvent.description}
            </p>
          </div>
          <p className="text-xs text-amber-200/80">
            Aplicado automáticamente por {currentEvent.durationRounds}{' '}
            {currentEvent.durationRounds === 1 ? 'ronda' : 'rondas'}.
          </p>
        </div>
      ) : currentCard ? (
        <div
          key={currentCard.id}
          className="animate-card-in rounded-3xl bg-gradient-to-br from-[#2e0b1b] via-[#180814] to-[#0d050c] border border-rose-500/35 p-6 sm:p-8 shadow-2xl min-h-[220px] flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-rose-300 mb-4">
            <span>
              {categoryTitle(currentCard.category)}
              {currentCard.sinCensuraKind
                ? ` · ${currentCard.sinCensuraKind}`
                : ''}
              {currentCard.isCustom ? ' · CARTA PROPIA' : ''}
            </span>
            <span className="text-[#c2aab6]">{activePlayerName}</span>
          </div>

          <p className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-white leading-snug">
            {currentCard.text}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#bba2af]">
              Ronda #{roundNum} · Todo con consentimiento
            </span>
            <button
              type="button"
              onClick={() => drawNextMixed(roundNum, seenIds)}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw size={14} />
              <span>Siguiente tarjeta</span>
            </button>
          </div>
        </div>
      ) : null}

      {!deckExhausted && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleResolve(true)}
            className="min-h-[54px] px-6 py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-[#9f1239] hover:from-rose-500 hover:to-rose-600 text-white font-semibold text-base flex items-center justify-center gap-2 shadow-lg shadow-rose-950/60 cursor-pointer"
          >
            <Check size={19} />
            <span>
              {currentEvent
                ? 'Aceptar evento · Continuar'
                : 'Completado · Continuar turno'}
            </span>
          </button>

          {!currentEvent && (
            <button
              type="button"
              onClick={() => handleResolve(false)}
              className="min-h-[54px] px-6 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-[#e6d1db] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <SkipForward size={18} />
              <span>Saltar tarjeta (sin castigo)</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
