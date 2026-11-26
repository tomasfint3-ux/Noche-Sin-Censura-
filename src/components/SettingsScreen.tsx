import React, { useState } from 'react';
import {
  Check,
  RotateCcw,
  ShieldCheck,
  Trophy,
  Vibrate,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AvatarId, GameSettings } from '../types/game';
import { playSound, triggerHaptic } from '../utils/feedback';
import { ConfirmModal } from './ConfirmModal';
import { PWAInstallButton } from './PWAInstallButton';
import { AVATAR_OPTIONS, PlayerAvatar } from './PlayerAvatar';

interface SettingsScreenProps {
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onResetMatch: () => void;
  onResetSeenDeck: () => void;
  onStartPlaying: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  onUpdateSettings,
  onResetMatch,
  onResetSeenDeck,
  onStartPlaying,
}) => {
  const [p1Name, setP1Name] = useState(settings.player1.name);
  const [p2Name, setP2Name] = useState(settings.player2.name);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'stats' | 'deck' | null>(
    null
  );

  const handleSaveNames = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean1 = p1Name.trim();
    const clean2 = p2Name.trim();
    if (!clean1 || !clean2) {
      setErrorMsg('Introduce el nombre de ambos jugadores para continuar.');
      return;
    }
    setErrorMsg(null);
    onUpdateSettings({
      ...settings,
      player1: { ...settings.player1, name: clean1 },
      player2: { ...settings.player2, name: clean2 },
    });
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 1800);
  };

  const updateAvatar = (player: 1 | 2, avatar: AvatarId) => {
    if (player === 1) {
      onUpdateSettings({
        ...settings,
        player1: { ...settings.player1, avatar },
      });
    } else {
      onUpdateSettings({
        ...settings,
        player2: { ...settings.player2, avatar },
      });
    }
  };

  const toggleSound = () => {
    const nextVal = !settings.soundEnabled;
    onUpdateSettings({
      ...settings,
      soundEnabled: nextVal,
    });
    if (nextVal) {
      playSound('success', true);
    }
  };

  const toggleVibration = () => {
    const nextVal = !settings.vibrationEnabled;
    onUpdateSettings({
      ...settings,
      vibrationEnabled: nextVal,
    });
    if (nextVal) {
      triggerHaptic([25, 35, 25], true);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
            Configuración de Pareja
          </h2>
          <p className="text-sm text-[#c2aab6] mt-1">
            Personaliza nombres, avatares, sonidos, vibración y marcador
            opcional.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            handleSaveNames();
            if (p1Name.trim() && p2Name.trim()) {
              onStartPlaying();
            }
          }}
          className="min-h-[48px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-[#9f1239] hover:from-rose-500 hover:to-rose-600 text-white text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
        >
          Guardar y Empezar
        </button>
      </div>

      {/* Players Configuration */}
      <form
        onSubmit={handleSaveNames}
        className="grid grid-cols-1 lg:grid-cols-2 gap-4"
      >
        {/* Jugador 1 */}
        <div className="rounded-2xl bg-[#140914] border border-rose-500/20 p-5 space-y-4">
          <div className="flex items-center gap-3">
            <PlayerAvatar
              avatar={settings.player1.avatar}
              playerNumber={1}
              size="lg"
            />
            <div>
              <span className="text-xs text-rose-300 font-medium">
                Jugador 1
              </span>
              <h3 className="text-base font-semibold text-white">
                {settings.player1.name}
              </h3>
            </div>
          </div>

          <div>
            <label
              htmlFor="p1-name-input"
              className="block text-xs font-medium text-[#d4bcc8] mb-1.5"
            >
              Nombre del Jugador 1
            </label>
            <input
              id="p1-name-input"
              type="text"
              maxLength={24}
              value={p1Name}
              onChange={(e) => {
                setP1Name(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              onBlur={() => {
                if (p1Name.trim() && p2Name.trim()) {
                  onUpdateSettings({
                    ...settings,
                    player1: { ...settings.player1, name: p1Name.trim() },
                  });
                }
              }}
              placeholder="Ej. Sofía"
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#09050A] border border-white/15 focus:border-rose-500 focus:outline-none text-white text-base sm:text-sm"
            />
          </div>

          <div>
            <p className="text-xs font-medium text-[#d4bcc8] mb-2">
              Elige avatar
            </p>
            <div className="grid grid-cols-4 gap-2">
              {AVATAR_OPTIONS.map((opt) => {
                const selected = settings.player1.avatar === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-label={`Avatar ${opt.label} para Jugador 1`}
                    onClick={() => updateAvatar(1, opt.id)}
                    className={`min-h-[48px] rounded-xl border flex flex-col items-center justify-center py-1.5 px-1 transition-all cursor-pointer ${
                      selected
                        ? 'bg-rose-600/25 border-rose-500 text-white'
                        : 'bg-[#09050A]/60 border-white/10 text-[#b79eab] hover:border-white/25'
                    }`}
                  >
                    <PlayerAvatar
                      avatar={opt.id}
                      playerNumber={1}
                      size="sm"
                    />
                    <span className="text-[11px] mt-1">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Jugador 2 */}
        <div className="rounded-2xl bg-[#140914] border border-fuchsia-500/20 p-5 space-y-4">
          <div className="flex items-center gap-3">
            <PlayerAvatar
              avatar={settings.player2.avatar}
              playerNumber={2}
              size="lg"
            />
            <div>
              <span className="text-xs text-fuchsia-300 font-medium">
                Jugador 2
              </span>
              <h3 className="text-base font-semibold text-white">
                {settings.player2.name}
              </h3>
            </div>
          </div>

          <div>
            <label
              htmlFor="p2-name-input"
              className="block text-xs font-medium text-[#d4bcc8] mb-1.5"
            >
              Nombre del Jugador 2
            </label>
            <input
              id="p2-name-input"
              type="text"
              maxLength={24}
              value={p2Name}
              onChange={(e) => {
                setP2Name(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              onBlur={() => {
                if (p1Name.trim() && p2Name.trim()) {
                  onUpdateSettings({
                    ...settings,
                    player2: { ...settings.player2, name: p2Name.trim() },
                  });
                }
              }}
              placeholder="Ej. Mateo"
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#09050A] border border-white/15 focus:border-fuchsia-400 focus:outline-none text-white text-base sm:text-sm"
            />
          </div>

          <div>
            <p className="text-xs font-medium text-[#d4bcc8] mb-2">
              Elige avatar
            </p>
            <div className="grid grid-cols-4 gap-2">
              {AVATAR_OPTIONS.map((opt) => {
                const selected = settings.player2.avatar === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-label={`Avatar ${opt.label} para Jugador 2`}
                    onClick={() => updateAvatar(2, opt.id)}
                    className={`min-h-[48px] rounded-xl border flex flex-col items-center justify-center py-1.5 px-1 transition-all cursor-pointer ${
                      selected
                        ? 'bg-fuchsia-600/25 border-fuchsia-400 text-white'
                        : 'bg-[#09050A]/60 border-white/10 text-[#b79eab] hover:border-white/25'
                    }`}
                  >
                    <PlayerAvatar
                      avatar={opt.id}
                      playerNumber={2}
                      size="sm"
                    />
                    <span className="text-[11px] mt-1">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="lg:col-span-2 rounded-xl bg-rose-950/60 border border-rose-500/40 px-4 py-3 text-sm text-rose-200">
            {errorMsg}
          </div>
        )}

        <div className="lg:col-span-2 flex items-center justify-end gap-3">
          <button
            type="submit"
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-sm font-semibold text-white flex items-center gap-2 cursor-pointer"
          >
            {savedFeedback ? <Check size={16} /> : null}
            <span>{savedFeedback ? 'Nombres guardados' : 'Aplicar nombres'}</span>
          </button>
        </div>
      </form>

      {/* Audio, Haptics & Optional Scoring Toggles */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <button
          type="button"
          onClick={toggleSound}
          className="min-h-[76px] p-4 rounded-2xl bg-[#140914] border border-white/10 hover:border-rose-500/30 flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-600/15 text-rose-300 flex items-center justify-center">
              {settings.soundEnabled ? (
                <Volume2 size={20} />
              ) : (
                <VolumeX size={20} />
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Sonidos</p>
              <p className="text-xs text-[#c2aab6]">
                {settings.soundEnabled
                  ? 'Activados (dado, cartas, fichas)'
                  : 'Desactivados'}
              </p>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
              settings.soundEnabled
                ? 'bg-rose-600 text-white'
                : 'bg-white/10 text-[#c2aab6]'
            }`}
          >
            {settings.soundEnabled ? 'ON' : 'OFF'}
          </span>
        </button>

        <button
          type="button"
          onClick={toggleVibration}
          className="min-h-[76px] p-4 rounded-2xl bg-[#140914] border border-white/10 hover:border-rose-500/30 flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-600/15 text-rose-300 flex items-center justify-center">
              <Vibrate size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Vibración</p>
              <p className="text-xs text-[#c2aab6]">
                {settings.vibrationEnabled
                  ? 'Activada en acciones'
                  : 'Desactivada'}
              </p>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
              settings.vibrationEnabled
                ? 'bg-rose-600 text-white'
                : 'bg-white/10 text-[#c2aab6]'
            }`}
          >
            {settings.vibrationEnabled ? 'ON' : 'OFF'}
          </span>
        </button>

        <button
          type="button"
          onClick={() =>
            onUpdateSettings({
              ...settings,
              scoringEnabled: !settings.scoringEnabled,
            })
          }
          className="min-h-[76px] p-4 rounded-2xl bg-[#140914] border border-white/10 hover:border-rose-500/30 flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-600/15 text-rose-300 flex items-center justify-center">
              <Trophy size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Puntuación</p>
              <p className="text-xs text-[#c2aab6]">
                {settings.scoringEnabled ? 'Opcional activa' : 'Modo relajado'}
              </p>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
              settings.scoringEnabled
                ? 'bg-rose-600 text-white'
                : 'bg-white/10 text-[#c2aab6]'
            }`}
          >
            {settings.scoringEnabled ? 'ON' : 'OFF'}
          </span>
        </button>
      </section>

      {/* Safety & Consent Charter */}
      <section className="rounded-2xl bg-[#140914] border border-rose-500/25 p-5 space-y-2.5">
        <div className="flex items-center gap-2 text-sm font-semibold text-rose-200">
          <ShieldCheck size={18} className="text-rose-400" />
          <span>Seguridad y consentimiento (+18)</span>
        </div>
        <ul className="text-xs text-[#d7c0cb] space-y-1.5 leading-relaxed">
          <li>• Ningún jugador está obligado a responder una pregunta.</li>
          <li>• Cualquier jugador puede saltarse un reto sin dar explicaciones.</li>
          <li>• No existen castigos ni penalizaciones por negarse.</li>
          <li>• Los desafíos físicos requieren consentimiento mutuo.</li>
          <li>
            • Nadie debe revelar nombres, secretos o experiencias personales si no
            lo desea.
          </li>
          <li>
            • Las fantasías con terceros son siempre hipotéticas, salvo
            consentimiento libre de todas las personas involucradas.
          </li>
        </ul>
      </section>

      {/* Install PWA on Android */}
      <section className="rounded-2xl bg-[#140914] border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-white">
            Uso sin internet y acceso rápido en Android
          </h3>
          <p className="text-xs text-[#c2aab6] mt-0.5">
            Todos los datos, cartas y estadísticas se guardan localmente en tu
            dispositivo sin conexión.
          </p>
        </div>
        <PWAInstallButton showGuideFallback />
      </section>

      {/* Reset Controls */}
      <section className="rounded-2xl bg-[#140914] border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-white">
            Reiniciar mazos o partida
          </h3>
          <p className="text-xs text-[#c2aab6] mt-0.5">
            Tus cartas personalizadas creadas en Mis Cartas siempre se conservan
            al reiniciar.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setConfirmAction('deck')}
            className="min-h-[48px] px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-[#e6d1db] flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw size={15} />
            <span>Reiniciar mazos</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmAction('stats')}
            className="min-h-[48px] px-4 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/60 border border-rose-500/30 text-xs font-semibold text-rose-200 flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw size={15} />
            <span>Reiniciar partida</span>
          </button>
        </div>
      </section>

      <ConfirmModal
        open={confirmAction !== null}
        title={
          confirmAction === 'stats'
            ? 'Reiniciar partida y estadísticas'
            : 'Reiniciar todos los mazos'
        }
        message={
          confirmAction === 'stats'
            ? 'Se limpiará el marcador, el historial y el progreso del tablero. Tus cartas personalizadas permanecerán intactas.'
            : 'Todas las tarjetas ya vistas volverán a estar disponibles sin repeticiones en esta partida.'
        }
        confirmLabel={
          confirmAction === 'stats' ? 'Sí, reiniciar partida' : 'Sí, reiniciar mazos'
        }
        onConfirm={() => {
          if (confirmAction === 'stats') onResetMatch();
          else if (confirmAction === 'deck') onResetSeenDeck();
          setConfirmAction(null);
        }}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};
