// Saves to start a test from. Every one of these is a shape the game really wrote at some point.
export const T5 = ['blitz', 'slip', 'show', 'haul', 'gold'], T9 = [...T5, 'full', 'flumes', 'kerb', 'degu'];
export const ALL40 = { wing: 3, beak: 3, lungs: 3, gut: 3, eyes: 3, straw: 2, warm: 2, sling: 2, surf: 2, boom: 2, skim: 2, swoop: 2, nose: 2, flock: 2, gust: 2, night: 2, kite: 2 };
export const VOTERS = ['first', 'ferry', 'mound', 'swoop', 'picnic', 'trip', 'scream', 'address', 'court', 'gold'];
export const done = (...k) => Object.fromEntries(k.map(k => [k, { s: 'done', n: 1, v: [] }]));
// a bird that is through the lessons and has met Gran, on a quiet street in Ashgrove, at level 1
export const save = o => ({ places: ['hall', 'mall'], chips: [], medals: {}, seen: [1500], pos: [-3300, -3300, .5], crumbs: 0, tut: 5, sky: 1, q: done('first'), sk: {}, hats: ['cap'], ver: 7, dbl: 0, met: 1, pan: 100, hello: 0, hf: 1, th: 1, tgi: 1, lh: 1, dh: 1, rh: 1, fl: { gd: 1, key: 1 }, ts: null, tt: [{}, {}, {}], ts0: 0, homeTip: 1, ...o });
// crumbs that make a level, worked out with the game's own sums
export const at = async (root, lv) => { const { sumTo } = await import(new URL('file://' + root + 'rpg.js').href); return sumTo(lv) + 1; };
export const trialsTo = lv => T9.slice(0, lv > 55 ? 9 : lv > 50 ? 8 : lv > 45 ? 7 : lv > 40 ? 6 : lv > 35 ? 5 : lv > 30 ? 4 : lv > 25 ? 3 : lv > 20 ? 2 : lv > 15 ? 1 : 0);
