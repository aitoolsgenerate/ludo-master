import React, { useState } from 'react';
import {
  BookOpen,
  Bot,
  Crown,
  Dices,
  Palette,
  Play,
  RotateCcw,
  Settings,
  TrendingUp,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ALL_COLORS, BOARD_THEMES, COLOR_PALETTE } from '../engine/boardGeometry';
import { LUDO_STAGES, SNAKE_STAGES } from '../engine/stages';
import {
  AIDifficulty,
  BoardThemeId,
  GameType,
  MatchStats,
  PlayerColor,
  PlayerCount,
  PlayMode,
} from '../types/ludo';
import { OfflineState } from '../utils/offlineManager';
import { OfflineDownloadCard, PWAInstallButton } from './PWAControls';

interface HomeScreenProps {
  gameType: GameType;
  stageId: number;
  boardTheme: BoardThemeId;
  mode: PlayMode;
  playerCount: PlayerCount;
  aiDifficulty: AIDifficulty;
  seatColors: PlayerColor[];
  customNames: Partial<Record<number, string>>;
  soundEnabled: boolean;
  hasSavedMatch: boolean;
  stats: MatchStats;
  onChangeGameType: (gt: GameType) => void;
  onChangeStage: (stageId: number) => void;
  onChangeBoardTheme: (theme: BoardThemeId) => void;
  onChangeMode: (mode: PlayMode) => void;
  onChangePlayerCount: (count: PlayerCount) => void;
  onChangeDifficulty: (diff: AIDifficulty) => void;
  onChangeSeatColor: (seatIdx: number, color: PlayerColor) => void;
  onChangeName: (seatIdx: number, name: string) => void;
  onToggleSound: () => void;
  onStartNewGame: () => void;
  onResumeSavedGame: () => void;
  onOpenRules: () => void;
  onOpenSettings: () => void;
  offlineState: OfflineState;
  onDownloadOffline: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  gameType,
  stageId,
  boardTheme,
  mode,
  playerCount,
  aiDifficulty,
  seatColors,
  customNames,
  soundEnabled,
  hasSavedMatch,
  stats,
  onChangeGameType,
  onChangeStage,
  onChangeBoardTheme,
  onChangeMode,
  onChangePlayerCount,
  onChangeDifficulty,
  onChangeSeatColor,
  onChangeName,
  onToggleSound,
  onStartNewGame,
  onResumeSavedGame,
  onOpenRules,
  onOpenSettings,
  offlineState,
  onDownloadOffline,
}) => {
  const [editingColorSeat, setEditingColorSeat] = useState<number | null>(null);

  const stages = gameType === 'ludo' ? LUDO_STAGES : SNAKE_STAGES;
  const activeStage = stages.find((s) => s.id === stageId) ?? stages[0];
  const activeThemeObj = BOARD_THEMES.find((t) => t.id === boardTheme) ?? BOARD_THEMES[0];

  return (
    <div
      className="min-h-screen w-full text-slate-100 flex flex-col justify-between px-4 py-5 sm:px-8 sm:py-6 transition-colors duration-300"
      style={{ backgroundColor: activeThemeObj.arenaBg }}
    >
      {/* Top Action Bar */}
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between gap-2 sm:gap-4 flex-wrap">
        <div className="flex items-center gap-3 shrink-0">
          <img
            src={`${import.meta.env.BASE_URL}icon-192.png`}
            alt="Ludo Master"
            className="w-10 h-10 rounded-xl shadow-lg shadow-amber-500/20 border border-amber-400/50 object-cover"
          />
          <span className="font-display font-extrabold text-xl tracking-tight text-white whitespace-nowrap">
            LUDO MASTER
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <PWAInstallButton />
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className="min-h-[44px] px-3 sm:px-4 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700/80 text-slate-200 flex items-center gap-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-400" />
            )}
            <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenRules}
            className="min-h-[44px] px-3 sm:px-4 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700/80 text-slate-200 flex items-center gap-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-amber-400" />
            <span>Rules</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open Settings"
            className="min-h-[44px] px-3 sm:px-4 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700/80 text-slate-200 flex items-center gap-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <Settings className="w-4 h-4 text-slate-300" />
            <span className="hidden sm:inline">Settings</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl w-full mx-auto my-auto py-5 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-start">
        {/* Left Hero Brand & Launch */}
        <section className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left lg:sticky lg:top-8">
          <div className="mb-4 relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl p-2 bg-gradient-to-br from-amber-400 via-amber-500 to-amber-700 shadow-[0_20px_50px_-10px_rgba(245,158,11,0.4)]">
            <div className="w-full h-full rounded-2xl bg-slate-950 p-2 grid grid-cols-2 grid-rows-2 gap-1.5 relative">
              <div className="rounded-lg bg-[#E11D48]" />
              <div className="rounded-lg bg-[#16A34A]" />
              <div className="rounded-lg bg-[#2563EB]" />
              <div className="rounded-lg bg-[#EAB308]" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-10 h-10 rounded-xl bg-white shadow-xl flex items-center justify-center border-2 border-amber-400">
                  <Crown className="w-5 h-5 text-amber-600" />
                </div>
              </div>
            </div>
          </div>

          <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-white [text-wrap:balance]">
            LUDO MASTER
          </h1>
          <p className="mt-2.5 text-slate-300 text-sm sm:text-base max-w-md leading-relaxed">
            Play classic 2 to 6 player Ludo or race up Snakes &amp; Ladders across 20 unique stages with custom player and board colors.
          </p>

          {stats.gamesPlayed > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-center lg:justify-start gap-x-3 gap-y-1 text-xs text-slate-400 font-mono-num">
              <span>{stats.gamesPlayed} Matches</span>
              <span aria-hidden="true">·</span>
              <span>{stats.gamesWonVsAI} AI Wins</span>
              <span aria-hidden="true">·</span>
              <span>{stats.totalCaptures} Captures</span>
            </div>
          )}

          {/* Selected Game & Stage Summary Card */}
          <div className="mt-5 w-full rounded-2xl bg-slate-900/80 border border-slate-800 p-4 text-left">
            <div className="text-xs text-amber-400 font-semibold">
              {gameType === 'ludo' ? 'Ludo' : 'Snakes & Ladders'} · Stage {activeStage.id} of 10
            </div>
            <div className="font-display font-bold text-base text-white mt-0.5">
              {activeStage.name}
            </div>
            <div className="text-xs text-slate-400 mt-0.5">{activeStage.subtitle}</div>
          </div>

          <div className="mt-5 w-full flex flex-col gap-3">
            <button
              type="button"
              onClick={onStartNewGame}
              className="w-full min-h-[54px] px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-display font-extrabold text-lg tracking-tight shadow-xl shadow-amber-500/25 flex items-center justify-center gap-2.5 transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <Play className="w-5 h-5 fill-slate-950" />
              <span>Play Now</span>
            </button>

            {hasSavedMatch && (
              <button
                type="button"
                onClick={onResumeSavedGame}
                className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-600/80 text-white font-semibold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4 text-emerald-400" />
                <span>Resume Saved Match</span>
              </button>
            )}

            <OfflineDownloadCard
              offlineState={offlineState}
              onDownload={onDownloadOffline}
            />
          </div>
        </section>

        {/* Right Configuration Panel */}
        <section className="lg:col-span-8 rounded-3xl bg-slate-900/90 border border-slate-800 p-4 sm:p-6 shadow-2xl space-y-5">
          {/* 1. Game Selection (Ludo vs Snakes & Ladders) */}
          <div>
            <h2 className="font-display font-bold text-sm text-slate-300 mb-2.5">
              Select Game
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onChangeGameType('ludo')}
                className={`min-h-[60px] p-3.5 rounded-2xl border text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                  gameType === 'ludo'
                    ? 'bg-slate-800 border-amber-400 shadow-md'
                    : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    gameType === 'ludo'
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  <Dices className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-display font-bold text-base text-white">
                    Ludo Classic &amp; 6-Player
                  </div>
                  <div className="text-xs text-slate-400">
                    10 stages · 2 to 6 players
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onChangeGameType('snakes')}
                className={`min-h-[60px] p-3.5 rounded-2xl border text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                  gameType === 'snakes'
                    ? 'bg-slate-800 border-emerald-400 shadow-md'
                    : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    gameType === 'snakes'
                      ? 'bg-emerald-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-display font-bold text-base text-white">
                    Snakes &amp; Ladders
                  </div>
                  <div className="text-xs text-slate-400">
                    10 stages · Climb to Tile 100
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* 2. Stage Selector (10 Stages) */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h2 className="font-display font-bold text-sm text-slate-300">
                Choose Stage (1–10)
              </h2>
              <span className="text-xs text-amber-400 font-medium">
                Stage {activeStage.id}: {activeStage.name}
              </span>
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {stages.map((st) => {
                const selected = st.id === stageId;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onChangeStage(st.id)}
                    title={`Stage ${st.id}: ${st.name}`}
                    className={`min-h-[46px] rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                      selected
                        ? 'bg-amber-400 border-amber-300 text-slate-950 font-extrabold shadow-md'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <span className="font-mono-num text-sm font-bold">{st.id}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-slate-400">
              {activeStage.subtitle}
            </p>
          </div>

          {/* 3. Mode + Player Count (2 to 6 Players) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <h2 className="font-display font-bold text-sm text-slate-300 mb-2">
                Play Mode
              </h2>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onChangeMode('vs_ai')}
                  className={`min-h-[48px] px-3 py-2 rounded-xl border flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    mode === 'vs_ai'
                      ? 'bg-slate-800 border-amber-400 text-white'
                      : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <Bot className="w-4 h-4 shrink-0" />
                  <span>vs Computer</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeMode('local')}
                  className={`min-h-[48px] px-3 py-2 rounded-xl border flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    mode === 'local'
                      ? 'bg-slate-800 border-amber-400 text-white'
                      : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <Users className="w-4 h-4 shrink-0" />
                  <span>Local Multi</span>
                </button>
              </div>
            </div>

            <div>
              <h2 className="font-display font-bold text-sm text-slate-300 mb-2">
                Select Players (2–6)
              </h2>
              <div className="grid grid-cols-5 gap-1.5">
                {([2, 3, 4, 5, 6] as PlayerCount[]).map((count) => {
                  const selected = playerCount === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => onChangePlayerCount(count)}
                      className={`min-h-[48px] rounded-xl border font-display font-bold text-sm transition-all cursor-pointer ${
                        selected
                          ? 'bg-slate-800 border-amber-400 text-white'
                          : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {count}P
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 4. AI Difficulty + Board Color Theme */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {mode === 'vs_ai' && (
              <div>
                <h2 className="font-display font-bold text-sm text-slate-300 mb-2">
                  Computer Difficulty
                </h2>
                <div className="grid grid-cols-3 gap-2">
                  {(['easy', 'medium', 'hard'] as AIDifficulty[]).map((diff) => {
                    const selected = aiDifficulty === diff;
                    return (
                      <button
                        key={diff}
                        type="button"
                        onClick={() => onChangeDifficulty(diff)}
                        className={`min-h-[44px] rounded-xl border text-xs sm:text-sm font-semibold capitalize transition-all cursor-pointer ${
                          selected
                            ? 'bg-slate-800 border-emerald-400 text-white'
                            : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {diff}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className={mode === 'local' ? 'sm:col-span-2' : ''}>
              <h2 className="font-display font-bold text-sm text-slate-300 mb-2 flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-amber-400" />
                <span>Board Theme Color</span>
              </h2>
              <div className="flex flex-wrap gap-2">
                {BOARD_THEMES.map((t) => {
                  const selected = boardTheme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onChangeBoardTheme(t.id)}
                      title={t.name}
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl border flex items-center gap-2 text-xs font-medium transition-all cursor-pointer ${
                        selected
                          ? 'bg-slate-800 border-amber-400 text-white'
                          : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/60 shrink-0"
                        style={{ backgroundColor: t.swatch }}
                      />
                      <span>{t.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 5. Player Names & Custom Color Picker (Tap swatch to change color!) */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <h2 className="font-display font-bold text-sm text-slate-300">
                Player Colors &amp; Names
              </h2>
              <span className="text-xs text-slate-400">
                Tap a color dot to pick any color
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {Array.from({ length: playerCount }, (_, seatIdx) => {
                const color = seatColors[seatIdx];
                const pal = COLOR_PALETTE[color];
                const isBot = mode === 'vs_ai' && seatIdx !== 0;
                const isPicking = editingColorSeat === seatIdx;

                return (
                  <div
                    key={seatIdx}
                    className="rounded-xl bg-slate-950/65 border border-slate-800 p-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingColorSeat(isPicking ? null : seatIdx)
                        }
                        aria-label={`Change Player ${seatIdx + 1} color`}
                        title="Change player color"
                        className="w-7 h-7 rounded-full shrink-0 border-2 border-white shadow cursor-pointer transition-transform hover:scale-110"
                        style={{ backgroundColor: pal.primary }}
                      />

                      {isBot ? (
                        <span className="text-sm text-slate-300 font-medium truncate">
                          {pal.label} Bot
                        </span>
                      ) : (
                        <input
                          type="text"
                          maxLength={14}
                          value={customNames[seatIdx] ?? ''}
                          placeholder={
                            seatIdx === 0 && mode === 'vs_ai'
                              ? `You (${pal.label})`
                              : `${pal.label} Player`
                          }
                          onChange={(e) => onChangeName(seatIdx, e.target.value)}
                          aria-label={`Player ${seatIdx + 1} name`}
                          className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
                        />
                      )}
                    </div>

                    {isPicking && (
                      <div className="mt-2.5 pt-2 border-t border-slate-800 flex flex-wrap gap-1.5">
                        {ALL_COLORS.map((c) => {
                          const cp = COLOR_PALETTE[c];
                          const selected = c === color;
                          return (
                            <button
                              key={c}
                              type="button"
                              onClick={() => {
                                onChangeSeatColor(seatIdx, c);
                                setEditingColorSeat(null);
                              }}
                              aria-label={`Select ${cp.label}`}
                              title={cp.label}
                              className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                                selected
                                  ? 'ring-2 ring-white scale-110'
                                  : 'opacity-80 hover:opacity-100 hover:scale-105'
                              }`}
                              style={{ backgroundColor: cp.primary }}
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="max-w-6xl w-full mx-auto flex items-center justify-between text-xs text-slate-500 pt-2">
        <span>2–6 Players · 10 Ludo Stages · 10 Snake Stages</span>
        <button
          type="button"
          onClick={onOpenRules}
          className="hover:text-slate-300 transition-colors cursor-pointer"
        >
          How to Play
        </button>
      </footer>
    </div>
  );
};
