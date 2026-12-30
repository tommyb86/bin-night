// The flags: every suburb somebody holds has one, on a pole tall enough to clear the roofs around it.
// The little map points at a flag, so a flag has to be there to see, over the houses and from a few streets away.
import * as THREE from 'three';
import { U, Mesher } from './city.js?v=72';

const INK = '#2b0a17', CREAM = '#fff4dc', C = h => new THREE.Color(h);
export const FAR = 800, FIND = 700, W = 6.4, H = 4, LOW = 18, HIGH = 39, STEP = 3;   // how far off one shows, how far off it picks its spot, the cloth, and the pole, in metres

// it stands taller the further off you are, and settles to its real size as you come up to it
export const size = d => 1 + 1.4 * Math.max(0, Math.min(1, (d - 80) / 420));

// whose flag it is: one bird's head each, side on, beak to the right. b: the beak, k: what is on top of the head
const HEAD = {
  me: x => { x.lineWidth = 15; x.beginPath(); x.moveTo(112, 62); x.quadraticCurveTo(196, 58, 206, 124); x.stroke(); neck(x); }, magpie: x => { beak(x, 58, 14, 0); neck(x); eye(x, CREAM); }, pelican: x => { beak(x, 100, 12, 0); x.beginPath(); x.moveTo(118, 70); x.quadraticCurveTo(168, 128, 222, 74); x.fill(); neck(x); },
  cockatoo: x => { hook(x); neck(x); for (const [a, b] of [[62, 14], [80, 6], [98, 10]]) { x.lineWidth = 11; x.beginPath(); x.moveTo(98, 50); x.quadraticCurveTo(a + 14, 26, a, b); x.stroke(); } }, lorikeet: x => { hook(x); neck(x); eye(x, '#d8322c'); }, pigeon: x => { beak(x, 34, 9, 6); neck(x); eye(x, '#ff9a3c'); }, kookaburra: x => { beak(x, 74, 22, 2); neck(x); x.lineWidth = 9; x.strokeStyle = CREAM; x.beginPath(); x.moveTo(74, 56); x.lineTo(126, 62); x.stroke(); },
};
const neck = x => { x.beginPath(); x.arc(100, 66, 30, 0, 7); x.fill(); x.beginPath(); x.moveTo(72, 72); x.quadraticCurveTo(70, 116, 48, 150); x.lineTo(122, 150); x.quadraticCurveTo(116, 112, 128, 78); x.fill(); }, eye = (x, c) => { x.fillStyle = c; x.beginPath(); x.arc(108, 60, 6, 0, 7); x.fill(); };
const beak = (x, l, t, d) => { x.beginPath(); x.moveTo(118, 66 - t); x.lineTo(122 + l, 68 + d); x.lineTo(118, 68 + t); x.fill(); }, hook = x => { x.beginPath(); x.moveTo(116, 44); x.quadraticCurveTo(166, 48, 152, 100); x.quadraticCurveTo(140, 80, 116, 88); x.fill(); };

export function makeFlags({ scene, city, mkCanvas, css }) {
  const root = new THREE.Group(), L = [], poles = {}, mats = {}, near = []; scene.add(root);
  // the cloth is one shape shared by them all, and it moves once a frame however many are up
  const cloth = new THREE.PlaneGeometry(W, H, 10, 2).translate(W / 2, 0, 0), X = cloth.attributes.position, N = cloth.attributes.normal, X0 = X.array.slice(); cloth.boundingSphere = new THREE.Sphere(new THREE.Vector3(W / 2, 0, 0), W * .7);
  // side on, a flag is a line, so this wind never blows quite at you or straight away from you
  const SIDE = .75;
  const mat = (who, hurt) => mats[who + (hurt ? '+' : '')] ??= (() => { const c = mkCanvas(256, 160), x = c.getContext('2d'); x.fillStyle = INK; x.fillRect(0, 0, 256, 160); x.fillStyle = css(who); x.fillRect(9, 9, 238, 142); x.save(); x.beginPath(); x.rect(9, 9, 238, 142); x.clip(); x.fillStyle = x.strokeStyle = INK; x.lineCap = 'round'; HEAD[who]?.(x); x.restore();
    if (hurt) { x.save(); x.translate(206, 118); for (const a of [.785, -.785]) { x.save(); x.rotate(a); x.fillStyle = INK; x.fillRect(-34, -13, 68, 26); x.fillStyle = CREAM; x.fillRect(-30, -9, 60, 18); x.restore(); } x.restore(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshLambertMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, side: THREE.DoubleSide }); })();
  const wood = new THREE.MeshLambertMaterial({ vertexColors: true });
  const pole = h => poles[h] ??= (() => { const M = new Mesher(), w = C(0xe8e2d2); M.geo(new THREE.CylinderGeometry(.09, .17, h, 8).translate(0, h / 2, 0), w); M.box(0, 0, 0, .9, .3, .9, C(0x8f8271)); M.geo(new THREE.SphereGeometry(.26, 10, 8).translate(0, h + .16, 0), C(0xffc21a)); M.box(0, 1.1, .2, .1, .26, .1, C(0x6a6f74)); return M.build(); })();
  // up close the top of the pole is off the top of the screen, so little pennants run down it to a small flag at head height
  const strings = {}, string = h => strings[h] ??= (() => { const p = [], n = [], u = [], i = [], put = (a, b, c, k) => { const o = p.length / 3; p.push(...a, ...b, ...c); for (let j = 0; j < 3; j++) { n.push(0, 0, 1); u.push(...k); } i.push(o, o + 1, o + 2); }; for (let y = h - H - 1.6, j = 0; y > 6.4; y -= 1.5, j++) put([.08, y + .5, 0], [.08, y - .5, 0], [1.5, y, 0], j % 2 ? [.01, .5] : [.12, .9]);
    const o = p.length / 3, a = .13, w = W * .25, t = 5.6, b = t - H * .25; for (const [x, y, q, r] of [[a, b, 0, 0], [a + w, b, 1, 0], [a + w, t, 1, 1], [a, t, 0, 1]]) { p.push(x, y, 0); n.push(0, 0, 1); u.push(q, r); } i.push(o, o + 1, o + 2, o, o + 2, o + 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(i); return g; })();
  // tall enough to clear what stands around it
  const tall = q => q.pole ??= (() => { let t = -1e9; for (let r = 0; r <= 50; r += 10) for (let i = 0; i < (r ? 12 : 1); i++) t = Math.max(t, city.top(q.x + Math.sin(i * .524) * r, q.z + Math.cos(i * .524) * r)); return Math.max(LOW, Math.min(HIGH, Math.ceil((t - q.y + H + 3) / STEP) * STEP)); })();
  const make = () => { const g = new THREE.Group(), p = new THREE.Mesh(pole(LOW), wood), c = new THREE.Mesh(cloth, mat('me')), s = new THREE.Mesh(string(LOW), c.material); g.add(p, c, s); root.add(g); const f = { g, p, c, s, q: null, a: 0 }; L.push(f); return f; };
  // A: [{ q, who, hurt }], the ones to put up, nearest first
  const show = A => { while (L.length < A.length) make(); L.forEach((f, i) => { const a = A[i]; f.g.visible = !!a; if (!a) { f.q = null; return; } const h = tall(a.q); if (f.q !== a.q) f.a = null; f.q = a.q; f.h = h; f.p.geometry = pole(h); f.s.geometry = string(h); f.c.material = f.s.material = mat(a.who, a.hurt); f.g.position.set(a.q.x + 1.6, a.q.y, a.q.z + 1.6); f.c.position.y = h - H / 2 - .3; }); };
  const tick = (dt, wt, cam) => { let any = false; for (const f of L) { if (!f.g.visible) continue; any = true; const x = cam.x - f.g.position.x, z = cam.z - f.g.position.z, d = Math.hypot(x, z), v = Math.atan2(-z, x), 
        k = size(d); f.g.scale.setScalar(k); f.p.castShadow = f.c.castShadow = d < 90; f.s.visible = d < 260;
      // the wind, turned just enough to show its face
      let e = Math.atan2(Math.sin(.6 - v), Math.cos(.6 - v)); const m = Math.abs(e); if (m < SIDE) e = (e < 0 ? -1 : 1) * SIDE; else if (m > Math.PI - SIDE) e = Math.sign(e) * (Math.PI - SIDE); const to = v + e; f.a = f.a === null ? to : f.a + Math.atan2(Math.sin(to - f.a), Math.cos(to - f.a)) * (1 - Math.exp(-2 * dt)); f.c.rotation.y = f.a + Math.sin(wt * .7) * .08; f.s.rotation.y = f.c.rotation.y; }
    if (!any) return; const gust = 1 + U.storm.value; for (let i = 0; i < X.count; i++) { const x = X0[i * 3], y = X0[i * 3 + 1], u = x / W, p = x * 1.25 - wt * 5.2 * gust + y * .25, A = .42 * u; X.setXYZ(i, x * .97, y - .35 * u * u, Math.sin(p) * A); const s = Math.cos(p) * A * 1.25, l = Math.hypot(s, 1); N.setXYZ(i, -s / l, 0, 1 / l); } X.needsUpdate = N.needsUpdate = true;
    // lit from below after dark, like any flag left up overnight, and it holds its colour under a storm
    const e = .12 + .6 * U.n.value + .25 * U.storm.value; for (const k in mats) mats[k].emissiveIntensity = e; };
  return { root, L, show, tick, tall, up: () => L.filter(f => f.g.visible) };
}
