import React from 'react';
import { BookOpen, ShieldCheck, X } from 'lucide-react';

interface InstruccionesModalProps {
  open: boolean;
  onClose: () => void;
}

export const InstruccionesModal: React.FC<InstruccionesModalProps> = ({
  open,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
    >
      <div className="animate-card-in w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-gradient-to-b from-[#240b1c] to-[#120710] border border-rose-500/40 p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-rose-600/20 border border-rose-500/35 flex items-center justify-center text-rose-300 shrink-0">
              <BookOpen size={20} />
            </div>
            <h3
              id="guide-modal-title"
              className="font-display text-2xl font-semibold text-white"
            >
              Reglas de Noche Sin Censura
            </h3>
          </div>
          <button
            type="button"
            aria-label="Cerrar instrucciones"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 text-[#d7c0cb] flex items-center justify-center cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <ol className="space-y-3 text-sm text-[#e7d4dd] list-decimal list-inside leading-relaxed">
          <li>
            <strong className="text-white">Configuren a los jugadores:</strong> en{' '}
            <em>Configuración</em> escriban sus nombres, elijan avatar y activen
            sonidos o vibración a su gusto.
          </li>
          <li>
            <strong className="text-white">Jueguen el tablero o categorías:</strong>{' '}
            recorran las <em>40 casillas</em> con el dado 3D (Verdad, Reto, Yo
            Nunca, Evento, Sin Censura, Doble Desafío y Sorpresa) o abran
            cualquier categoría de forma independiente.
          </li>
          <li>
            <strong className="text-white">Sin repeticiones:</strong> cada mazo
            evita repetir cartas en la partida hasta agotarse, momento en que
            pueden reiniciarlo cuando quieran.
          </li>
          <li>
            <strong className="text-white">Creen sus propias cartas:</strong> en{' '}
            <em>Mis cartas</em> guarden preguntas y retos propios que quedan
            almacenados localmente incluso sin internet.
          </li>
        </ol>

        <div className="rounded-2xl bg-rose-950/50 border border-rose-500/35 p-4 flex items-start gap-3">
          <ShieldCheck size={18} className="text-rose-300 shrink-0 mt-0.5" />
          <div className="text-xs text-rose-100 leading-relaxed space-y-1">
            <p className="font-semibold text-white">Seguridad y consentimiento (+18):</p>
            <p>
              Nadie está obligado a responder ni a cumplir retos, se puede saltar
              cualquier tarjeta sin dar explicaciones y sin castigos. Los retos
              físicos exigen consentimiento mutuo y las fantasías con terceros se
              tratan siempre como hipotéticas salvo libre consentimiento de todos.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-[#9f1239] hover:from-rose-500 hover:to-rose-600 text-white font-semibold text-sm cursor-pointer"
        >
          Listo para jugar
        </button>
      </div>
    </div>
  );
};
