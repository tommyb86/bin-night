// Anzac Square and Post Office Square: the two city blocks between Central Station and the GPO, built here in code. Outlines come from the map and the square's own plan, the rest from photos.
// The squares themselves are in anzac.js and post-office.js, and the levels in square-ground.js. Here are what comes off the map, the one material, and the people.
import * as THREE from 'three';
import { U, Mesher } from './city.js?v=76';
import { Kit } from './landmarks-a.js?v=76';
import { ibisGeo, lam } from './models.js?v=76';
import { today } from './season.js?v=76';
import { X, Z, A, F, C, K, S0, WALL, SIDE, END, PO, cA, sA, hyp, xz, uv, lerp, setAnn, annY, court, crypt, floor, pathY, postY, hallAt, surf } from './square-ground.js?v=76';
import { squareMat, squareKit, half, cutGround, boxOf, addLeaves, signMesh, plantAll, waiters, flagMesh } from './square-kit.js?v=76';
import { buildAnzac, paintAnzac, AART } from './anzac.js?v=76';
import { buildPost, paintPost, PART as POST } from './post-office.js?v=76';
import { buildGPO, paintGPO, GPART, GP } from './gpo.js?v=76';

const RULER = { X, Z, A, F, xz, uv };
// ---------- what the map had here ----------
const near = (u, v) => u > -110 && u < 110 && v > 15 && v < 235;
// the blocks drawn better here: the two government buildings and their towers, each by the middle of it
const OURS = [[-66.8, 83.9], [-67.5, 42.9], [47.1, 81.4], [64.3, 38], [-37.3, 155.8], [32.8, 156.7], [43.2, 202.2], [6, 295.6]], ours = (u, v) => OURS.some(o => hyp(o[0] - u, o[1] - v) < 3.5);
const box = (p, n, k, ox, oz) => boxOf(p, n, k, ox, oz, uv);
// cuts the two squares out of one kind of ground. Its pieces are kept as steps from one corner to the next, so what is left is written out again the same way
const HOLES = [[-35.05, 20.45, 34.05, END + .05], [PO[0] - .05, 131.15, PO[1] + .05, PO[3] + .05], [-23.35, 240.2, 34.05, 253.3], [PO[0] - .05, 224, PO[1] + .05, 232.85], [-.15, 253.3, 5.15, 338.1]], cut = (s, ox, oz) => cutGround(s, ox, oz, HOLES, RULER);
export function trimSquares(k, d) { if (k !== '0_-1') return d; const ox = 0, oz = -1000, g = d.g;
  for (const c of Object.keys(g)) g[c] = cut(g[c], ox, oz); d.use = (d.use || []).map(([a, b, p]) => [a, b, cut(p, ox, oz)]).filter(q => q[2].length);
  d.bld = d.bld.filter(b => { const [u, v] = box(b.p, b.p.length, 10, ox, oz); return !ours(u, v); });
  { const t = []; for (let i = 0; i < d.trees.length; i += 2) { const [u, v] = uv(d.trees[i] / 10 + ox, d.trees[i + 1] / 10 + oz); if (!(u > -37 && u < 35 && v > 19 && v < 110) && !(u > -32 && u < 35 && v > 127 && v < 229) && !(u > -25 && u < 36 && v > 240 && v < 339)) t.push(d.trees[i], d.trees[i + 1]); } d.trees = t; }
  // the loop round the forecourt goes, and people get the real ways through: the three paths, the arcade, and down past the lawn. And somewhere to have lunch
  d.lines = d.lines.filter(l => { if (l.c || l.n) return true; const [u, v] = box(l.p, l.p.length, 10, 0, 0); return !near(u, v) || Math.abs(u) > 40 || v > 60; });
  const way = p => d.lines.push({ w: 24, o: 0, b: 0, a: 900001 + d.lines.length * 2, z: 900002 + d.lines.length * 2, c: 0, sq: 1, p: p.flatMap(q => xz(...q).map(t => Math.round(t * 10))) }); way([[.65, 59], [.65, 103]]); way([[-9, 59], [-23.6, 104]]); way([[10.4, 59], [25.8, 104]]); way([[-24, 53], [24, 53]]); way([[-15, 141], [-15, 221]]); way([[18.4, 141], [18.4, 196]]);
  for (const [u, v] of [[-6.5, 203], [10.2, 205], [3, 194]]) { const [x, z] = xz(u, v); d.picnic.push(Math.round((x - ox) * 10), Math.round((z - oz) * 10)); }
  return d; }
// from far off the map draws its tall buildings as plain boxes, and its footbridges stand on posts. These are drawn here instead
export const trimSquaresFar = ov => { ov.tall['0_-1'] = ov.tall['0_-1'].filter(t => { const [u, v] = box(t, t.length - 3, 10, 0, 0); return !ours(u, v); });
  ov.decks = ov.decks.filter(d => { if (!d.f || d.r) return true; const p = d.p; for (let i = 0; i < p.length; i += 3) { const [u, v] = uv(p[i] / 10, p[i + 1] / 10); if (!(u > -36 && u < 42 && v > 25.5 && v < 142)) return true; } return false; }); return ov; };

// ---------- the flame ----------
const fireM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: U.t, uN: U.n }, vertexShader: 'uniform float uT;varying vec2 q;void main(){q=uv;vec3 p=position;float s=uv.y*uv.y;p.x+=sin(uT*5.3+uv.y*4.+position.z*9.)*.10*s;p.z+=cos(uT*4.1+uv.y*3.)*.08*s;p.y*=.88+.14*sin(uT*7.7)+.08*sin(uT*12.1);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'uniform float uT,uN;varying vec2 q;void main(){float x=abs(q.x-.5)*2.,y=q.y,w=(1.-y)*(.35+.65*smoothstep(0.,.25,y))*.95,a=smoothstep(w+.001,w*.35,x)*smoothstep(.98,.86,y);vec3 c=mix(vec3(1.,.86,.45),vec3(1.,.36,.06),smoothstep(.1,.85,y+x*.4));gl_FragColor=vec4(c*a*(.75+.35*uN),1.);}' });

export function makeSquares(city, scene, mkCanvas, stad) {
  const raw = (u, v) => { const f = city.flat; city.flat = null; const y = city.ground(...xz(u, v)); city.flat = f; return y - F; }; setAnn(Array.from({ length: 15 }, (_, i) => raw(-35 + i * 5, 20.5)));
  const flat0 = city.flat; city.flat = (x, z) => { const f = flat0?.(x, z); if (f !== undefined) return f; if (x < 190 || x > 460 || z < -850 || z > -580) return; const [u, v] = uv(x, z);
    if (u > -35 && u < 34 && v > 20.5 && v < END) return F + (crypt(u, v) ? 0 : court(u, v) ? annY(u) : u < SIDE[0] || u > SIDE[1] ? (v < WALL ? annY(u) : 0) : floor(u, v)); if (u > PO[0] && u < PO[1] && v > PO[2] && v < PO[3]) { const y = postY(u, v); if (y !== undefined) return F + y; } };
  const G = (u, v) => city.ground(...xz(u, v)) - F;
  // B: what you see from miles off. D: small parts, for up close. Q: the rooms underneath, only when you could see in
  const S = squareKit(city, RULER, (u, v) => v > 137 && hallAt(u, v) ? surf(u, v) - .5 : undefined), { B, D: D1, over, keep, solids, cards, trees, lawns, WAIT, up, rect } = S, B2 = new Kit(A), B3 = new Kit(A), D2 = new Kit(A), D3 = new Kit(A), Q = new Kit(A);
  const kit = { ...S, uvOf: uv, G, Q, extra: new Kit(A), leafy: new Mesher(), S: S0, lerp, raw };
  const anz = buildAnzac(kit); { const t = kit.leafy; S.D = D2; S.B = B2; kit.leafy = new Mesher(); kit.soft = [[D1, t], [D2, kit.leafy]]; } const po = buildPost({ ...kit, ...anz, B: B2, D: D2 }); const last = { ...kit, B: B3, D: D3, leafy: new Mesher() }, gpo = buildGPO(last); kit.soft.push([D3, last.leafy]);

  // ---------- put it all in the world ----------
  for (const [D, L] of kit.soft) addLeaves(D, L);
  const root = new THREE.Group(); root.position.set(X, F, Z); root.rotation.y = -A; scene.add(root); const [body, body2, body3, fine, fine2, fine3, under] = [B, B2, B3, D1, D2, D3, Q].map(M => { const q = new THREE.Mesh(M.build(), squareMat); q.receiveShadow = true; root.add(q); return q; }); const bodies = [body, body2, body3]; for (const q of bodies) q.castShadow = true; const wreaths = new THREE.Mesh(kit.extra.build(), squareMat); root.add(wreaths);
  // the grass is the same grass as everywhere else
  const lawn = (() => { const P = [], N = [], KK = [], I = [], k = C(0x74a43c); for (const [p, y] of lawns.flatMap(([p, y]) => [58, 143, 166, 183.5].reduce((L, k) => L.flatMap(q => [half(q, 1, k, 1), half(q, 1, k, -1)].filter(w => w)), [p]).map(q => [q, y]))) { const o = P.length / 3; for (const [u, v] of p) { const [x, z] = xz(u, v); P.push(x, F + y(u, v), z); N.push(...(q => [q[0] * cA - q[2] * sA, q[1], q[0] * sA + q[2] * cA])(up)); KK.push(k.r, k.g, k.b); } for (const t of THREE.ShapeUtils.triangulateShape(p.map(q => new THREE.Vector2(...q)), [])) I.push(o + t[0], o + t[1], o + t[2]); } const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['color', KK, 3], ['aK', new Array(P.length / 3).fill(2), 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [I[i], I[i + 1], I[i + 2]].map(j => j * 3), w = (P[b + 2] - P[a + 2]) * (P[c] - P[a]) - (P[b] - P[a]) * (P[c + 2] - P[a + 2]); if (w < 0) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]]; } g.setIndex(I); const q = new THREE.Mesh(g, city.gmat); q.receiveShadow = true; scene.add(q); return q; })();
  const cv = mkCanvas(1024, 1024), g2 = cv.getContext('2d'); paintAnzac(g2); paintPost(g2); paintGPO(g2); const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; const ART = { ...AART, ...POST.art, ...GPART };
  const signs = [0, 1].map(h => { const q = signMesh(cards, ART, map, h); (h ? under : root).add(q); return q; });
  // flags on the four poles at Ann Street, and the flame
  const flags = [...anz.flags, ...last.gflags].map((f, i) => { const q = flagMesh(f, i, ART, map); root.add(q); return q; });
  // the post office clock tells the real time in Brisbane
  const hands = [[.4, .075, .085], [.66, .05, .1]].map(([l, w, o]) => { const g = new THREE.BoxGeometry(w, l * 1.2, .02); g.translate(0, l * .45, 0); const q = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x161514 })); q.position.set(last.clock[0], last.clock[1], last.clock[2] - o + .05); root.add(q); return q; });
  const fire = (() => { const M = []; for (let i = 0; i < 3; i++) { const g = new THREE.PlaneGeometry(.62, 1.05, 4, 7); g.translate(0, .5, 0); const q = new THREE.Mesh(g, fireM); q.rotation.y = i * Math.PI / 3; q.position.set(S0[0], anz.fire, S0[1]); root.add(q); M.push(q); } return M; })();
  const grove = plantAll(scene, lo => { class M extends Mesher { lo = lo; } return { ...anz.plants(M), ...po.plants(M) }; }, trees, RULER);
  // the locals of Post Office Square. There is one in nearly every photo of the place
  const bg = ibisGeo(false), bm = lam(), mob = po.ibis.map(([u, v, a]) => { const m = new THREE.Mesh(bg, bm), [x, z] = xz(u, v); m.position.set(x, F + po.top(u, v), z); m.rotation.y = a; m.castShadow = true; scene.add(m); return m; });

  // ---------- the rest of the game needs to know ----------
  const inBox = (u, v) => u > -40 && u < 42 && v > 18 && v < 340, sq = (u, v) => u > -36 && u < 34.4 && v > 20.4 && v < 108 || u > -18 && u < 25 && v > 130 && v < 225;
  const hit = (x, z, e) => { const [u, v] = uv(x, z); if (!inBox(u, v)) return false; for (const r of keep) if (u > r[0] - e && u < r[2] + e && v > r[1] - e && v < r[3] + e) return true; return false; };
  const { has: h0, ceil: c0, tick: t0 } = stad; stad.has = (x, z, e = 0) => h0(x, z, e) || hit(x, z, e);
  stad.ceil = (x, z, y) => { let c = c0(x, z, y); const [u, v] = uv(x, z); if (!inBox(u, v)) return c; const w = y - F; for (const [t, b] of over) if (t(u, v)) { const h = b(u, v); if (w < h) c = Math.min(c, F + h - 1.3); } return c; };
  // no backyard cricket on a memorial, or on somebody's lunch
  const court0 = city.court; city.court = (x, z) => sq(...uv(x, z)) || court0?.(x, z);
  const down = (u, v, h) => h < 3.4 && crypt(u, v) || po.inside(u, v, h), E = { root, body, bodies, fine, fine2, fine3, under, hands, lawn, signs, flags, fire, grove, mob, wreaths, over, keep, solids, trees, uv, xz, F, G, waiting: WAIT, pathY, floor, annY, crypt, po, anz, inside: (x, z, y) => down(...uv(x, z), y - F), gpo, tris: [body, body2, body3, fine, fine2, fine3, under].map(q => q.geometry.index.count / 3) };
  stad.tick = (x, y, z) => { t0(x, y, z); const [u, v] = uv(x, z), h = y - F, d = hyp(Math.max(0, Math.abs(u) - 34), Math.max(0, 22 - v, v - 338), Math.max(0, h - 30)), t = U.t.value; for (const q of bodies) q.visible = d < 3400; lawn.visible = d < 900; fine.visible = hyp(Math.max(0, Math.abs(u) - 34), Math.max(0, 22 - v, v - 108), Math.max(0, h - 20)) < 105; fine2.visible = hyp(Math.max(0, Math.abs(u - 3) - 28), Math.max(0, 130 - v, v - 224), Math.max(0, h - 20)) < 105; fine3.visible = hyp(Math.max(0, Math.abs(u - 5) - 29), Math.max(0, 242 - v, v - 338), Math.max(0, h - 14)) < 95; { const w = hyp(u - 20, v - 253, h - 14) < 160; for (const q of hands) q.visible = w; if (w) { const q = today().h; hands[0].rotation.z = q / 6 * Math.PI; hands[1].rotation.z = q % 1 * Math.PI * 2; } } signs[0].visible = d < 420; grove.see(x, z, d < 1300); for (const q of flags) q.visible = d < 600; for (const q of fire) q.visible = d < 320; under.visible = down(u, v, h) || po.peek(u, v, h) || h < 9 && (v > 42 && v < 78 && Math.abs(u) < 26 || v > 100 && v < 142 && Math.abs(u) < 40);
    for (const s of [...signs, ...flags]) s.material.color.setScalar(1 - U.n.value * .3); mob.forEach((m, i) => { m.visible = d < 200; if (m.visible) { const s = Math.sin(t * (.9 + i * .27) + i * 2.1); m.rotation.x = s > .2 ? Math.min(.62, (s - .2) * 1.6) : 0; } }); { const q = today(); wreaths.visible = d < 200 && (q.m === 4 && q.d === 25 || q.m === 11 && q.d === 11); } };   // on Anzac Day and Remembrance Day the steps are covered in them
  E.wait = waiters(WAIT, RULER, [0, 170], 240);
  return E;
}
