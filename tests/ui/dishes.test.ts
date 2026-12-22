import { describe, expect, it } from 'vitest';
import { HOUSE_ORDERS, INGREDIENTS, TIER1, TIER2 } from '../../src/core/vocabulary';
import { DISH_KINDS, DISH_SVG } from '../../src/ui/dishArt';
import { GARNISH } from '../../src/ui/dishTwists';
import { servingFor } from '../../src/ui/dishes';

const dish = (text: string, tier: 1 | 2 | 3 = 2, exact = false) => servingFor({ text, tier, exact });

describe('servingFor', () => {
  it('reads the dish from the last word that names one', () => {
    expect(dish('apple pie')).toEqual({ kind: 'dish', dish: 'pie' });
    expect(dish('root beer float')).toEqual({ kind: 'dish', dish: 'shake' });
    expect(dish('egg salad sandwich')).toEqual({ kind: 'dish', dish: 'sandwich' });
    expect(dish('coffee with cream')).toEqual({ kind: 'dish', dish: 'coffee' });
  });

  it('checks two-word names first', () => {
    expect(dish('sloppy joe')).toEqual({ kind: 'dish', dish: 'burger' });
    expect(dish('cup of joe')).toEqual({ kind: 'dish', dish: 'coffee' });
    expect(dish('hash browns')).toEqual({ kind: 'dish', dish: 'fries' });
  });

  it('reads house orders through their capitals and punctuation', () => {
    expect(dish("Mel's BLT", 2, true)).toEqual({ kind: 'dish', dish: 'sandwich' });
    expect(dish('coffee, black', 2, true)).toEqual({ kind: 'dish', dish: 'coffee' });
  });

  it('serves anything else as a blue plate dinner', () => {
    expect(dish('meat loaf')).toEqual({ kind: 'dish', dish: 'dinner' });
  });

  it('gives each kind of food its own drawing', () => {
    expect(dish('hot dog')).toEqual({ kind: 'dish', dish: 'hotdog' });
    expect(dish('jelly donut')).toEqual({ kind: 'dish', dish: 'donut' });
    expect(dish('BLT, no mayo', 2, true)).toEqual({ kind: 'dish', dish: 'sandwich' });
  });

  it('serves a weird dish as itself, with its ingredient and preparation showing', () => {
    expect(dish('haunted octopus waffles', 3)).toEqual({ kind: 'weird', dish: 'waffle', garnish: 'tentacle', twist: 'ghost' });
    expect(dish('frozen walnut bisque', 3)).toEqual({ kind: 'weird', dish: 'bowl', garnish: 'nuts', twist: 'icicles' });
    expect(dish('soufflé', 3)).toEqual({ kind: 'dish', dish: 'casserole' });
  });

  it('always shows something odd on a weird dish', () => {
    for (const i of INGREDIENTS) {
      const s = dish(`baked ${i} tacos`, 3);
      expect(s.kind === 'weird' && s.garnish, i).toBeTruthy();
      if (s.kind === 'weird' && s.garnish) expect(GARNISH[s.garnish]).toBeDefined();
    }
  });

  it('knows nearly every real menu item, so few fall back to the blue plate', () => {
    expect([...TIER1, ...TIER2].filter((t) => { const s = dish(t); return s.kind === 'dish' && s.dish === 'dinner'; }).length).toBeLessThan(12);
  });

  it('has a drawing for every dish it can pick', () => {
    for (const k of DISH_KINDS) expect(DISH_SVG[k].length, k).toBeGreaterThan(100);
    for (const t of [...TIER1, ...TIER2, ...HOUSE_ORDERS]) {
      const s = dish(t);
      expect(s.kind).toBe('dish');
      if (s.kind === 'dish') expect(DISH_KINDS).toContain(s.dish);
    }
  });
});

describe('servingFor in French', () => {
  const fr = (text: string, tier: 1 | 2 | 3 = 2) => servingFor({ text, tier, exact: false, lang: 'fr' });

  it('reads the dish from the first word that names one', () => {
    expect(fr('tarte aux pommes')).toEqual({ kind: 'dish', dish: 'pie' });
    expect(fr('jus de pomme')).toEqual({ kind: 'dish', dish: 'juice' });
    expect(fr('steak frites')).toEqual({ kind: 'dish', dish: 'steak' });
    expect(fr('café liégeois')).toEqual({ kind: 'dish', dish: 'sundae' });
    expect(fr('plat du jour')).toEqual({ kind: 'dish', dish: 'dinner' });
  });

  it('reads the ingredient and the agreed adjective of a weird dish', () => {
    expect(fr('gaufres de zèbre hantées', 3)).toEqual({ kind: 'weird', dish: 'waffle', garnish: 'stripes', twist: 'ghost' });
    expect(fr('soupe de navet glacée', 3)).toEqual({ kind: 'weird', dish: 'bowl', garnish: 'root', twist: 'icicles' });
  });
});
