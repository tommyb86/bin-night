// Starts the real game on a pretend phone, and gives a test hands to play it with.
import { clock, takeOver, reseed, hash, real } from './clock.mjs';
import { hook, urlOf } from './loader.mjs';
import { makePage } from './page.mjs';
import { save as mkSave } from './saves.mjs';
import path from 'node:path'; import { pathToFileURL } from 'node:url';

export const ROOT = path.resolve(process.env.BN_GAME || '.') + path.sep;
export const DT = 1 / 30;

// opts: save (an object, see saves.mjs, or null for a brand new player), w, h, inset [top, right, bottom, left], mute, nest, touch, before(page): change the page before the game loads
export async function start(opts = {}) {
  const { w = 390, h = 844, inset = w > h ? [0, 47, 21, 47] : [47, 0, 34, 0], save = {}, nest, mute, touch = true, store = {}, at, before } = opts;
  takeOver(); reseed(hash('start') + (+process.env.BN_SEED || 0)); hook(ROOT);
  const sv = save === null ? undefined : save.raw ? save.raw : mkSave(at ? { pos: [at[0], at[1], .5], ...save } : save);
  const page = makePage(ROOT, { w, h, inset, touch, store: { ...(sv ? { explore: sv } : {}), ...(nest ? { nest } : {}), ...(mute ? { mute: '1' } : {}), ...store } });
  before?.(page);
  const errors = [], warnings = [], e0 = console.error, w0 = console.warn; console.error = (...a) => errors.push(a.map(String).join(' ').slice(0, 300)); console.warn = (...a) => warnings.push(a.map(String).join(' ').slice(0, 300));
  // the game waits on timers while it loads, so let the clock run until it is up
  let up = false, bad = null; import(pathToFileURL(ROOT + 'game.js').href).then(() => { up = true; }, e => { bad = e; });
  const t0 = real.now(); while (!up && !bad) { await new Promise(r => real.setImmediate(r)); const t = clock.nextTimer(); if (t !== null && !up) clock.forward(Math.max(0, t - clock.now())); if (real.now() - t0 > 60000) bad = new Error('the game never finished loading'); }
  if (bad) { bad.page = page; throw bad; }
  const B = globalThis.BinNight; if (!B) throw new Error('game.js ran, but there is no BinNight');
  return Object.assign(hands(B, page), { errors, warnings, page });
}

function hands(B, page) {
  const { G, P, S, S2, city, cam, folk } = B, g = { B, G, P, S, S2, city, cam, folk, bazza: B.bazza, cars: S2.cars, clock };
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  // ---------- time ----------
  // play for so many seconds, 30 ticks to each. each(t) runs before every tick
  g.run = async (secs, each) => { const n = Math.round(secs / DT); for (let i = 0; i < n; i++) { if (each && each(i * DT) === false) return i * DT; B.tick(DT); clock.forward(1000 * DT); await null; await null; } return n * DT; };
  // play until something is true. Gives back how long it took, or null if it never was
  g.until = async (what, most = 30, each) => { for (let t = 0; t <= most; t += DT) { if (what()) return t; each?.(t); B.tick(DT); clock.forward(1000 * DT); await null; await null; } return what() ? most : null; };
  g.settle = async () => { const t = await g.until(() => G.mode !== 'go', 40); if (t === null) throw new Error('still "Flying there" after 40 seconds'); };
  // ---------- being left alone ----------
  // keep storms, council, raids, rare birds and chatty cards out of a test that isn't about them. Pass to run() as each
  g.quiet = () => { S2.W.next = G.t + 99; if (S2.W.st !== 'clear') S2.W.st = 'clear'; S2.TW.next = 9999; S2.RB.next = 9999; S2.D.safe = G.t + 9; if (!g.wantCouncil) { G.heat = 0; if (B.bazza.on) S2.councilOff(); } P.stun = 0; if (G.mode === 'talk' && !g.wantTalk) { G.mode = 'play'; G.talk = null; } };
  // ---------- where ----------
  g.explore = async () => { B.explore(); await g.settle(); await g.run(.3); };
  g.goTo = async (x, z, { h = 0, yaw = .5, secs = .6 } = {}) => { g.let(); B.warp(x, z, yaw, h, 'a test'); await g.settle(); g.quiet(); if (secs) await g.run(secs, () => { g.quiet(); if (!h) { P.x = x; P.z = z; P.sp = 0; } }); };
  // stand the bird somewhere, or hang it in the air h metres up
  g.put = (x, z, h = 0, yaw = P.yaw, sp = h ? 14 : 0) => { const y = city.surface(x, z); Object.assign(P, { x, z, y: y + h, air: h > 0, vx: 0, vz: 0, vy: h > 0 ? -1 : 0, sp, yaw, gy: y, floor: y, dv: false, stun: 0, surf: 0, lift: 0, slg: 0, rise: null, sw: null, sc: null, at: null, sd: 0, sx: 0, hop: 0, peckT: 0, honkT: 0, plat: null }); cam.yaw = yaw; cam.x = 1e6; };
  g.away = (x, z) => Math.hypot(P.x - x, P.z - z);
  // ---------- fingers ----------
  const fire = (t, id, x, y) => page.fire('hud', t, { pointerId: id, clientX: x, clientY: y, pointerType: 'touch' }); let nid = 100; const down = {};
  const spot = k => { B.drawHud(); const q = B.hud.layout()[k]; return [q[0], q[1]]; };
  g.fire = fire; g.key = (code, up) => page.fire('win', up ? 'keyup' : 'keydown', { code, key: code });
  // hold('flap'), hold('peck'), hold('honk'): put a finger on a button and leave it there. let() lifts it, or every finger
  g.hold = k => { if (down[k]) return; const [x, y] = spot(k); down[k] = [nid++, x, y]; fire('pointerdown', ...down[k]); };
  g.let = k => { for (const q of k ? [k] : Object.keys(down)) if (down[q]) { fire('pointerup', ...down[q]); delete down[q]; } };
  g.press = async (k, secs = .1) => { g.hold(k); await g.run(secs); g.let(k); };
  // push the joystick: a is which way over the map, in radians, and k how hard. Point the camera that way too with face
  g.stick = (k = 1, a = 0) => { if (!down.stick) { const x = B.hud.w > B.hud.h ? 130 : 90, y = B.hud.h - 200; down.stick = [nid++, x, y]; g.sx = x; g.sy = y; fire('pointerdown', ...down.stick); } const x = g.sx + Math.sin(a) * 45 * k, y = g.sy - Math.cos(a) * 45 * k; down.stick[1] = x; down.stick[2] = y; fire('pointermove', ...down.stick); };
  g.face = (x, z) => { cam.yaw = Math.atan2(x - P.x, z - P.z); cam.free = 1; };
  // what the main button says right now
  g.button = () => { let s; const p = B.hud.play; B.hud.play = q => { s = q; return p(q); }; B.drawHud(); B.hud.play = p; return s ? s.swoop || s.act : null; };
  g.hudState = () => { let s; const p = B.hud.play; B.hud.play = q => { s = q; return p(q); }; B.drawHud(); B.hud.play = p; return s; };
  // ---------- eyes ----------
  // everything written on the screen right now, and everything you could tap
  g.screen = () => { page.words.length = 0; B.drawHud(); return { words: page.words.slice(), hits: B.hud.hits.map(q => ({ ...q })) }; };
  g.says = re => g.screen().words.some(q => re.test(q.s)) || re.test(g.screen().words.map(q => q.s).join(' '));
  g.tapAt = (x, y) => { const i = nid++; fire('pointerdown', i, x, y); fire('pointerup', i, x, y); };
  // tap a button by its name, the way a finger would: only if it is really on the screen and nothing is on top of it
  g.tap = id => { const s = g.screen(), q = s.hits.find(q => q.id === id); if (!q) throw new Error(`there is no "${id}" button on the ${G.mode} screen. There is: ${[...new Set(s.hits.map(q => q.id))].join(', ') || 'nothing to tap'}`); const x = q.a + q.w / 2, y = q.b + q.h / 2; if (B.hud.at(x, y) !== id) throw new Error(`the "${id}" button is covered by "${B.hud.at(x, y)}"`); g.tapAt(x, y); };
  g.part = name => import(urlOf(name)); // the game's own copy of one of its files, such as audio.js
  g.wrap = wrap; g.saved = () => JSON.parse(page.store['binnight.explore'] || 'null'); g.level = () => B.lv().lv;
  return g;
}
