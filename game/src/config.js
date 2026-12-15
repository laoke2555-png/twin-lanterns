// Twin Lanterns — level table and the difference hotspots for each scene.
// Coordinates live in scene space: one panel is 600x540, origin top-left.
// The left panel always paints the scene as-is; the right panel paints it
// with every difference in `diffs` switched on. A click within `r` pixels
// of a hotspot (in either panel) marks that difference found.

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PANEL_W = 600;
export const PANEL_H = 540;
export const PANEL_Y = 108;
export const PANEL_X = [24, 656]; // left, right

export const LEVELS = [
  {
    id: 'market',
    name: 'Lantern Market',
    sub: 'Dusk on Tea Street',
    time: 150,
    hints: 3,
    diffs: [
      { id: 'moon',    x: 512, y: 66,  r: 44, label: 'The moon changed its phase' },
      { id: 'lantern', x: 300, y: 128, r: 40, label: 'One lantern burns a different colour' },
      { id: 'sign',    x: 118, y: 262, r: 46, label: 'The shop sign says something else' },
      { id: 'window',  x: 470, y: 238, r: 42, label: 'A window went dark' },
      { id: 'cat',     x: 392, y: 452, r: 46, label: 'The market cat vanished' },
      { id: 'fruit',   x: 168, y: 448, r: 48, label: 'The crate holds different fruit' },
      { id: 'smoke',   x: 66,  y: 118, r: 42, label: 'The chimney smoke thinned out' },
    ],
  },
  {
    id: 'lighthouse',
    name: 'Gullrock Light',
    sub: 'Morning tide, one boat out',
    time: 165,
    hints: 3,
    diffs: [
      { id: 'band',    x: 150, y: 300, r: 46, label: 'A lighthouse stripe changed colour' },
      { id: 'flag',    x: 150, y: 96,  r: 42, label: 'The pennant flies the other way' },
      { id: 'sail',    x: 420, y: 356, r: 50, label: 'The boat hoisted a different sail' },
      { id: 'gulls',   x: 468, y: 92,  r: 48, label: 'A gull joined the flock' },
      { id: 'buoy',    x: 300, y: 470, r: 42, label: 'The buoy was repainted' },
      { id: 'lamp',    x: 150, y: 168, r: 40, label: 'The lamp room went dark' },
      { id: 'star',    x: 516, y: 486, r: 42, label: 'A starfish appeared on the rock' },
      { id: 'cloud',   x: 330, y: 70,  r: 48, label: 'That cloud lost its puff' },
    ],
  },
  {
    id: 'bakery',
    name: 'The Corner Bakery',
    sub: 'Warm bread, one quiet mouse',
    time: 180,
    hints: 3,
    diffs: [
      { id: 'clock',   x: 500, y: 104, r: 46, label: 'The clock tells a different time' },
      { id: 'cherries',x: 300, y: 300, r: 48, label: 'The cake lost a cherry' },
      { id: 'jars',    x: 96,  y: 196, r: 46, label: 'A jam jar changed flavour' },
      { id: 'sign',    x: 300, y: 84,  r: 52, label: 'The hanging sign was repainted' },
      { id: 'rolls',   x: 452, y: 420, r: 48, label: 'A roll is missing from the tray' },
      { id: 'plant',   x: 540, y: 330, r: 44, label: 'The plant sprouted a flower' },
      { id: 'curtain', x: 120, y: 330, r: 48, label: 'The curtain pattern changed' },
      { id: 'mouse',   x: 196, y: 494, r: 44, label: 'The mouse slipped away' },
      { id: 'lamp',    x: 300, y: 170, r: 40, label: 'A pendant lamp went out' },
    ],
  },
  {
    id: 'garden',
    name: 'Night Garden Observatory',
    sub: 'Fireflies and one small telescope',
    time: 210,
    hints: 3,
    diffs: [
      { id: 'moon',    x: 96,  y: 84,  r: 44, label: 'The moon is fuller tonight' },
      { id: 'comet',   x: 430, y: 80,  r: 50, label: 'A comet streaked past' },
      { id: 'scope',   x: 330, y: 330, r: 52, label: 'The telescope aims elsewhere' },
      { id: 'owl',     x: 516, y: 236, r: 46, label: 'The owl opened its eyes' },
      { id: 'mushroom',x: 128, y: 470, r: 46, label: 'The toadstool gained spots' },
      { id: 'flowers', x: 452, y: 486, r: 50, label: 'The flower bed changed colour' },
      { id: 'lantern', x: 216, y: 420, r: 44, label: 'The garden lantern went out' },
      { id: 'fence',   x: 540, y: 420, r: 44, label: 'A fence picket is missing' },
      { id: 'firefly', x: 250, y: 180, r: 46, label: 'The fireflies drifted apart' },
      { id: 'cat',     x: 70,  y: 330, r: 44, label: 'A cat silhouette came to watch' },
    ],
  },
];

export const SCORE = {
  find: 100,
  streakStep: 15,
  misclick: -40,
  misclickSeconds: 3,
  hint: -75,
  secondBonus: 2, // per second left when a level is cleared
};
