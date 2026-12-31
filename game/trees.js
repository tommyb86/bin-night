// Three birds to be. Every move still comes with its level; the points go into a tree and change how you play.
// There are points for one tree and a good look at a second. Each bird remembers how you spent them, and you swap at your nest.
import * as THREE from 'three';
import { garboGeo, garboBox, garboLoad, garboArm, gripped, HINGE } from './cars.js?v=73';
import { MAXLV } from './rpg.js?v=73';

// the levels each move turns up at, and gets better at. One thing every level, all the way up
export const COMES = { wing: [2, 10, 21], beak: [3, 12, 24], lungs: [4, 13, 27], gut: [5, 15, 30], eyes: [7, 17, 33], feet: [42, 45, 50], hand: [52, 55, 59], straw: [6, 9], warm: [8, 19], sling: [11, 22], surf: [14, 25], boom: [16, 28], skim: [18, 31], swoop: [20, 34], nose: [23, 36], flock: [26, 37], gust: [29, 38], night: [32, 39], kite: [35, 40], hitch: [41, 44], bomb: [43, 47], bowl: [46, 49], possum: [48, 54], shark: [51, 57], toll: [53, 58], gnome: [56, 60] };

// a node: [move, row, side, what every point does, what the fifth one adds]. GATE: points in the tree before a row opens
export const FULL = 5, GATE = [0, 5, 12, 20, 30, 35];
export const TREES = [
  { k: 'storm', name: 'Storm Season', d: 'Sky and speed', how: 'Stay up there. Glide, swoop and dive, and let the wind do the carrying.', css: '#5cb4f5', nodes: [
    ['wing', 0, 0, 'Fly 4% faster', 'Your combo lasts three times as long in the air'],
    ['sling', 1, -1, 'Shoot forward 8% harder', 'It claps like thunder, and tips the bins below you'],
    ['warm', 1, 1, 'Go up 8% higher and quicker', 'The wind sucks up every bin around the column'],
    ['swoop', 2, -1, 'A swooped lunch pays 20% more', 'Keep holding to swoop six in a row'],
    ['skim', 2, 1, 'Go 6% faster, and prawns jump sooner', 'Every prawn brings a sushi roll with it'],
    ['kite', 3, -1, 'Glide 6% faster', 'Your shadow scares lunches loose, and the wind brings them up'],
    ['gust', 3, 1, 'The blower throws you higher and pays 40 crumbs', 'It blows his own bins over, and council goes home'],
    ['bomb', 4, 0, 'A wave 8% wider, and you shoot up higher', 'No water? Dive from 30 metres up and hit the ground like thunder'],
  ], big: { name: 'Supercell', use: 'Storm', d: 'A storm follows you for 30 seconds. Lightning tips the bins below and the wind brings you the lot' } },
  { k: 'bin', name: 'Bin Night', d: 'Street mayhem', how: 'Stay on the road. Ride, roll or drive through every bin in it.', css: '#ffc21a', nodes: [
    ['beak', 0, 0, 'More falls out of every bin', 'Tip one and the bins beside it go too'],
    ['surf', 1, -1, 'Ride 10% longer and 4% faster', 'Bins five metres either side go over'],
    ['boom', 1, 1, 'Reach 6% further', 'Ready twice as fast, and the scraps fly to you'],
    ['feet', 2, -1, 'Run 8% faster', 'Your combo lasts three times as long while you run'],
    ['bowl', 2, 1, 'Roll 8% faster', 'Every third bin it hits is a street party'],
    ['night', 3, -1, 'More falls out of bins after dark', 'Bins tip as you run past in daylight too'],
    ['toll', 3, 1, 'Drivers pay 12% more', 'No waiting. The whole queue pays at once'],
    ['hitch', 4, 0, 'Four more seconds of petrol', 'Bins you hit land in your beak as you drive'],
  ], big: { name: 'Garbo', use: 'Garbo', d: 'Steal the council garbage truck for 40 seconds. It clears both sides of the street, cars pull over, and at knock-off it tips the lot for you' } },
  { k: 'local', name: 'Local Legend', d: 'Crowds, flock and river', how: 'Stay with the people. Honk, pinch and pose, and let your mates do the lifting.', css: '#74d36c', nodes: [
    ['lungs', 0, 0, 'Honk reaches 6% further', 'What people drop flies straight to you'],
    ['straw', 1, -1, 'Reach 8% further', 'It pulls lunch right out of people\'s hands'],
    ['gut', 1, 1, 'Combos last 8% longer', 'Combos go up to ×18'],
    ['nose', 2, -1, 'People near you bring out more lunch', 'Streets you\'ve cleaned out fill up again in half the time'],
    ['possum', 2, 1, 'One more person comes out', 'Someone brings the barbie: a dozen snags'],
    ['shark', 3, -1, 'Swim 6% faster and scare people 3 metres further', 'Leap out and the whole bank drops its lunch again'],
    ['gnome', 3, 1, 'People stop for a photo 10% sooner', 'Council wants one too. They pay, then they leave'],
    ['flock', 4, 0, 'Your mates tip one more bin', 'And they bring you everything that falls out'],
  ], big: { name: 'Bin chicken nation', use: 'Nation', d: 'Every ibis in the suburb turns up for 30 seconds, cleans it out and brings you the lot' } },
];
export const BIG = 'big', NODE = {}; TREES.forEach((t, i) => t.nodes.forEach(n => { NODE[n[0]] = { i, row: n[1], n }; }));
export const bigKey = i => BIG + i, TREEMAX = FULL * 8 + 1;
const C = h => new THREE.Color(h), hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];

export function makeTrees(c) {
  const { G, S, P, near, folk, city, sfx, puff, popAt, tip, eat, say, COL } = c, T = { suck: 0, far: 0 }, d2 = (a, b) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2;
  // ---------- the points ----------
  const build = () => S.ts === null ? null : S.tt[S.ts], sum = b => { let n = 0; for (const k in b) n += b[k]; return n; }, treeOf = k => k.startsWith(BIG) ? +k.slice(3) : NODE[k].i;
  T.points = () => Math.min(MAXLV, c.lv() - 1 + (S.pt || 0)); T.in = (i, b = build()) => { let n = 0; for (const k in b) if (treeOf(k) === i) n += b[k]; return n; };
  T.free = () => Math.max(0, T.points() - (build() ? sum(build()) : 0)); T.has = k => build()?.[k] || 0;
  T.shut = k => { const i = treeOf(k), g = k.startsWith(BIG) ? GATE[5] : GATE[NODE[k].row]; return Math.max(0, g - T.in(i)); };
  T.can = k => T.free() > 0 && T.has(k) < (k.startsWith(BIG) ? 1 : FULL) && !T.shut(k);
  T.learn = k => { if (!T.can(k)) return false; build()[k] = T.has(k) + 1; c.dirty(); return true; };
  // the whole lot in one tap: this tree from the top, then the next one along
  T.fill = i => { let n = 0; for (const j of [i, (i + 1) % 3, (i + 2) % 3]) for (let go = true; go && T.free() > 0;) { go = false; for (const k of [bigKey(j), ...TREES[j].nodes.map(q => q[0])]) if (T.learn(k)) { n++; go = true; break; } } return n; };
  T.choose = i => { S.ts = i; stop(); c.dirty(); }; T.clear = () => { S.tt[S.ts] = {}; stop(); c.dirty(); };
  // Arcade runs and fights are the same for every bird, so the medals and the bosses mean the same
  const off = () => S.ts === null || G.run || c.F(); T.n = k => off() ? 0 : S.tt[S.ts][k] || 0; T.five = k => T.n(k) >= FULL;
  // a point in a move you haven't reached yet brings it early
  T.early = (k, max) => { const n = T.n(k); return !n ? 0 : max > 2 ? n > 3 ? 3 : n > 1 ? 2 : 1 : n > 2 ? 2 : 1; };
  T.pull = (t, r = 32) => { if (T.suck <= 0) puff(P.x, P.y + .6, P.z, 8, COL.WHT, 4, 2); T.far = T.suck > 0 ? Math.max(T.far, r * r) : r * r; T.suck = Math.max(T.suck, t); };
  // the shadow of a glider, and a straw that reaches further than it should
  T.snatch = (r, up, n = 1) => { let k = 0; for (const p of folk) { if (k >= n) break; if (p.role === 'none' || !p.food || (p.x - P.x) ** 2 + (p.z - P.z) ** 2 > r * r || P.y - (p.py || 0) > up || P.y - (p.py || 0) < -4) continue; c.leap(p); if (c.lose(p, P)) { k++; c.ev('scare'); } } return k; };

  // ---------- the big ones ----------
  const REST = [150, 150, 150], LAST = [30, 40, 30]; let on = -1, t = 0, nxt = 0, bins = 0; const ready = [0, 0, 0];
  T.big = () => { if (off() || c.DN()) return -1; const b = S.tt[S.ts]; return b[bigKey(0)] ? 0 : b[bigKey(1)] ? 1 : b[bigKey(2)] ? 2 : -1; }; T.on = i => on === i;
  T.info = () => { const i = T.big(); if (i < 0) return null; const l = Math.max(0, ready[i] - G.t); return { s: TREES[i].big.use, css: TREES[i].css, f: on === i ? 0 : Math.min(1, l / REST[i]), t: Math.ceil(l), live: on === i ? Math.max(0, t / LAST[i]) : 0, n: on === 1 ? load.n : null }; };
  T.use = () => { const i = T.big(); if (i < 0 || on >= 0 || P.stun > 0) return; if (ready[i] > G.t) return sfx.step(); if ([cell, garbo, nation][i]() === false) return; on = i; t = LAST[i]; nxt = i ? .3 : 1.4; bins = 0; ready[i] = G.t + LAST[i] + REST[i]; c.shake(.4); sfx.power(); };
  function stop() { if (on < 0) return; if (on === 1) leave(); on = -1; t = 0; } T.off = () => { stop(); cash(); T.suck = 0; truck.on = false; truck.st = 0; body.visible = false; for (const a of arms) let0(a); birds.length = 0; for (let i = 0; i < 3; i++) ready[i] = Math.min(ready[i], G.t + 30); };
  const nextBin = (r, ahead) => { let b = null, s = 1e9; const sn = Math.sin(P.yaw), cs = Math.cos(P.yaw); for (const q of near.bins) { if (q.fall || q.kick) continue; const dx = q.x - P.x, dz = q.z - P.z, d = hyp(dx, dz); if (d > r) continue; const v = d - ahead * (dx * sn + dz * cs) / (d || 1); if (v < s) { s = v; b = q; } } return b; };

  // Supercell: your own weather. It never touches anybody, but the bins cop it
  function cell() { sfx.thunder(true); c.flash(); popAt(P.x, P.y + 2.6, P.z, 'Supercell!', { z: 36, c: TREES[0].css, l: 1.8 }); return true; }
  const EEP = ['My washing!', 'It was sunny a second ago!', 'Is that bird doing this?', 'Get inside!', 'Typical. Bin day.'];
  function cellTick(dt) { if ((nxt -= dt) > 0) return; const b = nextBin(46, 14); if (!b) { nxt = .3; if (T.snatch(26, 90, 2)) T.pull(2.5); return; } nxt = .62; bins++; c.strike(b.x, b.y, b.z, 190, .8); tip(b, false, true); puff(b.x, b.y + .6, b.z, 12, COL.GOLD, 4, 5); sfx.zap(); if (bins % 3 === 1) sfx.thunder(true); T.pull(3.2); let s = 0; for (const p of folk) if (p.role !== 'none' && d2(p, b) < 150) { c.leap(p); c.lose(p, P); if (!s++) say(p, EEP); } }

  // Garbo: the council truck. Two arms a side clear the whole street, cars pull over, and nothing pays until knock-off, when the box goes up and the lot comes out at once
  const truck = { l: {}, on: false, garbo: 1, x: 0, y: 0, z: 0, a: 0, u: 0, n: 4.1, half: 1.3, max: 20, st: 0, k: { rf: [3.02, 2.5] } }, part = (g, to) => { const m = new THREE.Mesh(g, c.propMat); m.castShadow = true; to.add(m); return m; }, body = part(garboGeo(), c.scene), box = part(garboBox(), body), heap = part(garboLoad(), box); body.visible = false; body.rotation.order = 'YXZ'; box.position.set(0, HINGE[0], HINGE[1]); heap.castShadow = false;
  const RIM = 3.3 - HINGE[0], MID = -1.35 - HINGE[1], REACH = 16, grip = {}, armG = garboArm(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  const arms = [[1, 1.5], [-1, 1.5], [1, -.9], [-1, -.9]].map(([s, z]) => { const m = part(c.bins.binR, c.scene), r = part(armG, c.scene); m.visible = r.visible = false; m.rotation.order = r.rotation.order = 'YXZ'; return { s, z, m, r, b: null, t: 0 }; }), let0 = a => { if (a.b) { a.b.kick = 0; a.b.fall = 1; a.b.up = 1; a.b = null; c.redraw(); } a.m.visible = a.r.visible = false; };
  const load = { n: 0, v: 0, p: 0 }, n0 = n => Math.round(n).toLocaleString('en-AU');
  const ON = ['Mind your fingers!', 'Bin day!', 'Shift\'s started.', 'I\'ve always wanted a go of this.'], TA = ['Cheers, garbo!', 'That\'s not Darren.', 'It\'s not even bin day!', 'You missed one!', 'Is that bird licensed?', 'Mum! The garbage truck!'], AFTER = ['After you, garbo!', 'Let him through!', 'Get over, get over!', 'Is a bird driving that?', 'He\'s in a hurry.'];
  function garbo() { const at = c.park(); if (!at) { popAt(P.x, P.y + 2.4, P.z, 'The truck needs a road', { z: 22 }); return false; } cash(); Object.assign(truck, { x: at[0], z: at[1], a: at[2], y: city.support(at[0], at[1], c.gnd(at[0], at[1]) + 1), u: 0, rev: 0, pk: 1, on: true, st: 0, bins: 0, t: 0, slow: 0, look: 0 }); heap.visible = false; box.rotation.x = 0; c.board(truck, LAST[1]); body.visible = true; puff(truck.x, truck.y + 1, truck.z, 20, COL.DUST, 4, 3); sfx.beep(true); popAt(truck.x, truck.y + 5, truck.z, 'Garbo!', { z: 36, c: TREES[1].css, l: 1.8 }); say({ x: truck.x, z: truck.z, py: truck.y + 1.4 }, ON); c.hint(`${c.touch() ? 'Push the stick to drive' : 'Drive with WASD'}. It clears both sides, and you get the lot at knock-off.`, 5); return true; }
  // The load, paid once and only once. Whatever ends the shift ends up here: the clock, hopping off, getting knocked off, a fight, flying home
  function cash(show) { const { n, v, p } = load; if (!v) return; load.n = load.v = load.p = 0; if (show) { const got = c.worth(v); c.toast(`${n} bin${n === 1 ? '' : 's'}, one load`, `${n0(got)} crumbs`, 4); const [x, y, z] = c.driving(truck) ? [truck.x, truck.y + 7.4, truck.z] : [P.x, P.y + 3.6, P.z]; popAt(x, y, z, `+${n0(got)}`, { z: 54, c: '#ffd96a', l: 2.8 }); for (let i = 0; i < 4; i++) puff(P.x, P.y + 2 + i, P.z, 12, COL.GOLD, 7, 7); c.shake(.55); sfx.crash(); sfx.esky(); } c.pay(v, undefined, p / v); c.saved(); }
  function knock() { if (truck.st) return; truck.st = load.n ? 1 : 2; truck.t = 0; if (on === 1) { on = -1; t = 0; } popAt(truck.x, truck.y + 5, truck.z, load.n ? 'Knock-off time!' : 'Knock-off time', { z: load.n ? 32 : 24, c: TREES[1].css, l: 1.6 }); sfx.horn(); if (c.driving(truck)) c.seat().say = 9; }
  function leave() { if (!truck.on) return; cash(true); if (truck.st < 2) { truck.st = 2; truck.t = 0; } }
  T.tipping = () => truck.on && truck.st === 1 && c.driving(truck);
  T.owed = () => load.v ? [Math.round(load.v), Math.round(load.p)] : null;
  T.bar = () => on === 1 && load.n ? { s: `In the truck: ${n0(c.worth(load.v))}`, f: 1 - Math.exp(-load.n / 11), c: TREES[1].css } : null;
  // How far a car should tuck in to its left to let the truck by, in metres. Anyone on this street, coming or going, until it's past. half: half the road
  T.give = (k, half, o) => { if (!truck.on || truck.st || truck.slow > 5) return 0; const sn = Math.sin(truck.a), cs = Math.cos(truck.a), dx = k.x - truck.x, dz = k.z - truck.z, f = dx * sn + dz * cs, l = dx * cs - dz * sn; if (Math.abs(l) > 13 || f < -7 || f > 34 + truck.u * 2 || Math.abs(k.y - truck.y) > 5 || Math.abs(Math.cos(k.a - truck.a)) < .6) return 0; if (!(k.after > G.t) && f < 30 && f > 5) { k.after = G.t + 30; if (Math.random() < .4) say({ x: k.x, z: k.z, py: k.y }, AFTER); } const s = o < -.1 ? -1 : 1, was = k.off || 0, lat = l * (Math.cos(k.a - truck.a) > 0 ? 1 : -1), S = truck.half + k.half + .45, near1 = f < 24 && f > -5, tuck = s * Math.max(0, half + (half < 3.4 ? .9 : .35) - k.half - Math.abs(o)); /* close, and on its other side: out of the way whichever way is shorter */ if (near1 && f < 15 && lat * s < -.5) return Math.max(-half - 1.5, Math.min(half + 1.5, was - s * Math.max(0, S + lat * s))) || .01; const more = near1 ? was + s * Math.max(0, S - lat * s) : tuck; return s * Math.min(Math.max(tuck * s, more * s), half + 1 - Math.abs(o)) || .01; };   // two wheels up on the footpath if that's what it takes
  // is a car about to run into the side of it?
  T.wall = k => { if (!truck.on || Math.abs(k.x - truck.x) > 16 || Math.abs(k.z - truck.z) > 16 || Math.abs(k.y - truck.y) > 4) return false; const sn = Math.sin(truck.a), cs = Math.cos(truck.a); return [1, 2.4].some(e => { const dx = k.x + Math.sin(k.a) * (k.n + e) - truck.x, dz = k.z + Math.cos(k.a) * (k.n + e) - truck.z; return Math.abs(dx * sn + dz * cs) < truck.n + .3 && Math.abs(dx * cs - dz * sn) < truck.half + k.half * .8; }); };
  // it eases round whoever is still in the way
  function weave() { const w = c.seat(), sn = Math.sin(truck.a), cs = Math.cos(truck.a); if (!w?.mag) return; let d = 0, near1 = 99; for (const o of c.cars) { if (!o.l || o.a === undefined || Math.abs(o.y - truck.y) > 3) continue; const dx = o.x - truck.x, dz = o.z - truck.z, f = dx * sn + dz * cs, l = dx * cs - dz * sn, gap = truck.half + o.half + .4 - Math.abs(l); if (f < 0 || f > 9 + truck.u * 1.2 || gap <= 0 || f > near1) continue; near1 = f; d = -(Math.sign(l) || 1) * Math.min(.5, Math.atan(gap / Math.max(3, f - 5)) * 1.4); } if (d && Math.cos(w.want - truck.a) > .5) w.want += d; }
  // is there anything but air between the truck and that bin?
  const clear = (b, l) => { const n = Math.ceil((Math.abs(l) - 1.6) / 1.8); for (let i = 1; i < n; i++) { const q = i / n; if (city.blocked(truck.x + (b.x - truck.x) * q, truck.z + (b.z - truck.z) * q, truck.y + 1.6)) return false; } return true; };
  function fetch1(a, sn, cs) { let b = null, s = 1e9; for (const q of near.bins) { if (q.fall || q.kick || Math.abs(q.y - truck.y) > 5) continue; const dx = q.x - truck.x, dz = q.z - truck.z, l = dx * cs - dz * sn, f = dx * sn + dz * cs; if (l * a.s < 0 || Math.abs(l) > REACH || f < -10 || f > 14) continue; const v = f + Math.abs(l) * .3; if (v < s && clear(q, l)) { s = v; b = q; } } return b; }
  function garboTick(dt) { if (!truck.on) return; const drv = c.driving(truck); if (!drv && !truck.st) knock(); if (dt > 0) { truck.slow = hyp(truck.x - truck.px, truck.z - truck.pz) < 1.5 * dt ? truck.slow + dt : 0; truck.px = truck.x; truck.pz = truck.z; } if (truck.st) { truck.t += dt; truck.wait = 0; truck.u = Math.max(0, truck.u - 24 * dt); } else weave(); c.wheel(truck, dt); c.carry(truck);
    const tt = truck.t, ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    // the box goes up, the lot slides out over the back, and it's yours
    if (truck.st === 1) { box.rotation.x = -.85 * (ease((tt - .5) / .6) - ease((tt - 2.9) / .6)); if (tt > 1 && tt < 2.1 && (truck.look -= dt) <= 0) { truck.look = .05; const sn = Math.sin(truck.a), cs = Math.cos(truck.a), x = truck.x - sn * 5.3, z = truck.z - cs * 5.3, w = rnd(-1.1, 1.1); c.drop(pick(LOAD), x + cs * w, truck.y + 2.3, z - sn * w, -sn * rnd(1, 5) + rnd(-1.4, 1.4), rnd(.5, 3), -cs * rnd(1, 5) + rnd(-1.4, 1.4)); puff(x, truck.y + 1.6, z, 2, COL.DUST, 2.4, 1.6); } if (tt > 1.15) cash(true); if (tt > 2.9 && drv) c.hop(); if (tt > 3.7) truck.st = 3; }
    else if (truck.st === 2) { if (tt > .8 && drv) c.hop(); if (tt > 2.2) truck.st = 3; }
    if (truck.st === 3) { truck.on = body.visible = false; for (const a of arms) let0(a); puff(truck.x, truck.y + 1.5, truck.z, 24, COL.DUST, 5, 4); return; }
    body.position.set(truck.x, truck.y + .04, truck.z); body.rotation.set(0, truck.a, Math.sin(G.wt * 14) * .006); const full = 1 - Math.exp(-truck.bins / 11), out = truck.st === 1 ? ease((tt - .95) / 1.1) : 0; heap.visible = full > .02 && out < .98; heap.position.set(0, RIM - .95 + full * 1.05 - out * out * .8, MID - out * 3.2); heap.scale.set(1 - out * .35, (.55 + full * .75) * (1 - out * .5), 1 - out * .5);
    const sn = Math.sin(truck.a), cs = Math.cos(truck.a), hop = [truck.x - sn * 1.4, truck.y + 3.9, truck.z - cs * 1.4];
    for (const a of arms) { if (!a.b) { if (truck.st || (a.w = (a.w || 0) - dt) > 0) continue; a.w = .06; const b = fetch1(a, sn, cs); if (!b) continue; a.b = b; a.t = 0; a.fed = 0; b.kick = 1; a.m.geometry = grip[b.g] ||= gripped(c.bins[b.g]); a.m.visible = true; c.redraw(); sfx.whoosh(); }
      const b = a.b; a.t += dt; const e = a.t < .16 ? 0 : a.t < .42 ? ease((a.t - .16) / .26) : a.t < .62 ? 1 : 1 - ease((a.t - .62) / .3), roll = a.t < .34 ? 0 : a.t < .62 ? ease((a.t - .34) / .14) : 1 - ease((a.t - .62) / .2); a.m.position.set(b.x + (hop[0] - b.x) * e, b.y + (hop[1] - b.y) * e + Math.sin(e * Math.PI) * 1.2, b.z + (hop[2] - b.z) * e); a.m.rotation.set(0, truck.a - a.s * 1.571, 0); a.m.rotateX(roll * 2.5);
      // the boom reaches out, holds on while the bin goes up and over, and lets go
      a.r.visible = a.t < .62; if (a.r.visible) { a.m.updateMatrixWorld(); v2.set(0, .7, 0).applyMatrix4(a.m.matrixWorld); v1.set(truck.x + cs * a.s * 1.32 + sn * a.z, truck.y + 3.1, truck.z - sn * a.s * 1.32 + cs * a.z); a.r.position.copy(v1); v2.sub(v1); const d = v2.length(); a.r.rotation.set(-Math.asin(v2.y / d), Math.atan2(v2.x, v2.z), 0); a.r.scale.set(1, 1, Math.max(.3, d * Math.min(1, a.t / .14))); }
      if (a.t > .5 && !a.fed) { a.fed = 1; bins++; truck.bins++; sfx.crash(); c.ev('bin'); c.heat(.04); puff(...hop, 8, COL.DUST, 2, 3); const [v, p] = c.load(PAY.garbo + T.extra()); load.n++; load.v += v; load.p += p; if (bins % 10 === 0) { popAt(P.x, P.y + 3, P.z, `${bins} bins. What a run!`, { z: 28, c: TREES[1].css, l: 1.6 }); sfx.beep(true); } const p1 = folk.find(p => p.role !== 'none' && p.cool <= 0 && d2(p, b) < 400); if (p1 && Math.random() < .5) { p1.cool = 3; p1.jump = .5; say(p1, TA); } }
      if (a.t > .92) { b.down = G.t + 260; let0(a); } } }
  const LOAD = ['pie', 'chips', 'pizza', 'banana', 'sushi', 'snag', 'mango', 'lam', 'juice', 'bag', 'can', 'prawn'];

  // Bin chicken nation: a borrowed flock, drawn with the birds that are always around
  const birds = [], HEY = ['There\'s HUNDREDS of them!', 'Not the esky!', 'They\'re organised!', 'Who invited the family?', 'Everyone back in the car!'], NB = 40;
  function nation() { birds.length = 0; for (let i = 0; i < NB; i++) { const a = i * 2.4, r = 34 + i * 1.1; birds.push({ x: P.x + Math.sin(a) * r, z: P.z + Math.cos(a) * r, y: P.y + rnd(9, 22), yaw: a + Math.PI, to: null, w: rnd(0, 1.5), a, r: rnd(2.5, 9), ph: rnd(0, 6) }); } sfx.warble?.(); popAt(P.x, P.y + 2.6, P.z, 'Bin chicken nation!', { z: 34, c: TREES[2].css, l: 1.8 }); c.honk(); return true; }
  T.birds = (dt, draw) => { if (!birds.length) return; const live = on === 2; nxt -= dt; const taken = new Set(); for (const b of birds) if (b.to) taken.add(b.to);
    for (let i = birds.length - 1; i >= 0; i--) { const b = birds[i]; if (dt > 0) { if (!live) b.to = null; if (live && !b.to && (b.w -= dt) <= 0) { let q = null, s = 60 * 60; for (const o of near.bins) if (!o.fall && !o.kick && !taken.has(o)) { const d = d2(o, P) + d2(o, b) * .3; if (d < s) { s = d; q = o; } } for (const p of folk) if (p.role !== 'none' && p.food && !taken.has(p)) { const d = d2(p, P) * 1.5 + d2(p, b) * .3; if (d < s) { s = d; q = p; } } b.to = q; if (q) taken.add(q); else b.w = .5; }
        const q = b.to, gone = !live, tx = gone ? b.x + Math.sin(b.a) * 30 : q ? q.x : P.x + Math.sin(b.a + G.wt * .15) * b.r, tz = gone ? b.z + Math.cos(b.a) * 30 : q ? q.z : P.z + Math.cos(b.a + G.wt * .15) * b.r, dx = tx - b.x, dz = tz - b.z, d = hyp(dx, dz), g = city.surface(b.x, b.z), v = Math.min(q || gone ? 17 : 6 + P.sp, d * 2.4); if (d > .3) { b.yaw = Math.atan2(dx, dz); b.x += dx / d * v * dt; b.z += dz / d * v * dt; } const up = gone ? b.y + 12 : Math.max(g, q ? q.py ?? q.y : P.air ? P.y - 1 : g) + Math.min(9, Math.max(0, d - 1.5) * .45), top = city.top(b.x, b.z); b.y += (Math.max(up, top > g + 1 ? top + .6 : up) - b.y) * Math.min(1, dt * 3.5); if (gone && b.y > P.y + 45) { birds.splice(i, 1); continue; }
        if (q && d < 1.6 && nxt <= 0) { nxt = PAY.nation; b.to = null; b.w = rnd(.2, .9); if (q.role) { if (q.food) { c.leap(q); c.lose(q, P); c.ev('scare'); if (Math.random() < .3) say(q, HEY); T.pull(1.6, 22); } } else if (!q.fall) { tip(q, false, true, true); c.turf(); bins++; T.pull(1.6, 26); if (bins % 10 === 0) popAt(P.x, P.y + 3, P.z, `${bins} bins!`, { z: 28, c: TREES[2].css, l: 1.6 }); } } }
      draw(b.x, b.y, b.z, b.yaw, b.y > city.surface(b.x, b.z) + .4); } };

  const PAY = T.PAY = { garbo: 6, nation: 1.6 };   // garbo: things to eat in every bin, before Hard beak and Night shift add theirs
  T.extra = () => .5 * T.n('beak') + (c.dark() ? .5 * T.n('night') : 0);
  T.tick = dt => { T.suck = Math.max(0, T.suck - dt); garboTick(dt); if (on < 0) return; if (c.F() || G.run || c.DN()) return stop(); t -= dt; if (on === 1) { if (t <= 0) knock(); return; } if (on === 0) cellTick(dt); if (t <= 0) { popAt(P.x, P.y + 2.4, P.z, ['It\'s clearing up', '', 'Good turnout'][on], { z: 24, c: TREES[on].css, l: 1.6 }); stop(); } };
  T.truck = truck; T.flock = birds; T.stats = () => ({ on, t, bins, ready, load: load.v, st: truck.on ? truck.st : -1 }); T.wake = () => ready.fill(0);
  return T;
}
