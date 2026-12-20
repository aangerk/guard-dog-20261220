// World's Worst Guard Dog: The Snack Heist
// One original, completely WORDLESS cartoon picture -> /output/entry.png
// (1024x1024 PNG). There is no lettering of any kind in the picture --
// this file does not even contain a font.
//
// The gag, in one glance: midnight in the kitchen. The guard dog --
// spiked collar, shiny star badge, chest puffed out -- is not guarding
// anything. Beaming with dopey pride, tongue lolling, tail wagging in a
// blur, it plays room-service waiter for the intruder: one paw holds up
// a silver serving tray piled with cookies, a cupcake, sausages and
// cheese, the other paw gives an enthusiastic thumbs-up. On the counter
// the tiny raccoon burglar (natural bandit mask, loot sack already
// bulging beside it) sits like a pampered guest, smugly reaching for a
// cookie off the tray while hugging another. Hearts float between them.
// The tipped, empty cookie jar on the counter says the raid is well
// under way -- and the "guard" is the accomplice.
//
// The picture is drawn programmatically below (flat vector shapes
// rasterised with 2x supersampling, then PNG-encoded), so the program is
// fully deterministic and self-contained: Node standard library only
// (node:fs, node:path, node:zlib), no network, no clock, no randomness,
// no external assets, and no embedded image blob.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

type RGB = [number, number, number];

const SIZE = 1024;
const SS = 2; // supersampling factor for anti-aliasing
const S = SIZE * SS;
const buf = new Uint8Array(S * S * 3);

function hex(h: string): RGB {
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
}

// Palette: warm midnight kitchen, golden dog hero, grey raccoon guest.
const INK = hex("#26303e"); // outlines
const WALL_TOP = hex("#f7e3c3");
const WALL_BOT = hex("#f2cf9f");
const NIGHT = hex("#1d3557");
const MOON = hex("#ffe9a8");
const CABINET = hex("#2a9d8f");
const CABINET_DARK = hex("#1f7a6e");
const COUNTER_TOP = hex("#fff6e8");
const COUNTER_EDGE = hex("#e8cfa8");
const FLOOR = hex("#d9a066");
const DOG = hex("#f2b04e");
const DOG_DARK = hex("#d98a2b");
const EAR = hex("#a8641f");
const CREAM = hex("#fff3e0");
const PINK = hex("#f78fb3");
const TONGUE = hex("#f2708a");
const RED = hex("#e63946");
const GOLD = hex("#ffd166");
const SILVER = hex("#dfe7ef");
const SILVER_DARK = hex("#aebfd0");
const RACCOON = hex("#8d99ae");
const RACCOON_DARK = hex("#5b6779");
const MASK = hex("#2b2d42");
const COOKIE = hex("#c97b3d");
const COOKIE_DARK = hex("#8a4f21");
const CHOC = hex("#5c3317");
const SACK = hex("#b08968");
const SACK_DARK = hex("#8a6a4e");
const WHITE = hex("#ffffff");

// --- raster core -----------------------------------------------------------
// Every shape is painted in 1024-space over its bounding box; the pixel
// test decides coverage. Painting order is painter's algorithm.

function paint(
  x0: number, y0: number, x1: number, y1: number,
  color: RGB, alpha: number,
  inside: (x: number, y: number) => boolean,
): void {
  const px0 = Math.max(0, Math.floor(x0 * SS));
  const py0 = Math.max(0, Math.floor(y0 * SS));
  const px1 = Math.min(S - 1, Math.ceil(x1 * SS));
  const py1 = Math.min(S - 1, Math.ceil(y1 * SS));
  for (let py = py0; py <= py1; py++) {
    const y = (py + 0.5) / SS;
    let i = (py * S + px0) * 3;
    for (let px = px0; px <= px1; px++, i += 3) {
      const x = (px + 0.5) / SS;
      if (!inside(x, y)) continue;
      if (alpha >= 1) {
        buf[i] = color[0]; buf[i + 1] = color[1]; buf[i + 2] = color[2];
      } else {
        buf[i] = Math.round(buf[i] * (1 - alpha) + color[0] * alpha);
        buf[i + 1] = Math.round(buf[i + 1] * (1 - alpha) + color[1] * alpha);
        buf[i + 2] = Math.round(buf[i + 2] * (1 - alpha) + color[2] * alpha);
      }
    }
  }
}

function rect(x: number, y: number, w: number, h: number, color: RGB, alpha = 1): void {
  paint(x, y, x + w, y + h, color, alpha, (px, py) => px >= x && px < x + w && py >= y && py < y + h);
}

function rrect(x: number, y: number, w: number, h: number, r: number, color: RGB, alpha = 1): void {
  paint(x, y, x + w, y + h, color, alpha, (px, py) => {
    const qx = Math.max(x + r - px, px - (x + w - r), 0);
    const qy = Math.max(y + r - py, py - (y + h - r), 0);
    return qx * qx + qy * qy <= r * r && px >= x && px < x + w && py >= y && py < y + h;
  });
}

function orrect(x: number, y: number, w: number, h: number, r: number, fill: RGB, o = 7): void {
  rrect(x - o, y - o, w + 2 * o, h + 2 * o, r + o, INK);
  rrect(x, y, w, h, r, fill);
}

function ellipse(cx: number, cy: number, rx: number, ry: number, color: RGB, alpha = 1, rot = 0): void {
  const c = Math.cos(rot), s = Math.sin(rot);
  const ex = Math.sqrt(rx * rx * c * c + ry * ry * s * s);
  const ey = Math.sqrt(rx * rx * s * s + ry * ry * c * c);
  paint(cx - ex, cy - ey, cx + ex, cy + ey, color, alpha, (px, py) => {
    const dx = px - cx, dy = py - cy;
    const u = (dx * c + dy * s) / rx;
    const v = (-dx * s + dy * c) / ry;
    return u * u + v * v <= 1;
  });
}

function oellipse(cx: number, cy: number, rx: number, ry: number, fill: RGB, o = 7, rot = 0): void {
  ellipse(cx, cy, rx + o, ry + o, INK, 1, rot);
  ellipse(cx, cy, rx, ry, fill, 1, rot);
}

function poly(points: Array<[number, number]>, color: RGB, alpha = 1): void {
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  paint(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), color, alpha, (px, py) => {
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [xi, yi] = points[i], [xj, yj] = points[j];
      if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  });
}

// Outlined polygon: ink under-stroke along every edge, fill on top.
function opoly(points: Array<[number, number]>, fill: RGB, o = 6): void {
  poly(points, fill);
  for (let i = 0; i < points.length; i++) {
    const a = points[i], b = points[(i + 1) % points.length];
    capsule(a[0], a[1], b[0], b[1], o * 2, INK);
  }
  poly(points, fill);
}

// Thick line segment with round caps.
function capsule(x1: number, y1: number, x2: number, y2: number, w: number, color: RGB, alpha = 1): void {
  const r = w / 2;
  const dx = x2 - x1, dy = y2 - y1;
  const len2 = dx * dx + dy * dy || 1;
  paint(
    Math.min(x1, x2) - r, Math.min(y1, y2) - r,
    Math.max(x1, x2) + r, Math.max(y1, y2) + r,
    color, alpha, (px, py) => {
      const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
      const ex = px - (x1 + t * dx), ey = py - (y1 + t * dy);
      return ex * ex + ey * ey <= r * r;
    },
  );
}

function ocapsule(x1: number, y1: number, x2: number, y2: number, w: number, fill: RGB, o = 7): void {
  capsule(x1, y1, x2, y2, w + 2 * o, INK);
  capsule(x1, y1, x2, y2, w, fill);
}

// Circular arc stroke, angles in radians.
function arc(cx: number, cy: number, r: number, w: number, a0: number, a1: number, color: RGB, alpha = 1): void {
  paint(cx - r - w, cy - r - w, cx + r + w, cy + r + w, color, alpha, (px, py) => {
    const dx = px - cx, dy = py - cy;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (Math.abs(d - r) > w / 2) return false;
    let a = Math.atan2(dy, dx);
    while (a < a0) a += Math.PI * 2;
    return a <= a1;
  });
}

function lerp(a: RGB, b: RGB, t: number): RGB {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

// A cookie: golden disc, darker rim, chocolate chips. No lettering, ever.
function cookie(cx: number, cy: number, r: number): void {
  oellipse(cx, cy, r, r * 0.92, COOKIE, 5);
  ellipse(cx, cy, r * 0.82, r * 0.74, hex("#dda15e"));
  for (const [dx, dy] of [[-0.35, -0.2], [0.3, -0.35], [0.05, 0.1], [-0.25, 0.38], [0.42, 0.3]] as Array<[number, number]>) {
    ellipse(cx + dx * r, cy + dy * r, r * 0.13, r * 0.11, CHOC);
  }
}

// A five-pointed star (the guard badge -- a shape, not a letter).
function star(cx: number, cy: number, r: number, color: RGB): void {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.45;
    pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
  }
  opoly(pts, color, 4);
}

// A plump heart (two lobes + a point).
function heart(cx: number, cy: number, s: number, color: RGB, alpha = 1): void {
  ellipse(cx - s * 0.42, cy - s * 0.25, s * 0.48, s * 0.48, color, alpha);
  ellipse(cx + s * 0.42, cy - s * 0.25, s * 0.48, s * 0.48, color, alpha);
  poly([[cx - s * 0.88, cy - s * 0.05], [cx + s * 0.88, cy - s * 0.05], [cx, cy + s * 0.95]], color, alpha);
}

function sparkle(cx: number, cy: number, r: number, color: RGB): void {
  poly([[cx, cy - r], [cx + r * 0.3, cy - r * 0.3], [cx + r, cy], [cx + r * 0.3, cy + r * 0.3],
    [cx, cy + r], [cx - r * 0.3, cy + r * 0.3], [cx - r, cy], [cx - r * 0.3, cy - r * 0.3]], color);
}

// --- the scene -------------------------------------------------------------

function drawScene(): void {
  // Kitchen wall, warm lamplight gradient.
  for (let y = 0; y < 700; y += 4) rect(0, y, SIZE, 4, lerp(WALL_TOP, WALL_BOT, y / 700));
  // Subtle wall tiles.
  for (let x = 0; x <= SIZE; x += 128) rect(x, 0, 3, 640, hex("#e5c491"), 0.5);
  for (let y = 0; y <= 640; y += 128) rect(0, y, SIZE, 3, hex("#e5c491"), 0.5);

  // Midnight window, top-left: the heist is a night job.
  orrect(56, 48, 272, 330, 26, NIGHT, 9);
  ellipse(248, 140, 44, 44, MOON);
  ellipse(230, 128, 40, 40, NIGHT); // crescent bite
  for (const [sx, sy, sr] of [[110, 110, 7], [160, 200, 6], [96, 280, 6], [262, 262, 7], [200, 322, 5], [130, 340, 5]] as Array<[number, number, number]>) {
    sparkle(sx, sy, sr + 5, WHITE);
  }
  rect(184, 48, 12, 330, hex("#8a5a33")); // window mullions
  rect(56, 204, 272, 12, hex("#8a5a33"));
  // Curtains.
  poly([[56, 48], [128, 48], [104, 300], [56, 330]], RED);
  poly([[328, 48], [256, 48], [280, 300], [328, 330]], RED);
  rect(44, 36, 296, 16, hex("#8a5a33"));

  // Wall cabinets, top-right, with round knobs (shapes only).
  orrect(620, 44, 356, 190, 18, CABINET, 8);
  rect(792, 44, 8, 190, CABINET_DARK);
  ellipse(764, 150, 13, 13, GOLD);
  ellipse(828, 150, 13, 13, GOLD);
  // (No hanging pans: in the first render they read as mouse ears
  // behind the raccoon's head. The kitchen stays uncluttered.)

  // The counter the snacks are being raided from.
  rect(0, 648, SIZE, 34, COUNTER_EDGE);
  rect(0, 640, SIZE, 22, COUNTER_TOP);
  rect(0, 682, SIZE, 342, CABINET);
  for (const cx of [120, 380, 640, 880]) {
    orrect(cx - 104, 716, 208, 250, 16, CABINET_DARK, 5);
    capsule(cx - 44, 756, cx + 44, 756, 13, GOLD);
  }
  rect(0, 682, SIZE, 10, CABINET_DARK);

  // (A tipped cookie jar sat at the counter's left end in the first
  // render but hid behind the dog's thumbs-up; the bulging loot sack
  // and counter crumbs carry the "raid in progress" beat instead.)

  // ---- the raccoon burglar, enthroned on the counter (right) ----
  // Striped tail curling out behind, big and unmistakable.
  ocapsule(884, 600, 962, 540, 74, RACCOON);
  ocapsule(962, 540, 950, 442, 68, RACCOON);
  capsule(918, 578, 956, 616, 20, RACCOON_DARK);
  capsule(944, 500, 986, 516, 20, RACCOON_DARK);
  capsule(924, 452, 964, 438, 18, RACCOON_DARK);
  // Body, seated like a pampered guest.
  oellipse(796, 536, 118, 112, RACCOON, 8);
  oellipse(796, 560, 74, 82, CREAM, 0);
  // Feet planted on the counter edge.
  oellipse(724, 640, 42, 20, RACCOON_DARK, 6);
  oellipse(868, 640, 42, 20, RACCOON_DARK, 6);
  // Ears.
  opoly([[716, 330], [700, 252], [772, 292]], RACCOON, 6);
  opoly([[876, 330], [892, 252], [820, 292]], RACCOON, 6);
  poly([[722, 316], [714, 272], [754, 296]], PINK);
  poly([[870, 316], [878, 272], [838, 296]], PINK);
  // Head.
  oellipse(796, 378, 118, 100, RACCOON, 8);
  // Bandit mask across the eyes -- nature's burglar disguise.
  ellipse(796, 366, 104, 40, MASK, 1, 0.02);
  ellipse(700, 380, 30, 26, MASK, 1, 0.5);
  ellipse(892, 380, 30, 26, MASK, 1, -0.5);
  // Smug, half-lidded, thoroughly pleased eyes inside the mask.
  oellipse(754, 366, 24, 20, WHITE, 4);
  oellipse(838, 366, 24, 20, WHITE, 4);
  ellipse(748, 372, 11, 12, INK); // pupils glancing at the tray
  ellipse(832, 372, 11, 12, INK);
  capsule(728, 352, 780, 346, 13, MASK); // heavy smug lids
  capsule(812, 346, 864, 352, 13, MASK);
  // Cheek fluff + snout + self-satisfied grin.
  poly([[688, 420], [646, 452], [700, 466]], RACCOON);
  poly([[904, 420], [946, 452], [892, 466]], RACCOON);
  oellipse(796, 434, 52, 38, CREAM, 0);
  oellipse(796, 416, 17, 12, INK, 4);
  arc(796, 430, 34, 8, Math.PI * 0.12, Math.PI * 0.88, INK); // grin
  ellipse(716, 428, 24, 15, PINK, 0.6); // blush of pure contentment
  ellipse(876, 428, 24, 15, PINK, 0.6);
  // Right paw hugging a bitten cookie to its chest: already looting
  // (review pass: fully visible, bite taken out of it).
  cookie(818, 578, 38);
  ellipse(852, 552, 17, 15, CREAM); // the bite
  ellipse(858, 574, 13, 12, CREAM);
  ocapsule(884, 516, 852, 560, 50, RACCOON);
  oellipse(848, 566, 27, 23, RACCOON_DARK, 6);

  // Bulging loot sack on the counter beside the raccoon, snacks poking
  // out (review pass: different loot from the tray -- a drumstick too).
  ocapsule(916, 540, 896, 486, 34, hex("#c97b3d"), 5); // drumstick meat
  ocapsule(896, 486, 884, 456, 15, CREAM, 4); // its bone
  ellipse(880, 450, 13, 13, CREAM);
  ellipse(894, 446, 12, 12, CREAM);
  cookie(934, 512, 26);
  ocapsule(958, 528, 986, 478, 30, hex("#e76f51")); // sausage link escaping
  ellipse(986, 474, 17, 17, hex("#e76f51"));
  opoly([[884, 640], [892, 556], [922, 528], [962, 528], [992, 556], [1000, 640]], SACK, 6);
  capsule(906, 552, 978, 552, 14, SACK_DARK); // tied neck
  ellipse(942, 600, 34, 30, SACK_DARK, 0.55); // bulge shading

  // ---- the guard dog (left/centre, huge, foreground) ----
  // Tail up and wagging, pure enthusiasm.
  ocapsule(520, 872, 622, 786, 62, DOG);
  ellipse(630, 780, 34, 34, CREAM);
  // Body standing upright, chest out.
  oellipse(352, 786, 204, 238, DOG, 9);
  oellipse(352, 830, 126, 168, CREAM, 0);
  // Feet.
  oellipse(252, 1006, 84, 34, DOG, 7);
  oellipse(452, 1006, 84, 34, DOG, 7);
  capsule(226, 986, 226, 1012, 7, INK);
  capsule(272, 986, 272, 1012, 7, INK);
  capsule(426, 986, 426, 1012, 7, INK);
  capsule(472, 986, 472, 1012, 7, INK);

  // Left arm: big enthusiastic thumbs-up to the burglar.
  ocapsule(196, 720, 124, 646, 86, DOG);
  // Thumbs-up: thumb capsule first (behind fist), fist over its base.
  ocapsule(84, 600, 76, 506, 44, CREAM, 6); // the thumb, way up
  oellipse(122, 618, 54, 52, CREAM, 7); // fist
  capsule(98, 600, 150, 600, 7, INK); // curled-finger lines
  capsule(98, 626, 150, 626, 7, INK);
  sparkle(58, 500, 20, GOLD);
  sparkle(196, 478, 15, GOLD);

  // Right arm extended, holding the serving tray up to the raccoon.
  ocapsule(512, 712, 636, 624, 88, DOG);
  oellipse(648, 614, 46, 34, CREAM, 7); // paw under the tray

  // The silver serving tray, piled high with raided snacks.
  oellipse(716, 584, 158, 30, SILVER, 7);
  ellipse(716, 578, 138, 20, hex("#f4f8fc"));
  // Sausage links, big and glossy at the tray's left end.
  ocapsule(584, 540, 644, 514, 38, hex("#e76f51"), 5);
  ocapsule(600, 508, 656, 486, 36, hex("#d95f43"), 5);
  ellipse(606, 506, 16, 7, WHITE, 0.5, -0.4);
  // Cheese wedge with holes, tall at the tray's right end.
  opoly([[750, 566], [848, 566], [848, 492]], GOLD, 5);
  ellipse(806, 538, 14, 11, hex("#e0a93e"));
  ellipse(826, 516, 9, 8, hex("#e0a93e"));
  ellipse(782, 554, 8, 7, hex("#e0a93e"));
  // Cupcake with a cherry, centre stage.
  opoly([[664, 568], [736, 568], [722, 504], [678, 504]], hex("#7fb3d5"), 5);
  capsule(688, 516, 690, 556, 6, hex("#5b8db8"));
  capsule(712, 516, 710, 556, 6, hex("#5b8db8"));
  oellipse(700, 500, 46, 32, PINK, 5);
  oellipse(700, 470, 16, 16, RED, 4);
  capsule(700, 458, 714, 438, 6, hex("#5a7d2a"));
  // A cookie at the tray's near-left edge -- the one being taken.
  cookie(618, 562, 32);

  // Raccoon's left paw reaching greedily onto the tray for that cookie
  // (arm kept low and horizontal so it does not bury the snacks).
  ocapsule(724, 552, 656, 544, 44, RACCOON);
  oellipse(644, 542, 29, 23, RACCOON_DARK, 6);
  capsule(624, 530, 608, 518, 11, RACCOON_DARK); // grabby fingers
  capsule(630, 548, 612, 546, 11, RACCOON_DARK);
  sparkle(612, 500, 16, GOLD);

  // Floppy ears.
  oellipse(176, 392, 62, 138, EAR, 8, 0.22);
  oellipse(528, 392, 62, 138, EAR, 8, -0.22);
  ellipse(182, 400, 34, 104, DOG_DARK, 0.7, 0.22);
  ellipse(522, 400, 34, 104, DOG_DARK, 0.7, -0.22);

  // Head: huge, dopey, adoring.
  oellipse(352, 392, 192, 172, DOG, 9);
  ellipse(352, 268, 120, 52, hex("#f7c873")); // forehead sheen
  // Spiked guard collar + star badge: on duty, technically.
  arc(352, 520, 150, 44, Math.PI * 0.08, Math.PI * 0.92, RED);
  arc(352, 520, 150, 44, Math.PI * 0.08, Math.PI * 0.92, INK, 0); // (kept flat)
  for (const a of [0.18, 0.36, 0.64, 0.82]) {
    const x = 352 + 162 * Math.cos(Math.PI * a);
    const y = 520 + 162 * Math.sin(Math.PI * a) * 0.62;
    ellipse(x, y + 8, 11, 11, SILVER); // round collar studs, not teeth
    ellipse(x - 3, y + 4, 4, 4, WHITE);
  }
  star(352, 664, 40, GOLD);
  // Muzzle, nose, enormous dopey grin, tongue lolling out sideways.
  oellipse(368, 470, 118, 82, CREAM, 0);
  oellipse(392, 430, 42, 30, INK, 5);
  ellipse(378, 420, 13, 9, WHITE, 0.85);
  arc(368, 462, 78, 11, Math.PI * 0.06, Math.PI * 0.94, INK); // grin
  // Tongue lolling out of the grin, rounded and floppy.
  oellipse(448, 548, 34, 52, TONGUE, 5, 0.25);
  capsule(440, 512, 452, 578, 7, hex("#d14d68"));
  // Eyes: wide, sparkling, gazing adoringly up at the burglar.
  oellipse(272, 372, 42, 52, WHITE, 7);
  oellipse(440, 372, 42, 52, WHITE, 7);
  ellipse(288, 356, 21, 29, INK); // pupils up-right, toward raccoon
  ellipse(456, 356, 21, 29, INK);
  ellipse(280, 342, 8, 11, WHITE);
  ellipse(448, 342, 8, 11, WHITE);
  ellipse(296, 368, 5, 7, WHITE);
  ellipse(464, 368, 5, 7, WHITE);
  // Brows raised high in eager helpfulness.
  capsule(224, 300, 282, 282, 13, EAR);
  capsule(282, 282, 326, 292, 13, EAR);
  capsule(398, 292, 442, 282, 13, EAR);
  capsule(442, 282, 496, 302, 13, EAR);
  // Blush: besotted with its new best friend.
  ellipse(212, 462, 40, 24, PINK, 0.65);
  ellipse(504, 462, 36, 22, PINK, 0.65);
  // A happy sweat-free sparkle of pride by the badge.
  sparkle(452, 640, 18, GOLD);

  // The guard cap (review pass: collar + badge alone read as "cute
  // trick"; a peaked cap with a star says sentry on duty). Tilted
  // jauntily toward the burglar it is failing to guard against.
  ellipse(340, 252, 138, 76, hex("#274156"), 1, -0.08);
  oellipse(340, 244, 132, 72, hex("#2f4a63"), 7, -0.08);
  ellipse(340, 222, 96, 46, hex("#3d5f7d"), 1, -0.08);
  oellipse(452, 282, 86, 24, hex("#1d3557"), 6, 0.1); // peak/brim
  star(340, 238, 30, GOLD);
  ellipse(340, 176, 15, 13, GOLD); // cap button

  // The stolen alarm siren, worn by the raccoon as a tiny hat (review
  // pass twist): the guard has been relieved of duty and has not
  // noticed. Red dome, grey base, tilted, with alarm rays.
  for (const [rx, ry] of [[806, 196], [856, 178], [906, 196]] as Array<[number, number]>) {
    capsule(rx, ry, rx + (rx - 856) * 0.35, ry - 26, 9, RED);
  }
  oellipse(856, 252, 52, 42, RED, 6, 0.18);
  ellipse(838, 232, 16, 22, WHITE, 0.75, 0.3);
  orrect(806, 282, 102, 24, 9, RACCOON_DARK, 5);

  // Hearts floating between guard and burglar: best friends now.
  heart(588, 330, 34, RED);
  heart(664, 262, 25, PINK);
  sparkle(626, 420, 15, GOLD);

  // Crumbs scattered on the counter under the tray: the evidence.
  for (const [px, py, pr] of [[600, 634, 7], [648, 640, 5], [700, 632, 6], [762, 640, 5], [820, 634, 6]] as Array<[number, number, number]>) {
    ellipse(px, py, pr, pr * 0.7, COOKIE_DARK, 0.65);
  }
}

// --- PNG encoding (deterministic, Node stdlib only) ------------------------

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(data: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = CRC_TABLE[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function encodePng(): Buffer {
  const raw = Buffer.alloc(SIZE * (1 + SIZE * 3));
  let o = 0;
  for (let y = 0; y < SIZE; y++) {
    raw[o++] = 0; // filter: none
    for (let x = 0; x < SIZE; x++) {
      for (let ch = 0; ch < 3; ch++) {
        let sum = 0;
        for (let dy = 0; dy < SS; dy++) {
          for (let dx = 0; dx < SS; dx++) {
            sum += buf[((y * SS + dy) * S + (x * SS + dx)) * 3 + ch];
          }
        }
        raw[o++] = Math.round(sum / (SS * SS));
      }
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(SIZE, 0);
  ihdr.writeUInt32BE(SIZE, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: truecolour RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function selfCheck(bytes: Buffer): void {
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  for (let i = 0; i < 8; i++) {
    if (bytes[i] !== sig[i]) throw new Error("gate: not a PNG (bad signature)");
  }
  if (bytes.length > 1_048_576) throw new Error(`gate: ${bytes.length} bytes exceeds 1 MiB`);
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width !== 1024 || height !== 1024) {
    throw new Error(`gate: image is ${width}x${height}, need 1024x1024`);
  }
}

drawScene();
const bytes = encodePng();
selfCheck(bytes);
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), bytes);
console.log(`wrote ${bytes.length} bytes (1024x1024 PNG) to ${join(outDir, "entry.png")}`);
