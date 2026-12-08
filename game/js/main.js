// Lantern League: Harbor Cup — match rules, control and the game loop.
import { PITCH, GOAL, centre, drawStadium } from './pitch.js';
import { TEAMS, makeTeams, placeAtKickoff, drawPlayer } from './players.js';
import { makeBall, strike, stepBall, drawBall } from './ball.js';
import { updateAI, moveToward } from './ai.js';
import { makeInput } from './input.js';
import { sounds } from './audio.js';
import { drawHud } from './hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
document.getElementById('fallback').style.display = 'none';
const input = makeInput(canvas);

const state = {
  teams: makeTeams(), ball: makeBall(), controlled: null,
  score: [0, 0], shots: [0, 0], passes: [0, 0], possession: [0, 0], tackles: 0,
  attackDir: [1, -1], half: 1, matchSeconds: 0, difficulty: 1,
  phase: 'menu', time: 0, charge: 0, banner: null, freeze: 0,
  crowdExcite: 0, pending: null, shotMode: false, lastScorer: -1,
};
state.controlled = state.teams[0][6];
placeAtKickoff(state, 0);
state.ball.owner = state.controlled;

const allPlayers = () => [...state.teams[0], ...state.teams[1]];
const goalMouthY = () => PITCH.y + PITCH.h / 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function banner(title, sub, colour = '#ffd166', seconds = 2.4) {
  state.banner = { title, sub, colour, t: seconds };
}
function freeze(seconds, then) { state.freeze = seconds; state.pending = then; }

function kickoff(team, message) {
  placeAtKickoff(state, team);
  const c = centre();
  state.ball.x = c.x; state.ball.y = c.y; state.ball.z = 0; state.ball.vz = 0;
  state.ball.owner = state.teams[team][6];
  state.ball.lastTouch = team;
  if (team === 0) state.controlled = state.ball.owner;
  else switchControlled();
  if (message) banner(message, `${TEAMS[team].name} to kick off`);
}

function startMatch() {
  state.score = [0, 0]; state.shots = [0, 0]; state.passes = [0, 0];
  state.possession = [0, 0]; state.tackles = 0;
  state.attackDir = [1, -1]; state.half = 1; state.matchSeconds = 0;
  state.phase = 'play'; state.charge = 0;
  for (const p of allPlayers()) p.stamina = 1;
  kickoff(0);
  banner('KICK OFF!', 'Harbor Lanterns vs Ember Rovers');
  sounds.whistle(1); state.crowdExcite = 2;
}

function switchControlled() {
  const outfield = state.teams[0].filter((p) => p.role !== 'GK');
  outfield.sort((a, b) =>
    Math.hypot(a.x - state.ball.x, a.y - state.ball.y) -
    Math.hypot(b.x - state.ball.x, b.y - state.ball.y));
  state.controlled = outfield[0];
}

function passBall(p, through, aimPoint = null) {
  const mates = state.teams[p.team].filter((m) => m !== p);
  let target;
  if (aimPoint) {
    target = mates.sort((a, b) =>
      Math.hypot(a.x - aimPoint.x, a.y - aimPoint.y) -
      Math.hypot(b.x - aimPoint.x, b.y - aimPoint.y))[0];
  } else {
    const dir = state.attackDir[p.team];
    target = mates.sort((a, b) => {
      const score = (m) => {
        const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 1;
        const forward = (dx * dir) / d;
        const facing = (dx * Math.cos(p.face) + dy * Math.sin(p.face)) / d;
        return forward * 1.4 + facing - d / 900;
      };
      return score(b) - score(a);
    })[0];
  }
  const lead = through ? 0.55 : 0.12;
  const tx = target.x + target.vx * lead + (through ? state.attackDir[p.team] * 55 : 0);
  const ty = target.y + target.vy * lead;
  const dist = Math.hypot(tx - state.ball.x, ty - state.ball.y);
  strike(state.ball, Math.atan2(ty - state.ball.y, tx - state.ball.x),
    clamp(dist * 2.1, 260, through ? 640 : 540), through ? 55 : 0, p.team);
  state.passes[p.team]++;
  if (p.team === 0) state.controlled = target;
  sounds.pass();
}

function shootBall(p, power) {
  const dir = state.attackDir[p.team];
  const gx = dir > 0 ? PITCH.x + PITCH.w + 18 : PITCH.x - 18;
  const aimY = goalMouthY() + clamp((p.y - goalMouthY()) * -0.35, -46, 46)
    + (Math.random() - 0.5) * power * 34;
  strike(state.ball, Math.atan2(aimY - state.ball.y, gx - state.ball.x),
    430 + power * 520, 90 + power * 240, p.team);
  state.shots[p.team]++;
  sounds.kick(power);
}

function tackle(p) {
  const owner = state.ball.owner;
  if (!owner || owner.team === p.team) return;
  p.cooldown = 0.9;
  const dist = Math.hypot(p.x - owner.x, p.y - owner.y);
  if (dist > 42) { moveToward(p, owner.x, owner.y, 300, 0.12); return; }
  sounds.tackle();
  if (Math.random() < 0.62) {
    state.ball.owner = p; state.ball.lastTouch = p.team;
    if (p.team === 0) { state.tackles++; state.controlled = p; }
    banner('BALL WON!', `${TEAMS[p.team].name} press pays off`, '#5eead4', 1.1);
  } else if (Math.random() < 0.4) {
    awardSetPiece(owner.team, owner.x, owner.y, 'FOUL!', `Free kick to ${TEAMS[owner.team].name}`);
    sounds.whistle(1);
  } else {
    owner.vx += state.attackDir[owner.team] * 60; // shrugged off, play on
  }
}

function awardSetPiece(team, x, y, title, sub) {
  const taker = state.teams[team]
    .filter((p) => p.role !== 'GK')
    .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  state.ball.x = clamp(x, PITCH.x + 8, PITCH.x + PITCH.w - 8);
  state.ball.y = clamp(y, PITCH.y + 8, PITCH.y + PITCH.h - 8);
  state.ball.z = 0; state.ball.vx = 0; state.ball.vy = 0; state.ball.vz = 0;
  taker.x = state.ball.x - state.attackDir[team] * 20;
  taker.y = state.ball.y;
  state.ball.owner = taker; state.ball.lastTouch = team;
  if (team === 0) state.controlled = taker; else switchControlled();
  banner(title, sub, '#cfe8ff', 1.5);
  freeze(1.1, null);
}

function onGoal(scoringTeam) {
  state.score[scoringTeam]++;
  state.lastScorer = scoringTeam;
  state.crowdExcite = 4;
  banner(scoringTeam === 0 ? 'GOAL! LANTERNS!' : 'GOAL — EMBER ROVERS',
    `${TEAMS[0].short} ${state.score[0]} — ${state.score[1]} ${TEAMS[1].short} · the harbor crowd erupts!`,
    scoringTeam === 0 ? '#5eead4' : '#ffb4a2', 2.8);
  if (scoringTeam === 0) sounds.cheer(); else sounds.groan();
  sounds.whistle(1);
  freeze(2.8, () => kickoff(1 - scoringTeam));
}

function checkBoundaries() {
  const b = state.ball;
  if (b.owner) return;
  const inMouth = Math.abs(b.y - goalMouthY()) < GOAL.mouth / 2 && b.z < 78;
  if (b.x < PITCH.x - 6 && inMouth) return onGoal(state.attackDir[0] < 0 ? 0 : 1);
  if (b.x > PITCH.x + PITCH.w + 6 && inMouth) return onGoal(state.attackDir[0] > 0 ? 0 : 1);
  // Woodwork: shots clipping a post bounce back into play.
  for (const gx of [PITCH.x, PITCH.x + PITCH.w]) {
    for (const py of [goalMouthY() - GOAL.mouth / 2, goalMouthY() + GOAL.mouth / 2]) {
      if (Math.hypot(b.x - gx, b.y - py) < 13 && Math.abs(b.vx) > 180) {
        b.vx *= -0.55; b.vy += (b.y < py ? -90 : 90); sounds.post();
        banner('OFF THE POST!', 'So close — the crowd gasps', '#ffd166', 1.2);
        return;
      }
    }
  }
  if (b.y < PITCH.y - 4 || b.y > PITCH.y + PITCH.h + 4) {
    const team = 1 - b.lastTouch;
    awardSetPiece(team, b.x, b.y < PITCH.y ? PITCH.y + 10 : PITCH.y + PITCH.h - 10,
      'THROW-IN', `${TEAMS[team].name} ball`);
  } else if (b.x < PITCH.x - 10 || b.x > PITCH.x + PITCH.w + 10) {
    const leftSide = b.x < PITCH.x;
    const defending = (state.attackDir[0] > 0) === leftSide ? 0 : 1;
    if (b.lastTouch === defending) {
      awardSetPiece(1 - defending, leftSide ? PITCH.x + 16 : PITCH.x + PITCH.w - 16,
        b.y < goalMouthY() ? PITCH.y + 16 : PITCH.y + PITCH.h - 16,
        'CORNER!', `${TEAMS[1 - defending].name} swing it in`);
    } else {
      const gk = state.teams[defending][0];
      awardSetPiece(defending, gk.x + state.attackDir[defending] * 60, goalMouthY(),
        'GOAL KICK', `${TEAMS[defending].name} restart`);
    }
  }
}

function collectBall() {
  const b = state.ball;
  if (b.owner || b.z > 46) return;
  const speed = Math.hypot(b.vx, b.vy);
  for (const p of allPlayers()) {
    if (Math.hypot(p.x - b.x, p.y - b.y) > (p.role === 'GK' ? 30 : 20)) continue;
    if (speed > 430 && p.role !== 'GK') { // a driven shot deflects off a defender
      b.vx *= -0.35; b.vy += (Math.random() - 0.5) * 260; b.lastTouch = p.team;
      sounds.tackle(); return;
    }
    if (speed > 520 && p.role === 'GK' && Math.random() < 0.45) { // parried!
      b.vx = -b.vx * 0.4; b.vy += (b.y < goalMouthY() ? -1 : 1) * 240;
      b.lastTouch = p.team; banner('SAVED!', 'The keeper palms it away', '#ffd166', 1.2);
      state.crowdExcite = 1.6; sounds.cheer(); return;
    }
    b.owner = p; b.lastTouch = p.team; b.vx = 0; b.vy = 0;
    p.face = Math.atan2(b.vy, b.vx) || p.face;
    if (p.team === 0 && p.role !== 'GK') state.controlled = p;
    if (p.role === 'GK') p.think = 0.9;
    return;
  }
}

function controlPlayer(dt) {
  const p = state.controlled;
  const move = input.moveVector();
  const sprint = (input.keys.has('shift')) && p.stamina > 0.03 && move.active;
  const speed = 196 * p.pace * (sprint ? 1.42 : 1) * (state.ball.owner === p ? 0.94 : 1);
  if (move.active) {
    moveToward(p, p.x + move.x * 90, p.y + move.y * 90, speed, dt);
    p.face = Math.atan2(move.y, move.x);
  } else { p.vx *= 0.82; p.vy *= 0.82; }
  p.stamina = clamp(p.stamina + (sprint ? -dt * 0.30 : dt * 0.11), 0, 1);
  if (input.pressed.has('q') || input.pressed.has('tab')) switchControlled();
  if (state.ball.owner === p) {
    if (input.pressed.has('j')) passBall(p, false);
    if (input.pressed.has('k')) passBall(p, true);
    if (input.mouse.clicked) passBall(p, false, input.mouse);
    const charging = input.keys.has('l') || input.keys.has(' ');
    if (charging) state.charge = clamp(state.charge + dt * 1.5, 0, 1);
    if (!charging && state.charge > 0) { shootBall(p, state.charge); state.charge = 0; }
  } else {
    state.charge = 0;
    if (input.pressed.has('x') || input.pressed.has('j')) tackle(p);
  }
}

function update(dt) {
  state.time += dt;
  state.crowdExcite = Math.max(0, state.crowdExcite - dt);
  if (state.banner) { state.banner.t -= dt; if (state.banner.t <= 0) state.banner = null; }
  if (input.pressed.has('1')) state.difficulty = 0;
  if (input.pressed.has('2')) state.difficulty = 1;
  if (input.pressed.has('3')) state.difficulty = 2;
  if (state.phase === 'menu' || state.phase === 'fulltime') {
    if (input.pressed.has('enter')) startMatch();
    return;
  }
  if (input.pressed.has('p')) state.phase = state.phase === 'paused' ? 'play' : 'paused';
  if (state.phase === 'paused') { if (input.pressed.has('enter')) startMatch(); return; }
  if (state.shotMode) return;
  if (state.freeze > 0) {
    state.freeze -= dt;
    if (state.freeze <= 0 && state.pending) { const f = state.pending; state.pending = null; f(); }
    return;
  }
  state.matchSeconds += dt;
  if (state.ball.owner) state.possession[state.ball.owner.team] += dt;
  if (state.half === 1 && state.matchSeconds >= 90) {
    state.half = 2; state.attackDir = [-1, 1];
    banner('HALF TIME', 'Sides switch — Ember Rovers kick off the second half', '#cfe8ff', 2.6);
    sounds.whistle(2); freeze(2.6, () => kickoff(1));
    return;
  }
  if (state.matchSeconds >= 180) {
    state.phase = 'fulltime'; state.crowdExcite = 4;
    sounds.whistle(3); sounds.cheer();
    return;
  }
  controlPlayer(dt);
  updateAI(state, dt, { pass: passBall, shoot: shootBall, tackle });
  for (const p of allPlayers()) {
    p.x = clamp(p.x + p.vx * dt, PITCH.x - 26, PITCH.x + PITCH.w + 26);
    p.y = clamp(p.y + p.vy * dt, PITCH.y - 16, PITCH.y + PITCH.h + 16);
    // Gentle separation so players never stack into one blob.
    for (const q of allPlayers()) {
      if (q === p) continue;
      const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy);
      if (d > 0 && d < 24) { p.x += (dx / d) * (24 - d) * 0.4; p.y += (dy / d) * (24 - d) * 0.4; }
    }
  }
  stepBall(state.ball, dt);
  collectBall();
  checkBoundaries();
}

function draw() {
  drawStadium(ctx, state);
  const sorted = allPlayers().sort((a, b) => a.y - b.y);
  for (const p of sorted) drawPlayer(ctx, p, state);
  drawBall(ctx, state.ball);
  drawHud(ctx, state);
}

// Deterministic scenes for the maker's screenshots (?shot=play|goal|attack|fulltime).
function setupShot(kind) {
  state.shotMode = true; state.phase = 'play'; state.difficulty = 1;
  const put = (team, i, fx, fy) => {
    const p = state.teams[team][i];
    p.x = PITCH.x + fx * PITCH.w; p.y = PITCH.y + fy * PITCH.h;
    p.face = team === 0 ? 0 : Math.PI; p.vx = 0; p.vy = 0;
    return p;
  };
  const spread = () => {
    [[0.04, .5], [.18, .22], [.15, .5], [.18, .78], [.38, .3], [.42, .68], [.55, .46]]
      .forEach(([fx, fy], i) => put(0, i, fx, fy));
    [[0.96, .5], [.82, .24], [.85, .52], [.82, .76], [.64, .34], [.60, .66], [.48, .56]]
      .forEach(([fx, fy], i) => put(1, i, fx, fy));
  };
  spread();
  if (kind === 'play') {
    state.score = [1, 1]; state.matchSeconds = 68; state.half = 1;
    state.controlled = state.teams[0][6];
    state.ball.owner = state.controlled;
    state.ball.x = state.controlled.x + 20; state.ball.y = state.controlled.y;
    state.controlled.stamina = 0.78;
  } else if (kind === 'goal') {
    state.score = [2, 1]; state.matchSeconds = 134; state.half = 2;
    state.attackDir = [1, -1];
    state.ball.owner = null;
    state.ball.x = PITCH.x + PITCH.w + 20; state.ball.y = goalMouthY() - 24; state.ball.z = 18;
    put(0, 6, 0.86, 0.42); put(0, 5, 0.80, 0.60); put(1, 0, 0.94, 0.58);
    state.controlled = state.teams[0][6]; state.crowdExcite = 4;
    banner('GOAL! LANTERNS!', 'LAN 2 — 1 EMB · the harbor crowd erupts!', '#5eead4', 99);
  } else if (kind === 'attack') {
    state.score = [1, 0]; state.matchSeconds = 116; state.half = 2;
    state.ball.owner = null;
    state.ball.x = PITCH.x + PITCH.w * 0.84; state.ball.y = goalMouthY() - 40;
    state.ball.z = 52; state.ball.vx = 620; state.ball.vy = 60;
    put(0, 6, 0.76, 0.40); put(1, 0, 0.95, 0.44); put(1, 2, 0.86, 0.62);
    state.teams[1][0].dive = 0.3;
    state.controlled = state.teams[0][6];
    state.controlled.stamina = 0.62; state.charge = 0.72;
    banner('THE SHOT RISES!', 'Charged strike · keeper at full stretch', '#ffd166', 99);
  } else if (kind === 'fulltime') {
    state.phase = 'fulltime'; state.score = [3, 2]; state.matchSeconds = 180; state.half = 2;
    state.shots = [11, 8]; state.passes = [96, 84]; state.possession = [102, 78]; state.tackles = 9;
    state.ball.owner = null; state.ball.x = centre().x; state.ball.y = centre().y;
    state.crowdExcite = 4;
  }
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) setupShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
