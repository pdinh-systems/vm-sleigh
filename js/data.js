// Shared by the TV and the phones: crews, colours, characters, name words, and how the controls are split.

// ---------- crews ----------
// Listed in the order they are handed out, so a small party gets the colours that are easiest to tell apart.
// icon: drawn in a 40x40 box. White shape, dark details use currentColor.
export const CREWS = [
  { name: 'Red', color: '#ff5f74', dark: '#b3233d', light: '#ffd9de', icon: '<path d="M13.5 35V15a7.5 7.5 0 0 1 15 0v3.5" stroke="#fff" stroke-width="7.5" fill="none" stroke-linecap="round"/><path d="M13.5 35V15a7.5 7.5 0 0 1 15 0v3.5" stroke="currentColor" stroke-width="7.5" fill="none" stroke-dasharray="3.6 5.2" stroke-dashoffset="-3"/>' },
  { name: 'Blue', color: '#43a8ff', dark: '#1a5fb4', light: '#d3eaff', icon: '<path d="M20 5v30M7 12.5l26 15M33 12.5l-26 15M15 8l5 5 5-5M15 32l5-5 5 5M7 19l6-2-1-7M33 19l-6-2 1-7M7 21l6 2-1 7M33 21l-6 2 1 7" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' },
  { name: 'Yellow', color: '#ffc02e', dark: '#a86200', light: '#fff0c0', icon: '<path d="M20 4l4.9 10.2 11.1 1.5-8.1 7.8 2 11.1L20 29.2l-9.9 5.4 2-11.1L4 15.7l11.1-1.5z" fill="#fff" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><circle cx="16" cy="20" r="1.7" fill="currentColor"/><circle cx="24" cy="20" r="1.7" fill="currentColor"/>' },
  { name: 'Green', color: '#3cc47e', dark: '#1a7a49', light: '#d2f6e0', icon: '<path d="M20 4l8.5 10h-4.5l7 8.5h-4.5L34 31H6l7.5-8.5H9L16 14h-4.5z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M17 31h6v5h-6z" fill="#fff"/><circle cx="17" cy="25" r="1.7" fill="currentColor"/><circle cx="23" cy="25" r="1.7" fill="currentColor"/>' },
  { name: 'Purple', color: '#a47bff', dark: '#5f35b8', light: '#e7dcff', icon: '<path d="M6 32c0-15 4-26 14-26s14 11 14 26c0 3-28 3-28 0z" fill="#fff"/><circle cx="16" cy="21" r="1.9" fill="currentColor"/><circle cx="24" cy="21" r="1.9" fill="currentColor"/><path d="M17.5 25.5c1.5 2 3.5 2 5 0" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round"/>' },
  { name: 'Orange', color: '#ff8f3f', dark: '#a34b0c', light: '#ffe2cc', icon: '<circle cx="20" cy="11" r="7.5" fill="#fff"/><path d="M7 21h26M20 19v8M20 26l-6 8M20 26l6 8" stroke="#fff" stroke-width="7.5" stroke-linecap="round"/><circle cx="17.3" cy="10.5" r="1.5" fill="currentColor"/><circle cx="22.7" cy="10.5" r="1.5" fill="currentColor"/><circle cx="20" cy="20" r="1.4" fill="currentColor"/><circle cx="20" cy="25" r="1.4" fill="currentColor"/>' },
  { name: 'Pink', color: '#ff7cc8', dark: '#b02f7d', light: '#ffdff1', icon: '<path d="M18 18C10 8 4 9 4 12v12c0 4 6 4 14-3zM22 18c8-10 14-9 14-6v12c0 4-6 4-14-3zM17 22l-6 12 6-2 3 3 3-3 6 2-6-12z" fill="#fff" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><circle cx="20" cy="19" r="4" fill="currentColor"/>' },
  { name: 'Teal', color: '#25c3c6', dark: '#0b7477', light: '#cdf5f5', icon: '<path d="M12 26V13a8 8 0 0 1 16 0v3c3-4 8-1 6 3l-6 9H12z" fill="#fff" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><rect x="11" y="29" width="18" height="6.5" rx="3" fill="#fff"/><path d="M12 27.8h16" stroke="currentColor" stroke-width="1.6"/>' },
];
export const icon = (i, extra = '') => `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" ${extra}>${CREWS[i].icon}</svg>`;

// ---------- characters ----------
export const ANIMALS = ['panda', 'bunny', 'tiger', 'dragon', 'reindeer', 'bear', 'frog', 'cat', 'shark', 'penguin', 'cow', 'dino'];
// each onesie has its own colour until the crews are made, then everyone changes into their crew's colour
const COAT = { panda: '#f1e9fb', bunny: '#ffaccb', tiger: '#ffa04a', dragon: '#ff6f6f', reindeer: '#c08a5e', bear: '#c7a3ff', frog: '#74d484', cat: '#ffd465', shark: '#62b4f4', penguin: '#5b7fd6', cow: '#ffe6cd', dino: '#45cfb4' };
export const coat = a => CREWS.length + Math.max(0, ANIMALS.indexOf(a)); // index into TEAMS
const SCARF = ['#fff6ea', '#fff6ea', '#e8435c', '#fff6ea', '#ffd45e', '#fff6ea', '#fff6ea', '#ffd45e'];
export const TEAMS = [...CREWS.map((c, i) => ({ ...c, scarf: SCARF[i] })), ...ANIMALS.map(a => ({ name: a, color: COAT[a], dark: '#6a4a8c', light: '#ffffff', scarf: ['panda', 'cow', 'bunny', 'cat'].includes(a) ? '#e8435c' : '#fff6ea' }))]; // folk.js reads its colours from here
export const SKINS = ['#ffe3cf', '#f8d2ae', '#e8b88a', '#c88d62', '#98664a'];

// Everybody types their own first name. The words are only for robots (Boba Panda), or if a name can't be used.
export const NAME_MAX = 12;
/** letters in any language, numbers, and the few marks real names use. No emoji */
export const cleanName = s => [...String(s ?? '').normalize('NFC').replace(/[^\p{L}\p{M}\p{N} .'’-]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, NAME_MAX).join('').trim();
export const WORDS = ['Boba', 'Cocoa', 'Mochi', 'Sprinkle', 'Waffle', 'Jingle', 'Taro', 'Maple', 'Toffee', 'Cinnamon', 'Pudding', 'Cookie', 'Frosty', 'Twinkle', 'Noodle', 'Button', 'Biscuit', 'Muffin', 'Sesame', 'Honey', 'Peanut', 'Matcha', 'Snowy', 'Lychee', 'Mango', 'Dumpling', 'Pebble', 'Marble', 'Tofu', 'Pepper'];
export const cap = s => s[0].toUpperCase() + s.slice(1);
export const fullName = p => p.name || WORDS[p.word] + ' ' + cap(p.animal);

// ---------- controls ----------
export const BIT = { l: 1, r: 2, u: 4, d: 8, t: 16 };
export const JOB = { l: 'LEFT', r: 'RIGHT', u: 'UP', d: 'DOWN', t: 'TURBO' };
/** Who gets which controls in a crew of n. Every crew can always fly in all four directions. */
export function splitJobs(n) {
  if (n <= 0) return [];
  if (n === 1) return ['lrud'];
  if (n === 2) return ['lr', 'ud'];
  if (n === 3) return ['l', 'r', 'ud'];
  return ['l', 'r', 'u', 'd', ...Array(n - 4).fill('t')];
}
export const mask = jobs => [...(jobs || '')].reduce((m, j) => m | BIT[j], 0);
/** How many crews for n players: aim for 4 or 5 each, so everyone has one job of their own. */
export const crewCount = n => n <= 5 ? 1 : Math.max(2, Math.min(CREWS.length, Math.round(n / 4.3)));

// ---------- small helpers ----------
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const dampAngle = (a, b, k, dt) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * (1 - Math.exp(-k * dt)); };
export const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
