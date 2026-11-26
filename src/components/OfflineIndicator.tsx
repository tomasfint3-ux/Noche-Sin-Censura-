import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 right-4 sm:right-auto z-40 flex items-center gap-2 rounded-2xl bg-[#2a121f]/95 border border-amber-400/40 px-4 py-2.5 text-xs font-medium text-amber-100 shadow-xl backdrop-blur-md"
    >
      <WifiOff size={15} className="text-amber-300 shrink-0" />
      <span>Modo sin conexión · Tus cartas y partidas guardadas siguen activas.</span>
    </div>
  );
};
