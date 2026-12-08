// Ball physics: rolling passes, rising shots, bounce and a readable shadow.
export function makeBall() {
  return { x: 640, y: 374, vx: 0, vy: 0, z: 0, vz: 0, spin: 0, owner: null, lastTouch: 0, trail: [] };
}

export function strike(ball, angle, power, lift, by) {
  ball.owner = null;
  ball.vx = Math.cos(angle) * power;
  ball.vy = Math.sin(angle) * power;
  ball.vz = lift;
  ball.lastTouch = by;
}

export function stepBall(ball, dt) {
  if (ball.owner) {
    const o = ball.owner;
    const lead = 17 + Math.hypot(o.vx, o.vy) * 0.045;
    ball.x = o.x + Math.cos(o.face) * lead;
    ball.y = o.y + Math.sin(o.face) * lead;
    ball.vx = o.vx; ball.vy = o.vy; ball.z = 0; ball.vz = 0;
    ball.spin += Math.hypot(o.vx, o.vy) * dt * 0.05;
  } else {
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    ball.z += ball.vz * dt;
    ball.vz -= 620 * dt;
    if (ball.z <= 0) {
      ball.z = 0;
      ball.vz = ball.vz < -130 ? -ball.vz * 0.42 : 0;
      const roll = Math.exp(-1.15 * dt);
      ball.vx *= roll; ball.vy *= roll;
    } else {
      const drag = Math.exp(-0.22 * dt);
      ball.vx *= drag; ball.vy *= drag;
    }
    ball.spin += Math.hypot(ball.vx, ball.vy) * dt * 0.045;
    if (Math.hypot(ball.vx, ball.vy) < 6 && ball.z === 0) { ball.vx = 0; ball.vy = 0; }
  }
  ball.trail.push({ x: ball.x, y: ball.y - ball.z * 0.55 });
  if (ball.trail.length > 14) ball.trail.shift();
}

export function drawBall(ctx, ball) {
  // Motion trail so a struck ball still reads across the pitch.
  ball.trail.forEach((t, i) => {
    ctx.fillStyle = `rgba(255,255,255,${i / ball.trail.length * 0.16})`;
    ctx.beginPath(); ctx.arc(t.x, t.y, 3 + i * 0.35, 0, 6.29); ctx.fill();
  });
  // Ground shadow shrinks and drifts as the shot climbs.
  const lift = Math.min(ball.z, 90);
  ctx.fillStyle = 'rgba(0,0,0,.34)';
  ctx.beginPath();
  ctx.ellipse(ball.x + lift * 0.22, ball.y + 8, 10 - lift * 0.045, 4 - lift * 0.016, 0, 0, 6.29);
  ctx.fill();
  const r = 9 + lift * 0.035;
  const by = ball.y - ball.z * 0.55;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(ball.x, by, r, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#22303c'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#22303c';
  for (let i = 0; i < 5; i++) {
    const a = ball.spin + i * 1.257;
    ctx.beginPath();
    ctx.arc(ball.x + Math.cos(a) * r * 0.58, by + Math.sin(a) * r * 0.58, r * 0.24, 0, 6.29);
    ctx.fill();
  }
  ctx.beginPath(); ctx.arc(ball.x, by, r * 0.3, 0, 6.29); ctx.fill();
}
