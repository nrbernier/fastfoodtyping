// What makes a weird dish weird. The dish itself is drawn as usual; the odd
// ingredient peeks out of it (GARNISH) and the odd preparation changes how it
// looks or behaves (TWISTS, played by Kitchen.ts).
const sw = (w: number) => `stroke="#26221e" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const SW = sw(1.8);
const ear = (fill: string, inner: string) => `<path d="M-13 0 L-12 -24 L-1 -13 M13 0 L12 -24 L1 -13" fill="${fill}" ${SW}/><path d="M-10 -8 L-10 -18 L-5 -12z M10 -8 L10 -18 L5 -12z" fill="${inner}"/><path d="M-13 0 q0 -14 13 -14 q13 0 13 14z" fill="${fill}" ${SW}/><circle cx="-5" cy="-6" r="1.500" fill="#26221e"/><circle cx="5" cy="-6" r="1.500" fill="#26221e"/><path d="M-1.500 -3 h3 l-1.500 2z" fill="#26221e"/>`;

/** Ingredients poking out of the dish; y = 0 is where they disappear into it. Box: -20 -32 40 34. */
export const GARNISH = {
  tentacle: `<path d="M-6 2 q-3 -14 5 -20 q8 -6 5 -11 q-4 -3 -5 1 q-5 0 -3 -5 q5 -6 12 -1 q5 7 -3 15 q-6 6 -2 21z" fill="#c9708a" ${SW}/><g fill="#f6cdd6"><circle cx="1" cy="-3" r="1.800"/><circle cx="1" cy="-9" r="1.700"/><circle cx="4" cy="-15" r="1.600"/><circle cx="8.500" cy="-20" r="1.400"/></g>`,
  fishtail: `<path d="M-6 2 q4 -8 3 -14 q-10 -2 -12 -14 q9 -1 15 6 q6 -7 15 -6 q-2 12 -12 14 q-1 6 3 14z" fill="#7faebb" ${SW}/><path d="M-8 -21 q4 5 6 8 M8 -21 q-4 5 -6 8" stroke="#26221e" stroke-width="1.200" fill="none"/>`,
  claw: `<path d="M-5 2 v-10 h8 v10z" fill="#d8502f" ${SW}/><path d="M-9 -8 q-7 -14 5 -22 q-1 7 2 10 l7 -8 q9 14 -2 21 q-7 3 -12 -1z" fill="#e2603a" ${SW}/><path d="M-6 -13 q-1 -5 2 -8" stroke="#ffb797" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  cactus: `<path d="M-6 2 v-23 q0 -7 6 -7 q6 0 6 7 v23z M-6 -7 h-5 q-4 0 -4 -4 v-5 q3 -3 5 0 v4 h4 M6 -10 h5 q4 0 4 -4 v-4 q-3 -3 -5 0 v3 h-4" fill="#5fa65a" ${SW}/><path d="M-2 -22 v18 M2 -22 v18" stroke="#d6efc2" stroke-width="1.200" stroke-dasharray="1.500 3"/><circle cx="0" cy="-28" r="2.600" fill="#ef9db2" ${sw(1)}/>`,
  unicorn: `<path d="M-3.500 -17 L2 -36 L6 -17z" fill="#f6cf45" ${sw(1.6)}/><path d="M-2.500 -21 l6.500 -2 M-.5 -27 l4 -1.500" stroke="#c98a26" stroke-width="1.500" stroke-linecap="round"/>
    <path d="M-12 -9 l-1 -13 l8 6 M13 -9 l2 -13 l-8 6" fill="#fffdf6" ${SW}/><path d="M-13 1 q-2 -18 14 -19 q15 1 13 19z" fill="#fffdf6" ${SW}/>
    <path d="M-1 -18 q-8 -1 -12 6 q-5 5 -3 13 q5 0 5 -5 q5 -1 4 -6 q6 -2 6 -8z" fill="#ef9db2" ${sw(1.5)}/><circle cx="1" cy="-7" r="1.600" fill="#26221e"/><circle cx="10" cy="-7" r="1.600" fill="#26221e"/><path d="M4 -2 q2 1.500 4 0" fill="none" ${sw(1.2)}/>`,
  bull: `<path d="M-9 -12 q-9 0 -10 -13 q5 6 12 5z M9 -12 q9 0 10 -13 q-5 6 -12 5z" fill="#f5ead0" ${SW}/><path d="M-13 1 q-1 -18 13 -18 q14 0 13 18z" fill="#8a5a36" ${SW}/><path d="M-6 -16 q6 7 12 0 q-1 -5 -6 -5 q-5 0 -6 5z" fill="#5f3a1f"/>
    <circle cx="-5" cy="-8" r="1.600" fill="#fff"/><circle cx="5" cy="-8" r="1.600" fill="#fff"/><circle cx="-5" cy="-8" r=".9" fill="#26221e"/><circle cx="5" cy="-8" r=".9" fill="#26221e"/><path d="M-7 1 q0 -5 7 -5 q7 0 7 5z" fill="#d9a98a" ${sw(1.3)}/>`,
  ears: ear('#c98a52', '#f3cfae'),
  greyEars: ear('#a9a7a0', '#ecd9d2'),
  stripes: `<path d="M-13 2 q-2 -20 13 -22 q15 2 13 22z M-11 -14 l-3 -11 l9 5 M11 -14 l3 -11 l-9 5" fill="#fffdf6" ${SW}/><path d="M-13 -5 l7 -2 M13 -5 l-7 -2 M-10 -13 l6 1 M10 -13 l-6 1 M0 -20 v6 M-4 -19 l1 4 M4 -19 l-1 4" stroke="#26221e" stroke-width="2.200" stroke-linecap="round"/><circle cx="-4" cy="-6" r="1.500" fill="#26221e"/><circle cx="4" cy="-6" r="1.500" fill="#26221e"/>`,
  bird: `<path d="M-3 -23 q-5 -5 -3 -10 q5 2 5 7 q0 -6 5 -8 q3 5 -1 10z" fill="#c9412f" ${sw(1.5)}/><path d="M-13 1 q-3 -25 13 -25 q15 0 13 25z" fill="#e0913f" ${SW}/><path d="M-7 1 q-1 -9 7 -10 q8 1 7 10z" fill="#fbe3b4"/>
    <circle cx="-5" cy="-15" r="3.200" fill="#fff" ${sw(1)}/><circle cx="6" cy="-15" r="3.200" fill="#fff" ${sw(1)}/><circle cx="-4.500" cy="-14.500" r="1.400" fill="#26221e"/><circle cx="6.500" cy="-14.500" r="1.400" fill="#26221e"/><path d="M-3.500 -11 h8 l-4 6z" fill="#f6cf45" ${sw(1.3)}/>`,
  snake: `<path d="M-6 2 q-6 -10 2 -15 q8 -5 0 -10" fill="none" stroke="#26221e" stroke-width="9.500" stroke-linecap="round"/><path d="M-6 2 q-6 -10 2 -15 q8 -5 0 -10" fill="none" stroke="#6fae5c" stroke-width="6" stroke-linecap="round"/><path d="M-9 -23 q0 -7 7 -7 q8 0 11 5 q-2 6 -10 6 q-7 1 -8 -4z" fill="#6fae5c" ${SW}/><circle cx="0" cy="-26" r="1.400" fill="#26221e"/><path d="M9 -24 h5 l3 -2 M14 -24 l3 2" stroke="#d63b2a" stroke-width="1.500" fill="none" stroke-linecap="round"/>`,
  mushroom: `<path d="M-5 2 q1 -8 0 -13 h10 q-1 5 0 13z" fill="#fdf1dc" ${SW}/><path d="M-16 -10 q0 -18 16 -18 q16 0 16 18 q-16 5 -32 0z" fill="#c9412f" ${SW}/><g fill="#fffdf6"><circle cx="-7" cy="-17" r="3"/><circle cx="4" cy="-22" r="2.600"/><circle cx="9" cy="-13" r="2.400"/></g>`,
  leaves: `<path d="M0 2 q-15 -6 -16 -22 q14 0 16 14 q-4 -14 1 -25 q9 10 3 25 q3 -12 14 -13 q0 15 -14 21z" fill="#6aa84a" ${SW}/><path d="M-11 -15 q8 5 11 15 M1 -24 v18 M13 -14 q-8 4 -11 14" stroke="#3f7a2c" stroke-width="1.300" fill="none"/>`,
  root: `<path d="M-4 -18 q-7 -4 -7 -12 q7 0 9 8 q0 -7 3 -10 q5 4 2 11 q4 -5 9 -4 q-1 7 -8 9z" fill="#6aa84a" ${sw(1.500)}/><path d="M-9 2 q-7 -18 9 -20 q16 2 9 20z" fill="#e8dcef" ${SW}/><path d="M-11 -8 q1 -9 11 -10 q10 1 11 10 q-11 4 -22 0z" fill="#a5669f"/><path d="M-9 2 q-7 -18 9 -20 q16 2 9 20z" fill="none" ${SW}/>`,
  chili: `<path d="M-8 2 q-1 -14 6 -20 q7 -5 13 -4 q3 7 -4 12 q-6 5 -6 12z" fill="#d8402f" ${SW}/><path d="M-3 -6 q1 -7 6 -9" stroke="#ff9d88" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M9 -22 q1 -6 7 -7" fill="none" stroke="#26221e" stroke-width="4.200" stroke-linecap="round"/><path d="M9 -22 q1 -6 7 -7" fill="none" stroke="#6aa84a" stroke-width="2" stroke-linecap="round"/>`,
  citrus: `<circle cx="0" cy="-11" r="14" fill="#f4c73a" ${SW}/><circle cx="0" cy="-11" r="10.500" fill="#fff1b0"/><path d="M0 -21 v20 M-10 -11 h20 M-7 -18 l14 14 M7 -18 l-14 14" stroke="#f4c73a" stroke-width="2"/>`,
  berries: `<path d="M-7 -12 q3 -12 9 -14 M7 -10 q-1 -10 -5 -16" fill="none" ${sw(1.500)}/><path d="M2 -26 q6 -6 13 -2 q-4 7 -13 2z" fill="#6aa84a" ${sw(1.300)}/><circle cx="-8" cy="-6" r="7.500" fill="#b5304a" ${SW}/><circle cx="7" cy="-5" r="7.500" fill="#b5304a" ${SW}/><path d="M-12 -7 q0 -3 3 -4 M3 -6 q0 -3 3 -4" stroke="#f2a6b6" stroke-width="1.800" fill="none" stroke-linecap="round"/>`,
  nuts: `<path d="M-15 -2 q-2 -13 8 -15 q9 2 7 15z" fill="#b9762f" ${SW}/><path d="M1 0 q-3 -16 9 -18 q10 4 7 18z" fill="#cf9048" ${SW}/><path d="M-16 -9 q8 -8 17 0 q-1 -9 -8 -11 q-8 1 -9 11z" fill="#8a4d1c" ${sw(1.500)}/><path d="M7 -13 q-1 6 1 10" stroke="#8a4d1c" stroke-width="1.400" fill="none"/>`,
  candy: `<path d="M0 2 V-12" stroke="#26221e" stroke-width="4.600" stroke-linecap="round"/><path d="M0 2 V-12" stroke="#fffdf6" stroke-width="2.400" stroke-linecap="round"/><circle cy="-19" r="11" fill="#ef9db2" ${SW}/><path d="M0 -19 q3 -3 4 1 q-1 5 -6 3 q-5 -4 -1 -9 q6 -4 11 2" fill="none" stroke="#fffdf6" stroke-width="2.400" stroke-linecap="round"/>`,
  star: `<path d="M0 -31 l4.500 9.500 l10.500 1.300 l-7.700 7.200 l2 10.500 l-9.300 -5.200 l-9.300 5.200 l2 -10.500 l-7.700 -7.200 l10.500 -1.300z" fill="#f6cf45" ${SW}/><path d="M-3 -20 l2 -4" stroke="#fff6cf" stroke-width="2" stroke-linecap="round"/>`,
  cloud: `<path d="M-1 -10 l-6 11 h6 l-3 8 l11 -13 h-6 l4 -6z" transform="translate(0 -6)" fill="#f6cf45" ${sw(1.400)}/><path d="M-13 -10 q-6 -2 -4 -8 q2 -4 6 -3 q1 -8 9 -9 q8 0 9 7 q8 -2 10 5 q1 6 -5 8z" fill="#eef3f4" ${SW}/>`,
  flask: `<path d="M-4 -30 h8 v10 l8 16 q2 6 -4 6 h-16 q-6 0 -4 -6 l8 -16z" fill="#eef6f5" ${SW}/><path d="M-7.500 -12 h15 l4 9 q1 4 -3.500 4 h-16 q-4.500 0 -3.500 -4z" fill="#a77cc9"/><path d="M-6 -30 h12" ${sw(2.600)}/><circle cx="-2" cy="-7" r="1.600" fill="#fff" opacity=".8"/><circle cx="4" cy="-3" r="1.200" fill="#fff" opacity=".8"/>`,
  gem: `<path d="M-13 -14 l6 -9 h14 l6 9 l-13 16z" fill="#7cc7d6" ${SW}/><path d="M-13 -14 h26 M-5 -14 l5 15 l5 -15 l-5 -9z" fill="none" ${sw(1.200)}/><path d="M-8 -17 l3 -4" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
  wing: `<path d="M-2 0 q-16 0 -17 -13 q-2 -14 8 -15 q8 1 9 16z M2 0 q16 0 17 -13 q2 -14 -8 -15 q-8 1 -9 16z" fill="#cdb893" ${SW}/><circle cx="-11" cy="-18" r="4" fill="#8a4d1c"/><circle cx="11" cy="-18" r="4" fill="#8a4d1c"/><path d="M-3 2 v-15 q3 -5 6 0 v15z" fill="#7a5534" ${sw(1.500)}/><path d="M-1 -15 q-2 -7 -6 -9 M1 -15 q2 -7 6 -9" fill="none" ${sw(1.300)}/>`,
  cheese: `<path d="M-15 1 V-10 L10 -24 q6 4 6 11 V1z" fill="#f2c14e" ${SW}/><path d="M-15 -10 L16 -13" ${sw(1.400)}/><g fill="#d79f2c" ${sw(1)}><circle cx="-6" cy="-4" r="2.600"/><circle cx="6" cy="-6" r="3.200"/></g>`,
  umbrella: `<path d="M0 2 V-24" stroke="#26221e" stroke-width="2.400" stroke-linecap="round"/><path d="M-18 -13 q2 -15 18 -16 q16 1 18 16 q-4 -3 -7 0 q-4 -3 -7 0 q-4 -3 -8 0 q-3 -3 -7 0 q-4 -3 -7 0z" fill="#3f9d9a" ${SW}/><path d="M0 -29 q-6 6 -7 15 M0 -29 q6 6 7 15" fill="none" ${sw(1.200)}/>`,
} as const;
export type GarnishKind = keyof typeof GARNISH;
/** Creatures looking out of the dish: they sit to the side and higher, so their face shows. */
export const FACES: ReadonlySet<GarnishKind> = new Set(['ears', 'greyEars', 'stripes', 'unicorn', 'bull', 'bird']);
export const GARNISH_VIEWBOX: [number, number, number, number] = [-20, -40, 40, 44];

/** How the preparation shows. The first four are drawn, the rest only change colour, size or motion. */
export const TWIST_ART = {
  eyes: `${[-7, 7].map((x) => `<circle cx="${x}" cy="0" r="6.500" fill="#fff" ${SW}/>`).join('')}<circle cx="-5" cy="1.500" r="2.800" fill="#26221e"/><circle cx="9" cy="1.500" r="2.800" fill="#26221e"/>`,
  ghost: `<path d="M-10 11 v-13 q0 -12 10 -12 q10 0 10 12 v13 q-3 -4 -5 0 q-3 4 -5 0 q-3 4 -5 0 q-2 -4 -5 0z" fill="#fffdf6" ${SW}/><circle cx="-3.500" cy="-3" r="1.700" fill="#26221e"/><circle cx="3.500" cy="-3" r="1.700" fill="#26221e"/><ellipse cy="2.500" rx="1.800" ry="2.400" fill="#26221e"/>`,
  sparkle: `<path d="M0 -10 q1 9 10 10 q-9 1 -10 10 q-1 -9 -10 -10 q9 -1 10 -10z" fill="#fff3c4" ${sw(1.400)}/>`,
  flame: `<path d="M-8 11 q-6 -8 1 -14 q0 4 3 4 q-3 -9 5 -15 q0 7 5 10 q6 7 0 15 q-7 4 -14 0z" fill="#ee7a3a" ${SW}/><path d="M-3 11 q-3 -5 2 -10 q5 4 4 10 q-3 2 -6 0z" fill="#f6cf45"/>`,
  icicles: `<path d="M-17 -5 q17 -6 34 0 l-3 9 l-3 -5 l-4 12 l-4 -10 l-4 8 l-4 -9 l-4 11 l-4 -10 l-2 4z" fill="#d6f0f7" ${sw(1.500)}/><path d="M-11 -4 q8 -2 14 -1" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/>`,
} as const;
export type TwistKind = keyof typeof TWIST_ART | 'float' | 'wobble' | 'glow' | 'burnt' | 'gold' | 'giant' | 'invisible';
export const TWIST_VIEWBOX: [number, number, number, number] = [-20, -18, 40, 36];
