import {
  AIDifficulty,
  BoardThemeId,
  GameSettings,
  PlayerColor,
  PlayerCount,
  PlayMode,
  SnakesGameState,
  SnakesPlayerState,
} from '../types/ludo';
import { COLOR_PALETTE, DEFAULT_SIX_COLORS } from './boardGeometry';
import { getSnakeStage } from './stages';

export function getSnakeTileCoord(tile: number): { col: number; row: number; x: number; y: number } {
  const clamped = Math.max(1, Math.min(100, tile));
  const zero = clamped - 1;
  const rowFromBottom = Math.floor(zero / 10);
  const row = 9 - rowFromBottom;
  const posInRow = zero % 10;
  const col = rowFromBottom % 2 === 0 ? posInRow : 9 - posInRow;
  return {
    col,
    row,
    x: col + 0.5,
    y: row + 0.5,
  };
}

export function createInitialSnakesState(params: {
  mode: PlayMode;
  playerCount: PlayerCount;
  aiDifficulty: AIDifficulty;
  stageId?: number;
  boardTheme?: BoardThemeId;
  seatColors?: PlayerColor[];
  customNames?: Partial<Record<number, string>>;
}): SnakesGameState {
  const {
    mode,
    playerCount,
    aiDifficulty,
    stageId = 1,
    boardTheme,
    seatColors = DEFAULT_SIX_COLORS,
    customNames = {},
  } = params;

  const stage = getSnakeStage(stageId);
  const resolvedTheme = boardTheme ?? stage.recommendedTheme;

  const players: SnakesPlayerState[] = Array.from({ length: playerCount }, (_, idx) => {
    const color = seatColors[idx] ?? DEFAULT_SIX_COLORS[idx];
    const isAI = mode === 'vs_ai' && idx !== 0;
    const defaultName = isAI
      ? `${COLOR_PALETTE[color].label} Bot`
      : customNames[idx]?.trim() ||
        (idx === 0 && mode === 'vs_ai' ? 'You' : COLOR_PALETTE[color].label);

    return {
      seatIndex: idx,
      color,
      name: defaultName,
      isAI,
      position: 1, // All players start at tile 1 ready to climb!
      laddersClimbed: 0,
      snakesBitten: 0,
      sixesRolled: 0,
    };
  });

  return {
    gameType: 'snakes',
    stageId: stage.id,
    boardTheme: resolvedTheme,
    mode,
    playerCount,
    aiDifficulty,
    players,
    currentTurnIndex: 0,
    phase: 'WAIT_ROLL',
    diceValue: null,
    consecutiveSixes: 0,
    winner: null,
    turnCount: 1,
    statusMessage: `${players[0].name}'s turn — Roll the dice!`,
    lastEvent: null,
  };
}

export interface SnakesMovePlan {
  stepTiles: number[]; // tile sequence for hopping
  landedTile: number;
  finalTile: number; // after ladder or snake
  event: 'ladder' | 'snake' | 'bounce' | null;
  bounced: boolean;
  overshotNoMove: boolean;
  rolledSix: boolean;
  forfeitedByThreeSixes: boolean;
}

export function planSnakesMove(
  state: SnakesGameState,
  rolledValue: number,
  settings: GameSettings
): SnakesMovePlan {
  const stage = getSnakeStage(state.stageId);
  const player = state.players[state.currentTurnIndex];
  const newConsecutiveSixes = rolledValue === 6 ? state.consecutiveSixes + 1 : 0;

  if (settings.threeSixesForfeit && newConsecutiveSixes >= 3) {
    return {
      stepTiles: [],
      landedTile: player.position,
      finalTile: player.position,
      event: null,
      bounced: false,
      overshotNoMove: false,
      rolledSix: true,
      forfeitedByThreeSixes: true,
    };
  }

  const start = player.position;
  const rawTarget = start + rolledValue;
  const stepTiles: number[] = [];
  let landedTile = start;
  let bounced = false;
  let overshotNoMove = false;

  if (rawTarget <= 100) {
    for (let t = start + 1; t <= rawTarget; t++) {
      stepTiles.push(t);
    }
    landedTile = rawTarget;
  } else if (stage.bounceBackOnOvershoot) {
    bounced = true;
    for (let t = start + 1; t <= 100; t++) {
      stepTiles.push(t);
    }
    const overshoot = rawTarget - 100;
    landedTile = 100 - overshoot;
    for (let t = 99; t >= landedTile; t--) {
      stepTiles.push(t);
    }
  } else {
    // Exact roll required to reach 100
    overshotNoMove = true;
    landedTile = start;
  }

  let finalTile = landedTile;
  let event: 'ladder' | 'snake' | 'bounce' | null = bounced ? 'bounce' : null;

  if (!overshotNoMove) {
    const ladder = stage.ladders.find((l) => l.from === landedTile);
    if (ladder) {
      finalTile = ladder.to;
      event = 'ladder';
    } else {
      const snake = stage.snakes.find((s) => s.from === landedTile);
      if (snake) {
        finalTile = snake.to;
        event = 'snake';
      }
    }
  }

  return {
    stepTiles,
    landedTile,
    finalTile,
    event,
    bounced,
    overshotNoMove,
    rolledSix: rolledValue === 6,
    forfeitedByThreeSixes: false,
  };
}

export function applySnakesMove(
  state: SnakesGameState,
  rolledValue: number,
  plan: SnakesMovePlan
): SnakesGameState {
  const stage = getSnakeStage(state.stageId);
  const current = state.players[state.currentTurnIndex];

  const updatedPlayers = state.players.map((p, idx) => {
    if (idx !== state.currentTurnIndex) return p;
    return {
      ...p,
      position: plan.finalTile,
      laddersClimbed: p.laddersClimbed + (plan.event === 'ladder' ? 1 : 0),
      snakesBitten: p.snakesBitten + (plan.event === 'snake' ? 1 : 0),
      sixesRolled: p.sixesRolled + (rolledValue === 6 ? 1 : 0),
    };
  });

  if (plan.forfeitedByThreeSixes) {
    const nextIdx = (state.currentTurnIndex + 1) % updatedPlayers.length;
    return {
      ...state,
      players: updatedPlayers,
      currentTurnIndex: nextIdx,
      phase: 'WAIT_ROLL',
      diceValue: null,
      consecutiveSixes: 0,
      turnCount: state.turnCount + 1,
      lastEvent: null,
      statusMessage: `${current.name} rolled three 6s! Turn forfeited to ${updatedPlayers[nextIdx].name}.`,
    };
  }

  if (plan.finalTile === 100) {
    return {
      ...state,
      players: updatedPlayers,
      phase: 'GAME_OVER',
      diceValue: rolledValue,
      winner: current.color,
      lastEvent: plan.event,
      statusMessage: `${current.name} reached Tile 100 and wins!`,
    };
  }

  const bonusTurn =
    (plan.rolledSix && stage.bonusRollOnSix) ||
    (plan.event === 'ladder' && stage.bonusRollOnLadder);

  if (bonusTurn) {
    let msg = `${current.name} rolled a 6 — Bonus roll!`;
    if (plan.event === 'ladder') {
      msg = `Ladder climb to ${plan.finalTile}! ${current.name} gets a bonus roll!`;
    }
    return {
      ...state,
      players: updatedPlayers,
      phase: 'WAIT_ROLL',
      diceValue: null,
      consecutiveSixes: plan.rolledSix ? state.consecutiveSixes + 1 : 0,
      lastEvent: plan.event,
      statusMessage: msg,
    };
  }

  const nextIdx = (state.currentTurnIndex + 1) % updatedPlayers.length;
  const nextPlayer = updatedPlayers[nextIdx];

  let eventPrefix = '';
  if (plan.event === 'ladder') {
    eventPrefix = `${current.name} climbed a ladder to ${plan.finalTile}! `;
  } else if (plan.event === 'snake') {
    eventPrefix = `${current.name} slid down a snake to ${plan.finalTile}! `;
  } else if (plan.overshotNoMove) {
    eventPrefix = `${current.name} needed ${100 - current.position} to finish. `;
  } else if (plan.bounced) {
    eventPrefix = `${current.name} bounced back to ${plan.finalTile}! `;
  }

  return {
    ...state,
    players: updatedPlayers,
    currentTurnIndex: nextIdx,
    phase: 'WAIT_ROLL',
    diceValue: null,
    consecutiveSixes: 0,
    turnCount: state.turnCount + 1,
    lastEvent: plan.event,
    statusMessage: `${eventPrefix}${nextPlayer.name}'s turn!`,
  };
}
