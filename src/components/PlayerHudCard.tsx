import React from 'react';
import { Bot, Crown, Lock, Unlock, User } from 'lucide-react';
import { COLOR_PALETTE } from '../engine/boardGeometry';
import { PlayerColor, TokenState } from '../types/ludo';

interface PlayerHudCardProps {
  color: PlayerColor;
  name: string;
  isAI: boolean;
  isCurrentTurn: boolean;
  isWinner: boolean;
  phaseLabel: string;
  compact?: boolean;
  tokens?: TokenState[];
  captures?: number;
  killToEnterHome?: boolean;
  snakeTile?: number;
  laddersClimbed?: number;
}

export const PlayerHudCard: React.FC<PlayerHudCardProps> = ({
  color,
  name,
  isAI,
  isCurrentTurn,
  isWinner,
  phaseLabel,
  compact = false,
  tokens,
  captures = 0,
  killToEnterHome = true,
  snakeTile,
  laddersClimbed = 0,
}) => {
  const palette = COLOR_PALETTE[color];
  const isLudo = tokens !== undefined;
  const homeCount = isLudo ? tokens.filter((t) => t.zone === 'goal').length : 0;
  const homeUnlocked = !killToEnterHome || captures >= 1;

  return (
    <div
      className={`relative rounded-2xl transition-all duration-200 ${
        compact ? 'px-2.5 py-2' : 'px-3.5 py-2.5'
      } ${isCurrentTurn ? 'bg-slate-800/95 shadow-lg' : 'bg-slate-900/75 opacity-80'}`}
      style={{
        border: isCurrentTurn
          ? `2px solid ${palette.ring}`
          : '1px solid rgba(148, 163, 184, 0.16)',
        boxShadow: isCurrentTurn
          ? `0 10px 26px -8px ${palette.primary}66`
          : undefined,
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={`${
              compact ? 'w-7 h-7 rounded-lg' : 'w-8 h-8 rounded-xl'
            } flex items-center justify-center shrink-0 shadow-inner`}
            style={{
              background: `linear-gradient(135deg, ${palette.primary}, ${palette.dark})`,
              color: palette.text,
              border: '1.5px solid rgba(255,255,255,0.45)',
            }}
          >
            {isWinner ? (
              <Crown className="w-4 h-4" />
            ) : isAI ? (
              <Bot className="w-3.5 h-3.5" />
            ) : (
              <User className="w-3.5 h-3.5" />
            )}
          </div>

          <div className="min-w-0">
            <div className="font-display font-bold text-xs sm:text-sm text-white truncate">
              {name}
            </div>
            <div className="text-[11px] text-slate-400 whitespace-nowrap truncate flex items-center gap-1">
              {isCurrentTurn ? (
                <span className="font-semibold" style={{ color: palette.light }}>
                  {phaseLabel}
                </span>
              ) : isLudo ? (
                <>
                  <span>
                    {isAI ? 'Bot' : 'Player'} · {captures} cap
                  </span>
                  {killToEnterHome && (
                    homeUnlocked ? (
                      <Unlock className="w-3 h-3 text-emerald-400 shrink-0" />
                    ) : (
                      <Lock className="w-3 h-3 text-amber-400 shrink-0" />
                    )
                  )}
                </>
              ) : (
                <span>
                  {isAI ? 'Bot' : 'Player'} · {laddersClimbed} climbs
                </span>
              )}
            </div>
          </div>
        </div>

        {isLudo && tokens ? (
          <div className="flex flex-col items-end shrink-0 gap-1">
            <div className="flex items-center gap-1" aria-label={`${homeCount} of 4 tokens home`}>
              {tokens.map((t) => {
                const isHome = t.zone === 'goal';
                const isOut = t.zone === 'track' || t.zone === 'home';
                return (
                  <span
                    key={t.id}
                    className="w-2 h-2 rounded-sm transition-colors"
                    style={{
                      backgroundColor: isHome
                        ? palette.primary
                        : isOut
                          ? `${palette.light}66`
                          : 'rgba(148, 163, 184, 0.22)',
                      border: isHome
                        ? '1px solid #FFFFFF'
                        : `1px solid ${isOut ? palette.ring : 'rgba(148, 163, 184, 0.35)'}`,
                    }}
                  />
                );
              })}
            </div>
            <span className="font-mono-num text-[10px] sm:text-[11px] text-slate-400">
              {homeCount}/4
            </span>
          </div>
        ) : (
          <div className="flex flex-col items-end shrink-0">
            <span className="font-mono-num font-bold text-xs sm:text-sm text-white">
              {snakeTile ?? 1}
              <span className="text-slate-500 font-normal">/100</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
