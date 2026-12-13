import {
  AIDifficulty,
  BoardThemeId,
  GameSettings,
  GameState,
  MoveOption,
  PlayerColor,
  PlayerConfig,
  PlayerCount,
  PlayMode,
  TokenState,
  TokenZone,
} from '../types/ludo';
import {
  COLOR_PALETTE,
  DEFAULT_SIX_COLORS,
  getArmCountForPlayers,
  getGlobalTrackIndex,
  getSafeIndicesSet,
  getSectorOrderForPlayerCount,
  getTokenBasePoint,
  getTrackLength,
} from './boardGeometry';
import { getLudoStage } from './stages';

export function stepTokenOneCell(
  zone: TokenZone,
  pos: number,
  canEnterHome: boolean,
  armCount: 4 | 6
): { zone: TokenZone; pos: number } | null {
  const trackLen = getTrackLength(armCount);

  if (zone === 'yard') {
    return { zone: 'track', pos: 0 };
  }

  if (zone === 'track') {
    if (pos === trackLen - 2 && canEnterHome) {
      return { zone: 'home', pos: 0 };
    }
    return { zone: 'track', pos: (pos + 1) % trackLen };
  }

  if (zone === 'home') {
    if (pos < 4) {
      return { zone: 'home', pos: pos + 1 };
    }
    if (pos === 4) {
      return { zone: 'goal', pos: 0 };
    }
  }

  return null;
}

export function getTokenStepPath(
  move: MoveOption,
  canEnterHomeAfterCapture: boolean,
  armCount: 4 | 6
): Array<{ zone: TokenZone; pos: number }> {
  if (move.isExitYard) {
    return [{ zone: 'track', pos: 0 }];
  }

  const path: Array<{ zone: TokenZone; pos: number }> = [];
  let curZone = move.fromZone;
  let curPos = move.fromPos;

  for (let i = 0; i < move.steps; i++) {
    const allowHome =
      move.toZone === 'home' || move.toZone === 'goal' || canEnterHomeAfterCapture;
    const next = stepTokenOneCell(curZone, curPos, allowHome, armCount);
    if (!next) break;
    path.push(next);
    curZone = next.zone;
    curPos = next.pos;
  }
  return path;
}

export function createInitialGameState(params: {
  mode: PlayMode;
  playerCount: PlayerCount;
  aiDifficulty: AIDifficulty;
  stageId?: number;
  boardTheme?: BoardThemeId;
  seatColors?: PlayerColor[];
  customNames?: Partial<Record<number, string>>;
}): GameState {
  const {
    mode,
    playerCount,
    aiDifficulty,
    stageId = 1,
    boardTheme,
    seatColors = DEFAULT_SIX_COLORS,
    customNames = {},
  } = params;

  const stage = getLudoStage(stageId);
  const resolvedTheme = boardTheme ?? stage.recommendedTheme;
  const armCount = getArmCountForPlayers(playerCount);
  const sectorOrder = getSectorOrderForPlayerCount(playerCount);

  const players: PlayerConfig[] = [];
  const tokens = {} as Record<PlayerColor, TokenState[]>;

  sectorOrder.forEach((sectorIdx, playerSlotIdx) => {
    const color = seatColors[playerSlotIdx] ?? DEFAULT_SIX_COLORS[playerSlotIdx];
    const isAI = mode === 'vs_ai' && playerSlotIdx !== 0;
    const defaultName = isAI
      ? `${COLOR_PALETTE[color].label} Bot`
      : customNames[playerSlotIdx]?.trim() ||
        (playerSlotIdx === 0 && mode === 'vs_ai' ? 'You' : COLOR_PALETTE[color].label);

    players.push({
      seatIndex: sectorIdx,
      color,
      name: defaultName,
      isAI,
      active: true,
      captures: 0,
      sixesRolled: 0,
    });

    tokens[color] = [0, 1, 2, 3].map((id) => ({
      id,
      color,
      zone: 'yard',
      pos: 0,
    }));
  });

  const firstPlayer = players[0];

  return {
    gameType: 'ludo',
    stageId: stage.id,
    boardTheme: resolvedTheme,
    mode,
    playerCount,
    armCount,
    aiDifficulty,
    players,
    turnOrder: players.map((_, idx) => idx),
    currentTurnIndex: 0,
    phase: 'WAIT_ROLL',
    diceValue: null,
    consecutiveSixes: 0,
    tokens,
    validMoves: [],
    winner: null,
    turnCount: 1,
    statusMessage: `${firstPlayer.name}'s turn — Roll the dice!`,
    lastCaptureAt: null,
    lastCaptureCoords: null,
  };
}

export function getCurrentPlayer(state: GameState): PlayerConfig {
  return state.players[state.currentTurnIndex];
}

export function isPlayerHomeUnlocked(player: PlayerConfig, settings: GameSettings): boolean {
  if (!settings.killToEnterHome) return true;
  return player.captures >= 1;
}

export function getValidMovesForPlayer(
  state: GameState,
  player: PlayerConfig,
  diceValue: number,
  settings: GameSettings
): MoveOption[] {
  const stage = getLudoStage(state.stageId);
  const safeSet = getSafeIndicesSet(state.armCount, stage.starMode);
  const playerTokens = state.tokens[player.color] ?? [];
  const homeUnlocked = isPlayerHomeUnlocked(player, settings);
  const moves: MoveOption[] = [];

  for (const token of playerTokens) {
    if (token.zone === 'goal') continue;

    // Exit yard ONLY on 6 (or stage entryDice)
    if (token.zone === 'yard') {
      if (!stage.entryDice.includes(diceValue)) continue;
      const destTrack = getGlobalTrackIndex(player.seatIndex, 'track', 0, state.armCount);
      const landedOnSafe = destTrack !== null && safeSet.has(destTrack);
      moves.push({
        tokenId: token.id,
        color: player.color,
        fromZone: 'yard',
        fromPos: 0,
        toZone: 'track',
        toPos: 0,
        steps: 1,
        isExitYard: true,
        isReachingHome: false,
        capturedTokens: [],
        landedOnSafe,
      });
      continue;
    }

    // Walk diceValue steps along track/home
    let curZone: TokenZone = token.zone;
    let curPos = token.pos;
    let valid = true;

    for (let s = 0; s < diceValue; s++) {
      const next = stepTokenOneCell(curZone, curPos, homeUnlocked, state.armCount);
      if (!next) {
        valid = false;
        break;
      }
      curZone = next.zone;
      curPos = next.pos;
    }

    if (!valid) continue;

    const destTrack = getGlobalTrackIndex(player.seatIndex, curZone, curPos, state.armCount);
    const landedOnSafe =
      curZone === 'home' ||
      curZone === 'goal' ||
      (destTrack !== null && safeSet.has(destTrack));

    const capturedTokens: Array<{ color: PlayerColor; tokenId: number }> = [];

    if (destTrack !== null && !safeSet.has(destTrack)) {
      for (const opp of state.players) {
        if (opp.color === player.color) continue;
        const oppOnSquare: TokenState[] = [];
        for (const oppToken of state.tokens[opp.color] ?? []) {
          const oppTrack = getGlobalTrackIndex(
            opp.seatIndex,
            oppToken.zone,
            oppToken.pos,
            state.armCount
          );
          if (oppTrack === destTrack) {
            oppOnSquare.push(oppToken);
          }
        }
        if (stage.pairShield && oppOnSquare.length >= 2) {
          continue;
        }
        for (const t of oppOnSquare) {
          capturedTokens.push({ color: opp.color, tokenId: t.id });
        }
      }
    }

    let finalZone: TokenZone = curZone;
    let finalPos = curPos;
    let totalSteps = diceValue;

    if (stage.captureBonusStep && capturedTokens.length > 0) {
      const bonusStep = stepTokenOneCell(curZone, curPos, true, state.armCount);
      if (bonusStep) {
        finalZone = bonusStep.zone;
        finalPos = bonusStep.pos;
        totalSteps += 1;
      }
    }

    moves.push({
      tokenId: token.id,
      color: player.color,
      fromZone: token.zone,
      fromPos: token.pos,
      toZone: finalZone,
      toPos: finalPos,
      steps: totalSteps,
      isExitYard: false,
      isReachingHome: finalZone === 'goal',
      capturedTokens,
      landedOnSafe,
    });
  }

  return moves;
}

export function advanceTurn(state: GameState, message?: string): GameState {
  const nextIndex = (state.currentTurnIndex + 1) % state.players.length;
  const nextPlayer = state.players[nextIndex];

  return {
    ...state,
    currentTurnIndex: nextIndex,
    phase: 'WAIT_ROLL',
    diceValue: null,
    consecutiveSixes: 0,
    validMoves: [],
    turnCount: state.turnCount + 1,
    statusMessage: message ?? `${nextPlayer.name}'s turn — Roll the dice!`,
  };
}

export function resolveDiceRoll(
  state: GameState,
  rolledValue: number,
  settings: GameSettings
): { nextState: GameState; forfeitedByThreeSixes: boolean; noMoves: boolean } {
  const stage = getLudoStage(state.stageId);
  const current = getCurrentPlayer(state);
  const newConsecutiveSixes = rolledValue === 6 ? state.consecutiveSixes + 1 : 0;

  const updatedPlayers = state.players.map((p, idx) =>
    idx === state.currentTurnIndex
      ? { ...p, sixesRolled: p.sixesRolled + (rolledValue === 6 ? 1 : 0) }
      : p
  );

  const enforceThreeSixes =
    stage.threeSixesForfeitOverride !== undefined
      ? stage.threeSixesForfeitOverride
      : settings.threeSixesForfeit;

  if (enforceThreeSixes && newConsecutiveSixes >= 3) {
    const intermediate: GameState = {
      ...state,
      players: updatedPlayers,
      diceValue: rolledValue,
      consecutiveSixes: newConsecutiveSixes,
      validMoves: [],
    };
    const nextIndex = (state.currentTurnIndex + 1) % state.players.length;
    const nextPlayer = updatedPlayers[nextIndex];
    return {
      nextState: advanceTurn(
        intermediate,
        `${current.name} rolled three 6s! Turn forfeited to ${nextPlayer.name}.`
      ),
      forfeitedByThreeSixes: true,
      noMoves: false,
    };
  }

  const validMoves = getValidMovesForPlayer(state, current, rolledValue, settings);

  if (validMoves.length === 0) {
    return {
      nextState: {
        ...state,
        players: updatedPlayers,
        diceValue: rolledValue,
        consecutiveSixes: newConsecutiveSixes,
        validMoves: [],
        phase: 'ROLLING',
        statusMessage: `${current.name} rolled ${rolledValue} — No valid moves.`,
      },
      forfeitedByThreeSixes: false,
      noMoves: true,
    };
  }

  return {
    nextState: {
      ...state,
      players: updatedPlayers,
      diceValue: rolledValue,
      consecutiveSixes: newConsecutiveSixes,
      validMoves,
      phase: 'SELECT_TOKEN',
      statusMessage: `${current.name} rolled ${rolledValue}! Choose a highlighted token.`,
    },
    forfeitedByThreeSixes: false,
    noMoves: false,
  };
}

export function applyTokenMove(state: GameState, move: MoveOption): GameState {
  const current = getCurrentPlayer(state);
  const hadZeroCaptures = current.captures === 0;

  const nextTokens = { ...state.tokens };
  for (const p of state.players) {
    nextTokens[p.color] = (state.tokens[p.color] ?? []).map((t) => ({ ...t }));
  }

  const movingToken = nextTokens[move.color]?.find((t) => t.id === move.tokenId);
  if (movingToken) {
    movingToken.zone = move.toZone;
    movingToken.pos = move.toPos;
  }

  let captureCoords: { x: number; y: number; color: PlayerColor } | null = null;
  if (move.capturedTokens.length > 0) {
    const destPoint = getTokenBasePoint(
      current.seatIndex,
      move.tokenId,
      move.toZone,
      move.toPos,
      state.armCount
    );
    captureCoords = { x: destPoint.x, y: destPoint.y, color: move.color };
    for (const cap of move.capturedTokens) {
      const target = nextTokens[cap.color]?.find((t) => t.id === cap.tokenId);
      if (target) {
        target.zone = 'yard';
        target.pos = 0;
      }
    }
  }

  const updatedPlayers = state.players.map((p, idx) =>
    idx === state.currentTurnIndex
      ? { ...p, captures: p.captures + move.capturedTokens.length }
      : p
  );

  const hasWon = (nextTokens[move.color] ?? []).every((t) => t.zone === 'goal');
  if (hasWon) {
    return {
      ...state,
      players: updatedPlayers,
      tokens: nextTokens,
      validMoves: [],
      phase: 'GAME_OVER',
      winner: move.color,
      statusMessage: `${current.name} wins the match!`,
      lastCaptureAt: captureCoords ? Date.now() : state.lastCaptureAt,
      lastCaptureCoords: captureCoords ?? state.lastCaptureCoords,
    };
  }

  const rolledSix = state.diceValue === 6;
  const getsBonusTurn = rolledSix || move.capturedTokens.length > 0 || move.isReachingHome;

  if (getsBonusTurn) {
    let reason = 'Rolled a 6 — Bonus turn!';
    if (move.capturedTokens.length > 0) {
      reason = hadZeroCaptures
        ? `Captured! ${current.name} unlocked Home & gets a bonus turn!`
        : `Captured! ${current.name} gets a bonus turn!`;
    } else if (move.isReachingHome) {
      reason = `Token reached Home! ${current.name} gets a bonus turn!`;
    }
    return {
      ...state,
      players: updatedPlayers,
      tokens: nextTokens,
      phase: 'WAIT_ROLL',
      diceValue: null,
      validMoves: [],
      statusMessage: reason,
      lastCaptureAt: captureCoords ? Date.now() : state.lastCaptureAt,
      lastCaptureCoords: captureCoords ?? state.lastCaptureCoords,
    };
  }

  return advanceTurn({
    ...state,
    players: updatedPlayers,
    tokens: nextTokens,
    lastCaptureAt: captureCoords ? Date.now() : state.lastCaptureAt,
    lastCaptureCoords: captureCoords ?? state.lastCaptureCoords,
  });
}
