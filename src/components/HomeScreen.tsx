import React from 'react';
import {
  BarChart3,
  BookOpen,
  BookPlus,
  Dices,
  Flame,
  HeartHandshake,
  HelpCircle,
  LockOpen,
  Play,
  RotateCw,
  Settings,
  Sparkles,
  Users,
  Wand2,
  Zap,
} from 'lucide-react';
import {
  ActiveModifier,
  BoardState,
  GameSettings,
  MatchStats,
  ScreenId,
} from '../types/game';
import { PlayerAvatar } from './PlayerAvatar';

interface HomeScreenProps {
  settings: GameSettings;
  stats: MatchStats;
  boardState: BoardState;
  customCount: number;
  totalCardsCount: number;
  seenCardsCount: number;
  activeModifiers: ActiveModifier[];
  onNavigate: (screen: ScreenId) => void;
  onOpenInstructions: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  settings,
  stats,
  boardState,
  customCount,
  totalCardsCount,
  seenCardsCount,
  activeModifiers,
  onNavigate,
  onOpenInstructions,
}) => {
  const hasSavedBoard =
    boardState.turnsTaken > 0 && boardState.winner === null;

  const secondaryItems: {
    id: ScreenId;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    accent?: string;
  }[] = [
    {
      id: 'tablero',
      title: 'Tablero principal',
      subtitle: '40 casillas · Dado 3D · 7 categorías',
      icon: <Dices size={22} strokeWidth={1.8} />,
    },
    {
      id: 'verdad_o_reto',
      title: 'Verdad o reto',
      subtitle: 'Preguntas íntimas y desafíos consentidos',
      icon: <Zap size={22} strokeWidth={1.8} />,
    },
    {
      id: 'yo_nunca',
      title: 'Yo nunca',
      subtitle: 'Secretos y confesiones compartidas',
      icon: <HeartHandshake size={22} strokeWidth={1.8} />,
    },
    {
      id: 'quien_probable',
      title: '¿Quién es más probable?',
      subtitle: 'Voto secreto de pareja sin censura',
      icon: <HelpCircle size={22} strokeWidth={1.8} />,
    },
    {
      id: 'sin_censura',
      title: 'Sin censura',
      subtitle: 'Confesiones profundas y retos directos',
      icon: <Flame size={22} strokeWidth={1.8} />,
      accent: 'border-rose-500/35 bg-gradient-to-br from-[#2a0c1b] to-[#160812]',
    },
    {
      id: 'doble_desafio',
      title: 'Doble desafío',
      subtitle: 'Retos compartidos y situaciones hipotéticas',
      icon: <Users size={22} strokeWidth={1.8} />,
    },
    {
      id: 'sorprendenos',
      title: 'Sorpresa',
      subtitle: 'Cartas aleatorias de toda la noche',
      icon: <Wand2 size={22} strokeWidth={1.8} />,
    },
    {
      id: 'eventos',
      title: 'Eventos especiales',
      subtitle: 'Confesiones dobles, turnos y giros reales',
      icon: <Sparkles size={22} strokeWidth={1.8} />,
    },
    {
      id: 'mis_cartas',
      title: 'Mis cartas',
      subtitle:
        customCount > 0
          ? `${customCount} cartas creadas · Editar y gestionar`
          : 'Crea preguntas y retos propios',
      icon: <BookPlus size={22} strokeWidth={1.8} />,
    },
  ];

  const playerSummaryText = (p: {
    questionsAnswered: number;
    daresCompleted: number;
    points: number;
  }) => {
    const base = `${p.questionsAnswered} resp · ${p.daresCompleted} retos`;
    return settings.scoringEnabled ? `${base} · ${p.points} pts` : base;
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-rose-500/25 bg-[#140914] shadow-2xl shadow-black/70">
        <img
          src="/src/assets/images/velvet_lounge_bg_1795681616950.jpg"
          alt="Ambiente nocturno íntimo para parejas"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#09050A] via-[#150814]/80 to-[#09050A]/45"
          aria-hidden="true"
        />

        <div className="relative z-10 p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-rose-200/85 mb-3">
              <span>+18 Solo Parejas</span>
              <span aria-hidden="true">·</span>
              <span>Modo único NOCHE SIN CENSURA</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {seenCardsCount}/{totalCardsCount} jugadas
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.03] [text-wrap:balance]">
              NOCHE SIN CENSURA
            </h1>

            <p className="mt-3 text-base sm:text-lg text-[#e7d4dd] max-w-lg leading-relaxed">
              Una noche, dos personas y cero preguntas aburridas. Todo con
              consentimiento mutuo y sin castigos.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              type="button"
              data-start="true"
              onClick={() => onNavigate('tablero')}
              className="min-h-[54px] px-7 py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-[#9f1239] hover:from-rose-500 hover:to-rose-600 text-white font-semibold text-base flex items-center justify-center gap-3 shadow-lg shadow-rose-950/60 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <Dices size={20} />
              <span>Jugar tablero (40)</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('noche_mixta')}
              className="min-h-[54px] px-6 py-3.5 rounded-2xl bg-[#270c22]/90 hover:bg-[#35112e] border border-fuchsia-400/45 text-fuchsia-100 font-semibold text-base flex items-center justify-center gap-2.5 shadow-lg shadow-black/50 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <Play size={19} fill="currentColor" />
              <span>Partida rápida</span>
            </button>
          </div>
        </div>
      </section>

      {/* Continue Saved Board Banner */}
      {hasSavedBoard && (
        <section
          aria-label="Continuar partida guardada"
          className="rounded-2xl bg-gradient-to-r from-[#280d20] to-[#170915] border border-rose-500/40 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-rose-600/20 border border-rose-500/35 flex items-center justify-center text-rose-300 shrink-0">
              <RotateCw size={20} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-rose-300">
                Partida guardada en progreso
              </p>
              <p className="text-sm font-semibold text-white tabular-nums">
                Tablero principal · {settings.player1.name} (casilla{' '}
                {boardState.positions[1] + 1}) vs {settings.player2.name}{' '}
                (casilla {boardState.positions[2] + 1})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('tablero')}
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-[#9f1239] hover:from-rose-500 hover:to-rose-600 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            Continuar tablero
          </button>
        </section>
      )}

      {/* Active Couple Strip */}
      <section
        aria-label="Resumen de pareja"
        className="rounded-2xl bg-[#140914] border border-white/10 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="flex items-center justify-between sm:justify-start gap-4 sm:gap-6">
          <div className="flex items-center gap-3 min-w-0">
            <PlayerAvatar avatar={settings.player1.avatar} playerNumber={1} />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {settings.player1.name}
              </p>
              <p className="text-xs text-[#c2aab6] tabular-nums">
                {playerSummaryText(stats.p1)}
              </p>
            </div>
          </div>

          <span className="text-xs font-medium text-rose-400/80 shrink-0">
            vs
          </span>

          <div className="flex items-center gap-3 min-w-0">
            <PlayerAvatar avatar={settings.player2.avatar} playerNumber={2} />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {settings.player2.name}
              </p>
              <p className="text-xs text-[#c2aab6] tabular-nums">
                {playerSummaryText(stats.p2)}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-white/10">
          <button
            type="button"
            onClick={() => onNavigate('estadisticas')}
            className="flex-1 sm:flex-initial min-h-[48px] px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium text-rose-100 flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <BarChart3 size={17} />
            <span>Estadísticas ({stats.roundsPlayed})</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('configuracion')}
            className="min-h-[48px] px-4 py-2 rounded-xl bg-rose-600/15 hover:bg-rose-600/25 border border-rose-500/30 text-sm font-medium text-rose-200 flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <LockOpen size={16} />
            <span>Jugadores y audio</span>
          </button>

          <button
            type="button"
            onClick={onOpenInstructions}
            className="min-h-[48px] px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium text-[#e6d1db] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookOpen size={16} />
            <span>Reglas</span>
          </button>
        </div>
      </section>

      {activeModifiers.length > 0 && (
        <section
          aria-label="Eventos activos"
          className="rounded-2xl bg-[#1d0b1a] border border-amber-400/25 px-4 py-3 flex items-center justify-between gap-3"
        >
          <div className="text-xs sm:text-sm text-amber-100">
            <span className="font-semibold text-amber-300">
              Evento activo:
            </span>{' '}
            {activeModifiers
              .map((m) => `${m.event.title} (${m.remainingRounds})`)
              .join(' · ')}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('eventos')}
            className="text-xs font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-4 shrink-0 min-h-[40px] px-2 cursor-pointer"
          >
            Ver
          </button>
        </section>
      )}

      {/* Categories & Tools Grid */}
      <section aria-label="Categorías y herramientas">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {secondaryItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`group text-left min-h-[84px] p-4 sm:p-5 rounded-2xl border transition-all duration-200 active:scale-[0.985] cursor-pointer flex items-center gap-4 ${
                item.accent ??
                'bg-[#140914] hover:bg-[#1c0c1b] border-white/10 hover:border-rose-500/35'
              }`}
            >
              <div className="w-12 h-12 rounded-xl bg-rose-600/15 border border-rose-500/25 text-rose-300 group-hover:text-rose-200 group-hover:bg-rose-600/25 flex items-center justify-center shrink-0 transition-colors">
                {item.icon}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-sans text-base font-semibold text-white group-hover:text-rose-100 leading-snug">
                  {item.title}
                </h2>
                <p className="text-xs text-[#bba2af] mt-0.5 leading-snug">
                  {item.subtitle}
                </p>
              </div>
            </button>
          ))}

          <button
            type="button"
            onClick={() => onNavigate('configuracion')}
            className="group text-left min-h-[84px] p-4 sm:p-5 rounded-2xl border bg-[#140914] hover:bg-[#1c0c1b] border-white/10 hover:border-rose-500/35 transition-all duration-200 active:scale-[0.985] cursor-pointer flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-rose-600/15 border border-rose-500/25 text-rose-300 group-hover:text-rose-200 group-hover:bg-rose-600/25 flex items-center justify-center shrink-0 transition-colors">
              <Settings size={22} strokeWidth={1.8} />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-sans text-base font-semibold text-white group-hover:text-rose-100 leading-snug">
                Configuración
              </h2>
              <p className="text-xs text-[#bba2af] mt-0.5 leading-snug">
                Jugadores, avatares, sonido y vibración
              </p>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
};
