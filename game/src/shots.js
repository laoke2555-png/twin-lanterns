// Screenshot staging: ?shot=play|bakery|title|win puts the game into a
// representative mid-hunt state with the clock frozen, so the maker's
// screenshots show the real game exactly as a player sees it.

import { G, startLevel } from './state.js';

export function applyShot(name) {
  if (!name) return false;
  G.shot = name;
  G.now = 40;
  if (name === 'title') {
    G.screen = 'title';
    G.unlocked = 4;
  } else if (name === 'play') {
    startLevel(0, false);
    G.found = new Set(['moon', 'sign', 'cat']);
    G.marks = [...G.found].map((id) => ({ id, at: 30 }));
    G.score = 345; G.levelScore = 345; G.streak = 3; G.bestStreak = 3;
    G.totalFound = 3; G.timeLeft = 96; G.elapsed = 54; G.totalTime = 54;
    G.message = 'The market cat vanished  +130';
    G.messageUntil = 999;
    G.hover = { panel: 1, x: 470, y: 238 };
  } else if (name === 'bakery') {
    startLevel(2, false);
    G.unlocked = 4;
    G.found = new Set(['clock', 'jars', 'curtain', 'mouse']);
    G.marks = [...G.found].map((id) => ({ id, at: 30 }));
    G.score = 1180; G.levelScore = 455; G.streak = 4; G.bestStreak = 5;
    G.totalFound = 19; G.mistakes = 1; G.hintsUsed = 1; G.hintsLeft = 2;
    G.timeLeft = 74; G.elapsed = 106; G.totalTime = 318;
    G.hintId = 'cherries'; G.hintUntil = 999;
    G.message = 'Hint: watch the pulsing ring. -75 pts';
    G.messageUntil = 999;
    G.crosshair = { panel: 0, x: 452, y: 420, active: true };
  } else if (name === 'lighthouse' || name === 'garden') {
    startLevel(name === 'lighthouse' ? 1 : 3, false);
    G.unlocked = 4;
    G.found = new Set(name === 'lighthouse' ? ['band', 'sail'] : ['moon', 'owl', 'flowers']);
    G.marks = [...G.found].map((id) => ({ id, at: 30 }));
    G.score = 860; G.timeLeft = 118; G.message = ''; G.messageUntil = 0;
  } else if (name === 'win') {
    startLevel(3, false);
    G.unlocked = 4;
    G.found = new Set(['moon', 'comet', 'scope', 'owl', 'mushroom', 'flowers', 'lantern', 'fence', 'firefly', 'cat']);
    G.marks = [...G.found].map((id) => ({ id, at: 30 }));
    G.screen = 'win';
    G.score = 3425; G.totalFound = 34; G.mistakes = 2; G.hintsUsed = 1;
    G.bestStreak = 9; G.totalTime = 402; G.timeLeft = 41;
    G.message = ''; G.messageUntil = 0;
  } else {
    G.shot = null;
    return false;
  }
  return true;
}
