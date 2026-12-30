import { group } from '../lib/suite.mjs';
// a low-level bird: the hot air move, learnt later, lifts a bird off any roof
const LOW = { crumbs: 9, sk: {} };
const settle = async (g, x, z) => { await g.goTo(x, z); await g.run(2, g.quiet); await g.goTo(x, z); await g.run(1, g.quiet); };
const drop = async (g, q, h = 1.6) => { const { P } = g; let up = 0; Object.assign(P, { x: q.x, z: q.z, y: q.top + h, air: true, vx: 0, vz: 0, vy: -4, sp: 0 }); let low = 1e9; await g.run(3, () => { g.quiet(); P.x = q.x; P.z = q.z; if (P.vy > 4) up++; low = Math.min(low, P.y); }); return { up, low }; };
const list = (g, k) => { const d = g.B.parks.data, l = d.p[d.k.indexOf(k)], o = []; for (let i = 0; i < l.length; i += 5) o.push([l[i] / 10, l[i + 1] / 10, l[i + 3] / 10, l[i + 4] / 10]); return o; };

group('Parks', { at: [-2510, 2688], save: LOW }, check => {
  check('a shade sail bounces you, and a goal and a picnic shelter hold you up', { look: 'parks.js, build()' }, async (g, t) => {
    for (const [k, n] of [['play', 3], ['shelter', 3], ['league', 2]]) { let ok = 0, seen = 0; for (const [x, z, L] of list(g, k)) { if (seen >= n) break; await settle(g, x, z); const q = g.city.yards.more.find(q => Math.hypot(q.x - x, q.z - z) < L / 2 + 4 && (k !== 'play' || q.boing)); if (!q) continue; seen++; const r = await drop(g, q); if (k === 'play' ? r.up : r.low > q.top - .6) ok++; } t.is(ok, seen, `${k}: landed on`); t.ok(seen === n, `${k}: only ${seen} could be tried`); } });
  check('no tree grows in the middle of a field', { look: 'parks.js, inside()' }, async (g, t) => { const f = list(g, 'soccer')[20]; await settle(g, f[0], f[1]); t.ok(g.B.parks.inside(f[0], f[1]), 'the middle of a field is not called a field'); });
});

group('The river bank', { at: [-2070, 3790], save: LOW }, check => {
  check('a moored boat holds you up, and none is parked on land or under a bridge', { look: 'banks.js, moor()' }, async (g, t) => { await g.run(2, g.quiet); const S = [...g.B.banks.cells.values()].flatMap(c => c.stuff || []).filter(s => /cru|half|tin/.test(s[0])); t.ok(S.length > 8, `only ${S.length} boats at Yeronga`); for (const s of S) t.ok(g.city.isWater(s[1], s[3]) && !(g.city.deckY(s[1], s[3]) > -1e8), `a boat at ${s[1] | 0}, ${s[3] | 0} is not on open water`); let ok = 0; for (const s of S.slice(0, 4)) { const r = await drop(g, { x: s[1], z: s[3], top: 1.5 }, 3); if (r.low > .3) ok++; } t.is(ok, 4, 'boats landed on'); });
  check('the river goes by its real names, and the creeks by theirs', { look: 'game.js, waterAt() and places.js, REACHES' }, async (g, t) => { const W = g.B.waterAt; for (const [x, z, n] of [[2853, -49, 'Humbug Reach'], [860, -7, 'Town Reach'], [-235, -49, 'South Brisbane Reach'], [2713, 455, 'Norman Creek'], [842, -3376, 'Breakfast Creek']]) { t.is(W(x, z), n, `the water at ${x}, ${z}`); } });
  check('mangroves keep out from under bridges', { look: 'banks.js, grow()' }, async (g, t) => { let n = 0, bad = 0; for (const c of g.B.banks.cells.values()) for (const m of c.man || []) { n++; if (g.city.deckY(m[0], m[2]) > -1e8) bad++; } t.ok(n > 200, `only ${n} grew`); t.is(bad, 0, 'mangroves under a deck'); });
});

group('The sky', { at: [2700, 700], save: LOW }, check => {
  check('the moon and stars are where they are over Brisbane', { look: 'sky.js, heavens()' }, async (g, t) => {
    const at = v => [Math.asin(v.y) * 57.296, (Math.atan2(v.x, -v.z) * 57.296 + 360) % 360], H = d => g.B.heavens(Date.parse(d));
    t.near(H('2026-12-24').age, 185, 6, 'full moon on Christmas Eve 2026, in degrees round from the sun'); t.ok(H('2026-06-15').age < 12 || H('2026-06-15').age > 348, 'new moon on 15 June 2026');
    const [h, a] = at(H('2026-06-15').stars[12][0]); t.near(h, 50, 5, 'height of the Southern Cross on a June evening'); t.near(a, 199, 25, 'and it is in the south'); t.ok(at(H('2026-12-30').stars[1][0])[0] > 40, 'Orion is up on a December evening'); });
  check('jets come down to the real runways and go round again', { look: 'sky.js, tick()' }, async (g, t) => { const J = g.B.up2.jets; t.is(J.length, 3, 'jets'); const y = J.map(j => j.g.position.y); await g.run(3, g.quiet); J.forEach((j, i) => t.ok(j.g.position.y < y[i] || j.s > 14000, 'a jet is not coming down')); J[0].s = 1; await g.run(8, g.quiet); t.ok(J[0].s > 10000, 'a jet that landed never came back'); });
});
