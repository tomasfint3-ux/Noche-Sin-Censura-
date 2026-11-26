import React from 'react';
import {
  Crown,
  Dices,
  Flame,
  Heart,
  Moon,
  Sparkles,
  VenetianMask,
  Wine,
} from 'lucide-react';
import { AvatarId } from '../types/game';

export const AVATAR_OPTIONS: { id: AvatarId; label: string }[] = [
  { id: 'rose', label: 'Rosa' },
  { id: 'flame', label: 'Llama' },
  { id: 'wine_glass', label: 'Copa' },
  { id: 'moon', label: 'Luna' },
  { id: 'crown', label: 'Corona' },
  { id: 'mask', label: 'Antifaz' },
  { id: 'dice', label: 'Dado' },
  { id: 'heart', label: 'Corazón' },
];

interface PlayerAvatarProps {
  avatar: AvatarId;
  playerNumber: 1 | 2;
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
}

export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({
  avatar,
  playerNumber,
  size = 'md',
  active = false,
}) => {
  const sizeClasses =
    size === 'sm'
      ? 'w-9 h-9'
      : size === 'lg'
        ? 'w-14 h-14'
        : 'w-11 h-11';

  const iconSize = size === 'sm' ? 18 : size === 'lg' ? 26 : 21;

  const paletteClass =
    playerNumber === 1
      ? 'bg-gradient-to-br from-rose-600/35 to-[#310b1c] border-rose-500/50 text-rose-200'
      : 'bg-gradient-to-br from-fuchsia-700/35 to-[#1f0b2e] border-fuchsia-400/45 text-fuchsia-200';

  const ringClass = active
    ? playerNumber === 1
      ? 'ring-2 ring-rose-500 ring-offset-2 ring-offset-[#09050A]'
      : 'ring-2 ring-fuchsia-400 ring-offset-2 ring-offset-[#09050A]'
    : '';

  const renderIcon = () => {
    switch (avatar) {
      case 'wine_glass':
        return <Wine size={iconSize} strokeWidth={1.8} />;
      case 'flame':
        return <Flame size={iconSize} strokeWidth={1.8} />;
      case 'moon':
        return <Moon size={iconSize} strokeWidth={1.8} />;
      case 'crown':
        return <Crown size={iconSize} strokeWidth={1.8} />;
      case 'mask':
        return <VenetianMask size={iconSize} strokeWidth={1.8} />;
      case 'dice':
        return <Dices size={iconSize} strokeWidth={1.8} />;
      case 'heart':
        return <Heart size={iconSize} strokeWidth={1.8} />;
      case 'rose':
      default:
        return <Sparkles size={iconSize} strokeWidth={1.8} />;
    }
  };

  return (
    <div
      className={`${sizeClasses} ${paletteClass} ${ringClass} rounded-full border flex items-center justify-center shrink-0 transition-transform duration-200`}
      aria-hidden="true"
    >
      {renderIcon()}
    </div>
  );
};
