import Phaser from 'phaser';
import { PACE_ORDER, PACES, type Pace } from '../../core/difficulty';
import { LANG_LABELS, type Lang } from '../../core/lang';
import { BOSSES, bossUnlocked, SHIFTS, WEEK } from '../../core/shifts';
import { formatMoney } from '../../core/money';
import { SaveStore, safeLocalStorage } from '../../persistence/storage';
import { COLORS, FONTS, makeButton } from '../theme';
import { applyPaperGrain } from '../texture';
import { LOOK } from '../look';
import { paintWall, paperSheet } from '../calmArt';
import { UNLOCK_ALL } from '../preview';

export class ShiftSelectScene extends Phaser.Scene {
  constructor() {
    super('shiftselect');
  }

  create() {
    const { width, height } = this.scale;
    const store = new SaveStore(safeLocalStorage());
    const save = store.load();

    if (LOOK.calm) return this.createCalm(store);

    // charcoal menu board on a teal wall
    this.add.rectangle(0, 0, width, height, COLORS.wall).setOrigin(0);
    const boardW = Math.min(520, width * 0.92);
    this.add
      .rectangle(width / 2, height / 2, boardW, height * 0.86, COLORS.hud)
      .setStrokeStyle(4, COLORS.counterEdge);

    this.add
      .text(width / 2, height * 0.13, "TODAY'S SHIFTS", {
        fontFamily: FONTS.slab,
        fontSize: '30px',
        color: COLORS.mustard,
      })
      .setOrigin(0.5);
    this.add
      .text(width / 2, height * 0.19, '— fine typing since 1955 —', {
        fontFamily: FONTS.mono,
        fontSize: '14px',
        color: COLORS.cream,
      })
      .setOrigin(0.5);

    // The week: five shifts with a boss night after Wednesday and Friday.
    const rowH = Math.min(62, height * 0.074);
    WEEK.forEach((shift, i) => {
      const day = SHIFTS.indexOf(shift);
      const boss = BOSSES.find((b) => b.id === shift.id);
      const unlocked = UNLOCK_ALL || (boss ? bossUnlocked(boss, save.unlockedShift) : day <= save.unlockedShift);
      const y = height * 0.25 + i * rowH;
      const start = () => this.scene.start('game', { config: shift });
      const best = save.highScores[shift.id];
      const label = best ? `${shift.name}  ·  ${formatMoney(best)}` : shift.name;
      const btn = makeButton(this, width / 2, y, label, start, unlocked, boss
        ? { fontSize: 16, fill: COLORS.mustardHex, color: COLORS.dark }
        : { fontSize: 18 });
      if (btn.width > boardW - 16) btn.setScale((boardW - 16) / btn.width);
      if (!unlocked) {
        this.add
          .text(width / 2 + boardW * 0.36, y - 12, "86'd", { fontFamily: FONTS.slab, fontSize: '16px', color: COLORS.red })
          .setOrigin(0.5)
          .setAngle(-14);
      }
    });
    const settingsY = height * 0.25 + WEEK.length * rowH;

    // Pace: tap to cycle how patient customers are and how fast they arrive.
    const paceLabel = (p: Pace) => `Pace: < ${PACES[p].label} >`;
    const paceText = this.add
      .text(width / 2, settingsY + 30, paceLabel(store.settings().pace), {
        fontFamily: FONTS.mono,
        fontSize: '17px',
        color: COLORS.cream,
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    paceText.on('pointerdown', () => {
      const next = PACE_ORDER[(PACE_ORDER.indexOf(store.settings().pace) + 1) % PACE_ORDER.length];
      paceText.setText(paceLabel(store.updateSettings({ pace: next }).pace));
    });

    // Language of the orders: tap to switch.
    const langLabel = (l: Lang) => `Orders in: < ${LANG_LABELS[l]} >`;
    const langText = this.add
      .text(width / 2, settingsY, langLabel(store.settings().lang), {
        fontFamily: FONTS.mono,
        fontSize: '17px',
        color: COLORS.cream,
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    langText.on('pointerdown', () => {
      const next: Lang = store.settings().lang === 'en' ? 'fr' : 'en';
      langText.setText(langLabel(store.updateSettings({ lang: next }).lang));
    });

    // Thursday's house orders (capitals and punctuation) can be switched off.
    const toggleLabel = (on: boolean) => `[${on ? 'x' : ' '}] Caps & punctuation (Thursday)`;
    const toggle = this.add
      .text(width / 2, settingsY + 60, toggleLabel(store.settings().fancyOrders), {
        fontFamily: FONTS.mono,
        fontSize: '15px',
        color: COLORS.mustard,
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    toggle.on('pointerdown', () => {
      const { fancyOrders } = store.updateSettings({ fancyOrders: !store.settings().fancyOrders });
      toggle.setText(toggleLabel(fancyOrders));
    });

    makeButton(this, width / 2, height * 0.91, 'BACK', () => this.scene.start('title'));

    applyPaperGrain(this);
  }

  /** Calm look: the week as a printed menu, with the shift to play next picked out. */
  private createCalm(store: SaveStore) {
    const { width, height } = this.scale;
    const save = store.load();
    paintWall(this, width, height, false);
    const w = Math.min(440, width - 28);
    const by = height - 42;
    const top = 18, h = by - 23 - 18 - top;
    const L = width / 2 - w / 2, pad = 20;
    paperSheet(this, w, h).setPosition(width / 2, top);
    this.add.text(width / 2, top + h * 0.055, 'Pick a shift', { fontFamily: FONTS.slab, fontSize: '26px', color: COLORS.dark }).setOrigin(0.5);

    const soft = '#746a5c';
    const g = this.add.graphics();
    const open = WEEK.map((s) => {
      const boss = BOSSES.find((b) => b.id === s.id);
      return UNLOCK_ALL || (boss ? bossUnlocked(boss, save.unlockedShift) : SHIFTS.indexOf(s) <= save.unlockedShift);
    });
    const nextUp = WEEK.findIndex((s, i) => open[i] && !save.highScores[s.id]);
    const row = Math.min(52, (h * 0.89 - 24) / (WEEK.length + 3));
    const listTop = top + h * 0.11;
    WEEK.forEach((shift, i) => {
      const y = listTop + i * row + row / 2;
      const lit = i === nextUp;
      if (lit) g.fillStyle(0xc9412f, 1).fillRoundedRect(L + 8, y - row / 2 + 2, w - 16, row - 4, 8);
      else if (i && i - 1 !== nextUp) g.fillStyle(COLORS.darkHex, 0.12).fillRect(L + pad, y - row / 2, w - pad * 2, 1);
      const [day, name] = shift.name.includes(':') ? shift.name.split(/:\s*/) : [shift.name, ''];
      const a = open[i] ? 1 : 0.45;
      const title = this.add.text(L + pad, y, name || day, { fontFamily: FONTS.sans, fontSize: '18px', fontStyle: 'bold', color: lit ? COLORS.cream : COLORS.dark }).setOrigin(0, 0.5).setAlpha(a);
      if (name) this.add.text(title.x + title.width + 9, y + 1, day, { fontFamily: FONTS.sans, fontSize: '14px', color: lit ? COLORS.cream : soft }).setOrigin(0, 0.5).setAlpha(a);
      const best = save.highScores[shift.id];
      this.add.text(L + w - pad, y, !open[i] ? 'locked' : best ? formatMoney(best) : lit ? 'Start' : '', {
        fontFamily: FONTS.sans, fontSize: '16px', fontStyle: lit ? 'bold' : '', color: lit ? COLORS.cream : best ? COLORS.dark : soft,
      }).setOrigin(1, 0.5).setAlpha(open[i] ? 1 : 0.6);
      if (open[i]) this.tapRow(L, y, w, row, () => this.scene.start('game', { config: shift }));
    });

    // settings: what it is on the left, what it is set to on the right
    const setTop = listTop + WEEK.length * row + 14;
    g.fillStyle(COLORS.darkHex, 0.55).fillRect(L + pad, setTop - 4, w - pad * 2, 1.5);
    const setting = (i: number, label: string, value: () => string, change: () => void) => {
      const y = setTop + i * row + row / 2;
      this.add.text(L + pad, y, label, { fontFamily: FONTS.sans, fontSize: '16px', color: soft }).setOrigin(0, 0.5);
      const v = this.add.text(L + w - pad, y, value(), { fontFamily: FONTS.sans, fontSize: '16px', fontStyle: 'bold', color: '#c9412f' }).setOrigin(1, 0.5);
      this.tapRow(L, y, w, row, () => { change(); v.setText(value()); });
    };
    setting(0, 'Orders in', () => LANG_LABELS[store.settings().lang], () => store.updateSettings({ lang: store.settings().lang === 'en' ? 'fr' : 'en' }));
    setting(1, 'Pace', () => PACES[store.settings().pace].label, () => store.updateSettings({ pace: PACE_ORDER[(PACE_ORDER.indexOf(store.settings().pace) + 1) % PACE_ORDER.length] }));
    setting(2, 'Capitals and punctuation', () => (store.settings().fancyOrders ? 'On' : 'Off'), () => store.updateSettings({ fancyOrders: !store.settings().fancyOrders }));
    makeButton(this, width / 2, by, 'Back', () => this.scene.start('title'), true, { quiet: true, width: 150 });
  }

  /** A whole row is the tap target. */
  private tapRow(x: number, y: number, w: number, h: number, onTap: () => void) {
    this.add.zone(x, y - h / 2, w, h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerdown', onTap);
  }
}
