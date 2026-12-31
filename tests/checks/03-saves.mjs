// Old saves, one for every version the game has ever written. Nobody loses anything.
// To add a version: play the new game, copy the shape of localStorage 'binnight.explore' into OLD below, and leave the others alone.
import { group } from '../lib/suite.mjs'; import { ALL40, T5, T9, VOTERS, done } from '../lib/saves.mjs';
const all = (o, n) => Object.fromEntries(Object.keys(o).map(k => [k, n ?? o[k]])), rich = { chips: [...Array(40).keys()], medals: { night: { m: 3, best: 17000 }, mall: { m: 2, best: 9 } }, seen: [1500, 1501], tut: 5, sky: 0, hats: ['cap', 'snorkel', 'crown'], hat: 'crown', met: 1, fl: { gd: 1 }, gr: ['hard', 'belt'], bk: 'belt', nst: 4, fe: ['hall', 'mall', 'goma'], tf: { 'South Brisbane': 'me', 'West End': 'me' }, tg: { 'West End': 2 }, om: ['expo'], mv: { magpie: 3 }, lk: {}, rk: {}, pk: 7, pt: 1, places: ['hall', 'mall', 'goma', 'museum'], pos: [-103, 424, .5], q: done(...VOTERS, 'mayor'), dbl: 0 };
// raw: exactly what sits in storage. lv: the level that bird was at in the version that wrote it. For versions 5 and 6 that came from running those versions' own rpg.js
const OLD = [
  ['the very first version, with no version number', { places: ['hall', 'mall'], chips: [1, 2, 3], medals: {}, seen: [5, 6], pos: [-103, 424, .5], crumbs: 9000, tut: 5, sky: 0 }, { lv: 6 }],
  ['version 3', { places: ['hall'], chips: [1], medals: {}, seen: [5], pos: null, crumbs: 60000, tut: 5, ver: 3, q: {}, sk: { wing: 2 } }, { lv: 13 }],
  ['version 4, just past level 8', { ...rich, ver: 4, crumbs: 26000, tr: [], sk: { wing: 3, beak: 2 }, pan: 3000 }, { lv: 8 }],
  ['version 5, level 12', { ...rich, ver: 5, crumbs: 63000, tr: [], sk: { wing: 3, beak: 2, straw: 2, sling: 1 }, pan: 3000 }, { lv: 12 }],
  ['version 5, level 40 with a lot over', { ...rich, ver: 5, crumbs: 1900000, tr: T5, sk: ALL40, pan: 70000 }, { lv: 40, tin: true }],
  ['version 5, with the old Wall runner talent', { ...rich, ver: 5, crumbs: 400000, tr: T5.slice(0, 2), sk: { wing: 3, wall: 2 }, pan: 3000 }, { lv: 25 }],
  ['version 6, level 41', { ...rich, ver: 6, crumbs: 1300000, tr: [...T5, 'full'], sk: { ...ALL40, hitch: 1 }, pan: 5000, tin: 0 }, { lv: 41 }],
  ['version 6, level 60', { ...rich, ver: 6, crumbs: 3900000, tr: T9, sk: { ...ALL40, hitch: 2, bomb: 2, bowl: 2, possum: 2, shark: 2, toll: 2, gnome: 2, feet: 3, hand: 3 }, pan: 5000, tin: 1000 }, { lv: 60 }],
  ['version 7, level 40 with a tree', { ...rich, ver: 7, crumbs: 1205000, tr: T5, sk: { ...ALL40 }, pan: 5000, tin: 5000, ts: 0, tt: [{ wing: 5, sling: 3 }, { beak: 2 }, {}], ts0: 0 }, { lv: 40, tree: [{}, {}, {}] }],   // what the points do changed, so version 8 gives them all back once
  ['version 8, level 40 with a tree', { ...rich, ver: 8, crumbs: 1205000, tr: T5, sk: { ...ALL40 }, pan: 5000, tin: 5000, ts: 0, tt: [{ wing: 5, sling: 3 }, { beak: 2 }, {}], ts0: 0 }, { lv: 40, tree: [{ wing: 5, sling: 3 }, { beak: 2 }, {}] }],
];
for (const [name, raw, want] of OLD) group(`An old save from ${name}`, { save: { raw }, explore: false }, check => {
  check('opens at the same level, with every move, crumb, chip, hat, suburb and vote still there', { look: 'game.js, just after "const S = Object.assign": the steps from one save version to the next' }, async (g, t) => {
    const { S, B } = g, at = {}; const lv = B.lv(); at.lv = lv.lv; t.is(lv.lv, want.lv, 'the level');
    const same = async when => {
      t.none(raw.places.filter(p => !B.found.has(p)), `Places you had found are lost, ${when}`); t.is([...B.golds].length, raw.chips.length, `golden chips, ${when}`); t.ok(S.pan >= (raw.pan || 0), `the pantry went from ${raw.pan} to ${S.pan}, ${when}`);
      for (const k of ['hats', 'hat', 'gr', 'bk', 'nst', 'fe', 'tf', 'tg', 'om', 'mv', 'medals', 'pk', 'tr']) if (raw[k] !== undefined) t.is(S[k], raw[k], `${{ hats: 'hats', hat: 'the hat you wear', gr: 'gear', bk: 'what is on your back', nst: 'the nest', fe: 'feasts thrown', tf: 'suburbs', tg: 'guards', om: 'old Brisbane places', mv: 'fight moves', medals: 'medals', pk: 'locks picked', tr: 'trials passed' }[k]}, ${when}`);
      for (const k in raw.q || {}) t.is(S.q[k]?.s, raw.q[k].s, `the job "${k}", ${when}`); for (const k in raw.sk || {}) if (k !== 'wall') t.ok(B.sk(k) >= raw.sk[k], `the move "${k}" was at step ${raw.sk[k]} and is now at ${B.sk(k)}, ${when}`); };
    await same('as it opens'); t.is(S.ver, 8, 'the save version once it is brought up to date'); t.ok(!('wall' in S.sk), 'the old Wall runner talent is still in the save');
    // every point the level gives is there to spend, or already spent
    const spent = raw.ts != null && raw.ver > 7 ? Object.values(raw.tt[raw.ts]).reduce((a, b) => a + b, 0) : 0; t.ok(B.TR.points() >= Math.min(60, at.lv - 1), `level ${at.lv} should come with at least ${at.lv - 1} points, and there are ${B.TR.points()}`); t.is(B.free1(), B.TR.points() - spent, 'points left to spend'); if (want.tin) t.ok(S.tin > 0, 'the crumbs earned past level 40 were not kept in Gran\'s tin'); if (want.tree) { t.is(S.ts, raw.ts, 'the style'); t.is(S.tt, want.tree, 'the points in each tree'); }
    // play it, save it, and read it back
    g.tap('play'); await g.settle(); await g.run(3); await same('after three seconds of play'); t.is(B.lv().lv, want.lv, 'the level after three seconds'); B.save(); const z = g.saved(); t.is(z.ver, S.ver, 'the version written back'); t.is([...z.places].sort(), [...B.found].sort(), 'places written back'); t.is(z.crumbs, S.crumbs, 'crumbs written back'); t.is(z.tf, S.tf, 'suburbs written back');
  });
});
group('Leaving and coming back', { save: { crumbs: 46000, pan: 3000 }, at: [-3300, -3300] }, check => {
  check('the game saves every few seconds, and when you leave the page', { look: 'game.js, saveT in tick(), and visibilitychange' }, async (g, t) => { g.B.pay(777, true); await g.run(7, g.quiet); t.is(g.saved().crumbs, g.S.crumbs, 'crumbs in the save seven seconds later'); g.B.pay(111, true); document.hidden = true; g.page.fire('doc', 'visibilitychange'); t.is(g.saved().crumbs, g.S.crumbs, 'crumbs in the save after leaving the page'); t.is(g.G.mode, 'pause', 'the game waits while you are away'); document.hidden = false; g.page.fire('doc', 'visibilitychange'); g.tap('resume'); t.is(g.G.mode, 'play', 'and carries on'); });
  check('starting over asks first, and then really wipes the save', { look: 'game.js, press(), wipe' }, async (g, t) => { g.tap('pause'); g.tap('wipe?'); t.ok(g.G.wipe && g.saved(), 'it wiped without asking'); g.tap('keep'); t.ok(g.saved()?.crumbs > 0, 'Keep my game lost the game'); g.tap('wipe?'); g.tap('wipe'); t.is(g.saved(), null, 'the save after wiping'); t.is(g.page.reloads, 1, 'times the page reloaded'); g.B.save(); t.is(g.saved(), null, 'and nothing wrote it back'); });
});
