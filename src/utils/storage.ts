import { GameSettings, GameState, MatchStats, SnakesGameState } from '../types/ludo';

const GAME_STATE_KEY = 'ludo_master_active_match_v3';
const SETTINGS_KEY = 'ludo_master_settings_v2';
const LEGACY_SETTINGS_KEY = 'ludo_master_settings_v1';
const STATS_KEY = 'ludo_master_stats_v1';

export type ActiveMatchState = GameState | SnakesGameState;

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  fastAnimations: false,
  threeSixesForfeit: true,
  killToEnterHome: true,
  diceColor: 'classic_ivory',
  tokenShape: 'circle',
};

export const DEFAULT_STATS: MatchStats = {
  gamesPlayed: 0,
  gamesWonVsAI: 0,
  totalCaptures: 0,
  totalSixes: 0,
};

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
    const legacy = localStorage.getItem(LEGACY_SETTINGS_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy);
      return { ...DEFAULT_SETTINGS, ...parsed, tokenShape: 'circle' };
    }
    return DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadSavedGame(): ActiveMatchState | null {
  try {
    const raw = localStorage.getItem(GAME_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveMatchState;
    if (!parsed || !parsed.players || parsed.winner) {
      return null;
    }
    if (parsed.phase === 'ROLLING' || parsed.phase === 'ANIMATING') {
      parsed.phase = 'WAIT_ROLL';
      parsed.diceValue = null;
      if (parsed.gameType === 'ludo') {
        parsed.validMoves = [];
      }
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveActiveGame(state: ActiveMatchState | null): void {
  try {
    if (!state || state.winner) {
      localStorage.removeItem(GAME_STATE_KEY);
      return;
    }
    localStorage.setItem(GAME_STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function clearSavedGame(): void {
  try {
    localStorage.removeItem(GAME_STATE_KEY);
  } catch {
    // ignore
  }
}

export function loadStats(): MatchStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return DEFAULT_STATS;
    return { ...DEFAULT_STATS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STATS;
  }
}

export function saveStats(stats: MatchStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // ignore
  }
}
