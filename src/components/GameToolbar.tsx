import React from 'react';
import { RotateCcw } from 'lucide-react';
import { ActiveModifier, GameSettings } from '../types/game';
import { PlayerAvatar } from './PlayerAvatar';

interface GameToolbarProps {
  title: string;
  counterLabel: string;
  activeTurn: 1 | 2;
  settings: GameSettings;
  activeModifiers: ActiveModifier[];
  onResetDeck?: () => void;
}

export const GameToolbar: React.FC<GameToolbarProps> = ({
  title,
  counterLabel,
  activeTurn,
  settings,
  activeModifiers,
  onResetDeck,
}) => {
  const activePlayer = activeTurn === 1 ? settings.player1 : settings.player2;

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl font-semibold text-white">
            {title}
          </h2>
          <p className="text-xs text-[#c2aab6] tabular-nums mt-0.5">
            {counterLabel}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div
            className="flex items-center gap-3 rounded-2xl bg-[#180a16] border border-rose-500/25 px-3.5 py-2"
            aria-live="polite"
          >
            <PlayerAvatar
              avatar={activePlayer.avatar}
              playerNumber={activeTurn}
              size="sm"
              active
            />
            <div>
              <p className="text-[11px] text-rose-300 font-medium">
                Turno actual
              </p>
              <p className="text-sm font-semibold text-white">
                {activePlayer.name}
              </p>
            </div>
          </div>

          {onResetDeck && (
            <button
              type="button"
              onClick={onResetDeck}
              aria-label="Reiniciar mazo de esta categoría"
              className="min-h-[48px] px-3.5 py-2 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-[#e6d1db] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw size={14} />
              <span>Reiniciar mazo</span>
            </button>
          )}
        </div>
      </div>

      {activeModifiers.length > 0 && (
        <div className="rounded-xl bg-[#210d1b] border border-amber-400/25 px-3.5 py-2 text-xs text-amber-200">
          Evento activo:{' '}
          {activeModifiers
            .map((m) => `${m.event.title} (${m.remainingRounds} rondas)`)
            .join(' · ')}
        </div>
      )}
    </div>
  );
};
