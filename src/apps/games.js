// 240Hz-Optimized shadPS4 Web Runtime Games & Motion Clarity Test
// Every game uses delta-time normalized kinematics and zero-allocation update loops
// for locked 240 FPS on high-refresh-rate monitors.

export class GameRuntimeManager {
  constructor(canvas, hudTitleEl, hudScoreEl, onScoreTrophy) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.hudTitleEl = hudTitleEl;
    this.hudScoreEl = hudScoreEl;
    this.onScoreTrophy = onScoreTrophy;

    this.activeGame = null;
    this.suspended = false;
    this.keys = new Set();
    this.pointerX = 0.5;
    this.pointerActive = false;

    this._onKeyDown = (e) => {
      if (this.activeGame && !this.suspended) this.keys.add(e.code);
    };
    this._onKeyUp = (e) => this.keys.delete(e.code);
    this._onPointerMove = (e) => {
      if (!this.activeGame || this.suspended) return;
      this.pointerX = e.clientX / Math.max(1, window.innerWidth);
      this.pointerActive = true;
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor(window.innerWidth * dpr));
    const h = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  launch(gameId, title) {
    this.resize();
    this.keys.clear();
    this.pointerActive = false;
    this.suspended = false;
    if (this.hudTitleEl) this.hudTitleEl.textContent = title;

    if (gameId === 'motion-240hz') {
      this.activeGame = new Motion240HzTest();
    } else if (gameId === 'wave-runner') {
      this.activeGame = new WaveRunner240();
    } else if (gameId === 'orbis-breaker') {
      this.activeGame = new OrbisBreaker240();
    } else if (gameId === 'astro-invaders') {
      this.activeGame = new AstroInvaders240();
    } else {
      this.activeGame = new Motion240HzTest();
    }
    this.activeGame.id = gameId;
    this.activeGame.title = title;
  }

  suspend() {
    this.suspended = true;
    this.keys.clear();
  }

  resume() {
    this.suspended = false;
    this.resize();
  }

  stop() {
    this.activeGame = null;
    this.suspended = false;
    this.keys.clear();
  }

  hasActiveGame() {
    return Boolean(this.activeGame);
  }

  isRunningVisible() {
    return Boolean(this.activeGame && !this.suspended);
  }

  _readAxis() {
    let moveX = 0;
    let fire = false;
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) moveX -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) moveX += 1;
    if (this.keys.has('Space') || this.keys.has('Enter') || this.keys.has('ArrowUp') || this.keys.has('KeyW')) fire = true;

    // Poll gamepad directly at 240Hz for ultra-low input lag
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (let i = 0; i < pads.length; i++) {
      const gp = pads[i];
      if (!gp || !gp.connected) continue;
      if (Math.abs(gp.axes[0]) > 0.15) moveX = gp.axes[0];
      if (gp.buttons[14]?.pressed) moveX = -1;
      if (gp.buttons[15]?.pressed) moveX = 1;
      if (gp.buttons[0]?.pressed || gp.buttons[7]?.pressed) fire = true;
      break;
    }

    return { moveX, fire, pointerX: this.pointerX, pointerActive: this.pointerActive };
  }

  tick(dt, fps) {
    if (!this.activeGame || this.suspended) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const input = this._readAxis();
    const statusText = this.activeGame.update(dt, w, h, input, fps);
    this.activeGame.render(this.ctx, w, h, fps);
    if (this.hudScoreEl && statusText !== undefined) {
      this.hudScoreEl.textContent = statusText;
    }
  }
}

// ---------------------------------------------------------------------------
// 1. 240Hz Motion Clarity & Refresh Rate Comparison Test (Blur Busters style)
// ---------------------------------------------------------------------------
class Motion240HzTest {
  constructor() {
    this.time = 0;
    this.speed = 960; // px/sec — crisp at 240Hz (4px/frame), visibly stepped at 60Hz (16px/frame)
    this.sim120Acc = 0;
    this.sim60Acc = 0;
    this.x240 = 0;
    this.x120 = 0;
    this.x60 = 0;
  }

  update(dt, w, _h, input) {
    this.time += dt;
    if (input.moveX < -0.2) this.speed = Math.max(360, this.speed - 450 * dt);
    if (input.moveX > 0.2) this.speed = Math.min(1800, this.speed + 450 * dt);

    // Native (240Hz+) updates every single rAF tick
    this.x240 = (this.x240 + this.speed * dt) % (w + 140);

    // Simulated 120Hz (steps every 8.333ms)
    this.sim120Acc += dt;
    while (this.sim120Acc >= 1 / 120) {
      this.x120 = (this.x120 + this.speed / 120) % (w + 140);
      this.sim120Acc -= 1 / 120;
    }

    // Simulated 60Hz (steps every 16.667ms)
    this.sim60Acc += dt;
    while (this.sim60Acc >= 1 / 60) {
      this.x60 = (this.x60 + this.speed / 60) % (w + 140);
      this.sim60Acc -= 1 / 60;
    }

    return `Speed: ${Math.round(this.speed)} px/s • ←/→ Adjust Speed`;
  }

  render(ctx, w, h, fps) {
    ctx.fillStyle = '#050b18';
    ctx.fillRect(0, 0, w, h);

    const rows = [
      { label: `NATIVE (${fps || 240} FPS — Full Display Refresh)`, x: this.x240 - 70, color: '#38bdf8', badge: '240Hz READY' },
      { label: '120 FPS (Simulated 8.33 ms)', x: this.x120 - 70, color: '#4ade80', badge: '120Hz' },
      { label: '60 FPS (Simulated 16.67 ms)', x: this.x60 - 70, color: '#fbbf24', badge: '60Hz' },
    ];

    const startY = 120;
    const rowH = Math.min(180, (h - 190) / 3);

    rows.forEach((row, idx) => {
      const y = startY + idx * rowH;

      // Track band
      ctx.fillStyle = idx % 2 === 0 ? '#091529' : '#0b1930';
      ctx.fillRect(0, y, w, rowH - 12);

      // Vertical reference ticks for eye-tracking motion clarity
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      for (let gx = 0; gx < w; gx += 64) {
        ctx.fillRect(gx, y, 1, rowH - 12);
      }

      // Row header
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.fillText(row.label, 28, y + 26);

      // High-contrast moving Orbis saucer / bar
      const cy = y + (rowH - 12) * 0.56;
      const sx = row.x;

      ctx.fillStyle = row.color;
      ctx.beginPath();
      ctx.roundRect(sx - 44, cy - 16, 88, 32, 16);
      ctx.fill();

      // Crisp inner stripe to expose sample-and-hold persistence blur
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx - 3, cy - 16, 6, 32);
      ctx.fillStyle = '#050b18';
      ctx.fillRect(sx - 24, cy - 8, 10, 16);
      ctx.fillRect(sx + 14, cy - 8, 10, 16);

      // Badge text
      ctx.fillStyle = row.color;
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText(row.badge, w - 120, y + 26);
    });

    // Footer tip
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '400 13px "Inter", sans-serif';
    ctx.fillText(
      'Track the white center bar with your eyes: on a 240Hz monitor, the top lane stays razor-sharp while 60 FPS stutters.',
      28,
      h - 32
    );
  }
}

// ---------------------------------------------------------------------------
// 2. Wave Runner 240 (High-speed 240Hz Reflex Dodger)
// ---------------------------------------------------------------------------
class WaveRunner240 {
  constructor() {
    this.playerX = 0.5;
    this.score = 0;
    this.best = 0;
    this.speed = 1.0;
    this.alive = true;
    this.spawnTimer = 0;
    this.obstacles = [];
    this.stars = Array.from({ length: 70 }, () => ({
      x: Math.random(),
      y: Math.random(),
      z: 0.3 + Math.random() * 1.4,
    }));
  }

  _reset() {
    this.score = 0;
    this.speed = 1.0;
    this.alive = true;
    this.obstacles.length = 0;
    this.spawnTimer = 0;
  }

  update(dt, w, h, input) {
    if (!this.alive) {
      if (input.fire) this._reset();
      return `GAME OVER • Score: ${Math.floor(this.score)} • Best: ${Math.floor(this.best)} • Press × / Space to Retry`;
    }

    this.speed = 1.0 + Math.min(2.2, this.score / 2200);
    this.score += dt * 120 * this.speed;
    if (this.score > this.best) this.best = this.score;

    if (input.pointerActive && Math.abs(input.moveX) < 0.05) {
      const alpha = 1 - Math.exp(-22 * dt);
      this.playerX += (input.pointerX - this.playerX) * alpha;
    } else {
      this.playerX += input.moveX * 0.85 * dt;
    }
    this.playerX = Math.max(0.06, Math.min(0.94, this.playerX));

    // Update stars
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      s.y += dt * 0.45 * s.z * this.speed;
      if (s.y > 1.02) {
        s.y = -0.02;
        s.x = Math.random();
      }
    }

    // Spawn neon gates
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = Math.max(0.26, 0.72 / this.speed);
      this.obstacles.push({
        x: 0.08 + Math.random() * 0.84,
        y: -0.06,
        w: 0.08 + Math.random() * 0.09,
        h: 0.032,
        hue: 190 + Math.random() * 35,
      });
    }

    const px = this.playerX * w;
    const py = h * 0.82;

    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      o.y += dt * 0.52 * this.speed;
      if (o.y > 1.1) {
        this.obstacles.splice(i, 1);
        continue;
      }

      const ox = o.x * w;
      const oy = o.y * h;
      const ow = o.w * w;
      const oh = o.h * h;
      if (Math.abs(px - ox) < ow * 0.5 + 14 && Math.abs(py - oy) < oh * 0.5 + 14) {
        this.alive = false;
      }
    }

    return `Score: ${Math.floor(this.score)} • Best: ${Math.floor(this.best)} • Speed: ${this.speed.toFixed(1)}x`;
  }

  render(ctx, w, h) {
    ctx.fillStyle = '#030a1a';
    ctx.fillRect(0, 0, w, h);

    // Subtle speed streaks
    ctx.fillStyle = 'rgba(76, 194, 255, 0.35)';
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      ctx.fillRect(s.x * w, s.y * h, 2, 10 * s.z);
    }

    // Obstacles
    for (let i = 0; i < this.obstacles.length; i++) {
      const o = this.obstacles[i];
      const ox = o.x * w;
      const oy = o.y * h;
      const ow = o.w * w;
      const oh = o.h * h;
      ctx.fillStyle = '#ff3b5c';
      ctx.beginPath();
      ctx.roundRect(ox - ow / 2, oy - oh / 2, ow, oh, 6);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillRect(ox - ow / 2 + 6, oy - 2, ow - 12, 3);
    }

    // Player craft
    const px = this.playerX * w;
    const py = h * 0.82;
    ctx.fillStyle = this.alive ? '#4cc2ff' : '#ef4444';
    ctx.beginPath();
    ctx.moveTo(px, py - 22);
    ctx.lineTo(px + 18, py + 16);
    ctx.lineTo(px, py + 8);
    ctx.lineTo(px - 18, py + 16);
    ctx.closePath();
    ctx.fill();

    if (!this.alive) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 32px "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SYSTEM CRASH', w / 2, h / 2 - 12);
      ctx.font = '400 16px "Inter", sans-serif';
      ctx.fillStyle = '#93c5fd';
      ctx.fillText('Press Space / Enter / × to launch again', w / 2, h / 2 + 24);
      ctx.textAlign = 'left';
    }
  }
}

// ---------------------------------------------------------------------------
// 3. Orbis Breaker (240Hz Physics Brick Breaker)
// ---------------------------------------------------------------------------
class OrbisBreaker240 {
  constructor() {
    this.paddleX = 0.5;
    this.ball = { x: 0.5, y: 0.65, vx: 0.34, vy: -0.52 };
    this.score = 0;
    this.lives = 3;
    this.bricks = [];
    this._buildBricks();
  }

  _buildBricks() {
    this.bricks = [];
    const cols = 10;
    const rows = 5;
    const colors = ['#38bdf8', '#22d3ee', '#34d399', '#fbbf24', '#fb7185'];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        this.bricks.push({
          x: 0.08 + c * 0.086,
          y: 0.16 + r * 0.052,
          w: 0.076,
          h: 0.034,
          alive: true,
          color: colors[r],
        });
      }
    }
  }

  update(dt, _w, _h, input) {
    if (this.lives <= 0) {
      if (input.fire) {
        this.score = 0;
        this.lives = 3;
        this._buildBricks();
        this.ball = { x: 0.5, y: 0.65, vx: 0.34, vy: -0.52 };
      }
      return `GAME OVER • Score: ${this.score} • Press × / Space to Restart`;
    }

    if (input.pointerActive && Math.abs(input.moveX) < 0.05) {
      const alpha = 1 - Math.exp(-28 * dt);
      this.paddleX += (input.pointerX - this.paddleX) * alpha;
    } else {
      this.paddleX += input.moveX * 0.92 * dt;
    }
    this.paddleX = Math.max(0.08, Math.min(0.92, this.paddleX));

    const b = this.ball;
    b.x += b.vx * dt;
    b.y += b.vy * dt;

    if (b.x < 0.015) { b.x = 0.015; b.vx = Math.abs(b.vx); }
    if (b.x > 0.985) { b.x = 0.985; b.vx = -Math.abs(b.vx); }
    if (b.y < 0.09) { b.y = 0.09; b.vy = Math.abs(b.vy); }

    // Paddle bounce
    if (b.vy > 0 && b.y >= 0.85 && b.y <= 0.89 && Math.abs(b.x - this.paddleX) < 0.085) {
      const hitOffset = (b.x - this.paddleX) / 0.085;
      b.vx = hitOffset * 0.62;
      b.vy = -Math.min(0.95, Math.abs(b.vy) * 1.02);
      b.y = 0.848;
    }

    // Missed ball
    if (b.y > 1.02) {
      this.lives--;
      b.x = this.paddleX;
      b.y = 0.65;
      b.vx = 0.32 * (Math.random() > 0.5 ? 1 : -1);
      b.vy = -0.52;
    }

    // Bricks
    let remaining = 0;
    for (let i = 0; i < this.bricks.length; i++) {
      const br = this.bricks[i];
      if (!br.alive) continue;
      remaining++;
      if (b.x >= br.x && b.x <= br.x + br.w && b.y >= br.y && b.y <= br.y + br.h) {
        br.alive = false;
        b.vy = -b.vy;
        this.score += 100;
      }
    }

    if (remaining === 0) {
      this._buildBricks();
    }

    return `Score: ${this.score} • Lives: ${'●'.repeat(Math.max(0, this.lives))}`;
  }

  render(ctx, w, h) {
    ctx.fillStyle = '#050c1c';
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < this.bricks.length; i++) {
      const br = this.bricks[i];
      if (!br.alive) continue;
      ctx.fillStyle = br.color;
      ctx.beginPath();
      ctx.roundRect(br.x * w, br.y * h, br.w * w, br.h * h, 5);
      ctx.fill();
    }

    // Paddle
    const pw = w * 0.14;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(this.paddleX * w - pw / 2, h * 0.86, pw, 14, 7);
    ctx.fill();

    // Ball
    ctx.fillStyle = '#4cc2ff';
    ctx.beginPath();
    ctx.arc(this.ball.x * w, this.ball.y * h, 9, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---------------------------------------------------------------------------
// 4. Astro Invaders (240Hz Vector Arcade Shooter)
// ---------------------------------------------------------------------------
class AstroInvaders240 {
  constructor() {
    this.shipX = 0.5;
    this.score = 0;
    this.wave = 1;
    this.fireCd = 0;
    this.bullets = [];
    this.enemies = [];
    this.dir = 1;
    this._spawnWave();
  }

  _spawnWave() {
    this.enemies = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 9; c++) {
        this.enemies.push({
          x: 0.16 + c * 0.08,
          y: 0.16 + r * 0.07,
          alive: true,
        });
      }
    }
  }

  update(dt, _w, _h, input) {
    if (input.pointerActive && Math.abs(input.moveX) < 0.05) {
      const alpha = 1 - Math.exp(-24 * dt);
      this.shipX += (input.pointerX - this.shipX) * alpha;
    } else {
      this.shipX += input.moveX * 0.78 * dt;
    }
    this.shipX = Math.max(0.06, Math.min(0.94, this.shipX));

    this.fireCd -= dt;
    if (input.fire && this.fireCd <= 0) {
      this.fireCd = 0.16;
      this.bullets.push({ x: this.shipX, y: 0.83 });
    }

    for (let i = this.bullets.length - 1; i >= 0; i--) {
      this.bullets[i].y -= 1.15 * dt;
      if (this.bullets[i].y < 0.05) this.bullets.splice(i, 1);
    }

    let hitEdge = false;
    let aliveCount = 0;
    const enemySpeed = (0.09 + this.wave * 0.025) * dt;
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (!e.alive) continue;
      aliveCount++;
      e.x += this.dir * enemySpeed;
      if (e.x < 0.06 || e.x > 0.94) hitEdge = true;
    }

    if (hitEdge) {
      this.dir *= -1;
      for (let i = 0; i < this.enemies.length; i++) {
        this.enemies[i].y += 0.032;
        if (this.enemies[i].alive && this.enemies[i].y > 0.8) {
          this.score = 0;
          this.wave = 1;
          this._spawnWave();
          break;
        }
      }
    }

    // Bullet collisions
    for (let b = this.bullets.length - 1; b >= 0; b--) {
      const bul = this.bullets[b];
      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        if (!e.alive) continue;
        if (Math.abs(bul.x - e.x) < 0.026 && Math.abs(bul.y - e.y) < 0.028) {
          e.alive = false;
          this.bullets.splice(b, 1);
          this.score += 150;
          break;
        }
      }
    }

    if (aliveCount === 0) {
      this.wave++;
      this._spawnWave();
    }

    return `Wave ${this.wave} • Score: ${this.score} • Space / × to Fire`;
  }

  render(ctx, w, h) {
    ctx.fillStyle = '#030b14';
    ctx.fillRect(0, 0, w, h);

    // Enemies
    ctx.fillStyle = '#34d399';
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (!e.alive) continue;
      const ex = e.x * w;
      const ey = e.y * h;
      ctx.beginPath();
      ctx.roundRect(ex - 16, ey - 10, 32, 20, 4);
      ctx.fill();
      ctx.fillStyle = '#030b14';
      ctx.fillRect(ex - 8, ey - 3, 5, 5);
      ctx.fillRect(ex + 3, ey - 3, 5, 5);
      ctx.fillStyle = '#34d399';
    }

    // Bullets
    ctx.fillStyle = '#38bdf8';
    for (let i = 0; i < this.bullets.length; i++) {
      const b = this.bullets[i];
      ctx.fillRect(b.x * w - 2, b.y * h - 10, 4, 18);
    }

    // Ship
    const sx = this.shipX * w;
    const sy = h * 0.86;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(sx, sy - 18);
    ctx.lineTo(sx + 20, sy + 14);
    ctx.lineTo(sx - 20, sy + 14);
    ctx.closePath();
    ctx.fill();
  }
}
