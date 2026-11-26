import React from 'react';

interface Dice3DProps {
  value: number;
  rolling: boolean;
}

const PIP_LAYOUTS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

export const Dice3D: React.FC<Dice3DProps> = ({ value, rolling }) => {
  const safeVal = Math.max(1, Math.min(6, Math.round(value)));
  const activePips = PIP_LAYOUTS[safeVal] ?? PIP_LAYOUTS[1];

  return (
    <div
      className={`relative w-14 h-14 rounded-2xl bg-gradient-to-br from-[#2b0f21] via-[#180712] to-[#0b0409] border border-rose-400/50 shadow-lg shadow-rose-950/60 p-2.5 grid grid-cols-3 grid-rows-3 place-items-center transition-transform duration-150 select-none shrink-0 ${
        rolling ? 'animate-spin scale-110 border-rose-300' : 'scale-100'
      }`}
      aria-label={`Dado mostrando ${safeVal}`}
      role="img"
    >
      {Array.from({ length: 9 }).map((_, idx) => {
        const hasPip = activePips.includes(idx);
        return (
          <span
            key={idx}
            className={`w-2.5 h-2.5 rounded-full transition-all duration-100 ${
              hasPip
                ? safeVal === 1
                  ? 'bg-rose-400 shadow-[0_0_6px_rgba(251,113,133,0.85)] scale-110'
                  : 'bg-[#fff2f6] shadow-[0_0_4px_rgba(255,242,246,0.6)]'
                : 'opacity-0'
            }`}
          />
        );
      })}
    </div>
  );
};
