import Phaser from 'phaser';
import type { Order } from '../core/types';
import { COLORS, FONTS } from './theme';
import {
  ART_SCALE, BURNER_KEY, DRINKS, dishTextureKey, FLAME_KEY, garnishKey, kitchenArt, POT_KEY, twistKey,
} from './dishArt';
import { FACES, type GarnishKind, type TWIST_ART, type TwistKind } from './dishTwists';
import { servingFor } from './dishes';
import { play } from './sound';

/** Rasterize every kitchen drawing (dishes, garnishes, pot) into a texture. */
export function loadKitchenArt(scene: Phaser.Scene): Promise<unknown> {
  return Promise.allSettled(kitchenArt().map(({ key, svg }) => {
    if (scene.textures.exists(key)) return Promise.resolve();
    return new Promise<void>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        scene.textures.addImage(key, img);
        resolve();
      };
      img.onerror = () => {
        console.warn(`kitchen art failed to render: ${key}`);
        reject(new Error(key));
      };
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    });
  }));
}

export interface KitchenLayout {
  /** Pot centre and the y its burner stands on, in the front panel. */
  potX: number;
  potBaseY: number;
  /** Depth line at the back of the counter where dishes slide. */
  laneY: number;
  /** Responsive scale (uiScale). */
  scale: number;
}

/** Drawing units → screen px for the pot (84 units wide) and dishes (80 units wide). */
const POT_UNITS_PX = 1.5;
const DISH_UNITS_PX = 1.2;
/** Lifts the drawings so plates rest on the lane line (their plate is 18 units below centre), in art px. */
const PLATE_LIFT = -4 * ART_SCALE;
const FOOD_TOPS = new Map<string, number>();

/**
 * The red enamel stockpot on its burner in the front panel. Finished words
 * fall in behind the rim and the pot answers with a jolt and a puff of steam;
 * served orders come up on the counter above it and slide along the back of
 * the counter to their customer.
 */
export class Kitchen {
  private pot: Phaser.GameObjects.Image;
  private burner: Phaser.GameObjects.Image;
  private flames: Phaser.GameObjects.Image[] = [];
  private layout!: KitchenLayout;

  constructor(
    private scene: Phaser.Scene,
    layout: KitchenLayout,
    private depths: { pot: number; lane: number; dropped: number },
  ) {
    this.burner = scene.add.image(0, 0, BURNER_KEY).setOrigin(0.5, 0).setDepth(depths.pot);
    for (let i = 0; i < 4; i++) {
      const flame = scene.add.image(0, 0, FLAME_KEY).setOrigin(0.5, 1).setDepth(depths.pot - 0.1);
      scene.tweens.add({ targets: flame, scaleY: { from: flame.scaleY, to: flame.scaleY * 0.7 }, duration: 260 + i * 40, yoyo: true, repeat: -1 });
      this.flames.push(flame);
    }
    this.pot = scene.add.image(0, 0, POT_KEY).setOrigin(0.5, 1).setDepth(depths.pot);
    this.reposition(layout);
    scene.time.addEvent({ delay: 700, loop: true, callback: () => this.steam(false) });
  }

  private get potScale(): number {
    return (POT_UNITS_PX * this.layout.scale) / ART_SCALE;
  }

  private get dishScale(): number {
    return (DISH_UNITS_PX * this.layout.scale) / ART_SCALE;
  }

  /** Top of the rim, where words disappear and steam escapes. */
  private get rimY(): number {
    return this.pot.y - this.pot.displayHeight + 4 * POT_UNITS_PX * this.layout.scale;
  }

  reposition(layout: KitchenLayout) {
    this.layout = layout;
    const s = this.potScale;
    this.burner.setScale(s).setPosition(layout.potX, layout.potBaseY);
    this.pot.setScale(s).setPosition(layout.potX, layout.potBaseY + 1);
    this.flames.forEach((f, i) => {
      f.setScale(s).setPosition(layout.potX + (i - 1.5) * 9 * POT_UNITS_PX * layout.scale, layout.potBaseY + 1);
    });
  }

  /** A soft cloud of steam drifting up from the rim; `big` for the puff after a word lands. */
  private steam(big: boolean) {
    const s = this.layout.scale;
    const x = this.layout.potX + (big ? 0 : Phaser.Math.Between(-14, 14) * s);
    const r = (big ? 13 : 6) * s;
    const parts = big
      ? [[-1.1, 0.2, 0.9], [1, 0, 1], [0, -0.8, 1.1], [-0.4, 0.5, 0.8], [0.6, 0.6, 0.8]]
      : [[0, 0, 1], [0.9, -0.5, 0.8], [-0.8, -0.7, 0.7]];
    const cloud = this.scene.add.container(x, this.rimY - 4 * s,
      parts.map(([dx, dy, k]) => this.scene.add.circle(dx * r, dy * r, r * k, 0xffffff, 1).setStrokeStyle(1.5, COLORS.darkHex, 0.18)),
    ).setDepth(this.depths.pot + 0.5).setAlpha(big ? 0.95 : 0.7).setScale(big ? 0.4 : 1);
    this.scene.tweens.add({
      targets: cloud,
      y: cloud.y - (big ? 38 : 46) * s,
      scale: big ? 1.6 : 1.7,
      alpha: 0,
      duration: big ? 900 : 1700,
      ease: 'Sine.Out',
      onComplete: () => cloud.destroy(),
    });
  }

  /** A finished word falls from its ticket into the pot, then a jolt and a puff. */
  dropWord(word: string, fromX: number, fromY: number) {
    const label = this.scene.add.text(fromX, fromY, word, {
      fontFamily: FONTS.mono, fontSize: '18px', color: COLORS.dark,
      backgroundColor: COLORS.cream, padding: { x: 4, y: 1 },
    }).setOrigin(0.5).setDepth(this.depths.dropped).setScale(this.layout.scale);
    this.scene.tweens.add({
      targets: label,
      x: this.layout.potX,
      y: this.rimY + 14 * this.layout.scale,
      scale: 0.55 * this.layout.scale,
      duration: 420,
      ease: 'Quad.In',
      onComplete: () => {
        label.destroy();
        play('plop');
        this.jolt();
        this.steam(true);
      },
    });
  }

  private jolt() {
    this.scene.tweens.killTweensOf(this.pot);
    this.pot.setAngle(0);
    this.scene.tweens.chain({
      targets: this.pot,
      tweens: [
        { angle: -2.5, duration: 60 },
        { angle: 2, duration: 70 },
        { angle: -1, duration: 70 },
        { angle: 0, duration: 60 },
      ],
    });
  }

  /** Rattle the pot on a wrong keystroke. */
  shake() {
    const x = this.layout.potX;
    this.scene.tweens.add({
      targets: this.pot, x: x + 4 * this.layout.scale, duration: 40, yoyo: true, repeat: 2,
      onComplete: () => this.pot.setX(x),
    });
  }

  /**
   * Bring the order up on the counter above the pot and slide it along the
   * back of the counter to `targetX`. A weird dish then shows what is odd about
   * it: its ingredient peeks out and its preparation plays. `onArrive` fires
   * once that is done.
   */
  serve(order: Pick<Order, 'text' | 'tier' | 'exact' | 'fingers' | 'lang'>, targetX: number, onArrive?: () => void) {
    const serving = servingFor(order);
    const { potX, laneY } = this.layout;
    // A Finger-Counter gets as many as he held up: an overlapping row, front
    // plates a touch lower so the row reads as sitting on the counter.
    const n = order.fingers ?? 1;
    const s = this.dishScale * (n > 2 ? 0.75 : 1);
    const key = dishTextureKey(serving.dish);
    const foods: Phaser.GameObjects.Image[] = [];
    for (let i = 0; i < n; i++) {
      const img = this.scene.add.image(0, 0, key);
      img.setPosition((i - (n - 1) / 2) * img.width * 0.55, PLATE_LIFT + (i % 2) * 4 * ART_SCALE);
      foods.push(img);
    }
    const dish = this.scene.add.container(potX, laneY + 14 * this.layout.scale, foods)
      .setScale(s).setAlpha(0).setDepth(this.depths.lane);
    const act = serving.kind === 'weird' ? this.dressUp(dish, foods[0], serving) : undefined;
    // Keep a wide row of plates on screen at the end seats.
    const half = (n * 0.55 + 0.45) * foods[0].width * s / 2;
    const screenW = this.scene.scale.width;
    if (half * 2 < screenW) targetX = Phaser.Math.Clamp(targetX, half + 4, screenW - half - 4);
    const drink = DRINKS.has(serving.dish);
    const dir = Math.sign(targetX - potX) || 1;
    this.scene.tweens.chain({
      targets: dish,
      tweens: [
        { y: laneY, alpha: 1, duration: 160, ease: 'Quad.Out' },
        { x: targetX + dir * (drink ? 6 : 3) * this.layout.scale, duration: drink ? 300 : 420, ease: 'Quad.Out' },
        { x: targetX, duration: drink ? 160 : 90, ease: drink ? 'Back.Out' : 'Sine.Out' },
      ],
      onComplete: () => {
        if (!act) return onArrive?.();
        play('swap');
        act();
        this.scene.time.delayedCall(320, () => onArrive?.());
      },
    });
    // Clear the counter once the customer has had it; a weird one is worth a longer look.
    this.scene.tweens.add({
      targets: dish, alpha: 0, delay: act ? 2500 : 1700, duration: 300,
      onComplete: () => {
        for (const o of [dish, ...dish.list]) this.scene.tweens.killTweensOf(o);
        dish.destroy();
      },
    });
  }

  /**
   * Top of the food in a dish drawing, in art px from the image's centre, read
   * off its pixels once. `at` measures around another column than the middle.
   */
  private foodTop(food: Phaser.GameObjects.Image, at = 0): number {
    const texture = food.texture.key;
    const key = `${texture}@${at}`;
    let top = FOOD_TOPS.get(key);
    if (top === undefined) {
      top = 0;
      for (let y = 0; y < food.height; y += 2) {
        if ([-12, 0, 12].filter((dx) => (this.scene.textures.getPixelAlpha(food.width / 2 + at + dx, y, texture) ?? 0) > 200).length > 1) {
          top = y - food.height / 2;
          break;
        }
      }
      FOOD_TOPS.set(key, top);
    }
    return top;
  }

  /**
   * Prepare a weird dish: hide its garnish inside, set colour and size, and
   * return the little act to play once it has been set down.
   */
  private dressUp(dish: Phaser.GameObjects.Container, food: Phaser.GameObjects.Image, { garnish, twist }: { garnish?: GarnishKind; twist?: TwistKind }): () => void {
    const { scene } = this;
    const A = ART_SCALE;
    const top = food.y + this.foodTop(food);
    const acts: Array<() => void> = [];
    const loop = (targets: object, props: object, duration: number) =>
      scene.tweens.add({ targets, ...props, duration, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    /** A drawing that pops up from nothing at (x, y). */
    const prop = (kind: keyof typeof TWIST_ART, x: number, y: number, size: number, then?: (img: Phaser.GameObjects.Image) => void) => {
      const img = scene.add.image(x, y, twistKey(kind)).setScale(0);
      dish.add(img);
      acts.push(() => {
        scene.tweens.add({ targets: img, scale: size, duration: 220, ease: 'Back.Out', onComplete: () => then?.(img) });
      });
    };

    if (garnish) {
      const face = FACES.has(garnish);
      const x = face || twist === 'eyes' ? 13 * A : 5 * A;
      const y = face ? Math.min(food.y + this.foodTop(food, x), top + 12 * A) + 4 * A : top + 9 * A;
      const img = scene.add.image(x, y, garnishKey(garnish)).setOrigin(0.5, 0.95).setScale(0.85, 0);
      dish.addAt(img, 0); // behind the food, so it comes out of it
      acts.push(() => {
        scene.tweens.add({ targets: img, scaleY: 0.85, duration: 260, ease: 'Back.Out' });
        img.setAngle(-5);
        loop(img, { angle: 6 }, 480);
      });
    }

    switch (twist) {
      case 'eyes':
        prop('eyes', -5 * A, top + 7 * A, 0.8, (img) => scene.tweens.add({ targets: img, scaleY: 0.1, duration: 70, yoyo: true, repeat: 1, repeatDelay: 650, delay: 350 }));
        break;
      case 'ghost':
        prop('ghost', -15 * A, top + 2 * A, 0.8, (img) => {
          scene.tweens.add({ targets: img, y: img.y - 13 * A, duration: 1500, ease: 'Sine.Out' });
          loop(img, { x: img.x + 5 * A }, 520);
        });
        break;
      case 'gold':
      case 'sparkle':
        if (twist === 'gold') food.setTint(0xffd966);
        for (const [i, [x, y]] of [[-17, 4], [15, -1], [2, 14]].entries()) {
          prop('sparkle', x * A, top + y * A, 0.55, (img) => loop(img, { scale: 0.15, angle: 45 }, 380 + i * 90));
        }
        break;
      case 'flame':
        for (const x of [-12, 11]) prop('flame', x * A, top + 1 * A, 0.62, (img) => loop(img, { scaleY: 0.45, scaleX: 0.68 }, 150 + x * 2));
        break;
      case 'icicles':
        food.setTint(0xbfe4f2);
        prop('icicles', 0, top + 7 * A, 0.85);
        break;
      case 'float':
        acts.push(() => {
          const all = [...dish.list] as Phaser.GameObjects.Image[];
          // its shadow stays behind on the counter, so the gap reads as height
          const shadow = scene.add.ellipse(0, food.y + 20 * A, 52 * A, 9 * A, COLORS.darkHex, 0.28);
          dish.addAt(shadow, 0);
          loop(shadow, { scale: 0.82 }, 460);
          for (const o of all) {
            scene.tweens.add({
              targets: o, y: o.y - 15 * A, duration: 420, ease: 'Back.Out',
              onComplete: () => { if (o.active) loop(o, { y: o.y + 4 * A }, 460); },
            });
          }
        });
        break;
      case 'wobble':
        acts.push(() => {
          food.setAngle(-4);
          loop(food, { angle: 4, scaleY: 0.92 }, 130);
        });
        break;
      case 'glow':
        acts.push(() => {
          const pulse = scene.tweens.addCounter({
            from: 0.45, to: 1, duration: 520, yoyo: true, repeat: -1,
            onUpdate: (t) => {
              if (!food.active) return void pulse.stop();
              const v = t.getValue() ?? 0;
              food.setTint(Phaser.Display.Color.GetColor(255 - 95 * v, 255, 255 - 140 * v));
            },
          });
        });
        break;
      case 'burnt':
        food.setTint(0x8f7a6a);
        acts.push(() => this.puff(dish.x, dish.y + top * dish.scale));
        break;
      case 'giant':
        acts.push(() => scene.tweens.add({ targets: dish, scale: dish.scale * 1.4, y: dish.y - 8 * this.layout.scale, duration: 300, ease: 'Back.Out' }));
        break;
      case 'invisible':
        acts.push(() => scene.tweens.add({ targets: food, alpha: 0.22, duration: 300 }));
        break;
    }
    return () => acts.forEach((act) => act());
  }

  /** A wisp of smoke off a burnt dish. */
  private puff(x: number, y: number) {
    const s = this.layout.scale;
    for (let i = 0; i < 3; i++) {
      const c = this.scene.add.circle(x + (i - 1) * 7 * s, y, 5 * s, 0x6b645c, 0.55).setDepth(this.depths.lane + 0.1);
      this.scene.tweens.add({ targets: c, y: y - (24 + i * 7) * s, scale: 1.8, alpha: 0, delay: i * 160, duration: 900, ease: 'Sine.Out', onComplete: () => c.destroy() });
    }
  }
}
