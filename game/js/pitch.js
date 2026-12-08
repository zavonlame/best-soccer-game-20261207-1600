// Pitch geometry, markings, goals and the reacting crowd stands.
export const VIEW = { w: 1280, h: 720 };
export const PITCH = { x: 86, y: 118, w: 1108, h: 512 };
export const GOAL = { depth: 34, mouth: 132 };
export const centre = () => ({ x: PITCH.x + PITCH.w / 2, y: PITCH.y + PITCH.h / 2 });

const crowdSeeds = [];
for (let i = 0; i < 900; i++) {
  crowdSeeds.push({
    x: 24 + ((i * 137.5) % 1232),
    row: i % 3,
    top: i % 2 === 0,
    hue: [18, 42, 174, 205, 348, 96][i % 6],
    phase: (i * 0.618) % 6.28,
  });
}

export function drawStadium(ctx, state) {
  ctx.fillStyle = '#0b2438';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // Floodlight glow in the corners.
  for (const [x, y] of [[70, 60], [1210, 60], [70, 680], [1210, 680]]) {
    const g = ctx.createRadialGradient(x, y, 4, x, y, 210);
    g.addColorStop(0, 'rgba(255,236,180,.34)');
    g.addColorStop(1, 'rgba(255,236,180,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 210, y - 210, 420, 420);
  }
  drawCrowd(ctx, state);
  drawPitch(ctx);
  drawGoal(ctx, -1);
  drawGoal(ctx, 1);
}

function drawCrowd(ctx, state) {
  const excite = state.crowdExcite > 0 ? 1 : 0.25;
  for (const fan of crowdSeeds) {
    const baseY = fan.top ? 76 + fan.row * 11 : 648 + fan.row * 11;
    const bounce = Math.abs(Math.sin(state.time * (2 + excite * 5) + fan.phase)) * (2 + excite * 7);
    const flash = state.crowdExcite > 0 && Math.sin(state.time * 14 + fan.phase * 3) > 0.72;
    ctx.fillStyle = flash ? '#fff3b0' : `hsl(${fan.hue} 62% ${44 + fan.row * 7}%)`;
    ctx.beginPath();
    ctx.arc(fan.x, baseY - bounce, 3.1, 0, 6.29);
    ctx.fill();
  }
  // Hand-painted banners along both stands.
  ctx.font = '800 17px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.fillText('★  H A R B O R   C U P  ★', 178, 70);
  ctx.fillStyle = '#8be9dd';
  ctx.fillText('LANTERN LEAGUE · EST. TONIGHT · SING LOUD', 640, 642);
}

function drawPitch(ctx) {
  const { x, y, w, h } = PITCH;
  // Mowing stripes, alternating like a freshly rolled harbour-side pitch.
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = i % 2 ? '#1d7a43' : '#238a4c';
    ctx.fillRect(x + (w / 14) * i, y, w / 14 + 1, h);
  }
  ctx.strokeStyle = 'rgba(255,255,255,.92)';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, 74, 0, 6.29); ctx.stroke();
  spot(ctx, x + w / 2, y + h / 2);
  for (const side of [-1, 1]) {
    const gx = side < 0 ? x : x + w;
    const dir = side < 0 ? 1 : -1;
    box(ctx, gx, dir, 150, 292);           // penalty area
    box(ctx, gx, dir, 58, 168);            // six-yard box
    spot(ctx, gx + dir * 104, y + h / 2);  // penalty spot
    ctx.beginPath();                        // penalty arc
    ctx.arc(gx + dir * 104, y + h / 2, 62, dir > 0 ? -0.93 : 2.21, dir > 0 ? 0.93 : 4.07);
    ctx.stroke();
    for (const cy of [y, y + h]) {          // corner arcs
      ctx.beginPath();
      ctx.arc(gx, cy, 14, 0, 6.29);
      ctx.stroke();
    }
    // Corner flags.
    for (const cy of [y, y + h]) {
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(gx, cy); ctx.lineTo(gx, cy - 20); ctx.stroke();
      ctx.fillStyle = '#ff5d5d';
      ctx.beginPath(); ctx.moveTo(gx, cy - 20); ctx.lineTo(gx + dir * 14, cy - 14); ctx.lineTo(gx, cy - 8); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.lineWidth = 3;
    }
  }
}

function box(ctx, gx, dir, depth, height) {
  const top = PITCH.y + (PITCH.h - height) / 2;
  ctx.strokeRect(dir > 0 ? gx : gx - depth, top, depth, height);
}
function spot(ctx, x, y) {
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x, y, 4, 0, 6.29); ctx.fill();
}

function drawGoal(ctx, side) {
  const gx = side < 0 ? PITCH.x - GOAL.depth : PITCH.x + PITCH.w;
  const top = PITCH.y + (PITCH.h - GOAL.mouth) / 2;
  ctx.fillStyle = 'rgba(235,248,255,.20)';
  ctx.fillRect(gx, top, GOAL.depth, GOAL.mouth);
  ctx.strokeStyle = 'rgba(255,255,255,.45)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(gx + (GOAL.depth / 4) * i, top); ctx.lineTo(gx + (GOAL.depth / 4) * i, top + GOAL.mouth); ctx.stroke();
  }
  for (let i = 1; i < 7; i++) {
    ctx.beginPath(); ctx.moveTo(gx, top + (GOAL.mouth / 7) * i); ctx.lineTo(gx + GOAL.depth, top + (GOAL.mouth / 7) * i); ctx.stroke();
  }
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.strokeRect(gx, top, GOAL.depth, GOAL.mouth);
}
