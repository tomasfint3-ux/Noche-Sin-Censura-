import React, { useState } from 'react';
import { BarChart3, RotateCcw } from 'lucide-react';
import { CATEGORY_META } from '../data/eventos';
import { BoardState, GameCard, GameSettings, MatchStats } from '../types/game';
import { ConfirmModal } from './ConfirmModal';
import { PlayerAvatar } from './PlayerAvatar';

interface EstadisticasScreenProps {
  settings: GameSettings;
  stats: MatchStats;
  boardState: BoardState;
  allCards: GameCard[];
  seenIds: string[];
  onResetStats: () => void;
}

export const EstadisticasScreen: React.FC<EstadisticasScreenProps> = ({
  settings,
  stats,
  boardState,
  allCards,
  seenIds,
  onResetStats,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const seenSet = new Set(seenIds);
  const totalQuestionsAnswered =
    stats.p1.questionsAnswered + stats.p2.questionsAnswered;
  const totalDaresCompleted =
    stats.p1.daresCompleted + stats.p2.daresCompleted;
  const totalSkipped = stats.p1.skippedCount + stats.p2.skippedCount;

  const totalSeenCards = allCards.filter((c) => seenSet.has(c.id)).length;
  const deckProgressPct =
    allCards.length > 0
      ? Math.round((totalSeenCards / allCards.length) * 100)
      : 0;

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
            Estadísticas e Historial
          </h2>
          <p className="text-sm text-[#c2aab6] mt-1 tabular-nums">
            {stats.roundsPlayed} rondas · {stats.cardsUsed} tarjetas vistas ·{' '}
            {stats.eventsTriggered} eventos activados
          </p>
        </div>

        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="min-h-[48px] px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-rose-200 inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <RotateCcw size={14} />
          <span>Reiniciar marcador</span>
        </button>
      </div>

      {/* Global Real Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-[#140914] border border-white/10 p-4">
          <p className="text-xs text-[#bba2af]">Rondas jugadas</p>
          <p className="text-2xl font-bold text-white tabular-nums mt-1">
            {stats.roundsPlayed}
          </p>
        </div>
        <div className="rounded-2xl bg-[#140914] border border-white/10 p-4">
          <p className="text-xs text-[#bba2af]">Preguntas respondidas</p>
          <p className="text-2xl font-bold text-white tabular-nums mt-1">
            {totalQuestionsAnswered}
          </p>
        </div>
        <div className="rounded-2xl bg-[#140914] border border-white/10 p-4">
          <p className="text-xs text-[#bba2af]">Retos completados</p>
          <p className="text-2xl font-bold text-rose-300 tabular-nums mt-1">
            {totalDaresCompleted}
          </p>
        </div>
        <div className="rounded-2xl bg-[#140914] border border-white/10 p-4">
          <p className="text-xs text-[#bba2af]">Tarjetas saltadas</p>
          <p className="text-2xl font-bold text-[#e6d1db] tabular-nums mt-1">
            {totalSkipped}
          </p>
        </div>
      </div>

      {/* Match & Deck Progress */}
      <section className="rounded-2xl bg-[#140914] border border-white/10 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Progreso real de la partida
            </h3>
            <p className="text-xs text-[#bba2af] tabular-nums mt-0.5">
              Mazo general: {totalSeenCards} de {allCards.length} tarjetas
              reveladas ({deckProgressPct}%) · Tablero: casilla{' '}
              {boardState.positions[1] + 1}/40 vs {boardState.positions[2] + 1}
              /40
            </p>
          </div>
          <span className="text-xs font-semibold text-rose-300 tabular-nums">
            {boardState.turnsTaken} tiradas en tablero
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {CATEGORY_META.map((cat) => {
            const catCards = allCards.filter((c) => c.category === cat.id);
            const catSeen = catCards.filter((c) => seenSet.has(c.id)).length;
            return (
              <div
                key={cat.id}
                className="rounded-xl bg-[#09050A]/80 border border-white/10 p-3"
              >
                <p className="text-[11px] font-medium text-[#c2aab6] truncate">
                  {cat.shortLabel}
                </p>
                <p className="text-sm font-bold text-white tabular-nums mt-0.5">
                  {catSeen}/{catCards.length}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Player Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { num: 1 as const, profile: settings.player1, data: stats.p1 },
          { num: 2 as const, profile: settings.player2, data: stats.p2 },
        ].map(({ num, profile, data }) => (
          <div
            key={num}
            className="rounded-3xl bg-[#140914] border border-white/10 p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <PlayerAvatar
                  avatar={profile.avatar}
                  playerNumber={num}
                  size="lg"
                />
                <div>
                  <p className="text-xs text-rose-300 font-medium">
                    Jugador {num}
                  </p>
                  <h3 className="text-xl font-bold text-white">
                    {profile.name}
                  </h3>
                </div>
              </div>
              {settings.scoringEnabled && (
                <div className="text-right">
                  <p className="text-2xl font-bold text-white tabular-nums">
                    {data.points}
                  </p>
                  <p className="text-xs text-[#bba2af]">Puntos</p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10 text-sm">
              <div>
                <p className="text-xs text-[#bba2af]">Preguntas respondidas</p>
                <p className="font-semibold text-white tabular-nums mt-0.5">
                  {data.questionsAnswered}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#bba2af]">Retos completados</p>
                <p className="font-semibold text-white tabular-nums mt-0.5">
                  {data.daresCompleted}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#bba2af]">Tarjetas saltadas</p>
                <p className="font-semibold text-white tabular-nums mt-0.5">
                  {data.skippedCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#bba2af]">Verdades</p>
                <p className="font-semibold text-white tabular-nums mt-0.5">
                  {data.truthsCompleted}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#bba2af]">Sin censura</p>
                <p className="font-semibold text-white tabular-nums mt-0.5">
                  {data.confessionsCompleted}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#bba2af]">Dobles desafíos</p>
                <p className="font-semibold text-white tabular-nums mt-0.5">
                  {data.doubleChallengesCompleted}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-[#c2aab6]">
              <span>Victorias en tablero</span>
              <span className="font-semibold text-white tabular-nums">
                {stats.boardGamesWon[num]}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* History Log */}
      <section className="rounded-2xl bg-[#140914] border border-white/10 p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <BarChart3 size={17} className="text-rose-400" />
            <span>Historial de preguntas y desafíos</span>
          </div>
          <span className="text-xs text-[#bba2af] tabular-nums">
            {stats.history.length} registros
          </span>
        </div>

        {stats.history.length === 0 ? (
          <p className="text-xs text-[#a58b99]">
            Aún no hay actividad registrada. Empiecen a jugar para ver aquí cada
            pregunta, reto y evento real.
          </p>
        ) : (
          <ul className="divide-y divide-white/10">
            {stats.history.slice(0, 20).map((entry) => (
              <li
                key={entry.id}
                className="py-2.5 flex items-start justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-rose-300">
                      {entry.mode}
                    </span>
                    {entry.outcome && (
                      <>
                        <span className="text-[#9e8492]">·</span>
                        <span className="text-[#d7c0cb] capitalize">
                          {entry.outcome}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-[#e6d1db] mt-0.5">{entry.summary}</p>
                </div>
                <span className="text-[#9e8492] shrink-0 tabular-nums">
                  {new Date(entry.timestamp).toLocaleTimeString('es-ES', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ConfirmModal
        open={confirmReset}
        title="Reiniciar estadísticas"
        message="Se limpiarán las estadísticas reales, el historial y el progreso del tablero. Tus cartas personalizadas permanecerán guardadas."
        confirmLabel="Sí, reiniciar"
        onConfirm={() => {
          onResetStats();
          setConfirmReset(false);
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
};
