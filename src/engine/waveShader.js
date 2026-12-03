// 240Hz-optimized WebGL2 PS4 Orbis OS Wave Background Engine
// Single fullscreen triangle draw call (~0.25ms GPU time), zero per-frame GC allocations,
// automatic 2D Canvas fallback, and automatic pause when games are active.

const VERT_SRC = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](
  vec2(-1.0, -1.0),
  vec2( 3.0, -1.0),
  vec2(-1.0,  3.0)
);
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uRes;
uniform float uTime;
uniform float uFuncShift; // 0.0 = Home row, 1.0 = Function row (camera rises)
uniform float uMode;      // 0 = Flow, 1 = Dual, 2 = Particle
uniform vec3 uColorTop;
uniform vec3 uColorMid;
uniform vec3 uColorBot;
uniform vec3 uRibbonA;
uniform vec3 uRibbonB;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

// Smooth silk ribbon wave inspired by PS4 Orbis Flow
float silkWave(vec2 uv, float t, float freq, float amp, float yOff, float thickness) {
  float x = uv.x;
  float y = yOff
    + sin(x * freq + t * 0.65) * amp
    + sin(x * (freq * 1.73) - t * 0.42 + 1.4) * (amp * 0.48)
    + cos(x * (freq * 0.61) + t * 0.31) * (amp * 0.35);
  float d = abs(uv.y - y);
  return exp(-d * thickness);
}

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / max(uRes.y, 1.0);

  // Subtle camera vertical shift when switching between Content Row & Function Row
  vec2 p = uv;
  p.y -= uFuncShift * 0.14;

  // Base vertical gradient
  vec3 col = mix(uColorBot, uColorMid, smoothstep(0.0, 0.58, p.y));
  col = mix(col, uColorTop, smoothstep(0.45, 1.08, p.y));

  // Subtle radial studio light in upper-center
  vec2 lightPos = vec2(0.5 + sin(uTime * 0.12) * 0.08, 0.72 - uFuncShift * 0.08);
  vec2 lp = (uv - lightPos) * vec2(aspect, 1.0);
  float radial = exp(-dot(lp, lp) * 2.1);
  col += uRibbonA * radial * 0.24;

  float t = uTime;

  if (uMode < 0.5) {
    // FLOW MODE: Iconic layered PS4 Orbis translucent silk waves
    float w1 = silkWave(p, t * 0.90, 2.35, 0.11, 0.46, 11.0);
    float w2 = silkWave(p, t * 1.12 + 2.1, 3.10, 0.085, 0.41, 15.0);
    float w3 = silkWave(p, t * 0.72 + 4.3, 1.85, 0.135, 0.53, 8.5);
    float w4 = silkWave(p, t * 1.35 + 1.2, 4.20, 0.055, 0.44, 24.0);

    // Specular crest highlight along primary ribbon
    float crest = smoothstep(0.52, 0.99, w2) * 0.45 + smoothstep(0.65, 1.0, w4) * 0.35;

    col += uRibbonA * (w1 * 0.34 + w3 * 0.26);
    col += uRibbonB * (w2 * 0.38 + w4 * 0.22);
    col += vec3(0.85, 0.94, 1.0) * crest * 0.32;
  } else if (uMode < 1.5) {
    // DUAL MODE: Counter-flowing dual-tone silk waves
    float w1 = silkWave(p, t * 1.05, 2.6, 0.13, 0.50, 9.5);
    float w2 = silkWave(vec2(1.0 - p.x, p.y), t * 0.92 + 1.7, 2.9, 0.12, 0.46, 11.0);
    float w3 = silkWave(p, t * 1.4 + 3.1, 3.8, 0.07, 0.48, 20.0);

    col += uRibbonA * (w1 * 0.46 + w3 * 0.22);
    col += uRibbonB * (w2 * 0.46);
    col += vec3(1.0) * pow(w1 * w2, 1.4) * 0.42;
  } else {
    // PARTICLE MODE: Subtle deep wave + crisp drifting bokeh stars
    float w1 = silkWave(p, t * 0.65, 2.0, 0.10, 0.48, 7.5);
    col += uRibbonA * w1 * 0.24;
  }

  // Drifting micro-particles (PS4 ambient motes) — ultra-fast grid cell hash
  float particleDensity = uMode > 1.5 ? 2.2 : 1.0;
  vec2 gridUv = vec2(uv.x * aspect, uv.y - uFuncShift * 0.1) * (10.0 * particleDensity);
  gridUv.x -= t * 0.28;
  gridUv.y += sin(gridUv.x * 0.35 + t * 0.2) * 0.4;

  vec2 gv = fract(gridUv) - 0.5;
  vec2 id = floor(gridUv);
  float rnd = hash21(id);

  if (rnd > (uMode > 1.5 ? 0.55 : 0.78)) {
    vec2 offset = vec2(hash21(id + 13.7) - 0.5, hash21(id + 29.1) - 0.5) * 0.58;
    float d = length(gv - offset);
    float twinkle = 0.55 + 0.45 * sin(t * (1.5 + rnd * 3.0) + rnd * 19.0);
    float radius = mix(0.035, 0.095, fract(rnd * 17.3));
    float mote = smoothstep(radius, 0.0, d) * twinkle;
    col += mix(uRibbonB, vec3(1.0), 0.65) * mote * (uMode > 1.5 ? 0.82 : 0.42);
  }

  // Gentle vignette to frame UI elements cleanly
  vec2 vig = uv - 0.5;
  float v = 1.0 - dot(vig, vig) * 0.55;
  col *= clamp(v, 0.62, 1.0);

  // Subtle dither to eliminate 8-bit banding on high-contrast 240Hz monitors
  float dither = (hash21(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;
  fragColor = vec4(clamp(col + dither, 0.0, 1.0), 1.0);
}
`;

export const BUILTIN_THEMES = [
  {
    id: 'flow-blue',
    name: 'Flow (Classic PS4 Blue)',
    category: 'System',
    mode: 0,
    tags: ['Dynamic', '240Hz WebGL2', 'Flow'],
    focusColor: '#4cc2ff',
    top: [0.012, 0.11, 0.33],
    mid: [0.008, 0.21, 0.56],
    bot: [0.004, 0.055, 0.19],
    ribbonA: [0.06, 0.46, 0.96],
    ribbonB: [0.24, 0.74, 1.0],
    previewGradient: 'linear-gradient(135deg, #021238 0%, #003791 52%, #1982e8 100%)',
  },
  {
    id: 'flow-gold',
    name: 'Flow (GoldHEN Amber)',
    category: 'System',
    mode: 0,
    tags: ['Dynamic', '240Hz WebGL2', 'GoldHEN'],
    focusColor: '#ffd166',
    top: [0.16, 0.09, 0.02],
    mid: [0.34, 0.19, 0.03],
    bot: [0.08, 0.04, 0.01],
    ribbonA: [0.88, 0.56, 0.10],
    ribbonB: [1.0, 0.82, 0.34],
    previewGradient: 'linear-gradient(135deg, #1b0e03 0%, #7d480a 55%, #f4b942 100%)',
  },
  {
    id: 'flow-crimson',
    name: 'Flow (Crimson Red)',
    category: 'System',
    mode: 0,
    tags: ['Dynamic', '240Hz WebGL2', 'Flow'],
    focusColor: '#ff6b7a',
    top: [0.19, 0.02, 0.05],
    mid: [0.42, 0.04, 0.11],
    bot: [0.09, 0.01, 0.03],
    ribbonA: [0.85, 0.14, 0.24],
    ribbonB: [1.0, 0.42, 0.48],
    previewGradient: 'linear-gradient(135deg, #1d0308 0%, #7f0d22 55%, #e63946 100%)',
  },
  {
    id: 'dual-ocean',
    name: 'Dual (Cyan / Sapphire)',
    category: 'System',
    mode: 1,
    tags: ['Dynamic', 'Dual Wave', '240Hz'],
    focusColor: '#38efdb',
    top: [0.01, 0.12, 0.22],
    mid: [0.01, 0.25, 0.38],
    bot: [0.005, 0.06, 0.14],
    ribbonA: [0.05, 0.72, 0.76],
    ribbonB: [0.15, 0.45, 0.98],
    previewGradient: 'linear-gradient(135deg, #021426 0%, #05526b 50%, #24c6dc 100%)',
  },
  {
    id: 'particle-midnight',
    name: 'Particle (Obsidian Starfield)',
    category: 'System',
    mode: 2,
    tags: ['Dynamic', 'Particles', 'OLED Friendly'],
    focusColor: '#7dd3fc',
    top: [0.02, 0.035, 0.08],
    mid: [0.03, 0.065, 0.14],
    bot: [0.01, 0.015, 0.035],
    ribbonA: [0.18, 0.42, 0.78],
    ribbonB: [0.55, 0.85, 1.0],
    previewGradient: 'linear-gradient(135deg, #040712 0%, #0d1b38 60%, #2b548f 100%)',
  },
  {
    id: 'flow-emerald',
    name: 'Flow (Emerald Matrix)',
    category: 'System',
    mode: 0,
    tags: ['Dynamic', '240Hz WebGL2', 'Flow'],
    focusColor: '#4ade80',
    top: [0.01, 0.12, 0.08],
    mid: [0.02, 0.28, 0.18],
    bot: [0.005, 0.06, 0.04],
    ribbonA: [0.08, 0.68, 0.38],
    ribbonB: [0.34, 0.92, 0.62],
    previewGradient: 'linear-gradient(135deg, #02170e 0%, #0a5c36 55%, #2ec47b 100%)',
  },
];

export class WaveBackgroundEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = null;
    this.ctx2d = null;
    this.backend = 'WebGL2';
    this.program = null;
    this.uniforms = {};
    this.time = 0;
    this.funcShift = 0;
    this.targetFuncShift = 0;
    this.paused = false;
    this.qualityScale = 1.0; // 1.0 = native (capped at 1.5 DPR for 240Hz), 0.75 = perf, 1.5 = ultra
    this.theme = BUILTIN_THEMES[0];

    this._init();
    this.resize();
  }

  _init() {
    // Probe WebGL2 on a 1x1 offscreen canvas first so we never lock the main canvas
    // into a WebGL context if we need to fall back to Canvas2D on a software GPU.
    let useWebGL2 = false;
    try {
      const probe = document.createElement('canvas');
      probe.width = 1;
      probe.height = 1;
      const pgl = probe.getContext('webgl2', { powerPreference: 'high-performance' });
      if (pgl) {
        let rendererStr = '';
        try {
          const dbg = pgl.getExtension('WEBGL_debug_renderer_info');
          rendererStr = dbg
            ? String(pgl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '')
            : String(pgl.getParameter(pgl.RENDERER) || '');
        } catch {
          rendererStr = '';
        }
        const isSoftwareGpu = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(rendererStr);
        useWebGL2 = !isSoftwareGpu;
        pgl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    } catch {
      useWebGL2 = false;
    }

    if (useWebGL2) {
      const gl = this.canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      });

      if (gl) {
        const vs = this._compile(gl, gl.VERTEX_SHADER, VERT_SRC);
        const fs = this._compile(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
        if (vs && fs) {
          const prog = gl.createProgram();
          gl.attachShader(prog, vs);
          gl.attachShader(prog, fs);
          gl.linkProgram(prog);
          if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            this.gl = gl;
            this.program = prog;
            gl.useProgram(prog);
            this.uniforms = {
              uRes: gl.getUniformLocation(prog, 'uRes'),
              uTime: gl.getUniformLocation(prog, 'uTime'),
              uFuncShift: gl.getUniformLocation(prog, 'uFuncShift'),
              uMode: gl.getUniformLocation(prog, 'uMode'),
              uColorTop: gl.getUniformLocation(prog, 'uColorTop'),
              uColorMid: gl.getUniformLocation(prog, 'uColorMid'),
              uColorBot: gl.getUniformLocation(prog, 'uColorBot'),
              uRibbonA: gl.getUniformLocation(prog, 'uRibbonA'),
              uRibbonB: gl.getUniformLocation(prog, 'uRibbonB'),
            };
            this.backend = 'WebGL2';
            this._uploadThemeUniforms();
            return;
          }
        }
      }
    }

    // Fallback to ultra-fast 2D Canvas PS4 Blue Wave (like OpenOrbis-OS legacy GPU fallback)
    this.gl = null;
    this.ctx2d = this.canvas.getContext('2d', { alpha: false });
    this.backend = 'Canvas2D';
  }

  _compile(gl, type, src) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.warn('WaveShader compile error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  _uploadThemeUniforms() {
    if (!this.gl || !this.program) return;
    const gl = this.gl;
    const t = this.theme;
    gl.useProgram(this.program);
    gl.uniform1f(this.uniforms.uMode, t.mode ?? 0);
    gl.uniform3fv(this.uniforms.uColorTop, t.top);
    gl.uniform3fv(this.uniforms.uColorMid, t.mid);
    gl.uniform3fv(this.uniforms.uColorBot, t.bot);
    gl.uniform3fv(this.uniforms.uRibbonA, t.ribbonA);
    gl.uniform3fv(this.uniforms.uRibbonB, t.ribbonB);
  }

  setTheme(theme) {
    if (!theme) return;
    this.theme = theme;
    this._uploadThemeUniforms();
  }

  setQuality(mode) {
    // 'performance' (0.65x), 'balanced' (1.0x), 'ultra' (1.5x)
    if (mode === 'performance') this.qualityScale = 0.65;
    else if (mode === 'ultra') this.qualityScale = 1.5;
    else this.qualityScale = 1.0;
    this.resize();
  }

  setFunctionAreaActive(active) {
    this.targetFuncShift = active ? 1.0 : 0.0;
  }

  setPaused(paused) {
    this.paused = paused;
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * this.qualityScale;
    const w = Math.max(1, Math.floor(window.innerWidth * dpr));
    const h = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      if (this.gl) {
        this.gl.viewport(0, 0, w, h);
        this.gl.useProgram(this.program);
        this.gl.uniform2f(this.uniforms.uRes, w, h);
      }
    }
  }

  render(dt) {
    if (this.paused) return;

    this.time += dt;
    // Frame-rate independent exponential smoothing for Home <-> Function camera tilt
    const alpha = 1 - Math.exp(-10.0 * dt);
    this.funcShift += (this.targetFuncShift - this.funcShift) * alpha;

    if (this.gl) {
      const gl = this.gl;
      gl.uniform1f(this.uniforms.uTime, this.time);
      gl.uniform1f(this.uniforms.uFuncShift, this.funcShift);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return;
    }

    if (this.ctx2d) {
      this._render2D();
    }
  }

  _render2D() {
    const ctx = this.ctx2d;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const t = this.time;

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#031c54');
    grad.addColorStop(0.55, '#02358f');
    grad.addColorStop(1, '#010e30');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let layer = 0; layer < 3; layer++) {
      ctx.beginPath();
      const baseY = h * (0.48 + layer * 0.06 - this.funcShift * 0.08);
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += Math.max(24, w / 40)) {
        const nx = x / w;
        const y =
          baseY +
          Math.sin(nx * (2.6 + layer * 0.7) + t * (0.7 + layer * 0.25)) * (h * 0.07) +
          Math.cos(nx * 4.1 - t * 0.5 + layer) * (h * 0.03);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = layer === 0 ? 'rgba(20, 118, 245, 0.22)' : layer === 1 ? 'rgba(64, 185, 255, 0.16)' : 'rgba(130, 215, 255, 0.1)';
      ctx.fill();
    }
    ctx.restore();
  }
}
