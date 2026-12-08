// Team AI: pressing, support runs, marking shifts and goalkeeper play.
import { PITCH } from './pitch.js';
import { homeSpot } from './players.js';

export function moveToward(p, tx, ty, speed, dt) {
  const dx = tx - p.x, dy = ty - p.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 4) { p.vx *= 0.8; p.vy *= 0.8; return dist; }
  const want = Math.min(speed, dist * 4);
  p.vx += ((dx / dist) * want - p.vx) * Math.min(1, dt * 7);
  p.vy += ((dy / dist) * want - p.vy) * Math.min(1, dt * 7);
  if (Math.hypot(p.vx, p.vy) > 14) p.face = Math.atan2(p.vy, p.vx);
  return dist;
}

const nearest = (players, x, y, skip = null) =>
  players.filter((p) => p !== skip).sort((a, b) =>
    Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));

export function updateAI(state, dt, act) {
  const ball = state.ball;
  const diff = state.difficulty; // 0 gentle, 1 fair, 2 fierce
  for (const players of state.teams) {
    const team = players[0].team;
    const dir = state.attackDir[team];
    const goalX = dir > 0 ? PITCH.x + PITCH.w : PITCH.x;
    const ownGoalX = dir > 0 ? PITCH.x : PITCH.x + PITCH.w;
    const hasBall = ball.owner && ball.owner.team === team;
    const pressers = nearest(players.filter((p) => p.role !== 'GK'), ball.x, ball.y)
      .slice(0, team === 1 ? 2 : 1);
    for (const p of players) {
      if (p === state.controlled) continue;
      p.cooldown = Math.max(0, p.cooldown - dt);
      const base = 168 * p.pace * (team === 1 ? 0.92 + diff * 0.09 : 0.98);
      if (p.role === 'GK') { goalkeeper(state, p, ownGoalX, dir, dt, act); continue; }
      if (ball.owner === p) {
        // Dribble at goal, veering away from the closest challenger.
        const foe = nearest(state.teams[1 - team], p.x, p.y)[0];
        const dodge = foe && Math.hypot(foe.x - p.x, foe.y - p.y) < 95
          ? (p.y < foe.y ? -120 : 120) : 0;
        moveToward(p, goalX, PITCH.y + PITCH.h / 2 + dodge, base * 1.02, dt);
        p.think = (p.think || 0) - dt;
        const range = Math.abs(goalX - p.x);
        if (p.think <= 0) {
          p.think = 0.55 + Math.random() * 0.5;
          if (range < 300 && Math.random() < 0.72) act.shoot(p, 0.45 + Math.random() * 0.45);
          else if (foe && Math.hypot(foe.x - p.x, foe.y - p.y) < 105 && Math.random() < 0.75) act.pass(p, false);
        }
        continue;
      }
      if (hasBall) {
        // Support: hold shape, slide toward the ball, forwards stretch the line.
        const home = homeSpot(p, dir);
        const stretch = p.role === 'FW' ? dir * 90 : p.role === 'MF' ? dir * 45 : 0;
        moveToward(p, home.x + stretch + (ball.x - home.x) * 0.16,
          home.y + (ball.y - home.y) * 0.22, base, dt);
      } else if (pressers.includes(p) && ball.owner) {
        // Press the carrier, aiming slightly goal-side to force a mistake.
        moveToward(p, ball.x - dir * -14, ball.y, base * 1.13, dt);
        if (team === 1 && Math.hypot(p.x - ball.x, p.y - ball.y) < 30 && p.cooldown <= 0) {
          act.tackle(p);
        }
      } else if (!ball.owner && pressers[0] === p) {
        moveToward(p, ball.x, ball.y, base * 1.1, dt); // chase the loose ball
      } else {
        // Compact block: shape shifts with the ball so passing lanes close.
        const home = homeSpot(p, dir);
        moveToward(p, home.x + (ball.x - (PITCH.x + PITCH.w / 2)) * 0.20,
          home.y + (ball.y - home.y) * 0.30, base * 0.96, dt);
      }
      p.stamina = Math.min(1, p.stamina + dt * 0.05);
    }
  }
}

function goalkeeper(state, p, ownGoalX, dir, dt, act) {
  const ball = state.ball;
  const midY = PITCH.y + PITCH.h / 2;
  if (ball.owner === p) {
    p.think = (p.think || 0) - dt;
    moveToward(p, ownGoalX + dir * 46, midY, 120, dt);
    if (p.think <= 0) { p.think = 1.2; act.pass(p, true); } // long clearance upfield
    return;
  }
  // Track the ball's angle, stepping out as it nears, ready to dive.
  const danger = Math.max(0, 1 - Math.abs(ball.x - ownGoalX) / 420);
  const tx = ownGoalX + dir * (22 + danger * 38);
  const ty = midY + (ball.y - midY) * (0.32 + danger * 0.42);
  const shotComing = !ball.owner && Math.sign(ball.vx) === -dir && Math.abs(ball.vx) > 260;
  moveToward(p, tx, shotComing ? ball.y : ty, shotComing ? 330 : 205, dt);
  p.dive = shotComing && Math.abs(ball.x - ownGoalX) < 190 ? 0.35 : Math.max(0, p.dive - dt);
}
