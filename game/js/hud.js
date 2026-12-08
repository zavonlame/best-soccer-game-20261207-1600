// Scoreboard, clock, stamina and shot-charge bars, banners and screens.
import { TEAMS } from './players.js';

export function clockText(state) {
  const minute = Math.min(90, Math.floor(state.matchSeconds * 0.5));
  const second = Math.floor((state.matchSeconds * 0.5 - minute) * 60);
  return `${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;
}

export function drawHud(ctx, state) {
  // Broadcast scoreboard across the top.
  roundRect(ctx, 330, 12, 620, 52, 12, 'rgba(5,18,30,.88)');
  ctx.strokeStyle = 'rgba(255,209,102,.75)'; ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = '800 21px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#5eead4';
  ctx.fillText(TEAMS[0].short, 410, 46);
  ctx.fillStyle = '#ffb4a2';
  ctx.fillText(TEAMS[1].short, 870, 46);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 32px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`${state.score[0]} — ${state.score[1]}`, 640, 48);
  ctx.font = '800 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(clockText(state), 640, 28);
  ctx.font = '700 13px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#cfe8ff';
  ctx.fillText(state.half === 1 ? '1ST HALF' : '2ND HALF', 510, 30);
  ctx.fillText(['GENTLE', 'FAIR', 'FIERCE'][state.difficulty], 770, 30);
  ctx.font = '700 12px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(TEAMS[0].name, 410, 28);
  ctx.fillText(TEAMS[1].name, 870, 28);
  drawBars(ctx, state);
  ctx.textAlign = 'center';
  ctx.font = '700 14px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = 'rgba(234,246,255,.88)';
  ctx.fillText('WASD move · Shift sprint · J pass · K through · hold L shoot · X tackle · Q switch · click pass · P pause',
    640, 706);
  if (state.banner) drawBanner(ctx, state);
  if (state.phase === 'menu') drawMenu(ctx, state);
  if (state.phase === 'paused') centreCard(ctx, 'PAUSED', 'Press P to play on · Enter restarts the match');
  if (state.phase === 'fulltime') drawFullTime(ctx, state);
}

function drawBars(ctx, state) {
  const p = state.controlled;
  if (!p) return;
  label(ctx, 'STAMINA', 96, 690);
  bar(ctx, 96, 696, 180, 10, p.stamina, p.stamina > 0.28 ? '#2ee6a8' : '#ff5d5d');
  if (state.charge > 0) {
    label(ctx, 'SHOT POWER', 1004, 690);
    bar(ctx, 1004, 696, 180, 10, state.charge, state.charge > 0.82 ? '#ff5d5d' : '#ffd166');
  } else {
    label(ctx, `YOU: #${p.number} ${p.role}`, 96, 672);
  }
}
function label(ctx, text, x, y) {
  ctx.font = '800 12px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left'; ctx.fillStyle = '#eaf6ff'; ctx.fillText(text, x, y);
}
function bar(ctx, x, y, w, h, frac, colour) {
  roundRect(ctx, x, y, w, h, 5, 'rgba(5,18,30,.75)');
  roundRect(ctx, x + 1, y + 1, Math.max(0, (w - 2) * Math.min(1, frac)), h - 2, 4, colour);
}
function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
}

function drawBanner(ctx, state) {
  const b = state.banner;
  const pop = 1 + Math.min(0.5, Math.max(0, b.t - 2.2)) * 0.22;
  ctx.save();
  ctx.translate(640, 292); ctx.scale(pop, pop);
  roundRect(ctx, -300, -52, 600, 104, 18, 'rgba(5,18,30,.86)');
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = '900 46px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = b.colour || '#ffd166';
  ctx.fillText(b.title, 0, 8);
  ctx.font = '700 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#eaf6ff';
  ctx.fillText(b.sub || '', 0, 40);
  ctx.restore();
}

function centreCard(ctx, title, sub) {
  roundRect(ctx, 390, 272, 500, 150, 20, 'rgba(5,18,30,.90)');
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = '900 46px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#ffd166'; ctx.fillText(title, 640, 338);
  ctx.font = '700 18px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#eaf6ff'; ctx.fillText(sub, 640, 378);
}

function drawMenu(ctx, state) {
  roundRect(ctx, 300, 176, 680, 330, 24, 'rgba(5,18,30,.92)');
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = '900 52px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#ffd166'; ctx.fillText('LANTERN LEAGUE', 640, 248);
  ctx.font = '800 26px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#5eead4'; ctx.fillText('— HARBOR CUP FINAL —', 640, 288);
  ctx.font = '700 19px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#eaf6ff';
  ctx.fillText('Harbor Lanterns vs Ember Rovers · 7-a-side · two halves', 640, 334);
  ctx.fillText('Shape the move: pass, through ball, press, then shoot.', 640, 366);
  ctx.fillStyle = '#ffd166';
  ctx.font = '900 24px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('PRESS ENTER TO KICK OFF', 640, 424);
  ctx.font = '700 16px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#cfe8ff';
  ctx.fillText(`Difficulty: ${['1 Gentle', '2 Fair', '3 Fierce'][state.difficulty]}  (press 1 / 2 / 3)`, 640, 462);
}

function drawFullTime(ctx, state) {
  const [a, b] = state.score;
  const verdict = a > b ? 'HARBOR LANTERNS LIFT THE CUP!' : a < b ? 'EMBER ROVERS TAKE THE CUP' : 'HONOURS EVEN AT THE HARBOR';
  roundRect(ctx, 290, 168, 700, 356, 24, 'rgba(5,18,30,.93)');
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = '900 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#ffd166'; ctx.fillText('FULL TIME', 640, 222);
  ctx.font = '900 64px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#ffffff'; ctx.fillText(`${TEAMS[0].short}  ${a} — ${b}  ${TEAMS[1].short}`, 640, 296);
  ctx.font = '800 23px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#5eead4'; ctx.fillText(verdict, 640, 342);
  ctx.font = '700 19px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#eaf6ff';
  const poss = Math.round(100 * state.possession[0] / Math.max(1, state.possession[0] + state.possession[1]));
  ctx.fillText(`Shots ${state.shots[0]} — ${state.shots[1]}    Possession ${poss}% — ${100 - poss}%`, 640, 390);
  ctx.fillText(`Passes ${state.passes[0]} — ${state.passes[1]}    Tackles won ${state.tackles}`, 640, 424);
  ctx.font = '900 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#ffd166'; ctx.fillText('PRESS ENTER FOR A REMATCH', 640, 478);
}
