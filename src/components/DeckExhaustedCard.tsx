import React from 'react';
import { RotateCcw } from 'lucide-react';

interface DeckExhaustedCardProps {
  categoryLabel: string;
  totalCount: number;
  onResetDeck: () => void;
}

export const DeckExhaustedCard: React.FC<DeckExhaustedCardProps> = ({
  categoryLabel,
  totalCount,
  onResetDeck,
}) => {
  return (
    <div
      role="status"
      className="animate-card-in rounded-3xl bg-gradient-to-br from-[#2a0c21] via-[#170915] to-[#0e060e] border border-rose-500/40 p-6 sm:p-8 text-center space-y-4 shadow-2xl"
    >
      <p className="text-xs font-semibold uppercase tracking-widest text-rose-300">
        {categoryLabel} · Colección completada
      </p>
      <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white">
        ¡Ya jugaron todas las {totalCount} tarjetas de esta categoría sin
        repetir!
      </h3>
      <p className="text-sm text-[#d7c0cb] max-w-md mx-auto leading-relaxed">
        Reinicia este mazo para volver a barajar todas las tarjetas disponibles
        o agrega nuevas desde Mis Cartas.
      </p>
      <button
        type="button"
        onClick={onResetDeck}
        className="min-h-[50px] px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-[#9f1239] hover:from-rose-500 hover:to-rose-600 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-rose-950/60 cursor-pointer"
      >
        <RotateCcw size={17} />
        <span>Reiniciar mazo de {categoryLabel}</span>
      </button>
    </div>
  );
};
