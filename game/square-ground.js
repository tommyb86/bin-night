// The ruler, the levels and the names of the materials for Anzac Square and Post Office Square (squares.js puts them together).
// It shares Central Station's ruler: u runs along Ann Street towards Creek Street, v runs away from the station towards Queen Street, 0,0 is under the station clock. y is up from F, the floor of Anzac Square.
import * as THREE from 'three';

export const X = 218.82, Z = -823.38, A = -.70008, F = 24.6, C = h => new THREE.Color(h), hyp = Math.hypot, cA = Math.cos(A), sA = Math.sin(A), xz = (u, v) => [X + u * cA - v * sA, Z + u * sA + v * cA], uv = (x, z) => [(x - X) * cA + (z - Z) * sA, (z - Z) * cA - (x - X) * sA];
export const K = { plain: 0, stone: 1, slabs: 2, column: 3, check: 4, office: 5, shade: 6, ribs: 7, grid: 8, bars: 9, lamp: 10, water: 11, steps: 12, names: 13, agg: 14, shop: 15, tile: 16, ceil: 17, leaf: 18, bronze: 19, star: 20, drum: 21, inside: 22, lit: 23, border: 24, louvre: 25, conc: 26, flood: 27, sky: 28, mulch: 29, paving: 30, glow: 31, trays: 32, needles: 33 };

// ---------- the ground ----------
// The shrine's middle, how high Ann Street is over the square, and the round room under it
export const S0 = [.1, 38.4], H0 = 4, FC = 11.9, WALL = 28.7, CRYPT = 5.05, SIDE = [-28.2, 29.4], END = 106.6, LAND = 2.6;
export const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
const ANN = []; export const setAnn = a => ANN.push(...a), annY = u => { const t = Math.max(0, Math.min(13.99, (u + 35) / 5)), i = Math.floor(t); return ANN[i] + (ANN[i + 1] - ANN[i]) * (t - i); };   // the footpath's own fall along Ann Street
// the forecourt up at Ann Street, with its rounded corners, and the crypt with the short passage that leads to it
export const court = (u, v) => { const a = Math.abs(u - S0[0]); return v < WALL || a < FC && v < S0[1] || a >= FC && hyp(a - FC, v - WALL) < 3.2; }, crypt = (u, v) => hyp(u - S0[0], v - S0[1]) < CRYPT + .1 || Math.abs(u - S0[0]) < 2.05 && v > 42 && v < 48.7;
// the square falls a touch towards the shrine. At Adelaide Street the middle path goes down four steps and the side paths run out level
export const floor = (u, v) => { const g = lerp(0, .95, (v - 58) / 46.5), e = Math.abs(u - .65); if (e < 3.1 && v > 104.4) return .95 - .115 * Math.min(4, 1 + Math.floor((v - 104.4) / .42)); return e > 17 && v > 98 ? lerp(g, .5, (v - 98) / 8.6) : g; };
// Post Office Square: a promenade level with the bridges, three curved steps up to a lawn, a round court with a skylight, and a second lawn down to Queen Street, which the game's hills put lower than Adelaide Street
export const PO = [-17.3, 24.2, 130.4, 224], PT = 4.3, RING = [2.1, 174.7], RY = 1.56, ARC = [2.1, 126.3], pathY = v => PT - Math.max(0, Math.min(86, v - 138)) * .0747, lawnA = v => lerp(PT + .36, RY + .36, (v - 143) / 23), lawnB = v => lerp(RY - .36, pathY(216), (v - 183.5) / 32.5);
export const EDGE = [-10.9, 14.4], surf = (u, v) => { const r = hyp(u - ARC[0], v - ARC[1]); if (v < 138 && (u < EDGE[0] || u > EDGE[1]) || r < 15.5) return PT; if (u < EDGE[0] || u > EDGE[1]) return pathY(v); if (r < 16.7) return PT + .12 * Math.ceil((r - 15.5) / .4); const q = hyp(u - RING[0], v - RING[1]), s = .12 * Math.ceil((q - 7.5) / .4); if (q < 7.5) return RY; if (v > 172 && v < 177.4) return lerp(RY, pathY(v), (Math.abs(u - RING[0]) - 7.5) / 4); return v < 174 ? q < 8.7 ? RY + s : lawnA(v) : q < 8.7 ? RY - s : v < 216 ? lawnB(v) : pathY(v); };
// the rooms under it: a porch on Adelaide Street, a way in, stairs down, the food court, and the way through to Queen Street with its own stairs. Each is u, v, u, v, its floor, and the floor at the far end if it falls or climbs
export const DEEP = -2.5, HALL = [[-17.3, 131.2, 24.2, 137, -.25], [-3, 137, 7.2, 150, -.25], [-3, 150, 7.2, 155, -.25, DEEP], [-12, 155, 22.8, 186, DEEP], [19.6, 186, 22.6, 199.5, DEEP], [19.6, 199.5, 22.6, 204.7, DEEP, pathY(204.7)]];
export const hallAt = (u, v) => { for (const h of HALL) if (u > h[0] && u < h[2] && v > h[1] && v < h[3]) return h; }, postY = (u, v) => { const h = hallAt(u, v); if (h) return h[5] === undefined ? h[4] : lerp(h[4], h[5], Math.ceil((v - h[1]) / (h[3] - h[1]) * 12) / 12); if (v >= 137) return surf(u, v); };
