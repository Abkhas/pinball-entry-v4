// TIDELIGHT — table-geometry.js: the one fixed map of the abyss table.
// Every module reads its positions, paths and palette from here, so the art,
// the physics and the staged screenshots all describe the same machine.

export const VIEW_W = 1280;
export const VIEW_H = 800;

export const TABLE = { x: 258, y: 40, w: 764, h: 744 };
export const PF = { left: 278, right: 1002, top: 58, bottom: 752, cx: 640 };

export const C = {
  void: '#020812',
  navy: '#041527',
  deep: '#062238',
  waterTop: '#0a6f7c',
  waterMid: '#07495f',
  waterLow: '#03243c',
  waterFloor: '#021522',
  teal: '#18d8c6',
  cyan: '#54f7ff',
  mint: '#8dffc6',
  green: '#46f39b',
  pearl: '#f2ffff',
  gold: '#ffd479',
  amber: '#ffb347',
  coral: '#ff8a7a',
  dim: '#0e3448',
  dimLine: '#1a4f63',
  rail: '#2b7f93',
  railHi: '#7fe9f2',
  ink: '#03101d',
  white: '#eaffff',
  glass: 'rgba(5, 26, 42, 0.88)',
};

const seg = (x1, y1, x2, y2) => ({ a: { x: x1, y: y1 }, b: { x: x2, y: y2 } });

export const WALLS = [
  // top arch, left shoulder to right shoulder
  seg(278, 190, 282, 150), seg(282, 150, 292, 116), seg(292, 116, 314, 90),
  seg(314, 90, 346, 72), seg(346, 72, 386, 62), seg(386, 62, 436, 58),
  seg(436, 58, 846, 58), seg(846, 58, 896, 64), seg(896, 64, 936, 78),
  seg(936, 78, 966, 100), seg(966, 100, 988, 130), seg(988, 130, 998, 160),
  seg(998, 160, 1002, 190),
  // left and right side rails
  seg(278, 190, 278, 700), seg(1002, 190, 1002, 700),
  // lower left and right aprons, leaving the drain mouth open
  seg(278, 700, 320, 716), seg(320, 716, 380, 730), seg(380, 730, 452, 740),
  seg(1002, 700, 960, 716), seg(960, 716, 900, 730), seg(900, 730, 828, 740),
  seg(452, 740, 556, 750), seg(828, 740, 724, 750),
  // plunger lane: inner guide, curved gate at the top, and a floor
  seg(930, 708, 930, 168), seg(930, 168, 918, 132), seg(918, 132, 896, 108),
  seg(896, 108, 870, 96), seg(930, 708, 1002, 708),
];

// The two slingshots: the long face is what the ball actually strikes.
export const SLINGS = [
  { a: { x: 320, y: 604 }, b: { x: 398, y: 652 }, cx: 366, cy: 626, side: 'left' },
  { a: { x: 960, y: 604 }, b: { x: 882, y: 652 }, cx: 914, cy: 626, side: 'right' },
];
export const SLING_TRI = [
  [{ x: 320, y: 604 }, { x: 414, y: 588 }, { x: 398, y: 652 }],
  [{ x: 960, y: 604 }, { x: 866, y: 588 }, { x: 882, y: 652 }],
];

export const BALL_RADIUS = 10.5;
export const BUMPERS = [
  { x: 432, y: 306, r: 31 },
  { x: 640, y: 282, r: 31 },
  { x: 834, y: 312, r: 31 },
];
export const BUMPER_VALUE = 100;

export const ROLLOVERS = [
  { x: 540, y: 154, label: 'TIDE' },
  { x: 640, y: 140, label: 'REEF' },
  { x: 744, y: 154, label: 'SUN' },
];
export const ROLLOVER_VALUE = 500;

export const SPINNER = { x: 640, y: 506, r: 38 };
export const SPINNER_VALUE = 250;

export const DROP_BANK = {
  x: 760, y: 468, dx: 32, dy: 12, w: 26, h: 50,
  angle: -0.18, letters: ['A', 'B', 'Y', 'S', 'S'],
};
export const DROP_VALUE = 500;
export const BANK_VALUE = 10000;

export const FLIPPERS = [
  { side: 'left', x: 512, y: 664, len: 104, rest: 0.52, up: -0.52, r: 8 },
  { side: 'right', x: 768, y: 664, len: 104, rest: Math.PI - 0.52, up: Math.PI + 0.52, r: 8 },
];
export const FLIPPER_R = 8;
export const SNAP_BONUS = 5000;

export const SPIRAL_MOUTH = { x: 612, y: 238, r: 28 };
export const SPIRAL_PATH = [
  { x: 612, y: 238 }, { x: 556, y: 278 }, { x: 600, y: 320 },
  { x: 690, y: 342 }, { x: 706, y: 392 }, { x: 656, y: 426 },
];
export const SPIRAL_EXIT = { x: 656, y: 426, vx: -90, vy: 360 };
export const SPIRAL_VALUE = 12500;

export const CURRENT_MOUTH = { x: 352, y: 466, r: 28 };
export const CURRENT_PATH = [
  { x: 352, y: 466 }, { x: 324, y: 380 }, { x: 332, y: 268 },
  { x: 382, y: 182 }, { x: 472, y: 132 }, { x: 606, y: 114 },
  { x: 748, y: 120 }, { x: 858, y: 158 }, { x: 912, y: 246 },
  { x: 920, y: 360 }, { x: 884, y: 420 },
];
export const CURRENT_EXIT = { x: 884, y: 420, vx: -260, vy: 220 };
export const CURRENT_VALUE = 8000;

export const PEARL = { x: 612, y: 198, r: 18 };
export const JACKPOT_BASE = 250000;
export const LOCK_VALUE = 15000;
export const ZONE_VALUE = 20000;

// The fifth rung: three crown shards across the lower table, directly above the
// paddles.  They are solid only while the CROWN bank is lit, so the early table
// plays exactly as before and the last zone adds a real centre-shot target.
export const CROWN_TARGETS = [
  { x: 500, y: 606, r: 16 },
  { x: 640, y: 606, r: 16 },
  { x: 780, y: 606, r: 16 },
];
export const CROWN_SHARD_VALUE = 150000;
export const CROWN_JACKPOT = 750000;
export const CROWN_TIME = 18;
export const CROWN_MAX_MULT = 5;

export const PLUNGER = {
  x: 966, y: 700, laneLeft: 930, laneRight: 1002,
  top: 158, floor: 708, minLaunch: 520, maxLaunch: 1480,
};
export const DRAIN = { left: 556, right: 724, y: 744 };
export const OUTLANES = [{ x: 470, y: 706 }, { x: 810, y: 706 }];
export const INLANES = [{ x: 542, y: 690 }, { x: 738, y: 690 }];

export const ZONE_BANDS = [
  { y0: 58, y1: 230, name: 'SHALLOWS', tint: '#0b6f7c' },
  { y0: 230, y1: 396, name: 'TWILIGHT', tint: '#0a5268' },
  { y0: 396, y1: 520, name: 'MIDNIGHT', tint: '#07374f' },
  { y0: 520, y1: 596, name: 'ABYSS', tint: '#041f33' },
  { y0: 596, y1: 752, name: 'CROWN', tint: '#123c48' },
];

export const DECK = { left: 18, leftW: 225, right: 1037, rightW: 225 };
export const BUTTONS = {
  nudge: { x: 1048, y: 556, w: 96, h: 36 },
  proof: { x: 1154, y: 556, w: 100, h: 36 },
};

export const HIGH_SCORE = 2480000;
export const HIGH_TARGET = 3000000;

export function tablePath(ctx) {
  ctx.beginPath();
  ctx.rect(TABLE.x, TABLE.y, TABLE.w, TABLE.h);
}

// The two lit-lane arrows that advertise the ramps and their current value.
export const RAMP_LABELS = {
  spiral: { x: 704, y: 258, angle: -0.08 },
  current: { x: 372, y: 548, angle: 0 },
};
