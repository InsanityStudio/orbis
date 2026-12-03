// 240Hz-optimized PS4 Orbis Flow Background Engine (WebGL2 + Canvas2D fallback)
// Renders the authentic PS4 massive 3D folded translucent silk/glass veil sweeping diagonally
// across periwinkle-cobalt blue (distinct from PS3 horizontal XMB sine ribbons).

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
uniform float uFuncShift; // 0.0 = Home, 1.0 = Function Area
uniform float uMode;      // 0 = PS4 Flow Veil, 1 = Dual Veil, 2 = Particle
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

// Authentic PS4 Orbis Flow: sweeping diagonal folded glass/silk veil
// Curves from bottom-left (x~0.32, y=0) up to top-center-right (x~0.58, y=1.0)
// and wraps back softly over the upper-left like a 3D translucent ribbon sheet.
vec4 ps4SilkVeil(vec2 uv, float t, float shift) {
  vec2 p = uv;
  p.y -= shift * 0.06;

  // Primary diagonal spine curve (S-bend sweeping bottom-left -> top-center)
  float spineX = 0.34
    + p.y * 0.25
    + sin(p.y * 3.1 - t * 0.28) * 0.065
    + cos(p.y * 1.6 + t * 0.19) * 0.04;

  // Secondary upper wrap curve arching from top-center back toward upper-left
  float archY = 0.78
    + (p.x - 0.35) * 0.38
    + sin(p.x * 2.8 + t * 0.24) * 0.055
    - pow(max(0.0, p.x - 0.52), 2.0) * 1.8;

  // Distance to the sharp luminous diagonal fold crest
  float dxSpine = p.x - spineX;
  float foldRim = exp(-abs(dxSpine) * 26.0) * smoothstep(-0.05, 0.98, p.y);
  float foldGlow = exp(-abs(dxSpine) * 6.5) * 0.42;

  // Subtle shadowed trough right beside the fold (creates 3D translucent glass depth)
  float foldShadow = exp(-pow((dxSpine - 0.045) * 10.0, 2.0)) * 0.18;

  // Upper arching veil sheet spanning the upper-left quadrant (like IMG_9810.png)
  float dyArch = p.y - archY;
  float archRim = exp(-abs(dyArch) * 22.0) * smoothstep(0.62, 0.08, p.x);
  float archBody = smoothstep(0.32, -0.02, dyArch) * smoothstep(-0.48, 0.02, dyArch) * smoothstep(0.64, 0.12, p.x);

  // Lower-left sweeping counter-fold
  float lowerCurve = 0.18 + p.x * 0.28 + sin(p.x * 3.2 - t * 0.22) * 0.045;
  float lowerRim = exp(-abs(p.y - lowerCurve) * 20.0) * smoothstep(0.65, 0.05, p.x) * 0.65;

  // Combine translucent body fill, luminous fresnel rim, and depth shadow
  float bodyFill = clamp(archBody * 0.34 + foldGlow * 0.65, 0.0, 0.65);
  float rimLight = clamp(foldRim * 0.92 + archRim * 0.68 + lowerRim * 0.55, 0.0, 1.0);
  return vec4(bodyFill, rimLight, foldShadow, 1.0);
}

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / max(uRes.y, 1.0);

  // Authentic PS4 Flow gradient from reference video (final_step_503.png):
  // Bright cerulean/sky-blue top -> classic royal PS4 blue mid -> deep cobalt bottom
  vec3 col = mix(uColorBot, uColorMid, smoothstep(0.0, 0.56, uv.y));
  col = mix(col, uColorTop, smoothstep(0.42, 1.0, uv.y * 0.88 + (1.0 - uv.x) * 0.12));

  // Soft upper-left & mid-field studio cerulean bloom
  vec2 lpTop = (uv - vec2(0.32, 0.86)) * vec2(aspect * 0.65, 1.25);
  col += uRibbonB * exp(-dot(lpTop, lpTop) * 1.4) * 0.22;
  vec2 lpMid = (uv - vec2(0.42, 0.44)) * vec2(aspect * 0.85, 1.15);
  col += uRibbonA * exp(-dot(lpMid, lpMid) * 1.35) * 0.24;

  float t = uTime;

  if (uMode < 1.5) {
    // 1. Primary massive diagonal 3D folded silk veil (top-center -> bottom-left)
    vec4 v1 = ps4SilkVeil(uv, t, uFuncShift);
    col = mix(col, col + uRibbonA * 0.36, v1.x);
    col -= vec3(0.03, 0.05, 0.14) * v1.z;
    col += mix(uRibbonB, vec3(0.82, 0.92, 1.0), 0.55) * v1.y * 0.52;

    // 2. Upper sweeping horizontal silk crest curving beneath the Function Bar (matches final_step_503.png)
    float crestY = 0.82
      + sin(uv.x * 2.6 + t * 0.22) * 0.045
      + (uv.x - 0.35) * 0.16
      - uFuncShift * 0.05;
    float dCrest = uv.y - crestY;
    float crestBody = smoothstep(0.24, -0.02, dCrest) * smoothstep(-0.32, 0.04, dCrest) * 0.28;
    float crestRim = exp(-abs(dCrest) * 24.0) * 0.52;
    col += mix(uRibbonA, uRibbonB, 0.6) * crestBody;
    col += vec3(0.76, 0.89, 1.0) * crestRim;

    // 3. Lower-third shadow & highlight ribbon wave for 3D layered depth
    float wave3 = 0.22 + uv.x * 0.16 + sin(uv.x * 3.1 - t * 0.21) * 0.05;
    float w3Rim = exp(-abs(uv.y - wave3) * 19.0) * 0.34;
    float w3Shade = exp(-pow((uv.y - wave3 + 0.04) * 12.0, 2.0)) * 0.14;
    col -= vec3(0.03, 0.06, 0.16) * w3Shade;
    col += uRibbonB * w3Rim;

    if (uMode > 0.5) {
      vec4 v2 = ps4SilkVeil(vec2(1.0 - uv.x, uv.y), t * 0.85 + 2.4, uFuncShift);
      col += uRibbonB * (v2.x * 0.18 + v2.y * 0.3);
    }
  } else {
    vec4 v1 = ps4SilkVeil(uv, t * 0.7, uFuncShift);
    col += uRibbonA * v1.x * 0.18 + uRibbonB * v1.y * 0.24;
  }

  // Authentic PS4 Function Area lighting shift (final_step_38.png):
  // Top ~45% sweeps into deep midnight-navy while the lower half glows royal blue
  float funcShade = smoothstep(0.28, 0.76, uv.y) * uFuncShift;
  col = mix(col, col * vec3(0.11, 0.18, 0.34), funcShade * 0.88);

  // Subtle slow-drifting PS4 bokeh motes & pale-blue light specks along wave ridges
  float density = uMode > 1.5 ? 2.0 : 1.05;
  vec2 gridUv = vec2(uv.x * aspect, uv.y - uFuncShift * 0.08) * (9.5 * density);
  gridUv.x -= t * 0.12;
  gridUv.y += sin(gridUv.x * 0.3 + t * 0.14) * 0.32;

  vec2 gv = fract(gridUv) - 0.5;
  vec2 id = floor(gridUv);
  float rnd = hash21(id);
  if (rnd > (uMode > 1.5 ? 0.54 : 0.76)) {
    vec2 offset = vec2(hash21(id + 13.7) - 0.5, hash21(id + 29.1) - 0.5) * 0.55;
    float d = length(gv - offset);
    float twinkle = 0.45 + 0.55 * sin(t * (1.1 + rnd * 2.0) + rnd * 19.0);
    float mote = smoothstep(mix(0.035, 0.095, fract(rnd * 17.3)), 0.0, d) * twinkle;
    col += vec3(0.80, 0.93, 1.0) * mote * (uMode > 1.5 ? 0.75 : 0.32);
  }

  // Subtle dither to keep 8-bit gradients silky smooth on 240Hz monitors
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
    tags: ['Dynamic', 'PS4 Orbis Flow', '240Hz'],
    focusColor: '#4ac8ff',
    // Exact PS4 Flow palette from reference video (bright cerulean top -> royal mid -> deep cobalt bottom)
    top: [0.22, 0.46, 0.85],
    mid: [0.09, 0.29, 0.72],
    bot: [0.05, 0.17, 0.52],
    ribbonA: [0.16, 0.48, 0.92],
    ribbonB: [0.46, 0.76, 1.0],
    previewGradient: 'linear-gradient(180deg, #3875d9 0%, #174ab8 55%, #0c2b85 100%)',
  },
  {
    id: 'flow-gold',
    name: 'Flow (GoldHEN Amber)',
    category: 'System',
    mode: 0,
    tags: ['Dynamic', '240Hz WebGL2', 'GoldHEN'],
    focusColor: '#ffd166',
    top: [0.28, 0.17, 0.05],
    mid: [0.38, 0.22, 0.05],
    bot: [0.12, 0.06, 0.02],
    ribbonA: [0.88, 0.56, 0.12],
    ribbonB: [1.0, 0.84, 0.38],
    previewGradient: 'linear-gradient(135deg, #1b0e03 0%, #7d480a 55%, #f4b942 100%)',
  },
  {
    id: 'flow-crimson',
    name: 'Flow (Crimson Red)',
    category: 'System',
    mode: 0,
    tags: ['Dynamic', '240Hz WebGL2', 'Flow'],
    focusColor: '#ff6b7a',
    top: [0.32, 0.06, 0.10],
    mid: [0.46, 0.07, 0.14],
    bot: [0.14, 0.02, 0.05],
    ribbonA: [0.85, 0.18, 0.28],
    ribbonB: [1.0, 0.48, 0.54],
    previewGradient: 'linear-gradient(135deg, #1d0308 0%, #7f0d22 55%, #e63946 100%)',
  },
  {
    id: 'dual-ocean',
    name: 'Dual (Cyan / Sapphire)',
    category: 'System',
    mode: 1,
    tags: ['Dynamic', 'Dual Veil', '240Hz'],
    focusColor: '#38efdb',
    top: [0.06, 0.28, 0.48],
    mid: [0.04, 0.24, 0.46],
    bot: [0.02, 0.10, 0.24],
    ribbonA: [0.12, 0.72, 0.82],
    ribbonB: [0.42, 0.86, 1.0],
    previewGradient: 'linear-gradient(135deg, #021426 0%, #05526b 50%, #24c6dc 100%)',
  },
  {
    id: 'particle-midnight',
    name: 'Particle (Obsidian Starfield)',
    category: 'System',
    mode: 2,
    tags: ['Dynamic', 'Particles', 'OLED Friendly'],
    focusColor: '#7dd3fc',
    top: [0.04, 0.07, 0.16],
    mid: [0.03, 0.06, 0.14],
    bot: [0.01, 0.02, 0.05],
    ribbonA: [0.20, 0.44, 0.80],
    ribbonB: [0.58, 0.86, 1.0],
    previewGradient: 'linear-gradient(135deg, #040712 0%, #0d1b38 60%, #2b548f 100%)',
  },
  {
    id: 'flow-emerald',
    name: 'Flow (Emerald Matrix)',
    category: 'System',
    mode: 0,
    tags: ['Dynamic', '240Hz WebGL2', 'Flow'],
    focusColor: '#4ade80',
    top: [0.04, 0.24, 0.16],
    mid: [0.03, 0.30, 0.20],
    bot: [0.01, 0.10, 0.07],
    ribbonA: [0.12, 0.70, 0.42],
    ribbonB: [0.42, 0.94, 0.66],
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
    this.qualityScale = 1.0;
    this.theme = BUILTIN_THEMES[0];

    this._init();
    this.resize();
  }

  _init() {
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
    const alpha = 1 - Math.exp(-8.5 * dt);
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

  // Authentic PS4 Orbis Flow folded translucent silk veil in fast Canvas2D
  _render2D() {
    const ctx = this.ctx2d;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const t = this.time;
    const sway = Math.sin(t * 0.26) * w * 0.025;
    const swayY = Math.cos(t * 0.21) * h * 0.02 + this.funcShift * h * 0.05;

    // Authentic PS4 Flow backdrop (bright cerulean top -> royal blue mid -> deep cobalt bottom)
    const bg = ctx.createLinearGradient(0, 0, w * 0.35, h);
    bg.addColorStop(0, '#3b78db');
    bg.addColorStop(0.45, '#174ab8');
    bg.addColorStop(1, '#0b2980');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    // 1. Upper sweeping horizontal silk crest curving beneath the Function Bar (matches final_step_503.png)
    const crestGrad = ctx.createLinearGradient(0, 0, w * 0.72, h * 0.32);
    crestGrad.addColorStop(0, 'rgba(170, 212, 255, 0.38)');
    crestGrad.addColorStop(0.55, 'rgba(110, 174, 255, 0.24)');
    crestGrad.addColorStop(1, 'rgba(30, 88, 210, 0.02)');
    ctx.beginPath();
    ctx.moveTo(0, h * 0.14 + swayY);
    ctx.bezierCurveTo(w * 0.26 + sway, h * 0.19 + swayY, w * 0.46 + sway, h * 0.04, w * 0.62 + sway, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fillStyle = crestGrad;
    ctx.fill();

    // 2. Huge translucent silk sheet arching from upper-left across top-center down to bottom-left
    const sheetGrad = ctx.createLinearGradient(w * 0.05, h * 0.08, w * 0.65, h * 0.88);
    sheetGrad.addColorStop(0, 'rgba(130, 186, 255, 0.28)');
    sheetGrad.addColorStop(0.55, 'rgba(46, 118, 240, 0.22)');
    sheetGrad.addColorStop(1, 'rgba(10, 38, 120, 0.04)');

    ctx.beginPath();
    ctx.moveTo(0, h * 0.16 + swayY);
    ctx.bezierCurveTo(
      w * 0.28 + sway,
      h * 0.14 + swayY,
      w * 0.56 + sway,
      -h * 0.06,
      w * 0.60 + sway * 0.8,
      h * 0.12 + swayY
    );
    ctx.bezierCurveTo(
      w * 0.64 + sway,
      h * 0.36,
      w * 0.44 - sway * 0.6,
      h * 0.76,
      w * 0.34,
      h
    );
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = sheetGrad;
    ctx.fill();

    // 2. Crisp luminous cyan-blue fresnel fold spine sweeping diagonally bottom-left -> top-center
    const spineGrad = ctx.createLinearGradient(w * 0.34, h, w * 0.60, 0);
    spineGrad.addColorStop(0, 'rgba(92, 178, 255, 0.14)');
    spineGrad.addColorStop(0.5, 'rgba(130, 206, 255, 0.46)');
    spineGrad.addColorStop(1, 'rgba(80, 160, 255, 0.18)');

    ctx.beginPath();
    ctx.moveTo(w * 0.35 - sway * 0.4, h);
    ctx.bezierCurveTo(
      w * 0.46 - sway * 0.5,
      h * 0.68,
      w * 0.58 + sway * 0.6,
      h * 0.32,
      w * 0.56 + sway * 0.8,
      -h * 0.02
    );
    ctx.strokeStyle = spineGrad;
    ctx.lineWidth = Math.max(3, w * 0.005);
    ctx.stroke();

    // 3. Secondary soft folded crest curving along upper-left edge
    ctx.beginPath();
    ctx.moveTo(0, h * 0.16 + swayY);
    ctx.bezierCurveTo(
      w * 0.26 + sway,
      h * 0.15 + swayY,
      w * 0.48 + sway,
      h * 0.01,
      w * 0.58 + sway * 0.8,
      h * 0.04 + swayY
    );
    ctx.strokeStyle = 'rgba(128, 204, 255, 0.28)';
    ctx.lineWidth = Math.max(2, w * 0.003);
    ctx.stroke();

    // 4. Function Area upper-half midnight vignette (matches PS4 video)
    if (this.funcShift > 0.01) {
      const fGrad = ctx.createLinearGradient(0, 0, 0, h * 0.65);
      fGrad.addColorStop(0, `rgba(2, 10, 30, ${(0.82 * this.funcShift).toFixed(3)})`);
      fGrad.addColorStop(0.65, `rgba(4, 18, 52, ${(0.45 * this.funcShift).toFixed(3)})`);
      fGrad.addColorStop(1, 'rgba(4, 18, 52, 0)');
      ctx.fillStyle = fGrad;
      ctx.fillRect(0, 0, w, h * 0.65);
    }
    ctx.restore();
  }
}
