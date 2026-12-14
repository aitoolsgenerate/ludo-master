import React from 'react';
import { Bot, Crown, Dice5, Lock, Unlock, User } from 'lucide-react';
import { COLOR_PALETTE } from '../engine/boardGeometry';
import { DiceColorId, PlayerColor, TokenState } from '../types/ludo';
import { Dice3D } from './Dice3D';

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
  // Turn-attached dice props (renders dice on this player's side when active)
  diceValue?: number | null;
  isDiceRolling?: boolean;
  canHumanRoll?: boolean;
  diceColor?: DiceColorId;
  diceActionText?: string;
  onRollDice?: () => void;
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
  diceValue = null,
  isDiceRolling = false,
  canHumanRoll = false,
  diceColor = 'classic_ivory',
  diceActionText = 'Roll',
  onRollDice,
}) => {
  const palette = COLOR_PALETTE[color];
  const isLudo = tokens !== undefined;
  const homeCount = isLudo ? tokens.filter((t) => t.zone === 'goal').length : 0;
  const homeUnlocked = !killToEnterHome || captures >= 1;
  const showTurnDice = isCurrentTurn && !isWinner && Boolean(onRollDice);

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
                    className="w-2 h-2 rounded-full transition-colors"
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

      {/* Turn-Attached 3D Dice on the Active Player's Side */}
      {showTurnDice && onRollDice && (
        <div
          className={`mt-2 pt-2 border-t border-white/10 flex items-center ${
            compact ? 'justify-between gap-2' : 'gap-3'
          }`}
        >
          <Dice3D
            value={diceValue}
            rolling={isDiceRolling}
            disabled={!canHumanRoll}
            playerColor={color}
            diceColor={diceColor}
            onRoll={onRollDice}
            size={compact ? 36 : 50}
            label={`Roll dice for ${name}`}
          />

          <button
            type="button"
            onClick={onRollDice}
            disabled={!canHumanRoll}
            className={`flex-1 min-w-0 font-display font-bold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
              compact ? 'min-h-[40px] px-2.5 py-1.5 rounded-xl text-xs' : 'min-h-[44px] px-4 py-2 rounded-xl text-sm'
            } ${
              canHumanRoll
                ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-md shadow-amber-500/20 cursor-pointer active:scale-95'
                : 'bg-slate-900/80 text-slate-300 border border-slate-700/70 cursor-not-allowed'
            }`}
          >
            <Dice5 className={compact ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} />
            <span className="truncate">{diceActionText}</span>
          </button>
        </div>
      )}
    </div>
  );
};
