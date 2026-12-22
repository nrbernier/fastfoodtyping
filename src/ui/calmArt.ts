// The calm look, painted on canvases: a calm diner in a few quiet tones,
// so the inked customers and their orders carry the picture.
import Phaser from 'phaser';
import { LOOK } from './look';

type Ctx = CanvasRenderingContext2D;
const INK = '#2a2622', CREAM = '#f6eedb', RED = '#c9412f', MUSTARD = '#dba632';

/** (Re)paint a canvas texture `w`×`h` CSS px, at the screen's own sharpness. */
function paint(scene: Phaser.Scene, key: string, w: number, h: number, draw: (c: Ctx) => void) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const k = LOOK.dpr;
  const tex = scene.textures.createCanvas(key, Math.ceil(w * k), Math.ceil(h * k))!;
  const c = tex.getContext();
  c.scale(k, k);
  c.lineJoin = c.lineCap = 'round';
  draw(c);
  tex.refresh();
  return scene.add.image(0, 0, key).setOrigin(0).setScale(1 / k);
}

export function paintWall(scene: Phaser.Scene, w: number, h: number, panelled = true) {
  return paint(scene, 'p-wall', w, h, (c) => {
    // one quiet colour, a little lighter where the customers stand
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#2f7f7b'); g.addColorStop(1, '#4a9d96');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (!panelled) return;
    // low panelling behind the counter
    const p = h - Math.min(58, h * 0.17);
    c.fillStyle = 'rgba(20,70,68,.22)'; c.fillRect(0, p, w, h - p);
    c.fillStyle = 'rgba(246,238,219,.35)'; c.fillRect(0, p, w, 2);
  });
}

/** The house sign: small neon script straight on the wall. A container, so it can flicker. */
export function paintSign(scene: Phaser.Scene, x: number, y: number, sub: string, s: number) {
  const W = 220, H = 84;
  const img = paint(scene, 'p-sign', W * s, H * s, (c) => {
    c.scale(s, s);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '34px Pacifico';
    c.shadowColor = 'rgba(255,196,140,.55)'; c.shadowBlur = 9 * LOOK.dpr * s;
    c.fillStyle = '#ffe9cf';
    c.fillText("Mel's Diner", W / 2, 36);
    c.shadowBlur = 0;
    c.font = '500 11.5px Oswald'; c.fillStyle = 'rgba(246,238,219,.8)';
    c.fillText(sub, W / 2, 68);
  });
  img.setPosition((-W * s) / 2, (-H * s) / 2);
  return scene.add.container(x, y, [img]);
}

/** Time left, on a plain round clock face. */
export function paintClock(scene: Phaser.Scene, x: number, y: number, r: number) {
  const img = paint(scene, 'p-clock', r * 2 + 4, r * 2 + 4, (c) => {
    c.translate(r + 2, r + 2);
    c.fillStyle = CREAM; c.strokeStyle = INK; c.lineWidth = 2.2;
    c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke();
    c.lineWidth = 1.2; c.globalAlpha = 0.55; c.beginPath();
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; c.moveTo(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82); c.lineTo(Math.cos(a) * r * 0.91, Math.sin(a) * r * 0.91); }
    c.stroke();
  });
  img.setPosition(-r - 2, -r - 2);
  return scene.add.container(x, y, [img]);
}

/** Counter top, its edge, and a plain tiled kitchen wall with a worktop, from the counter line down. */
export function paintCounter(scene: Phaser.Scene, w: number, H: number, counterY: number, topH: number, stoveY: number, ui: number) {
  const h = H - counterY + 4;
  return paint(scene, 'p-counter', w, h, (c) => {
    c.translate(0, 4);
    const fy = topH, edge = 9 * ui + 2, ty = fy + edge;
    // tiles barely lighter than their joints: texture, not pattern
    c.fillStyle = '#dfe3da'; c.fillRect(0, ty, w, h);
    c.strokeStyle = '#d0d6cc'; c.lineWidth = 1; c.beginPath();
    const t = 24 * Math.max(ui, 0.8);
    for (let y = ty + t, r = 0; y < h + t; y += t, r++) {
      c.moveTo(0, y); c.lineTo(w, y);
      for (let x = r % 2 ? t : 0; x < w; x += t * 2) { c.moveTo(x, y - t); c.lineTo(x, y); }
    }
    c.stroke();
    // soft shade under the counter
    const u = c.createLinearGradient(0, ty, 0, ty + 34 * ui);
    u.addColorStop(0, 'rgba(42,50,46,.28)'); u.addColorStop(1, 'rgba(42,50,46,0)');
    c.fillStyle = u; c.fillRect(0, ty, w, 34 * ui);
    // worktop
    const hy = stoveY - counterY + 3 * ui;
    c.fillStyle = '#8b9a94'; c.fillRect(0, hy, w, h);
    c.fillStyle = '#a9b5af'; c.fillRect(0, hy, w, 4 * ui);
    c.fillStyle = 'rgba(42,50,46,.22)';
    for (const [sx, rx] of [[0.16, 28], [0.51, 66], [0.825, 50]]) { c.beginPath(); c.ellipse(w * sx, hy + 1, rx * ui, 5 * ui, 0, 0, 7); c.fill(); }
    // counter top and edge
    const g = c.createLinearGradient(0, 0, 0, fy);
    g.addColorStop(0, '#e6d8ba'); g.addColorStop(1, '#f3e9d2');
    c.fillStyle = g; c.fillRect(0, 0, w, fy);
    c.fillStyle = 'rgba(42,38,34,.75)'; c.fillRect(0, -1, w, 2);
    c.fillStyle = RED; c.fillRect(0, fy, w, edge);
    c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(0, fy, w, 2);
  });
}

/** Ketchup, mustard and sugar, inked like the dishes. */
export function paintCondiments(scene: Phaser.Scene, x: number, y: number, i: number, s: number) {
  const img = paint(scene, `p-cond-${i}`, 60 * s, 44 * s, (c) => {
    c.scale(s, s); c.strokeStyle = INK; c.lineWidth = 1.4;
    const kinds = ['k', 'm', 's'].map((_, j, a) => a[(j + i) % 3]).slice(0, 2);
    kinds.forEach((k, j) => {
      c.save(); c.translate(20 + j * 19, 40);
      c.fillStyle = 'rgba(60,40,24,.3)'; c.beginPath(); c.ellipse(2, 0, 10, 2.6, 0, 0, 7); c.fill();
      const body = k === 'k' ? '#b9493a' : k === 'm' ? '#d3a544' : '#e4eae6';
      c.fillStyle = body; c.beginPath();
      if (k === 's') { c.moveTo(-7, 0); c.lineTo(-5.5, -18); c.lineTo(5.5, -18); c.lineTo(7, 0); }
      else { c.moveTo(-7.5, 0); c.lineTo(-7.5, -17); c.quadraticCurveTo(-7, -23, -2.5, -26); c.lineTo(-1.2, -34); c.lineTo(1.2, -34); c.lineTo(2.5, -26); c.quadraticCurveTo(7, -23, 7.5, -17); c.lineTo(7.5, 0); }
      c.closePath(); c.fill();
      if (k === 's') { c.fillStyle = '#fff'; c.fillRect(-5.8, -10, 11.6, 9); }
      c.save(); c.clip(); c.fillStyle = 'rgba(30,10,0,.22)'; c.fillRect(3, -36, 8, 40); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-5, -18, 2, 13); c.restore();
      c.stroke();
      if (k === 's') { c.fillStyle = '#c3cccc'; c.beginPath(); c.roundRect(-7, -24, 14, 7, 3); c.fill(); c.stroke(); }
      c.restore();
    });
  });
  img.setPosition(-30 * s, -40 * s);
  return scene.add.container(x, y, [img]);
}

/** A rounded cream-and-steel register; same footprint as the current one. */
export function paintRegister(scene: Phaser.Scene, x: number, y: number, score: string, s: number) {
  const img = paint(scene, 'p-reg', 110 * s, 74 * s, (c) => {
    c.scale(s, s); c.translate(50, 54); c.strokeStyle = INK; c.lineWidth = 2;
    const box = (a: number, b: number, w: number, h: number, r: number, f: string) => { c.fillStyle = f; c.beginPath(); c.roundRect(a, b, w, h, r); c.fill(); c.stroke(); };
    c.lineWidth = 4; c.beginPath(); c.moveTo(36, -18); c.lineTo(47, -18); c.lineTo(47, -32); c.stroke(); c.lineWidth = 2;
    c.fillStyle = MUSTARD; c.beginPath(); c.arc(47, -35, 4.5, 0, 7); c.fill(); c.stroke();
    box(-42, 0, 84, 17, 3, '#c4b894');
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-40, 2, 80, 2.5);
    box(-9, 7, 18, 4.5, 2, '#d5dddd');
    c.fillStyle = '#d8cca9'; c.beginPath(); c.moveTo(-40, 0); c.lineTo(-37, -36); c.quadraticCurveTo(-36, -45, -27, -45); c.lineTo(27, -45); c.quadraticCurveTo(36, -45, 37, -36); c.lineTo(40, 0); c.closePath(); c.fill();
    c.save(); c.clip(); c.fillStyle = 'rgba(42,38,34,.12)'; c.fillRect(27, -50, 20, 60); c.restore(); c.stroke();
    box(-32, -41, 64, 21, 4, '#fff8e4');
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { c.fillStyle = i === 5 ? RED : CREAM; c.lineWidth = 1.3; c.beginPath(); c.arc(-27.5 + i * 11, -13 + r * 8, 3, 0, 7); c.fill(); c.stroke(); }
  });
  img.setPosition(-50 * s, -54 * s);
  const scoreText = scene.add.text(0, -30 * s, score, { fontFamily: '"Oswald", sans-serif', fontSize: `${17 * s}px`, fontStyle: 'bold', color: INK }).setOrigin(0.5);
  return { container: scene.add.container(x, y, [img, scoreText]), scoreText };
}

/** Clean a scanned character: the same dark ink and warm paper for everyone. */
export function castTexture(scene: Phaser.Scene, key: string): string {
  const out = `p-${key}`;
  if (scene.textures.exists(out)) return out;
  if (!scene.textures.exists(key)) return key;
  const src = scene.textures.get(key).getSourceImage() as HTMLImageElement;
  const w = src.width * CAST_K, h = src.height * CAST_K;
  const tex = scene.textures.createCanvas(out, w, h)!, c = tex.getContext();
  c.imageSmoothingQuality = 'high';
  c.drawImage(src, 0, 0, w, h);
  const im = c.getImageData(0, 0, w, h), d = im.data;
  const hist = new Uint32Array(256); let n = 0;
  const lum = (i: number) => (d[i] * 3 + d[i + 1] * 6 + d[i + 2]) / 10;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { hist[lum(i) | 0]++; n++; }
  const pct = (p: number) => { let t = 0; for (let i = 0; i < 256; i++) if ((t += hist[i]) >= n * p) return i; return 255; };
  const lo = pct(0.02), hi = Math.max(lo + 40, pct(0.93)); // paper is the lightest tone
  const ink = [38, 34, 31], paper = [250, 242, 224];
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const v = Math.min(1, Math.max(0, ((lum(i) - lo) / (hi - lo) - 0.42) / 0.46));
    for (let k = 0; k < 3; k++) d[i + k] = ink[k] + (paper[k] - ink[k]) * v;
  }
  c.putImageData(im, 0, 0);
  tex.refresh();
  return out;
}
export const CAST_K = 2;

/** The end of the counter along the foot of a menu screen. */
export function paintLedge(scene: Phaser.Scene, w: number, y: number, h: number) {
  return paint(scene, 'p-ledge', w, h, (c) => {
    const top = h * 0.42;
    const g = c.createLinearGradient(0, 0, 0, top);
    g.addColorStop(0, '#e6d8ba'); g.addColorStop(1, '#f3e9d2');
    c.fillStyle = '#dfe3da'; c.fillRect(0, 0, w, h);
    c.fillStyle = g; c.fillRect(0, 0, w, top);
    c.fillStyle = 'rgba(42,38,34,.75)'; c.fillRect(0, 0, w, 1.5);
    c.fillStyle = RED; c.fillRect(0, top, w, 9);
    const u = c.createLinearGradient(0, top + 9, 0, h);
    u.addColorStop(0, 'rgba(42,50,46,.28)'); u.addColorStop(1, 'rgba(42,50,46,0)');
    c.fillStyle = u; c.fillRect(0, top + 9, w, h);
  }).setPosition(0, y);
}

/** Script lettering with the same soft light as the house sign. */
export function scriptTitle(scene: Phaser.Scene, x: number, y: number, text: string, size: number, maxW: number) {
  const t = scene.add.text(x, y, text, {
    fontFamily: '"Pacifico", cursive', fontSize: `${size}px`, color: '#ffe9cf', padding: { x: 14, y: 12 },
  }).setOrigin(0.5).setShadow(0, 0, 'rgba(255,196,140,.55)', 9 * LOOK.dpr, false, true);
  return t.setScale(Math.min(1, maxW / t.width));
}

/** A sheet of paper with a soft shadow and, if asked, a torn foot. Origin at its top centre. */
export function paperSheet(scene: Phaser.Scene, w: number, h: number, torn = false) {
  const g = scene.add.graphics();
  g.fillStyle(0x17403d, 0.22).fillRoundedRect(-w / 2 + 1, 5, w, h - (torn ? 4 : 0), 5);
  g.fillStyle(0xf8f1e0, 1).fillRoundedRect(-w / 2, 0, w, h, torn ? { tl: 5, tr: 5, bl: 0, br: 0 } : 8);
  if (torn) for (let x = -w / 2; x < w / 2 - 1; x += 10) g.fillTriangle(x, h - 0.5, x + 10, h - 0.5, x + 5, h + 5);
  return g;
}
