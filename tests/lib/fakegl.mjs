// A graphics card made of cardboard. three.js draws to it, nothing appears, and it is the same on every machine.
// It says it is WebGL 2, like a phone. three.js still counts what it was asked to draw, so drawing cost can be checked.
// It can't tell you whether a shader compiles or what a thing looks like: checks/real-browser.mjs does that.
export function fakeGL(w, h) {
  class WebGL2RenderingContext {} globalThis.WebGL2RenderingContext = WebGL2RenderingContext;
  const ids = new Map(); let next = 0x10000;
  const id = k => { if (!ids.has(k)) { ids.set(k, next); next += 64; } return ids.get(k); };       // room for TEXTURE0 + 5 and friends
  const say = { VERSION: 'WebGL 2.0 (cardboard)', SHADING_LANGUAGE_VERSION: 'WebGL GLSL ES 3.00', VENDOR: 'x', RENDERER: 'x', MAX_TEXTURE_SIZE: 8192, MAX_CUBE_MAP_TEXTURE_SIZE: 8192, MAX_TEXTURE_IMAGE_UNITS: 16, MAX_VERTEX_TEXTURE_IMAGE_UNITS: 16, MAX_COMBINED_TEXTURE_IMAGE_UNITS: 32, MAX_VERTEX_ATTRIBS: 16, MAX_VERTEX_UNIFORM_VECTORS: 1024, MAX_FRAGMENT_UNIFORM_VECTORS: 1024, MAX_VARYING_VECTORS: 30, MAX_SAMPLES: 4 };
  const does = {
    getContextAttributes: () => ({ alpha: false, antialias: true, depth: true, stencil: false }), getExtension: () => ({}), getSupportedExtensions: () => [], isContextLost: () => false, getError: () => 0,
    getParameter: p => { for (const [k, v] of ids) if (v === p) return k in say ? say[k] : /BOX|VIEWPORT/.test(k) ? new Int32Array([0, 0, w, h]) : 0; return 0; },
    getShaderPrecisionFormat: () => ({ precision: 23, rangeMin: 127, rangeMax: 127 }), getShaderInfoLog: () => '', getProgramInfoLog: () => '', getShaderParameter: () => true,
    getProgramParameter: (_, p) => p === id('LINK_STATUS') ? true : 0, getUniformLocation: () => ({}), getAttribLocation: () => -1, checkFramebufferStatus: () => id('FRAMEBUFFER_COMPLETE'), drawingBufferWidth: w, drawingBufferHeight: h,
  };
  return new Proxy(new WebGL2RenderingContext(), {
    get: (o, k) => { if (Object.hasOwn(does, k)) return does[k]; if (k in o) return o[k]; if (typeof k !== 'string') return undefined; if (/^[A-Z0-9_]+$/.test(k)) return id(k); if (/^create/.test(k)) return () => ({}); return () => {}; },
    set: (o, k, v) => { o[k] = v; return true; },
  });
}
