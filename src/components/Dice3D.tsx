import React, { useEffect, useRef, useState } from 'react';
import { COLOR_PALETTE } from '../engine/boardGeometry';
import { DiceColorId, PlayerColor } from '../types/ludo';

export interface DiceColorPreset {
  id: DiceColorId;
  name: string;
  swatch: string;
  faceBg: string;
  faceBorder: string;
  faceShadow: string;
  pipBg: string;
  pipOneBg: string;
  pipShadow: string;
}

export const DICE_COLOR_PRESETS: DiceColorPreset[] = [
  {
    id: 'classic_ivory',
    name: 'Classic Ivory',
    swatch: '#F8FAFC',
    faceBg: 'linear-gradient(145deg, #ffffff 0%, #f1f5f9 65%, #e2e8f0 100%)',
    faceBorder: 'rgba(148, 163, 184, 0.55)',
    faceShadow: 'inset 0 2px 5px rgba(255, 255, 255, 0.9), inset 0 -3px 6px rgba(15, 23, 42, 0.14)',
    pipBg: 'radial-gradient(circle at 35% 35%, #334155 0%, #0f172a 75%)',
    pipOneBg: 'radial-gradient(circle at 35% 35%, #f43f5e 0%, #be123c 80%)',
    pipShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.6), 0 1px 0 rgba(255, 255, 255, 0.8)',
  },
  {
    id: 'royal_gold',
    name: 'Royal Gold',
    swatch: '#F59E0B',
    faceBg: 'linear-gradient(145deg, #fef08a 0%, #facc15 52%, #ca8a04 100%)',
    faceBorder: 'rgba(161, 98, 7, 0.7)',
    faceShadow: 'inset 0 2px 5px rgba(255, 255, 255, 0.65), inset 0 -3px 6px rgba(113, 63, 18, 0.35)',
    pipBg: 'radial-gradient(circle at 35% 35%, #451a03 0%, #1c0a00 80%)',
    pipOneBg: 'radial-gradient(circle at 35% 35%, #b91c1c 0%, #7f1d1d 80%)',
    pipShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.6), 0 1px 0 rgba(254, 240, 138, 0.7)',
  },
  {
    id: 'crimson_ruby',
    name: 'Crimson Ruby',
    swatch: '#E11D48',
    faceBg: 'linear-gradient(145deg, #fb7185 0%, #e11d48 55%, #9f1239 100%)',
    faceBorder: 'rgba(136, 19, 55, 0.75)',
    faceShadow: 'inset 0 2px 5px rgba(255, 228, 230, 0.45), inset 0 -3px 6px rgba(76, 5, 25, 0.4)',
    pipBg: 'radial-gradient(circle at 35% 35%, #ffffff 0%, #ffe4e6 85%)',
    pipOneBg: 'radial-gradient(circle at 35% 35%, #fef08a 0%, #facc15 85%)',
    pipShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.25), 0 1px 0 rgba(255, 255, 255, 0.45)',
  },
  {
    id: 'emerald_jade',
    name: 'Emerald Jade',
    swatch: '#16A34A',
    faceBg: 'linear-gradient(145deg, #4ade80 0%, #16a34a 55%, #166534 100%)',
    faceBorder: 'rgba(20, 83, 45, 0.75)',
    faceShadow: 'inset 0 2px 5px rgba(220, 252, 231, 0.45), inset 0 -3px 6px rgba(5, 46, 22, 0.4)',
    pipBg: 'radial-gradient(circle at 35% 35%, #ffffff 0%, #dcfce7 85%)',
    pipOneBg: 'radial-gradient(circle at 35% 35%, #fef08a 0%, #facc15 85%)',
    pipShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.25), 0 1px 0 rgba(255, 255, 255, 0.45)',
  },
  {
    id: 'sapphire_blue',
    name: 'Sapphire Blue',
    swatch: '#2563EB',
    faceBg: 'linear-gradient(145deg, #60a5fa 0%, #2563eb 55%, #1e40af 100%)',
    faceBorder: 'rgba(30, 58, 138, 0.75)',
    faceShadow: 'inset 0 2px 5px rgba(219, 234, 254, 0.45), inset 0 -3px 6px rgba(23, 37, 84, 0.4)',
    pipBg: 'radial-gradient(circle at 35% 35%, #ffffff 0%, #dbeafe 85%)',
    pipOneBg: 'radial-gradient(circle at 35% 35%, #fef08a 0%, #facc15 85%)',
    pipShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.25), 0 1px 0 rgba(255, 255, 255, 0.45)',
  },
  {
    id: 'obsidian_black',
    name: 'Obsidian Black',
    swatch: '#1E293B',
    faceBg: 'linear-gradient(145deg, #334155 0%, #1e293b 55%, #090d16 100%)',
    faceBorder: 'rgba(148, 163, 184, 0.38)',
    faceShadow: 'inset 0 2px 4px rgba(255, 255, 255, 0.18), inset 0 -3px 6px rgba(0, 0, 0, 0.65)',
    pipBg: 'radial-gradient(circle at 35% 35%, #fef08a 0%, #f59e0b 85%)',
    pipOneBg: 'radial-gradient(circle at 35% 35%, #fda4af 0%, #f43f5e 85%)',
    pipShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.45), 0 1px 0 rgba(255, 255, 255, 0.25)',
  },
];

export function getDicePreset(id?: DiceColorId): DiceColorPreset {
  return DICE_COLOR_PRESETS.find((p) => p.id === id) ?? DICE_COLOR_PRESETS[0];
}

interface Dice3DProps {
  value: number | null;
  rolling: boolean;
  disabled: boolean;
  playerColor: PlayerColor;
  diceColor?: DiceColorId;
  onRoll: () => void;
  size?: number;
  label?: string;
}

const PIP_PATTERNS: Record<number, number[]> = {
  1: [4],
  2: [2, 6],
  3: [2, 4, 6],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

const FACE_ANGLES: Record<number, { x: number; y: number }> = {
  1: { x: 0, y: 0 },
  2: { x: 0, y: -90 },
  3: { x: -90, y: 0 },
  4: { x: 90, y: 0 },
  5: { x: 0, y: 90 },
  6: { x: 0, y: 180 },
};

function DiceFace({
  num,
  half,
  pipSize,
  preset,
}: {
  num: number;
  half: number;
  pipSize: number;
  preset: DiceColorPreset;
}) {
  const activePips = PIP_PATTERNS[num] || [];
  let faceTransform = '';
  switch (num) {
    case 1:
      faceTransform = `rotateY(0deg) translateZ(${half}px)`;
      break;
    case 2:
      faceTransform = `rotateY(90deg) translateZ(${half}px)`;
      break;
    case 3:
      faceTransform = `rotateX(90deg) translateZ(${half}px)`;
      break;
    case 4:
      faceTransform = `rotateX(-90deg) translateZ(${half}px)`;
      break;
    case 5:
      faceTransform = `rotateY(-90deg) translateZ(${half}px)`;
      break;
    case 6:
      faceTransform = `rotateY(180deg) translateZ(${half}px)`;
      break;
  }

  return (
    <div
      className="dice-face grid grid-cols-3 grid-rows-3 place-items-center p-[16%]"
      style={{
        transform: faceTransform,
        background: preset.faceBg,
        borderColor: preset.faceBorder,
        boxShadow: preset.faceShadow,
      }}
    >
      {Array.from({ length: 9 }).map((_, idx) => {
        const hasPip = activePips.includes(idx);
        return (
          <span
            key={idx}
            className={hasPip ? 'dice-pip' : 'opacity-0'}
            style={{
              width: num === 1 ? pipSize * 1.45 : pipSize,
              height: num === 1 ? pipSize * 1.45 : pipSize,
              background: num === 1 ? preset.pipOneBg : preset.pipBg,
              boxShadow: preset.pipShadow,
            }}
          />
        );
      })}
    </div>
  );
}

export const Dice3D: React.FC<Dice3DProps> = ({
  value,
  rolling,
  disabled,
  playerColor,
  diceColor = 'classic_ivory',
  onRoll,
  size = 56,
  label = 'Roll Dice',
}) => {
  const spinRef = useRef({ x: 0, y: 0 });
  const [rotation, setRotation] = useState<{ x: number; y: number }>({ x: -12, y: 18 });

  useEffect(() => {
    if (rolling) {
      const interval = window.setInterval(() => {
        spinRef.current.x += 135 + Math.floor(Math.random() * 60);
        spinRef.current.y += 165 + Math.floor(Math.random() * 60);
        setRotation({ x: spinRef.current.x, y: spinRef.current.y });
      }, 95);
      return () => window.clearInterval(interval);
    }

    const displayFace = value ?? 6;
    const base = FACE_ANGLES[displayFace];
    const rx = Math.round(spinRef.current.x / 360) * 360 + base.x;
    const ry = Math.round(spinRef.current.y / 360) * 360 + base.y;
    spinRef.current = { x: rx, y: ry };
    setRotation({ x: rx, y: ry });
  }, [rolling, value]);

  const half = size / 2;
  const pipSize = Math.max(6, Math.round(size * 0.17));
  const palette = COLOR_PALETTE[playerColor];
  const preset = getDicePreset(diceColor);

  return (
    <button
      type="button"
      onClick={onRoll}
      disabled={disabled || rolling}
      aria-label={label}
      className={`group relative flex items-center justify-center rounded-2xl p-2.5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
        disabled || rolling
          ? 'cursor-not-allowed opacity-75'
          : 'cursor-pointer hover:scale-105 active:scale-95'
      }`}
      style={{
        background: disabled
          ? 'rgba(30, 41, 59, 0.7)'
          : `radial-gradient(circle at 30% 25%, ${palette.primary}38, rgba(15, 23, 42, 0.92))`,
        border: `2px solid ${disabled ? 'rgba(148, 163, 184, 0.25)' : palette.ring}`,
        boxShadow:
          !disabled && !rolling
            ? `0 0 22px -4px ${palette.primary}88, inset 0 1px 0 rgba(255,255,255,0.18)`
            : 'inset 0 1px 0 rgba(255,255,255,0.08)',
      }}
    >
      <div className="dice-scene" style={{ width: size, height: size }}>
        <div
          className={`dice-cube ${rolling ? 'rolling' : ''}`}
          style={{
            transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
          }}
        >
          {[1, 2, 3, 4, 5, 6].map((num) => (
            <DiceFace
              key={num}
              num={num}
              half={half}
              pipSize={pipSize}
              preset={preset}
            />
          ))}
        </div>
      </div>
    </button>
  );
};
