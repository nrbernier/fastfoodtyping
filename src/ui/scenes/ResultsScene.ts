import Phaser from 'phaser';
import { nextInWeek, SHIFTS } from '../../core/shifts';
import type { ShiftConfig, ShiftResult } from '../../core/types';
import { SaveStore, safeLocalStorage } from '../../persistence/storage';
import { COLORS, FONTS, makeButton } from '../theme';
import { applyPaperGrain } from '../texture';
import { LOOK } from '../look';
import { paintWall, paperSheet } from '../calmArt';
import { formatMoney } from '../../core/money';
import { PACES } from '../../core/difficulty';
import { KEY_ROWS, keyHeat, nextShiftTip, receiptRows } from '../report';

export class ResultsScene extends Phaser.Scene {
  private config!: ShiftConfig;
  private result!: ShiftResult;

  constructor() {
    super('results');
  }

  /** Shown as an example in the design preview, so nothing is saved. */
  private sample = false;

  init(data: { config: ShiftConfig; result: ShiftResult; sample?: boolean }) {
    this.sample = data.sample ?? false;
    this.config = data.config;
    this.result = data.result;
  }

  create() {
    const { width, height } = this.scale;
    const r = this.result;
    const store = new SaveStore(this.sample ? null : safeLocalStorage());
    const newHigh = store.recordScore(r.shiftId, r.score);
    const shiftIndex = SHIFTS.findIndex((s) => s.id === r.shiftId);
    if (r.won && shiftIndex >= 0) store.unlockShift(shiftIndex + 1);

    store.recordTally(r.tally);
    const tip = nextShiftTip(store.typingTally());

    if (LOOK.calm) return this.createCalm(r, tip, newHigh);

    this.add.rectangle(0, 0, width, height, COLORS.wall).setOrigin(0);

    const buttonGap = Math.min(64, height * 0.1);
    const buttonsY = height - buttonGap * 1.9;
    this.buildReceipt(width / 2, 14, buttonsY - buttonGap * 0.6 - 14, r, tip, newHigh);

    // The week runs Monday to Friday with a boss night after Wednesday and
    // Friday, then Overtime.
    const next = r.won ? nextInWeek(r.shiftId) : undefined;
    if (next) {
      const label = next.boss ? 'BOSS NIGHT!' : next.id === 'overtime' ? 'OVERTIME!' : 'NEXT SHIFT';
      makeButton(this, width * 0.5, buttonsY, label, () => this.scene.start('game', { config: next }));
    } else {
      makeButton(this, width * 0.5, buttonsY, 'TRY AGAIN', () =>
        this.scene.start('game', { config: this.config }),
      );
    }
    makeButton(this, width * 0.5, buttonsY + buttonGap, 'MENU', () =>
      this.scene.start('title'),
    );

    applyPaperGrain(this);
  }

  /** Calm look: the long till receipt, on cleaner paper, with the tips as its total. */
  private createCalm(r: ShiftResult, tip: string, newHigh: boolean) {
    const { width, height } = this.scale;
    paintWall(this, width, height, false);
    const next = r.won ? nextInWeek(r.shiftId) : undefined;
    const by = height - 42;
    const bw = Math.min(170, (width - 44) / 2);
    makeButton(this, width / 2 - bw / 2 - 6, by, 'Menu', () => this.scene.start('title'), true, { quiet: true, width: bw });
    if (next) {
      makeButton(this, width / 2 + bw / 2 + 6, by, next.boss ? 'Boss night' : next.id === 'overtime' ? 'Overtime' : 'Next shift',
        () => this.scene.start('game', { config: next }), true, { width: bw });
    } else {
      makeButton(this, width / 2 + bw / 2 + 6, by, 'Try again', () => this.scene.start('game', { config: this.config }), true, { width: bw });
    }

    // A long till receipt, fed down from the top edge of the screen.
    const w = 300, pad = 20, L = -w / 2 + pad, R = w / 2 - pad, lineH = 21;
    const parts: Phaser.GameObjects.GameObject[] = [];
    const print = (x: number, y: number, str: string, size = 16, ox = 0.5) => {
      const t = this.add.text(x, y, str, {
        fontFamily: FONTS.mono, fontSize: `${size}px`, color: COLORS.dark, align: 'center', wordWrap: { width: w - pad * 2 },
      }).setOrigin(ox, 0);
      parts.push(t);
      return t;
    };
    const marks = this.add.graphics();
    const rule = (y: number) => {
      marks.fillStyle(COLORS.darkHex, 0.55);
      for (let x = L; x < R; x += 7) marks.fillRect(x, y, 4, 1.2);
    };
    const leader = (from: number, to: number, y: number) => {
      marks.fillStyle(COLORS.darkHex, 0.4);
      for (let x = from + 7; x < to - 6; x += 5) marks.fillCircle(x, y, 0.8);
    };

    let y = 26;
    y += print(0, y, "MEL'S DINER", 23).height;
    y += print(0, y, 'shift receipt').height + 9;
    rule(y);
    y += 10;
    y += print(0, y, this.config.name).height + 2;
    y += print(0, y, `pace: ${PACES[r.pace].label}`).height + 9;
    rule(y);
    y += 11;
    // the same lines as ever, except the tips, which become the total at the foot
    const rows = receiptRows(r, this.config.name).filter((row) => (row.kind === 'stat' && row.label !== 'tips') || row.kind === 'note');
    for (const row of rows) {
      if (row.kind === 'note') print(L + 14, y, row.text, 16, 0);
      else if (row.kind === 'stat') {
        const a = print(L, y, row.label, 16, 0), b = print(R, y, row.value, 16, 1);
        leader(L + a.width, R - b.width, y + 14);
      }
      y += lineH;
    }
    y += 6;
    rule(y);
    y += 12;
    print(L, y + 9, 'TOTAL TIPS', 18, 0);
    y += print(R, y, formatMoney(r.score), 31, 1).height + 6;
    if (newHigh) y += print(R, y - 5, 'new best!', 16, 1).height - 1;
    rule(y);
    y += 12;
    y += print(0, y, 'missed keys', 14).height + 5;
    const key = Math.floor((R - L) / 10);
    KEY_ROWS.forEach((keys, k) => {
      [...keys].forEach((ch, n) => {
        const cx = -(keys.length * key) / 2 + n * key + key / 2;
        const missed = (r.tally.misses[ch] ?? 0) > 0;
        // only the keys that went wrong get colour
        marks.fillStyle(missed ? keyHeat(r.tally, ch) : 0xe9e0cb, 1).fillRoundedRect(cx - key / 2 + 1.5, y + 1.5, key - 3, key - 3, 3);
        const t = print(cx, y + key / 2 + 1, ch.toUpperCase(), 13).setOrigin(0.5);
        if (!missed) t.setAlpha(0.6);
      });
      y += key;
    });
    y += 9;
    y += print(0, y, tip).height + 9;
    rule(y);
    y += 11;
    const verdict = this.config.boss ? (r.won ? 'BOSS BEATEN' : 'HE STORMED OUT') : r.won ? 'SHIFT SURVIVED' : "YOU'RE FIRED";
    y += print(0, y, verdict, 21).height;
    if (!r.won) y += print(0, y, '(see you tomorrow.)').height;
    y += 18;

    const s = Math.min(1.2, (by - 23 - 20) / y, (width - 40) / w);
    // starts just above the screen, so the paper reads as one long strip
    const lift = 14;
    const receipt = this.add.container(width / 2, 0, [paperSheet(this, w, y + lift, true).setY(-lift), marks, ...parts]).setScale(s);
    receipt.setY(-y * s);
    this.tweens.add({ targets: receipt, y: 0, duration: 650, ease: 'Cubic.Out' });
  }

  /** The receipt: stats, a keyboard of missed keys, next shift's drill and the verdict. */
  private buildReceipt(x: number, top: number, maxH: number, r: ShiftResult, tip: string, newHigh: boolean) {
    const ink = { fontFamily: FONTS.mono, fontSize: '16px', color: COLORS.dark };
    const w = 300;
    const pad = 16;
    const left = -w / 2 + pad;
    const right = w / 2 - pad;
    const lineH = 20;
    const parts: Phaser.GameObjects.GameObject[] = [];
    const dots = this.add.graphics().fillStyle(COLORS.darkHex, 0.7);
    const rule = (y: number) => {
      for (let dx = left; dx < right; dx += 6) dots.fillRect(dx, y, 3, 1.5);
    };
    let y = pad;

    for (const row of receiptRows(r, this.config.name)) {
      if (row.kind === 'rule') rule(y + lineH / 2);
      else if (row.kind === 'title') parts.push(this.add.text(0, y, row.text, ink).setOrigin(0.5, 0));
      else if (row.kind === 'note') parts.push(this.add.text(left + 14, y, row.text, ink));
      else {
        const label = this.add.text(left, y, row.label, ink);
        const value = this.add.text(right, y, row.value, ink).setOrigin(1, 0);
        for (let dx = left + label.width + 6; dx < right - value.width - 6; dx += 5) dots.fillCircle(dx, y + 15, 1);
        parts.push(label, value);
      }
      y += lineH;
    }
    y += 8;

    parts.push(this.add.text(0, y, 'missed keys', { ...ink, fontSize: '13px' }).setOrigin(0.5, 0));
    y += 20;
    const key = Math.floor((w - pad * 2) / 10);
    KEY_ROWS.forEach((keys, i) => {
      const rowX = -(keys.length * key) / 2 + i * key * 0.25;
      [...keys].forEach((k, j) => {
        const cx = rowX + j * key + key / 2;
        parts.push(
          this.add.rectangle(cx, y + key / 2, key - 3, key - 3, keyHeat(r.tally, k)).setStrokeStyle(1, COLORS.darkHex, 0.5),
          this.add.text(cx, y + key / 2, k.toUpperCase(), { ...ink, fontSize: `${Math.round(key * 0.5)}px` }).setOrigin(0.5),
        );
      });
      y += key;
    });
    y += 10;

    const tipText = this.add.text(0, y, tip, { ...ink, align: 'center', wordWrap: { width: w - pad * 2 } }).setOrigin(0.5, 0);
    parts.push(tipText);
    y += tipText.height + 4;
    rule(y + lineH / 2);
    y += lineH;
    const verdict = [
      this.config.boss ? (r.won ? 'BOSS BEATEN!' : 'HE STORMED OUT!') : r.won ? 'SHIFT SURVIVED!' : "YOU'RE FIRED",
      ...(r.won ? [] : ['(see you tomorrow.)']),
      ...(newHigh ? ['★ NEW BEST! ★'] : []),
    ];
    const foot = this.add.text(0, y, verdict.join('\n'), { ...ink, align: 'center' }).setOrigin(0.5, 0);
    parts.push(foot);
    y += foot.height + pad;

    // Torn-edge paper behind everything.
    const paper = this.add.graphics();
    paper.fillStyle(COLORS.darkHex, 0.3).fillRect(-w / 2 + 4, 4, w, y);
    paper.fillStyle(COLORS.creamHex).fillRect(-w / 2, 0, w, y);
    paper.fillStyle(COLORS.wall);
    for (let tx = -w / 2; tx < w / 2; tx += 10) paper.fillTriangle(tx, y, tx + 10, y, tx + 5, y - 5);
    const receipt = this.add.container(x, top, [paper, dots, ...parts]);
    receipt.setScale(Math.min(1, maxH / y, (this.scale.width - 24) / (w + 4)));
  }
}
