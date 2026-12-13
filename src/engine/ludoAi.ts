import { AIDifficulty, GameSettings, GameState, MoveOption, PlayerConfig, TokenZone } from '../types/ludo';
import { getGlobalTrackIndex, getSafeIndicesSet, getTrackLength } from './boardGeometry';
import { getCurrentPlayer, isPlayerHomeUnlocked } from './ludoRules';
import { getLudoStage } from './stages';

function isTrackSquareThreatened(
  state: GameState,
  me: PlayerConfig,
  trackIndex: number,
  safeSet: Set<number>
): boolean {
  if (safeSet.has(trackIndex)) return false;
  const trackLen = getTrackLength(state.armCount);

  for (const opp of state.players) {
    if (opp.color === me.color) continue;
    for (const oppToken of state.tokens[opp.color] ?? []) {
      const oppTrack = getGlobalTrackIndex(
        opp.seatIndex,
        oppToken.zone,
        oppToken.pos,
        state.armCount
      );
      if (oppTrack === null) continue;
      const distance = (trackIndex - oppTrack + trackLen) % trackLen;
      if (distance >= 1 && distance <= 6) {
        return true;
      }
    }
  }
  return false;
}

function progressScore(zone: TokenZone, pos: number, trackLen: number): number {
  if (zone === 'yard') return -5;
  if (zone === 'track') return pos;
  if (zone === 'home') return trackLen + pos;
  return trackLen + 6;
}

function scoreMoveHard(state: GameState, move: MoveOption, settings: GameSettings): number {
  const stage = getLudoStage(state.stageId);
  const safeSet = getSafeIndicesSet(state.armCount, stage.starMode);
  const trackLen = getTrackLength(state.armCount);
  const me = getCurrentPlayer(state);
  const homeUnlocked = isPlayerHomeUnlocked(me, settings);

  let score = 0;

  if (move.capturedTokens.length > 0) {
    // Huge extra priority if player hasn't unlocked home yet!
    score += (homeUnlocked ? 150 : 280) * move.capturedTokens.length;
    for (const cap of move.capturedTokens) {
      const capToken = state.tokens[cap.color]?.find((t) => t.id === cap.tokenId);
      if (capToken) {
        score += progressScore(capToken.zone, capToken.pos, trackLen) * 0.7;
      }
    }
  }

  if (move.isReachingHome) {
    score += 135;
  }

  if (move.fromZone === 'track' && move.toZone === 'home') {
    score += 95;
  }

  if (move.isExitYard) {
    const activeCount = (state.tokens[me.color] ?? []).filter(
      (t) => t.zone === 'track' || t.zone === 'home'
    ).length;
    score += activeCount === 0 ? 115 : activeCount === 1 ? 80 : 52;
  }

  const fromTrack = getGlobalTrackIndex(me.seatIndex, move.fromZone, move.fromPos, state.armCount);
  const toTrack = getGlobalTrackIndex(me.seatIndex, move.toZone, move.toPos, state.armCount);

  const wasThreatened = fromTrack !== null && isTrackSquareThreatened(state, me, fromTrack, safeSet);
  const willBeThreatened = toTrack !== null && isTrackSquareThreatened(state, me, toTrack, safeSet);

  if (move.landedOnSafe) {
    score += wasThreatened ? 78 : 48;
  }

  if (wasThreatened && !willBeThreatened) {
    score += 55;
  } else if (!wasThreatened && willBeThreatened) {
    score -= 35 + progressScore(move.fromZone, move.fromPos, trackLen) * 0.3;
  }

  // If home is still locked, reward getting within 1..6 steps ahead of an opponent to hunt!
  if (!homeUnlocked && toTrack !== null) {
    for (const opp of state.players) {
      if (opp.color === me.color) continue;
      for (const oppToken of state.tokens[opp.color] ?? []) {
        const oppTrack = getGlobalTrackIndex(
          opp.seatIndex,
          oppToken.zone,
          oppToken.pos,
          state.armCount
        );
        if (oppTrack === null || safeSet.has(oppTrack)) continue;
        const chaseDist = (oppTrack - toTrack + trackLen) % trackLen;
        if (chaseDist >= 1 && chaseDist <= 6) {
          score += 42;
        }
      }
    }
  }

  if (stage.pairShield && toTrack !== null && !safeSet.has(toTrack)) {
    const alliesAtDest = (state.tokens[me.color] ?? []).filter(
      (t) =>
        t.id !== move.tokenId &&
        getGlobalTrackIndex(me.seatIndex, t.zone, t.pos, state.armCount) === toTrack
    ).length;
    if (alliesAtDest >= 1) {
      score += 52;
    }
  }

  score += progressScore(move.toZone, move.toPos, trackLen) * 0.55;

  if (fromTrack !== null && safeSet.has(fromTrack) && !move.capturedTokens.length && !move.landedOnSafe) {
    score -= 8;
  }

  return score + Math.random() * 2;
}

export function chooseAIMove(
  state: GameState,
  moves: MoveOption[],
  difficulty: AIDifficulty,
  settings: GameSettings
): MoveOption {
  if (moves.length === 1) return moves[0];

  if (difficulty === 'easy') {
    const exitMove = moves.find((m) => m.isExitYard);
    if (exitMove && Math.random() < 0.65) return exitMove;
    return moves[Math.floor(Math.random() * moves.length)];
  }

  if (difficulty === 'medium') {
    const captureMove = moves.find((m) => m.capturedTokens.length > 0);
    if (captureMove) return captureMove;

    const homeMove = moves.find((m) => m.isReachingHome);
    if (homeMove) return homeMove;

    const enterHomeCol = moves.find((m) => m.fromZone === 'track' && m.toZone === 'home');
    if (enterHomeCol) return enterHomeCol;

    const exitMove = moves.find((m) => m.isExitYard);
    if (exitMove && Math.random() < 0.75) return exitMove;

    const safeMove = moves.find((m) => m.landedOnSafe);
    if (safeMove && Math.random() < 0.7) return safeMove;

    const trackLen = getTrackLength(state.armCount);
    const sorted = [...moves].sort(
      (a, b) =>
        progressScore(b.toZone, b.toPos, trackLen) -
        progressScore(a.toZone, a.toPos, trackLen)
    );
    return Math.random() < 0.7 ? sorted[0] : moves[Math.floor(Math.random() * moves.length)];
  }

  let bestMove = moves[0];
  let bestScore = -Infinity;
  for (const move of moves) {
    const s = scoreMoveHard(state, move, settings);
    if (s > bestScore) {
      bestScore = s;
      bestMove = move;
    }
  }
  return bestMove;
}
