// A pretend sound engine. It notes every sound that starts and how loud, and can play dead the way an iPhone's does.
import { clock } from './clock.mjs';
export function pretendSound(page) {
  const S = { engines: [], started: [] };
  const param = v => { const p = { value: v, top: 0, setTargetAtTime(v) { p.value = v; }, setValueAtTime(v) { p.top = Math.max(p.top, v); }, linearRampToValueAtTime(v) { p.top = Math.max(p.top, v); }, exponentialRampToValueAtTime(v) { if (!(v > 0)) throw new Error('a sound fades to nothing with exponentialRampToValueAtTime, which browsers refuse'); p.top = Math.max(p.top, v); }, cancelScheduledValues() {} }; return p; };
  globalThis.AudioContext = class {
    constructor() { this.state = 'running'; this.dead = false; this.born = clock.now(); this.sampleRate = 100; this.destination = {}; this.gains = []; S.engines.push(this); }
    get currentTime() { return this.dead ? 1 : 1 + (clock.now() - this.born) / 1000; }
    node(kind) { const E = this, n = new Proxy({ kind }, { get: (t, k) => k === 'connect' ? x => { t.to = x; return x; } : k === 'disconnect' ? () => {} : k === 'start' ? () => { S.started.push({ at: clock.now(), kind, by: S.now, n, E }); } : k === 'stop' ? () => {} : k === 'getChannelData' ? () => new Float32Array(200) : k in t ? t[k] : typeof k === 'string' ? t[k] = param(1) : undefined, set: (t, k, v) => { t[k] = v; return true; } }); if (kind === 'gain') this.gains.push(n); return n; }
    createGain() { return this.node('gain'); } createBuffer() { return { getChannelData: () => new Float32Array(200) }; } createBufferSource() { return this.node('noise'); } createOscillator() { return this.node('tone'); } createBiquadFilter() { return this.node('filter'); } createDynamicsCompressor() { return this.node('squeeze'); } createDelay() { return this.node('delay'); } createWaveShaper() { return this.node('shape'); } createStereoPanner() { return this.node('pan'); } createConvolver() { return this.node('room'); }
    resume() { if (!this.dead && this.state !== 'closed') this.state = 'running'; return Promise.resolve(); } suspend() { this.state = 'suspended'; return Promise.resolve(); } close() { this.state = 'closed'; return Promise.resolve(); }
  };
  S.open = () => S.engines.filter(e => e.state !== 'closed'); S.engine = () => S.engines.at(-1); S.volume = () => S.engine().gains[0].gain.value; S.alive = () => S.open().length === 1 && S.engine().state === 'running' && !S.engine().dead;
  page.sound = S; return S;
}
