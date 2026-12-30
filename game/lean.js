// Drawing less without it showing: a plainer copy of a shape for when it's far off, batches that hand over from one to the other,
// and batches that only throw a shadow where a shadow can be seen.
import * as THREE from 'three';

// the same shape with every corner that falls in the same little cube, on the same coloured part, melted into one
export function plain(g, cell) {
  const at = Object.entries(g.attributes), P = g.attributes.position, K = g.attributes.color, N = g.attributes.normal, split = at.filter(([n]) => n === 'aP' || n === 'aR').map(a => a[1]), to = new Map(), map = [], sum = [], n = [];
  for (let i = 0; i < P.count; i++) {
    const q = v => Math.round(v / cell), k = [q(P.getX(i)), q(P.getY(i)), q(P.getZ(i)), K ? (K.getX(i) * 6 | 0) * 49 + (K.getY(i) * 6 | 0) * 7 + (K.getZ(i) * 6 | 0) : 0, ...split.map(a => a.getX(i))].join();
    let j = to.get(k); if (j === undefined) { to.set(k, j = n.length); n.push(0); sum.push(at.map(([, a]) => new Array(a.itemSize).fill(0))); } map.push(j); n[j]++;
    at.forEach(([, a], s) => { for (let c = 0; c < a.itemSize; c++) sum[j][s][c] += a.getComponent(i, c); });
  }
  const out = new THREE.BufferGeometry(), v = new THREE.Vector3(), ix = [], done = new Set(), src = g.index ? g.index.array : P.array.map((_, i) => i).slice(0, P.count);
  at.forEach(([name, a], s) => out.setAttribute(name, new THREE.Float32BufferAttribute(sum.flatMap((r, j) => { const m = r[s].map(x => x / n[j]); return name === 'normal' ? v.fromArray(m).normalize().toArray() : m; }), a.itemSize)));
  for (let i = 0; i < src.length; i += 3) { const a = map[src[i]], b = map[src[i + 1]], c = map[src[i + 2]]; if (a === b || b === c || a === c) continue; const r = Math.min(a, b, c), k = r === a ? [a, b, c] : r === b ? [b, c, a] : [c, a, b], s = k.join(); if (!done.has(s)) { done.add(s); ix.push(...k); } }
  out.setIndex(ix); return out;
}

// a batch whose nearest copies come first: only the first `cast` of them are drawn into the shadow map
export function shade(q) {
  let all = 0; q.cast = 1e9;
  q.onBeforeShadow = () => { all = q.count; q.count = Math.min(all, q.cast); }; q.onAfterShadow = () => { q.count = all; }; return q;
}

// a tree so far off that eight sides will do, the size and colour of the one it stands in for
export function tuft(g) { g.computeBoundingBox(); const b = g.boundingBox, o = new THREE.OctahedronGeometry(1, 0), P = o.attributes.position, h = b.max.y - b.min.y, y = b.min.y + h * .58, C = g.attributes.color, out = new THREE.BufferGeometry(), n = P.count, K = new Float32Array(n * 3), N = new Float32Array(n * 3), v = new THREE.Vector3(); let top = 0; for (let i = 1; i < C.count; i++) if (g.attributes.position.getY(i) > g.attributes.position.getY(top)) top = i;
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i); v.toArray(N, i * 3); P.setXYZ(i, v.x * (b.max.x - b.min.x) * .54, y + v.y * h * .46, v.z * (b.max.z - b.min.z) * .54); K.set([C.getX(top), C.getY(top), C.getZ(top)], i * 3); }
  out.setAttribute('position', P); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); out.setAttribute('color', new THREE.BufferAttribute(K, 3)); out.setIndex([...Array(n).keys()]); return out; }
