import React, { useEffect, useRef } from 'react';
import { ArrowRight, Crown, Home, RotateCcw, Trophy } from 'lucide-react';
import { COLOR_PALETTE } from '../engine/boardGeometry';
import { ActiveMatchState } from '../utils/storage';

interface WinnerCelebrationProps {
  gameState: ActiveMatchState;
  onPlayAgain: () => void;
  onNextStage?: () => void;
  onReturnHome: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  rotation: number;
  vRot: number;
  shape: 'confetti' | 'spark';
}

export const WinnerCelebration: React.FC<WinnerCelebrationProps> = ({
  gameState,
  onPlayAgain,
  onNextStage,
  onReturnHome,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const winnerColor = gameState.winner!;
  const palette = COLOR_PALETTE[winnerColor];
  const winnerPlayer = gameState.players.find((p) => p.color === winnerColor) ?? gameState.players[0];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let animationId = 0;
    const colors = ['#FACC15', '#FB7185', '#4ADE80', '#60A5FA', '#F59E0B', '#FFFFFF'];
    const particles: Particle[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const spawnFirework = (cx: number, cy: number) => {
      for (let i = 0; i < 42; i++) {
        const angle = (Math.PI * 2 * i) / 42 + Math.random() * 0.15;
        const speed = 2.2 + Math.random() * 5.2;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 3 + Math.random() * 3,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 1,
          decay: 0.013 + Math.random() * 0.012,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.2,
          shape: 'spark',
        });
      }
    };

    const spawnConfettiBatch = (count: number) => {
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: -20 - Math.random() * 140,
          vx: (Math.random() - 0.5) * 2.5,
          vy: 2.2 + Math.random() * 3.2,
          size: 6 + Math.random() * 6,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 0.95,
          decay: 0.0035,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.14,
          shape: 'confetti',
        });
      }
    };

    spawnConfettiBatch(90);
    spawnFirework(canvas.width * 0.25, canvas.height * 0.28);
    spawnFirework(canvas.width * 0.75, canvas.height * 0.26);

    let frame = 0;
    const render = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (frame % 75 === 0) {
        spawnFirework(
          canvas.width * (0.18 + Math.random() * 0.64),
          canvas.height * (0.15 + Math.random() * 0.35)
        );
      }
      if (frame % 45 === 0 && particles.length < 220) {
        spawnConfettiBatch(24);
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.shape === 'spark' ? 0.08 : 0.03;
        p.rotation += p.vRot;
        p.alpha -= p.decay;

        if (p.alpha <= 0 || p.y > canvas.height + 40) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === 'confetti') {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      animationId = window.requestAnimationFrame(render);
    };

    animationId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const hasNextStage = gameState.stageId < 10 && onNextStage !== undefined;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 w-full h-full"
      />

      <div
        className="relative z-10 w-full max-w-md rounded-3xl bg-slate-900 border-2 p-6 sm:p-7 text-center shadow-2xl"
        style={{ borderColor: palette.ring }}
      >
        <div
          className="w-20 h-20 rounded-3xl mx-auto flex items-center justify-center shadow-xl mb-4"
          style={{
            background: `linear-gradient(135deg, ${palette.primary}, ${palette.dark})`,
            border: '3px solid #FFFFFF',
          }}
        >
          <Crown className="w-10 h-10 text-white" />
        </div>

        <div className="flex items-center justify-center gap-2 text-amber-400 text-sm font-semibold mb-1">
          <Trophy className="w-4 h-4" />
          <span>
            Stage {gameState.stageId} Complete
          </span>
        </div>

        <h2 className="font-display font-extrabold text-3xl text-white [text-wrap:balance]">
          {winnerPlayer.name} Wins!
        </h2>
        <p className="text-sm text-slate-300 mt-1.5">
          {gameState.gameType === 'ludo'
            ? `All four tokens reached the center crown in ${gameState.turnCount} turns.`
            : `Reached Tile 100 in ${gameState.turnCount} turns.`}
        </p>

        {/* Summary Table */}
        <div className="mt-5 rounded-2xl bg-slate-950/70 border border-slate-800 divide-y divide-slate-800 text-left max-h-48 overflow-y-auto">
          {gameState.gameType === 'ludo'
            ? gameState.players.map((p) => {
                const cp = COLOR_PALETTE[p.color];
                const homeCount = (gameState.tokens[p.color] ?? []).filter(
                  (t) => t.zone === 'goal'
                ).length;
                const isWin = p.color === winnerColor;
                return (
                  <div
                    key={p.color}
                    className="flex items-center justify-between px-4 py-2 text-sm"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/60"
                        style={{ backgroundColor: cp.primary }}
                      />
                      <span className="font-semibold text-white truncate">{p.name}</span>
                      {isWin && <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                    </div>
                    <div className="font-mono-num text-xs text-slate-400 shrink-0">
                      {homeCount}/4 Home · {p.captures} Cap
                    </div>
                  </div>
                );
              })
            : gameState.players.map((p) => {
                const cp = COLOR_PALETTE[p.color];
                const isWin = p.color === winnerColor;
                return (
                  <div
                    key={p.color}
                    className="flex items-center justify-between px-4 py-2 text-sm"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/60"
                        style={{ backgroundColor: cp.primary }}
                      />
                      <span className="font-semibold text-white truncate">{p.name}</span>
                      {isWin && <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                    </div>
                    <div className="font-mono-num text-xs text-slate-400 shrink-0">
                      Tile {p.position}/100 · {p.laddersClimbed} Climbs
                    </div>
                  </div>
                );
              })}
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          {hasNextStage && (
            <button
              type="button"
              onClick={onNextStage}
              className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 font-display font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Next Stage (Stage {gameState.stageId + 1})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={onPlayAgain}
              className="flex-1 min-h-[48px] px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again</span>
            </button>

            <button
              type="button"
              onClick={onReturnHome}
              className="flex-1 min-h-[48px] px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Home className="w-4 h-4" />
              <span>Home</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
