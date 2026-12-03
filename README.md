# OpenOrbis-OS Web (240Hz Edition)

A browser-native recreation of **[OpenOrbis-OS](https://github.com/stormwiwormPI/OpenOrbis-OS)** (PlayStation 4 Orbis OS shell), engineered from the ground up for locked **240Hz** smoothness (`4.16 ms` frame budget).

> **Legal Notice:** Not affiliated with Sony Interactive Entertainment. Contains zero Sony firmware, BIOS, keys, or copyrighted assets.

## 240Hz Optimizations
- **Single-Pass WebGL2 Analytical Flow Wave** (`src/engine/waveShader.js`): Renders the iconic PS4 silk ribbons & drifting motes in 1 fullscreen triangle draw call (`~0.25 ms` GPU time), with automatic `Canvas2D` fallback and automatic pause during gameplay.
- **Compositor-Only Spring Physics** (`src/main.js`): Critically-damped `exp(-stiffness * dt)` horizontal rail scrolling using `translate3d` only — zero layout thrashing and identical feel across 60Hz, 120Hz, 144Hz, 240Hz, and 360Hz displays.
- **Zero-Allocation Frame Telemetry** (`src/engine/perf.js`): Pre-allocated `Float32Array(240)` ring buffer computing live FPS, 1% low, frame time (ms), detected monitor Hz, and a real-time GoldHEN frametime sparkline.
- **Ultra-Low-Latency Compositing Mode**: Disables animated `backdrop-filter` passes by default (toggleable in **Settings → Sound and Screen**).
- **240Hz Gamepad Polling**: DUALSHOCK 4, DualSense, and Xbox controllers polled directly inside the master `requestAnimationFrame` loop.

## Features
- **Boot Sequence & 1–4 Player Login** with authentic Player 1–4 RGB Light Bar colors (Blue / Red / Green / Pink, switch anytime with `Alt+1..4`).
- **Full OpenOrbis-OS Home Shell**: Top Function Bar (`↑` / `T`), Horizontal Content Row, LiveArea Overview Drawer (`↓`), Quick Menu (`F1`), Share Menu (`F9`), Options Menu (`Tab` / `O`), and On-Screen Keyboard (OSK).
- **Playable 240Hz Titles (`shadPS4 Web Runtime`)**: *240Hz Motion Clarity Test*, *Wave Runner 240*, *Orbis Breaker*, and *Astro Invaders* with full suspend/resume back to Home.
- **Custom & Dynamic Themes**: Built-in Flow / Dual / Particle WebGL2 themes plus drag-and-drop custom image/video theme installation in **Settings → Themes** or **Package Installer (`F3`)**.
- **GoldHEN (`F4`)**: Live 240Hz FPS/frametime HUD overlay and homebrew controls.
- **Capture Gallery (`F9`)**: Real canvas screenshot capture with PNG export and Trophy unlocks.

## Run Locally
```bash
npm install
npm run dev
```

## Build Static Website
```bash
npm run build
```
The production bundle is output to `dist/` and can be hosted on any static web server (GitHub Pages, Netlify, Vercel, Cloudflare Pages).
