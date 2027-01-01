import { CourtSide, GameMode, MatchFormat } from './types';

export const winIdx = (a: number, b: number, ws: number, p2: boolean): number => {
  if (a >= 30) return 0;
  if (b >= 30) return 1;
  if (p2) {
    if (a >= ws && a - b >= 2) return 0;
    if (b >= ws && b - a >= 2) return 1;
  } else {
    if (a >= ws) return 0;
    if (b >= ws) return 1;
  }
  return -1;
};

export const getCourtForScore = (score: number): CourtSide => (score % 2 === 0 ? 'R' : 'L');

export interface PointStatus {
  kind: 'match-point' | 'game-point' | 'deuce';
  side?: number; // 0 for Team A, 1 for Team B (undefined for deuce)
  label: string;
}

export function getPointStatus(
  scoreA: number,
  scoreB: number,
  gamesWonA: number,
  gamesWonB: number,
  winScore: number,
  plus2: boolean,
  format: MatchFormat,
): PointStatus | null {
  if (winIdx(scoreA, scoreB, winScore, plus2) >= 0) return null;

  const aWinsNext = winIdx(Math.min(30, scoreA + 1), scoreB, winScore, plus2) === 0;
  const bWinsNext = winIdx(scoreA, Math.min(30, scoreB + 1), winScore, plus2) === 1;

  if (aWinsNext && bWinsNext) {
    // 29-29 sudden death or non-+2 tied at winScore-1
    return { kind: 'deuce', label: scoreA === 29 && scoreB === 29 ? 'SUDDEN DEATH' : 'DECIDING PT' };
  }

  if (aWinsNext) {
    const isMatchPt = format === 'Single Game' || gamesWonA + 1 >= 2;
    return {
      kind: isMatchPt ? 'match-point' : 'game-point',
      side: 0,
      label: isMatchPt ? 'MATCH POINT' : 'GAME POINT',
    };
  }

  if (bWinsNext) {
    const isMatchPt = format === 'Single Game' || gamesWonB + 1 >= 2;
    return {
      kind: isMatchPt ? 'match-point' : 'game-point',
      side: 1,
      label: isMatchPt ? 'MATCH POINT' : 'GAME POINT',
    };
  }

  if (plus2 && scoreA >= winScore - 1 && scoreA === scoreB) {
    return { kind: 'deuce', label: 'DEUCE' };
  }

  return null;
}

export interface NextRallyResult {
  nextServingSide: number;
  nextServer: number;
  nextReceiver: number;
  nextCourtPositions: Record<number, CourtSide>;
}

export function calcNextRallyState(
  mode: GameMode,
  scoringSide: number,
  prevServingSide: number,
  scoreA: number,
  scoreB: number,
  prevServer: number,
  prevReceiver: number,
  courtPositions: Record<number, CourtSide>,
): NextRallyResult {
  if (mode === 'Singles') {
    const nextServingSide = scoringSide;
    const nextServer = scoringSide;
    const nextReceiver = 1 - scoringSide;
    const nextCourtPositions: Record<number, CourtSide> = {
      0: getCourtForScore(scoreA),
      1: getCourtForScore(scoreB),
      2: 'R',
      3: 'L',
    };
    return {
      nextServingSide,
      nextServer,
      nextReceiver,
      nextCourtPositions,
    };
  }

  // Doubles BWF Law 11 logic
  const nextCourtPositions: Record<number, CourtSide> = { ...courtPositions };
  let nextServingSide = prevServingSide;
  let nextServer = prevServer;
  let nextReceiver = prevReceiver;

  if (scoringSide === prevServingSide) {
    // Case A: Serving side won the rally! (BWF Law 11.3.1)
    const p1 = scoringSide === 0 ? 0 : 2;
    const p2 = scoringSide === 0 ? 1 : 3;
    const temp = nextCourtPositions[p1];
    nextCourtPositions[p1] = nextCourtPositions[p2];
    nextCourtPositions[p2] = temp;

    nextServingSide = scoringSide;
    nextServer = prevServer;
    const serverCourt = nextCourtPositions[nextServer];

    const oppP1 = scoringSide === 0 ? 2 : 0;
    const oppP2 = scoringSide === 0 ? 3 : 1;
    nextReceiver = nextCourtPositions[oppP1] === serverCourt ? oppP1 : oppP2;
  } else {
    // Case B: Receiving side won the rally (Service Over / Side-out)! (BWF Law 11.3.2)
    nextServingSide = scoringSide;
    const newServingScore = scoringSide === 0 ? scoreA : scoreB;
    const neededCourt = getCourtForScore(newServingScore);

    const newP1 = nextServingSide === 0 ? 0 : 2;
    const newP2 = nextServingSide === 0 ? 1 : 3;
    nextServer = nextCourtPositions[newP1] === neededCourt ? newP1 : newP2;

    const oppP1 = nextServingSide === 0 ? 2 : 0;
    const oppP2 = nextServingSide === 0 ? 3 : 1;
    nextReceiver = nextCourtPositions[oppP1] === neededCourt ? oppP1 : oppP2;
  }

  return {
    nextServingSide,
    nextServer,
    nextReceiver,
    nextCourtPositions,
  };
}

export function initializeDoublesCourts(
  srvTeam: number,
  srvPlayer: number,
  recvPlayer: number,
): {
  courtPositions: Record<number, CourtSide>;
  servingSide: number;
  currentServer: number;
  currentReceiver: number;
} {
  const srvPartner = srvPlayer === 0 ? 1 : srvPlayer === 1 ? 0 : srvPlayer === 2 ? 3 : 2;
  const recvPartner = recvPlayer === 0 ? 1 : recvPlayer === 1 ? 0 : recvPlayer === 2 ? 3 : 2;

  const courtPositions: Record<number, CourtSide> = {
    [srvPlayer]: 'R',
    [srvPartner]: 'L',
    [recvPlayer]: 'R',
    [recvPartner]: 'L',
  };

  return {
    courtPositions,
    servingSide: srvTeam,
    currentServer: srvPlayer,
    currentReceiver: recvPlayer,
  };
}
