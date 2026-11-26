import React from 'react';
import { ShieldCheck } from 'lucide-react';

interface AgeGateModalProps {
  onConfirm: () => void;
}

export const AgeGateModal: React.FC<AgeGateModalProps> = ({ onConfirm }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#09050A]/95 backdrop-blur-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
    >
      <div className="my-auto w-full max-w-md rounded-3xl bg-gradient-to-b from-[#230c1d] to-[#11060f] border border-rose-500/35 p-6 sm:p-7 shadow-2xl shadow-black/80 text-center space-y-5">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-rose-600/20 border border-rose-500/35 flex items-center justify-center text-rose-300">
          <ShieldCheck size={28} strokeWidth={1.8} />
        </div>

        <div>
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-rose-400 mb-1.5">
            Solo Adultos +18 · Consentimiento Mutuo
          </p>

          <h1
            id="age-gate-title"
            className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white"
          >
            NOCHE SIN CENSURA
          </h1>

          <p className="text-sm leading-relaxed text-[#d7c0cb] mt-2">
            Juego íntimo y atrevido exclusivo para parejas mayores de 18 años.
          </p>
        </div>

        <div className="rounded-2xl bg-[#09050A]/80 border border-white/10 p-4 text-left space-y-2 text-xs text-[#e2ccd7] leading-relaxed">
          <p className="font-semibold text-white">
            Reglas de seguridad y consentimiento:
          </p>
          <p>1. Ningún jugador está obligado a responder una pregunta.</p>
          <p>2. Cualquiera puede saltarse un reto sin dar explicaciones.</p>
          <p>3. No existen castigos ni penalizaciones por negarse.</p>
          <p>4. Todo desafío físico requiere consentimiento mutuo.</p>
          <p>5. Nadie debe revelar nombres, secretos o vivencias si no desea.</p>
          <p>
            6. Cualquier fantasía con terceros es puramente hipotética, salvo
            consentimiento libre de todas las personas involucradas.
          </p>
        </div>

        <button
          type="button"
          data-start="true"
          onClick={onConfirm}
          className="w-full min-h-[54px] px-6 py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-[#9f1239] hover:from-rose-500 hover:to-rose-600 text-white font-semibold text-base shadow-lg shadow-rose-950/60 active:scale-[0.98] transition-all cursor-pointer"
        >
          Somos mayores de 18 años · Entrar
        </button>
      </div>
    </div>
  );
};
