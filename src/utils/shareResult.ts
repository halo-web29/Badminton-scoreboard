import { MatchState } from '../types';
import { C_BASE_LIGHT, TeamColorConfig } from '../theme';

export function getDisplayTeamNames(match: MatchState): [string, string] {
  if (match.mode === 'Singles') {
    return [match.players[0] || 'Player 1', match.players[1] || 'Player 2'];
  }
  const t1 =
    match.teamNames?.[0]?.trim() ||
    `${match.players[0] || '1A'} / ${match.players[1] || '1B'}`;
  const t2 =
    match.teamNames?.[1]?.trim() ||
    `${match.players[2] || '2A'} / ${match.players[3] || '2B'}`;
  return [t1, t2];
}

export function buildShareText(match: MatchState): string {
  const [t1, t2] = getDisplayTeamNames(match);
  const played = match.games.slice(0, Math.max(1, match.gamesWonA + match.gamesWonB));
  const winnerName = match.winner === 0 ? t1 : t2;
  const setScores = played.map((g) => `${g.scoreA}-${g.scoreB}`).join('  |  ');

  const lines = [
    `🏸 Badminton Match Result`,
    `${t1}  vs  ${t2}`,
    `🏆 Winner: ${winnerName} (${match.gamesWonA}–${match.gamesWonB})`,
    `📊 Sets: ${setScores}`,
    `📅 ${match.date} · ${match.mode} · ${match.format}`,
  ];
  return lines.join('\n');
}

export async function shareMatchText(match: MatchState): Promise<'shared' | 'copied'> {
  const text = buildShareText(match);

  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({
        title: 'Badminton Match Result',
        text,
      });
      return 'shared';
    } catch (err) {
      // User cancelled share sheet -> fall back only if not AbortError
      if ((err as Error)?.name === 'AbortError') {
        return 'shared';
      }
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return 'copied';
  }

  // Legacy textarea fallback
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
  return 'copied';
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let s = text;
  while (s.length > 1 && ctx.measureText(s + '…').width > maxWidth) {
    s = s.slice(0, -1);
  }
  return s + '…';
}

export async function renderMatchResultBlob(
  match: MatchState,
  curTheme: { teamA: TeamColorConfig; teamB: TeamColorConfig },
  cBase: typeof C_BASE_LIGHT,
  isDark: boolean,
): Promise<Blob> {
  const [t1, t2] = getDisplayTeamNames(match);
  const played = match.games.slice(0, Math.max(1, match.gamesWonA + match.gamesWonB));
  const winnerName = match.winner === 0 ? t1 : t2;
  const winnerColor = match.winner === 0 ? curTheme.teamA.primary : curTheme.teamB.primary;

  const W = 1080;
  const H = 1080 + (played.length > 2 ? 70 : 0);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  const fontStack = '-apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", sans-serif';

  // Background
  ctx.fillStyle = cBase.bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle top accent bar (split team colors)
  ctx.fillStyle = curTheme.teamA.primary;
  ctx.fillRect(0, 0, W / 2, 10);
  ctx.fillStyle = curTheme.teamB.primary;
  ctx.fillRect(W / 2, 0, W / 2, 10);

  // Header metadata
  ctx.fillStyle = cBase.sub;
  ctx.font = `600 28px ${fontStack}`;
  ctx.textAlign = 'center';
  ctx.fillText(`BADMINTON SCOREBOARD  ·  ${match.date.toUpperCase()}`, W / 2, 92);

  // Winner pill
  const pillW = 240;
  const pillH = 54;
  drawRoundedRect(ctx, (W - pillW) / 2, 128, pillW, pillH, 27);
  ctx.fillStyle = match.winner === 0 ? curTheme.teamA.pillBg : curTheme.teamB.pillBg;
  ctx.fill();

  ctx.fillStyle = winnerColor;
  ctx.font = `800 24px ${fontStack}`;
  ctx.fillText('MATCH WINNER', W / 2, 163);

  // Winner Name
  ctx.fillStyle = cBase.text;
  ctx.font = `800 62px ${fontStack}`;
  ctx.fillText(truncateText(ctx, winnerName, W - 140), W / 2, 255);

  ctx.fillStyle = cBase.sub;
  ctx.font = `500 28px ${fontStack}`;
  ctx.fillText(
    `${match.mode}  ·  ${match.format}  ·  To ${match.winScore}${match.plus2 ? ' (+2)' : ''}`,
    W / 2,
    305,
  );

  // Main Score Card
  const cardX = 76;
  const cardY = 356;
  const cardW = W - 152;
  const cardH = 310;

  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.45)' : 'rgba(50,50,50,0.08)';
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 12;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.fillStyle = cBase.card;
  ctx.fill();
  ctx.restore();

  if (isDark) {
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 36);
    ctx.strokeStyle = cBase.border;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Row 1: Team A
  const drawTeamRow = (
    rowY: number,
    name: string,
    subPlayers: string | null,
    gamesWon: number,
    isWin: boolean,
    teamColor: TeamColorConfig,
  ) => {
    // Dot
    ctx.beginPath();
    ctx.arc(cardX + 56, rowY, 12, 0, Math.PI * 2);
    ctx.fillStyle = teamColor.primary;
    ctx.fill();

    // Name
    ctx.textAlign = 'left';
    ctx.fillStyle = cBase.text;
    ctx.font = `${isWin ? 800 : 600} 38px ${fontStack}`;
    ctx.fillText(truncateText(ctx, name, cardW - 250), cardX + 88, subPlayers ? rowY - 4 : rowY + 12);

    if (subPlayers) {
      ctx.fillStyle = cBase.sub;
      ctx.font = `500 24px ${fontStack}`;
      ctx.fillText(truncateText(ctx, subPlayers, cardW - 250), cardX + 88, rowY + 32);
    }

    // Games won big digit
    ctx.textAlign = 'right';
    ctx.fillStyle = isWin ? teamColor.primary : cBase.sub;
    ctx.font = `800 76px ${fontStack}`;
    ctx.fillText(String(gamesWon), cardX + cardW - 56, rowY + 26);
  };

  const subA =
    match.mode === 'Doubles' && match.teamNames?.[0]?.trim()
      ? `${match.players[0] || '1A'} / ${match.players[1] || '1B'}`
      : null;
  const subB =
    match.mode === 'Doubles' && match.teamNames?.[1]?.trim()
      ? `${match.players[2] || '2A'} / ${match.players[3] || '2B'}`
      : null;

  drawTeamRow(cardY + 86, t1, subA, match.gamesWonA, match.winner === 0, curTheme.teamA);

  // Divider
  ctx.beginPath();
  ctx.moveTo(cardX + 44, cardY + cardH / 2);
  ctx.lineTo(cardX + cardW - 44, cardY + cardH / 2);
  ctx.strokeStyle = cBase.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  drawTeamRow(cardY + 228, t2, subB, match.gamesWonB, match.winner === 1, curTheme.teamB);

  // Set-by-set Card
  const setsY = cardY + cardH + 34;
  const setsH = 92 + played.length * 64;

  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.4)' : 'rgba(50,50,50,0.06)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  drawRoundedRect(ctx, cardX, setsY, cardW, setsH, 32);
  ctx.fillStyle = cBase.card;
  ctx.fill();
  ctx.restore();

  if (isDark) {
    drawRoundedRect(ctx, cardX, setsY, cardW, setsH, 32);
    ctx.strokeStyle = cBase.border;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = cBase.sub;
  ctx.font = `700 24px ${fontStack}`;
  ctx.fillText('GAME BY GAME', W / 2, setsY + 54);

  played.forEach((g, idx) => {
    const ry = setsY + 114 + idx * 64;
    ctx.font = `800 38px ${fontStack}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = g.winner === 0 ? curTheme.teamA.primary : cBase.sub;
    ctx.fillText(String(g.scoreA), W / 2 - 110, ry);

    ctx.font = `600 26px ${fontStack}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = cBase.sub;
    ctx.fillText(`Game ${idx + 1}`, W / 2, ry - 4);

    ctx.font = `800 38px ${fontStack}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = g.winner === 1 ? curTheme.teamB.primary : cBase.sub;
    ctx.fillText(String(g.scoreB), W / 2 + 110, ry);
  });

  // Footer subtle mark
  ctx.textAlign = 'center';
  ctx.fillStyle = cBase.sub;
  ctx.font = `600 24px ${fontStack}`;
  ctx.fillText('Scoreboard · BWF Compliant', W / 2, H - 46);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to generate PNG'));
    }, 'image/png');
  });
}

export async function shareOrSaveMatchPng(
  match: MatchState,
  curTheme: { teamA: TeamColorConfig; teamB: TeamColorConfig },
  cBase: typeof C_BASE_LIGHT,
  isDark: boolean,
): Promise<'shared' | 'saved'> {
  const blob = await renderMatchResultBlob(match, curTheme, cBase, isDark);
  const safeDate = match.date.replace(/[^a-zA-Z0-9]+/g, '_');
  const filename = `scoreboard_${safeDate}.png`;
  const file = new File([blob], filename, { type: 'image/png' });

  // Try native file share on mobile (iOS Safari 15+, Android Chrome)
  if (
    typeof navigator !== 'undefined' &&
    navigator.share &&
    navigator.canShare &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        title: 'Badminton Match Result',
        files: [file],
      });
      return 'shared';
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        return 'shared';
      }
    }
  }

  // Fallback: direct PNG download
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return 'saved';
}
