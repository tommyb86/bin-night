// The bits of a web page the game asks for: canvases, taps, saved storage, files over the network.
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { fakeGL } from './fakegl.mjs'; import { json } from './loader.mjs';
const mods = path.join(path.dirname(fileURLToPath(import.meta.url)), '../node_modules/@fontsource/');
for (const [f, n] of [['barlow-condensed/files/barlow-condensed-latin-700-normal.woff2', 'Barlow Condensed'], ['bowlby-one/files/bowlby-one-latin-400-normal.woff2', 'Bowlby One']]) GlobalFonts.registerFromPath(mods + f, n);
export function makePage(root, { w, h, inset, store, touch }) {
  const G = globalThis, on = {}, listen = (o, t, f) => (o[t] ??= []).push(f), ev = { hud: {}, win: {}, doc: {} }, fetched = [], page = { ev, fetched, raf: [], words: [], w, h, inset, reloads: 0, offline: false, loading: '', store: {} };
  const gl = fakeGL(w, h), hud = createCanvas(w, h), style = {};
  hud.addEventListener = (t, f) => listen(ev.hud, t, f); hud.setPointerCapture = () => {};
  // remember every word that is drawn, and where it lands
  { const x = hud.getContext('2d'), draw = x.fillText.bind(x); x.fillText = (s, a, b, m) => { const t = x.getTransform(), size = +(x.font.match(/([\d.]+)px/)?.[1] || 0), wide = x.measureText(s).width, l = x.textAlign === 'center' ? a - wide / 2 : x.textAlign === 'right' ? a - wide : a, d = 2; page.words.push({ s: String(s), x: (t.a * l + t.c * b + t.e) / d, y: (t.b * l + t.d * b + t.f) / d, w: wide * Math.hypot(t.a, t.b) / d, size: size * Math.hypot(t.c, t.d) / d, turn: Math.abs(t.b) > .01, alpha: x.globalAlpha }); return draw(s, a, b); }; }
  const el = { hud, probe: {}, load: { set textContent(s) { page.loading = s; }, remove() { page.loading = null; } }, gl: { width: w, height: h, style, addEventListener() {}, removeEventListener() {}, getContext: () => gl, setAttribute() {} } };
  G.document = { getElementById: i => el[i], createElement: () => createCanvas(8, 8), createElementNS: () => createCanvas(8, 8), addEventListener: (t, f) => listen(ev.doc, t, f), documentElement: {}, hidden: false };
  G.window = G; G.self = G; G.innerWidth = w; G.innerHeight = h; G.devicePixelRatio = 2; G.addEventListener = (t, f) => listen(ev.win, t, f);
  G.getComputedStyle = () => ({ paddingTop: page.inset[0] + 'px', paddingRight: page.inset[1] + 'px', paddingBottom: page.inset[2] + 'px', paddingLeft: page.inset[3] + 'px', getPropertyValue: () => '' });
  G.matchMedia = () => ({ matches: touch }); G.requestAnimationFrame = f => { page.raf.push(f); return page.raf.length; }; G.location = { reload() { page.reloads++; }, href: 'https://test/' };
  for (const k in store) page.store['binnight.' + k] = typeof store[k] === 'string' ? store[k] : JSON.stringify(store[k]);
  G.localStorage = { getItem: k => page.store[k] ?? null, setItem: (k, v) => { page.store[k] = String(v); }, removeItem: k => { delete page.store[k]; } };
  G.HTMLCanvasElement = class { static [Symbol.hasInstance](c) { return !!(c && c.getContext && c.toBuffer); } }; G.Image = class { set src(v) { this.s = v; fetched.push(String(v).split('?')[0]); } get src() { return this.s; } };
  G.__glopt = { context: gl }; const kept = new Map();
  G.fetch = async u => { const f = String(u).split('?')[0]; fetched.push(f); if (page.offline) throw new TypeError('Failed to fetch'); const p = path.join(root, f); if (!fs.existsSync(p)) return { ok: false, status: 404, json: async () => { throw new Error('404 ' + f); }, text: async () => '' }; const s = kept.get(f) ?? fs.readFileSync(p, 'utf8'); kept.set(f, s); return { ok: true, status: 200, text: async () => s, json: async () => json(f, JSON.parse(s)) }; };
  page.fire = (o, t, e) => { for (const f of ev[o][t] || []) f({ type: t, preventDefault() {}, ...e }); };
  return page;
}
