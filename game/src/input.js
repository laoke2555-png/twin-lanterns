// Mouse and keyboard. Clicks land on buttons first, then on a panel.
// Keyboard: arrows/WASD move the green ring, Tab swaps panels, Enter or
// Space marks, H hint, P pause, R restart, M sound, Esc scenes.

import { PANEL_W, PANEL_H, PANEL_X, PANEL_Y, VIEW_W, VIEW_H } from './config.js';
import { G, probe, useHint, startLevel, toTitle } from './state.js';
import { buttons } from './render.js';
import { sound } from './audio.js';

function toGame(canvas, ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - r.left) * (VIEW_W / r.width),
    y: (ev.clientY - r.top) * (VIEW_H / r.height),
  };
}

function panelAt(x, y) {
  for (let i = 0; i < 2; i++) {
    if (x >= PANEL_X[i] && x <= PANEL_X[i] + PANEL_W && y >= PANEL_Y && y <= PANEL_Y + PANEL_H) {
      return { panel: i, x: x - PANEL_X[i], y: y - PANEL_Y };
    }
  }
  return null;
}

export function pressButton(id) {
  sound.unlock();
  if (id.startsWith('level-')) {
    const idx = Number(id.slice(6));
    startLevel(idx, idx !== 0);
    sound.click();
  } else if (id === 'hint') useHint();
  else if (id === 'pause') { if (G.screen === 'play') G.paused = !G.paused; sound.click(); }
  else if (id === 'restart' || id === 'retry' || id === 'replay') { startLevel(G.level); sound.click(); }
  else if (id === 'next') { startLevel(G.level + 1); sound.click(); }
  else if (id === 'again') { startLevel(0, false); sound.click(); }
  else if (id === 'menu') { toTitle(); sound.click(); }
  else if (id === 'sound') { sound.toggle(); sound.click(); }
}

export function attachInput(canvas) {
  canvas.addEventListener('pointermove', (ev) => {
    const p = toGame(canvas, ev);
    G.hover = panelAt(p.x, p.y);
    const b = buttons.find((q) => p.x >= q.x && p.x <= q.x + q.w && p.y >= q.y && p.y <= q.y + q.h);
    G.hoverBtn = b ? b.id : null;
    canvas.style.cursor = b ? 'pointer' : 'crosshair';
  });
  canvas.addEventListener('pointerdown', (ev) => {
    sound.unlock();
    const p = toGame(canvas, ev);
    const b = buttons.find((q) => p.x >= q.x && p.x <= q.x + q.w && p.y >= q.y && p.y <= q.y + q.h);
    if (b) { pressButton(b.id); return; }
    const hit = panelAt(p.x, p.y);
    if (hit && G.screen === 'play') {
      G.crosshair = { panel: hit.panel, x: hit.x, y: hit.y, active: false };
      probe(hit.panel, hit.x, hit.y);
    }
  });
  window.addEventListener('keydown', (ev) => {
    const k = ev.key.toLowerCase();
    const ch = G.crosshair;
    const step = ev.shiftKey ? 42 : 16;
    const move = (dx, dy) => {
      ch.active = true;
      ch.x = Math.min(PANEL_W - 8, Math.max(8, ch.x + dx));
      ch.y = Math.min(PANEL_H - 8, Math.max(8, ch.y + dy));
      ev.preventDefault();
    };
    if (k === 'arrowleft' || k === 'a') move(-step, 0);
    else if (k === 'arrowright' || k === 'd') move(step, 0);
    else if (k === 'arrowup' || k === 'w') move(0, -step);
    else if (k === 'arrowdown' || k === 's') move(0, step);
    else if (k === 'tab') { ch.active = true; ch.panel = 1 - ch.panel; ev.preventDefault(); }
    else if (k === 'enter' || k === ' ') {
      sound.unlock();
      if (G.screen === 'title') pressButton('level-0');
      else if (G.screen === 'clear') pressButton('next');
      else if (G.screen === 'win') pressButton('again');
      else if (G.screen === 'timeup') pressButton('retry');
      else if (ch.active) probe(ch.panel, ch.x, ch.y);
      ev.preventDefault();
    }
    else if (k === 'h') useHint();
    else if (k === 'p') pressButton('pause');
    else if (k === 'r' && G.screen !== 'title') pressButton('restart');
    else if (k === 'm') pressButton('sound');
    else if (k === 'escape') toTitle();
    else if (['1', '2', '3', '4'].includes(k) && G.screen === 'title') {
      const idx = Number(k) - 1;
      if (idx < G.unlocked) pressButton(`level-${idx}`);
    }
  });
}
