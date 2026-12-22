// More of the menu, drawn like the dishes in dishArt.ts: centred on (0,0) in a
// -40 -36 80 60 box with the plate around y = 12.
const sw = (w: number) => `stroke="#26221e" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const SW = sw(1.8);
const PLATE = `<ellipse cx="2" cy="14" rx="32" ry="8" fill="#26221e" opacity=".18"/>
  <ellipse cx="0" cy="12" rx="32" ry="8.5" fill="#fffdf6" ${SW}/>
  <ellipse cx="0" cy="11.4" rx="26.5" ry="6.4" fill="none" stroke="#3fa8a1" stroke-width="1.3"/>
  <ellipse cx="0" cy="11" rx="20" ry="4.4" fill="#f5efe2" stroke="#d9d1c2" stroke-width="1"/>`;
const shadow = (rx: number, y = 15) => `<ellipse cx="2" cy="${y}" rx="${rx}" ry="3.5" fill="#26221e" opacity=".18"/>`;
const BOWL = (band: string) => `${shadow(20)}<path d="M-22 -3 q1 17 14 18 h16 q13 -1 14 -18z" fill="#fffdf6" ${SW}/><path d="M-19.5 5 q19.5 6 39 0" stroke="${band}" stroke-width="1.6" fill="none"/>`;
const GLASS = (fill: string, top: number) => `${shadow(11)}<path d="M-10 -18 L-7.5 14 h15 L10 -18z" fill="#eef6f5" ${SW}/>
  <path d="M${-10 + (top + 18) * 0.078} ${top} L-7.4 13.2 h14.8 L${10 - (top + 18) * 0.078} ${top}z" fill="${fill}"/>
  <path d="M-6.6 -13 L-5 9" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".75"/><path d="M-10 -18 L-7.5 14 h15 L10 -18z" fill="none" ${SW}/>`;
const each = <T,>(list: readonly T[], draw: (t: T, i: number) => string) => list.map(draw).join('');
const leaf = (x: number, y: number, r: number, s = 1) => `<path d="M0 0 q4 -7 10 -5 q0 7 -10 5z" fill="#6aa84a" ${sw(1.1)} transform="translate(${x} ${y}) rotate(${r}) scale(${s})"/>`;

/** A bowl of something hot: its colour, and what floats in it. */
const soup = (fill: string, bits: string) => `<ellipse cx="2" cy="15" rx="22" ry="5" fill="#26221e" opacity=".18"/><ellipse cx="0" cy="13" rx="22" ry="5.5" fill="#fffdf6" ${SW}/>
  <path d="M-20 -3 q0 17 20 17 q20 0 20 -17 z" fill="#fffdf6" ${SW}/><path d="M-17 4 q17 6 34 0" stroke="#3fa8a1" stroke-width="1.3" fill="none"/>
  <ellipse cx="0" cy="-3" rx="20" ry="5.5" fill="${fill}" ${SW}/>${bits}
  <path d="M-6 -12 q-3 -4 0 -8 q3 -4 0 -8 M5 -12 q3 -4 0 -7" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".85"/>`;

export const MORE_DISHES = {
  peaSoup: soup('#8dbb4f', `<path d="M-10 -4 q5 -3 9 0 q4 3 9 0" stroke="#f3f6d8" stroke-width="1.700" fill="none" stroke-linecap="round"/>${each([[-13, -2.500], [4, -1], [13, -3.500], [0, -5.500]], ([x, y]) => `<circle cx="${x}" cy="${y}" r="1.600" fill="#5d8f2c"/>`)}`),
  chowder: soup('#f6e6bd', `${each([[-9, -4.500], [5, -1.500], [11, -5]], ([x, y]) => `<rect x="${x - 2.500}" y="${y - 1.500}" width="5" height="3" rx="1" fill="#e7b75c" ${sw(0.8)}/>`)}<path d="M-3 -5 l3 1 M-13 -1.500 l2 .8 M1 -.5 l-2 -1 M13 -1.500 l2 -.8" stroke="#5d8f2c" stroke-width="1.600" stroke-linecap="round"/>`),
  curry: soup('#e9a32c', `${each([[-9, -4], [2, -1.500], [10, -4.500]], ([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.400" ry="2" fill="#b3621c" ${sw(0.9)}/>`)}${leaf(-1, -5, -12, 0.65)}`),
  stew: soup('#8a4a22', `<rect x="-12" y="-6" width="5" height="3.400" rx="1" fill="#ee8a35" ${sw(0.9)}/><rect x="6" y="-4.500" width="5" height="3.400" rx="1" fill="#ee8a35" ${sw(0.9)}/><ellipse cx="0" cy="-2" rx="3.600" ry="2" fill="#f0d9a0" ${sw(0.9)}/><circle cx="-6" cy="-1" r="1.500" fill="#6dbb4f"/><circle cx="3" cy="-6" r="1.500" fill="#6dbb4f"/>`),
  broth: soup('#edc77c', `<path d="M-14 -3 q4 -3 7 0 t7 0 t7 0 t6 -1 M-9 -6 q4 -2 7 0 t7 0" stroke="#fff6d8" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="9" cy="-1" r="1.600" fill="#ee8a35"/><circle cx="-3" cy="-1" r="1.600" fill="#ee8a35"/><path d="M12 -5 l2 .6 M-12 -.5 l2 .6" stroke="#5d8f2c" stroke-width="1.600" stroke-linecap="round"/>`),
  rice: `${BOWL('#3fa8a1')}<path d="M-22 -3 q1 -8 9 -9 q4 -8 14 -7 q9 0 12 7 q8 1 9 9 q-22 6 -44 0z" fill="#fffaf0" ${SW}/>
    <path d="M-13 -6 l2 -1 M-6 -11 l2 .6 M0 -6 l2 -1 M5 -13 l2 1 M8 -7 l2 .6 M14 -4 l2 -.8 M-3 -15 l2 -.6 M-8 -3 l2 .5" stroke="#d6c8a8" stroke-width="1.500" stroke-linecap="round"/>
    <path d="M10 -9 L25 -29 M14 -7 L31 -25" stroke="#26221e" stroke-width="3.600" stroke-linecap="round"/><path d="M10 -9 L25 -29 M14 -7 L31 -25" stroke="#c98f4c" stroke-width="1.700" stroke-linecap="round"/>`,
  shrimp: `${PLATE}
    ${each([[-15, 3, -6], [10, 4, 4]], ([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(1.15)"><path d="M9 -9 l7 -5 l-1 6 l5 2 l-8 3z" fill="#e2603a" ${sw(1.400)}/>
      <path d="M11 -9 q3 14 -9 15 q-13 0 -12 -12 q2 -10 12 -8 q-6 4 -4 9 q3 4 6 0 q2 -2 1 -5z" fill="#f4977a" ${SW}/><path d="M-9 -2 l5 -.5 M-6 4 l4 -3.500 M1 6 l0 -4 M8 3 l-3 -3" ${sw(1.100)}/><path d="M-3 -13 q-8 -5 -13 -2" fill="none" ${sw(1.100)}/><circle cx="-2" cy="-10.500" r="1.100" fill="#26221e"/></g>`)}
    <path d="M18 14 a6 6 0 0 1 12 -1z" fill="#f4d23a" ${sw(1.2)}/>`,
  shellfish: `${PLATE}
    ${each([[-16, 5, -24], [15, 5, 22], [0, -2, 0]], ([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-12 -1 q2 -13 12 -13 q10 0 12 13z" fill="#4b5f86" ${SW}/><path d="M-9 -2 q2 -8 9 -8.500 q7 .5 9 8.500z" fill="#dfe6ee"/>
      <ellipse cx="0" cy="-3" rx="6" ry="3.600" fill="#f0a24c" ${sw(1.200)}/><path d="M-13 -1 q13 -4 26 0 q-3 9 -13 9 q-10 0 -13 -9z" fill="#5f76a2" ${SW}/><path d="M-7 3 q7 3 14 0" stroke="#a9b9d4" stroke-width="1.500" fill="none" stroke-linecap="round"/></g>`)}
    ${leaf(-4, 13, 0, 0.8)}`,
  hotdog: `${PLATE}
    <path d="M-25 4 q-1 -9 8 -9 h34 q9 0 8 9z" fill="#d99848" ${SW}/>
    <rect x="-29" y="-7" width="58" height="10" rx="5" fill="#b5432f" ${SW}/>
    <path d="M-24 -4 h8" stroke="#e58a72" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M-20 -2.5 q3 -4.5 6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t5 0" fill="none" stroke="#f4c430" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M-26 2.5 q26 5 52 0 v3 q0 7 -8 7.5 h-36 q-8 -.5 -8 -7.5z" fill="#e9b264" ${SW}/>
    <path d="M-20 8.5 h13" stroke="#fff0cf" stroke-width="2" stroke-linecap="round" opacity=".8"/>`,
  pizza: `${PLATE}
    <path d="M-27 7 L20 11 v4.500 L-26 10.500 q-3 -1 -1 -3.500z" fill="#d18f45" ${SW}/>
    <path d="M-27 7 L9 -10 Q24 -4 20 11z" fill="#f6cf57" ${SW}/>
    <path d="M-12 9 q1 4 3 4 q2 0 2 -3.500 M3 10 q.5 5 2.500 5 q2 0 2.500 -4.500" fill="#f6cf57" ${sw(1.300)}/>
    ${each([[-11, 3.500, 4.300], [4, -3, 4.300], [6, 6, 4.300], [13, 0.500, 3]], ([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.56}" fill="#c9412f" ${sw(1.200)}/>`)}
    <path d="M-3 1 q2 -1.500 4 -.5 M-3 6.500 q2 1 3 0 M10 -5 q2 0 2 1" stroke="#4f8a32" stroke-width="1.800" fill="none" stroke-linecap="round"/>
    <path d="M7 -11 q4 -4 9 -1 q14 7 12 24 q-1 5 -5 4.500 q-4 -.5 -3.500 -5 Q21 -1 9 -6 q-4 -2 -2 -5z" fill="#d99a4e" ${SW}/>
    <path d="M14 -9.500 q9 5 10 14" fill="none" stroke="#f6d49a" stroke-width="2.200" stroke-linecap="round"/>`,
  taco: `${PLATE}
    <path d="M-20 7 q-1 -25 24 -25 q21 1 21 25z" fill="#d99c33" ${SW}/>
    <path d="M-23 3 q-2 -4 1 -6 q-1 -5 3 -6 q0 -5 5 -5 q1 -5 6 -4 q3 -4 7 -1 q5 -2 7 2 q5 0 5 5 q5 2 3 6 q3 3 0 7z" fill="#7cc35a" ${sw(1.3)}/>
    ${each([[-13, -8], [-3, -14], [8, -11]], ([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#d8402f" ${sw(1)}/>`)}
    <path d="M-26 11 q-1 -22 20 -23 q22 1 23 23 q-21 4 -43 0z" fill="#f2c14e" ${SW}/>
    <path d="M-20 3 q3 -9 11 -10" fill="none" stroke="#fff0c0" stroke-width="2.2" stroke-linecap="round"/>
    <g fill="#c98a26"><circle cx="-6" cy="2" r="1"/><circle cx="4" cy="-2" r="1"/><circle cx="8" cy="6" r="1"/><circle cx="-13" cy="8" r="1"/></g>`,
  steak: `${PLATE}
    <ellipse cx="1" cy="13" rx="24" ry="4" fill="#26221e" opacity=".16"/>
    <path d="M-25 7 q-2 -10 10 -11.500 q11 -4 22 -2 q16 1 16 9 q-1 8 -15 9 q-8 3 -18 1.500 q-13 .5 -15 -6z" fill="#f0d3b4" ${SW}/>
    <path d="M-21 6 q-1 -6 8 -7.300 q9 -3 19 -1.700 q12 .8 12 5.500 q-1 5 -12 6 q-7 2 -15 .8 q-10 .7 -12 -3.300z" fill="#7d3c22"/>
    <path d="M-13 .5 l6 7 M-5 -2 l8 9.500 M5 -2.500 l7 8" stroke="#4a2010" stroke-width="2" stroke-linecap="round"/>
    <path d="M-4 0 l8 -1 l1.500 3.500 l-8 1z" fill="#f7e27a" ${sw(1.1)}/>${leaf(18, 13, 0, 0.9)}`,
  chicken: `${PLATE}
    ${each([[9, 1, 28], [-8, 3, -4]], ([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">
      <path d="M8 2 l10 3 q1 -4 4 -2 q3 2 0 4 q2 3 -1 4 q-3 1 -4 -3 l-10 -2z" fill="#fff6e4" ${sw(1.4)}/>
      <path d="M-15 0 q-1 -10 10 -11 q9 -1 15 10 q1 4 -3 5 q-9 5 -16 3 q-6 -1 -6 -7z" fill="#c9792f" ${SW}/>
      <path d="M-10 -2 q1 -5 6 -5.5" fill="none" stroke="#f3c183" stroke-width="2.2" stroke-linecap="round"/><g fill="#94521a"><circle cx="0" cy="0" r="1"/><circle cx="4" cy="-3" r=".9"/><circle cx="-4" cy="3" r="1"/></g></g>`)}`,
  fish: `${PLATE}
    <path d="M15 3 l12 -9 q0 9 -1 10 q3 5 1 9 l-12 -7z" fill="#6f9fae" ${SW}/>
    <path d="M-27 4 q8 -13 24 -12 q13 1 21 12 q-9 9 -22 9 q-16 0 -23 -9z" fill="#8fbcc6" ${SW}/>
    <path d="M-23 6 q9 6 20 6 q9 0 16 -5 q-18 3 -36 -1z" fill="#e4f0ee"/>
    <path d="M-13 -5 q5 8 0 14 M-5 -3 q3 3 0 6 M2 -3 q3 3 0 6 M9 -1 q2 2 0 4" fill="none" ${sw(1.2)}/>
    <circle cx="-19" cy="1" r="2" fill="#fff" ${sw(1)}/><circle cx="-19" cy="1" r=".8" fill="#26221e"/>
    <path d="M14 12 a6 6 0 0 1 12 1z" fill="#f4d23a" ${sw(1.2)}/>`,
  crab: `${PLATE}
    <path d="M-15 6 l-9 -1 l-3 6 M-14 9 l-8 2 l-1 4 M15 6 l9 -1 l3 6 M14 9 l8 2 l1 4" fill="none" stroke="#26221e" stroke-width="4"/><path d="M-15 6 l-9 -1 l-3 6 M-14 9 l-8 2 l-1 4 M15 6 l9 -1 l3 6 M14 9 l8 2 l1 4" fill="none" stroke="#d8502f" stroke-width="1.8"/>
    ${each([-1, 1], (s) => `<g transform="scale(${s} 1)"><path d="M13 0 q8 -2 8 -8" fill="none" stroke="#26221e" stroke-width="5.4"/><path d="M13 0 q8 -2 8 -8" fill="none" stroke="#d8502f" stroke-width="2.6"/><path d="M16 -9 q-3 -12 9 -13 l-3 7 l7 -3 q1 10 -8 12 q-4 0 -5 -3z" fill="#e2603a" ${sw(1.5)}/></g>`)}
    <path d="M-18 4 q1 -12 18 -12 q17 0 18 12 q-3 9 -18 9 q-15 0 -18 -9z" fill="#e2603a" ${SW}/>
    <path d="M-5 -8 v-5 M5 -8 v-5" ${sw(1.6)}/><circle cx="-5" cy="-14" r="2.4" fill="#fff" ${sw(1)}/><circle cx="5" cy="-14" r="2.4" fill="#fff" ${sw(1)}/><circle cx="-5" cy="-14" r="1" fill="#26221e"/><circle cx="5" cy="-14" r="1" fill="#26221e"/>
    <path d="M-11 0 q3 -4 8 -4.500" fill="none" stroke="#ffb797" stroke-width="2" stroke-linecap="round"/><path d="M-5 6 q5 3 10 0" fill="none" ${sw(1.3)}/>`,
  donut: `${PLATE}
    <path d="M-21 -1 q0 13 21 13 q21 0 21 -13z" fill="#d99848" ${SW}/>
    <path d="M-21 -2 q0 -13 21 -13 q21 0 21 13 q0 4 -3 5 q-2 3 -5 1 q-3 4 -7 2 q-3 3 -7 0 q-4 3 -7 -1 q-4 2 -6 -1 q-6 1 -7 -6z" fill="#ef9db2" ${SW}/>
    <ellipse cx="0" cy="-4" rx="7" ry="3.8" fill="#c98438" ${sw(1.5)}/><ellipse cx="0" cy="-2.800" rx="5" ry="2.1" fill="#f5efe2"/>
    <path d="M-15 -4 l3 -2 M-10 -10 l3 1 M-1 -12 l3 .5 M9 -10 l2 2 M14 -4 l2 1 M-9 1 l3 1 M8 2 l3 -1" stroke-width="2" stroke-linecap="round" stroke="#fffdf6"/><path d="M-5 -10.500 l2 -1.500 M12 -7 l2 -1 M-14 0 l2 1 M2 3 l3 .5" stroke-width="2" stroke-linecap="round" stroke="#3f9d9a"/>`,
  muffin: `${PLATE}
    <path d="M-13 -5 h26 l-4 17 q-9 3 -18 0z" fill="#e8c9a0" ${SW}/><path d="M-8 -4 l2 16 M-2.500 -4 l.8 17 M3 -4 l-.8 17 M8.500 -4 l-2 16" ${sw(1)}/>
    <path d="M-16 -4 q-5 -5 0 -9 q1 -9 9 -9 q6 -5 13 0 q9 0 10 8 q5 5 0 10 q-16 4 -32 0z" fill="#c98438" ${SW}/>
    <path d="M-10 -13 q2 -5 7 -5" fill="none" stroke="#f0c98c" stroke-width="2.4" stroke-linecap="round"/>
    ${each([[-7, -8], [2, -14], [9, -9], [1, -6]], ([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#4b4f8f" ${sw(0.8)}/>`)}`,
  cupcake: `${PLATE}
    <path d="M-13 -4 h26 l-4 16 q-9 3 -18 0z" fill="#3f9d9a" ${SW}/><path d="M-8 -3 l2 15 M-2.500 -3 l.8 16 M3 -3 l-.8 16 M8.500 -3 l-2 15" stroke="#dff0ec" stroke-width="1.2"/>
    <path d="M-16 -3 q-3 -7 4 -8 q-2 -7 5 -8 q1 -8 8 -9 q-1 5 4 8 q5 3 3 8 q8 1 7 9 q-16 4 -31 0z" fill="#fff4e2" ${SW}/>
    <path d="M-10 -10 q9 4 19 -1 M-6 -18 q6 3 12 0" fill="none" stroke="#dfcfb4" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="1" cy="-29" r="3.4" fill="#d63b2a" ${sw(1.2)}/>`,
  cookie: `${PLATE}
    ${each([[-10, 6], [11, 6], [0, -2]], ([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-15 0 v3 q15 8 30 0 v-3z" fill="#b9762f" ${sw(1.4)}/><ellipse rx="15" ry="6" fill="#dba45a" ${sw(1.6)}/><g fill="#5a2f17"><ellipse cx="-7" cy="-1" rx="2.200" ry="1.3"/><ellipse cx="1" cy="-3" rx="2" ry="1.200"/><ellipse cx="7" cy="0" rx="2.200" ry="1.300"/><ellipse cx="-1" cy="2" rx="2" ry="1.200"/></g></g>`)}`,
  cake: `${PLATE}
    <ellipse cx="1" cy="12.5" rx="23" ry="4" fill="#26221e" opacity=".16"/>
    <path d="M-22 -4 L19 -11 V7 L-22 13z" fill="#f3dcae" ${SW}/>
    <path d="M-22 3.500 L19 -3 v4 L-22 7.500z" fill="#c9412f"/>
    <path d="M-22 -4 L19 -11 v4 q-3 3 -5 .8 q-2 4 -5 1.700 q-3 3 -6 .8 q-2 4 -5.500 1.500 q-3 3 -6 .5 q-3 4 -6 1.200 q-4 2.500 -7.500 -1z" fill="#fff4f0" ${sw(1.400)}/>
    <path d="M-22 -4 L8 -22 q11 3 11 11z" fill="#fff4f0" ${SW}/><path d="M-22 -4 L19 -11 V7 L-22 13z" fill="none" ${SW}/>
    <path d="M-6 -9 L6 -16" stroke="#f0cfc6" stroke-width="2" stroke-linecap="round"/>
    <circle cx="9" cy="-19" r="4.200" fill="#d63b2a" ${sw(1.300)}/><path d="M9 -23 q1 -4 5 -5" stroke="#4f8a32" stroke-width="1.400" fill="none" stroke-linecap="round"/><path d="M7 -20 q.5 -1.500 2 -1.700" stroke="#ffb0a0" stroke-width="1.300" fill="none" stroke-linecap="round"/>`,
  croissant: `${PLATE}
    <ellipse cx="1" cy="12.5" rx="25" ry="4.5" fill="#26221e" opacity=".16"/>
    <path d="M-27 11 q-5 -6 2 -11 q5 -5 11 -6 q6 -7 14 -7 q9 0 14 7 q7 1 11 6 q7 5 2 11 q-5 3 -10 -1 q-3 -3 -8 -2 q-9 2 -18 0 q-5 -1 -8 2 q-5 4 -10 1z" fill="#d99440" ${SW}/>
    <path d="M-22 -1 q5 4 6 10 M-11 -7 q4 7 3 15.500 M11 -7 q-4 7 -3 15.500 M22 -1 q-5 4 -6 10" fill="none" ${sw(1.5)}/>
    <path d="M-5 -8 q5 -3 10 0 M-16 -2 q1 -2 3 -2.500 M15 -3 q2 .5 3 2" fill="none" stroke="#ffe0a8" stroke-width="2.200" stroke-linecap="round"/>`,
  toast: `${PLATE}
    <g transform="rotate(8 8 0)"><path d="M-5 9 v-19 q-5 -3 -2 -7 q3 -4 14 -4 q12 0 14 4 q3 4 -2 7 v19z" fill="#b87431" ${SW}/></g>
    <path d="M-20 10 v-19 q-5 -3 -2 -7 q3 -4 14 -4 q12 0 14 4 q3 4 -2 7 v19 q-12 3 -24 0z" fill="#c4813a" ${SW}/>
    <path d="M-17 7.500 v-17 q-4 -3 -2 -5 q3 -2.500 11 -2.500 q9 0 11 2.500 q2 2 -2 5 v17 q-9 2 -18 0z" fill="#f0cf94"/>
    <path d="M-13 -7 l10 -1.500 l2 6 l-10 2z" fill="#f7e27a" ${sw(1.2)}/><path d="M-9 -1 q0 5 -1 6" stroke="#f7e27a" stroke-width="2.400" stroke-linecap="round"/>`,
  waffle: `${PLATE}
    <path d="M-23 2 v4 q23 11 46 0 v-4z" fill="#b87431" ${SW}/>
    <ellipse cy="0" rx="23" ry="10" fill="#dfa450" ${SW}/>
    <path d="M-17 -6.500 L9 9 M-8 -9 L17 6 M3 -10 L22 1 M-22 -2 L-2 10 M17 -6.500 L-9 9 M8 -9 L-17 6 M-3 -10 L-22 1 M22 -2 L2 10" stroke="#a9682a" stroke-width="1.500"/>
    <path d="M-10 -5 q6 -4 14 -2 q7 2 5 6 q3 6 1 9 q-3 1 -3 -3 q-2 -4 -6 -2 q-7 1 -11 -3 q-3 -3 0 -5z" fill="#8a4a16" opacity=".85"/>
    <path d="M-5 -9 l9 -1 l2 5 l-9 1.500z" fill="#f7e27a" ${sw(1.2)}/>`,
  cone: `${shadow(13)}
    <path d="M-11 15 q0 -4 4 -4 h14 q4 0 4 4z M-8 11 L-6 -3 M8 11 L6 -3" fill="#c8ced3" ${sw(1.6)}/>
    <path d="M-9 -9 h18 L1 13 q-1 1.500 -2 0z" fill="#e0a452" ${SW}/>
    <path d="M-6 -8 L4 5 M0 -8 L6 0 M6 -8 L-4 5 M0 -8 L-6 0" stroke="#a9682a" stroke-width="1.100"/>
    <path d="M-12 -10 q-1 -11 12 -11 q13 0 12 11 q0 3 -3 2 q-2 3 -4 0 q-3 4 -5 0 q-3 3 -5 0 q-6 2 -7 -2z" fill="#f2a6b6" ${SW}/>
    <circle cx="0" cy="-23" r="9" fill="#fff4dc" ${SW}/><path d="M-5 -24 q1 -4 5 -5" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/>
    <circle cx="2" cy="-32" r="2.800" fill="#d63b2a" ${sw(1.1)}/>`,
  popsicle: `${PLATE}
    <ellipse cx="1" cy="13" rx="24" ry="4" fill="#26221e" opacity=".16"/>
    <g transform="rotate(-7 0 5)"><rect x="8" y="2" width="21" height="6" rx="3" fill="#ecc98c" ${sw(1.5)}/><path d="M22 4 h3" stroke="#c39a58" stroke-width="1.300" stroke-linecap="round"/>
    <path d="M13 -4 h-29 q-13 0 -13 9 q0 8.500 13 8.500 h29 q2 -8.500 0 -17.500z" fill="#ee7f62" ${SW}/><path d="M13 -4 h-17 v17.500 h17 q2 -8.500 0 -17.500z" fill="#f6cf57"/><path d="M13 -4 h-29 q-13 0 -13 9 q0 8.500 13 8.500 h29 q2 -8.500 0 -17.500z" fill="none" ${SW}/>
    <path d="M-19 1 h26 M-19 8 h26" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55"/></g>`,
  salad: `${BOWL('#6aa84a')}
    <path d="M-23 -3 q-3 -6 3 -8 q-1 -7 6 -7 q2 -6 8 -4 q4 -5 9 -1 q6 -2 8 4 q7 0 7 6 q5 2 3 8 q-22 6 -44 2z" fill="#7cc35a" ${SW}/>
    <path d="M-15 -8 q4 -4 7 -1 M0 -16 q4 0 5 4 M13 -9 q-3 -4 -7 -3" fill="none" stroke="#4f8a32" stroke-width="1.500" stroke-linecap="round"/>
    <circle cx="-7" cy="-8" r="4.500" fill="#d8402f" ${sw(1.2)}/><circle cx="12" cy="-6" r="4" fill="#d8402f" ${sw(1.2)}/>
    <ellipse cx="3" cy="-7" rx="5" ry="3.600" fill="#d7efb8" stroke="#4f8a32" stroke-width="1.800"/>`,
  pasta: `${PLATE}
    <path d="M-22 9 q-5 -9 5 -13 q4 -9 17 -8 q13 -1 17 8 q10 4 5 13 q-22 7 -44 0z" fill="#f3d27a" ${SW}/>
    <path d="M-18 7 q-1 -8 8 -7 q8 1 6 8 M-8 -4 q10 -7 18 0 q6 5 0 9 M18 7 q2 -9 -7 -8 q-8 1 -7 8 M-15 -1 q9 -9 22 -6" fill="none" stroke="#c99a35" stroke-width="1.500" stroke-linecap="round"/>
    <path d="M-12 -6 q1 -7 12 -7 q11 0 12 7 q1 4 -3 4 q-2 4 -5 1 q-4 4 -7 0 q-6 3 -9 -5z" fill="#c9412f" ${sw(1.4)}/>
    <circle cx="-5" cy="-12" r="5" fill="#8a4524" ${sw(1.4)}/><circle cx="6" cy="-13" r="5" fill="#8a4524" ${sw(1.4)}/>${leaf(0, -16, -30, 0.7)}`,
  fruit: `${BOWL('#d63b2a')}
    <path d="M-14 -4 q-10 -10 -4 -21 q2 -2 3 0 q0 11 12 17z" fill="#f6cf45" ${SW}/>
    <path d="M-4 -4 q-6 -14 5 -14 q3 -2 6 0 q10 0 5 14z" fill="#d8402f" ${SW}/><path d="M4 -18 q0 -5 3 -7" ${sw(1.6)} fill="none"/>${leaf(5, -20, 8, 0.8)}
    <path d="M0 -13 q-2 3 -1 6" stroke="#ffb0a0" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${each([[15, -5], [19, -9], [13, -11], [18, -4]], ([x, y]) => `<circle cx="${x}" cy="${y}" r="3.600" fill="#7a5a9a" ${sw(1.1)}/>`)}
    <path d="M-22 -3 h44" ${SW}/>`,
  juice: `${GLASS('#f5a63a', -12)}
    <path d="M4 -30 L1 -10" stroke="#26221e" stroke-width="4.200" stroke-linecap="round"/><path d="M4 -30 L1 -10" stroke="#fffdf6" stroke-width="2.400" stroke-linecap="round"/>
    <circle cx="11" cy="-17" r="7" fill="#f5a63a" ${sw(1.4)}/><circle cx="11" cy="-17" r="5" fill="#ffd58a"/><path d="M11 -22 v10 M6 -17 h10 M7.500 -20.500 l7 7 M14.500 -20.500 l-7 7" stroke="#f5a63a" stroke-width="1.100"/>`,
  milk: `${GLASS('#fffdf6', -13)}<ellipse cx="0" cy="-13" rx="9.300" ry="2" fill="#fff" stroke="#d9d1c2" stroke-width="1"/>
    <g transform="translate(18 9)"><ellipse rx="9" ry="4" fill="#dba45a" ${sw(1.3)}/><circle cx="-3" cy="-1" r="1.100" fill="#5a2f17"/><circle cx="2" cy="1" r="1.100" fill="#5a2f17"/><circle cx="4" cy="-1.500" r="1" fill="#5a2f17"/></g>`,
  tea: `<ellipse cx="2" cy="15" rx="22" ry="5" fill="#26221e" opacity=".18"/><ellipse cx="0" cy="13" rx="22" ry="5.500" fill="#fffdf6" ${SW}/>
    <path d="M14 -4 q10 -1 8 7 q-2 5 -11 5" fill="none" stroke="#26221e" stroke-width="5.400"/><path d="M14 -4 q10 -1 8 7 q-2 5 -11 5" fill="none" stroke="#8fc7bf" stroke-width="2.600"/>
    <path d="M-17 -8 h34 q0 13 -9 19 q-8 3 -16 0 q-9 -6 -9 -19z" fill="#8fc7bf" ${SW}/><ellipse cy="-8" rx="17" ry="4" fill="#b9ded8" ${SW}/><ellipse cy="-7.500" rx="13.500" ry="2.600" fill="#c07a2c"/>
    <path d="M-7 -7 q-5 3 -5 10" fill="none" ${sw(1)}/><rect x="-16" y="3" width="8" height="8" rx="1" fill="#fffdf6" ${sw(1.2)}/><path d="M-14 7 h4" stroke="#d63b2a" stroke-width="1.600"/>
    <path d="M-2 -14 q-3 -4 0 -8 M6 -14 q3 -4 0 -8" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".85"/>`,
  cheese: `${PLATE}
    <path d="M-23 -1 L13 -17 q9 3 11 11 L-23 1z" fill="#fbe08a" ${SW}/><path d="M-23 0 L24 -6 V9 L-23 13z" fill="#f2c14e" ${SW}/>
    <g fill="#d79f2c" ${sw(1)}><circle cx="-10" cy="6" r="3"/><circle cx="3" cy="1.500" r="2.200"/><circle cx="14" cy="4" r="3.400"/><ellipse cx="8" cy="-9.500" rx="3" ry="1.600"/></g>`,
  greens: `${PLATE}
    <path d="M-10 8 l-1 -9 l-7 -6 h22 l-6 6 l-1 9z" fill="#b5d98a" ${sw(1.600)}/>
    ${[4.900, 3.200].map((r, k) => each([[-17, -9], [3, -9], [-14, -16], [0, -16], [-7, -19], [-7, -10]], ([x, y]) => `<circle cx="${x}" cy="${y}" r="${r + 2.400}" fill="${k ? '#5fa24a' : '#26221e'}"/>`)).join('')}
    <path d="M-19 -11 q1 -3 4 -3 M-10 -20 q2 -2.500 5 -1.500 M-1 -14 q2 -2.500 5 -1 M-10 -11 q2 -2.500 5 -1" stroke="#a9d687" stroke-width="1.700" fill="none" stroke-linecap="round"/>
    ${each([[12, 3], [18, 1], [24, 4], [15, -1], [21, -1], [10, 8], [16, 7], [22, 8], [28, 8], [19, 4]], ([x, y]) => `<circle cx="${x}" cy="${y}" r="3.300" fill="#8ccf5f" ${sw(1.100)}/>`)}
    ${each([[0, 4.500, 5], [-3, 11, -2]], ([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M4 -1 q4 -5 8 -4 M4 0 q5 -1 8 1 M4 1 q4 2 6 4" stroke="#4f8a32" stroke-width="2.200" fill="none" stroke-linecap="round"/><path d="M-26 1.500 q12 -6 27 -5.500 q6 1 5 4.500 q0 4 -6 4 q-14 1 -26 -3z" fill="#ee8a35" ${sw(1.600)}/><path d="M-4 -3.500 l1 3 M-12 -2 l1 2.500 M-1 4 l0 -2" stroke="#b85f17" stroke-width="1.300" stroke-linecap="round"/></g>`)}`,
  flan: `${PLATE}
    <path d="M-19 11 q3 -20 6 -22 h26 q3 2 6 22 q-19 5 -38 0z" fill="#f3cf7c" ${SW}/>
    <path d="M-14 -11 q0 -4 14 -4 q14 0 14 4 q2 6 2 10 q-3 4 -5 0 q-1 -4 -4 -2 q-1 9 -4 8 q-3 0 -3 -7 q-3 -3 -5 0 q-1 5 -4 4 q-3 -1 -2 -5 q-3 -2 -3 -8z" fill="#8f4a17" ${sw(1.400)}/>
    <ellipse cy="-11.500" rx="10" ry="2" fill="#c07a34"/><path d="M-13 7 q1 -5 2 -7" stroke="#fff2cc" stroke-width="2.200" fill="none" stroke-linecap="round"/>`,
  skewers: `${PLATE}
    ${each([[0, -1, 5], [1, 9, -4]], ([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-33 0 H33" stroke="#26221e" stroke-width="3.200" stroke-linecap="round"/><path d="M-33 0 H33" stroke="#e0bf88" stroke-width="1.400" stroke-linecap="round"/>
      ${each(['#8a4524', '#d8402f', '#8a4524', '#7cc35a', '#8a4524'], (c, i) => `<rect x="${-23 + i * 9.200}" y="-5" width="9" height="10" rx="2.600" fill="${c}" ${sw(1.400)}/><path d="M${-20.500 + i * 9.200} -2.500 h3" stroke="#fff" stroke-width="1.400" stroke-linecap="round" opacity=".5"/>`)}</g>`)}`,
  sushi: `<path d="M-28 13 h60 l-3 5 h-54z" fill="#26221e" opacity=".18"/><path d="M-31 8 h62 v5 h-62z" fill="#c98f4c" ${SW}/><path d="M-24 13 v4 h6 v-4 M18 13 v4 h6 v-4" fill="#a9702f" ${sw(1.400)}/>
    ${each([-19, 19], (x) => `<g transform="translate(${x} 0)"><path d="M-9 8 v-10 q9 -4 18 0 v10z" fill="#2f4a3c" ${SW}/><ellipse cy="-3" rx="9" ry="4.200" fill="#fffdf6" ${sw(1.500)}/><ellipse cy="-3" rx="4" ry="1.900" fill="${x < 0 ? '#ee8a62' : '#7cc35a'}"/></g>`)}
    <path d="M-8 8 q-2 -8 8 -8 q10 0 8 8z" fill="#fffdf6" ${SW}/><path d="M-10 2 q-1 -9 10 -10 q11 1 10 10 q-10 -5 -20 0z" fill="#ee8a62" ${SW}/><path d="M-4 -6 l-1 5 M1 -7 v5 M6 -6 l1 5" stroke="#ffd2bd" stroke-width="1.500"/>`,
  jar: `${shadow(17)}
    <path d="M-15 -10 h30 q3 3 3 7 v12 q0 6 -6 6 h-24 q-6 0 -6 -6 v-12 q0 -4 3 -7z" fill="#c23a4a" ${SW}/><path d="M-13 -7 v16" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".55"/>
    <rect x="-9" y="-3" width="19" height="11" rx="1.500" fill="#fffdf6" ${sw(1.200)}/><circle cx=".5" cy="3" r="2.600" fill="#c23a4a"/>${leaf(0, 0, -20, 0.55)}
    <path d="M-17 -10 q-3 -1 -1 -4 l3 -7 q15 -4 30 0 l3 7 q2 3 -1 4 q-17 4 -34 0z" fill="#fffdf6" ${SW}/><path d="M-8 -22 l-3 13 M0 -23 v14 M8 -22 l3 13 M-17 -15 q17 4 34 0" stroke="#d63b2a" stroke-width="1.700" fill="none"/>`,
  bottle: `${shadow(11)}
    <path d="M-10 14 v-19 q0 -7 6 -10 l1 -9 h6 l1 9 q6 3 6 10 v19 q-10 3 -20 0z" fill="#c9412f" ${SW}/><path d="M-7 -4 v14" stroke="#fff" stroke-width="2.200" stroke-linecap="round" opacity=".6"/>
    <rect x="-10" y="-3" width="20" height="11" fill="#fffdf6" ${sw(1.300)}/><circle cx="0" cy="2.500" r="3.200" fill="#d8402f"/><path d="M-2 -1 q2 -2 4 0" stroke="#4f8a32" stroke-width="1.500" fill="none"/>
    <rect x="-4.500" y="-31" width="9" height="8" rx="1.500" fill="#fffdf6" ${sw(1.500)}/>`,
  pretzel: `${PLATE}
    <ellipse cx="1" cy="12" rx="24" ry="4.5" fill="#26221e" opacity=".16"/>
    ${each([['#26221e', 9], ['#b8692a', 5.700]], ([c, w]) => `<path d="M-9 11.500 Q14 6 21 0 Q25 -6.500 13 -7 Q3 -6.500 0 1 Q-3 -6.500 -13 -7 Q-25 -6.500 -21 0 Q-14 6 9 11.500" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`)}
    <path d="M-19 -4.500 q3 -2.500 7 -2 M11 -6.500 q5 -.5 8 2" stroke="#ecb06c" stroke-width="1.700" fill="none" stroke-linecap="round"/>
    <g fill="#fffdf6"><circle cx="-19" cy="1.500" r="1.200"/><circle cx="-11" cy="6" r="1.200"/><circle cx="19" cy="1.500" r="1.200"/><circle cx="11" cy="6" r="1.200"/><circle cx="0" cy="9" r="1.200"/><circle cx="5" cy="-4" r="1.200"/><circle cx="-5" cy="-4" r="1.200"/></g>`,
  casserole: `${shadow(28)}
    <path d="M-26 0 h-6 q-3 0 -3 3 q0 3 3 3 h7 M26 0 h6 q3 0 3 3 q0 3 -3 3 h-7" fill="#3f9d9a" ${SW}/>
    <path d="M-27 -3 q0 17 9 18 h36 q9 -1 9 -18z" fill="#3f9d9a" ${SW}/><path d="M-21 5 q1 5 4 6" stroke="#bfe3dd" stroke-width="2.200" fill="none" stroke-linecap="round"/>
    <path d="M-26 -3 q0 -10 12 -9 q5 -5 13 -2 q8 -4 14 1 q13 0 13 10 q-26 7 -52 0z" fill="#efb84a" ${SW}/>
    <g fill="#b8692a" opacity=".85"><ellipse cx="-13" cy="-7" rx="5" ry="2"/><ellipse cx="3" cy="-9" rx="6" ry="2"/><ellipse cx="16" cy="-6" rx="4" ry="1.700"/><ellipse cx="-3" cy="-3.500" rx="4" ry="1.400"/></g>
    <path d="M-8 -17 q-3 -4 0 -8 M6 -17 q3 -4 0 -8" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".85"/>`,
  burrito: `${PLATE}
    ${each([[4, -5], [-5, 5]], ([x, y]) => `<g transform="translate(${x} ${y}) rotate(-8)"><path d="M-20 -7 h30 q9 0 9 7 q0 7 -9 7 h-30 q-5 0 -5 -7 q0 -7 5 -7z" fill="#f1dcae" ${SW}/><path d="M-12 -4 h12" stroke="#fffaf0" stroke-width="2" stroke-linecap="round"/><path d="M-6 3 q5 1 9 -1" stroke="#cfa860" stroke-width="1.400" fill="none"/>
      <ellipse cx="12" cy="0" rx="6.500" ry="7" fill="#8a4524" ${sw(1.500)}/><circle cx="10" cy="-2" r="2" fill="#d8402f"/><circle cx="14" cy="1" r="2" fill="#7cc35a"/><circle cx="10.500" cy="3" r="1.600" fill="#f4c430"/></g>`)}`,
  dumplings: `${PLATE}
    ${each([[-14, 5], [14, 5], [0, -1]], ([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-13 6 q-2 -11 6 -14 q3 -4 7 -4 q4 0 7 4 q8 3 6 14 q-13 5 -26 0z" fill="#f8ebcf" ${SW}/><path d="M0 -12 v7 M-5 -9 q0 4 -3 7 M5 -9 q0 4 3 7" fill="none" ${sw(1.200)}/></g>`)}
    ${leaf(-2, 14, 0, 0.7)}`,
  sausages: `${PLATE}
    <path d="M-24 9 q-3 -8 6 -9 q2 -6 9 -4 q8 -5 13 0 q8 -2 9 4 q12 0 10 9 q-23 6 -47 0z" fill="#efe2a8" ${sw(1.500)}/><path d="M-18 5 q5 -4 8 0 t8 0 t8 0 t8 0" fill="none" stroke="#c9b35f" stroke-width="1.300"/>
    ${each([[-3, -7, -10], [3, 1, 6]], ([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-20 -3 q19 6 40 0 q5 0 4 4 q0 5 -5 5 q-19 6 -38 0 q-5 0 -5 -5 q0 -4 4 -4z" fill="#a8492c" ${SW}/><path d="M-12 1 l3 4 M-3 2 l3 4 M7 2 l3 4" stroke="#6b2614" stroke-width="1.700" stroke-linecap="round"/></g>`)}`,
  eggcup: `${shadow(13)}<ellipse cx="25" cy="15" rx="7" ry="2" fill="#26221e" opacity=".18"/>
    <path d="M-9 15 q0 -4 6 -5 v-3 h6 v3 q6 1 6 5z" fill="#3f9d9a" ${SW}/>
    <path d="M-11 -6 q-6 -22 11 -23 q17 1 11 23z" fill="#fdeedb" ${SW}/><path d="M-6 -16 q1 -6 5 -8" stroke="#fff" stroke-width="2.400" fill="none" stroke-linecap="round"/>
    <path d="M-14 -7 h28 q0 14 -14 15 q-14 -1 -14 -15z" fill="#56b0a9" ${SW}/><path d="M-10 -3 q1 5 4 7" stroke="#d3efea" stroke-width="2" fill="none" stroke-linecap="round"/>
    <g transform="translate(21 11)"><path d="M-7 -14 l5 -2 l7 18 l-5 2z" fill="#e2a95e" ${sw(1.300)}/></g>`,
  loaf: `${PLATE}
    <ellipse cx="1" cy="13" rx="29" ry="4.5" fill="#26221e" opacity=".16"/>
    <g transform="rotate(-4 0 5)"><path d="M-32 6 q-1 -11 10 -11.500 h44 q11 .5 10 11.500 q-1 7 -10 7 h-44 q-9 0 -10 -7z" fill="#d18f45" ${SW}/>
    ${each([-20, -8, 4, 16], (x) => `<path d="M${x} 4 q1 -7 6 -8" stroke="#8f5319" stroke-width="4.200" stroke-linecap="round" fill="none"/><path d="M${x} 4 q1 -7 6 -8" stroke="#f6dda6" stroke-width="2.200" stroke-linecap="round" fill="none"/>`)}
    <path d="M-25 9 q22 3 48 0" stroke="#a9682a" stroke-width="1.500" fill="none" stroke-linecap="round" opacity=".6"/></g>`,
} as const;
