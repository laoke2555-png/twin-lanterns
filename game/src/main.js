// Twin Lanterns — spot the difference. Entry point: wires the canvas,
// input, screenshot staging and the animation loop together.

import { G, tick, remaining, level } from './state.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

applyShot(new URLSearchParams(location.search).get('shot'));
attachInput(canvas);

let last = performance.now();
let lastStatus = '';
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000);
  last = t;
  tick(dt);
  draw(ctx);
  // Keep the screen-reader line in step with the hunt.
  const line = G.screen === 'play'
    ? `${level().name}: ${remaining()} differences left, score ${G.score}. ${G.message}`
    : G.screen === 'title' ? 'Twin Lanterns title screen. Press Enter to start.'
    : G.screen === 'win' ? `You found every difference. Final score ${G.score}.`
    : G.screen === 'clear' ? 'Scene cleared. Press Enter for the next scene.'
    : 'Out of time. Press Enter to try again.';
  if (line !== lastStatus) { status.textContent = line; lastStatus = line; }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
