import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  showGuideFallback?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  showGuideFallback = false,
}) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } =
    usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          compact
            ? 'min-h-[44px] px-3 rounded-xl bg-rose-600/20 hover:bg-rose-600/35 border border-rose-500/40 text-xs font-semibold text-rose-100 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap'
            : 'min-h-[48px] px-5 py-2.5 rounded-2xl bg-gradient-to-r from-rose-600 to-[#9f1239] hover:from-rose-500 hover:to-rose-600 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-rose-950/50 cursor-pointer whitespace-nowrap'
        }
      >
        <Download size={16} />
        <span>Instalar app</span>
      </button>
    );
  }

  if (!isIOS && !showGuideFallback) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={
          compact
            ? 'min-h-[44px] px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-[#e6d1db] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap'
            : 'min-h-[48px] px-5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap'
        }
      >
        <Smartphone size={16} />
        <span>{isIOS ? 'Instalar en iPhone' : 'Cómo instalar app'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="animate-card-in w-full max-w-md rounded-3xl bg-gradient-to-b from-[#230c1c] to-[#120710] border border-rose-500/35 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3
                id="pwa-guide-title"
                className="font-display text-2xl font-semibold text-white"
              >
                Instalar NOCHE SIN CENSURA
              </h3>
              <button
                type="button"
                aria-label="Cerrar guía de instalación"
                onClick={() => setShowGuide(false)}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 text-[#d7c0cb] flex items-center justify-center cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2 text-sm text-[#e6d1db] list-decimal list-inside leading-relaxed">
                <li>Abre esta página en Safari.</li>
                <li>
                  Toca el botón <strong className="text-white">Compartir</strong>{' '}
                  en la barra inferior.
                </li>
                <li>
                  Elige{' '}
                  <strong className="text-white">Añadir a pantalla de inicio</strong>{' '}
                  y confirma.
                </li>
              </ol>
            ) : (
              <ol className="space-y-2 text-sm text-[#e6d1db] list-decimal list-inside leading-relaxed">
                <li>
                  {isAndroid
                    ? 'En Chrome para Android, toca el menú (⋮) arriba a la derecha.'
                    : 'Abre la app en Chrome desde tu celular Android o navegador compatible.'}
                </li>
                <li>
                  Selecciona{' '}
                  <strong className="text-white">
                    Instalar aplicación / Añadir a pantalla de inicio
                  </strong>
                  .
                </li>
                <li>
                  La aplicación se abrirá en pantalla completa y funcionará sin
                  conexión tras la primera carga.
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-[#9f1239] text-white font-semibold text-sm cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};
