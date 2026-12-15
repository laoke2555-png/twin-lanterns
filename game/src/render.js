// All drawing: backdrop, HUD, the twin panels with found-rings, the bottom
// progress bar, and the title / clear / win / time-up overlays.
// Buttons drawn here register their rectangles in `buttons` for input.js.

import { VIEW_W, VIEW_H, PANEL_W, PANEL_H, PANEL_X, PANEL_Y, LEVELS } from './config.js';
import { G, level, remaining, stars } from './state.js';
import { PAINTERS } from './scenes.js';
import { sound } from './audio.js';

export const buttons = [];
const TAU = Math.PI * 2;
const INK = '#f6ecd8';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function text(c, s, x, y, size, fill = INK, align = 'center', weight = 'bold') {
  c.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.fillStyle = fill; c.fillText(s, x, y);
}
function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function backdrop(c) {
  const g = c.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#241b3d');
  g.addColorStop(0.55, '#1b1530');
  g.addColorStop(1, '#14101f');
  c.fillStyle = g;
  c.fillRect(0, 0, VIEW_W, VIEW_H);
  // Faint hanging lanterns along the top edge, echoing the title.
  for (let i = 0; i < 9; i++) {
    const x = 70 + i * 142;
    const y = 14 + Math.sin(i * 1.7) * 5;
    c.strokeStyle = 'rgba(246,236,216,.25)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y); c.stroke();
    c.beginPath(); c.ellipse(x, y + 11, 9, 11, 0, 0, TAU);
    c.fillStyle = i % 2 ? 'rgba(242,165,65,.5)' : 'rgba(232,84,63,.5)';
    c.fill();
  }
}

function button(c, id, x, y, w, h, label, opts = {}) {
  const hover = G.hoverBtn === id;
  c.fillStyle = opts.primary ? (hover ? '#e86a4a' : '#d95436')
    : hover ? 'rgba(246,236,216,.22)' : 'rgba(246,236,216,.12)';
  rr(c, x, y, w, h, 10); c.fill();
  c.strokeStyle = opts.primary ? '#ffb59a' : 'rgba(246,236,216,.45)';
  c.lineWidth = 1.6; rr(c, x, y, w, h, 10); c.stroke();
  text(c, label, x + w / 2, y + h / 2 + 1, opts.size || 19, INK);
  buttons.push({ id, x, y, w, h });
}

function hud(c) {
  const lv = level();
  // Scene name, top-left.
  text(c, `Scene ${G.level + 1} of ${LEVELS.length}`, 28, 34, 17, '#b9a8d8', 'left');
  text(c, lv.name, 28, 64, 30, INK, 'left');
  // The big remaining counter, centre — the heart of the game.
  const left = remaining();
  const pulse = 1 + Math.max(0, 0.16 - (G.now - (G.marks.at(-1)?.at ?? -9))) * 0.9;
  c.save();
  c.translate(VIEW_W / 2, 52);
  c.scale(pulse, pulse);
  c.fillStyle = left === 0 ? '#2e9e5b' : '#d95436';
  rr(c, -168, -34, 336, 68, 34); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 2.4;
  rr(c, -168, -34, 336, 68, 34); c.stroke();
  // Magnifier glyph.
  c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.arc(-128, -6, 15, 0, TAU); c.stroke();
  c.beginPath(); c.moveTo(-117, 6); c.lineTo(-102, 21); c.stroke();
  text(c, left === 0 ? 'ALL FOUND!' : `${left} LEFT TO FIND`, 22, 2, 31, '#ffffff');
  c.restore();
  // Found pips under the counter.
  const total = lv.diffs.length;
  for (let i = 0; i < total; i++) {
    const x = VIEW_W / 2 + (i - (total - 1) / 2) * 26;
    c.beginPath(); c.arc(x, 98, 8, 0, TAU);
    c.fillStyle = i < G.found.size ? '#ffd95e' : 'rgba(246,236,216,.22)';
    c.fill();
    if (i < G.found.size) text(c, '✓', x, 99, 12, '#7a4a12');
  }
  // Clock, score, streak — top-right stack.
  const urgent = G.timeLeft <= 20 && G.screen === 'play';
  text(c, fmtTime(G.timeLeft), 1252, 34, 27, urgent ? '#ff7a5c' : INK, 'right');
  text(c, `Score ${G.score}`, 1252, 66, 21, '#ffd95e', 'right');
  if (G.streak >= 2) text(c, `Streak ×${G.streak}`, 1096, 66, 19, '#8fe3b0', 'right');
  // Time bar under the HUD.
  const frac = Math.max(0, G.timeLeft / lv.time);
  c.fillStyle = 'rgba(246,236,216,.16)';
  rr(c, 24, 92, 300, 8, 4); c.fill();
  c.fillStyle = urgent ? '#ff7a5c' : '#8fe3b0';
  if (frac > 0) { rr(c, 24, 92, 300 * frac, 8, 4); c.fill(); }
}

function panel(c, which) {
  const x0 = PANEL_X[which];
  const lv = level();
  // Frame + soft shadow.
  c.fillStyle = 'rgba(0,0,0,.45)';
  rr(c, x0 + 4, PANEL_Y + 7, PANEL_W, PANEL_H, 14); c.fill();
  c.save();
  rr(c, x0, PANEL_Y, PANEL_W, PANEL_H, 14);
  c.clip();
  c.translate(x0, PANEL_Y);
  const alt = which === 1 ? new Set(lv.diffs.map((d) => d.id)) : new Set();
  PAINTERS[lv.id](c, alt, G.shot ? 2.4 : G.now);
  // Hint pulse ring.
  if (G.hintId) {
    const d = lv.diffs.find((q) => q.id === G.hintId);
    const phase = (G.now * 1.6) % 1;
    for (const [r, a] of [[d.r * (0.55 + phase * 0.6), 0.9 - phase * 0.7], [d.r * 0.62, 0.95]]) {
      c.beginPath(); c.arc(d.x, d.y, r, 0, TAU);
      c.strokeStyle = `rgba(255,217,94,${a})`; c.lineWidth = 5; c.stroke();
    }
  }
  // Found rings on BOTH panels, with a check badge.
  for (const d of lv.diffs) {
    if (!G.found.has(d.id)) continue;
    const mark = G.marks.find((m) => m.id === d.id);
    const age = mark ? G.now - mark.at : 9;
    const pop = age < 0.35 ? 1 + (0.35 - age) * 0.9 : 1;
    c.beginPath(); c.arc(d.x, d.y, d.r * 0.78 * pop, 0, TAU);
    c.strokeStyle = '#ffd95e'; c.lineWidth = 6; c.stroke();
    c.beginPath(); c.arc(d.x, d.y, d.r * 0.78 * pop + 5, 0, TAU);
    c.strokeStyle = 'rgba(60,35,10,.55)'; c.lineWidth = 2.4; c.stroke();
    const bx = d.x + d.r * 0.55, by = d.y - d.r * 0.55;
    c.beginPath(); c.arc(bx, by, 14, 0, TAU);
    c.fillStyle = '#2e9e5b'; c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.stroke();
    text(c, '✓', bx, by + 1, 17, '#fff');
  }
  // Misclick X.
  for (const m of G.misses) {
    if (m.panel !== which) continue;
    const a = 1 - (G.now - m.at) / 0.9;
    c.strokeStyle = `rgba(255,90,70,${a})`; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(m.x - 14, m.y - 14); c.lineTo(m.x + 14, m.y + 14);
    c.moveTo(m.x + 14, m.y - 14); c.lineTo(m.x - 14, m.y + 14);
    c.stroke();
  }
  // Sparkle burst on a find (scene coords, both panels).
  for (const p of G.particles) {
    if (p.confetti) continue;
    const a = 1 - (G.now - p.born) / p.life;
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU);
    c.fillStyle = `hsla(${p.hue},95%,68%,${a})`; c.fill();
  }
  // Hover magnifier ring.
  if (G.screen === 'play' && G.hover && G.hover.panel === which && !G.paused) {
    c.beginPath(); c.arc(G.hover.x, G.hover.y, 30, 0, TAU);
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.arc(G.hover.x, G.hover.y, 3, 0, TAU);
    c.fillStyle = 'rgba(255,255,255,.9)'; c.fill();
  }
  // Keyboard crosshair.
  if (G.screen === 'play' && G.crosshair.active && G.crosshair.panel === which) {
    const { x, y } = G.crosshair;
    c.strokeStyle = '#8fe3b0'; c.lineWidth = 3.4; c.lineCap = 'round';
    c.beginPath(); c.arc(x, y, 26, 0, TAU); c.stroke();
    for (const [dx, dy] of [[0, -38], [0, 38], [-38, 0], [38, 0]]) {
      c.beginPath();
      c.moveTo(x + dx * 0.72, y + dy * 0.72);
      c.lineTo(x + dx, y + dy);
      c.stroke();
    }
  }
  c.restore();
  c.strokeStyle = 'rgba(246,236,216,.5)'; c.lineWidth = 2.4;
  rr(c, x0, PANEL_Y, PANEL_W, PANEL_H, 14); c.stroke();
}

function bottomBar(c) {
  const y = PANEL_Y + PANEL_H + 16;
  // Panel captions.
  text(c, '◀  ORIGINAL', PANEL_X[0] + 8, y + 12, 17, '#b9a8d8', 'left');
  text(c, 'CHANGED  ▶', PANEL_X[1] + PANEL_W - 8, y + 12, 17, '#b9a8d8', 'right');
  // Message line, centre.
  if (G.message && G.now < G.messageUntil) {
    text(c, G.message, VIEW_W / 2, y + 13, 22, '#ffe9b8');
  } else {
    text(c, 'Click a difference in either picture', VIEW_W / 2, y + 13, 19, 'rgba(246,236,216,.55)', 'center', 'normal');
  }
  // Controls row.
  const by = y + 40;
  button(c, 'hint', 24, by, 196, 52, `💡 Hint (${G.hintsLeft})  [H]`);
  button(c, 'pause', 234, by, 150, 52, G.paused ? '▶ Resume' : '⏸ Pause');
  button(c, 'restart', 398, by, 150, 52, '↻ Restart');
  button(c, 'sound', 562, by, 150, 52, sound.muted ? '🔇 Sound' : '🔊 Sound');
  button(c, 'menu', 726, by, 150, 52, '☰ Scenes');
  // Scene progress dots, right.
  LEVELS.forEach((lv, i) => {
    const x = 960 + i * 72;
    const done = i < G.level || (G.screen === 'win');
    c.beginPath(); c.arc(x, by + 26, 24, 0, TAU);
    c.fillStyle = i === G.level ? '#d95436' : done ? '#2e9e5b' : 'rgba(246,236,216,.14)';
    c.fill();
    c.strokeStyle = 'rgba(246,236,216,.5)'; c.lineWidth = 2; c.stroke();
    text(c, done && i !== G.level ? '✓' : String(i + 1), x, by + 27, 21, '#fff');
  });
  text(c, 'Arrows + Enter also play', 1252, by + 78, 15, 'rgba(246,236,216,.45)', 'right', 'normal');
}

function overlayCard(c, w, h) {
  c.fillStyle = 'rgba(16,11,28,.72)';
  c.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = (VIEW_W - w) / 2, y = (VIEW_H - h) / 2;
  c.fillStyle = '#2b2148';
  rr(c, x, y, w, h, 22); c.fill();
  c.strokeStyle = 'rgba(255,217,94,.65)'; c.lineWidth = 2.6;
  rr(c, x, y, w, h, 22); c.stroke();
  return { x, y };
}

function drawTitle(c) {
  // Live preview: scene 1 twin panels behind a translucent title band.
  G.level = 0;
  panel(c, 0); panel(c, 1);
  c.fillStyle = 'rgba(16,11,28,.55)';
  c.fillRect(0, 0, VIEW_W, VIEW_H);
  // Two big lanterns flanking the title.
  for (const x of [212, 1068]) {
    const g = c.createRadialGradient(x, 150, 6, x, 150, 130);
    g.addColorStop(0, 'rgba(255,196,92,.5)'); g.addColorStop(1, 'rgba(255,196,92,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, 150, 130, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(x, 150, 44, 56, 0, 0, TAU);
    c.fillStyle = x < 640 ? '#e8543f' : '#f2a541'; c.fill();
    c.strokeStyle = 'rgba(90,40,20,.5)'; c.lineWidth = 2;
    for (const k of [-0.55, 0, 0.55]) {
      c.beginPath(); c.ellipse(x, 150, Math.abs(44 * Math.cos(k * 1.9)) + 1, 56, 0, 0, TAU); c.stroke();
    }
    c.fillStyle = '#5a3418';
    c.fillRect(x - 16, 88, 32, 9); c.fillRect(x - 16, 203, 32, 9);
    c.strokeStyle = 'rgba(246,236,216,.5)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x, 88); c.lineTo(x, 30); c.stroke();
    c.strokeStyle = '#c8433c'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(x, 212); c.lineTo(x, 240); c.stroke();
  }
  text(c, 'TWIN LANTERNS', VIEW_W / 2, 128, 84, '#ffd95e');
  text(c, 'S P O T   T H E   D I F F E R E N C E', VIEW_W / 2, 186, 30, INK);
  text(c, 'Two pictures, almost the same. Hunt every change before the clock runs out —',
    VIEW_W / 2, 238, 22, '#e6dcc4', 'center', 'normal');
  text(c, 'wrong clicks cost points and seconds, hints pulse a ring, streaks pay extra.',
    VIEW_W / 2, 268, 22, '#e6dcc4', 'center', 'normal');
  // Scene cards.
  LEVELS.forEach((lv, i) => {
    const x = 130 + i * 262, y = 330, w = 240, h = 196;
    const open = i < G.unlocked;
    c.fillStyle = open ? 'rgba(43,33,72,.94)' : 'rgba(30,24,50,.9)';
    rr(c, x, y, w, h, 16); c.fill();
    c.strokeStyle = open ? 'rgba(255,217,94,.7)' : 'rgba(246,236,216,.25)';
    c.lineWidth = 2.2; rr(c, x, y, w, h, 16); c.stroke();
    text(c, `SCENE ${i + 1}`, x + w / 2, y + 34, 17, '#b9a8d8');
    text(c, lv.name, x + w / 2, y + 72, lv.name.length > 18 ? 18.5 : 25, open ? INK : 'rgba(246,236,216,.45)');
    text(c, lv.sub, x + w / 2, y + 104, 16, 'rgba(230,220,196,.75)', 'center', 'normal');
    if (open) {
      text(c, `${lv.diffs.length} differences · ${fmtTime(lv.time)}`, x + w / 2, y + 140, 19, '#ffd95e');
      text(c, i === 0 ? '▶  START' : '▶  PLAY', x + w / 2, y + 172, 20, '#8fe3b0');
      buttons.push({ id: `level-${i}`, x, y, w, h });
    } else {
      text(c, '🔒 clear the scene before', x + w / 2, y + 150, 17, 'rgba(246,236,216,.5)', 'center', 'normal');
    }
  });
  text(c, 'Mouse: click a difference in either picture   ·   Keyboard: arrows move the ring, Enter marks, H hint, P pause',
    VIEW_W / 2, 596, 19, 'rgba(246,236,216,.75)', 'center', 'normal');
  button(c, 'level-0', VIEW_W / 2 - 170, 636, 340, 64, '▶  START THE HUNT', { primary: true, size: 26 });
}

function drawClear(c) {
  const { x, y } = overlayCard(c, 620, 430);
  const lv = level();
  text(c, '🎉', VIEW_W / 2, y + 66, 54);
  text(c, `${lv.name} — cleared!`, VIEW_W / 2, y + 128, 40, '#ffd95e');
  text(c, `All ${lv.diffs.length} differences found with ${fmtTime(G.timeLeft)} to spare`,
    VIEW_W / 2, y + 172, 22, INK, 'center', 'normal');
  text(c, `Scene score  ${G.levelScore}      Total  ${G.score}`, VIEW_W / 2, y + 216, 24, '#8fe3b0');
  const next = LEVELS[G.level + 1];
  text(c, `Next: ${next.name} — ${next.diffs.length} differences`, VIEW_W / 2, y + 258, 20, '#b9a8d8', 'center', 'normal');
  button(c, 'next', VIEW_W / 2 - 150, y + 296, 300, 62, '▶  NEXT SCENE', { primary: true, size: 24 });
  button(c, 'menu', x + 40, y + 296, 150, 62, '☰ Scenes');
  button(c, 'replay', x + 430, y + 296, 150, 62, '↻ Replay');
}

function drawWin(c) {
  const { y } = overlayCard(c, 680, 500);
  text(c, '🏮  EVERY LANTERN LIT  🏮', VIEW_W / 2, y + 62, 40, '#ffd95e');
  const s = stars();
  for (let i = 0; i < 3; i++) {
    text(c, '★', VIEW_W / 2 + (i - 1) * 76, y + 128, 64, i < s ? '#ffd95e' : 'rgba(246,236,216,.22)');
  }
  const rows = [
    ['Differences found', `${G.totalFound} / ${LEVELS.reduce((n, l) => n + l.diffs.length, 0)}`],
    ['Time on the hunt', fmtTime(G.totalTime)],
    ['Wrong clicks', String(G.mistakes)],
    ['Hints used', String(G.hintsUsed)],
    ['Best streak', `×${G.bestStreak}`],
    ['FINAL SCORE', String(G.score)],
  ];
  rows.forEach(([k, v], i) => {
    const ry = y + 182 + i * 38;
    const last = i === rows.length - 1;
    text(c, k, VIEW_W / 2 - 30, ry, last ? 26 : 21, last ? '#ffd95e' : '#e6dcc4', 'right', last ? 'bold' : 'normal');
    text(c, v, VIEW_W / 2 + 30, ry, last ? 30 : 22, last ? '#ffd95e' : INK, 'left');
  });
  button(c, 'again', VIEW_W / 2 - 160, y + 420, 320, 60, '↻  PLAY AGAIN', { primary: true, size: 24 });
}

function drawTimeup(c) {
  const { y } = overlayCard(c, 600, 400);
  text(c, '⏱', VIEW_W / 2, y + 66, 52);
  text(c, 'Out of time!', VIEW_W / 2, y + 128, 42, '#ff7a5c');
  text(c, `${remaining()} difference${remaining() === 1 ? '' : 's'} still hid in ${level().name}.`,
    VIEW_W / 2, y + 176, 22, INK, 'center', 'normal');
  text(c, `Score so far  ${G.score}`, VIEW_W / 2, y + 220, 23, '#ffd95e');
  button(c, 'retry', VIEW_W / 2 - 150, y + 262, 300, 62, '↻  TRY AGAIN', { primary: true, size: 24 });
  button(c, 'menu', VIEW_W / 2 - 75, y + 336, 150, 48, '☰ Scenes');
}

function drawPaused(c) {
  c.fillStyle = 'rgba(16,11,28,.66)';
  c.fillRect(0, 0, VIEW_W, VIEW_H);
  text(c, '⏸  PAUSED', VIEW_W / 2, 350, 54, '#ffd95e');
  text(c, 'The pictures are covered — no peeking. Press P or Resume to keep hunting.',
    VIEW_W / 2, 404, 21, INK, 'center', 'normal');
  button(c, 'pause', VIEW_W / 2 - 130, 446, 260, 60, '▶  RESUME', { primary: true, size: 24 });
}

export function draw(c) {
  buttons.length = 0;
  backdrop(c);
  if (G.screen === 'title') { drawTitle(c); return; }
  hud(c);
  panel(c, 0);
  panel(c, 1);
  // Centre divider badge.
  c.beginPath(); c.arc(VIEW_W / 2, PANEL_Y + PANEL_H / 2, 25, 0, TAU);
  c.fillStyle = '#2b2148'; c.fill();
  c.strokeStyle = 'rgba(255,217,94,.8)'; c.lineWidth = 2.4; c.stroke();
  text(c, '≠', VIEW_W / 2, PANEL_Y + PANEL_H / 2 + 1, 30, '#ffd95e');
  bottomBar(c);
  // Confetti over everything on clear/win.
  for (const p of G.particles) {
    if (!p.confetti) continue;
    c.save();
    c.translate(p.x, p.y);
    c.rotate((G.now * 3 + p.hue) % TAU);
    c.fillStyle = `hsl(${p.hue},85%,65%)`;
    c.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
    c.restore();
  }
  if (G.paused && G.screen === 'play') drawPaused(c);
  else if (G.screen === 'clear') drawClear(c);
  else if (G.screen === 'win') drawWin(c);
  else if (G.screen === 'timeup') drawTimeup(c);
}
