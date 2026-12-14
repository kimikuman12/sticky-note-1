// The Funniest One-Line Note You'd Stick on a Bathroom Mirror
// Writes the note to /output/entry.txt (1-140 chars gate) and, best-effort,
// renders a sticky-note-on-mirror screenshot PNG with Node stdlib only.
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const LINE =
  "Morning, love: I hid the good biscuits from the kids for you, top shelf behind the lentils.";

// 1) The graded output first, before anything that could fail.
const outDir = process.env.OUTPUT_DIR || "/output";
try { mkdirSync(outDir, { recursive: true }); } catch {}
writeFileSync(`${outDir}/entry.txt`, LINE + "\n", "utf8");
console.log(LINE);

// 2) Screenshot is rendered at the end of this file, after the font and
// PNG-encoder constants are initialized (best effort; repo may be read-only).

function renderScreenshot(): void {
  const W = 1200, H = 800;
  const px = new Uint8Array(W * H * 3);
  const set = (x: number, y: number, c: number[]) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = (y * W + x) * 3; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
  };
  const rect = (x0: number, y0: number, x1: number, y1: number, c: number[]) => {
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) set(x, y, c);
  };
  const circle = (cx: number, cy: number, r: number, c: number[]) => {
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++)
      if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) set(x, y, c);
  };

  // Bathroom wall tiles
  rect(0, 0, W, H, [168, 216, 210]);
  for (let y = 0; y < H; y += 100) rect(0, y, W, y + 4, [140, 190, 184]);
  for (let x = 0; x < W; x += 150) rect(x, 0, x + 4, H, [140, 190, 184]);

  // Mirror with frame and glass shine
  rect(150, 60, 1050, 700, [90, 70, 55]);
  rect(175, 85, 1025, 675, [205, 232, 238]);
  for (let i = 0; i < 420; i++) rect(230 + i, 620 - i, 300 + i, 640 - i, [228, 245, 248]);
  for (let i = 0; i < 260; i++) rect(560 + i, 620 - i, 600 + i, 640 - i, [228, 245, 248]);

  // Sink + faucet hint at bottom
  rect(0, 700, W, H, [245, 247, 247]);
  rect(560, 660, 640, 730, [170, 180, 185]);
  rect(560, 660, 700, 685, [170, 180, 185]);

  // Toothbrush cup, left of note
  rect(225, 540, 315, 660, [240, 120, 110]);
  rect(240, 440, 256, 560, [60, 140, 220]);
  rect(232, 420, 264, 450, [255, 255, 255]);
  rect(285, 455, 301, 560, [90, 190, 120]);
  rect(277, 435, 309, 465, [255, 255, 255]);

  // Sticky note: shadow, paper, folded corner, tape
  rect(365, 150, 915, 640, [150, 175, 175]);
  rect(340, 125, 890, 615, [255, 231, 105]);
  rect(340, 125, 890, 175, [255, 240, 150]); // adhesive strip glow
  for (let i = 0; i < 70; i++) rect(820 + i, 545 + i, 890, 546 + i, [238, 205, 80]);
  rect(540, 95, 700, 160, [250, 240, 190]); // tape

  // Handwritten-style block text (5x7 bitmap font, scaled)
  const lines = [
    "MORNING, LOVE:",
    "I HID THE GOOD",
    "BISCUITS FROM",
    "THE KIDS FOR YOU,",
    "TOP SHELF BEHIND",
    "THE LENTILS.",
  ];
  lines.forEach((ln, i) => drawText(ln, 365, 200 + i * 62, 5, [45, 45, 70], set));
  // Emphasis underline under "LENTILS." (the punchline hiding place)
  rect(365 + 4 * 30, 200 + 5 * 62 + 42, 365 + 12 * 30, 200 + 5 * 62 + 48, [235, 80, 100]);
  // Biscuit doodle with choc chips, bottom-left of the note
  circle(410, 578, 26, [215, 160, 95]);
  for (const [bx, by] of [[398, 566], [422, 562], [410, 586], [428, 584], [392, 588]])
    circle(bx, by, 5, [90, 55, 35]);
  // Sparkles on the mirror glass so the scene reads at thumbnail size
  for (const [sx, sy] of [[255, 180], [945, 250], [900, 600]]) {
    rect(sx - 3, sy - 22, sx + 3, sy + 22, [255, 255, 255]);
    rect(sx - 22, sy - 3, sx + 22, sy + 3, [255, 255, 255]);
  }

  // Little heart doodle bottom-right of note
  circle(800, 560, 20, [235, 80, 100]); circle(840, 560, 20, [235, 80, 100]);
  for (let y = 560; y < 608; y++) {
    const half = Math.max(0, 40 - (y - 560));
    rect(822 - half, y, 823 + half, y + 1, [235, 80, 100]);
  }

  const png = encodePng(W, H, px);
  try { mkdirSync("screenshots", { recursive: true }); writeFileSync("screenshots/sticky-note.png", png); } catch {}
  try { writeFileSync(`${outDir}/sticky-note.png`, png); } catch {}
  console.log("screenshot bytes:", png.length);
}

// --- 5x7 bitmap font (only glyphs we need, plus fallback box) ---
const FONT: Record<string, string[]> = {
  A:["01110","10001","10001","11111","10001","10001","10001"],
  B:["11110","10001","10001","11110","10001","10001","11110"],
  C:["01110","10001","10000","10000","10000","10001","01110"],
  D:["11100","10010","10001","10001","10001","10010","11100"],
  E:["11111","10000","10000","11110","10000","10000","11111"],
  F:["11111","10000","10000","11110","10000","10000","10000"],
  G:["01110","10001","10000","10111","10001","10001","01111"],
  H:["10001","10001","10001","11111","10001","10001","10001"],
  I:["01110","00100","00100","00100","00100","00100","01110"],
  K:["10001","10010","10100","11000","10100","10010","10001"],
  L:["10000","10000","10000","10000","10000","10000","11111"],
  M:["10001","11011","10101","10101","10001","10001","10001"],
  N:["10001","11001","10101","10011","10001","10001","10001"],
  O:["01110","10001","10001","10001","10001","10001","01110"],
  P:["11110","10001","10001","11110","10000","10000","10000"],
  R:["11110","10001","10001","11110","10100","10010","10001"],
  S:["01111","10000","10000","01110","00001","00001","11110"],
  T:["11111","00100","00100","00100","00100","00100","00100"],
  U:["10001","10001","10001","10001","10001","10001","01110"],
  V:["10001","10001","10001","10001","10001","01010","00100"],
  Y:["10001","10001","01010","00100","00100","00100","00100"],
  ",":["00000","00000","00000","00000","01100","00100","01000"],
  ":":["00000","01100","01100","00000","01100","01100","00000"],
  ".":["00000","00000","00000","00000","00000","01100","01100"],
  " ":["00000","00000","00000","00000","00000","00000","00000"],
};
function drawText(s: string, x0: number, y0: number, scale: number, c: number[],
                  set: (x: number, y: number, c: number[]) => void): void {
  let cx = x0;
  for (const ch of s.toUpperCase()) {
    const g = FONT[ch] || FONT[" "];
    for (let r = 0; r < 7; r++) for (let col = 0; col < 5; col++)
      if (g[r][col] === "1")
        for (let dy = 0; dy < scale; dy++) for (let dx = 0; dx < scale; dx++)
          set(cx + col * scale + dx, y0 + r * scale + dy, c);
    cx += 6 * scale;
  }
}

// --- Minimal PNG encoder (CRC32 + zlib) ---
function encodePng(w: number, h: number, rgb: Uint8Array): Buffer {
  const raw = Buffer.alloc(h * (1 + w * 3));
  for (let y = 0; y < h; y++) {
    raw[y * (1 + w * 3)] = 0;
    Buffer.from(rgb.buffer, y * w * 3, w * 3).copy(raw, y * (1 + w * 3) + 1);
  }
  const chunk = (type: string, data: Buffer): Buffer => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body) >>> 0);
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 2; // 8-bit RGB
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0)),
  ]);
}
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c; }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return c ^ 0xffffffff;
}

// Render after all consts (FONT, CRC_TABLE) are initialized.
try { renderScreenshot(); } catch (e) { console.log("screenshot skipped:", String(e)); }
