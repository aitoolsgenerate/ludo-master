export type GameType = 'ludo' | 'snakes';

export type PlayerColor =
  | 'red'
  | 'green'
  | 'yellow'
  | 'blue'
  | 'purple'
  | 'orange'
  | 'teal'
  | 'pink';

export type BoardThemeId =
  | 'royal_navy'
  | 'emerald_felt'
  | 'crimson_velvet'
  | 'classic_wood'
  | 'midnight_violet'
  | 'ocean_slate';

export type PlayerCount = 2 | 3 | 4 | 5 | 6;

export type PlayMode = 'vs_ai' | 'local';

export type AIDifficulty = 'easy' | 'medium' | 'hard';

export type TurnPhase = 'WAIT_ROLL' | 'ROLLING' | 'SELECT_TOKEN' | 'ANIMATING' | 'GAME_OVER';

export type ScreenView = 'HOME' | 'GAME';

export type TokenShapeId =
  | 'circle'
  | 'pawn'
  | 'star'
  | 'diamond'
  | 'hexagon'
  | 'crown'
  | 'heart';

export type TokenZone = 'yard' | 'track' | 'home' | 'goal';

export interface TokenState {
  id: number; // 0..3
  color: PlayerColor;
  zone: TokenZone;
  /**
   * When zone === 'yard': 0
   * When zone === 'track': 0..(trackLength - 1) around the outer loop relative to player's start cell
   * When zone === 'home': 0..4 (the 5 colored home column cells)
   * When zone === 'goal': 0 (center crown)
   */
  pos: number;
}

export interface PlayerConfig {
  seatIndex: number;
  color: PlayerColor;
  name: string;
  isAI: boolean;
  active: boolean;
  captures: number;
  sixesRolled: number;
}

export type DiceColorId =
  | 'classic_ivory'
  | 'royal_gold'
  | 'crimson_ruby'
  | 'emerald_jade'
  | 'sapphire_blue'
  | 'obsidian_black';

export interface GameSettings {
  soundEnabled: boolean;
  fastAnimations: boolean;
  threeSixesForfeit: boolean;
  killToEnterHome: boolean;
  diceColor: DiceColorId;
  tokenShape: TokenShapeId;
}

export interface MoveOption {
  tokenId: number;
  color: PlayerColor;
  fromZone: TokenZone;
  fromPos: number;
  toZone: TokenZone;
  toPos: number;
  steps: number;
  isExitYard: boolean;
  isReachingHome: boolean;
  capturedTokens: Array<{ color: PlayerColor; tokenId: number }>;
  landedOnSafe: boolean;
}

export interface MatchStats {
  gamesPlayed: number;
  gamesWonVsAI: number;
  totalCaptures: number;
  totalSixes: number;
}

export interface LudoStageConfig {
  id: number; // 1..10
  name: string;
  subtitle: string;
  recommendedTheme: BoardThemeId;
  starMode: 'standard' | 'extra' | 'none';
  startingTokensOut: 0 | 1 | 2;
  entryDice: number[]; // e.g. [6], [5, 6], [1, 6]
  pairShield: boolean; // 2 friendly tokens on same square cannot be captured
  captureBonusStep: boolean; // capturing grants +1 extra forward step
  threeSixesForfeitOverride?: boolean;
}

export interface SnakeOrLadder {
  from: number;
  to: number;
}

export interface SnakeStageConfig {
  id: number; // 1..10
  name: string;
  subtitle: string;
  recommendedTheme: BoardThemeId;
  tileTintA: string;
  tileTintB: string;
  ladderColor: string;
  snakeColor: string;
  bounceBackOnOvershoot: boolean;
  bonusRollOnSix: boolean;
  bonusRollOnLadder: boolean;
  ladders: SnakeOrLadder[];
  snakes: SnakeOrLadder[];
}

export interface GameState {
  gameType: 'ludo';
  stageId: number;
  boardTheme: BoardThemeId;
  mode: PlayMode;
  playerCount: PlayerCount;
  armCount: 4 | 6;
  aiDifficulty: AIDifficulty;
  players: PlayerConfig[];
  turnOrder: number[]; // seat indices
  currentTurnIndex: number;
  phase: TurnPhase;
  diceValue: number | null;
  consecutiveSixes: number;
  tokens: Record<PlayerColor, TokenState[]>;
  validMoves: MoveOption[];
  winner: PlayerColor | null;
  turnCount: number;
  statusMessage: string;
  lastCaptureAt: number | null;
  lastCaptureCoords: { x: number; y: number; color: PlayerColor } | null;
}

export interface SnakesPlayerState {
  seatIndex: number;
  color: PlayerColor;
  name: string;
  isAI: boolean;
  position: number; // 0 = off board, 1..100
  laddersClimbed: number;
  snakesBitten: number;
  sixesRolled: number;
}

export interface SnakesGameState {
  gameType: 'snakes';
  stageId: number;
  boardTheme: BoardThemeId;
  mode: PlayMode;
  playerCount: PlayerCount;
  aiDifficulty: AIDifficulty;
  players: SnakesPlayerState[];
  currentTurnIndex: number;
  phase: 'WAIT_ROLL' | 'ROLLING' | 'ANIMATING' | 'GAME_OVER';
  diceValue: number | null;
  consecutiveSixes: number;
  winner: PlayerColor | null;
  turnCount: number;
  statusMessage: string;
  lastEvent: 'ladder' | 'snake' | 'bounce' | null;
}
