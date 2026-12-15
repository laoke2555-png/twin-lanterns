// Scene painters. Each paints one 600x540 picture with plain canvas shapes.
// `alt` is the set of difference ids switched ON for this panel: the left
// panel gets an empty set, the right panel gets every id in the level, so
// the two pictures differ in exactly the listed places and nowhere else.
// A slow `t` (seconds) drives gentle idle motion — lantern sway, water
// shimmer, fireflies — identically in both panels, so motion never hides
// or fakes a difference.

const TAU = Math.PI * 2;

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function grad(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}
function text(c, s, x, y, size, fill, align = 'center', weight = 'bold') {
  c.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.fillStyle = fill; c.fillText(s, x, y);
}
// Deterministic scatter (stars, cobbles) so both panels match exactly.
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function starField(c, seed, n, w, h, col) {
  const rnd = seeded(seed);
  for (let i = 0; i < n; i++) {
    const x = rnd() * w, y = rnd() * h, r = 0.8 + rnd() * 1.6;
    circ(c, x, y, r, col);
  }
}
function lantern(c, x, y, r, body, glow = true) {
  if (glow) {
    const g = c.createRadialGradient(x, y, 2, x, y, r * 2.6);
    g.addColorStop(0, 'rgba(255,196,92,.45)');
    g.addColorStop(1, 'rgba(255,196,92,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.6, 0, TAU); c.fill();
  }
  ell(c, x, y, r * 0.82, r, body);
  c.strokeStyle = 'rgba(90,40,20,.45)'; c.lineWidth = 1.4;
  for (const k of [-0.5, 0, 0.5]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(r * 0.82 * Math.cos(k * 1.9)) + 1, r, 0, 0, TAU); c.stroke();
  }
  c.fillStyle = '#5a3418';
  c.fillRect(x - r * 0.34, y - r - 4, r * 0.68, 6);
  c.fillRect(x - r * 0.34, y + r - 2, r * 0.68, 6);
  line(c, x, y + r + 4, x, y + r + 16, '#c8433c', 3);
}
function cat(c, x, y, s, body, silhouette = false) {
  // Sitting cat, side profile facing left.
  ell(c, x, y, 26 * s, 20 * s, body);                       // haunch
  ell(c, x - 16 * s, y - 18 * s, 15 * s, 20 * s, body);     // chest
  circ(c, x - 22 * s, y - 42 * s, 13 * s, body);            // head
  poly(c, [[x - 33 * s, y - 50 * s], [x - 30 * s, y - 64 * s], [x - 22 * s, y - 53 * s]], body);
  poly(c, [[x - 16 * s, y - 54 * s], [x - 10 * s, y - 66 * s], [x - 6 * s, y - 50 * s]], body);
  c.beginPath();                                            // tail curling round
  c.moveTo(x + 22 * s, y + 8 * s);
  c.quadraticCurveTo(x + 44 * s, y + 2 * s, x + 38 * s, y - 22 * s);
  c.strokeStyle = body; c.lineWidth = 7 * s; c.lineCap = 'round'; c.stroke();
  c.fillRect(x - 26 * s, y - 6 * s, 8 * s, 24 * s);         // front leg
  ell(c, x - 22 * s, y + 19 * s, 10 * s, 4.5 * s, body);    // paw
  if (!silhouette) {
    circ(c, x - 27 * s, y - 44 * s, 2.2 * s, '#20301e');
    line(c, x - 34 * s, y - 38 * s, x - 44 * s, y - 40 * s, 'rgba(255,255,255,.7)', 1.2);
    line(c, x - 34 * s, y - 35 * s, x - 43 * s, y - 33 * s, 'rgba(255,255,255,.7)', 1.2);
  }
}

// ---------------------------------------------------------------- market
function paintMarket(c, alt, t) {
  c.fillStyle = grad(c, 0, 540, [[0, '#2b2350'], [0.55, '#6d3a63'], [0.8, '#c96f4a'], [1, '#e89a5a']]);
  c.fillRect(0, 0, 600, 540);
  starField(c, 7, 46, 600, 210, 'rgba(255,240,210,.75)');
  // Moon (diff: crescent -> full)
  if (alt.has('moon')) {
    circ(c, 512, 66, 30, '#f7e8bd');
    circ(c, 500, 56, 6, '#e8d49e'); circ(c, 524, 78, 4.5, '#e8d49e'); circ(c, 518, 52, 3.5, '#e8d49e');
  } else {
    circ(c, 512, 66, 30, '#f7e8bd');
    circ(c, 528, 54, 26, '#3a2c5c');
  }
  // Far rooftops
  c.fillStyle = '#3d2b57';
  poly(c, [[0, 300], [0, 210], [70, 168], [150, 210], [150, 300]], '#3d2b57');
  poly(c, [[430, 300], [430, 196], [512, 156], [600, 204], [600, 300]], '#3d2b57');
  poly(c, [[150, 300], [150, 236], [250, 200], [360, 236], [430, 214], [430, 300]], '#46325f');
  // Chimney + smoke (diff: three puffs -> one)
  c.fillStyle = '#33254d'; c.fillRect(52, 150, 26, 44);
  c.fillRect(46, 142, 38, 10);
  const puffs = alt.has('smoke') ? [[66, 124, 11]] : [[66, 124, 11], [56, 98, 14], [70, 68, 17]];
  for (const [x, y, r] of puffs) ell(c, x, y, r, r * 0.72, 'rgba(235,225,240,.5)');
  // Lit windows on the far houses; one goes dark (diff)
  const win = (x, y, lit) => {
    c.fillStyle = lit ? '#ffd98a' : '#241b3d';
    rr(c, x, y, 22, 30, 3); c.fill();
    line(c, x + 11, y, x + 11, y + 30, 'rgba(60,35,20,.55)', 2);
    line(c, x, y + 15, x + 22, y + 15, 'rgba(60,35,20,.55)', 2);
  };
  win(38, 232, true); win(96, 232, true); win(206, 252, true); win(308, 252, true);
  win(459, 224, !alt.has('window')); win(540, 232, true);
  // Street
  c.fillStyle = grad(c, 380, 540, [[0, '#7a4a3a'], [1, '#54302a']]);
  c.fillRect(0, 392, 600, 148);
  const rnd = seeded(31);
  c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = rnd() * 600, y = 404 + rnd() * 124;
    c.beginPath(); c.ellipse(x, y, 22 + rnd() * 16, 6, 0, 0, TAU); c.stroke();
  }
  // Left tea stall
  c.fillStyle = '#8a5a34'; c.fillRect(40, 330, 170, 86);
  c.fillStyle = '#6f4525'; c.fillRect(40, 330, 170, 12);
  poly(c, [[26, 334], [66, 282], [188, 282], [224, 334]], '#b8433c');
  c.fillStyle = 'rgba(255,235,200,.85)';
  for (let i = 0; i < 5; i++) poly(c, [[52 + i * 34, 334], [70 + i * 34, 290], [86 + i * 34, 290], [76 + i * 34, 334]], 'rgba(255,235,200,.35)');
  line(c, 52, 334, 52, 416, '#5a3a20', 6); line(c, 198, 334, 198, 416, '#5a3a20', 6);
  // Hanging sign (diff: TEA -> PIE)
  line(c, 118, 292, 118, 238, '#3a2a18', 3);
  c.fillStyle = '#f3e2bc'; rr(c, 76, 238, 84, 48, 7); c.fill();
  c.strokeStyle = '#8a5a34'; c.lineWidth = 3; rr(c, 76, 238, 84, 48, 7); c.stroke();
  text(c, alt.has('sign') ? 'PIE' : 'TEA', 118, 263, 30, '#7a3b2e');
  // Teapots and cups on the counter
  ell(c, 84, 322, 17, 12, '#3f7d8c'); circ(c, 84, 308, 5, '#3f7d8c');
  poly(c, [[98, 318], [114, 310], [100, 328]], '#3f7d8c');
  for (const x of [128, 150, 172]) { c.fillStyle = '#f3e2bc'; rr(c, x, 318, 15, 11, 3); c.fill(); }
  // Right spice stall
  c.fillStyle = '#7c4f2e'; c.fillRect(396, 336, 176, 80);
  poly(c, [[382, 340], [424, 290], [548, 290], [586, 340]], '#2e7d74');
  line(c, 408, 340, 408, 416, '#5a3a20', 6); line(c, 560, 340, 560, 416, '#5a3a20', 6);
  const spice = ['#d94f30', '#e8a13a', '#7fae4c', '#b8433c', '#e8d44d'];
  spice.forEach((col, i) => {
    const x = 424 + i * 32;
    poly(c, [[x - 14, 336], [x, 312], [x + 14, 336]], col);
    c.fillStyle = '#5a3a20'; c.fillRect(x - 15, 334, 30, 6);
  });
  // Fruit crate (diff: apples -> oranges)
  c.fillStyle = '#9a6a3c'; rr(c, 118, 446, 104, 52, 5); c.fill();
  c.strokeStyle = 'rgba(70,42,18,.6)'; c.lineWidth = 3;
  for (const y of [462, 478]) line(c, 120, y, 220, y, 'rgba(70,42,18,.6)', 3);
  const fruit = alt.has('fruit') ? '#ef8f2e' : '#c93b3b';
  for (const [x, y] of [[140, 442], [168, 436], [196, 442], [154, 452], [182, 452]]) {
    circ(c, x, y, 13, fruit);
    ell(c, x + 5, y - 12, 6, 3.4, '#5d8f3e', -0.6);
  }
  // Second crate, greens
  c.fillStyle = '#8a5f36'; rr(c, 246, 462, 88, 42, 5); c.fill();
  for (const [x, y] of [[266, 458], [292, 452], [316, 458]]) circ(c, x, y, 12, '#6fae4c');
  // String of lanterns across the street (diff: middle one teal)
  const sway = Math.sin(t * 0.9) * 3;
  c.beginPath(); c.moveTo(-6, 84);
  c.quadraticCurveTo(300, 158, 606, 78);
  c.strokeStyle = 'rgba(20,12,30,.75)'; c.lineWidth = 2.4; c.stroke();
  const cols = ['#e8543f', '#f2a541', '#e8543f', '#f2d16b', '#e8543f', '#f2a541', '#e8543f'];
  cols.forEach((col, i) => {
    const u = (i + 0.5) / 7;
    const x = -6 + u * 612;
    const y = 84 + (158 - 84) * 2 * u * (1 - u) + (78 - 84) * u + 26 + sway * Math.sin(u * Math.PI);
    const body = i === 3 && alt.has('lantern') ? '#2ea8a0' : col;
    line(c, x, y - 34, x, y - 20, 'rgba(20,12,30,.75)', 2);
    lantern(c, x, y, 21, body);
  });
  // Market cat on a barrel (diff: gone)
  c.fillStyle = '#7c5230'; rr(c, 356, 446, 64, 62, 8); c.fill();
  c.strokeStyle = 'rgba(60,36,16,.65)'; c.lineWidth = 3;
  line(c, 356, 464, 420, 464, 'rgba(60,36,16,.65)', 3);
  line(c, 356, 490, 420, 490, 'rgba(60,36,16,.65)', 3);
  if (!alt.has('cat')) cat(c, 392, 428, 0.92, '#e8e2d4');
  // Ground lanterns
  lantern(c, 500, 486, 17, '#f2a541');
  lantern(c, 76, 500, 15, '#e8543f');
}

// ---------------------------------------------------------------- lighthouse
function paintLighthouse(c, alt, t) {
  c.fillStyle = grad(c, 0, 540, [[0, '#a8d8ea'], [0.5, '#d8eef2'], [0.62, '#f6e8c8'], [1, '#f6e8c8']]);
  c.fillRect(0, 0, 600, 540);
  circ(c, 536, 62, 30, '#ffd95e');
  circ(c, 536, 62, 42, 'rgba(255,217,94,.3)');
  // Clouds (diff: one loses its top puff)
  const cloud = (x, y, s, puffs) => {
    ell(c, x, y, 46 * s, 19 * s, '#ffffff');
    ell(c, x - 30 * s, y + 5 * s, 30 * s, 15 * s, '#ffffff');
    ell(c, x + 32 * s, y + 5 * s, 32 * s, 16 * s, '#ffffff');
    if (puffs) ell(c, x + 2 * s, y - 15 * s, 28 * s, 18 * s, '#ffffff');
  };
  cloud(330, 72, 1, !alt.has('cloud'));
  cloud(84, 56, 0.72, true);
  cloud(486, 138, 0.6, true);
  // Gulls (diff: one more)
  const gull = (x, y, s) => {
    c.beginPath();
    c.moveTo(x - 16 * s, y);
    c.quadraticCurveTo(x - 6 * s, y - 9 * s, x, y);
    c.quadraticCurveTo(x + 6 * s, y - 9 * s, x + 16 * s, y);
    c.strokeStyle = '#3c5a6e'; c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke();
  };
  gull(430, 84, 1); gull(482, 106, 0.8); gull(396, 118, 0.7);
  if (alt.has('gulls')) gull(512, 72, 0.9);
  // Sea
  c.fillStyle = grad(c, 330, 540, [[0, '#3d94b8'], [1, '#1f6184']]);
  c.fillRect(0, 336, 600, 204);
  const rnd = seeded(53);
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2.4; c.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const x = rnd() * 580, y = 350 + rnd() * 176, w = 14 + rnd() * 26;
    const bob = Math.sin(t * 1.4 + i) * 1.6;
    c.beginPath(); c.moveTo(x, y + bob);
    c.quadraticCurveTo(x + w / 2, y - 4 + bob, x + w, y + bob); c.stroke();
  }
  // Rocky point
  poly(c, [[0, 540], [0, 420], [70, 386], [190, 392], [262, 440], [300, 540]], '#6e6258');
  poly(c, [[0, 540], [0, 462], [96, 428], [210, 452], [262, 500], [282, 540]], '#5d5249');
  ell(c, 84, 420, 34, 12, '#7d7166'); ell(c, 196, 432, 28, 10, '#7d7166');
  // Lighthouse tower with bands (diff: middle band teal)
  const tower = [[112, 392], [124, 196], [176, 196], [188, 392]];
  poly(c, tower, '#f4efe4');
  c.save();
  poly(c, tower, null); c.clip();
  c.fillStyle = '#d94f3d'; c.fillRect(100, 330, 100, 34);
  c.fillStyle = alt.has('band') ? '#2e8f86' : '#d94f3d'; c.fillRect(100, 272, 100, 34);
  c.fillStyle = '#d94f3d'; c.fillRect(100, 214, 100, 30);
  c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(158, 190, 34, 210);
  c.restore();
  c.strokeStyle = 'rgba(70,50,40,.35)'; c.lineWidth = 2;
  poly(c, tower, null); c.stroke();
  // Door and windows
  c.fillStyle = '#5a3a26'; rr(c, 138, 348, 24, 44, 10); c.fill();
  circ(c, 156, 372, 2.6, '#ffd95e');
  for (const y of [252, 318]) { c.fillStyle = '#2c4a5e'; rr(c, 141, y, 18, 24, 8); c.fill(); }
  // Gallery + lamp room (diff: lamp dark)
  c.fillStyle = '#3c4a56'; c.fillRect(112, 186, 76, 10);
  for (let i = 0; i < 6; i++) c.fillRect(116 + i * 13, 172, 3, 16);
  c.fillStyle = alt.has('lamp') ? '#54626e' : '#ffd95e';
  rr(c, 128, 140, 44, 34, 4); c.fill();
  c.strokeStyle = '#3c4a56'; c.lineWidth = 3; rr(c, 128, 140, 44, 34, 4); c.stroke();
  line(c, 150, 140, 150, 174, '#3c4a56', 3);
  if (!alt.has('lamp')) {
    const g = c.createRadialGradient(150, 157, 4, 150, 157, 74);
    g.addColorStop(0, 'rgba(255,217,94,.5)'); g.addColorStop(1, 'rgba(255,217,94,0)');
    c.fillStyle = g; c.beginPath(); c.arc(150, 157, 74, 0, TAU); c.fill();
  }
  poly(c, [[120, 142], [150, 108], [180, 142]], '#b8433c');
  // Pennant (diff: flies left instead of right)
  line(c, 150, 108, 150, 76, '#3c4a56', 3);
  const dir = alt.has('flag') ? -1 : 1;
  poly(c, [[150, 78], [150 + dir * 34, 86], [150, 96]], '#e8543f');
  // Keeper's cottage
  c.fillStyle = '#f0e6d2'; c.fillRect(196, 352, 86, 52);
  poly(c, [[188, 354], [239, 318], [290, 354]], '#8a5a3c');
  c.fillStyle = '#ffd98a'; rr(c, 210, 366, 18, 20, 3); c.fill();
  c.fillStyle = '#5a3a26'; rr(c, 248, 364, 20, 40, 4); c.fill();
  // Boat (diff: sail colour)
  const bobY = Math.sin(t * 1.1) * 3;
  c.save(); c.translate(0, bobY);
  line(c, 420, 398, 420, 300, '#5a3a26', 5);
  poly(c, [[428, 306], [428, 388], [486, 388]], alt.has('sail') ? '#f2d16b' : '#f6f1e2');
  poly(c, [[412, 318], [412, 388], [368, 388]], '#e8e0cc');
  poly(c, [[420, 300], [444, 308], [420, 318]], '#2e8f86');
  poly(c, [[362, 392], [492, 392], [470, 424], [384, 424]], '#b8433c');
  c.fillStyle = '#8a3327'; c.fillRect(362, 392, 130, 8);
  circ(c, 404, 410, 6, '#f6f1e2'); circ(c, 428, 410, 6, '#f6f1e2'); circ(c, 452, 410, 6, '#f6f1e2');
  c.restore();
  ell(c, 426, 436 + bobY * 0.4, 62, 7, 'rgba(255,255,255,.35)');
  // Buoy (diff: red -> green)
  const buoyCol = alt.has('buoy') ? '#2e9e5b' : '#d94f3d';
  poly(c, [[286, 486], [300, 448], [314, 486]], buoyCol);
  c.fillStyle = '#f6f1e2'; c.fillRect(292, 464, 16, 8);
  circ(c, 300, 444, 5, buoyCol);
  ell(c, 300, 490, 26, 5, 'rgba(255,255,255,.4)');
  // Foreground rock + starfish (diff: appears)
  poly(c, [[448, 540], [478, 478], [548, 466], [600, 500], [600, 540]], '#65584d');
  ell(c, 520, 486, 40, 12, '#77685b');
  if (alt.has('star')) {
    c.save(); c.translate(516, 486); c.rotate(0.4);
    c.fillStyle = '#ef8f2e';
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 8 : 19, a = (i / 10) * TAU - Math.PI / 2;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath(); c.fill();
    circ(c, 0, 0, 3.4, '#c96a1e');
    c.restore();
  }
  // Grass tufts on the point
  c.strokeStyle = '#5d8f3e'; c.lineWidth = 2.4;
  for (const x of [36, 64, 226, 252]) {
    for (const dx of [-6, 0, 6]) line(c, x, 412, x + dx, 392 - Math.abs(dx), '#5d8f3e', 2.4);
  }
}

// ---------------------------------------------------------------- bakery
function paintBakery(c, alt, t) {
  c.fillStyle = grad(c, 0, 540, [[0, '#f7e3c2'], [1, '#eecfa4']]);
  c.fillRect(0, 0, 600, 540);
  // Wallpaper dots
  const rnd = seeded(97);
  for (let i = 0; i < 90; i++) circ(c, rnd() * 600, rnd() * 380, 2.2, 'rgba(190,130,80,.28)');
  // Floor boards
  c.fillStyle = '#b07a48'; c.fillRect(0, 452, 600, 88);
  c.strokeStyle = 'rgba(90,55,25,.4)'; c.lineWidth = 2;
  for (let x = 0; x <= 600; x += 60) line(c, x, 452, x - 24, 540, 'rgba(90,55,25,.4)', 2);
  line(c, 0, 452, 600, 452, 'rgba(90,55,25,.55)', 3);
  // Window with curtain (diff: stripes -> dots)
  c.fillStyle = '#a8d8ea'; rr(c, 56, 256, 128, 150, 8); c.fill();
  circ(c, 148, 292, 17, '#ffd95e');
  ell(c, 96, 316, 30, 12, '#ffffff'); ell(c, 140, 352, 36, 13, '#ffffff');
  c.strokeStyle = '#8a5a34'; c.lineWidth = 7; rr(c, 56, 256, 128, 150, 8); c.stroke();
  line(c, 120, 256, 120, 406, '#8a5a34', 5);
  const curtain = (x) => {
    c.fillStyle = '#c95d63';
    poly(c, [[x, 250], [x + 34, 250], [x + 26, 372], [x + 6, 372]], '#c95d63');
    if (alt.has('curtain')) {
      for (const [dx, dy] of [[12, 282], [20, 316], [13, 348]]) circ(c, x + dx, dy, 4.4, '#f7e3c2');
    } else {
      c.strokeStyle = 'rgba(247,227,194,.8)'; c.lineWidth = 4;
      line(c, x + 10, 256, x + 13, 366, 'rgba(247,227,194,.8)', 4);
      line(c, x + 22, 256, x + 21, 366, 'rgba(247,227,194,.8)', 4);
    }
  };
  curtain(48); curtain(158);
  line(c, 40, 246, 200, 246, '#8a5a34', 6);
  // Shelf of jam jars (diff: one jar flavour)
  c.fillStyle = '#8a5a34'; c.fillRect(36, 222, 150, 10);
  const jam = ['#c93b5e', '#ef8f2e', '#7fae4c'];
  jam.forEach((col, i) => {
    const x = 58 + i * 48;
    const fill = i === 1 && alt.has('jars') ? '#6a4a9e' : col;
    c.fillStyle = fill; rr(c, x, 184, 34, 40, 6); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)'; rr(c, x + 5, 190, 8, 26, 4); c.fill();
    c.fillStyle = '#e8dcc2'; c.fillRect(x - 2, 176, 38, 10);
    c.fillStyle = '#f7efdd'; rr(c, x + 7, 198, 20, 14, 3); c.fill();
  });
  // Hanging sign (diff: wheat -> cupcake, colour swap)
  line(c, 252, 0, 252, 44, '#8a5a34', 3); line(c, 348, 0, 348, 44, '#8a5a34', 3);
  c.fillStyle = alt.has('sign') ? '#2e7d74' : '#a34a3c';
  rr(c, 216, 44, 168, 80, 12); c.fill();
  c.strokeStyle = '#f7e3c2'; c.lineWidth = 3; rr(c, 224, 52, 152, 64, 9); c.stroke();
  text(c, 'BAKERY', 300, 76, 30, '#f7e3c2');
  if (alt.has('sign')) { // cupcake mark
    poly(c, [[286, 112], [314, 112], [308, 94], [292, 94]], '#f2d16b');
    ell(c, 300, 92, 15, 9, '#f6f1e2'); circ(c, 300, 82, 4.6, '#c93b3b');
  } else { // wheat mark
    line(c, 300, 116, 300, 88, '#f2d16b', 3);
    for (const dy of [0, 9, 18]) {
      ell(c, 291, 92 + dy, 8, 4, '#f2d16b', -0.7);
      ell(c, 309, 92 + dy, 8, 4, '#f2d16b', 0.7);
    }
  }
  // Pendant lamps (diff: middle one out)
  [196, 300, 404].forEach((x, i) => {
    line(c, x, 128, x, 156, '#6e4a2a', 3);
    const lit = !(i === 1 && alt.has('lamp'));
    poly(c, [[x - 24, 182], [x + 24, 182], [x + 10, 154], [x - 10, 154]], '#3f7d8c');
    circ(c, x, 186, 8, lit ? '#ffd95e' : '#9a938a');
    if (lit) {
      const g = c.createRadialGradient(x, 190, 4, x, 190, 58);
      g.addColorStop(0, 'rgba(255,217,94,.4)'); g.addColorStop(1, 'rgba(255,217,94,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, 190, 58, 0, TAU); c.fill();
    }
  });
  // Wall clock (diff: hands move)
  circ(c, 500, 104, 42, '#f7efdd');
  c.strokeStyle = '#8a5a34'; c.lineWidth = 6;
  c.beginPath(); c.arc(500, 104, 42, 0, TAU); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    circ(c, 500 + Math.sin(a) * 33, 104 - Math.cos(a) * 33, i % 3 ? 1.8 : 3, '#8a5a34');
  }
  const hourA = (alt.has('clock') ? 9.2 : 4.05) / 12 * TAU;
  const minA = (alt.has('clock') ? 12 : 2) / 60 * TAU;
  line(c, 500, 104, 500 + Math.sin(hourA) * 20, 104 - Math.cos(hourA) * 20, '#4a3421', 5);
  line(c, 500, 104, 500 + Math.sin(minA) * 30, 104 - Math.cos(minA) * 30, '#4a3421', 3.4);
  circ(c, 500, 104, 4, '#a34a3c');
  // Counter
  c.fillStyle = '#96603a'; c.fillRect(196, 392, 330, 66);
  c.fillStyle = '#b57a48'; c.fillRect(186, 378, 350, 16);
  c.strokeStyle = 'rgba(80,48,20,.5)'; c.lineWidth = 3;
  for (const x of [268, 352, 436]) line(c, x, 396, x, 454, 'rgba(80,48,20,.5)', 3);
  // Layer cake on a stand (diff: a cherry missing)
  ell(c, 300, 378, 66, 10, '#e8dcc2');
  line(c, 300, 378, 300, 392, '#c9b896', 7);
  c.fillStyle = '#f6e7d8'; rr(c, 248, 330, 104, 44, 8); c.fill();
  c.fillStyle = '#e88ca0'; rr(c, 248, 330, 104, 16, 8); c.fill();
  for (let i = 0; i < 6; i++) ell(c, 258 + i * 17, 348, 7, 6, '#e88ca0');
  c.fillStyle = '#f6e7d8'; rr(c, 264, 296, 72, 38, 8); c.fill();
  c.fillStyle = '#f2b8c6'; rr(c, 264, 296, 72, 14, 7); c.fill();
  const cherries = alt.has('cherries') ? [[278, 290], [322, 290]] : [[278, 290], [300, 284], [322, 290]];
  for (const [x, y] of cherries) {
    circ(c, x, y, 8, '#c93b3b');
    circ(c, x - 2.5, y - 2.5, 2.4, 'rgba(255,255,255,.75)');
    line(c, x, y - 7, x + 5, y - 15, '#5d8f3e', 2);
  }
  // Bread loaves left of cake
  for (const [x, y] of [[222, 362], [222, 338]]) {
    ell(c, x, y, 26, 15, '#d99a55');
    c.strokeStyle = 'rgba(140,90,40,.7)'; c.lineWidth = 2.4;
    for (const dx of [-12, 0, 12]) line(c, x + dx - 5, y - 8, x + dx + 5, y - 2, 'rgba(140,90,40,.7)', 2.4);
  }
  // Tray of rolls (diff: one roll gone)
  c.fillStyle = '#c9b896'; rr(c, 396, 430, 116, 14, 5); c.fill();
  const rollAt = [[420, 420], [452, 414], [484, 420], [436, 434], [468, 434]];
  rollAt.forEach(([x, y], i) => {
    if (i === 1 && alt.has('rolls')) return;
    ell(c, x, y, 17, 12, '#e0a55c');
    c.strokeStyle = 'rgba(140,90,40,.65)'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(x, y - 2, 9, 5.5, 0, Math.PI, TAU); c.stroke();
  });
  // Potted plant (diff: gains a flower)
  poly(c, [[516, 404], [564, 404], [556, 452], [524, 452]], '#b85c38');
  c.fillStyle = '#9c4a2c'; c.fillRect(512, 394, 56, 13);
  for (const [dx, dy, rot] of [[-18, -34, -0.7], [0, -48, 0], [18, -34, 0.7], [-9, -24, -0.35], [10, -26, 0.4]]) {
    ell(c, 540 + dx, 394 + dy, 9, 22, '#5d9e4c', rot);
  }
  if (alt.has('plant')) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      circ(c, 540 + Math.cos(a) * 10, 338 + Math.sin(a) * 10, 8, '#e88ca0');
    }
    circ(c, 540, 338, 6.5, '#ffd95e');
  }
  // Chalkboard menu
  c.fillStyle = '#3c4a42'; rr(c, 36, 36, 128, 104, 6); c.fill();
  c.strokeStyle = '#8a5a34'; c.lineWidth = 6; rr(c, 36, 36, 128, 104, 6); c.stroke();
  text(c, 'TODAY', 100, 58, 19, '#f7efdd');
  c.strokeStyle = 'rgba(247,239,221,.75)'; c.lineWidth = 2.4;
  for (const [y, w] of [[80, 84], [98, 64], [116, 76]]) line(c, 100 - w / 2, y, 100 + w / 2, y, 'rgba(247,239,221,.75)', 2.4);
  // Mouse by the flour sack (diff: gone)
  c.fillStyle = '#e8dcc2'; rr(c, 120, 462, 74, 58, 14); c.fill();
  text(c, 'FLOUR', 157, 492, 17, '#9c7a4a');
  if (!alt.has('mouse')) {
    ell(c, 196, 498, 20, 12, '#9a938e');
    circ(c, 178, 490, 10, '#9a938e');
    circ(c, 172, 480, 6, '#9a938e'); circ(c, 172, 480, 3, '#e8b8c0');
    circ(c, 174, 489, 2, '#2c2c2c');
    circ(c, 168, 494, 2.6, '#e88ca0');
    c.beginPath(); c.moveTo(214, 502);
    c.quadraticCurveTo(240, 506, 246, 488);
    c.strokeStyle = '#d9a0a8'; c.lineWidth = 3.4; c.lineCap = 'round'; c.stroke();
  }
  // Cat asleep on the counter end — same in both, a decoy detail
  ell(c, 492, 368, 30, 13, '#8a7a6e');
  circ(c, 466, 362, 12, '#8a7a6e');
  poly(c, [[457, 354], [459, 342], [466, 352]], '#8a7a6e');
  poly(c, [[468, 352], [474, 342], [477, 354]], '#8a7a6e');
  line(c, 460, 364, 466, 364, '#4a3c30', 2);
  const breathe = Math.sin(t * 1.6) * 1.2;
  ell(c, 496, 360 + breathe * 0.3, 20, 11 + breathe * 0.4, '#97867a');
}

// ---------------------------------------------------------------- garden
function paintGarden(c, alt, t) {
  c.fillStyle = grad(c, 0, 540, [[0, '#131c3f'], [0.6, '#24365e'], [1, '#2e4a5e']]);
  c.fillRect(0, 0, 600, 540);
  starField(c, 123, 110, 600, 330, 'rgba(240,246,255,.85)');
  // Moon (diff: crescent -> full)
  if (alt.has('moon')) {
    circ(c, 96, 84, 34, '#f4ecd2');
    circ(c, 84, 72, 7, '#e2d4ae'); circ(c, 110, 98, 5, '#e2d4ae');
  } else {
    circ(c, 96, 84, 34, '#f4ecd2');
    circ(c, 116, 70, 30, '#18224a');
  }
  circ(c, 96, 84, 52, 'rgba(244,236,210,.14)');
  // Comet (diff: appears)
  if (alt.has('comet')) {
    const g = c.createLinearGradient(392, 108, 468, 58);
    g.addColorStop(0, 'rgba(160,220,255,0)');
    g.addColorStop(1, 'rgba(200,240,255,.9)');
    c.strokeStyle = g; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(392, 108); c.lineTo(464, 62); c.stroke();
    circ(c, 468, 60, 8, '#eaf7ff');
    circ(c, 468, 60, 15, 'rgba(180,225,255,.35)');
  }
  // Distant hills + pines
  poly(c, [[0, 380], [0, 300], [140, 262], [300, 306], [450, 268], [600, 312], [600, 380]], '#1d2f47');
  const pine = (x, y, s, col) => {
    poly(c, [[x - 20 * s, y], [x, y - 52 * s], [x + 20 * s, y]], col);
    poly(c, [[x - 15 * s, y - 30 * s], [x, y - 76 * s], [x + 15 * s, y - 30 * s]], col);
    c.fillStyle = '#3a2a1c'; c.fillRect(x - 3 * s, y, 6 * s, 12 * s);
  };
  pine(52, 330, 1.1, '#16283e'); pine(150, 318, 0.85, '#16283e');
  pine(548, 326, 1.05, '#16283e'); pine(470, 310, 0.75, '#16283e');
  // Ground
  c.fillStyle = grad(c, 380, 540, [[0, '#2c5a44'], [1, '#1d4030']]);
  c.fillRect(0, 380, 600, 160);
  ell(c, 300, 540, 380, 90, 'rgba(255,255,255,.045)');
  // Stone path
  const rnd = seeded(211);
  for (let i = 0; i < 7; i++) {
    const y = 404 + i * 20, x = 300 + Math.sin(i * 1.3) * 26 + (rnd() - 0.5) * 8;
    ell(c, x, y, 26 - i * 1.2, 8, 'rgba(190,200,205,.5)');
  }
  // Fence (diff: a picket missing at the right end)
  c.fillStyle = '#6e5136';
  c.fillRect(430, 404, 170, 7); c.fillRect(430, 432, 170, 7);
  for (let i = 0; i < 7; i++) {
    const x = 438 + i * 24;
    if (i === 5 && alt.has('fence')) continue;
    poly(c, [[x, 452], [x, 398], [x + 6, 390], [x + 12, 398], [x + 12, 452]], '#7d5c3e');
  }
  // Big tree with owl (diff: eyes open)
  c.fillStyle = '#4a3421';
  poly(c, [[492, 440], [504, 300], [522, 300], [534, 440]], '#4a3421');
  line(c, 512, 330, 462, 282, '#4a3421', 13);
  line(c, 514, 316, 556, 268, '#4a3421', 11);
  for (const [x, y, r] of [[470, 240, 52], [540, 226, 56], [506, 196, 58], [448, 282, 38], [562, 282, 40]]) {
    circ(c, x, y, r, '#24503c');
  }
  for (const [x, y, r] of [[486, 222, 34], [532, 252, 30], [462, 262, 24]]) circ(c, x, y, r, '#2c5f46');
  // Owl on the branch
  ell(c, 516, 240, 17, 21, '#8a6a4a');
  ell(c, 516, 248, 11, 14, '#c9a878');
  circ(c, 516, 222, 14, '#97754f');
  poly(c, [[504, 212], [506, 200], [512, 210]], '#97754f');
  poly(c, [[520, 210], [526, 200], [528, 212]], '#97754f');
  if (alt.has('owl')) {
    circ(c, 510, 222, 5.6, '#f4ecd2'); circ(c, 522, 222, 5.6, '#f4ecd2');
    circ(c, 510, 222, 2.8, '#1c1c22'); circ(c, 522, 222, 2.8, '#1c1c22');
  } else {
    line(c, 505, 222, 515, 222, '#3a2a1c', 2.6);
    line(c, 517, 222, 527, 222, '#3a2a1c', 2.6);
  }
  poly(c, [[512, 228], [520, 228], [516, 234]], '#e8a13a');
  // Telescope on tripod (diff: aims lower)
  const aim = alt.has('scope') ? 0.32 : -0.62; // radians from horizontal
  line(c, 330, 392, 300, 452, '#5a4632', 6);
  line(c, 330, 392, 362, 452, '#5a4632', 6);
  line(c, 330, 392, 330, 456, '#4a3828', 6);
  c.save(); c.translate(330, 372); c.rotate(aim);
  c.fillStyle = '#b8893c'; rr(c, -58, -13, 116, 26, 12); c.fill();
  c.fillStyle = '#8a6428'; rr(c, 38, -15, 24, 30, 8); c.fill();
  c.fillStyle = '#a8d8ea'; ell(c, 60, 0, 5, 12, '#a8d8ea');
  c.fillStyle = '#6e5136'; rr(c, -74, -7, 18, 14, 5); c.fill();
  c.restore();
  circ(c, 330, 390, 9, '#6e5136');
  // Observer's stool + star chart
  c.fillStyle = '#7d5c3e'; rr(c, 252, 428, 44, 10, 4); c.fill();
  line(c, 260, 438, 256, 462, '#6e5136', 5); line(c, 288, 438, 292, 462, '#6e5136', 5);
  c.fillStyle = '#f0e6ce'; rr(c, 384, 424, 46, 34, 3); c.fill();
  c.save(); c.translate(384, 424); starField(c, 78, 10, 42, 30, '#7a6a4e'); c.restore();
  // Fireflies (diff: the cluster drifts right and spreads)
  const drift = alt.has('firefly') ? 54 : 0;
  const frnd = seeded(301);
  for (let i = 0; i < 16; i++) {
    const bx = 190 + frnd() * 130 + drift, by = 140 + frnd() * 90;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.7 + i * 1.9));
    circ(c, bx, by, 7, `rgba(255,240,160,${0.16 * tw})`);
    circ(c, bx, by, 2.4, `rgba(255,246,190,${0.95 * tw})`);
  }
  // Garden lantern on a post (diff: out)
  line(c, 216, 452, 216, 442, '#3a2c1e', 7);
  c.fillStyle = '#3a2c1e'; c.fillRect(196, 398, 40, 8);
  poly(c, [[192, 400], [216, 382], [240, 400]], '#2c2118');
  if (alt.has('lantern')) {
    c.fillStyle = '#4a4a52'; rr(c, 202, 406, 28, 36, 5); c.fill();
  } else {
    lantern(c, 216, 424, 17, '#f2c14e');
  }
  // Toadstools (diff: spots appear)
  const shroom = (x, y, s, spots) => {
    c.fillStyle = '#efe4cc'; rr(c, x - 7 * s, y, 14 * s, 26 * s, 6 * s); c.fill();
    c.beginPath(); c.ellipse(x, y + 2 * s, 26 * s, 17 * s, 0, Math.PI, TAU);
    c.fillStyle = '#c94a3c'; c.fill();
    if (spots) {
      for (const [dx, dy, r] of [[-13, -9, 4.4], [2, -14, 5.2], [14, -7, 3.8], [-4, -4, 3.2]]) {
        circ(c, x + dx * s, y + dy * s, r * s, '#f7efdd');
      }
    }
  };
  shroom(128, 468, 1.15, alt.has('mushroom'));
  shroom(176, 492, 0.72, true);
  shroom(84, 500, 0.58, true);
  // Flower bed (diff: pink -> violet)
  ell(c, 452, 502, 96, 30, '#24483a');
  const petal = alt.has('flowers') ? '#9a6ae0' : '#e88ca0';
  const fl = seeded(401);
  for (let i = 0; i < 14; i++) {
    const x = 378 + fl() * 148, y = 478 + fl() * 40;
    line(c, x, y + 12, x, y, '#3f7d52', 2.4);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * TAU;
      circ(c, x + Math.cos(a) * 5.4, y + Math.sin(a) * 5.4, 4.6, petal);
    }
    circ(c, x, y, 3.4, '#ffd95e');
  }
  // Grass blades
  c.strokeStyle = '#3f7d52'; c.lineWidth = 2.2;
  const gr = seeded(503);
  for (let i = 0; i < 40; i++) {
    const x = gr() * 600, y = 420 + gr() * 112;
    line(c, x, y, x + (gr() - 0.5) * 8, y - 10 - gr() * 8, '#3f7d52', 2.2);
  }
  // Cat silhouette on the wall (diff: appears)
  c.fillStyle = '#5d5249'; c.fillRect(16, 356, 108, 14);
  c.fillStyle = '#4d433b'; c.fillRect(16, 370, 108, 60);
  c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2;
  for (const y of [390, 410]) line(c, 16, y, 124, y, 'rgba(0,0,0,.3)', 2);
  if (alt.has('cat')) cat(c, 72, 336, 0.85, '#141824', true);
  // Watering can decoy
  ell(c, 560, 492, 22, 17, '#3f7d8c');
  poly(c, [[542, 486], [516, 468], [524, 460], [546, 476]], '#3f7d8c');
  c.beginPath(); c.arc(560, 478, 15, Math.PI, TAU);
  c.strokeStyle = '#3f7d8c'; c.lineWidth = 4; c.stroke();
}

export const PAINTERS = {
  market: paintMarket,
  lighthouse: paintLighthouse,
  bakery: paintBakery,
  garden: paintGarden,
};
