// Which tree grows where, and what it's doing this month. Gums in the bush, figs and jacarandas in the old parks, one kind to a street because the council planted
// them that way, a mango or a frangipani in the yard. The jacarandas come out in October and the poincianas for Christmas, going by the calendar on the phone.
import * as THREE from 'three';
const C = h => new THREE.Color(h), MONTH = new Date().getMonth();
export const JAC = [8, 9, 10].includes(MONTH), POIN = [10, 11, 0, 1].includes(MONTH), MANGO = [10, 11, 0].includes(MONTH);
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const choose = (r, T) => { let s = 0; for (const [k, w] of T) if ((s += w) > r) return k; return T[0][0]; };
// what the rough map says is there: 1 bush, 2 park or grass, 5 houses, 4 city and works, 0 and 3 water
export const lie = (city, x, z) => { const a = Math.floor(x / 1000), b = Math.floor(z / 1000); for (const p of city.pieces) { const f = p.ov.far[a + '_' + b]; if (f) return f[Math.round((z - b * 1000) / 62.5) * 17 + Math.round((x - a * 1000) / 62.5)]; } return -1; };
const TOWN = [['fig', .34], ['palm', .24], ['jac', .24], ['poin', .10], ['gum', .08]], BUSH = [['gum', .88], ['fig', .07], ['palm', .05]], PARK = [['fig', .27], ['gum', .33], ['jac', .18], ['poin', .13], ['palm', .09]], INNER = [['jac', .27], ['poin', .18], ['mango', .17], ['palm', .15], ['fig', .10], ['gum', .13]], OUTER = [['gum', .40], ['jac', .11], ['mango', .15], ['palm', .13], ['poin', .13], ['fig', .08]];
// New Farm Park and the uni at St Lucia are where you go to see the jacarandas
const JACS = [[2687, -468, 330], [-1010, 2660, 480]], UNI = [['jac', .5], ['gum', .2], ['fig', .16], ['poin', .08], ['palm', .06]];
export function treeAt(city, x, z, r) { if (JACS.some(j => Math.hypot(x - j[0], z - j[1]) < j[2])) return choose(r, UNI); const k = lie(city, x, z), d = Math.hypot(x, z); return choose(r, d < 1300 ? TOWN : k === 1 ? BUSH : k === 2 ? PARK : d < 4800 ? INNER : OUTER); }
// a street's own trees, the same kind for a couple of hundred metres
export const avenue = (city, x, z) => { const r = hash(Math.floor(x / 230), Math.floor(z / 230)), d = Math.hypot(x, z); return choose(r, d < 1300 ? [['fig', .5], ['palm', .3], ['jac', .2]] : d < 4800 ? [['jac', .32], ['poin', .24], ['fig', .2], ['palm', .1], ['gum', .14]] : [['gum', .42], ['poin', .2], ['jac', .2], ['fig', .08], ['palm', .1]]); };
export const farTree = { fig: C(0x4a7c33), poin: C(POIN ? 0xd8502e : 0x6f9a3e), palm: C(0x5a8f3a), gum: C(0x7f9c62), jac: C(JAC ? 0x9a7ddb : 0x7fa24a), mango: C(0x35602a), frang: C(0x7f9f58) };

export function shapes(mk, blob, taper, ell) {
  const BK = C(0x7a5c45), GREY = C(0x9b8f80);
  // out of season a poinciana is a wide, flat, ferny umbrella
  if (!POIN) mk('poin', M => { M.beam([0, 0, 0], [.3, 2.4, .1], .42, BK, 6); for (let i = 0; i < 5; i++) { const a = i * 1.26 + .3; M.beam([.3, 2.3, .1], [Math.sin(a) * 2.3, 3.8, Math.cos(a) * 2.3], .16, BK, 4); blob(M, Math.sin(a) * 2.2, 4.1 + (i % 2) * .25, Math.cos(a) * 2.2, 1.9, .72, 1.9, C([0x6f9a3e, 0x7aa646, 0x5f8c36, 0x6b963c, 0x77a244][i])); } blob(M, 0, 4.6, 0, 2.0, .75, 2.0, C(0x78a445)); });
  mk('jac', M => { M.beam([0, 0, 0], [.1, 2.2, 0], .36, GREY, 6); const c = JAC ? [0x8f74d8, 0xa089e4, 0x8468cc, 0xab96ea, 0x967cde, 0x8c70d4] : [0x7fa24a, 0x8aae55, 0x739642, 0x86a950, 0x7a9d46, 0x90b35c]; for (let i = 0; i < 5; i++) { const a = i * 1.2566 + .5, r = 1.9 + (i % 2) * .5, y = 4.6 + (i * 7 % 5) * .42; M.beam([.1, 2.1, 0], [Math.sin(a) * r * .55, y - 1.3, Math.cos(a) * r * .55], .19, GREY, 4); M.beam([Math.sin(a) * r * .55, y - 1.3, Math.cos(a) * r * .55], [Math.sin(a) * r, y, Math.cos(a) * r], .1, GREY, 4); blob(M, Math.sin(a) * r, y + .2, Math.cos(a) * r, 1.55, 1.0, 1.55, C(c[i])); } blob(M, .1, 6.4, 0, 1.8, 1.05, 1.8, C(c[5])); });
  // a mango tree is a dark, solid dome, and in summer it hangs with fruit the bats get to first
  mk('mango', M => { M.beam([0, 0, 0], [0, 2, 0], .5, BK, 6); const g = [0x2f5a26, 0x35632a, 0x2a5122, 0x3b6b2e]; for (let i = 0; i < 4; i++) { const a = i * 1.571 + .4; blob(M, Math.sin(a) * 1.35, 3.3, Math.cos(a) * 1.35, 1.8, 1.55, 1.8, C(g[i]), i % 2); } blob(M, 0, 4.5, 0, 1.9, 1.35, 1.9, C(0x3f7030)); if (MANGO) for (let i = 0; i < 14; i++) { const a = i * 2.4, y = 2.25 + (i * 5 % 7) * .24; let r = 0; for (let j = 0; j < 4; j++) { const b = j * 1.571 + .4 - a, u = 1.35 * Math.cos(b), v = 1.35 * Math.sin(b), q = 1 - ((y - 3.3) / 1.55) ** 2 - (v / 1.8) ** 2; if (q > 0) r = Math.max(r, u + 1.8 * Math.sqrt(q)); } r *= .87; ell(M, Math.sin(a) * r, y, Math.cos(a) * r, .11, .15, .11, C(i % 3 ? 0xf0a02c : 0xe2622a), 5, 3); } });
  mk('frang', M => { for (let i = 0; i < 4; i++) { const a = i * 1.571 + .3, s = Math.sin(a), c = Math.cos(a); M.beam([0, 0, 0], [s * .5, 1.1, c * .5], .16, GREY, 5); for (const u of [-.5, .5]) { const S = Math.sin(a + u) * 1.15, K = Math.cos(a + u) * 1.15, y = 1.95 + (i % 2) * .2; M.beam([s * .5, 1.05, c * .5], [S, y, K], .09, GREY, 4); blob(M, S, y + .12, K, .55, .3, .55, C(i % 2 ? 0x5f8f3c : 0x6a9a44), 0); for (let j = 0; j < 3; j++) { const t = j * 2.1 + i; const X = S + Math.sin(t) * .28, Z = K + Math.cos(t) * .28, Y = y + .42; M.quad([X - .09, Y, Z - .09], [X - .09, Y, Z + .09], [X + .09, Y, Z + .09], [X + .09, Y, Z - .09], C(0xfff3d0)); } } } });
  for (const k of ['jac', 'mango', 'frang']) mk.tree(k);
}

// a carpet of petals under whatever's in flower
export function petals(inst, NOISE) {
  const g = new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2), m = new THREE.MeshLambertMaterial({ color: 0xffffff, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position.xz;vP=(instanceMatrix*vec4(position,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vQ;varying vec3 vP;\n${NOISE}`).replace('#include <color_fragment>', '#include <color_fragment>\n{float r=length(vQ),d=length(vViewPosition),z=d>28.?4.:7.;vec2 u=vP.xz*z,q=floor(u),e=vec2(h21(q+3.),h21(q+19.)),f=fract(u)-.5-(e-.5)*.4;float h=h21(q),a=h21(q+11.)*6.283,k=.30+.16*e.x;vec2 g=vec2(f.x*cos(a)+f.y*sin(a),f.y*cos(a)-f.x*sin(a))/vec2(k,k*.55);if(h>(1.-r*r)*.72||dot(g,g)>1.||d>75.)discard;diffuseColor.rgb*=.78+.44*h21(q+7.);}'); };
  const q = inst(g, m, 120, false); q.receiveShadow = true; return q;
}
