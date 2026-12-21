// Painting the one room. Everything is drawn with canvas paths — stone,
// sea, stove, cat, locks — so the screenshots are the game's own code and
// the game loads nothing. Layout constants and hit-tests live here too, so
// what you see is exactly what you can click.
import { CONTENT, COURSES, DIAL_SYMBOLS, HOTSPOTS, ITEMS, VIEW } from './config.js';
import { currentCourse, objective, score } from './world.js';

export const INV = { x: 18, y: 630, slot: 66, gap: 6 };
export const TOP_BUTTONS = [
  { id: 'hint', label: 'HINT', x: 1052, y: 10, w: 64, h: 36 },
  { id: 'mute', label: 'SOUND', x: 1124, y: 10, w: 72, h: 36 },
  { id: 'restart', label: 'RESTART', x: 1204, y: 10, w: 66, h: 36 },
];

const INK = '#2b2118';
const PAPER = '#f6ecd7';
const GOLD = '#d9a441';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function fill(ctx, color, x, y, w, h, r = 0) {
  ctx.fillStyle = color;
  if (r) { rr(ctx, x, y, w, h, r); ctx.fill(); } else ctx.fillRect(x, y, w, h);
}
function text(ctx, s, x, y, size = 14, color = INK, align = 'left', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
function wrap(ctx, s, x, y, maxW, size = 15, color = INK, lineH = 20, align = 'left') {
  ctx.font = `600 ${size}px Georgia, serif`;
  const words = s.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxW && line) {
      text(ctx, line, x, yy, size, color, align);
      yy += lineH;
      line = word;
    } else line = trial;
  }
  if (line) text(ctx, line, x, yy, size, color, align);
  return yy + lineH;
}
function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
function line(ctx, x1, y1, x2, y2, color, w = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// Little painted glyphs for the dial and the spice jars.
export function drawSymbol(ctx, symbol, x, y, s, color) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, s / 7);
  ctx.lineCap = 'round';
  if (symbol === 'wave') {
    ctx.beginPath();
    for (let i = 0; i <= 24; i += 1) {
      const px = x - s / 2 + (s * i) / 24;
      const py = y + Math.sin((i / 24) * Math.PI * 2) * s * 0.18;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else if (symbol === 'gull') {
    ctx.beginPath();
    ctx.arc(x - s * 0.22, y + s * 0.1, s * 0.24, Math.PI * 1.05, Math.PI * 1.95);
    ctx.arc(x + s * 0.22, y + s * 0.1, s * 0.24, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
  } else if (symbol === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 ? s * 0.2 : s * 0.48;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (symbol === 'moon') {
    ctx.beginPath();
    ctx.arc(x, y, s * 0.42, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(x + s * 0.24, y, s * 0.34, Math.PI * 1.55, Math.PI * 0.45, true);
    ctx.closePath();
    ctx.fill();
  } else if (symbol === 'shell') {
    ctx.beginPath();
    ctx.arc(x, y + s * 0.28, s * 0.44, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    for (let i = -2; i <= 2; i += 1) line(ctx, x, y + s * 0.28, x + i * s * 0.2, y - s * 0.12, 'rgba(255,248,234,0.85)', 2);
  } else { // anchor
    circle(ctx, x, y - s * 0.34, s * 0.13, color);
    line(ctx, x, y - s * 0.22, x, y + s * 0.4, color, s / 7);
    line(ctx, x - s * 0.3, y - s * 0.05, x + s * 0.3, y - s * 0.05, color, s / 7);
    ctx.beginPath();
    ctx.arc(x, y + s * 0.05, s * 0.38, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
}

function drawItemIcon(ctx, id, x, y, s) {
  const hue = ITEMS[id].hue;
  ctx.save();
  ctx.translate(x, y);
  if (id === 'tomato' || id === 'onion' || id === 'lemon') {
    circle(ctx, 0, 2, s * 0.34, hue);
    line(ctx, 0, -s * 0.3, 3, -s * 0.44, '#3f7a34', 3);
  } else if (id === 'eggs') {
    [-0.22, 0, 0.22].forEach((o) => { ctx.fillStyle = hue; ctx.beginPath(); ctx.ellipse(o * s, 2, s * 0.17, s * 0.24, 0, 0, Math.PI * 2); ctx.fill(); });
  } else if (id === 'cheese') {
    ctx.fillStyle = hue;
    ctx.beginPath(); ctx.moveTo(-s * 0.4, s * 0.25); ctx.lineTo(s * 0.4, s * 0.25); ctx.lineTo(s * 0.4, -s * 0.3); ctx.closePath(); ctx.fill();
    circle(ctx, s * 0.15, s * 0.05, s * 0.08, '#d99a1f');
  } else if (id === 'milk') {
    fill(ctx, hue, -s * 0.18, -s * 0.2, s * 0.36, s * 0.55, 4);
    fill(ctx, '#b03a2e', -s * 0.12, -s * 0.38, s * 0.24, s * 0.18, 3);
  } else if (id === 'brasskey') {
    ctx.strokeStyle = hue; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-s * 0.2, 0, s * 0.2, 0, Math.PI * 2); ctx.stroke();
    line(ctx, -s * 0.02, 0, s * 0.42, 0, hue, 5);
    line(ctx, s * 0.3, 0, s * 0.3, s * 0.22, hue, 5);
    line(ctx, s * 0.42, 0, s * 0.42, s * 0.3, hue, 5);
  } else if (id === 'screwdriver') {
    line(ctx, -s * 0.42, s * 0.3, s * 0.05, -s * 0.16, '#c8ccd2', 5);
    line(ctx, s * 0.05, -s * 0.16, s * 0.4, -s * 0.42, hue, 11);
  } else if (id === 'crank') {
    line(ctx, -s * 0.35, s * 0.3, s * 0.1, s * 0.3, hue, 6);
    line(ctx, s * 0.1, s * 0.3, s * 0.1, -s * 0.25, hue, 6);
    circle(ctx, s * 0.1, -s * 0.32, s * 0.14, '#a9743f');
  } else if (id === 'matches') {
    fill(ctx, '#c98d4e', -s * 0.38, -s * 0.18, s * 0.76, s * 0.4, 3);
    fill(ctx, hue, -s * 0.38, -s * 0.18, s * 0.76, s * 0.12, 3);
  } else if (id === 'mint') {
    line(ctx, 0, s * 0.4, 0, -s * 0.35, '#2e7a3a', 3);
    [-0.25, 0, 0.25].forEach((o, i) => { ctx.fillStyle = hue; ctx.beginPath(); ctx.ellipse(o * s, -s * (0.1 + i * 0.14), s * 0.2, s * 0.1, o, 0, Math.PI * 2); ctx.fill(); });
  } else if (id === 'spoon') {
    line(ctx, -s * 0.3, s * 0.42, s * 0.18, -s * 0.12, hue, 6);
    ctx.fillStyle = hue; ctx.beginPath(); ctx.ellipse(s * 0.28, -s * 0.24, s * 0.17, s * 0.24, 0.7, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'bread') {
    ctx.fillStyle = hue; ctx.beginPath(); ctx.ellipse(0, 2, s * 0.42, s * 0.26, 0, 0, Math.PI * 2); ctx.fill();
    line(ctx, -s * 0.2, -s * 0.12, -s * 0.05, s * 0.02, '#a9743f', 2.5);
    line(ctx, s * 0.05, -s * 0.16, s * 0.2, -s * 0.02, '#a9743f', 2.5);
  } else { // butter, stock, sugar: a neat block or jar
    fill(ctx, hue, -s * 0.34, -s * 0.22, s * 0.68, s * 0.48, 5);
    fill(ctx, 'rgba(0,0,0,0.16)', -s * 0.34, -s * 0.22, s * 0.68, s * 0.13, 5);
  }
  ctx.restore();
}

function drawRoom(ctx, w, t) {
  // Wall and floor
  const wall = ctx.createLinearGradient(0, 56, 0, 470);
  wall.addColorStop(0, '#8a6f52');
  wall.addColorStop(1, '#6e563d');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 56, VIEW.width, 420);
  ctx.strokeStyle = 'rgba(43,33,24,0.18)';
  ctx.lineWidth = 1.5;
  for (let y = 92; y < 470; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW.width, y); ctx.stroke(); }
  for (let row = 0; row < 11; row += 1) {
    for (let x = (row % 2) * 60; x < VIEW.width; x += 120) {
      ctx.beginPath(); ctx.moveTo(x, 56 + row * 36); ctx.lineTo(x, 92 + row * 36); ctx.stroke();
    }
  }
  const floor = ctx.createLinearGradient(0, 470, 0, 604);
  floor.addColorStop(0, '#7a5a38');
  floor.addColorStop(1, '#543d24');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 470, VIEW.width, 134);
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  for (let x = 0; x < VIEW.width; x += 92) { ctx.beginPath(); ctx.moveTo(x, 470); ctx.lineTo(x - 30, 604); ctx.stroke(); }
  fill(ctx, '#4c3a26', 0, 462, VIEW.width, 10);
  // Rug
  ctx.fillStyle = '#7e3b34';
  ctx.beginPath(); ctx.ellipse(700, 566, 300, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(700, 566, 272, 26, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(246,236,215,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(700, 566, 210, 18, 0, 0, Math.PI * 2); ctx.stroke();

  drawWindow(ctx, w, t);
  drawWallThings(ctx, w, t);
  drawFurniture(ctx, w, t);
  drawDoor(ctx, w, t);
  drawCat(ctx, w, t);

  // Lamp glow over the table
  const glow = ctx.createRadialGradient(632, 130, 10, 632, 130, 430);
  glow.addColorStop(0, 'rgba(255,214,140,0.34)');
  glow.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(180, 56, 920, 548);
}

function drawWindow(ctx, w, t) {
  const x = 64; const y = 92; const ww = 196; const hh = 252;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + hh);
  ctx.lineTo(x, y + 70);
  ctx.quadraticCurveTo(x + ww / 2, y - 46, x + ww, y + 70);
  ctx.lineTo(x + ww, y + hh);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + hh);
  sky.addColorStop(0, '#22364e');
  sky.addColorStop(0.55, '#3d5a73');
  sky.addColorStop(1, '#7d94a3');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y - 40, ww, hh + 40);
  circle(ctx, x + 146, y + 52, 17, '#f2e7c9'); // moon
  circle(ctx, x + 138, y + 46, 15, '#2c435c');
  // The sea, rising as the tide timer runs down.
  const risen = 1 - w.timeLeft / 480;
  const seaY = y + hh - 34 - risen * 118;
  const sea = ctx.createLinearGradient(0, seaY, 0, y + hh);
  sea.addColorStop(0, '#2e6f79');
  sea.addColorStop(1, '#173f4d');
  ctx.fillStyle = sea;
  ctx.beginPath();
  ctx.moveTo(x, y + hh);
  for (let i = 0; i <= 20; i += 1) {
    ctx.lineTo(x + (ww * i) / 20, seaY + Math.sin(t * 1.7 + i * 1.1) * 4);
  }
  ctx.lineTo(x + ww, y + hh);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(246,236,215,0.75)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i <= 20; i += 1) {
    const px = x + (ww * i) / 20;
    const py = seaY + Math.sin(t * 1.7 + i * 1.1) * 4;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  // Rocks and foam
  ctx.fillStyle = '#2c2c30';
  ctx.beginPath(); ctx.ellipse(x + 42, y + hh - 8, 52, 20, 0, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 164, y + hh - 4, 44, 16, 0, Math.PI, 0); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#3d2c1c';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x, y + hh); ctx.lineTo(x, y + 70);
  ctx.quadraticCurveTo(x + ww / 2, y - 46, x + ww, y + 70);
  ctx.lineTo(x + ww, y + hh);
  ctx.stroke();
  line(ctx, x + ww / 2, y + 6, x + ww / 2, y + hh, '#3d2c1c', 6);
  line(ctx, x, y + 150, x + ww, y + 150, '#3d2c1c', 6);
  fill(ctx, '#543d24', x - 10, y + hh, ww + 20, 12, 3);
  // Mint plant on the sill
  fill(ctx, '#a8542f', 212, 322, 34, 28, 4);
  for (let i = 0; i < (w.taken.has('mint') ? 4 : 8); i += 1) {
    const a = -Math.PI / 2 + (i - 3.5) * 0.32;
    const lx = 229 + Math.cos(a) * 26;
    const ly = 322 + Math.sin(a) * 26;
    line(ctx, 229, 324, lx, ly, '#2e7a3a', 2.5);
    ctx.fillStyle = '#3f9e4d';
    ctx.beginPath(); ctx.ellipse(lx, ly, 9, 5, a, 0, Math.PI * 2); ctx.fill();
  }
}

function drawWallThings(ctx, w, t) {
  // Clock, stopped at 6:17
  circle(ctx, 338, 126, 46, '#3d2c1c');
  circle(ctx, 338, 126, 40, PAPER);
  for (let i = 0; i < 12; i += 1) {
    const a = (i * Math.PI) / 6;
    line(ctx, 338 + Math.cos(a) * 33, 126 + Math.sin(a) * 33, 338 + Math.cos(a) * 37, 126 + Math.sin(a) * 37, INK, 2);
  }
  const hourA = ((6 + 17 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (17 / 60) * Math.PI * 2 - Math.PI / 2;
  line(ctx, 338, 126, 338 + Math.cos(hourA) * 21, 126 + Math.sin(hourA) * 21, INK, 5);
  line(ctx, 338, 126, 338 + Math.cos(minA) * 31, 126 + Math.sin(minA) * 31, INK, 3.5);
  circle(ctx, 338, 126, 4, '#b03a2e');
  text(ctx, '6:17', 338, 186, 13, PAPER, 'center', '700');

  // Tide chart
  fill(ctx, PAPER, 408, 88, 156, 118, 3);
  text(ctx, 'TIDES', 486, 104, 14, INK, 'center', '700');
  ctx.strokeStyle = '#2e6f79'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= 24; i += 1) {
    const px = 420 + i * 5.6;
    const py = 150 - Math.sin((i / 24) * Math.PI * 2) * 26;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  line(ctx, 420, 150, 556, 150, 'rgba(43,33,24,0.4)', 1.5);
  text(ctx, 'low 05:40', 448, 190, 11, INK, 'center');
  text(ctx, 'high 11:58', 526, 190, 11, INK, 'center');
  drawSymbol(ctx, 'wave', 434, 122, 20, '#8a6d3b');
  drawSymbol(ctx, 'gull', 462, 122, 20, '#8a6d3b');
  drawSymbol(ctx, 'star', 490, 122, 18, '#8a6d3b');

  // Calendar
  fill(ctx, PAPER, 584, 88, 78, 100, 3);
  fill(ctx, '#b03a2e', 584, 88, 78, 24, 3);
  text(ctx, 'DEC', 623, 100, 14, '#fff', 'center', '700');
  text(ctx, '23', 623, 140, 40, INK, 'center', '700');
  ctx.strokeStyle = '#b03a2e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(623, 140, 30, 26, -0.1, 0, Math.PI * 2); ctx.stroke();
  text(ctx, 'supper first', 623, 176, 10.5, INK, 'center');

  // Recipe card
  fill(ctx, '#fbf3df', 680, 92, 118, 132, 3);
  circle(ctx, 739, 100, 5, '#b03a2e');
  text(ctx, 'SUPPER', 739, 118, 14, INK, 'center', '700');
  COURSES.forEach((c, i) => {
    const done = w.served.includes(c.id);
    const y = 142 + i * 26;
    text(ctx, done ? '✓' : `${i + 1}.`, 690, y, 14, done ? '#2e7a3a' : INK, 'left', '700');
    text(ctx, c.name.split('— ')[1], 708, y, 12, done ? '#2e7a3a' : INK);
  });
  text(ctx, 'in order!', 739, 212, 11, '#b03a2e', 'center', '700');

  // Spice shelf with six symbol jars
  fill(ctx, '#543d24', 414, 304, 316, 10, 2);
  DIAL_SYMBOLS.forEach((symbol, i) => {
    const jx = 428 + i * 50;
    if (symbol === 'star' && w.taken.has('sugar')) {
      text(ctx, '·', jx + 19, 282, 16, PAPER, 'center');
      return;
    }
    fill(ctx, 'rgba(238,243,246,0.88)', jx, 252, 38, 52, 6);
    fill(ctx, ['#b03a2e', '#2e6f79', '#f2d06b', '#5b4a8a', '#d98a4b', '#3f9e4d'][i], jx + 3, 272, 32, 29, 4);
    fill(ctx, '#8a6d3b', jx + 2, 244, 34, 10, 3);
    drawSymbol(ctx, symbol, jx + 19, 286, 22, '#fff8ea');
    text(ctx, symbol.toUpperCase(), jx + 19, 320, 9.5, PAPER, 'center', '700');
  });

  // Hanging pans
  line(ctx, 238, 258, 388, 258, '#2c2c30', 5);
  [268, 318, 362].forEach((px, i) => {
    line(ctx, px, 258, px, 276, '#2c2c30', 3);
    circle(ctx, px, 300 - i * 4, 24 - i * 3, '#b87333');
    circle(ctx, px, 300 - i * 4, 17 - i * 3, '#d98a4b');
  });

  // Lamp, hung in the gap between recipe card and hatch
  line(ctx, 806, 56, 806, 92, '#2c2c30', 3);
  ctx.fillStyle = '#2e6f79';
  ctx.beginPath(); ctx.moveTo(784, 120); ctx.lineTo(828, 120); ctx.lineTo(816, 90); ctx.lineTo(796, 90); ctx.closePath(); ctx.fill();
  circle(ctx, 806, 126, 8, '#ffd98c');

  // Coat hooks + oilskin
  fill(ctx, '#543d24', 1000, 128, 44, 120, 4);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.moveTo(1012, 146); ctx.lineTo(1034, 146); ctx.lineTo(1040, 238); ctx.lineTo(1006, 238);
  ctx.closePath(); ctx.fill();
  fill(ctx, 'rgba(0,0,0,0.15)', 1020, 146, 5, 92);
  // First-aid tin
  fill(ctx, '#e8e2d4', 1012, 300, 34, 64, 4);
  fill(ctx, '#b03a2e', 1024, 316, 10, 30);
  fill(ctx, '#b03a2e', 1016, 326, 26, 10);
}

function drawFurniture(ctx, w, t) {
  // Icebox fridge
  fill(ctx, '#cfd8dc', 56, 372, 138, 208, 10);
  fill(ctx, '#b9c6cc', 56, 372, 138, 54, 10);
  line(ctx, 56, 426, 194, 426, '#8fa3ab', 3);
  fill(ctx, '#5d6d74', 178, 388, 7, 30, 3);
  fill(ctx, '#5d6d74', 178, 444, 7, 44, 3);
  fill(ctx, PAPER, 74, 446, 72, 88, 2);
  text(ctx, 'LIST', 110, 460, 11, INK, 'center', '700');
  ['tomatoes', 'eggs', 'cheese', 'milk', 'butter'].forEach((s, i) => text(ctx, `· ${s}`, 82, 478 + i * 12, 10.5, INK));
  if (w.chilled) text(ctx, 'posset chilling!', 125, 562, 12, '#2e6f79', 'center', '700');

  // Coal stove, pot and pan
  fill(ctx, '#26262a', 228, 404, 204, 176, 8);
  fill(ctx, '#17171a', 228, 404, 204, 20, 8);
  fill(ctx, '#101013', 268, 470, 124, 78, 40);
  if (w.stoveLit) {
    const flick = 0.85 + Math.sin(t * 9) * 0.15;
    circle(ctx, 330, 512, 30 * flick, '#e06a1f');
    circle(ctx, 330, 516, 19 * flick, '#f2a541');
    circle(ctx, 330, 520, 10 * flick, '#ffd98c');
  } else {
    circle(ctx, 306, 522, 15, '#3a3a40');
    circle(ctx, 336, 528, 17, '#2c2c30');
    circle(ctx, 358, 518, 13, '#3a3a40');
  }
  line(ctx, 300, 404, 300, 330, '#26262a', 16); // flue
  const c = currentCourse(w);
  // Pot (soup)
  fill(ctx, '#8d9299', 254, 366, 80, 44, 8);
  const soupIn = c && c.id === 'soup' ? w.inVessel.length : w.served.includes('soup') ? 0 : 0;
  ctx.fillStyle = soupIn ? '#c94f2e' : '#6d7278';
  ctx.beginPath(); ctx.ellipse(294, 368, 38, 9, 0, 0, Math.PI * 2); ctx.fill();
  if (soupIn) {
    circle(ctx, 280, 367, 6, '#d64533');
    circle(ctx, 306, 369, 5, '#e8b04b');
  }
  line(ctx, 246, 380, 254, 380, '#5d6167', 6);
  line(ctx, 334, 380, 342, 380, '#5d6167', 6);
  // Pan (omelette)
  ctx.fillStyle = '#333338';
  ctx.beginPath(); ctx.ellipse(388, 392, 42, 15, 0, 0, Math.PI * 2); ctx.fill();
  if (c && c.id === 'omelette' && w.inVessel.length) {
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.ellipse(388, 390, 34, 11, 0, 0, Math.PI * 2); ctx.fill();
    if (w.inVessel.includes('cheese')) { circle(ctx, 376, 389, 5, '#f0b429'); circle(ctx, 398, 391, 4, '#f0b429'); }
  }
  line(ctx, 428, 392, 458, 384, '#26262a', 8);
  // Flip gauge while the omelette is in the pan
  if (c && c.id === 'omelette' && w.inVessel.length === c.needs.length && w.stirs < 2) {
    fill(ctx, 'rgba(20,16,12,0.82)', 330, 322, 116, 30, 8);
    fill(ctx, '#5d6167', 340, 334, 96, 7, 3);
    fill(ctx, '#3f9e4d', 340 + 96 * 0.42, 334, 96 * 0.16, 7, 3);
    const nx = 340 + 96 * w.needle;
    line(ctx, nx, 328, nx, 346, '#ffd98c', 3);
    text(ctx, 'FLIP in the green!', 388, 322 + 6, 10, '#fff8ea', 'center', '700');
  }
  // Steam over whichever vessel is cooking
  const cooking = c && w.inVessel.length && (c.id === 'posset' || w.stoveLit);
  if (cooking) {
    const vx = c.vessel === 'pot' ? 294 : c.vessel === 'pan' ? 388 : 744;
    const vy = c.vessel === 'jug' ? 296 : 356;
    ctx.strokeStyle = 'rgba(255,248,234,0.65)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      const sx = vx - 18 + i * 18;
      ctx.beginPath();
      for (let k = 0; k <= 8; k += 1) {
        const px = sx + Math.sin(t * 2.6 + i + k * 0.9) * 5;
        const py = vy - k * 7;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  }
  // Coal scuttle
  ctx.fillStyle = '#3a3a40';
  ctx.beginPath(); ctx.moveTo(440, 512); ctx.lineTo(506, 512); ctx.lineTo(494, 580); ctx.lineTo(452, 580); ctx.closePath(); ctx.fill();
  circle(ctx, 462, 508, 13, '#17171a');
  circle(ctx, 486, 504, 15, '#26262a');

  // Sink
  fill(ctx, '#6e563d', 532, 470, 176, 110, 4);
  fill(ctx, '#dfe6ea', 544, 428, 152, 48, 8);
  fill(ctx, '#9fb6bf', 556, 436, 128, 32, 8);
  ctx.strokeStyle = '#8d9299'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(620, 428, 26, Math.PI, Math.PI * 1.85); ctx.stroke();
  line(ctx, 646, 414, 646, 430, '#8d9299', 7);
  if (Math.sin(t * 2) > 0.6) circle(ctx, 646, 446, 3, '#7fb6c9');
  circle(ctx, 566, 458, 13, PAPER);
  circle(ctx, 592, 460, 11, PAPER);
  fill(ctx, '#5d4630', 544, 484, 72, 84, 3);
  fill(ctx, '#5d4630', 624, 484, 72, 84, 3);
  circle(ctx, 610, 526, 5, GOLD);
  circle(ctx, 630, 526, 5, GOLD);

  // Table with checked cloth, jug, serving bowl
  fill(ctx, '#543d24', 548, 396, 236, 14, 3);
  fill(ctx, '#43301d', 562, 410, 14, 66);
  fill(ctx, '#43301d', 756, 410, 14, 66);
  for (let i = 0; i < 8; i += 1) for (let j = 0; j < 2; j += 1) {
    if ((i + j) % 2 === 0) fill(ctx, 'rgba(176,58,46,0.55)', 556 + i * 28, 372 + j * 13, 28, 13);
  }
  fill(ctx, PAPER, 548, 372, 236, 26);
  for (let i = 0; i < 8; i += 1) for (let j = 0; j < 2; j += 1) {
    if ((i + j) % 2 === 0) fill(ctx, 'rgba(176,58,46,0.5)', 548 + i * 29.5, 372 + j * 13, 29.5, 13);
  }
  // Jug (posset)
  ctx.fillStyle = 'rgba(220,236,242,0.85)';
  ctx.beginPath();
  ctx.moveTo(726, 366); ctx.lineTo(726, 322); ctx.quadraticCurveTo(726, 304, 744, 304);
  ctx.quadraticCurveTo(762, 304, 762, 322); ctx.lineTo(762, 366);
  ctx.closePath(); ctx.fill();
  if (c && c.id === 'posset' && w.inVessel.length) {
    fill(ctx, '#f7e8a0', 729, 366 - w.inVessel.length * 9, 30, w.inVessel.length * 9, 3);
  }
  ctx.strokeStyle = '#9fb6bf'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(766, 334, 13, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  circle(ctx, 604, 362, 17, PAPER); // serving bowl
  ctx.fillStyle = '#dfe6ea';
  ctx.beginPath(); ctx.ellipse(604, 360, 17, 6, 0, 0, Math.PI * 2); ctx.fill();
  // Radio on the table's far end
  fill(ctx, '#7a4a2b', 800, 306, 84, 56, 6);
  circle(ctx, 826, 334, 16, '#54331d');
  circle(ctx, 826, 334, 10, '#2c2c30');
  fill(ctx, '#f6ecd7', 850, 316, 26, 16, 2);
  line(ctx, 876, 306, 898, 272, '#8d9299', 2.5);
  circle(ctx, 856, 346, 5, GOLD);
  circle(ctx, 870, 346, 5, GOLD);

  // Drawer unit
  fill(ctx, '#6e563d', 736, 436, 176, 144, 4);
  for (let i = 0; i < 3; i += 1) {
    fill(ctx, '#7d6444', 748, 448 + i * 44, 152, 36, 3);
    circle(ctx, 824, 466 + i * 44, 6, GOLD);
  }
  // Basket
  ctx.fillStyle = '#a9743f';
  ctx.beginPath(); ctx.moveTo(866, 516); ctx.lineTo(970, 516); ctx.lineTo(954, 580); ctx.lineTo(882, 580); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(67,48,29,0.6)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) { ctx.beginPath(); ctx.moveTo(868, 530 + i * 14); ctx.lineTo(968, 530 + i * 14); ctx.stroke(); }
  if (!w.taken.has('onion')) drawItemIcon(ctx, 'onion', 894, 506, 44);
  if (!w.taken.has('lemon')) drawItemIcon(ctx, 'lemon', 928, 502, 44);
  if (!w.taken.has('bread')) drawItemIcon(ctx, 'bread', 954, 510, 44);

  // Serving hatch
  fill(ctx, '#43301d', 824, 104, 168, 156, 6);
  const openAmt = w.dishReady ? 0.92 : 0.62 + Math.sin(t * 0.8) * 0.02;
  fill(ctx, '#1d2733', 838, 118, 140, 104);
  // Keeper silhouette beyond the hatch
  circle(ctx, 908, 168, 26, '#0f161e');
  ctx.fillStyle = '#0f161e';
  ctx.beginPath(); ctx.ellipse(908, 222, 42, 26, 0, Math.PI, 0); ctx.fill();
  fill(ctx, '#0f161e', 878, 128, 60, 14, 6); // keeper's cap
  circle(ctx, 898, 166, 3, '#ffd98c');
  circle(ctx, 918, 166, 3, '#ffd98c');
  fill(ctx, '#8a6d3b', 838, 118, 140 * (1 - openAmt), 104);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2;
  for (let i = 1; i < 5; i += 1) { ctx.beginPath(); ctx.moveTo(838, 118 + i * 21); ctx.lineTo(838 + 140 * (1 - openAmt), 118 + i * 21); ctx.stroke(); }
  fill(ctx, '#6e563d', 830, 222, 156, 12, 3); // hatch shelf / tray
  if (w.dishReady) {
    circle(ctx, 918, 210, 16, PAPER);
    ctx.fillStyle = c && c.id === 'soup' ? '#c94f2e' : c && c.id === 'omelette' ? '#f2c14e' : '#f7e8a0';
    ctx.beginPath(); ctx.ellipse(918, 208, 15, 6, 0, 0, Math.PI * 2); ctx.fill();
    text(ctx, 'SERVE →', 908, 248, 13, GOLD, 'center', '700');
  }
  circle(ctx, 972, 240, 9, GOLD); // bell
  fill(ctx, PAPER, 842, 232, 58, 26, 2);
  text(ctx, '3 courses', 871, 241, 9.5, INK, 'center', '700');
  text(ctx, 'in order!', 871, 252, 9.5, '#b03a2e', 'center', '700');
}

function drawDoor(ctx, w, t) {
  const x = 1046; const y = 78; const ww = 196; const hh = 486;
  fill(ctx, '#3d2c1c', x - 10, y - 10, ww + 20, hh + 12, 6);
  for (let i = 0; i < 4; i += 1) {
    fill(ctx, ['#6b4a2c', '#755231', '#654628', '#70502f'][i], x + i * 49, y, 47, hh);
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) { ctx.beginPath(); ctx.moveTo(x + i * 49, y); ctx.lineTo(x + i * 49, y + hh); ctx.stroke(); }
  [150, 330, 500].forEach((by) => {
    fill(ctx, '#26262a', x, by, ww, 18);
    for (let i = 0; i < 6; i += 1) circle(ctx, x + 18 + i * 34, by + 9, 4, '#4a4a50');
  });
  // Round window in the door, sea beyond
  circle(ctx, x + 52, y + 62, 30, '#2c435c');
  ctx.save();
  ctx.beginPath(); ctx.arc(x + 52, y + 62, 30, 0, Math.PI * 2); ctx.clip();
  fill(ctx, '#2e6f79', x + 22, y + 74, 60, 20);
  ctx.restore();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x + 52, y + 62, 30, 0, Math.PI * 2); ctx.stroke();
  // Handle
  circle(ctx, x + 30, 392, 12, '#26262a');
  ctx.strokeStyle = '#4a4a50'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x + 30, 410, 14, 0, Math.PI); ctx.stroke();

  // Lock 1: padlock on a hasp
  fill(ctx, '#26262a', 1052, 330, 84, 16, 3);
  ctx.strokeStyle = '#c8ccd2'; ctx.lineWidth = 8;
  ctx.beginPath();
  if (w.locks.padlock) ctx.arc(1094, 352, 20, Math.PI * 1.05, Math.PI * 2.15);
  else ctx.arc(1094, 356, 20, Math.PI, 0);
  ctx.stroke();
  fill(ctx, w.locks.padlock ? '#8a6d3b' : GOLD, 1066, 356, 56, 48, 8);
  circle(ctx, 1094, 376, 7, '#3d2c1c');
  fill(ctx, '#3d2c1c', 1091, 376, 6, 14);
  text(ctx, w.locks.padlock ? 'LOCK 1 OPEN' : 'LOCK 1', 1094, 420, 11, w.locks.padlock ? '#7fd08a' : PAPER, 'center', '700');

  // Lock 2: keypad
  fill(ctx, '#26262a', 1150, 196, 76, 108, 8);
  if (!w.keypadCoverOff) {
    fill(ctx, '#4a4a50', 1158, 204, 60, 92, 6);
    [[1166, 212], [1210, 212], [1166, 288], [1210, 288]].forEach(([sx, sy]) => {
      circle(ctx, sx, sy, 5, '#c8ccd2');
      line(ctx, sx - 3, sy, sx + 3, sy, '#5d6167', 2);
    });
    text(ctx, 'KEYPAD', 1188, 244, 12, PAPER, 'center', '700');
    text(ctx, 'screwed shut', 1188, 262, 10, '#c8ccd2', 'center');
  } else {
    fill(ctx, w.locks.keypad ? '#1e4630' : '#10181f', 1158, 204, 60, 26, 4);
    text(ctx, w.locks.keypad ? 'OPEN' : (w.keypadEntry || '····'), 1188, 218, 15, w.locks.keypad ? '#7fd08a' : '#ffd98c', 'center', '700');
    for (let r = 0; r < 3; r += 1) for (let col = 0; col < 3; col += 1) {
      fill(ctx, '#3a3a40', 1160 + col * 20, 238 + r * 20, 16, 16, 3);
      text(ctx, String(r * 3 + col + 1), 1168 + col * 20, 246 + r * 20, 10, PAPER, 'center', '700');
    }
  }
  text(ctx, w.locks.keypad ? 'LOCK 2 OPEN' : 'LOCK 2', 1188, 320, 11, w.locks.keypad ? '#7fd08a' : PAPER, 'center', '700');

  // Lock 3: symbol dial
  circle(ctx, 1184, 448, 46, '#26262a');
  circle(ctx, 1184, 448, 40, '#3a3a40');
  w.dialAt.forEach((n, i) => {
    const dx = 1156 + i * 28;
    fill(ctx, PAPER, dx - 12, 434, 24, 28, 4);
    drawSymbol(ctx, DIAL_SYMBOLS[n], dx, 448, 18, INK);
  });
  if (w.inventory.includes('crank') || w.locks.dial) {
    line(ctx, 1184, 448, 1216, 478, '#c8ccd2', 7);
    circle(ctx, 1220, 482, 9, '#a9743f');
  } else {
    circle(ctx, 1184, 448, 8, '#17171a');
  }
  text(ctx, w.locks.dial ? 'LOCK 3 OPEN' : 'LOCK 3', 1184, 508, 11, w.locks.dial ? '#7fd08a' : PAPER, 'center', '700');
}

function drawCat(ctx, w, t) {
  const breathe = Math.sin(t * 1.6) * 1.6;
  ctx.fillStyle = '#8a8f96';
  ctx.beginPath(); ctx.ellipse(982, 576, 48, 20 + breathe * 0.4, 0, 0, Math.PI * 2); ctx.fill();
  circle(ctx, 942, 564, 17, '#9aa0a6');
  ctx.fillStyle = '#9aa0a6';
  ctx.beginPath(); ctx.moveTo(930, 552); ctx.lineTo(934, 536); ctx.lineTo(944, 550); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(946, 550); ctx.lineTo(954, 537); ctx.lineTo(958, 552); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6d7278'; ctx.lineWidth = 3;
  [962, 980, 998].forEach((sx) => { ctx.beginPath(); ctx.arc(sx, 574, 12, Math.PI * 1.15, Math.PI * 1.7); ctx.stroke(); });
  ctx.strokeStyle = '#8a8f96'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(1026, 580);
  ctx.quadraticCurveTo(1052, 570 + Math.sin(t * 1.3) * 4, 1044, 548);
  ctx.stroke();
  line(ctx, 934, 564, 942, 564, INK, 2.5); // closed eye
  circle(ctx, 938, 572, 2.5, '#c96a7a');
  text(ctx, 'Mackerel', 982, 604 - 6, 11, 'rgba(246,236,215,0.85)', 'center');
}

function drawBanner(ctx, w, muted) {
  fill(ctx, '#241a10', 0, 0, VIEW.width, 56);
  text(ctx, 'SUPPER AT LOW TIDE', 16, 20, 17, GOLD, 'left', '700');
  text(ctx, objective(w), 16, 42, 13.5, PAPER);
  // Tide timer
  const mm = Math.floor(w.timeLeft / 60);
  const ss = Math.floor(w.timeLeft % 60);
  const urgent = w.timeLeft < 90;
  text(ctx, `TIDE ${mm}:${String(ss).padStart(2, '0')}`, 884, 20, 17, urgent ? '#ff8a7a' : PAPER, 'center', '700');
  fill(ctx, '#3a2c1c', 824, 34, 120, 9, 4);
  fill(ctx, urgent ? '#d64533' : '#2e8f9e', 824, 34, 120 * Math.max(0, w.timeLeft / 480), 9, 4);
  // Lock pips
  ['padlock', 'keypad', 'dial'].forEach((k, i) => {
    const x = 966 + i * 28;
    circle(ctx, x, 24, 11, w.locks[k] ? '#2e7a3a' : '#4a3a26');
    text(ctx, w.locks[k] ? '✓' : String(i + 1), x, 25, 12, '#fff8ea', 'center', '700');
  });
  text(ctx, 'locks', 994, 44, 10.5, '#cbb894', 'center');
  TOP_BUTTONS.forEach((b) => {
    fill(ctx, '#3a2c1c', b.x, b.y, b.w, b.h, 7);
    ctx.strokeStyle = 'rgba(217,164,65,0.55)'; ctx.lineWidth = 1.5;
    rr(ctx, b.x, b.y, b.w, b.h, 7); ctx.stroke();
    text(ctx, b.id === 'mute' && muted ? 'MUTED' : b.label, b.x + b.w / 2, b.y + b.h / 2, 11.5, PAPER, 'center', '700');
  });
}

function drawInventory(ctx, w) {
  fill(ctx, '#241a10', 0, 604, VIEW.width, 116);
  text(ctx, 'INVENTORY — select a thing, then click where it belongs', 18, 618, 12, GOLD, 'left', '700');
  text(ctx, `courses served ${w.served.length}/3 · moves ${w.moves} · hints ${w.hintsUsed}`, 1262, 618, 12, '#cbb894', 'right');
  if (!w.inventory.length) text(ctx, 'Your apron pockets are empty. Click the icebox, drawers, basket and shelf to gather supper.', 18, 664, 14, '#cbb894');
  w.inventory.forEach((id, i) => {
    const x = INV.x + i * (INV.slot + INV.gap);
    const y = INV.y;
    fill(ctx, w.selected === id ? '#5a431f' : '#37291a', x, y, INV.slot, INV.slot, 9);
    ctx.strokeStyle = w.selected === id ? GOLD : 'rgba(246,236,215,0.25)';
    ctx.lineWidth = w.selected === id ? 3 : 1.5;
    rr(ctx, x, y, INV.slot, INV.slot, 9); ctx.stroke();
    drawItemIcon(ctx, id, x + INV.slot / 2, y + 24, 40);
    const name = ITEMS[id].name;
    text(ctx, name, x + INV.slot / 2, y + 54, name.length > 11 ? 9.5 : 11, PAPER, 'center', '700');
  });
}

function drawMessage(ctx, w, hoverLabel) {
  if (w.screen !== 'play') return;
  fill(ctx, 'rgba(20,14,8,0.88)', 14, 528, 712, 68, 12);
  ctx.strokeStyle = 'rgba(217,164,65,0.5)'; ctx.lineWidth = 1.5;
  rr(ctx, 14, 528, 712, 68, 12); ctx.stroke();
  wrap(ctx, w.message, 30, 546, 680, 15, '#fff8ea', 20);
  if (hoverLabel) {
    ctx.font = '700 13px Georgia, serif';
    const tw = ctx.measureText(hoverLabel).width + 22;
    fill(ctx, 'rgba(20,14,8,0.92)', 14, 492, tw, 28, 8);
    text(ctx, hoverLabel, 25, 507, 13, GOLD, 'left', '700');
  }
}

/** Button rects for the current overlay, shared by drawing and clicking. */
export function overlayButtons(w) {
  if (!w.overlay) return [];
  if (w.overlay.kind === 'keypad') {
    const btns = [];
    const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'close'];
    labels.forEach((label, i) => {
      btns.push({
        id: label === 'close' ? 'close' : `digit:${label}`,
        label: label === 'close' ? '✕' : label,
        x: 556 + (i % 3) * 62, y: 330 + Math.floor(i / 3) * 58, w: 54, h: 50,
      });
    });
    return btns;
  }
  if (w.overlay.kind === 'dial') {
    const btns = w.dialAt.map((n, i) => ({
      id: `wheel:${i}`, label: DIAL_SYMBOLS[n].toUpperCase(),
      x: 500 + i * 104, y: 300, w: 92, h: 110,
    }));
    btns.push({ id: 'close', label: 'Back to the room', x: 556, y: 448, w: 168, h: 44 });
    return btns;
  }
  return w.overlay.buttons.map((b, i) => ({
    ...b, x: 440, y: 356 + i * 48, w: 400, h: 40,
  }));
}

function drawOverlay(ctx, w) {
  if (!w.overlay) return;
  fill(ctx, 'rgba(12,8,4,0.62)', 0, 56, VIEW.width, 548);
  const btns = overlayButtons(w);
  if (w.overlay.kind === 'keypad') {
    fill(ctx, '#26262a', 520, 150, 240, 430, 16);
    text(ctx, 'KEYPAD — LOCK 2', 640, 184, 17, PAPER, 'center', '700');
    fill(ctx, '#10181f', 556, 208, 168, 52, 8);
    text(ctx, w.keypadEntry.padEnd(4, '·').split('').join(' '), 640, 235, 30, '#ffd98c', 'center', '700');
    text(ctx, 'Four digits: the minute', 640, 282, 13.5, '#c8ccd2', 'center');
    text(ctx, 'the light went out.', 640, 302, 13.5, '#c8ccd2', 'center');
  } else if (w.overlay.kind === 'dial') {
    fill(ctx, '#26262a', 460, 160, 360, 380, 16);
    text(ctx, 'SYMBOL DIAL — LOCK 3', 640, 196, 17, PAPER, 'center', '700');
    text(ctx, 'Click a wheel to turn it.', 640, 224, 13.5, '#c8ccd2', 'center');
    text(ctx, 'Set the spice jars’ order, left to right.', 640, 246, 13.5, '#c8ccd2', 'center');
    w.dialAt.forEach((n, i) => {
      const x = 500 + i * 104;
      fill(ctx, PAPER, x, 300, 92, 110, 10);
      drawSymbol(ctx, DIAL_SYMBOLS[n], x + 46, 344, 52, INK);
      text(ctx, DIAL_SYMBOLS[n].toUpperCase(), x + 46, 388, 13, INK, 'center', '700');
      text(ctx, '▲ turn', x + 46, 286, 11, GOLD, 'center', '700');
    });
  } else {
    const linesH = w.overlay.lines.length;
    fill(ctx, PAPER, 400, 130, 480, 250 + btns.length * 48, 14);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
    rr(ctx, 400, 130, 480, 250 + btns.length * 48, 14); ctx.stroke();
    text(ctx, w.overlay.title, 640, 162, 19, INK, 'center', '700');
    let y = 196;
    w.overlay.lines.forEach((ln) => { y = wrap(ctx, ln, 432, y, 416, 14.5, INK, 20) + 6; });
    void linesH;
  }
  if (w.overlay.kind !== 'dial') {
    btns.forEach((b) => {
      fill(ctx, w.overlay.kind === 'keypad' ? '#3a3a40' : '#6e563d', b.x, b.y, b.w, b.h, 9);
      text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2, w.overlay.kind === 'keypad' ? 20 : 15, '#fff8ea', 'center', '700');
    });
  } else {
    const back = btns[btns.length - 1];
    fill(ctx, '#6e563d', back.x, back.y, back.w, back.h, 9);
    text(ctx, back.label, back.x + back.w / 2, back.y + back.h / 2, 15, '#fff8ea', 'center', '700');
  }
}

function drawEndPanel(ctx, w) {
  fill(ctx, 'rgba(12,8,4,0.66)', 0, 56, VIEW.width, 548);
  fill(ctx, PAPER, 340, 130, 600, 420, 16);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
  rr(ctx, 340, 130, 600, 420, 16); ctx.stroke();
  if (w.screen === 'title') {
    text(ctx, 'SUPPER AT LOW TIDE', 640, 182, 36, INK, 'center', '700');
    text(ctx, 'an escape room in one frame', 640, 216, 16, '#6e563d', 'center');
    let y = 252;
    y = wrap(ctx, 'The pantry door has swollen shut behind you: three locks — a brass padlock, a screwed-shut keypad, a symbol dial with no crank. The keeper is outside. The tide is coming in.', 392, y, 496, 15.5, INK, 22) + 8;
    y = wrap(ctx, 'His note on the serving hatch: feed him three courses, in order, and each course earns what the next lock wants. Every clue is hidden in plain sight.', 392, y, 496, 15.5, INK, 22) + 8;
    y = wrap(ctx, `Click things to examine and gather. Select an ingredient in your inventory, then click where it belongs. ${CONTENT.total} authored units: ${CONTENT.hotspots} hotspots, ${CONTENT.items} carryable things, ${CONTENT.clues} clues, ${CONTENT.recipeSteps} recipe steps, ${CONTENT.locks} locks.`, 392, y, 496, 14.5, '#43301d', 21) + 14;
    fill(ctx, '#6e563d', 500, y, 280, 52, 10);
    text(ctx, '▶  START COOKING  (8:00 tide)', 640, y + 27, 17, '#fff8ea', 'center', '700');
  } else if (w.screen === 'won') {
    text(ctx, 'OUT — AND SUPPER WAS EXCELLENT', 640, 190, 27, '#2e7a3a', 'center', '700');
    let y = 236;
    y = wrap(ctx, 'Soup, omelette, posset; padlock, keypad, dial. The keeper raises his empty bowl like a trophy as the tide takes the pantry step behind you.', 392, y, 496, 15.5, INK, 22) + 10;
    const mm = Math.floor(w.timeLeft / 60); const ss = Math.floor(w.timeLeft % 60);
    text(ctx, `Tide to spare  ${mm}:${String(ss).padStart(2, '0')}   ·   moves ${w.moves}   ·   hints ${w.hintsUsed}   ·   perfect flips ${w.stars}${w.catFed ? '   ·   cat fed ✓' : ''}`, 640, y + 8, 15, INK, 'center');
    text(ctx, `SCORE  ${score(w).toLocaleString('en-US')}`, 640, y + 48, 30, INK, 'center', '700');
    fill(ctx, '#6e563d', 500, y + 84, 280, 52, 10);
    text(ctx, '↻  PLAY AGAIN', 640, y + 111, 17, '#fff8ea', 'center', '700');
  } else if (w.screen === 'lost') {
    text(ctx, 'THE TIDE TAKES SUPPER', 640, 190, 30, '#2e6f79', 'center', '700');
    let y = 240;
    y = wrap(ctx, 'Cold seawater sighs under the door. The keeper hauls you out through the hatch, course by course, and Mackerel judges you from the top of the icebox.', 392, y, 496, 15.5, INK, 22) + 10;
    text(ctx, `Courses served ${w.served.length}/3   ·   locks open ${Object.values(w.locks).filter(Boolean).length}/3   ·   moves ${w.moves}`, 640, y + 8, 15, INK, 'center');
    fill(ctx, '#6e563d', 500, y + 44, 280, 52, 10);
    text(ctx, '↻  TRY AGAIN', 640, y + 71, 17, '#fff8ea', 'center', '700');
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function draw(w, t, hoverLabel, muted) {
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    drawRoom(ctx, w, t);
    // Hover outline on the hotspot under the pointer
    if (hoverLabel && w.screen === 'play' && !w.overlay) {
      const hs = HOTSPOTS.find((h) => h.label === hoverLabel);
      if (hs) {
        ctx.strokeStyle = 'rgba(255,217,140,0.9)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([7, 5]);
        rr(ctx, hs.x, hs.y, hs.w, hs.h, 8);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    drawBanner(ctx, w, muted);
    drawInventory(ctx, w);
    drawMessage(ctx, w, hoverLabel);
    drawOverlay(ctx, w);
    if (w.screen !== 'play') drawEndPanel(ctx, w);
  }
  return { draw };
}

// ---- Hit tests (same geometry as the drawing) ----
export function hotspotAt(x, y) {
  // Small, specific locks and vessels win over the big door/table behind them.
  const order = [...HOTSPOTS].sort((a, b) => a.w * a.h - b.w * b.h);
  for (const hs of order) {
    if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) return hs;
  }
  return null;
}
export function inventoryAt(w, x, y) {
  for (let i = 0; i < w.inventory.length; i += 1) {
    const sx = INV.x + i * (INV.slot + INV.gap);
    if (x >= sx && x <= sx + INV.slot && y >= INV.y && y <= INV.y + INV.slot) return w.inventory[i];
  }
  return null;
}
export function topButtonAt(x, y) {
  return TOP_BUTTONS.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}
export function overlayButtonAt(w, x, y) {
  return overlayButtons(w).find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}
