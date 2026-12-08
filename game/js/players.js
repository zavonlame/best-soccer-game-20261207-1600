// Teams, formations and readable top-down player sprites drawn in code.
import { PITCH } from './pitch.js';

export const TEAMS = [
  { name: 'Harbor Lanterns', short: 'LAN', shirt: '#0fb5a8', trim: '#ffd166', shorts: '#073b4c', skin: '#f2c49b' },
  { name: 'Ember Rovers', short: 'EMB', shirt: '#ff5d47', trim: '#fff3e2', shorts: '#2b2d42', skin: '#c98a5e' },
];

// Formation spots as fractions from a team's own goal toward the other end.
const SHAPE = [
  { role: 'GK', fx: 0.035, fy: 0.50, pace: 0.82 },
  { role: 'DF', fx: 0.20, fy: 0.24, pace: 0.94 },
  { role: 'DF', fx: 0.17, fy: 0.50, pace: 0.92 },
  { role: 'DF', fx: 0.20, fy: 0.76, pace: 0.94 },
  { role: 'MF', fx: 0.40, fy: 0.32, pace: 1.0 },
  { role: 'MF', fx: 0.40, fy: 0.68, pace: 1.0 },
  { role: 'FW', fx: 0.47, fy: 0.50, pace: 1.06 },
];

export function makeTeams() {
  return TEAMS.map((kit, team) =>
    SHAPE.map((spot, i) => ({
      team, role: spot.role, fx: spot.fx, fy: spot.fy, pace: spot.pace,
      number: [1, 4, 5, 3, 8, 10, 9][i],
      x: 0, y: 0, vx: 0, vy: 0, face: team === 0 ? 0 : Math.PI,
      stamina: 1, cooldown: 0, dive: 0, runPhase: i * 1.7,
    })));
}

export function homeSpot(player, attackDir) {
  const fx = attackDir > 0 ? player.fx : 1 - player.fx;
  return { x: PITCH.x + fx * PITCH.w, y: PITCH.y + player.fy * PITCH.h };
}

export function placeAtKickoff(state, kickoffTeam) {
  state.teams.forEach((players, team) => {
    for (const p of players) {
      const home = homeSpot(p, state.attackDir[team]);
      p.x = home.x; p.y = home.y; p.vx = 0; p.vy = 0;
      p.face = state.attackDir[team] > 0 ? 0 : Math.PI;
    }
  });
  const taker = state.teams[kickoffTeam][6];
  taker.x = PITCH.x + PITCH.w / 2 - state.attackDir[kickoffTeam] * 26;
  taker.y = PITCH.y + PITCH.h / 2;
  if (kickoffTeam === 0) state.controlled = taker;
}

export function drawPlayer(ctx, p, state) {
  const kit = TEAMS[p.team];
  const speed = Math.hypot(p.vx, p.vy);
  const bob = speed > 12 ? Math.sin(state.time * 13 + p.runPhase) * 1.6 : 0;
  // Soft shadow anchors every runner to the grass.
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  ctx.beginPath(); ctx.ellipse(p.x + 3, p.y + 13, 13, 5, 0, 0, 6.29); ctx.fill();
  if (state.controlled === p && state.phase === 'play') {
    ctx.strokeStyle = '#ffe45e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 12, 19, 8, 0, 0, 6.29); ctx.stroke();
    ctx.fillStyle = '#ffe45e';
    ctx.beginPath();
    ctx.moveTo(p.x - 7, p.y - 34); ctx.lineTo(p.x + 7, p.y - 34); ctx.lineTo(p.x, p.y - 25);
    ctx.fill();
  }
  ctx.save();
  ctx.translate(p.x, p.y + bob * 0.4);
  ctx.rotate(p.face);
  ctx.scale(1.18, 1.18); // kits stay readable when the sheet shrinks
  // Boots stride either side of the body as the player runs.
  ctx.fillStyle = '#17202a';
  const stride = speed > 12 ? Math.sin(state.time * 13 + p.runPhase) * 6 : 0;
  ctx.beginPath(); ctx.arc(8 + stride, -8, 4.4, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(8 - stride, 8, 4.4, 0, 6.29); ctx.fill();
  // Shorts, shirt with a bright sash, arms, then the head on top.
  ctx.fillStyle = kit.shorts;
  ctx.beginPath(); ctx.ellipse(-3, 0, 10, 9, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = p.role === 'GK' ? '#ffd166' : kit.shirt;
  ctx.beginPath(); ctx.ellipse(2, 0, 12, 11.5, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = kit.trim; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-6, -9); ctx.lineTo(9, 9); ctx.stroke();
  ctx.fillStyle = kit.skin;
  ctx.beginPath(); ctx.arc(4, -13, 4, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(4, 13, 4, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(3, 0, 6.4, 0, 6.29); ctx.fill();
  ctx.fillStyle = p.team === 0 ? '#263238' : '#17110d';
  ctx.beginPath(); ctx.arc(1.5, 0, 5.6, 0, 6.29); ctx.fill();
  ctx.restore();
  // Shirt number stays upright so kits read at speed.
  ctx.font = '800 10px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,.95)';
  ctx.fillText(String(p.number), p.x, p.y + 24);
}
