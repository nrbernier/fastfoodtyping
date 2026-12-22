// Draw at the screen's real pixels. Phaser's RESIZE mode makes a canvas of CSS
// pixels, which phones blow up and blur. Here the canvas is `dpr` times larger,
// every camera zooms by `dpr`, and text is rasterized to match, while scenes
// keep laying out in CSS pixels through scale.width / scale.height.
import Phaser from 'phaser';
import { LOOK } from './look';

/** Beyond 3x nobody sees the difference, but the GPU does. */
export const screenDpr = () => Math.min(3, Math.max(1, window.devicePixelRatio || 1));

/** Scale settings for a game filling `app`. */
export function sharpScale(app: HTMLElement): Phaser.Types.Core.ScaleConfig {
  LOOK.dpr = screenDpr();
  return {
    mode: Phaser.Scale.NONE,
    width: Math.max(1, app.clientWidth) * LOOK.dpr,
    height: Math.max(1, app.clientHeight) * LOOK.dpr,
    zoom: 1 / LOOK.dpr,
  };
}

/** Keep the game matched to `app` and its cameras zoomed. Call once, right after creating the game. */
export function keepSharp(game: Phaser.Game, app: HTMLElement) {
  Object.defineProperty(game.scale, 'width', { get: () => game.scale.gameSize.width / LOOK.dpr });
  Object.defineProperty(game.scale, 'height', { get: () => game.scale.gameSize.height / LOOK.dpr });

  const factory = Phaser.GameObjects.GameObjectFactory.prototype;
  const plainText = factory.text;
  factory.text = function (this: Phaser.GameObjects.GameObjectFactory, ...args: Parameters<typeof plainText>) {
    return plainText.apply(this, args).setResolution(LOOK.dpr);
  };

  const fit = (scene: Phaser.Scene) =>
    scene.cameras?.main?.setSize(game.scale.gameSize.width, game.scale.gameSize.height).setOrigin(0, 0).setZoom(LOOK.dpr);

  const resize = () => {
    const w = app.clientWidth;
    const h = app.clientHeight;
    if (!w || !h) return;
    LOOK.dpr = screenDpr();
    game.scale.setZoom(1 / LOOK.dpr);
    game.scale.resize(w * LOOK.dpr, h * LOOK.dpr);
    game.canvas.style.width = `${w}px`;
    game.canvas.style.height = `${h}px`;
    game.scale.updateBounds();
    game.scale.displayScale.set(LOOK.dpr, LOOK.dpr);
    for (const s of game.scene.getScenes(true)) fit(s);
  };
  game.events.once(Phaser.Core.Events.READY, () => {
    for (const s of game.scene.scenes) s.sys.events.on(Phaser.Scenes.Events.START, () => fit(s));
    for (const s of game.scene.getScenes(true)) fit(s);
    resize();
    new ResizeObserver(resize).observe(app);
    window.addEventListener('resize', resize); // also fires when only the pixel ratio changes
  });
}
