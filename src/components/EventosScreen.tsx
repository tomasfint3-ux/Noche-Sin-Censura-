import React, { useState } from 'react';
import { Sparkles, Trash2 } from 'lucide-react';
import { EVENT_THEME_LABELS, SURPRISE_EVENTS } from '../data/eventos';
import { drawRandomEvent } from '../game/engine';
import { ActiveModifier, EventTheme, SurpriseEvent } from '../types/game';

interface EventosScreenProps {
  seenEventIds: string[];
  activeModifiers: ActiveModifier[];
  onUpdateSeenEventIds: (ids: string[]) => void;
  onActivateEvent: (ev: SurpriseEvent) => void;
  onClearModifiers: () => void;
}

const EVENT_THEMES: { id: EventTheme | 'all'; label: string }[] = [
  { id: 'all', label: 'Todos los eventos' },
  { id: 'confesion_doble', label: 'Confesiones dobles' },
  { id: 'pregunta_cruzada', label: 'Preguntas cruzadas' },
  { id: 'reto_ambos', label: 'Retos para ambos' },
  { id: 'cambio_turno', label: 'Cambios de turno' },
  { id: 'carta_sorpresa', label: 'Cartas sorpresa' },
  { id: 'desafio_especial', label: 'Desafíos especiales' },
  { id: 'celos_atraccion_fantasia', label: 'Celos, atracción y fantasías' },
  { id: 'situacion_hipotetica', label: 'Situaciones hipotéticas' },
];

export const EventosScreen: React.FC<EventosScreenProps> = ({
  seenEventIds,
  activeModifiers,
  onUpdateSeenEventIds,
  onActivateEvent,
  onClearModifiers,
}) => {
  const [selectedTheme, setSelectedTheme] = useState<EventTheme | 'all'>('all');
  const [lastEvent, setLastEvent] = useState<SurpriseEvent | null>(null);

  const handleDraw = () => {
    const pool =
      selectedTheme === 'all'
        ? SURPRISE_EVENTS
        : SURPRISE_EVENTS.filter((e) => e.theme === selectedTheme);
    const res = drawRandomEvent(pool.length > 0 ? pool : SURPRISE_EVENTS, seenEventIds);
    setLastEvent(res.event);
    onUpdateSeenEventIds(res.nextSeenIds);
    onActivateEvent(res.event);
  };

  return (
    <div className="space-y-6 pb-8">
      <div>
        <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
          Eventos especiales
        </h2>
        <p className="text-sm text-[#c2aab6] mt-1">
          Confesiones dobles, preguntas cruzadas, cambios de turno, fantasías y
          situaciones hipotéticas con efectos reales en la partida.
        </p>
      </div>

      {/* Theme Selector */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Tipo de evento">
        {EVENT_THEMES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedTheme(item.id)}
            className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              selectedTheme === item.id
                ? 'bg-rose-600 border-rose-500 text-white'
                : 'bg-[#140914] border-white/10 text-[#c2aab6] hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Draw Area */}
      <div className="rounded-3xl bg-gradient-to-br from-[#2a0c21] via-[#150814] to-[#0c050d] border border-amber-400/30 p-6 sm:p-8 text-center space-y-6">
        {lastEvent ? (
          <div
            key={lastEvent.id}
            className="animate-card-in space-y-3 py-4"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">
              {EVENT_THEME_LABELS[lastEvent.theme]} · {lastEvent.durationRounds}{' '}
              {lastEvent.durationRounds === 1 ? 'ronda' : 'rondas'}
            </p>
            <h3 className="font-display text-3xl sm:text-4xl font-bold text-white">
              {lastEvent.title}
            </h3>
            <p className="text-base text-[#e7d4dd] max-w-lg mx-auto leading-relaxed">
              {lastEvent.description}
            </p>
          </div>
        ) : (
          <div className="py-6 space-y-2">
            <Sparkles size={36} className="mx-auto text-amber-300" />
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white">
              ¿Listos para alterar la noche?
            </h3>
            <p className="text-sm text-[#c2aab6] max-w-md mx-auto">
              Cada evento modifica las reglas, los turnos o el tablero de forma
              real durante la partida.
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={handleDraw}
          className="w-full sm:w-auto min-h-[54px] px-8 py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-[#9f1239] hover:from-rose-500 hover:to-rose-600 text-white font-semibold text-base inline-flex items-center justify-center gap-2 shadow-lg shadow-rose-950/60 cursor-pointer"
        >
          <Sparkles size={19} />
          <span>Activar evento especial</span>
        </button>
      </div>

      {/* Active Modifiers */}
      <section className="rounded-2xl bg-[#140914] border border-white/10 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">
            Efectos activos en esta sesión ({activeModifiers.length})
          </h3>
          {activeModifiers.length > 0 && (
            <button
              type="button"
              onClick={onClearModifiers}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-rose-200 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 size={14} />
              <span>Limpiar</span>
            </button>
          )}
        </div>

        {activeModifiers.length === 0 ? (
          <p className="text-xs text-[#a58b99]">
            No hay efectos activos en este momento.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeModifiers.map((mod, idx) => (
              <div
                key={`${mod.event.id}-${idx}`}
                className="rounded-xl bg-[#09050A] border border-amber-400/25 p-3.5"
              >
                <div className="flex items-center justify-between text-xs text-amber-300 font-semibold mb-1">
                  <span>{mod.event.title}</span>
                  <span className="tabular-nums">
                    {mod.remainingRounds}{' '}
                    {mod.remainingRounds === 1 ? 'ronda' : 'rondas'}
                  </span>
                </div>
                <p className="text-xs text-[#d4bcc8]">
                  {mod.event.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
