// Zero-allocation 240Hz Frame Pacing & Telemetry Engine
// Tracks real-time FPS, frame time (ms), 1% low FPS, and auto-detects monitor refresh rate (60/120/144/165/240/360Hz).

const BUFFER_SIZE = 240;

export class PerfTelemetry {
  constructor() {
    this.samples = new Float32Array(BUFFER_SIZE);
    this.sortedScratch = new Float32Array(BUFFER_SIZE);
    this.writeIndex = 0;
    this.sampleCount = 0;

    this.fps = 0;
    this.low1Fps = 0;
    this.frameMs = 0;
    this.detectedHz = 60;
    this.lastUiUpdate = 0;

    this.hudVisible = false;
    this.backendLabel = 'WebGL2';

    this.elHud = document.getElementById('perf-hud');
    this.elFps = document.getElementById('hud-fps');
    this.elMs = document.getElementById('hud-ms');
    this.elLow1 = document.getElementById('hud-low1');
    this.elHz = document.getElementById('hud-hz');
    this.elBackend = document.getElementById('hud-backend');
    this.elStatusFps = document.getElementById('status-fps-val');
    this.elStatusHz = document.getElementById('status-hz-val');

    this.graphCanvas = document.getElementById('perf-graph');
    this.graphCtx = this.graphCanvas ? this.graphCanvas.getContext('2d') : null;
  }

  setBackend(label) {
    this.backendLabel = label;
    if (this.elBackend) this.elBackend.textContent = label;
  }

  setHudVisible(visible) {
    this.hudVisible = Boolean(visible);
    if (this.elHud) {
      this.elHud.classList.toggle('hidden', !this.hudVisible);
    }
  }

  recordFrame(dtMs, now) {
    if (dtMs <= 0 || dtMs > 250) return;

    this.samples[this.writeIndex] = dtMs;
    this.writeIndex = (this.writeIndex + 1) % BUFFER_SIZE;
    if (this.sampleCount < BUFFER_SIZE) this.sampleCount++;

    // Update DOM telemetry at 8Hz (every 125ms) so DOM text mutations never disturb 240Hz frame pacing
    if (now - this.lastUiUpdate < 125) return;
    this.lastUiUpdate = now;

    const n = this.sampleCount;
    if (n < 4) return;

    let sum = 0;
    for (let i = 0; i < n; i++) {
      const v = this.samples[i];
      sum += v;
      this.sortedScratch[i] = v;
    }

    const avgMs = sum / n;
    this.frameMs = avgMs;
    this.fps = Math.round(1000 / Math.max(0.5, avgMs));

    // Snap detected refresh rate to common display tiers
    const rawHz = 1000 / Math.max(0.5, avgMs);
    const tiers = [60, 75, 90, 120, 144, 165, 180, 240, 280, 300, 360, 480];
    let bestTier = Math.round(rawHz);
    for (let i = 0; i < tiers.length; i++) {
      if (Math.abs(rawHz - tiers[i]) <= Math.max(4, tiers[i] * 0.045)) {
        bestTier = tiers[i];
        break;
      }
    }
    this.detectedHz = bestTier;

    // 1% low = 99th percentile worst frame time
    const slice = this.sortedScratch.subarray(0, n);
    slice.sort();
    const p99Ms = slice[Math.min(n - 1, Math.floor(n * 0.99))];
    this.low1Fps = Math.round(1000 / Math.max(0.5, p99Ms));

    if (this.elStatusFps) this.elStatusFps.textContent = String(this.fps);
    if (this.elStatusHz) this.elStatusHz.textContent = `${this.detectedHz}Hz`;

    if (this.hudVisible) {
      if (this.elFps) this.elFps.textContent = String(this.fps);
      if (this.elMs) this.elMs.textContent = `${avgMs.toFixed(2)} ms`;
      if (this.elLow1) this.elLow1.textContent = String(this.low1Fps);
      if (this.elHz) this.elHz.textContent = `${this.detectedHz}Hz`;
      this._drawGraph();
    }
  }

  _drawGraph() {
    const ctx = this.graphCtx;
    if (!ctx) return;
    const w = this.graphCanvas.width;
    const h = this.graphCanvas.height;

    ctx.clearRect(0, 0, w, h);

    // 240Hz target line (4.17ms) & 60Hz reference line (16.67ms)
    const maxScaleMs = 20.0;
    const y240 = h - (4.17 / maxScaleMs) * h;
    const y60 = h - (16.67 / maxScaleMs) * h;

    ctx.strokeStyle = 'rgba(76, 194, 255, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y240);
    ctx.lineTo(w, y240);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 209, 102, 0.2)';
    ctx.beginPath();
    ctx.moveTo(0, y60);
    ctx.lineTo(w, y60);
    ctx.stroke();

    // Frame-time trace
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const n = this.sampleCount;
    for (let i = 0; i < n; i++) {
      const idx = (this.writeIndex - n + i + BUFFER_SIZE) % BUFFER_SIZE;
      const ms = this.samples[idx];
      const x = (i / (BUFFER_SIZE - 1)) * w;
      const y = h - Math.min(1, ms / maxScaleMs) * (h - 2) - 1;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}
