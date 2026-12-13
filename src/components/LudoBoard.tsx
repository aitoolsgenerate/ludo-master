import React, { useMemo } from 'react';
import {
  COLOR_PALETTE,
  getBoardTheme,
  getClusterOffset,
  getStarIndicesSet,
  getStartTrackIndex,
  getTokenBasePoint,
  getTokenCellKey,
  HEX_CELL_SIZE,
  HOME_COLUMNS_4,
  HOME_COLUMNS_6,
  MAIN_TRACK_4,
  MAIN_TRACK_6,
  YARD_SLOTS_4,
  YARD_SLOTS_6,
} from '../engine/boardGeometry';
import { getCurrentPlayer } from '../engine/ludoRules';
import { getLudoStage } from '../engine/stages';
import {
  GameState,
  MoveOption,
  PlayerColor,
  PlayerConfig,
  TokenShapeId,
  TokenState,
  TokenZone,
} from '../types/ludo';
import { TokenShapeSvg } from './TokenShape';

interface LudoBoardProps {
  gameState: GameState;
  animatingToken: {
    color: PlayerColor;
    tokenId: number;
    zone: TokenZone;
    pos: number;
  } | null;
  tokenShape: TokenShapeId;
  fastAnimations: boolean;
  onSelectToken: (move: MoveOption) => void;
}

function StarIcon({ cx, cy, size = 32, fill = '#64748B' }: { cx: number; cy: number; size?: number; fill?: string }) {
  const points: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? size : size * 0.42;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    points.push(`${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`);
  }
  return <polygon points={points.join(' ')} fill={fill} opacity={0.92} />;
}

function ArrowIcon({
  cx,
  cy,
  rotation,
  fill,
}: {
  cx: number;
  cy: number;
  rotation: number;
  fill: string;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) rotate(${rotation})`}>
      <path
        d="M -16 -6 L 4 -6 L 4 -13 L 20 0 L 4 13 L 4 6 L -16 6 Z"
        fill={fill}
        opacity={0.92}
      />
    </g>
  );
}

export const LudoBoard: React.FC<LudoBoardProps> = ({
  gameState,
  animatingToken,
  tokenShape,
  fastAnimations,
  onSelectToken,
}) => {
  const stage = getLudoStage(gameState.stageId);
  const theme = getBoardTheme(gameState.boardTheme);
  const armCount = gameState.armCount;
  const currentPlayer = getCurrentPlayer(gameState);

  const starSet = useMemo(
    () => getStarIndicesSet(armCount, stage.starMode),
    [armCount, stage.starMode]
  );

  const sectorPlayerMap = useMemo(() => {
    const map = new Map<number, PlayerConfig>();
    for (const p of gameState.players) {
      map.set(p.seatIndex, p);
    }
    return map;
  }, [gameState.players]);

  const sectorColor = (sector: number): PlayerColor => {
    const p = sectorPlayerMap.get(sector);
    if (p) return p.color;
    const used = new Set(gameState.players.map((pl) => pl.color));
    const fallbacks: PlayerColor[] = ['red', 'green', 'yellow', 'blue', 'purple', 'orange'];
    for (const c of fallbacks) {
      if (!used.has(c)) return c;
    }
    return fallbacks[sector % fallbacks.length];
  };

  const validMoveMap = useMemo(() => {
    const map = new Map<string, MoveOption>();
    if (gameState.phase === 'SELECT_TOKEN') {
      for (const m of gameState.validMoves) {
        map.set(`${m.color}-${m.tokenId}`, m);
      }
    }
    return map;
  }, [gameState.phase, gameState.validMoves]);

  const positionedTokens = useMemo(() => {
    const activeTokens: Array<
      TokenState & { seatIndex: number; effZone: TokenZone; effPos: number }
    > = [];
    for (const p of gameState.players) {
      for (const token of gameState.tokens[p.color] ?? []) {
        const isAnimatingThis =
          animatingToken &&
          animatingToken.color === p.color &&
          animatingToken.tokenId === token.id;
        activeTokens.push({
          ...token,
          seatIndex: p.seatIndex,
          effZone: isAnimatingThis ? animatingToken.zone : token.zone,
          effPos: isAnimatingThis ? animatingToken.pos : token.pos,
        });
      }
    }

    const groups = new Map<
      string,
      Array<TokenState & { seatIndex: number; effZone: TokenZone; effPos: number }>
    >();
    for (const t of activeTokens) {
      const key = getTokenCellKey(t.seatIndex, t.id, t.effZone, t.effPos, armCount);
      const list = groups.get(key) ?? [];
      list.push(t);
      groups.set(key, list);
    }

    return activeTokens.map((t) => {
      const key = getTokenCellKey(t.seatIndex, t.id, t.effZone, t.effPos, armCount);
      const group = groups.get(key) ?? [t];
      const idxInGroup = group.findIndex(
        (item) => item.color === t.color && item.id === t.id
      );
      const base = getTokenBasePoint(t.seatIndex, t.id, t.effZone, t.effPos, armCount);
      const offset = getClusterOffset(idxInGroup, group.length, armCount);
      const moveOption = validMoveMap.get(`${t.color}-${t.id}`) ?? null;

      return {
        ...t,
        x: base.x + offset.dx,
        y: base.y + offset.dy,
        scale: offset.scale,
        moveOption,
        isAnimating:
          animatingToken?.color === t.color && animatingToken?.tokenId === t.id,
      };
    });
  }, [gameState.players, gameState.tokens, animatingToken, validMoveMap, armCount]);

  const isHumanSelecting = !currentPlayer.isAI && gameState.phase === 'SELECT_TOKEN';

  const render4ArmBoard = () => {
    const yardCoords = [
      { sector: 0, x: 0, y: 0 },
      { sector: 1, x: 900, y: 0 },
      { sector: 2, x: 900, y: 900 },
      { sector: 3, x: 0, y: 900 },
    ];

    const startIdxMap = new Map<number, number>();
    for (let s = 0; s < 4; s++) {
      startIdxMap.set(getStartTrackIndex(s, 4), s);
    }

    return (
      <svg viewBox="0 0 1500 1500" className="w-full h-full block" aria-label="4-Arm Ludo Board">
        <rect x="0" y="0" width="1500" height="1500" fill={theme.boardSurface} />

        {MAIN_TRACK_4.map((cell, idx) => {
          let fill = theme.boardSurface;
          const startSector = startIdxMap.get(idx);
          const isStar = starSet.has(idx);

          if (startSector !== undefined) {
            fill = COLOR_PALETTE[sectorColor(startSector)].primary;
          } else if (isStar) {
            fill = theme.safeCellBg;
          }

          return (
            <g key={`track4-${idx}`}>
              <rect
                x={cell.col * 100}
                y={cell.row * 100}
                width={100}
                height={100}
                fill={fill}
                stroke={theme.cellStroke}
                strokeWidth={2.5}
              />
              {isStar && (
                <StarIcon
                  cx={cell.col * 100 + 50}
                  cy={cell.row * 100 + 50}
                  size={32}
                  fill="#64748B"
                />
              )}
              {startSector !== undefined && (
                <ArrowIcon
                  cx={cell.col * 100 + 50}
                  cy={cell.row * 100 + 50}
                  rotation={startSector * 90}
                  fill={COLOR_PALETTE[sectorColor(startSector)].text}
                />
              )}
            </g>
          );
        })}

        <ArrowIcon cx={50} cy={750} rotation={0} fill={COLOR_PALETTE[sectorColor(0)].primary} />
        <ArrowIcon cx={750} cy={50} rotation={90} fill={COLOR_PALETTE[sectorColor(1)].primary} />
        <ArrowIcon cx={1450} cy={750} rotation={180} fill={COLOR_PALETTE[sectorColor(2)].primary} />
        <ArrowIcon cx={750} cy={1450} rotation={-90} fill={COLOR_PALETTE[sectorColor(3)].primary} />

        {[0, 1, 2, 3].map((sector) => {
          const pal = COLOR_PALETTE[sectorColor(sector)];
          return HOME_COLUMNS_4[sector].map((cell, stepIdx) => (
            <rect
              key={`hc4-${sector}-${stepIdx}`}
              x={cell.col * 100}
              y={cell.row * 100}
              width={100}
              height={100}
              fill={pal.primary}
              stroke={theme.cellStroke}
              strokeWidth={2.5}
            />
          ));
        })}

        <g>
          <polygon points="600,600 750,750 600,900" fill={COLOR_PALETTE[sectorColor(0)].primary} stroke="#FFFFFF" strokeWidth={3} />
          <polygon points="600,600 900,600 750,750" fill={COLOR_PALETTE[sectorColor(1)].primary} stroke="#FFFFFF" strokeWidth={3} />
          <polygon points="900,600 900,900 750,750" fill={COLOR_PALETTE[sectorColor(2)].primary} stroke="#FFFFFF" strokeWidth={3} />
          <polygon points="600,900 750,750 900,900" fill={COLOR_PALETTE[sectorColor(3)].primary} stroke="#FFFFFF" strokeWidth={3} />
          <rect x={600} y={600} width={300} height={300} fill="none" stroke="#334155" strokeWidth={4} />
          <circle cx={750} cy={750} r={42} fill="#FFFBEB" stroke="#D97706" strokeWidth={5} />
          <path d="M 730 762 L 733 740 L 743 750 L 750 734 L 757 750 L 767 740 L 770 762 Z" fill="#D97706" />
        </g>

        {yardCoords.map(({ sector, x, y }) => {
          const pal = COLOR_PALETTE[sectorColor(sector)];
          const activePlayer = sectorPlayerMap.get(sector);
          const isActiveTurn = activePlayer?.color === currentPlayer.color;
          const isOccupied = activePlayer !== undefined;

          return (
            <g key={`yard4-${sector}`} opacity={isOccupied ? 1 : 0.36}>
              <rect x={x} y={y} width={600} height={600} fill={pal.primary} stroke="#334155" strokeWidth={3} />
              {isActiveTurn && (
                <rect
                  x={x + 12}
                  y={y + 12}
                  width={576}
                  height={576}
                  rx={24}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={10}
                  opacity={0.92}
                />
              )}
              <rect x={x + 95} y={y + 95} width={410} height={410} rx={48} fill="#FFFFFF" stroke={pal.dark} strokeWidth={6} />
              {YARD_SLOTS_4[sector].map((slot, slotIdx) => (
                <g key={`slot4-${sector}-${slotIdx}`}>
                  <rect
                    x={slot.x * 100 - 52}
                    y={slot.y * 100 - 52}
                    width={104}
                    height={104}
                    rx={26}
                    fill={pal.tint}
                    stroke={pal.primary}
                    strokeWidth={5}
                  />
                </g>
              ))}
            </g>
          );
        })}
      </svg>
    );
  };

  const render6ArmBoard = () => {
    const cellPx = HEX_CELL_SIZE * 100;
    const halfCell = cellPx / 2;
    const hexR = 3 * cellPx;

    const hexVertices = Array.from({ length: 6 }, (_, k) => {
      const ang = ((k * 60 - 120) * Math.PI) / 180;
      return {
        x: 750 + Math.cos(ang) * hexR,
        y: 750 + Math.sin(ang) * hexR,
      };
    });

    const startIdxMap = new Map<number, number>();
    for (let s = 0; s < 6; s++) {
      startIdxMap.set(getStartTrackIndex(s, 6), s);
    }

    return (
      <svg viewBox="0 0 1500 1500" className="w-full h-full block" aria-label="6-Arm Hexagonal Ludo Board">
        <rect x="0" y="0" width="1500" height="1500" fill={theme.boardSurface} />
        <circle cx={750} cy={750} r={705} fill={theme.boardSurface} stroke={theme.cellStroke} strokeWidth={4} />

        {[0, 1, 2, 3, 4, 5].map((sector) => {
          const pal = COLOR_PALETTE[sectorColor(sector)];
          const activePlayer = sectorPlayerMap.get(sector);
          const isActiveTurn = activePlayer?.color === currentPlayer.color;
          const isOccupied = activePlayer !== undefined;
          const rotDeg = sector * 60 + 30;

          return (
            <g key={`yard6-${sector}`} opacity={isOccupied ? 1 : 0.36}>
              <g transform={`translate(750, 750) rotate(${rotDeg})`}>
                <path
                  d="M -60 -335 L 60 -335 L 195 -620 Q 0 -675 -195 -620 Z"
                  fill={pal.primary}
                  stroke="#334155"
                  strokeWidth={3.5}
                  strokeLinejoin="round"
                />
                {isActiveTurn && (
                  <path
                    d="M -52 -345 L 52 -345 L 180 -610 Q 0 -660 -180 -610 Z"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth={8}
                    strokeLinejoin="round"
                  />
                )}
              </g>
              {YARD_SLOTS_6[sector].map((slot, slotIdx) => (
                <g key={`slot6-${sector}-${slotIdx}`}>
                  <rect
                    x={slot.x * 100 - 34}
                    y={slot.y * 100 - 34}
                    width={68}
                    height={68}
                    rx={18}
                    fill="#FFFFFF"
                    stroke={pal.dark}
                    strokeWidth={4}
                  />
                  <rect
                    x={slot.x * 100 - 22}
                    y={slot.y * 100 - 22}
                    width={44}
                    height={44}
                    rx={11}
                    fill={pal.tint}
                    stroke={pal.primary}
                    strokeWidth={2.5}
                  />
                </g>
              ))}
            </g>
          );
        })}

        {MAIN_TRACK_6.map((spec, idx) => {
          let fill = theme.boardSurface;
          const startSector = startIdxMap.get(idx);
          const isStar = starSet.has(idx);

          if (startSector !== undefined) {
            fill = COLOR_PALETTE[sectorColor(startSector)].primary;
          } else if (isStar) {
            fill = theme.safeCellBg;
          }

          return (
            <g
              key={`track6-${idx}`}
              transform={`translate(${spec.center.x * 100}, ${spec.center.y * 100}) rotate(${spec.angleDeg})`}
            >
              <rect
                x={-halfCell}
                y={-halfCell}
                width={cellPx}
                height={cellPx}
                fill={fill}
                stroke={theme.cellStroke}
                strokeWidth={2}
              />
              {isStar && <StarIcon cx={0} cy={0} size={20} fill="#64748B" />}
              {startSector !== undefined && (
                <ArrowIcon
                  cx={0}
                  cy={0}
                  rotation={90}
                  fill={COLOR_PALETTE[sectorColor(startSector)].text}
                />
              )}
            </g>
          );
        })}

        {[0, 1, 2, 3, 4, 5].map((sector) => {
          const pal = COLOR_PALETTE[sectorColor(sector)];
          return HOME_COLUMNS_6[sector].map((pt, stepIdx) => (
            <g
              key={`hc6-${sector}-${stepIdx}`}
              transform={`translate(${pt.x * 100}, ${pt.y * 100}) rotate(${sector * 60})`}
            >
              <rect
                x={-halfCell}
                y={-halfCell}
                width={cellPx}
                height={cellPx}
                fill={pal.primary}
                stroke={theme.cellStroke}
                strokeWidth={2}
              />
            </g>
          ));
        })}

        <g>
          {[0, 1, 2, 3, 4, 5].map((sector) => {
            const v1 = hexVertices[sector];
            const v2 = hexVertices[(sector + 1) % 6];
            const pal = COLOR_PALETTE[sectorColor(sector)];
            return (
              <polygon
                key={`hexgoal-${sector}`}
                points={`750,750 ${v1.x},${v1.y} ${v2.x},${v2.y}`}
                fill={pal.primary}
                stroke="#FFFFFF"
                strokeWidth={3}
              />
            );
          })}
          <polygon
            points={hexVertices.map((v) => `${v.x},${v.y}`).join(' ')}
            fill="none"
            stroke="#334155"
            strokeWidth={4}
          />
          <circle cx={750} cy={750} r={42} fill="#FFFBEB" stroke="#D97706" strokeWidth={5} />
          <path d="M 730 762 L 733 740 L 743 750 L 750 734 L 757 750 L 767 740 L 770 762 Z" fill="#D97706" />
        </g>
      </svg>
    );
  };

  return (
    <div className="relative w-full aspect-square max-w-[min(88vw,640px)] lg:max-w-[min(74vh,640px)] mx-auto select-none">
      <div
        className="relative w-full h-full rounded-[22px] sm:rounded-[28px] p-1.5 sm:p-2.5 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.75)]"
        style={{ background: theme.frameGradient }}
      >
        <div
          className="relative w-full h-full rounded-[16px] sm:rounded-[20px] overflow-hidden ring-1 ring-black/15"
          style={{ backgroundColor: theme.boardSurface }}
        >
          {armCount === 4 ? render4ArmBoard() : render6ArmBoard()}

          {gameState.lastCaptureCoords && gameState.lastCaptureAt && (
            <div
              key={gameState.lastCaptureAt}
              className="pointer-events-none absolute z-30 w-[10%] h-[10%] rounded-full border-4 border-amber-400 bg-amber-300/35 animate-capture-burst"
              style={{
                left: `${(gameState.lastCaptureCoords.x / 15) * 100}%`,
                top: `${(gameState.lastCaptureCoords.y / 15) * 100}%`,
              }}
            />
          )}

          {/* Sculpted Interactive Tokens Layer */}
          <div className="absolute inset-0 pointer-events-none">
            {positionedTokens.map((token) => {
              const palette = COLOR_PALETTE[token.color];
              const isSelectable = isHumanSelecting && token.moveOption !== null;
              const isTurnToken = token.color === currentPlayer.color;

              const tx = (token.x - 0.5) * 100;
              const ty = (token.y - 0.5) * 100;
              const finalScale = isSelectable
                ? token.scale * 1.18
                : token.isAnimating
                  ? token.scale * 1.2
                  : token.scale;

              const zIndex = isSelectable
                ? 40
                : token.isAnimating
                  ? 35
                  : isTurnToken
                    ? 20
                    : 10;

              return (
                <button
                  key={`${token.color}-${token.id}`}
                  type="button"
                  disabled={!isSelectable}
                  onClick={() => {
                    if (isSelectable && token.moveOption) {
                      onSelectToken(token.moveOption);
                    }
                  }}
                  aria-label={`${palette.label} token ${token.id + 1}${
                    isSelectable ? ' — Move' : ''
                  }`}
                  className={`absolute left-0 top-0 w-[6.6667%] h-[6.6667%] flex items-center justify-center focus:outline-none ${
                    isSelectable ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'
                  }`}
                  style={{
                    zIndex,
                    transform: `translate3d(${tx}%, ${ty}%, 0) scale(${finalScale})`,
                    transition: fastAnimations
                      ? 'transform 115ms cubic-bezier(0.22, 1, 0.36, 1)'
                      : 'transform 165ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {isSelectable && (
                    <span className="absolute inset-[-10%] rounded-xl border-[2.5px] border-slate-900/85 bg-white/40 animate-token-ring" />
                  )}

                  <div
                    className={`relative w-[90%] h-[90%] transition-transform ${
                      token.isAnimating ? '-translate-y-[14%]' : ''
                    }`}
                  >
                    <TokenShapeSvg
                      shape={tokenShape}
                      color={token.color}
                      highlighted={isSelectable}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
