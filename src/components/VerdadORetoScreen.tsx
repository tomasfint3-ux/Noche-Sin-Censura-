import React, { useMemo, useState } from 'react';
import {
  Check,
  Flame,
  HelpCircle,
  RefreshCw,
  Shuffle,
  SkipForward,
} from 'lucide-react';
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

interface VerdadORetoScreenProps {
  allCards: GameCard[];
  seenIds: string[];
  settings: GameSettings;
  activeModifiers: ActiveModifier[];
  onUpdateSeenIds: (ids: string[]) => void;
  onCompleteCard: (payload: {
    player: 1 | 2;
    kind: 'verdad' | 'reto';
    completed: boolean;
    cardText: string;
  }) => void;
  onRevealFeedback?: () => void;
}

export const VerdadORetoScreen: React.FC<VerdadORetoScreenProps> = ({
  allCards,
  seenIds,
  settings,
  activeModifiers,
  onUpdateSeenIds,
  onCompleteCard,
  onRevealFeedback,
}) => {
  const verdadPool = useMemo(
    () => filterCardsByCategory(allCards, 'verdad'),
    [allCards]
  );
  const retoPool = useMemo(
    () => filterCardsByCategory(allCards, 'reto'),
    [allCards]
  );

  const [activeTurn, setActiveTurn] = useState<1 | 2>(1);
  const [roundNum, setRoundNum] = useState(1);
  const [selectedChoice, setSelectedChoice] = useState<'verdad' | 'reto' | null>(
    null
  );
  const [currentCard, setCurrentCard] = useState<GameCard | null>(null);
  const [exhaustedChoice, setExhaustedChoice] = useState<
    'verdad' | 'reto' | null
  >(null);

  const drawForChoice = (
    choice: 'verdad' | 'reto',
    currentSeen: string[] = seenIds
  ) => {
    const pool = choice === 'verdad' ? verdadPool : retoPool;
    const res = drawNextCard(pool, currentSeen);
    setSelectedChoice(choice);
    if (res.exhausted) {
      setCurrentCard(null);
      setExhaustedChoice(choice);
    } else {
      setExhaustedChoice(null);
      setCurrentCard(res.card);
      onUpdateSeenIds(res.nextSeenIds);
      onRevealFeedback?.();
    }
  };

  const handleResetDeck = (target?: 'verdad' | 'reto') => {
    const toResetPool =
      target === 'verdad'
        ? verdadPool
        : target === 'reto'
          ? retoPool
          : [...verdadPool, ...retoPool];
    const cleaned = resetSeenIdsForPool(toResetPool, seenIds);
    onUpdateSeenIds(cleaned);
    if (target) {
      drawForChoice(target, cleaned);
    } else {
      setExhaustedChoice(null);
      setCurrentCard(null);
      setSelectedChoice(null);
    }
  };

  const handleOutcome = (completed: boolean) => {
    if (!currentCard || !selectedChoice) return;
    onCompleteCard({
      player: activeTurn,
      kind: selectedChoice,
      completed,
      cardText: currentCard.text,
    });
    setCurrentCard(null);
    setSelectedChoice(null);
    setExhaustedChoice(null);
    setRoundNum((r) => r + 1);
    setActiveTurn((t) => (t === 1 ? 2 : 1));
  };

  const activePlayerName =
    activeTurn === 1 ? settings.player1.name : settings.player2.name;

  const unseenVerdad = verdadPool.filter((c) => !seenIds.includes(c.id)).length;
  const unseenReto = retoPool.filter((c) => !seenIds.includes(c.id)).length;

  return (
    <div className="space-y-6 pb-8">
      <GameToolbar
        title="Verdad o reto"
        counterLabel={`Ronda ${roundNum} · ${unseenVerdad} Verdades · ${unseenReto} Retos sin repetir`}
        activeTurn={activeTurn}
        settings={settings}
        activeModifiers={activeModifiers}
        onResetDeck={() => handleResetDeck()}
      />

      {exhaustedChoice ? (
        <div className="space-y-3">
          <DeckExhaustedCard
            categoryLabel={exhaustedChoice === 'verdad' ? 'Verdad' : 'Reto'}
            totalCount={
              exhaustedChoice === 'verdad' ? verdadPool.length : retoPool.length
            }
            onResetDeck={() => handleResetDeck(exhaustedChoice)}
          />
          <button
            type="button"
            onClick={() => {
              setExhaustedChoice(null);
              setSelectedChoice(null);
            }}
            className="w-full min-h-[48px] px-5 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-semibold text-[#e6d1db] cursor-pointer"
          >
            Volver a elegir Verdad o Reto
          </button>
        </div>
      ) : !currentCard ? (
        <div className="rounded-3xl bg-[#140914] border border-white/10 p-6 sm:p-8 text-center space-y-6">
          <div>
            <p className="text-xs font-semibold text-rose-300 uppercase tracking-wider mb-1">
              Es el turno de {activePlayerName}
            </p>
            <h3 className="font-display text-3xl sm:text-4xl font-semibold text-white">
              ¿Qué eliges esta ronda?
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => drawForChoice('verdad')}
              className="min-h-[124px] p-6 rounded-2xl bg-gradient-to-br from-[#2a0c22] to-[#160816] hover:from-[#36102b] border border-fuchsia-400/35 text-left flex flex-col justify-between transition-all active:scale-[0.98] cursor-pointer"
            >
              <HelpCircle size={26} className="text-fuchsia-300" />
              <div className="mt-4">
                <p className="text-2xl font-bold text-white tracking-tight">
                  VERDAD
                </p>
                <p className="text-xs text-[#cbb4c1] mt-1 tabular-nums">
                  {unseenVerdad} de {verdadPool.length} sin repetir
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => drawForChoice('reto')}
              className="min-h-[124px] p-6 rounded-2xl bg-gradient-to-br from-[#3b0c1c] to-[#1a070f] hover:from-[#4a1023] border border-rose-500/45 text-left flex flex-col justify-between transition-all active:scale-[0.98] cursor-pointer"
            >
              <Flame size={26} className="text-rose-400" />
              <div className="mt-4">
                <p className="text-2xl font-bold text-white tracking-tight">
                  RETO
                </p>
                <p className="text-xs text-[#d6bac5] mt-1 tabular-nums">
                  {unseenReto} de {retoPool.length} sin repetir
                </p>
              </div>
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              drawForChoice(Math.random() < 0.5 ? 'verdad' : 'reto')
            }
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-[#e6d1db] inline-flex items-center gap-2 cursor-pointer"
          >
            <Shuffle size={15} />
            <span>Elegir al azar</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div
            key={currentCard.id}
            className={`animate-card-in rounded-3xl p-6 sm:p-8 shadow-2xl shadow-black/60 min-h-[220px] flex flex-col justify-between border ${
              selectedChoice === 'reto'
                ? 'bg-gradient-to-br from-[#340b19] via-[#1c0811] to-[#10050a] border-rose-500/40'
                : 'bg-gradient-to-br from-[#230b29] via-[#16081a] to-[#0d0510] border-fuchsia-500/40'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-semibold mb-4">
              <span
                className={
                  selectedChoice === 'reto'
                    ? 'text-rose-300'
                    : 'text-fuchsia-300'
                }
              >
                {selectedChoice === 'reto' ? 'RETO' : 'VERDAD'}
                {currentCard.isCustom ? ' · CARTA PROPIA' : ''}
              </span>
              <span className="text-[#c2aab6]">{activePlayerName}</span>
            </div>

            <p className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-white leading-snug">
              {currentCard.text}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#bba2af]">
                Ronda #{roundNum} · Todo desafío requiere consentimiento mutuo
              </span>
              <button
                type="button"
                onClick={() =>
                  selectedChoice && drawForChoice(selectedChoice)
                }
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw size={14} />
                <span>Siguiente tarjeta</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleOutcome(true)}
              className="min-h-[54px] px-5 py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-[#9f1239] hover:from-rose-500 hover:to-rose-600 text-white font-semibold text-base flex items-center justify-center gap-2 cursor-pointer"
            >
              <Check size={19} />
              <span>Completado · Continuar turno</span>
            </button>

            <button
              type="button"
              onClick={() => handleOutcome(false)}
              className="min-h-[54px] px-5 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-[#e6d1db] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <SkipForward size={18} />
              <span>Saltar tarjeta (sin castigo)</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
