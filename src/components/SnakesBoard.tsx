import React, { useMemo } from 'react';
import { getBoardTheme } from '../engine/boardGeometry';
import { getSnakeTileCoord } from '../engine/snakesRules';
import { getSnakeStage } from '../engine/stages';
import { PlayerColor, SnakesGameState, SnakesPlayerState, TokenShapeId } from '../types/ludo';
import { TokenShapeSvg } from './TokenShape';

interface SnakesBoardProps {
  gameState: SnakesGameState;
  animatingPlayer: { color: PlayerColor; tile: number } | null;
  tokenShape: TokenShapeId;
  fastAnimations: boolean;
}

function getClusterOffset10(index: number, total: number): { dx: number; dy: number; scale: number } {
  if (total <= 1) return { dx: 0, dy: 0, scale: 1 };
  if (total === 2) {
    return index === 0
      ? { dx: -0.18, dy: -0.05, scale: 0.78 }
      : { dx: 0.18, dy: 0.05, scale: 0.78 };
  }
  if (total === 3) {
    const pts = [
      { dx: 0, dy: -0.18 },
      { dx: -0.18, dy: 0.14 },
      { dx: 0.18, dy: 0.14 },
    ];
    return { ...pts[index], scale: 0.7 };
  }
  const angle = (index / total) * Math.PI * 2 - Math.PI / 4;
  return {
    dx: Math.cos(angle) * 0.22,
    dy: Math.sin(angle) * 0.22,
    scale: total >= 5 ? 0.58 : 0.65,
  };
}

function LadderSvg({
  from,
  to,
  color,
}: {
  from: number;
  to: number;
  color: string;
}) {
  const p1 = getSnakeTileCoord(from);
  const p2 = getSnakeTileCoord(to);
  const x1 = p1.x * 100;
  const y1 = p1.y * 100;
  const x2 = p2.x * 100;
  const y2 = p2.y * 100;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  // Perpendicular vector
  const px = -uy;
  const py = ux;
  const halfW = 14;

  const rungCount = Math.max(3, Math.floor(len / 34));
  const rungs = Array.from({ length: rungCount }, (_, i) => {
    const t = (i + 1) / (rungCount + 1);
    const rx = x1 + dx * t;
    const ry = y1 + dy * t;
    return {
      ax: rx - px * halfW,
      ay: ry - py * halfW,
      bx: rx + px * halfW,
      by: ry + py * halfW,
    };
  });

  return (
    <g opacity={0.92}>
      {/* Soft shadow */}
      <line
        x1={x1 - px * halfW}
        y1={y1 - py * halfW + 4}
        x2={x2 - px * halfW}
        y2={y2 - py * halfW + 4}
        stroke="rgba(15,23,42,0.22)"
        strokeWidth={8}
        strokeLinecap="round"
      />
      <line
        x1={x1 + px * halfW}
        y1={y1 + py * halfW + 4}
        x2={x2 + px * halfW}
        y2={y2 + py * halfW + 4}
        stroke="rgba(15,23,42,0.22)"
        strokeWidth={8}
        strokeLinecap="round"
      />

      {/* Rungs */}
      {rungs.map((r, idx) => (
        <line
          key={idx}
          x1={r.ax}
          y1={r.ay}
          x2={r.bx}
          y2={r.by}
          stroke={color}
          strokeWidth={5.5}
          strokeLinecap="round"
        />
      ))}

      {/* Side Rails */}
      <line
        x1={x1 - px * halfW}
        y1={y1 - py * halfW}
        x2={x2 - px * halfW}
        y2={y2 - py * halfW}
        stroke={color}
        strokeWidth={7}
        strokeLinecap="round"
      />
      <line
        x1={x1 + px * halfW}
        y1={y1 + py * halfW}
        x2={x2 + px * halfW}
        y2={y2 + py * halfW}
        stroke={color}
        strokeWidth={7}
        strokeLinecap="round"
      />
      {/* Highlight sheen */}
      <line
        x1={x1 - px * halfW}
        y1={y1 - py * halfW}
        x2={x2 - px * halfW}
        y2={y2 - py * halfW}
        stroke="rgba(255,255,255,0.4)"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </g>
  );
}

function SnakeSvg({
  from,
  to,
  color,
  index,
}: {
  from: number;
  to: number;
  color: string;
  index: number;
}) {
  const head = getSnakeTileCoord(from);
  const tail = getSnakeTileCoord(to);
  const x1 = head.x * 100;
  const y1 = head.y * 100;
  const x2 = tail.x * 100;
  const y2 = tail.y * 100;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const px = -dy / len;
  const py = dx / len;
  const dir = index % 2 === 0 ? 1 : -1;
  const waveAmp = Math.min(58, Math.max(28, len * 0.18)) * dir;

  const c1x = x1 + dx * 0.33 + px * waveAmp;
  const c1y = y1 + dy * 0.33 + py * waveAmp;
  const c2x = x1 + dx * 0.67 - px * waveAmp;
  const c2y = y1 + dy * 0.67 - py * waveAmp;

  const pathD = `M ${x1} ${y1} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${x2} ${y2}`;
  const headAngle = (Math.atan2(dy, dx) * 180) / Math.PI;

  return (
    <g opacity={0.94}>
      {/* Shadow */}
      <path
        d={pathD}
        fill="none"
        stroke="rgba(15,23,42,0.22)"
        strokeWidth={17}
        strokeLinecap="round"
        transform="translate(0, 4)"
      />
      {/* Body */}
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth={14}
        strokeLinecap="round"
      />
      {/* Patterned Belly Stripes */}
      <path
        d={pathD}
        fill="none"
        stroke="rgba(255,255,255,0.45)"
        strokeWidth={6}
        strokeDasharray="8 14"
        strokeLinecap="round"
      />
      {/* Snake Head at `from` */}
      <g transform={`translate(${x1}, ${y1}) rotate(${headAngle - 90})`}>
        {/* Forked Tongue */}
        <path
          d="M 0 -12 L 0 -22 M 0 -20 L -4 -26 M 0 -20 L 4 -26"
          stroke="#EF4444"
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <ellipse cx={0} cy={0} rx={13} ry={15} fill={color} stroke="#FFFFFF" strokeWidth={2} />
        <circle cx={-5} cy={-4} r={3} fill="#FFFFFF" />
        <circle cx={5} cy={-4} r={3} fill="#FFFFFF" />
        <circle cx={-5} cy={-4.5} r={1.5} fill="#0F172A" />
        <circle cx={5} cy={-4.5} r={1.5} fill="#0F172A" />
      </g>
    </g>
  );
}

export const SnakesBoard: React.FC<SnakesBoardProps> = ({
  gameState,
  animatingPlayer,
  tokenShape,
  fastAnimations,
}) => {
  const stage = getSnakeStage(gameState.stageId);
  const theme = getBoardTheme(gameState.boardTheme);

  const tiles = useMemo(() => {
    const arr: Array<{ num: number; col: number; row: number }> = [];
    for (let n = 1; n <= 100; n++) {
      const c = getSnakeTileCoord(n);
      arr.push({ num: n, col: c.col, row: c.row });
    }
    return arr;
  }, []);

  const ladderStarts = useMemo(
    () => new Set(stage.ladders.map((l) => l.from)),
    [stage.ladders]
  );
  const snakeHeads = useMemo(
    () => new Set(stage.snakes.map((s) => s.from)),
    [stage.snakes]
  );

  const positionedPlayers = useMemo(() => {
    const effectiveList: Array<SnakesPlayerState & { effectiveTile: number }> =
      gameState.players.map((p) => ({
        ...p,
        effectiveTile:
          animatingPlayer && animatingPlayer.color === p.color
            ? animatingPlayer.tile
            : p.position,
      }));

    const groups = new Map<number, Array<SnakesPlayerState & { effectiveTile: number }>>();
    for (const p of effectiveList) {
      const list = groups.get(p.effectiveTile) ?? [];
      list.push(p);
      groups.set(p.effectiveTile, list);
    }

    return effectiveList.map((p) => {
      const group = groups.get(p.effectiveTile) ?? [p];
      const idx = group.findIndex((item) => item.color === p.color);
      const coord = getSnakeTileCoord(p.effectiveTile);
      const offset = getClusterOffset10(idx, group.length);
      return {
        ...p,
        x: coord.x + offset.dx,
        y: coord.y + offset.dy,
        scale: offset.scale,
        isAnimating: animatingPlayer?.color === p.color,
      };
    });
  }, [gameState.players, animatingPlayer]);

  const currentPlayer = gameState.players[gameState.currentTurnIndex];

  return (
    <div className="relative w-full aspect-square max-w-[min(88vw,640px)] lg:max-w-[min(74vh,640px)] mx-auto select-none">
      <div
        className="relative w-full h-full rounded-[22px] sm:rounded-[28px] p-1.5 sm:p-2.5 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.75)]"
        style={{ background: theme.frameGradient }}
      >
        <div
          className="relative w-full h-full rounded-[16px] sm:rounded-[20px] overflow-hidden ring-1 ring-black/15"
          style={{ backgroundColor: stage.tileTintA }}
        >
          <svg viewBox="0 0 1000 1000" className="w-full h-full block" aria-label="Snakes and Ladders Board">
            {/* 100 Tiles */}
            {tiles.map((t) => {
              const isAlt = (t.row + t.col) % 2 === 1;
              const isStart = t.num === 1;
              const isFinish = t.num === 100;
              const isLadderBase = ladderStarts.has(t.num);
              const isSnakeHead = snakeHeads.has(t.num);

              let fill = isAlt ? stage.tileTintB : stage.tileTintA;
              if (isStart) fill = '#DCFCE7';
              if (isFinish) fill = '#FEF08A';

              return (
                <g key={t.num}>
                  <rect
                    x={t.col * 100}
                    y={t.row * 100}
                    width={100}
                    height={100}
                    fill={fill}
                    stroke="rgba(15,23,42,0.12)"
                    strokeWidth={1.5}
                  />
                  <text
                    x={t.col * 100 + 10}
                    y={t.row * 100 + 26}
                    fontSize={isFinish || isStart ? 23 : 21}
                    fontWeight={800}
                    fill={
                      isFinish
                        ? '#92400E'
                        : isSnakeHead
                          ? '#BE123C'
                          : isLadderBase
                            ? '#047857'
                            : '#334155'
                    }
                    style={{ fontFamily: 'Outfit, sans-serif' }}
                  >
                    {t.num}
                  </text>
                  {isFinish && (
                    <text
                      x={t.col * 100 + 50}
                      y={t.row * 100 + 72}
                      textAnchor="middle"
                      fontSize={16}
                      fontWeight={800}
                      fill="#B45309"
                    >
                      WIN
                    </text>
                  )}
                  {isStart && (
                    <text
                      x={t.col * 100 + 50}
                      y={t.row * 100 + 72}
                      textAnchor="middle"
                      fontSize={14}
                      fontWeight={800}
                      fill="#15803D"
                    >
                      START
                    </text>
                  )}
                </g>
              );
            })}

            {/* Ladders */}
            {stage.ladders.map((l, idx) => (
              <LadderSvg
                key={`lad-${idx}`}
                from={l.from}
                to={l.to}
                color={stage.ladderColor}
              />
            ))}

            {/* Snakes */}
            {stage.snakes.map((s, idx) => (
              <SnakeSvg
                key={`snk-${idx}`}
                from={s.from}
                to={s.to}
                color={stage.snakeColor}
                index={idx}
              />
            ))}
          </svg>

          {/* Animated Player Tokens */}
          <div className="absolute inset-0 pointer-events-none">
            {positionedPlayers.map((p) => {
              const isTurn = p.color === currentPlayer.color;
              const tx = (p.x - 0.5) * 100;
              const ty = (p.y - 0.5) * 100;

              return (
                <div
                  key={p.color}
                  className="absolute left-0 top-0 w-[10%] h-[10%] flex items-center justify-center"
                  style={{
                    zIndex: p.isAnimating ? 35 : isTurn ? 25 : 15,
                    transform: `translate3d(${tx}%, ${ty}%, 0) scale(${
                      p.isAnimating ? p.scale * 1.18 : p.scale
                    })`,
                    transition: fastAnimations
                      ? 'transform 130ms cubic-bezier(0.22, 1, 0.36, 1)'
                      : 'transform 210ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <div
                    className={`relative w-[82%] h-[82%] transition-transform ${
                      p.isAnimating ? '-translate-y-[12%]' : ''
                    }`}
                  >
                    <TokenShapeSvg
                      shape={tokenShape}
                      color={p.color}
                      label={String(p.seatIndex + 1)}
                      highlighted={isTurn}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
