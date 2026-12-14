import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  Dices,
  Home,
  Layers,
  Palette,
  Play,
  RotateCcw,
  Settings,
  Shapes,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { BOARD_THEMES } from '../engine/boardGeometry';
import { LUDO_STAGES, SNAKE_STAGES } from '../engine/stages';
import { BoardThemeId, DiceColorId, GameSettings, GameType, TokenShapeId } from '../types/ludo';
import { DICE_COLOR_PRESETS } from './Dice3D';
import { OfflineDownloadCard, PWAInstallButton } from './PWAControls';
import { TOKEN_SHAPE_PRESETS, TokenShapeSvg } from './TokenShape';
import { OfflineState } from '../utils/offlineManager';

interface ModalShellProps {
  title: string;
  icon: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
}

const ModalShell: React.FC<ModalShellProps> = ({ title, icon, onClose, children }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
    role="dialog"
    aria-modal="true"
    aria-label={title}
  >
    <div className="w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          {icon}
          <h2 className="font-display font-bold text-lg text-white">{title}</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="p-5 sm:p-6 max-h-[78vh] overflow-y-auto">{children}</div>
    </div>
  </div>
);

export const RulesModal: React.FC<{ initialTab?: GameType; onClose: () => void }> = ({
  initialTab = 'ludo',
  onClose,
}) => {
  const [tab, setTab] = useState<GameType>(initialTab);

  return (
    <ModalShell
      title="Rules & Instructions"
      icon={<BookOpen className="w-5 h-5 text-amber-400" />}
      onClose={onClose}
    >
      <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800 mb-4">
        <button
          type="button"
          onClick={() => setTab('ludo')}
          className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
            tab === 'ludo' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'
          }`}
        >
          Ludo (2–6 Players)
        </button>
        <button
          type="button"
          onClick={() => setTab('snakes')}
          className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
            tab === 'snakes' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'
          }`}
        >
          Snakes &amp; Ladders
        </button>
      </div>

      {tab === 'ludo' ? (
        <div className="space-y-3.5 text-sm text-slate-300 leading-relaxed">
          <div>
            <h3 className="font-display font-bold text-white mb-0.5">1. Entering the Board</h3>
            <p>
              All 4 tokens start inside your home yard. Roll a <strong className="text-amber-400">6</strong> to bring a token out onto your starting square!
            </p>
          </div>
          <div>
            <h3 className="font-display font-bold text-white mb-0.5">2. Capture to Enter Home</h3>
            <p>
              To turn into your colored Home Path, you must first <strong className="text-amber-400">capture at least 1 opponent token</strong> (can be toggled in Settings). Captured opponents go back to their yard and you earn a bonus roll!
            </p>
          </div>
          <div>
            <h3 className="font-display font-bold text-white mb-0.5">3. Safe Zones &amp; 2–6 Players</h3>
            <p className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                2–4 players play on the 52-cell board; 5–6 players play on the 78-cell hexagonal board. Colored start tiles and Star tiles protect tokens from capture.
              </span>
            </p>
          </div>
          <div>
            <h3 className="font-display font-bold text-white mb-0.5">4. Exact Roll to Win</h3>
            <p>
              Once Home is unlocked, enter your colored home column and roll the exact number needed to reach the center crown. First player to get all 4 tokens home wins!
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3.5 text-sm text-slate-300 leading-relaxed">
          <div>
            <h3 className="font-display font-bold text-white mb-0.5">1. Climb from Tile 1 to 100</h3>
            <p>
              Roll the dice and race from Tile 1 up the zig-zag 100-tile grid toward Tile 100.
            </p>
          </div>
          <div>
            <h3 className="font-display font-bold text-white mb-0.5">2. Ladders &amp; Snakes</h3>
            <p>
              Land at the bottom of a ladder to climb straight up to the top! Land on a snake&apos;s head and you slide down to its tail.
            </p>
          </div>
          <div>
            <h3 className="font-display font-bold text-white mb-0.5">3. 10 Unique Stages</h3>
            <p>
              Each stage has its own snake &amp; ladder layout plus special rules like overshoot bounce-back or bonus rolls on climbing ladders.
            </p>
          </div>
        </div>
      )}

      <div className="mt-6">
        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[46px] rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-base transition-colors cursor-pointer"
        >
          Got It
        </button>
      </div>
    </ModalShell>
  );
};

interface StageAndThemeModalProps {
  gameType: GameType;
  currentStageId: number;
  currentTheme: BoardThemeId;
  currentDiceColor: DiceColorId;
  currentTokenShape: TokenShapeId;
  onSelectStage: (stageId: number) => void;
  onSelectTheme: (theme: BoardThemeId) => void;
  onSelectDiceColor: (diceColor: DiceColorId) => void;
  onSelectTokenShape: (shape: TokenShapeId) => void;
  onClose: () => void;
}

export const StageAndThemeModal: React.FC<StageAndThemeModalProps> = ({
  gameType,
  currentStageId,
  currentTheme,
  currentDiceColor,
  currentTokenShape,
  onSelectStage,
  onSelectTheme,
  onSelectDiceColor,
  onSelectTokenShape,
  onClose,
}) => {
  const stages = gameType === 'ludo' ? LUDO_STAGES : SNAKE_STAGES;

  return (
    <ModalShell
      title={gameType === 'ludo' ? 'Change Ludo Stage & Styles' : 'Change Snake Stage & Styles'}
      icon={<Layers className="w-5 h-5 text-amber-400" />}
      onClose={onClose}
    >
      {/* Board Theme Picker */}
      <div className="mb-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-300 mb-2">
          <Palette className="w-4 h-4 text-amber-400" />
          <span>Board Color Theme</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {BOARD_THEMES.map((t) => {
            const active = currentTheme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTheme(t.id)}
                className={`px-2.5 py-2 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                  active
                    ? 'bg-slate-800 border-amber-400 text-white'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span
                  className="w-4 h-4 rounded-full shrink-0 border border-white/50"
                  style={{ backgroundColor: t.swatch }}
                />
                <span className="text-xs font-medium truncate">{t.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 6 Dice Colors Picker */}
      <div className="mb-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-300 mb-2">
          <Dices className="w-4 h-4 text-amber-400" />
          <span>Dice Color (6 Styles)</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {DICE_COLOR_PRESETS.map((dc) => {
            const active = currentDiceColor === dc.id;
            return (
              <button
                key={dc.id}
                type="button"
                onClick={() => onSelectDiceColor(dc.id)}
                className={`px-2.5 py-2 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                  active
                    ? 'bg-slate-800 border-amber-400 text-white'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span
                  className="w-4 h-4 rounded-md shrink-0 border border-white/50"
                  style={{ background: dc.faceBg }}
                />
                <span className="text-xs font-medium truncate">{dc.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 6 Token Shapes Picker */}
      <div className="mb-5">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-300 mb-2">
          <Shapes className="w-4 h-4 text-amber-400" />
          <span>Token Shape</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {TOKEN_SHAPE_PRESETS.map((sh) => {
            const active = currentTokenShape === sh.id;
            return (
              <button
                key={sh.id}
                type="button"
                onClick={() => onSelectTokenShape(sh.id)}
                className={`px-2.5 py-2 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                  active
                    ? 'bg-slate-800 border-amber-400 text-white'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span className="w-5 h-5 shrink-0">
                  <TokenShapeSvg shape={sh.id} color="yellow" />
                </span>
                <span className="text-xs font-medium truncate">{sh.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 10 Stages List */}
      <div>
        <div className="text-xs font-semibold text-slate-300 mb-2.5">
          Select Stage (Starts fresh match on chosen stage)
        </div>
        <div className="space-y-2">
          {stages.map((st) => {
            const selected = st.id === currentStageId;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onSelectStage(st.id)}
                className={`w-full px-3.5 py-2.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                  selected
                    ? 'bg-slate-800 border-amber-400'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-display font-bold text-sm text-white">
                    Stage {st.id}: {st.name}
                  </div>
                  <div className="text-xs text-slate-400 truncate mt-0.5">{st.subtitle}</div>
                </div>
                {selected && <Check className="w-4 h-4 text-amber-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    </ModalShell>
  );
};

interface SettingsModalProps {
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onResetStats: () => void;
  onClose: () => void;
  offlineState?: OfflineState;
  onDownloadOffline?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onResetStats,
  onClose,
  offlineState,
  onDownloadOffline,
}) => {
  const ToggleRow = ({
    label,
    desc,
    checked,
    onToggle,
  }: {
    label: string;
    desc: string;
    checked: boolean;
    onToggle: () => void;
  }) => (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-slate-800 last:border-b-0">
      <div>
        <div className="font-semibold text-white text-sm sm:text-base">{label}</div>
        <div className="text-xs text-slate-400 mt-0.5">{desc}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={`w-13 h-7 rounded-full p-1 transition-colors shrink-0 cursor-pointer ${
          checked ? 'bg-emerald-500' : 'bg-slate-700'
        }`}
      >
        <span
          className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );

  return (
    <ModalShell
      title="Settings"
      icon={<Settings className="w-5 h-5 text-slate-300" />}
      onClose={onClose}
    >
      <div className="space-y-1">
        <ToggleRow
          label="Sound Effects"
          desc="Dice rolls, token hops, ladders, snakes, and victory chimes"
          checked={settings.soundEnabled}
          onToggle={() =>
            onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
          }
        />
        <ToggleRow
          label="Fast Animations"
          desc="Speed up dice rolls and step-by-step pawn movement"
          checked={settings.fastAnimations}
          onToggle={() =>
            onUpdateSettings({ ...settings, fastAnimations: !settings.fastAnimations })
          }
        />
        <ToggleRow
          label="Three 6s Rule"
          desc="Rolling three consecutive 6s forfeits your turn"
          checked={settings.threeSixesForfeit}
          onToggle={() =>
            onUpdateSettings({
              ...settings,
              threeSixesForfeit: !settings.threeSixesForfeit,
            })
          }
        />
        <ToggleRow
          label="Capture to Enter Home"
          desc="Must capture at least 1 opponent token before entering your colored home path"
          checked={settings.killToEnterHome}
          onToggle={() =>
            onUpdateSettings({
              ...settings,
              killToEnterHome: !settings.killToEnterHome,
            })
          }
        />
      </div>

      {/* Token Shape Setting (6 Shapes) */}
      <div className="mt-4 pt-4 border-t border-slate-800">
        <div className="mb-2.5">
          <div className="font-semibold text-white text-sm sm:text-base flex items-center gap-2">
            <Shapes className="w-4 h-4 text-amber-400" />
            <span>Token Shape</span>
          </div>
          <div className="text-xs text-slate-400 mt-0.5">
            Classic Circle default or choose another shape for Ludo &amp; Snakes
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {TOKEN_SHAPE_PRESETS.map((sh) => {
            const selected = (settings.tokenShape ?? 'pawn') === sh.id;
            return (
              <button
                key={sh.id}
                type="button"
                onClick={() => onUpdateSettings({ ...settings, tokenShape: sh.id })}
                className={`min-h-[46px] px-3 py-2 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                  selected
                    ? 'bg-slate-800 border-amber-400 text-white shadow-md'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span className="w-6 h-6 shrink-0">
                  <TokenShapeSvg shape={sh.id} color="red" />
                </span>
                <span className="text-xs font-semibold truncate">{sh.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dice Color Setting (6 Options) */}
      <div className="mt-4 pt-4 border-t border-slate-800">
        <div className="flex items-center justify-between mb-2.5">
          <div>
            <div className="font-semibold text-white text-sm sm:text-base flex items-center gap-2">
              <Dices className="w-4 h-4 text-amber-400" />
              <span>Dice Color</span>
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              Choose from 6 dice styles for Ludo &amp; Snakes
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {DICE_COLOR_PRESETS.map((dc) => {
            const selected = (settings.diceColor ?? 'classic_ivory') === dc.id;
            return (
              <button
                key={dc.id}
                type="button"
                onClick={() => onUpdateSettings({ ...settings, diceColor: dc.id })}
                className={`min-h-[46px] px-3 py-2 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                  selected
                    ? 'bg-slate-800 border-amber-400 text-white shadow-md'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span
                  className="w-6 h-6 rounded-lg shrink-0 border flex items-center justify-center shadow-sm"
                  style={{
                    background: dc.faceBg,
                    borderColor: dc.faceBorder,
                  }}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ background: dc.pipOneBg }}
                  />
                </span>
                <span className="text-xs font-semibold truncate">{dc.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {offlineState && onDownloadOffline && (
        <div className="mt-4 pt-4 border-t border-slate-800 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-semibold text-white text-sm sm:text-base">
                Offline &amp; App Install
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                Save all game files locally or install onto your home screen
              </div>
            </div>
            <PWAInstallButton compact />
          </div>
          <OfflineDownloadCard
            offlineState={offlineState}
            onDownload={onDownloadOffline}
          />
        </div>
      )}

      <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onResetStats}
          className="min-h-[42px] px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          <span>Reset Stats</span>
        </button>

        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] px-6 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-sm sm:text-base transition-colors cursor-pointer"
        >
          Done
        </button>
      </div>
    </ModalShell>
  );
};

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onChangeStage: () => void;
  onOpenRules: () => void;
  onOpenSettings: () => void;
  onQuitToHome: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onRestart,
  onChangeStage,
  onOpenRules,
  onOpenSettings,
  onQuitToHome,
}) => (
  <ModalShell
    title="Game Paused"
    icon={<Play className="w-5 h-5 text-amber-400" />}
    onClose={onResume}
  >
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={onResume}
        className="w-full min-h-[48px] rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <Play className="w-4 h-4 fill-slate-950" />
        <span>Resume Match</span>
      </button>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onRestart}
          className="min-h-[46px] rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4 text-emerald-400" />
          <span>Restart</span>
        </button>
        <button
          type="button"
          onClick={onChangeStage}
          className="min-h-[46px] rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Layers className="w-4 h-4 text-amber-400" />
          <span>Change Stage</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onOpenRules}
          className="min-h-[44px] rounded-2xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <BookOpen className="w-4 h-4 text-amber-400" />
          <span>Rules</span>
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          className="min-h-[44px] rounded-2xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Settings className="w-4 h-4 text-slate-300" />
          <span>Settings</span>
        </button>
      </div>

      <button
        type="button"
        onClick={onQuitToHome}
        className="w-full min-h-[46px] rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 font-medium text-sm sm:text-base flex items-center justify-center gap-2 transition-colors cursor-pointer mt-1"
      >
        <Home className="w-4 h-4" />
        <span>Quit to Home</span>
      </button>
    </div>
  </ModalShell>
);
