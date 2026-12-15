// Game state and rules for Twin Lanterns.
// Screens: 'title' -> 'play' -> 'clear' (per level) -> 'win'; 'timeup' when
// the clock runs out. Finding every difference in all four scenes wins.

import { LEVELS, SCORE } from './config.js';
import { sound } from './audio.js';

export const G = {
  screen: 'title',
  level: 0,
  unlocked: 1,          // scenes available on the title screen
  found: new Set(),     // difference ids found in the current scene
  score: 0,
  levelScore: 0,
  totalFound: 0,
  mistakes: 0,
  hintsLeft: 0,
  hintsUsed: 0,
  timeLeft: 0,
  elapsed: 0,           // seconds spent in the current scene
  totalTime: 0,
  streak: 0,
  bestStreak: 0,
  message: '',
  messageUntil: 0,
  hintId: null,         // difference currently pulsing from a hint
  hintUntil: 0,
  marks: [],            // {id, at} recent finds, for the pop animation
  misses: [],           // {x, y, panel, at} recent misclicks, scene coords
  particles: [],
  crosshair: { panel: 0, x: 300, y: 270, active: false },
  hover: null,          // {panel, x, y} mouse position in scene coords
  paused: false,
  shot: null,           // screenshot staging mode (frozen clock)
  now: 0,
};

export function level() { return LEVELS[G.level]; }
export function remaining() { return level().diffs.length - G.found.size; }

function say(msg, seconds = 2.6) {
  G.message = msg;
  G.messageUntil = G.now + seconds;
}

export function startLevel(idx, keepScore = true) {
  G.level = idx;
  G.found = new Set();
  G.marks = [];
  G.misses = [];
  G.particles = [];
  G.hintsLeft = LEVELS[idx].hints;
  G.timeLeft = LEVELS[idx].time;
  G.elapsed = 0;
  G.streak = 0;
  G.levelScore = 0;
  G.hintId = null;
  G.paused = false;
  G.screen = 'play';
  if (!keepScore) { G.score = 0; G.totalFound = 0; G.mistakes = 0; G.hintsUsed = 0; G.totalTime = 0; G.bestStreak = 0; }
  say(`${LEVELS[idx].name} — find ${LEVELS[idx].diffs.length} differences!`, 3);
}

export function toTitle() {
  G.screen = 'title';
  G.paused = false;
}

// A click (or crosshair confirm) at scene coords x,y in either panel.
export function probe(panel, x, y) {
  if (G.screen !== 'play' || G.paused) return;
  const hit = level().diffs.find(
    (d) => !G.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r,
  );
  if (hit) {
    G.found.add(hit.id);
    G.totalFound++;
    G.streak++;
    G.bestStreak = Math.max(G.bestStreak, G.streak);
    const gained = SCORE.find + (G.streak - 1) * SCORE.streakStep;
    G.score += gained;
    G.levelScore += gained;
    G.marks.push({ id: hit.id, at: G.now });
    if (G.hintId === hit.id) G.hintId = null;
    burst(hit.x, hit.y);
    sound.find(G.streak);
    say(`${hit.label}  +${gained}`, 2.8);
    if (remaining() === 0) clearLevel();
  } else {
    // Clicking an already-found ring is free; anywhere else costs.
    const already = level().diffs.some(
      (d) => G.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r,
    );
    if (already) { say('Already found that one.', 1.4); return; }
    G.mistakes++;
    G.streak = 0;
    G.score = Math.max(0, G.score + SCORE.misclick);
    G.levelScore += SCORE.misclick;
    G.timeLeft = Math.max(0, G.timeLeft - SCORE.misclickSeconds);
    G.misses.push({ x, y, panel, at: G.now });
    sound.miss();
    say(`Nothing different there. ${SCORE.misclick} pts, -${SCORE.misclickSeconds}s`, 2);
    if (G.timeLeft <= 0) timeUp();
  }
}

export function useHint() {
  if (G.screen !== 'play' || G.paused) return;
  if (G.hintsLeft <= 0) { say('No hints left in this scene.', 1.8); return; }
  const left = level().diffs.filter((d) => !G.found.has(d.id));
  if (!left.length) return;
  const pick = left[Math.floor(Math.random() * left.length)];
  G.hintsLeft--;
  G.hintsUsed++;
  G.score = Math.max(0, G.score + SCORE.hint);
  G.levelScore += SCORE.hint;
  G.hintId = pick.id;
  G.hintUntil = G.now + 3;
  sound.hint();
  say(`Hint: watch the pulsing ring. ${SCORE.hint} pts`, 2.4);
}

function clearLevel() {
  const bonus = Math.round(G.timeLeft) * SCORE.secondBonus;
  G.score += bonus;
  G.levelScore += bonus;
  G.unlocked = Math.max(G.unlocked, Math.min(LEVELS.length, G.level + 2));
  G.screen = G.level === LEVELS.length - 1 ? 'win' : 'clear';
  sound.clear();
  for (let i = 0; i < 90; i++) {
    G.particles.push({
      x: 140 + Math.random() * 1000, y: -20 - Math.random() * 160,
      vx: (Math.random() - 0.5) * 40, vy: 90 + Math.random() * 130,
      r: 3 + Math.random() * 4, hue: Math.floor(Math.random() * 360),
      confetti: true, born: G.now, life: 4.5,
    });
  }
}

function timeUp() {
  G.screen = 'timeup';
  sound.fail();
}

function burst(x, y) {
  for (let i = 0; i < 22; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 130;
    G.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
      r: 2 + Math.random() * 3, hue: 42 + Math.random() * 30,
      confetti: false, born: G.now, life: 0.8,
    });
  }
}

// Advance timers and effects. dt in seconds.
export function tick(dt) {
  G.now += dt;
  if (G.screen === 'play' && !G.paused && !G.shot) {
    G.timeLeft -= dt;
    G.elapsed += dt;
    G.totalTime += dt;
    if (G.timeLeft <= 0) { G.timeLeft = 0; timeUp(); }
  }
  if (G.hintId && G.now > G.hintUntil) G.hintId = null;
  G.misses = G.misses.filter((m) => G.now - m.at < 0.9);
  G.particles = G.particles.filter((p) => G.now - p.born < p.life);
  for (const p of G.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (!p.confetti) p.vy += 260 * dt;
  }
}

export function stars() {
  // 3 stars: brisk and clean; the win screen shows the tally either way.
  let s = 1;
  if (G.mistakes <= 6 && G.hintsUsed <= 4) s = 2;
  if (G.mistakes <= 2 && G.hintsUsed <= 1 && G.totalTime <= 420) s = 3;
  return s;
}
