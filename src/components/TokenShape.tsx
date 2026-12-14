import React, { useId } from 'react';
import { COLOR_PALETTE } from '../engine/boardGeometry';
import { PlayerColor, TokenShapeId } from '../types/ludo';

export interface TokenShapePreset {
  id: TokenShapeId;
  name: string;
}

export const TOKEN_SHAPE_PRESETS: TokenShapePreset[] = [
  { id: 'circle', name: 'Classic Circle' },
  { id: 'pawn', name: 'Royal Pawn' },
  { id: 'star', name: 'Royal Star' },
  { id: 'diamond', name: 'Crystal Gem' },
  { id: 'hexagon', name: 'Hex Shield' },
  { id: 'crown', name: 'King Crown' },
  { id: 'heart', name: 'Heart Crest' },
];

interface TokenShapeSvgProps {
  shape: TokenShapeId;
  color: PlayerColor;
  className?: string;
  label?: string;
  highlighted?: boolean;
}

function getShapePath(shape: TokenShapeId): string {
  switch (shape) {
    case 'circle':
      return 'M 50 7 A 43 43 0 1 0 50 93 A 43 43 0 1 0 50 7 Z';
    case 'pawn':
      // Classic Ludo pin / chess pawn silhouette
      return 'M 50 10 C 63 10 70 20 70 30 C 70 38 64 44 59 47 L 75 80 C 78 86 73 91 66 91 L 34 91 C 27 91 22 86 25 80 L 41 47 C 36 44 30 38 30 30 C 30 20 37 10 50 10 Z';
    case 'star':
      return 'M 50 8 L 62 34 L 91 38 L 70 58 L 75 87 L 50 73 L 25 87 L 30 58 L 9 38 L 38 34 Z';
    case 'diamond':
      return 'M 50 7 L 89 50 L 50 93 L 11 50 Z';
    case 'hexagon':
      return 'M 50 8 L 87 29 L 87 71 L 50 92 L 13 71 L 13 29 Z';
    case 'crown':
      return 'M 14 78 L 10 30 L 33 48 L 50 16 L 67 48 L 90 30 L 86 78 C 86 85 81 88 74 88 L 26 88 C 19 88 14 85 14 78 Z';
    case 'heart':
      return 'M 50 88 C 50 88 11 63 11 35 C 11 20 23 11 35 11 C 43 11 48 16 50 21 C 52 16 57 11 65 11 C 77 11 89 20 89 35 C 89 63 50 88 50 88 Z';
  }
}

export const TokenShapeSvg: React.FC<TokenShapeSvgProps> = ({
  shape,
  color,
  className = 'w-full h-full',
  label,
  highlighted = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const palette = COLOR_PALETTE[color];
  const gradId = `tok-${shape}-${color}-${uid}`;
  const path = getShapePath(shape);

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      style={{
        filter: highlighted
          ? 'drop-shadow(0 4px 6px rgba(15, 23, 42, 0.7))'
          : 'drop-shadow(0 3px 4px rgba(15, 23, 42, 0.45))',
      }}
    >
      <defs>
        <radialGradient id={gradId} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor={palette.light} />
          <stop offset="52%" stopColor={palette.primary} />
          <stop offset="100%" stopColor={palette.dark} />
        </radialGradient>
      </defs>

      {/* Main Sculpted Token Body */}
      <path
        d={path}
        fill={`url(#${gradId})`}
        stroke={highlighted ? '#0F172A' : '#FFFFFF'}
        strokeWidth={highlighted ? 8 : 6.5}
        strokeLinejoin="round"
      />
      {highlighted && (
        <path
          d={path}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
      )}

      {/* Subtle Inner Accent */}
      {shape === 'circle' && !label && (
        <>
          <circle
            cx={50}
            cy={50}
            r={25}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={3}
            opacity={0.45}
          />
          <circle cx={38} cy={35} r={7.5} fill="#FFFFFF" opacity={0.5} />
        </>
      )}
      {shape === 'pawn' && !label && (
        <circle cx={46} cy={27} r={7} fill="#FFFFFF" opacity={0.55} />
      )}
      {shape !== 'pawn' && shape !== 'circle' && !label && (
        <circle cx={50} cy={51} r={12} fill="#FFFFFF" opacity={0.35} />
      )}

      {/* Optional Player Number (Snakes & Ladders) */}
      {label && (
        <text
          x={50}
          y={shape === 'pawn' ? 74 : shape === 'crown' ? 66 : 58}
          textAnchor="middle"
          fontSize={shape === 'pawn' ? 28 : 30}
          fontWeight={800}
          fill={palette.text}
          style={{ fontFamily: 'Outfit, sans-serif' }}
        >
          {label}
        </text>
      )}
    </svg>
  );
};
