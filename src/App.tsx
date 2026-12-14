import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Layers,
  Pause,
  RotateCcw,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { HomeScreen } from './components/HomeScreen';
import { LudoBoard } from './components/LudoBoard';
import {
  PauseModal,
  RulesModal,
  SettingsModal,
  StageAndThemeModal,
} from './components/Modals';
import { PlayerHudCard } from './components/PlayerHudCard';
import { OfflineIndicator } from './components/PWAControls';
import { SnakesBoard } from './components/SnakesBoard';
import { WinnerCelebration } from './components/WinnerCelebration';
import {
  COLOR_PALETTE,
  DEFAULT_SIX_COLORS,
  getBoardTheme,
} from './engine/boardGeometry';
import { chooseAIMove } from './engine/ludoAi';
import {
  advanceTurn,
  applyTokenMove,
  createInitialGameState,
  getCurrentPlayer as getLudoCurrentPlayer,
  getTokenStepPath,
  isPlayerHomeUnlocked,
  resolveDiceRoll,
} from './engine/ludoRules';
import {
  applySnakesMove,
  createInitialSnakesState,
  planSnakesMove,
} from './engine/snakesRules';
import { getLudoStage, getSnakeStage } from './engine/stages';
import {
  AIDifficulty,
  BoardThemeId,
  GameSettings,
  GameState,
  GameType,
  MatchStats,
  MoveOption,
  PlayerColor,
  PlayerCount,
  PlayMode,
  ScreenView,
  SnakesGameState,
  TokenZone,
} from './types/ludo';
import {
  downloadGameForOffline,
  OfflineState,
  verifyOfflineReadiness,
} from './utils/offlineManager';
import { soundEngine } from './utils/sound';
import {
  ActiveMatchState,
  clearSavedGame,
  DEFAULT_STATS,
  loadSavedGame,
  loadSettings,
  loadStats,
  saveActiveGame,
  saveSettings,
  saveStats,
} from './utils/storage';

export default function App() {
  const [settings, setSettings] = useState<GameSettings>(() => {
    const loaded = loadSettings();
    soundEngine.setEnabled(loaded.soundEnabled);
    return loaded;
  });
  const [stats, setStats] = useState<MatchStats>(() => loadStats());

  // Setup state
  const [setupGameType, setSetupGameType] = useState<GameType>('ludo');
  const [setupStageId, setSetupStageId] = useState<number>(1);
  const [setupTheme, setSetupTheme] = useState<BoardThemeId>('royal_navy');
  const [setupMode, setSetupMode] = useState<PlayMode>('vs_ai');
  const [setupPlayerCount, setSetupPlayerCount] = useState<PlayerCount>(4);
  const [setupDifficulty, setSetupDifficulty] = useState<AIDifficulty>('medium');
  const [seatColors, setSeatColors] = useState<PlayerColor[]>(DEFAULT_SIX_COLORS);
  const [customNames, setCustomNames] = useState<Partial<Record<number, string>>>({});

  const [savedMatchAvailable, setSavedMatchAvailable] = useState<boolean>(() => {
    return loadSavedGame() !== null;
  });

  const [screen, setScreen] = useState<ScreenView>('HOME');
  const [matchState, setMatchState] = useState<ActiveMatchState | null>(null);
  const [paused, setPaused] = useState(false);

  // Modals
  const [showRules, setShowRules] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showStagePicker, setShowStagePicker] = useState(false);

  // Offline / PWA download state
  const [offlineState, setOfflineState] = useState<OfflineState>({
    status: 'idle',
    progress: 0,
    downloadedFiles: 0,
    totalFiles: 0,
    downloadedBytes: 0,
    totalBytes: 0,
    lastSyncedAt: null,
    swRegistered: false,
    errorMessage: null,
  });

  // Transient animation states
  const [isDiceRolling, setIsDiceRolling] = useState(false);
  const [animatingLudoToken, setAnimatingLudoToken] = useState<{
    color: PlayerColor;
    tokenId: number;
    zone: TokenZone;
    pos: number;
  } | null>(null);
  const [animatingSnakePlayer, setAnimatingSnakePlayer] = useState<{
    color: PlayerColor;
    tile: number;
  } | null>(null);

  const timeoutsRef = useRef<number[]>([]);
  const matchRef = useRef<ActiveMatchState | null>(null);
  matchRef.current = matchState;

  const clearAllTimers = useCallback(() => {
    for (const id of timeoutsRef.current) {
      window.clearTimeout(id);
    }
    timeoutsRef.current = [];
  }, []);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timeoutsRef.current = timeoutsRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  useEffect(() => {
    let active = true;
    verifyOfflineReadiness().then((verified) => {
      if (active) setOfflineState(verified);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleDownloadOffline = useCallback(() => {
    soundEngine.playClick();
    void downloadGameForOffline(setOfflineState);
  }, []);

  useEffect(() => {
    if (screen === 'GAME' && matchState) {
      saveActiveGame(matchState);
      setSavedMatchAvailable(!matchState.winner);
    }
  }, [screen, matchState]);

  const handleUpdateSettings = useCallback((next: GameSettings) => {
    setSettings(next);
    soundEngine.setEnabled(next.soundEnabled);
    saveSettings(next);
  }, []);

  const handleToggleSound = useCallback(() => {
    const next = { ...settings, soundEnabled: !settings.soundEnabled };
    handleUpdateSettings(next);
    if (next.soundEnabled) soundEngine.playClick();
  }, [settings, handleUpdateSettings]);

  const handleResetStats = useCallback(() => {
    soundEngine.playClick();
    setStats(DEFAULT_STATS);
    saveStats(DEFAULT_STATS);
  }, []);

  const handleChangeGameType = useCallback((gt: GameType) => {
    soundEngine.playClick();
    setSetupGameType(gt);
    const stage = gt === 'ludo' ? getLudoStage(setupStageId) : getSnakeStage(setupStageId);
    setSetupTheme(stage.recommendedTheme);
  }, [setupStageId]);

  const handleChangeSetupStage = useCallback(
    (id: number) => {
      soundEngine.playClick();
      setSetupStageId(id);
      const stage = setupGameType === 'ludo' ? getLudoStage(id) : getSnakeStage(id);
      setSetupTheme(stage.recommendedTheme);
    },
    [setupGameType]
  );

  const handleChangeSeatColor = useCallback((seatIdx: number, chosenColor: PlayerColor) => {
    soundEngine.playClick();
    setSeatColors((prev) => {
      const next = [...prev];
      const existingIdx = next.indexOf(chosenColor);
      if (existingIdx !== -1 && existingIdx !== seatIdx) {
        next[existingIdx] = next[seatIdx];
      }
      next[seatIdx] = chosenColor;
      return next;
    });
  }, []);

  const createMatchFromParams = useCallback(
    (params: {
      gameType: GameType;
      stageId: number;
      boardTheme: BoardThemeId;
      mode: PlayMode;
      playerCount: PlayerCount;
      aiDifficulty: AIDifficulty;
      colors: PlayerColor[];
      names: Partial<Record<number, string>>;
    }): ActiveMatchState => {
      if (params.gameType === 'ludo') {
        return createInitialGameState({
          mode: params.mode,
          playerCount: params.playerCount,
          aiDifficulty: params.aiDifficulty,
          stageId: params.stageId,
          boardTheme: params.boardTheme,
          seatColors: params.colors,
          customNames: params.names,
        });
      }
      return createInitialSnakesState({
        mode: params.mode,
        playerCount: params.playerCount,
        aiDifficulty: params.aiDifficulty,
        stageId: params.stageId,
        boardTheme: params.boardTheme,
        seatColors: params.colors,
        customNames: params.names,
      });
    },
    []
  );

  const startNewMatch = useCallback(() => {
    clearAllTimers();
    soundEngine.playClick();
    const initial = createMatchFromParams({
      gameType: setupGameType,
      stageId: setupStageId,
      boardTheme: setupTheme,
      mode: setupMode,
      playerCount: setupPlayerCount,
      aiDifficulty: setupDifficulty,
      colors: seatColors,
      names: customNames,
    });
    setAnimatingLudoToken(null);
    setAnimatingSnakePlayer(null);
    setIsDiceRolling(false);
    setPaused(false);
    setShowStagePicker(false);
    setMatchState(initial);
    setScreen('GAME');
    saveActiveGame(initial);
    setSavedMatchAvailable(true);
  }, [
    clearAllTimers,
    createMatchFromParams,
    setupGameType,
    setupStageId,
    setupTheme,
    setupMode,
    setupPlayerCount,
    setupDifficulty,
    seatColors,
    customNames,
  ]);

  const handleResumeSavedMatch = useCallback(() => {
    const saved = loadSavedGame();
    if (!saved) {
      setSavedMatchAvailable(false);
      return;
    }
    clearAllTimers();
    soundEngine.playClick();
    setAnimatingLudoToken(null);
    setAnimatingSnakePlayer(null);
    setIsDiceRolling(false);
    setPaused(false);
    setShowStagePicker(false);
    setMatchState(saved);
    setScreen('GAME');
  }, [clearAllTimers]);

  const rebuildCurrentMatchWith = useCallback(
    (overrides: { stageId?: number; boardTheme?: BoardThemeId }) => {
      const current = matchRef.current;
      if (!current) return;
      clearAllTimers();
      soundEngine.playClick();

      const currentColors = current.players.map((p) => p.color);
      const currentNames: Partial<Record<number, string>> = {};
      current.players.forEach((p, idx) => {
        if (!p.isAI) currentNames[idx] = p.name;
      });

      const nextStageId = overrides.stageId ?? current.stageId;
      const nextTheme =
        overrides.boardTheme ??
        (overrides.stageId
          ? current.gameType === 'ludo'
            ? getLudoStage(nextStageId).recommendedTheme
            : getSnakeStage(nextStageId).recommendedTheme
          : current.boardTheme);

      const fresh = createMatchFromParams({
        gameType: current.gameType,
        stageId: nextStageId,
        boardTheme: nextTheme,
        mode: current.mode,
        playerCount: current.playerCount,
        aiDifficulty: current.aiDifficulty,
        colors: currentColors,
        names: currentNames,
      });

      setSetupStageId(nextStageId);
      setSetupTheme(nextTheme);
      setAnimatingLudoToken(null);
      setAnimatingSnakePlayer(null);
      setIsDiceRolling(false);
      setPaused(false);
      setShowStagePicker(false);
      setMatchState(fresh);
      saveActiveGame(fresh);
    },
    [clearAllTimers, createMatchFromParams]
  );

  const handleChangeInGameTheme = useCallback((theme: BoardThemeId) => {
    soundEngine.playClick();
    setSetupTheme(theme);
    setMatchState((prev) => (prev ? { ...prev, boardTheme: theme } : null));
  }, []);

  const handleQuitToHome = useCallback(() => {
    clearAllTimers();
    soundEngine.playClick();
    setAnimatingLudoToken(null);
    setAnimatingSnakePlayer(null);
    setIsDiceRolling(false);
    setPaused(false);
    setShowStagePicker(false);
    if (matchRef.current?.winner) {
      clearSavedGame();
      setSavedMatchAvailable(false);
    } else {
      setSavedMatchAvailable(loadSavedGame() !== null);
    }
    setScreen('HOME');
  }, [clearAllTimers]);

  const recordVictoryStats = useCallback((finished: ActiveMatchState) => {
    soundEngine.playVictory();
    clearSavedGame();
    setSavedMatchAvailable(false);
    const winnerObj = finished.players.find((p) => p.color === finished.winner);
    const wonVsAI = finished.mode === 'vs_ai' && winnerObj && !winnerObj.isAI ? 1 : 0;

    let matchCaptures = 0;
    let matchSixes = 0;
    if (finished.gameType === 'ludo') {
      matchCaptures = finished.players.reduce((s, p) => s + p.captures, 0);
      matchSixes = finished.players.reduce((s, p) => s + p.sixesRolled, 0);
    } else {
      matchSixes = finished.players.reduce((s, p) => s + p.sixesRolled, 0);
    }

    setStats((prev) => {
      const nextStats: MatchStats = {
        gamesPlayed: prev.gamesPlayed + 1,
        gamesWonVsAI: prev.gamesWonVsAI + wonVsAI,
        totalCaptures: prev.totalCaptures + matchCaptures,
        totalSixes: prev.totalSixes + matchSixes,
      };
      saveStats(nextStats);
      return nextStats;
    });
  }, []);

  // Ludo Move Finalization
  const finalizeLudoMove = useCallback(
    (move: MoveOption) => {
      const latest = matchRef.current;
      if (!latest || latest.gameType !== 'ludo') return;

      const updated = applyTokenMove(latest, move);

      if (move.capturedTokens.length > 0) {
        soundEngine.playCapture();
      } else if (move.isReachingHome) {
        soundEngine.playHomeArrival();
      } else if (move.landedOnSafe && !move.isExitYard) {
        soundEngine.playSafeLand();
      }

      if (updated.winner) {
        recordVictoryStats(updated);
      }

      setAnimatingLudoToken(null);
      setMatchState(updated);
    },
    [recordVictoryStats]
  );

  // Ludo Step-by-Step Execution
  const executeLudoMove = useCallback(
    (move: MoveOption) => {
      const current = matchRef.current;
      if (!current || current.gameType !== 'ludo' || current.phase !== 'SELECT_TOKEN') return;

      clearAllTimers();

      setMatchState((prev) =>
        prev && prev.gameType === 'ludo'
          ? { ...prev, phase: 'ANIMATING', validMoves: [] }
          : prev
      );

      const stepDelay = settings.fastAnimations ? 80 : 135;

      if (move.isExitYard) {
        soundEngine.playExitYard();
        setAnimatingLudoToken({
          color: move.color,
          tokenId: move.tokenId,
          zone: 'track',
          pos: 0,
        });
        scheduleTimeout(() => finalizeLudoMove(move), stepDelay + 60);
        return;
      }

      const canEnterHome = isPlayerHomeUnlocked(getLudoCurrentPlayer(current), settings);
      const path = getTokenStepPath(move, canEnterHome, current.armCount);
      path.forEach((step, idx) => {
        scheduleTimeout(() => {
          soundEngine.playStep(idx);
          setAnimatingLudoToken({
            color: move.color,
            tokenId: move.tokenId,
            zone: step.zone,
            pos: step.pos,
          });
        }, idx * stepDelay);
      });

      scheduleTimeout(() => finalizeLudoMove(move), Math.max(1, path.length) * stepDelay + 65);
    },
    [clearAllTimers, finalizeLudoMove, scheduleTimeout, settings]
  );

  // Unified Dice Roll Trigger (Ludo OR Snakes & Ladders)
  const triggerRollDice = useCallback(() => {
    const current = matchRef.current;
    if (
      !current ||
      current.phase !== 'WAIT_ROLL' ||
      paused ||
      showRules ||
      showSettings ||
      showStagePicker
    ) {
      return;
    }

    soundEngine.playDiceRoll();
    setIsDiceRolling(true);

    const activePlayer =
      current.gameType === 'ludo'
        ? getLudoCurrentPlayer(current)
        : current.players[current.currentTurnIndex];

    setMatchState((prev) =>
      prev
        ? {
            ...prev,
            phase: 'ROLLING',
            statusMessage: `${activePlayer.name} is rolling...`,
          }
        : null
    );

    const rollDuration = settings.fastAnimations ? 360 : 540;

    scheduleTimeout(() => {
      const rolled = Math.floor(Math.random() * 6) + 1;
      setIsDiceRolling(false);

      const latest = matchRef.current;
      if (!latest) return;

      // ---- LUDO ROLL RESOLUTION ----
      if (latest.gameType === 'ludo') {
        const { nextState, forfeitedByThreeSixes, noMoves } = resolveDiceRoll(
          latest,
          rolled,
          settings
        );

        if (rolled === 6 && !forfeitedByThreeSixes) soundEngine.playDiceSix();
        if (forfeitedByThreeSixes) soundEngine.playForfeit();

        setMatchState(nextState);

        if (noMoves) {
          const passDelay = settings.fastAnimations ? 520 : 850;
          scheduleTimeout(() => {
            setMatchState((prev) =>
              prev && prev.gameType === 'ludo' ? advanceTurn(prev) : prev
            );
          }, passDelay);
          return;
        }

        const currPl = getLudoCurrentPlayer(nextState);
        if (!forfeitedByThreeSixes && !currPl.isAI && nextState.validMoves.length === 1) {
          const onlyMove = nextState.validMoves[0];
          scheduleTimeout(
            () => executeLudoMove(onlyMove),
            settings.fastAnimations ? 190 : 300
          );
        }
        return;
      }

      // ---- SNAKES & LADDERS ROLL RESOLUTION ----
      const snakeLatest = latest as SnakesGameState;
      const plan = planSnakesMove(snakeLatest, rolled, settings);
      const currSnakePlayer = snakeLatest.players[snakeLatest.currentTurnIndex];

      if (plan.forfeitedByThreeSixes) {
        soundEngine.playForfeit();
        const done = applySnakesMove(snakeLatest, rolled, plan);
        setMatchState(done);
        return;
      }

      if (rolled === 6) soundEngine.playDiceSix();

      if (plan.overshotNoMove) {
        setMatchState((prev) =>
          prev && prev.gameType === 'snakes'
            ? {
                ...prev,
                diceValue: rolled,
                phase: 'ANIMATING',
                statusMessage: `${currSnakePlayer.name} rolled ${rolled} — Need exact roll!`,
              }
            : prev
        );
        scheduleTimeout(() => {
          const cur = matchRef.current;
          if (!cur || cur.gameType !== 'snakes') return;
          setMatchState(applySnakesMove(cur, rolled, plan));
        }, settings.fastAnimations ? 480 : 750);
        return;
      }

      setMatchState((prev) =>
        prev && prev.gameType === 'snakes'
          ? {
              ...prev,
              diceValue: rolled,
              phase: 'ANIMATING',
              statusMessage: `${currSnakePlayer.name} rolled ${rolled}!`,
            }
          : prev
      );

      const stepMs = settings.fastAnimations ? 95 : 155;
      plan.stepTiles.forEach((tileNum, idx) => {
        scheduleTimeout(() => {
          soundEngine.playStep(idx);
          setAnimatingSnakePlayer({ color: currSnakePlayer.color, tile: tileNum });
        }, idx * stepMs);
      });

      const afterWalkMs = plan.stepTiles.length * stepMs + 90;

      if (plan.event === 'ladder' || plan.event === 'snake') {
        scheduleTimeout(() => {
          if (plan.event === 'ladder') soundEngine.playLadderClimb();
          else soundEngine.playSnakeSlide();
          setAnimatingSnakePlayer({ color: currSnakePlayer.color, tile: plan.finalTile });
        }, afterWalkMs);

        const slideDuration = settings.fastAnimations ? 260 : 420;
        scheduleTimeout(() => {
          const cur = matchRef.current;
          if (!cur || cur.gameType !== 'snakes') return;
          const next = applySnakesMove(cur, rolled, plan);
          setAnimatingSnakePlayer(null);
          setMatchState(next);
          if (next.winner) recordVictoryStats(next);
        }, afterWalkMs + slideDuration);
      } else {
        scheduleTimeout(() => {
          const cur = matchRef.current;
          if (!cur || cur.gameType !== 'snakes') return;
          const next = applySnakesMove(cur, rolled, plan);
          setAnimatingSnakePlayer(null);
          setMatchState(next);
          if (next.winner) recordVictoryStats(next);
        }, afterWalkMs);
      }
    }, rollDuration);
  }, [
    executeLudoMove,
    paused,
    recordVictoryStats,
    scheduleTimeout,
    settings,
    showRules,
    showSettings,
    showStagePicker,
  ]);

  // AI Turn Scheduler (both Ludo & Snakes)
  useEffect(() => {
    if (
      screen !== 'GAME' ||
      !matchState ||
      paused ||
      showRules ||
      showSettings ||
      showStagePicker ||
      matchState.winner
    ) {
      return;
    }

    const activePlayer =
      matchState.gameType === 'ludo'
        ? getLudoCurrentPlayer(matchState)
        : matchState.players[matchState.currentTurnIndex];

    if (!activePlayer.isAI) return;

    if (matchState.phase === 'WAIT_ROLL') {
      const thinkMs = settings.fastAnimations ? 320 : 540;
      const id = scheduleTimeout(() => triggerRollDice(), thinkMs);
      return () => window.clearTimeout(id);
    }

    if (
      matchState.gameType === 'ludo' &&
      matchState.phase === 'SELECT_TOKEN' &&
      matchState.validMoves.length > 0
    ) {
      const selectMs = settings.fastAnimations ? 300 : 500;
      const id = scheduleTimeout(() => {
        const latest = matchRef.current;
        if (
          !latest ||
          latest.gameType !== 'ludo' ||
          latest.phase !== 'SELECT_TOKEN' ||
          latest.validMoves.length === 0
        ) {
          return;
        }
        const chosen = chooseAIMove(latest, latest.validMoves, latest.aiDifficulty, settings);
        executeLudoMove(chosen);
      }, selectMs);
      return () => window.clearTimeout(id);
    }
  }, [
    screen,
    matchState,
    paused,
    showRules,
    showSettings,
    showStagePicker,
    settings,
    scheduleTimeout,
    triggerRollDice,
    executeLudoMove,
  ]);

  // Keyboard shortcuts
  useEffect(() => {
    if (screen !== 'GAME') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showStagePicker) setShowStagePicker(false);
        else if (showRules) setShowRules(false);
        else if (showSettings) setShowSettings(false);
        else if (!matchRef.current?.winner) setPaused((p) => !p);
        return;
      }
      if (e.key === ' ' || e.key === 'Enter') {
        const st = matchRef.current;
        if (!st || paused || showRules || showSettings || showStagePicker || st.winner) return;
        const player =
          st.gameType === 'ludo'
            ? getLudoCurrentPlayer(st)
            : st.players[st.currentTurnIndex];
        if (!player.isAI && st.phase === 'WAIT_ROLL') {
          e.preventDefault();
          triggerRollDice();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, paused, showRules, showSettings, showStagePicker, triggerRollDice]);

  const handlePauseToggle = () => {
    soundEngine.playClick();
    if (!paused) {
      clearAllTimers();
      setIsDiceRolling(false);
      setAnimatingLudoToken(null);
      setAnimatingSnakePlayer(null);
      setMatchState((prev) => {
        if (!prev) return null;
        if (prev.phase === 'ROLLING' || prev.phase === 'ANIMATING') {
          return { ...prev, phase: 'WAIT_ROLL', diceValue: null };
        }
        return prev;
      });
    }
    setPaused((p) => !p);
  };

  if (screen === 'HOME' || !matchState) {
    return (
      <>
        <HomeScreen
          gameType={setupGameType}
          stageId={setupStageId}
          boardTheme={setupTheme}
          mode={setupMode}
          playerCount={setupPlayerCount}
          aiDifficulty={setupDifficulty}
          seatColors={seatColors}
          customNames={customNames}
          soundEnabled={settings.soundEnabled}
          hasSavedMatch={savedMatchAvailable}
          stats={stats}
          onChangeGameType={handleChangeGameType}
          onChangeStage={handleChangeSetupStage}
          onChangeBoardTheme={(t) => {
            soundEngine.playClick();
            setSetupTheme(t);
          }}
          onChangeMode={(m) => {
            soundEngine.playClick();
            setSetupMode(m);
          }}
          onChangePlayerCount={(c) => {
            soundEngine.playClick();
            setSetupPlayerCount(c);
          }}
          onChangeDifficulty={(d) => {
            soundEngine.playClick();
            setSetupDifficulty(d);
          }}
          onChangeSeatColor={handleChangeSeatColor}
          onChangeName={(idx, name) =>
            setCustomNames((prev) => ({ ...prev, [idx]: name }))
          }
          onToggleSound={handleToggleSound}
          onStartNewGame={startNewMatch}
          onResumeSavedGame={handleResumeSavedMatch}
          onOpenRules={() => {
            soundEngine.playClick();
            setShowRules(true);
          }}
          onOpenSettings={() => {
            soundEngine.playClick();
            setShowSettings(true);
          }}
          offlineState={offlineState}
          onDownloadOffline={handleDownloadOffline}
        />
        <OfflineIndicator isReady={offlineState.status === 'ready'} />
        {showRules && (
          <RulesModal initialTab={setupGameType} onClose={() => setShowRules(false)} />
        )}
        {showSettings && (
          <SettingsModal
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onResetStats={handleResetStats}
            onClose={() => setShowSettings(false)}
            offlineState={offlineState}
            onDownloadOffline={handleDownloadOffline}
          />
        )}
      </>
    );
  }

  const themeObj = getBoardTheme(matchState.boardTheme);
  const currentPlayer =
    matchState.gameType === 'ludo'
      ? getLudoCurrentPlayer(matchState)
      : matchState.players[matchState.currentTurnIndex];
  const currentPalette = COLOR_PALETTE[currentPlayer.color];
  const stageObj =
    matchState.gameType === 'ludo'
      ? getLudoStage(matchState.stageId)
      : getSnakeStage(matchState.stageId);

  const canHumanRoll =
    !currentPlayer.isAI &&
    matchState.phase === 'WAIT_ROLL' &&
    !paused &&
    !matchState.winner;

  const phaseLabelFor = (color: PlayerColor): string => {
    if (color !== currentPlayer.color) return '';
    if (matchState.phase === 'ROLLING') return 'Rolling...';
    if (matchState.gameType === 'ludo' && matchState.phase === 'SELECT_TOKEN') {
      return `Rolled ${matchState.diceValue} · Pick token`;
    }
    if (matchState.phase === 'ANIMATING') return 'Moving...';
    if (matchState.phase === 'GAME_OVER') return 'Winner!';
    return currentPlayer.isAI ? 'Bot thinking...' : 'Your turn';
  };

  const diceActionText = (compact: boolean): string => {
    if (isDiceRolling) return 'Rolling...';
    if (matchState.gameType === 'ludo' && matchState.phase === 'SELECT_TOKEN') {
      return `Rolled ${matchState.diceValue}`;
    }
    if (matchState.phase === 'ANIMATING') return 'Moving...';
    if (currentPlayer.isAI) return compact ? 'Bot...' : 'Bot Turn...';
    return compact ? 'Roll' : 'Roll Dice';
  };

  const renderPlayerCard = (
    p: (typeof matchState.players)[number],
    compact = false
  ) => {
    const isTurn = currentPlayer.color === p.color;
    const sharedDiceProps = isTurn
      ? {
          diceValue: matchState.diceValue,
          isDiceRolling,
          canHumanRoll,
          diceColor: settings.diceColor,
          diceActionText: diceActionText(compact),
          onRollDice: triggerRollDice,
        }
      : {};

    if (matchState.gameType === 'ludo') {
      return (
        <PlayerHudCard
          key={p.color}
          color={p.color}
          name={p.name}
          isAI={p.isAI}
          isCurrentTurn={isTurn}
          isWinner={matchState.winner === p.color}
          phaseLabel={phaseLabelFor(p.color)}
          compact={compact}
          tokens={matchState.tokens[p.color] ?? []}
          captures={(p as GameState['players'][number]).captures}
          killToEnterHome={settings.killToEnterHome}
          {...sharedDiceProps}
        />
      );
    }
    const sp = p as SnakesGameState['players'][number];
    return (
      <PlayerHudCard
        key={sp.color}
        color={sp.color}
        name={sp.name}
        isAI={sp.isAI}
        isCurrentTurn={isTurn}
        isWinner={matchState.winner === sp.color}
        phaseLabel={phaseLabelFor(sp.color)}
        compact={compact}
        snakeTile={sp.position}
        laddersClimbed={sp.laddersClimbed}
        {...sharedDiceProps}
      />
    );
  };

  // Position players on their matching side/corner of the board
  const playerBySeat = new Map(matchState.players.map((p) => [p.seatIndex, p]));
  const isLudo4 = matchState.gameType === 'ludo' && matchState.armCount === 4;
  const isLudo6 = matchState.gameType === 'ludo' && matchState.armCount === 6;

  const desktopLeftPlayers = isLudo4
    ? [playerBySeat.get(0), playerBySeat.get(3)].filter(
        (p): p is NonNullable<typeof p> => Boolean(p)
      )
    : isLudo6
      ? [playerBySeat.get(5), playerBySeat.get(4), playerBySeat.get(3)].filter(
          (p): p is NonNullable<typeof p> => Boolean(p)
        )
      : matchState.players.filter((_, idx) => idx % 2 === 0);

  const desktopRightPlayers = isLudo4
    ? [playerBySeat.get(1), playerBySeat.get(2)].filter(
        (p): p is NonNullable<typeof p> => Boolean(p)
      )
    : isLudo6
      ? [playerBySeat.get(0), playerBySeat.get(1), playerBySeat.get(2)].filter(
          (p): p is NonNullable<typeof p> => Boolean(p)
        )
      : matchState.players.filter((_, idx) => idx % 2 === 1);

  const mobileTopSlots: Array<(typeof matchState.players)[number] | null> = isLudo4
    ? [playerBySeat.get(0) ?? null, playerBySeat.get(1) ?? null]
    : isLudo6
      ? [
          playerBySeat.get(5) ?? null,
          playerBySeat.get(0) ?? null,
          playerBySeat.get(1) ?? null,
        ]
      : matchState.players.slice(0, Math.ceil(matchState.players.length / 2));

  const mobileBottomSlots: Array<(typeof matchState.players)[number] | null> = isLudo4
    ? [playerBySeat.get(3) ?? null, playerBySeat.get(2) ?? null]
    : isLudo6
      ? [
          playerBySeat.get(4) ?? null,
          playerBySeat.get(3) ?? null,
          playerBySeat.get(2) ?? null,
        ]
      : matchState.players.slice(Math.ceil(matchState.players.length / 2));

  return (
    <div
      className="min-h-screen w-full text-slate-100 flex flex-col justify-between overflow-x-hidden transition-colors duration-300"
      style={{ backgroundColor: themeObj.arenaBg }}
    >
      {/* Top Bar */}
      <header className="w-full border-b border-slate-800/90 bg-slate-950/60 backdrop-blur-md px-3 sm:px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={handlePauseToggle}
              aria-label="Pause Game"
              className="min-w-[40px] min-h-[40px] px-2.5 sm:px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white flex items-center gap-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Pause className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Pause</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowStagePicker(true);
              }}
              className="min-h-[40px] px-2.5 sm:px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-amber-400/50 text-white flex items-center gap-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Layers className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                Stage {stageObj.id}: <span className="hidden md:inline">{stageObj.name}</span>
              </span>
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-2.5 text-sm font-medium text-slate-200 truncate max-w-md">
            <span
              className="w-3 h-3 rounded-full shrink-0 border border-white/60"
              style={{ backgroundColor: currentPalette.primary }}
            />
            <span className="truncate">{matchState.statusMessage}</span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={settings.soundEnabled ? 'Mute sound' : 'Unmute sound'}
              className="min-w-[40px] min-h-[40px] px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            >
              {settings.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowRules(true);
              }}
              aria-label="Rules"
              className="min-w-[40px] min-h-[40px] px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-amber-400" />
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowSettings(true);
              }}
              aria-label="Settings"
              className="min-w-[40px] min-h-[40px] px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4 text-slate-300" />
            </button>

            <button
              type="button"
              onClick={() => rebuildCurrentMatchWith({})}
              aria-label="Restart Match"
              className="min-w-[40px] min-h-[40px] px-2.5 sm:px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center gap-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">Restart</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Game Arena */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-4 flex flex-col lg:grid lg:grid-cols-12 items-center justify-center gap-2.5 sm:gap-5">
        {/* Mobile/Tablet Top Players Row (matches top-left & top-right of board) */}
        <div
          className={`w-full grid gap-1.5 sm:gap-2 lg:hidden ${
            matchState.players.length > 4 ? 'grid-cols-3' : 'grid-cols-2'
          }`}
        >
          {mobileTopSlots.map((p, idx) =>
            p ? renderPlayerCard(p, true) : <div key={`m-top-empty-${idx}`} />
          )}
        </div>

        {/* Desktop Left Column (Left-side players aligned to Top-Left / Bottom-Left) */}
        <aside className="hidden lg:flex lg:col-span-3 w-full h-full max-h-[640px] flex-col justify-between gap-3 self-center">
          <div className="flex flex-col gap-3">
            {isLudo4
              ? playerBySeat.get(0)
                ? renderPlayerCard(playerBySeat.get(0)!, false)
                : <div />
              : desktopLeftPlayers
                  .slice(0, isLudo6 ? 2 : Math.ceil(desktopLeftPlayers.length / 2))
                  .map((p) => renderPlayerCard(p, matchState.players.length > 4))}
          </div>

          <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-3.5 text-xs text-slate-400 space-y-1.5">
            <div className="flex items-center justify-between">
              <span>Game</span>
              <span className="font-semibold text-slate-200">
                {matchState.gameType === 'ludo' ? 'Ludo' : 'Snakes & Ladders'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Stage {stageObj.id}</span>
              <span className="font-semibold text-amber-400 truncate max-w-[140px]">
                {stageObj.name}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Turn</span>
              <span className="font-mono-num font-semibold text-slate-200">
                #{matchState.turnCount}
              </span>
            </div>
            <p className="pt-1 border-t border-slate-800/80 text-slate-300 leading-snug">
              {matchState.statusMessage}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {isLudo4
              ? playerBySeat.get(3)
                ? renderPlayerCard(playerBySeat.get(3)!, false)
                : null
              : desktopLeftPlayers
                  .slice(isLudo6 ? 2 : Math.ceil(desktopLeftPlayers.length / 2))
                  .map((p) => renderPlayerCard(p, matchState.players.length > 4))}
          </div>
        </aside>

        {/* Center Game Board */}
        <section className="w-full lg:col-span-6 flex items-center justify-center">
          {matchState.gameType === 'ludo' ? (
            <LudoBoard
              gameState={matchState}
              animatingToken={animatingLudoToken}
              tokenShape={settings.tokenShape}
              fastAnimations={settings.fastAnimations}
              onSelectToken={executeLudoMove}
            />
          ) : (
            <SnakesBoard
              gameState={matchState}
              animatingPlayer={animatingSnakePlayer}
              tokenShape={settings.tokenShape}
              fastAnimations={settings.fastAnimations}
            />
          )}
        </section>

        {/* Desktop Right Column (Right-side players aligned to Top-Right / Bottom-Right) */}
        <aside className="hidden lg:flex lg:col-span-3 w-full h-full max-h-[640px] flex-col justify-between gap-3 self-center">
          <div className="flex flex-col gap-3">
            {isLudo4
              ? playerBySeat.get(1)
                ? renderPlayerCard(playerBySeat.get(1)!, false)
                : <div />
              : desktopRightPlayers
                  .slice(0, isLudo6 ? 2 : Math.ceil(desktopRightPlayers.length / 2))
                  .map((p) => renderPlayerCard(p, matchState.players.length > 4))}
          </div>

          <div className="flex flex-col gap-3">
            {isLudo4
              ? playerBySeat.get(2)
                ? renderPlayerCard(playerBySeat.get(2)!, false)
                : null
              : desktopRightPlayers
                  .slice(isLudo6 ? 2 : Math.ceil(desktopRightPlayers.length / 2))
                  .map((p) => renderPlayerCard(p, matchState.players.length > 4))}
          </div>
        </aside>

        {/* Mobile/Tablet Bottom Players Row (matches bottom-left & bottom-right of board) */}
        {mobileBottomSlots.some(Boolean) && (
          <div
            className={`w-full grid gap-1.5 sm:gap-2 lg:hidden ${
              matchState.players.length > 4 ? 'grid-cols-3' : 'grid-cols-2'
            }`}
          >
            {mobileBottomSlots.map((p, idx) =>
              p ? renderPlayerCard(p, true) : <div key={`m-bot-empty-${idx}`} />
            )}
          </div>
        )}

        {/* Mobile Status Strip */}
        <section className="w-full lg:hidden rounded-xl bg-slate-900/90 border border-slate-800 px-3 py-2 flex items-center gap-2 shadow">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: currentPalette.primary }}
          />
          <p className="text-xs text-slate-200 truncate">{matchState.statusMessage}</p>
        </section>
      </main>

      {/* Modals */}
      {paused && !matchState.winner && (
        <PauseModal
          onResume={handlePauseToggle}
          onRestart={() => rebuildCurrentMatchWith({})}
          onChangeStage={() => {
            soundEngine.playClick();
            setPaused(false);
            setShowStagePicker(true);
          }}
          onOpenRules={() => {
            soundEngine.playClick();
            setShowRules(true);
          }}
          onOpenSettings={() => {
            soundEngine.playClick();
            setShowSettings(true);
          }}
          onQuitToHome={handleQuitToHome}
        />
      )}

      {showStagePicker && (
        <StageAndThemeModal
          gameType={matchState.gameType}
          currentStageId={matchState.stageId}
          currentTheme={matchState.boardTheme}
          currentDiceColor={settings.diceColor}
          currentTokenShape={settings.tokenShape}
          onSelectStage={(id) => rebuildCurrentMatchWith({ stageId: id })}
          onSelectTheme={handleChangeInGameTheme}
          onSelectDiceColor={(diceColor) => {
            soundEngine.playClick();
            handleUpdateSettings({ ...settings, diceColor });
          }}
          onSelectTokenShape={(tokenShape) => {
            soundEngine.playClick();
            handleUpdateSettings({ ...settings, tokenShape });
          }}
          onClose={() => setShowStagePicker(false)}
        />
      )}

      {showRules && (
        <RulesModal
          initialTab={matchState.gameType}
          onClose={() => setShowRules(false)}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onResetStats={handleResetStats}
          onClose={() => setShowSettings(false)}
          offlineState={offlineState}
          onDownloadOffline={handleDownloadOffline}
        />
      )}

      {matchState.winner && (
        <WinnerCelebration
          gameState={matchState}
          onPlayAgain={() => rebuildCurrentMatchWith({})}
          onNextStage={
            matchState.stageId < 10
              ? () => rebuildCurrentMatchWith({ stageId: matchState.stageId + 1 })
              : undefined
          }
          onReturnHome={handleQuitToHome}
        />
      )}

      <OfflineIndicator isReady={offlineState.status === 'ready'} />
    </div>
  );
}
