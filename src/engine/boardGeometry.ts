import { BoardThemeId, PlayerColor, TokenZone } from '../types/ludo';

export interface GridCoord {
  col: number;
  row: number;
}

export interface Point {
  x: number; // 0..15 normalized coordinate space
  y: number; // 0..15 normalized coordinate space
}

export const ALL_COLORS: PlayerColor[] = [
  'red',
  'green',
  'yellow',
  'blue',
  'purple',
  'orange',
  'teal',
  'pink',
];

export const DEFAULT_SIX_COLORS: PlayerColor[] = [
  'red',
  'green',
  'yellow',
  'blue',
  'purple',
  'orange',
];

export const COLOR_PALETTE: Record<
  PlayerColor,
  {
    label: string;
    primary: string;
    dark: string;
    light: string;
    tint: string;
    ring: string;
    text: string;
  }
> = {
  red: {
    label: 'Red',
    primary: '#E11D48',
    dark: '#9F1239',
    light: '#FDA4AF',
    tint: '#FFE4E6',
    ring: '#FB7185',
    text: '#FFFFFF',
  },
  green: {
    label: 'Green',
    primary: '#16A34A',
    dark: '#166534',
    light: '#86EFAC',
    tint: '#DCFCE7',
    ring: '#4ADE80',
    text: '#FFFFFF',
  },
  yellow: {
    label: 'Yellow',
    primary: '#EAB308',
    dark: '#A16207',
    light: '#FDE047',
    tint: '#FEF9C3',
    ring: '#FACC15',
    text: '#1E293B',
  },
  blue: {
    label: 'Blue',
    primary: '#2563EB',
    dark: '#1E40AF',
    light: '#93C5FD',
    tint: '#DBEAFE',
    ring: '#60A5FA',
    text: '#FFFFFF',
  },
  purple: {
    label: 'Purple',
    primary: '#9333EA',
    dark: '#6B21A8',
    light: '#D8B4FE',
    tint: '#F3E8FF',
    ring: '#C084FC',
    text: '#FFFFFF',
  },
  orange: {
    label: 'Orange',
    primary: '#EA580C',
    dark: '#9A3412',
    light: '#FDBA74',
    tint: '#FFEDD5',
    ring: '#FB923C',
    text: '#FFFFFF',
  },
  teal: {
    label: 'Teal',
    primary: '#0D9488',
    dark: '#115E59',
    light: '#5EEAD4',
    tint: '#CCFBF1',
    ring: '#2DD4BF',
    text: '#FFFFFF',
  },
  pink: {
    label: 'Pink',
    primary: '#DB2777',
    dark: '#9D174D',
    light: '#F9A8D4',
    tint: '#FCE7F3',
    ring: '#F472B6',
    text: '#FFFFFF',
  },
};

export interface BoardTheme {
  id: BoardThemeId;
  name: string;
  swatch: string;
  arenaBg: string;
  frameGradient: string;
  boardSurface: string;
  cellStroke: string;
  safeCellBg: string;
}

export const BOARD_THEMES: BoardTheme[] = [
  {
    id: 'royal_navy',
    name: 'Royal Navy',
    swatch: '#1E3A8A',
    arenaBg: '#0B132B',
    frameGradient: 'linear-gradient(135deg, #F59E0B, #B45309, #78350F)',
    boardSurface: '#F8FAFC',
    cellStroke: '#CBD5E1',
    safeCellBg: '#E2E8F0',
  },
  {
    id: 'emerald_felt',
    name: 'Emerald Felt',
    swatch: '#065F46',
    arenaBg: '#052E24',
    frameGradient: 'linear-gradient(135deg, #D97706, #92400E, #451A03)',
    boardSurface: '#F0FDF4',
    cellStroke: '#BBF7D0',
    safeCellBg: '#DCFCE7',
  },
  {
    id: 'crimson_velvet',
    name: 'Crimson Velvet',
    swatch: '#881337',
    arenaBg: '#270A16',
    frameGradient: 'linear-gradient(135deg, #FBBF24, #B45309, #78350F)',
    boardSurface: '#FFF1F2',
    cellStroke: '#FECDD3',
    safeCellBg: '#FFE4E6',
  },
  {
    id: 'classic_wood',
    name: 'Classic Ivory',
    swatch: '#92400E',
    arenaBg: '#1F1610',
    frameGradient: 'linear-gradient(135deg, #B45309, #78350F, #451A03)',
    boardSurface: '#FFFBEB',
    cellStroke: '#E5D5B5',
    safeCellBg: '#FEF3C7',
  },
  {
    id: 'midnight_violet',
    name: 'Midnight Violet',
    swatch: '#581C87',
    arenaBg: '#170B2B',
    frameGradient: 'linear-gradient(135deg, #C084FC, #7E22CE, #4C1D95)',
    boardSurface: '#FAF5FF',
    cellStroke: '#E9D5FF',
    safeCellBg: '#F3E8FF',
  },
  {
    id: 'ocean_slate',
    name: 'Ocean Slate',
    swatch: '#0F766E',
    arenaBg: '#081C24',
    frameGradient: 'linear-gradient(135deg, #2DD4BF, #0F766E, #134E4A)',
    boardSurface: '#F0FDFA',
    cellStroke: '#99F6E4',
    safeCellBg: '#CCFBF1',
  },
];

export function getBoardTheme(id: BoardThemeId): BoardTheme {
  return BOARD_THEMES.find((t) => t.id === id) ?? BOARD_THEMES[0];
}

// ============================================================
// 4-ARM CLASSIC 15x15 LUDO BOARD (52 OUTER CELLS)
// ============================================================

export const MAIN_TRACK_4: GridCoord[] = [
  { col: 1, row: 6 }, // 0: Sector 0 Start
  { col: 2, row: 6 },
  { col: 3, row: 6 },
  { col: 4, row: 6 },
  { col: 5, row: 6 },
  { col: 6, row: 5 },
  { col: 6, row: 4 },
  { col: 6, row: 3 },
  { col: 6, row: 2 }, // 8: Star
  { col: 6, row: 1 },
  { col: 6, row: 0 },
  { col: 7, row: 0 },
  { col: 8, row: 0 },
  { col: 8, row: 1 }, // 13: Sector 1 Start
  { col: 8, row: 2 },
  { col: 8, row: 3 },
  { col: 8, row: 4 },
  { col: 8, row: 5 },
  { col: 9, row: 6 },
  { col: 10, row: 6 },
  { col: 11, row: 6 },
  { col: 12, row: 6 }, // 21: Star
  { col: 13, row: 6 },
  { col: 14, row: 6 },
  { col: 14, row: 7 },
  { col: 14, row: 8 },
  { col: 13, row: 8 }, // 26: Sector 2 Start
  { col: 12, row: 8 },
  { col: 11, row: 8 },
  { col: 10, row: 8 },
  { col: 9, row: 8 },
  { col: 8, row: 9 },
  { col: 8, row: 10 },
  { col: 8, row: 11 },
  { col: 8, row: 12 }, // 34: Star
  { col: 8, row: 13 },
  { col: 8, row: 14 },
  { col: 7, row: 14 },
  { col: 6, row: 14 },
  { col: 6, row: 13 }, // 39: Sector 3 Start
  { col: 6, row: 12 },
  { col: 6, row: 11 },
  { col: 6, row: 10 },
  { col: 6, row: 9 },
  { col: 5, row: 8 },
  { col: 4, row: 8 },
  { col: 3, row: 8 },
  { col: 2, row: 8 }, // 47: Star
  { col: 1, row: 8 },
  { col: 0, row: 8 },
  { col: 0, row: 7 },
  { col: 0, row: 6 },
];

export const HOME_COLUMNS_4: GridCoord[][] = [
  // Sector 0 (Top-Left)
  [
    { col: 1, row: 7 },
    { col: 2, row: 7 },
    { col: 3, row: 7 },
    { col: 4, row: 7 },
    { col: 5, row: 7 },
  ],
  // Sector 1 (Top-Right)
  [
    { col: 7, row: 1 },
    { col: 7, row: 2 },
    { col: 7, row: 3 },
    { col: 7, row: 4 },
    { col: 7, row: 5 },
  ],
  // Sector 2 (Bottom-Right)
  [
    { col: 13, row: 7 },
    { col: 12, row: 7 },
    { col: 11, row: 7 },
    { col: 10, row: 7 },
    { col: 9, row: 7 },
  ],
  // Sector 3 (Bottom-Left)
  [
    { col: 7, row: 13 },
    { col: 7, row: 12 },
    { col: 7, row: 11 },
    { col: 7, row: 10 },
    { col: 7, row: 9 },
  ],
];

export const YARD_SLOTS_4: Point[][] = [
  [
    { x: 2.05, y: 2.05 },
    { x: 3.95, y: 2.05 },
    { x: 2.05, y: 3.95 },
    { x: 3.95, y: 3.95 },
  ],
  [
    { x: 11.05, y: 2.05 },
    { x: 12.95, y: 2.05 },
    { x: 11.05, y: 3.95 },
    { x: 12.95, y: 3.95 },
  ],
  [
    { x: 11.05, y: 11.05 },
    { x: 12.95, y: 11.05 },
    { x: 11.05, y: 12.95 },
    { x: 12.95, y: 12.95 },
  ],
  [
    { x: 2.05, y: 11.05 },
    { x: 3.95, y: 11.05 },
    { x: 2.05, y: 12.95 },
    { x: 3.95, y: 12.95 },
  ],
];

export const GOAL_SLOTS_4: Point[] = [
  { x: 6.55, y: 7.5 },
  { x: 7.5, y: 6.55 },
  { x: 8.45, y: 7.5 },
  { x: 7.5, y: 8.45 },
];

// ============================================================
// 6-ARM HEXAGONAL LUDO BOARD (78 OUTER CELLS) - NORMED 0..15
// ============================================================

/**
 * Helper converting (radialDist, perpOffset) on arm `sector` (0..5)
 * into normalized 0..15 board coordinates around center (7.5, 7.5).
 * Sector 0 points at -90deg (Top), proceeding clockwise 60deg per sector.
 */
function hexArmPoint(sector: number, radialDist: number, perpOffset: number): Point {
  const angle = ((sector * 60 - 90) * Math.PI) / 180;
  // Outward unit vector
  const ox = Math.cos(angle);
  const oy = Math.sin(angle);
  // Right-hand perpendicular unit vector (clockwise)
  const px = -oy;
  const py = ox;
  return {
    x: 7.5 + ox * radialDist + px * perpOffset,
    y: 7.5 + oy * radialDist + py * perpOffset,
  };
}

// In 0..15 space: cell size S = 0.64, arm width = 3*S = 1.92, apothem A = (sqrt(3)/2)*1.92 = 1.6628
export const HEX_CELL_SIZE = 0.64;
export const HEX_APOTHEM = (Math.sqrt(3) / 2) * (HEX_CELL_SIZE * 3); // ~1.6628

export interface HexCellSpec {
  center: Point;
  angleDeg: number; // orientation of arm in degrees
  sector: number;
  localIndex: number;
}

export const MAIN_TRACK_6: HexCellSpec[] = (() => {
  const list: HexCellSpec[] = [];
  for (let sector = 0; sector < 6; sector++) {
    const angleDeg = sector * 60;
    // 0..5: Left col moving outward (rIndex 0..5)
    for (let r = 0; r < 6; r++) {
      const dist = HEX_APOTHEM + (r + 0.5) * HEX_CELL_SIZE;
      list.push({
        center: hexArmPoint(sector, dist, -HEX_CELL_SIZE),
        angleDeg,
        sector,
        localIndex: r,
      });
    }
    // 6: Tip middle cell (rIndex = 5)
    list.push({
      center: hexArmPoint(sector, HEX_APOTHEM + 5.5 * HEX_CELL_SIZE, 0),
      angleDeg,
      sector,
      localIndex: 6,
    });
    // 7..12: Right col moving inward (rIndex 5..0)
    for (let r = 5; r >= 0; r--) {
      const dist = HEX_APOTHEM + (r + 0.5) * HEX_CELL_SIZE;
      list.push({
        center: hexArmPoint(sector, dist, HEX_CELL_SIZE),
        angleDeg,
        sector,
        localIndex: 7 + (5 - r),
      });
    }
  }
  return list;
})();

export const HOME_COLUMNS_6: Point[][] = Array.from({ length: 6 }, (_, sector) => {
  const col: Point[] = [];
  for (let r = 4; r >= 0; r--) {
    const dist = HEX_APOTHEM + (r + 0.5) * HEX_CELL_SIZE;
    col.push(hexArmPoint(sector, dist, 0));
  }
  return col;
});

/**
 * 6 Home Yards placed cleanly in the 60deg wedge clockwise of each arm.
 */
export const YARD_SLOTS_6: Point[][] = Array.from({ length: 6 }, (_, sector) => {
  const wedgeAngle = ((sector * 60 - 60) * Math.PI) / 180;
  const ox = Math.cos(wedgeAngle);
  const oy = Math.sin(wedgeAngle);
  const px = -oy;
  const py = ox;
  const pt = (r: number, perp: number): Point => ({
    x: 7.5 + ox * r + px * perp,
    y: 7.5 + oy * r + py * perp,
  });
  return [pt(4.15, -0.58), pt(4.15, 0.58), pt(5.45, -0.78), pt(5.45, 0.78)];
});

export const YARD_CENTERS_6: Point[] = Array.from({ length: 6 }, (_, sector) => {
  const wedgeAngle = ((sector * 60 - 60) * Math.PI) / 180;
  return {
    x: 7.5 + Math.cos(wedgeAngle) * 4.82,
    y: 7.5 + Math.sin(wedgeAngle) * 4.82,
  };
});

export const GOAL_SLOTS_6: Point[] = Array.from({ length: 6 }, (_, sector) => {
  return hexArmPoint(sector, HEX_APOTHEM * 0.58, 0);
});

// ============================================================
// UNIFIED GEOMETRY HELPERS (4-ARM OR 6-ARM)
// ============================================================

export function getArmCountForPlayers(playerCount: number): 4 | 6 {
  return playerCount <= 4 ? 4 : 6;
}

/**
 * Maps active playerCount (2..6) to sector indices on the 4-arm or 6-arm board.
 */
export function getSectorOrderForPlayerCount(playerCount: number): number[] {
  if (playerCount === 2) return [0, 2]; // Opposite corners
  if (playerCount === 3) return [0, 1, 2];
  if (playerCount === 4) return [0, 1, 2, 3];
  if (playerCount === 5) return [0, 1, 2, 3, 4];
  return [0, 1, 2, 3, 4, 5];
}

export function getTrackLength(armCount: 4 | 6): number {
  return armCount === 4 ? 52 : 78;
}

export function getStartTrackIndex(sector: number, armCount: 4 | 6): number {
  if (armCount === 4) {
    return sector * 13;
  }
  // On 6-arm board, local index 8 on each 13-cell arm is the colored start square
  return sector * 13 + 8;
}

export function getGlobalTrackIndex(
  sector: number,
  zone: TokenZone,
  pos: number,
  armCount: 4 | 6
): number | null {
  if (zone !== 'track') return null;
  const trackLen = getTrackLength(armCount);
  const startIdx = getStartTrackIndex(sector, armCount);
  return (startIdx + pos) % trackLen;
}

export function getStartIndicesSet(armCount: 4 | 6): Set<number> {
  const set = new Set<number>();
  for (let s = 0; s < armCount; s++) {
    set.add(getStartTrackIndex(s, armCount));
  }
  return set;
}

export function getStarIndicesSet(
  armCount: 4 | 6,
  starMode: 'standard' | 'extra' | 'none'
): Set<number> {
  const set = new Set<number>();
  if (starMode === 'none') return set;

  for (let s = 0; s < armCount; s++) {
    const starIdx = armCount === 4 ? s * 13 + 8 : s * 13 + 3;
    set.add(starIdx);
    if (starMode === 'extra') {
      const extraIdx = (getStartTrackIndex(s, armCount) + 4) % getTrackLength(armCount);
      set.add(extraIdx);
    }
  }
  return set;
}

export function getSafeIndicesSet(
  armCount: 4 | 6,
  starMode: 'standard' | 'extra' | 'none'
): Set<number> {
  const starts = getStartIndicesSet(armCount);
  const stars = getStarIndicesSet(armCount, starMode);
  return new Set([...starts, ...stars]);
}

export function getTokenBasePoint(
  sector: number,
  tokenId: number,
  zone: TokenZone,
  pos: number,
  armCount: 4 | 6
): Point {
  const trackLen = getTrackLength(armCount);

  if (zone === 'yard') {
    return armCount === 4 ? YARD_SLOTS_4[sector][tokenId] : YARD_SLOTS_6[sector][tokenId];
  }

  if (zone === 'track') {
    const idx = (getStartTrackIndex(sector, armCount) + pos) % trackLen;
    if (armCount === 4) {
      const c = MAIN_TRACK_4[idx];
      return { x: c.col + 0.5, y: c.row + 0.5 };
    }
    return MAIN_TRACK_6[idx].center;
  }

  if (zone === 'home') {
    const homeStep = Math.max(0, Math.min(4, pos));
    if (armCount === 4) {
      const c = HOME_COLUMNS_4[sector][homeStep];
      return { x: c.col + 0.5, y: c.row + 0.5 };
    }
    return HOME_COLUMNS_6[sector][homeStep];
  }

  return armCount === 4 ? GOAL_SLOTS_4[sector] : GOAL_SLOTS_6[sector];
}

export function getTokenCellKey(
  sector: number,
  tokenId: number,
  zone: TokenZone,
  pos: number,
  armCount: 4 | 6
): string {
  const trackLen = getTrackLength(armCount);
  if (zone === 'yard') return `yard-${sector}-${tokenId}`;
  if (zone === 'track') {
    const idx = (getStartTrackIndex(sector, armCount) + pos) % trackLen;
    return `track-${idx}`;
  }
  if (zone === 'home') {
    return `homecol-${sector}-${pos}`;
  }
  return `goal-${sector}`;
}

export function getClusterOffset(
  indexInCell: number,
  totalInCell: number,
  armCount: 4 | 6
): { dx: number; dy: number; scale: number } {
  const baseScale = armCount === 4 ? 1 : 0.72;
  if (totalInCell <= 1) {
    return { dx: 0, dy: 0, scale: baseScale };
  }
  if (totalInCell === 2) {
    const offsets = [
      { dx: -0.15 * baseScale, dy: -0.05 * baseScale },
      { dx: 0.15 * baseScale, dy: 0.05 * baseScale },
    ];
    return { ...offsets[indexInCell], scale: 0.78 * baseScale };
  }
  if (totalInCell === 3) {
    const offsets = [
      { dx: 0, dy: -0.16 * baseScale },
      { dx: -0.16 * baseScale, dy: 0.13 * baseScale },
      { dx: 0.16 * baseScale, dy: 0.13 * baseScale },
    ];
    return { ...offsets[indexInCell], scale: 0.7 * baseScale };
  }
  const angle = (indexInCell / totalInCell) * Math.PI * 2 - Math.PI / 4;
  const radius = 0.2 * baseScale;
  return {
    dx: Math.cos(angle) * radius,
    dy: Math.sin(angle) * radius,
    scale: (totalInCell >= 5 ? 0.58 : 0.65) * baseScale,
  };
}
