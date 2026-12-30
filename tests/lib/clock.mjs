// One clock and one bag of random numbers, both under our control, so a test does the same thing every time it runs.
// The game sees Date.now, performance.now, setTimeout and Math.random as usual. None of them move unless a test moves them.
const START = Date.UTC(2026, 11, 30, 3, 13);      // 13 minutes past the hour: Tall Story lands on the hour and the half hour, and has just left
let now = 0, day = START, timers = [], n = 0, bag = 1;
export const clock = {
  now: () => now,
  forward(ms) { const end = now + ms; for (;;) { timers.sort((a, b) => a.at - b.at || a.n - b.n); const t = timers[0]; if (!t || t.at > end) break; timers.shift(); day += Math.max(0, t.at - now); now = Math.max(now, t.at); t.f(...t.a); } day += end - now; now = end; },
  nextTimer: () => timers.length ? Math.min(...timers.map(t => t.at)) : null,
  // move the calendar without playing: "they came back the next day"
  skip(ms) { day += ms; },
  setDay(ms) { day = ms; }, day: () => day, START,
};
export const reseed = seed => { bag = seed >>> 0 || 1; };
export const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
// mulberry32
const random = () => { bag = bag + 0x6D2B79F5 | 0; let t = Math.imul(bag ^ bag >>> 15, 1 | bag); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const real = { setTimeout: globalThis.setTimeout, setImmediate: globalThis.setImmediate, clearTimeout: globalThis.clearTimeout, now: performance.now.bind(performance), random: Math.random };
export function takeOver() {
  Math.random = random; Date.now = () => Math.round(day);
  Object.defineProperty(globalThis, 'performance', { value: { now: () => now }, configurable: true, writable: true });
  globalThis.setTimeout = (f, ms = 0, ...a) => { timers.push({ at: now + (+ms || 0), n: ++n, f, a }); return n; };
  globalThis.clearTimeout = k => { timers = timers.filter(t => t.n !== k); };
  globalThis.setInterval = () => { throw new Error('the game started using setInterval: teach lib/clock.mjs about it'); };
}
