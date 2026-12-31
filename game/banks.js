// The river's edge: mangroves wherever the bank was left alone, mud at their feet, and somebody's boat tied up at every private pontoon.
// Where they stand is worked out from the map a stretch at a time, the first time the bird comes near.
import * as THREE from 'three';
import { Mesher, WATER } from './city.js?v=77';
import { blob } from './models.js?v=77';
import { cruiser } from './bay.js?v=77';
import { lie } from './flora.js?v=77';
import { shade, tuft } from './lean.js?v=77';
const C = h => new THREE.Color(h), hash = (x, z, n = 0) => { const s = Math.sin(x * 12.9898 + z * 78.233 + n * 37.719) * 43758.5453; return s - Math.floor(s); };
const slow = (x, z) => .5 + .5 * Math.sin(x * .031 + 1.7 * Math.sin(z * .013)) * Math.cos(z * .027 + x * .009);
// the river walls of the city, the beaches at South Bank and the wharves: nothing has been let grow there. The Botanic Gardens' mangroves are inside, and stay
const WALLS = [[-1450, 1100, -900, 820]], WILD = [[440, 830, 90, 660]];
const inside = (L, x, z) => L.some(b => x > b[0] && x < b[1] && z > b[2] && z < b[3]);

function shapes() {
  const G = {}, mk = (k, f) => { const M = new Mesher(); f(M); G[k] = M.build(); }, bark = C(0x857b6c), root = C(0x5b4d3c), W = C(0xeef0ee), D = C(0x23262c), S = C(0x9fb0b8);
  // a grey mangrove: crooked trunks, a low olive crown, and its breathing roots standing up out of the mud
  mk('man', M => { for (const [a, r, h] of [[.4, 1.2, 2.9], [2.5, 1.5, 2.5], [4.6, 1.1, 3.1]]) { const s = Math.sin(a), c = Math.cos(a); M.beam([s * .3, -1, c * .3], [s * r * .7, 1.3, c * r * .7], .17, bark, 4); M.beam([s * r * .7, 1.3, c * r * .7], [s * r, h, c * r], .11, bark, 4); }
    for (const [x, y, z, r, c, d] of [[1.1, 3, .9, 1.7, 0x5f7440, 0], [-1.2, 2.8, .7, 1.75, 0x566b3a, 0], [.2, 2.9, -1.4, 1.8, 0x667b45, 0], [0, 3.9, 0, 2, 0x72864d, 1]]) blob(M, x, y, z, r, r * .68, r, C(c), d);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 1.3 + (i * 7 % 5) * .42, x = Math.sin(a) * r, z = Math.cos(a) * r, h = .22 + (i % 3) * .12; M.tri([x - .05, -.4, z], [x + .05, -.4, z], [x, h, z], root); M.tri([x, -.4, z + .05], [x, -.4, z - .05], [x, h, z], root); } });
  mk('pile', M => { const g = new THREE.CylinderGeometry(.17, .19, 6.2, 8); g.translate(0, .7, 0); M.geo(g, C(0x6d6459)); const c = new THREE.ConeGeometry(.23, .34, 8); c.translate(0, 3.95, 0); M.geo(c, W); });
  // half-cabin, tinny and a pair of kayaks. Bow to +z, ten long, like the boats in the bay
  const hull = (M, w, h, c, st) => { const N = [[-5, w * .92, h * .86], [-1, w, h * .9], [2.6, w * .78, h], [5, .05, h * 1.12]]; for (let i = 0; i < 3; i++) for (const s of [1, -1]) { const [z, x, y] = N[i], [q, a, b] = N[i + 1]; M.quad([s * x, y, z], [s * a, b, q], [s * a * .7, -.3, q], [s * x * .7, -.3, z], c); M.quad([s * x, y, z], [s * a, b, q], [s * a, b - .16, q], [s * x, y - .16, z], st); } M.quad([-w * .92, h * .86, -5], [w * .92, h * .86, -5], [w * .64, -.3, -5], [-w * .64, -.3, -5], c); for (let i = 0; i < 3; i++) { const [z, x, y] = N[i], [q, a, b] = N[i + 1]; M.quad([-x, y - .5, z], [x, y - .5, z], [a, b - .5, q], [-a, b - .5, q], S); } };
  mk('half', M => { hull(M, 1.9, 1.7, W, C(0x2b5d8c)); M.box(0, 1.35, 1.5, 2.5, .85, 2.6, W); M.quad([-1.35, 2.1, .3], [1.35, 2.1, .3], [1.1, 3.0, -.5], [-1.1, 3.0, -.5], D); M.box(0, 3.0, -1.2, 2.8, .1, 2.6, C(0x2b4c6b)); for (const s of [1.25, -1.25]) M.beam([s, 1.5, -2.2], [s, 3.0, -2.2], .07, S); M.box(0, .6, -5.4, .9, 1.7, .8, D); });
  mk('tin', M => { hull(M, 1.75, 1.45, C(0x98a2a8), C(0x7f8a90)); for (const z of [-2.6, .4]) M.box(0, .95, z, 3, .1, .7, C(0xb9a06f)); M.box(0, .8, -5.3, .6, 1.5, .6, D); });
  mk('yak', M => { for (const [x, c] of [[-.42, 0xe4572e], [.42, 0xf2b632]]) { const P = [[-1.7, .02], [-.8, .3], [.8, .3], [1.7, .02]]; for (let i = 0; i < 3; i++) for (const s of [1, -1]) { const [z, w] = P[i], [q, a] = P[i + 1]; M.quad([x + s * w, .24, z], [x + s * a, .24, q], [x, .34, q], [x, .34, z], C(c)); M.quad([x + s * w, .24, z], [x + s * a, .24, q], [x + s * a * .5, .02, q], [x + s * w * .5, .02, z], C(c)); } M.box(x, .3, -.1, .3, .06, .62, D); } });
  G.cru = cruiser(); G.manF = tuft(G.man); return G;
}

export function makeBanks(root, city) {
  const G = shapes(), mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), leaf = new THREE.MeshLambertMaterial({ vertexColors: true });
  const inst = (g, m, n, cast) => { const q = shade(new THREE.InstancedMesh(g, m, n)); q.frustumCulled = false; q.castShadow = cast; q.receiveShadow = cast; q.count = 0; root.add(q); return q; };
  const I = { man: inst(G.man, mat, 170, true), mid: inst(G.manF, leaf, 700, false), far: inst(G.manF, leaf, 900, false), pile: inst(G.pile, leaf, 90, true), cru: inst(G.cru, mat, 14, true), half: inst(G.half, mat, 24, true), tin: inst(G.tin, mat, 16, true), yak: inst(G.yak, mat, 14, true) };
  const CELL = 250, key = (x, z) => (Math.floor(x / CELL) + 500) * 4096 + Math.floor(z / CELL) + 500, cells = new Map(), box = (x, z) => { const k = key(x, z); return cells.get(k) || cells.set(k, { seg: [], pier: [], man: null, stuff: null }).get(k); }, B = { cells, I };
  let had = 0; const add = R => { for (const q of R.rivers) for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) { const L = Math.hypot(q[i] - q[j], q[i + 1] - q[j + 1]); if (L > 900 || L < .5) continue; for (let n = Math.ceil(L / 60), k = 0; k < n; k++) { const f = k / n, g = (k + 1) / n, s = [q[j] + (q[i] - q[j]) * f, q[j + 1] + (q[i + 1] - q[j + 1]) * f, q[j] + (q[i] - q[j]) * g, q[j + 1] + (q[i + 1] - q[j + 1]) * g]; box((s[0] + s[2]) / 2, (s[1] + s[3]) / 2).seg.push(s); } }
    for (const p of R.ov.pier || []) { const q = p.map(v => v / 10); let x = 0, z = 0; for (let i = 0; i < q.length; i += 2) { x += q[i]; z += q[i + 1]; } box(x * 2 / q.length, z * 2 / q.length).pier.push(q); } };
  const wet = (x, z) => city.isWater(x, z), clear = (x, z) => !(city.deckY(x, z) > -1e8);
  // ---------- the mangroves on one stretch ----------
  function grow(c) { const M = c.man = []; for (const [x0, z0, x1, z1] of c.seg) { const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L; let nx = -uz, nz = ux; const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; if (wet(mx + nx * 2, mz + nz * 2)) { nx = -nx; nz = -nz; } else if (!wet(mx - nx * 2, mz - nz * 2)) continue;
      for (let s = 1.6; s < L; s += 3.1) { const x = x0 + ux * s, z = z0 + uz * s, k = lie(city, x + nx * 16, z + nz * 16), b = slow(x, z); if (k < 1 || k === 3 || k === 4 || !inside(WILD, x, z) && (inside(WALLS, x, z) || b < (k === 1 ? .12 : k === 2 ? .3 : .62))) continue;
        for (const o of [-2.6, -.4, 2.2]) { const h = hash(x, z, o); if (h > (o < 0 ? .78 : .5)) continue; const X = x + nx * (o + h * 1.6) + ux * (h * 5 % 2 - 1), Z = z + nz * (o + h * 1.6) + uz * (h * 5 % 2 - 1), g = wet(X, Z) ? WATER - .35 : city.ground(X, Z); if (g > 2.6 || !wet(X, Z) && (o < 0 || city.inRiver(X, Z)) || !clear(X, Z) || !clear(X + 3, Z) || !clear(X - 3, Z) || !clear(X, Z + 3) || !clear(X, Z - 3) || city.inRiver(X - nx * 4, Z - nz * 4) && !wet(X - nx * 4, Z - nz * 4)) continue; M.push([X, g, Z, h * 40, .72 + hash(X, Z, 3) * .55]); } } } }
  // ---------- one private pontoon: posts at the corners, a boat alongside, sometimes the kayaks ----------
  function moor(c) { const S = c.stuff = []; for (const p of c.pier) { const n = p.length / 2; if (n > 14) continue; let best = 0, ux = 1, uz = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n, dx = p[j * 2] - p[i * 2], dz = p[j * 2 + 1] - p[i * 2 + 1], L = Math.hypot(dx, dz); if (L > best) { best = L; ux = dx / L; uz = dz / L; } }
      let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (let i = 0; i < n; i++) { const a = p[i * 2] * ux + p[i * 2 + 1] * uz, b = -p[i * 2] * uz + p[i * 2 + 1] * ux; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); } if ((a1 - a0) * (b1 - b0) > 900 || a1 - a0 > 55) continue;
      const at = (a, b) => [a * ux - b * uz, a * uz + b * ux], [cx, cz] = at((a0 + a1) / 2, (b0 + b1) / 2), H = q => hash(cx, cz, q), off = (city.cat || []).some((v, i, l) => !(i & 1) && Math.hypot(v - cx, l[i + 1] - cz) < 26); let y = -1e9; for (let i = 0; i < n; i++) y = Math.max(y, city.ground((p[i * 2] + cx) / 2, (p[i * 2 + 1] + cz) / 2));
      for (const [a, b] of [[a0, b0], [a1, b0], [a0, b1], [a1, b1]]) { const q = at(a + (a > a0 ? -.4 : .4), b + (b > b0 ? .15 : -.15)); if (wet(...q) && clear(...q)) S.push(['pile', q[0], WATER - .6, q[1], 0, 1]); }
      if (off || H(1) > .84) continue; const kind = H(2) < .28 ? 'cru' : H(2) < .74 ? 'half' : 'tin', len = kind === 'cru' ? 9 + H(3) * 3 : kind === 'half' ? 6 + H(3) * 1.4 : 4.4, w = len * (kind === 'cru' ? .16 : .19), sides = []; for (const [b, m] of [[b1, 1], [b0, -1]]) sides.push([(a0 + a1) / 2, b + m * (w + .45), 0]); for (const [a, m] of [[a1, 1], [a0, -1]]) sides.push([a + m * (w + .45), (b0 + b1) / 2, 1.571]); if (H(4) < .5) sides.reverse();
      for (const [a, b, t] of sides) { const [x, z] = at(a, b), yaw = Math.atan2(ux, uz) + t + (H(5) < .5 ? Math.PI : 0), s = Math.sin(yaw), k = Math.cos(yaw), P = (u, v) => [x + s * u + k * v, z + k * u - s * v]; let ok = true; for (const u of [-.5, 0, .5]) for (const v of [-w - .3, w + .3]) { const q = P(u * len * 1.1, u > .4 ? v * .3 : v); if (!wet(...q) || !clear(...q)) ok = false; } if (!ok || S.some(o => o[0] !== 'pile' && Math.hypot(o[1] - x, o[3] - z) < (o[5] * 10 + len) * .5)) continue;
        S.push([kind, x, WATER, z, yaw, len / 10]); city.addSolid([P(len / 2, 0), P(len * .25, w * .75), P(-len / 2, w * .9), P(-len / 2, -w * .9), P(len * .25, -w * .75)].flat(), WATER + len / 10 * (kind === 'cru' ? 1.35 : 1.15), -3); break; }
      if (H(6) < .3 && b1 - b0 > 2.4) S.push(['yak', cx, y + .04, cz, Math.atan2(ux, uz), 1]); } }

  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), sc = new THREE.Vector3(), set = (q, x, y, z, a, s, sy = s) => { if (q.count >= q.instanceMatrix.count) return false; q.setMatrixAt(q.count++, m4.compose(v.set(x, y, z), q4.setFromAxisAngle(up, a), sc.set(s, sy, s))); return true; };
  const STUFF = ['pile', 'cru', 'half', 'tin', 'yak']; let lx = 1e9, lz = 1e9, todo = true, F = [];
  B.update = (x, z, t) => { while (had < city.pieces.length) { add(city.pieces[had++]); todo = true; }
    if (todo || Math.hypot(x - lx, z - lz) > 14) { lx = x; lz = z; todo = false; const t0 = performance.now(), N = [], r = Math.ceil(1500 / CELL), X = Math.floor(x / CELL), Z = Math.floor(z / CELL), L = []; F = [];
      for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const c = cells.get((X + i + 500) * 4096 + Z + j + 500); if (c) L.push([Math.hypot((X + i + .5) * CELL - x, (Z + j + .5) * CELL - z), c]); } L.sort((a, b) => a[0] - b[0]);
      for (const k in I) I[k].count = I[k].cast = 0;
      for (const [d, c] of L) { if (!c.man) { if (performance.now() - t0 > 3 && d > 260) { todo = true; continue; } grow(c); } if (!c.stuff && d < 420) moor(c); for (const m of c.man) { const e = Math.hypot(m[0] - x, m[2] - z); if (e < 380) N.push([e, m]); else if (e < 1500) set(I.far, m[0], m[1], m[2], m[3], m[4] * 1.1); } if (d < 420) for (const o of c.stuff) F.push([Math.hypot(o[1] - x, o[3] - z), o]); }
      N.sort((a, b) => a[0] - b[0]); for (const [e, m] of N) { if (e < 85 && set(I.man, ...m)) { if (e < 45) I.man.cast = I.man.count; } else set(I.mid, m[0], m[1], m[2], m[3], m[4]) || set(I.far, ...m); } F = F.filter(o => o[0] < 300).sort((a, b) => a[0] - b[0]); for (const k of ['man', 'mid', 'far']) { I[k].instanceMatrix.needsUpdate = true; I[k].visible = I[k].count > 0; } if (!F.length) for (const k of STUFF) I[k].visible = false; }
    // boats sit and nod; posts and kayaks don't
    if (F.length) { for (const k of ['pile', 'cru', 'half', 'tin', 'yak']) I[k].count = I[k].cast = 0; for (const [d, [k, X, y, Z, a, s]] of F) { const q = I[k], bob = k === 'pile' || k === 'yak' ? 0 : .05 * Math.sin(t * .9 + X); if (set(q, X, y + bob, Z, a + bob * .3, s) && d < 60) q.cast = q.count; } for (const k of STUFF) { I[k].instanceMatrix.needsUpdate = true; I[k].visible = I[k].count > 0; } } };
  return B;
}
