// OpenOrbis-OS Web — Master 240Hz Console Shell Controller
import { WaveBackgroundEngine } from './engine/waveShader.js';
import { OrbisAudioEngine } from './engine/audio.js';
import { PerfTelemetry } from './engine/perf.js';
import { OrbisInputManager } from './engine/input.js';
import { OrbisStore, FUNCTION_ITEMS } from './engine/store.js';
import { GameRuntimeManager } from './apps/games.js';
import { OrbisOverlays } from './ui/overlays.js';
import { getIconSvg } from './ui/icons.js';

class OpenOrbisApp {
  constructor() {
    this.store = new OrbisStore();
    this.audio = new OrbisAudioEngine();
    this.perf = new PerfTelemetry();

    this.waveCanvas = document.getElementById('orbis-wave-canvas');
    this.wave = new WaveBackgroundEngine(this.waveCanvas);
    this.perf.setBackend(this.wave.backend);

    this.games = new GameRuntimeManager(
      document.getElementById('game-canvas'),
      document.getElementById('game-hud-title'),
      document.getElementById('game-hud-score'),
      () => this.unlockTrophy('tr-gamer')
    );

    this.overlays = new OrbisOverlays(this);
    this.input = new OrbisInputManager((action, payload) => this.handleAction(action, payload));

    // Shell state
    this.phase = 'boot'; // 'boot' | 'login' | 'home' | 'game' | 'rest'
    this.focusRow = 'content'; // 'function' | 'content' | 'livearea'
    this.functionIndex = 0; // Default highlight on PlayStation®Store (matches PS4 video)
    this.contentIndex = 2; // Start focused on Wave Runner 240
    this.loginIndex = this.store.state.activeProfileIndex;

    // 240Hz Spring Physics state for horizontal content rail & Home <-> Function Area morph
    this.railCurrentX = 0;
    this.railTargetX = 0;
    this.tileStride = 156; // 152px sharp square tile + 4px gap
    this.funcMorph = 0; // 0 = Home top bar, 1 = Function Area centered row (IMG_9810.png)
    this.targetFuncMorph = 0;
    this.funcEls = [];

    // DOM references
    this.elBoot = document.getElementById('boot-screen');
    this.elBootLogo = document.getElementById('boot-logo-stage');
    this.elBootLogin = document.getElementById('boot-login-stage');
    this.elBootProgress = document.getElementById('boot-progress-bar');
    this.elLoginGrid = document.getElementById('login-profile-grid');

    this.elShell = document.getElementById('orbis-shell');
    this.elFuncArea = document.getElementById('function-area');
    this.elFuncRail = document.getElementById('function-rail');
    this.elContentArea = document.getElementById('content-area');
    this.elContentRail = document.getElementById('content-rail');
    this.elLiveArea = document.getElementById('livearea-drawer');
    this.elLiveAreaInner = document.getElementById('livearea-inner');
    this.elFuncDimmer = document.getElementById('function-dimmer');
    this.elCustomBg = document.getElementById('custom-bg-layer');

    this.elGameRuntime = document.getElementById('game-runtime');
    this.elGameSplash = document.getElementById('game-splash');
    this.elGameSplashTitle = document.getElementById('game-splash-title');
    this.elGameSplashProgress = document.getElementById('game-splash-progress');

    this.elToastContainer = document.getElementById('toast-container');

    this._initSettings();
    this._buildFunctionBar();
    this._buildContentRail();
    this._bindEvents();
    this._startClock();
    this._startBootSequence();
    this._startMasterLoop();
  }

  _initSettings() {
    const s = this.store.state.settings;
    this.audio.setVolume(s.volume);
    this.audio.setMuted(s.muted);
    this.audio.setBGMEnabled(s.bgmEnabled);
    this.audio.setSFXEnabled(s.sfxEnabled);
    this.wave.setQuality(s.renderQuality);
    document.body.classList.toggle('ultra-low-latency', Boolean(s.ultraLowLatency));
    this.perf.setHudVisible(Boolean(this.store.state.goldhen.fpsOverlay));
    this.applyTheme(this.store.state.selectedThemeId, true);
    this.updateStatusBar();
  }

  _bindEvents() {
    // Unlock Web Audio on first user gesture
    const unlockOnce = () => {
      this.audio.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce);
    window.addEventListener('keydown', unlockOnce);

    window.addEventListener('resize', () => {
      this.wave.resize();
      if (this.games.hasActiveGame()) this.games.resize();
      this._updateRailTarget();
      this._applyFuncMorph();
    });

    // Horizontal mouse wheel scrolling on Home screen
    window.addEventListener(
      'wheel',
      (e) => {
        if (this.phase !== 'home' || this.overlays.isAnyOpen()) return;
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (Math.abs(delta) < 12) return;
        if (this.focusRow === 'content') {
          this._moveContent(delta > 0 ? 1 : -1);
        } else if (this.focusRow === 'function') {
          this._moveFunction(delta > 0 ? 1 : -1);
        }
      },
      { passive: true }
    );

    // Right-click acts as Circle (Back)
    window.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      this.handleAction('circle');
    });

    // Status bar buttons
    document.getElementById('btn-top-store')?.addEventListener('click', () => this.overlays.openApp('ps-store'));
    document.getElementById('btn-top-notifs')?.addEventListener('click', () => this.overlays.openApp('notifications'));
    document.getElementById('btn-top-friends')?.addEventListener('click', () => this.overlays.openApp('friends'));
    document.getElementById('status-player-pill')?.addEventListener('click', () => {
      this.switchProfile((this.store.state.activeProfileIndex + 1) % 4);
    });
    document.getElementById('status-hz-badge')?.addEventListener('click', () => {
      this.overlays.openApp('goldhen');
    });
    document.getElementById('status-trophy-count')?.addEventListener('click', () => {
      this.overlays.openApp('trophies');
    });
    document.getElementById('btn-mute-toggle')?.addEventListener('click', () => this.toggleMute());
    document.getElementById('btn-quick-menu')?.addEventListener('click', () => this.overlays.openQuickMenu());
    document.getElementById('status-suspended-chip')?.addEventListener('click', () => this.resumeSuspendedGame());

    // Active tile CTA & Home LiveArea cards
    document.getElementById('btn-launch-active')?.addEventListener('click', () => {
      const tile = this.store.state.tiles[this.contentIndex];
      if (tile) this.activateTile(tile);
    });
    document.getElementById('btn-details-active')?.addEventListener('click', () => this.toggleLiveArea(true));
    document.getElementById('btn-options-active')?.addEventListener('click', () => {
      const tile = this.store.state.tiles[this.contentIndex];
      if (tile) this.overlays.openOptionsMenu(tile);
    });
    document.getElementById('la-card-primary')?.addEventListener('click', () => this.toggleLiveArea(true));
    document.getElementById('la-card-trophies')?.addEventListener('click', () => this.overlays.openApp('trophies'));
    document.getElementById('la-card-recent')?.addEventListener('click', () => this.overlays.openApp('whats-new'));
    document.getElementById('la-card-manual')?.addEventListener('click', () => {
      const tile = this.store.state.tiles[this.contentIndex];
      if (tile) this.overlays.openOptionsMenu(tile);
    });
    document.getElementById('submenu-overview')?.addEventListener('click', () => this.toggleLiveArea(true));
    document.getElementById('submenu-activities')?.addEventListener('click', () => this.overlays.openApp('whats-new'));
    document.getElementById('submenu-related')?.addEventListener('click', () => this.overlays.openApp('ps-store'));

    // Clicking the dimmed Content Area while in Function Area smoothly returns to Content Row
    this.elContentArea?.addEventListener('click', () => {
      if (this.phase === 'home' && this.focusRow === 'function' && !this.overlays.isAnyOpen()) {
        this._setFocusRow('content');
      }
    });

    // Game runtime HUD buttons
    document.getElementById('btn-game-suspend')?.addEventListener('click', () => this.suspendRunningGame());
    document.getElementById('btn-game-close')?.addEventListener('click', () => this.closeRunningGame());

    // Boot skip on click
    this.elBootLogo?.addEventListener('click', () => {
      if (this.phase === 'boot') this.showLoginScreen();
    });
  }

  _startClock() {
    const el = document.getElementById('status-clock');
    const tick = () => {
      if (!el) return;
      const now = new Date();
      el.textContent = now.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hour12: !this.store.state.settings.clock24h,
      });
    };
    tick();
    setInterval(tick, 10000);
  }

  // -------------------------------------------------------------------------
  // BOOT SEQUENCE & PROFILE LOGIN
  // -------------------------------------------------------------------------
  _startBootSequence() {
    if (this.store.state.settings.skipBootNextTime) {
      this.enterHomeScreen(true);
      return;
    }

    this.phase = 'boot';
    this.elBoot.classList.remove('hidden');
    this.elBootLogo.classList.remove('hidden');
    this.elBootLogin.classList.add('hidden');
    this.elShell.classList.add('hidden');

    // Smooth CSS progress animation
    requestAnimationFrame(() => {
      if (this.elBootProgress) this.elBootProgress.style.transform = 'scaleX(1)';
    });

    this._bootTimer = setTimeout(() => {
      if (this.phase === 'boot') {
        this.showLoginScreen();
      }
    }, 1650);
  }

  showLoginScreen() {
    clearTimeout(this._bootTimer);
    this.phase = 'login';
    this.elBoot.classList.remove('hidden');
    this.elBootLogo.classList.add('hidden');
    this.elBootLogin.classList.remove('hidden');
    this.elShell.classList.add('hidden');
    this.loginIndex = this.store.state.activeProfileIndex;
    this._renderLoginProfiles();
  }

  _renderLoginProfiles() {
    if (!this.elLoginGrid) return;
    this.elLoginGrid.innerHTML = this.store.state.profiles
      .map(
        (p, idx) => `
      <button class="profile-card ${idx === this.loginIndex ? 'focused' : ''}" data-idx="${idx}" style="--led:${p.led}">
        <div class="profile-avatar">${p.tag}</div>
        <div class="profile-name">${p.name}</div>
        <div class="profile-meta">
          <span class="led-dot" style="background:${p.led}"></span>
          Player ${p.slot} &bull; Lv.${p.level}
        </div>
      </button>
    `
      )
      .join('');

    this.elLoginGrid.querySelectorAll('.profile-card').forEach((card) => {
      card.addEventListener('mouseenter', () => {
        this.loginIndex = Number(card.dataset.idx);
        this._highlightLoginCard();
      });
      card.addEventListener('click', () => {
        this.loginIndex = Number(card.dataset.idx);
        this.audio.unlock();
        this.audio.play('boot');
        this.switchProfile(this.loginIndex, true);
        this.enterHomeScreen(false);
      });
    });
  }

  _highlightLoginCard() {
    this.elLoginGrid?.querySelectorAll('.profile-card').forEach((c, idx) => {
      c.classList.toggle('focused', idx === this.loginIndex);
    });
  }

  enterHomeScreen(silent = false) {
    clearTimeout(this._bootTimer);
    this.phase = 'home';
    this.elBoot.classList.add('hidden');
    this.elShell.classList.remove('hidden');
    this.updateStatusBar();
    this._setFocusRow('content', true);
    this._updateRailTarget(true);

    if (!silent) {
      const p = this.store.getActiveProfile();
      this.notify(`Welcome back, ${p.name}`, `OpenOrbis-OS v1.0.2 • ${this.perf.detectedHz}Hz WebGL2 Ready`);
    }
  }

  enterRestMode() {
    this.phase = 'rest';
    this.wave.setPaused(true);
    this.audio.duckBGM(true);
    const restOverlay = document.createElement('div');
    restOverlay.id = 'rest-mode-screen';
    restOverlay.className = 'rest-mode-screen';
    restOverlay.innerHTML = `
      <div class="rest-pulse"></div>
      <h2>Rest Mode</h2>
      <p>240Hz WebGL2 renderer paused. Click or press any key to wake OpenOrbis-OS.</p>
    `;
    document.body.appendChild(restOverlay);

    const wake = () => {
      restOverlay.remove();
      this.wave.setPaused(false);
      this.audio.duckBGM(false);
      this.phase = 'home';
      this.audio.play('decide');
      window.removeEventListener('keydown', wake);
      window.removeEventListener('pointerdown', wake);
    };
    setTimeout(() => {
      window.addEventListener('keydown', wake);
      window.addEventListener('pointerdown', wake);
    }, 200);
  }

  // -------------------------------------------------------------------------
  // HOME SCREEN BUILDING & 240HZ RAIL PHYSICS
  // -------------------------------------------------------------------------
  _buildFunctionBar() {
    const p = this.store.getActiveProfile();
    const unlockedCount = this.store.state.trophies.filter((t) => t.unlocked).length;

    this.elFuncRail.innerHTML = FUNCTION_ITEMS.map((item, idx) => {
      let innerHtml = '';
      if (item.isProfile) {
        innerHtml = `
          <span class="func-icon-wrap">
            <span class="func-profile-avatar" id="status-player-avatar">${p.tag}</span>
          </span>
          <span class="func-home-extra" data-home-extra>
            <span class="controller-led" id="status-controller-led" style="background:${p.led}"></span>
            <span class="player-name" id="status-player-name">${p.name}</span>
          </span>
        `;
      } else if (item.isTrophy) {
        innerHtml = `
          <span class="func-icon-wrap">${getIconSvg(item.icon)}</span>
          <span class="func-home-extra" data-home-extra>
            <span class="trophy-star">★</span>
            <span id="status-trophy-num">${unlockedCount}</span>
          </span>
        `;
      } else if (item.id === 'notifications') {
        innerHtml = `
          <span class="func-icon-wrap">
            ${getIconSvg(item.icon)}
            ${item.badge ? `<span class="func-badge">${item.badge}</span>` : ''}
          </span>
          <span class="func-home-extra func-notif-ticker" data-home-extra>
            OpenOrbis-OS v1.0.2 Ready to play.
          </span>
        `;
      } else {
        innerHtml = `
          <span class="func-icon-wrap">
            ${getIconSvg(item.icon)}
            ${item.badge ? `<span class="func-badge">${item.badge}</span>` : ''}
          </span>
        `;
      }
      return `
        <button class="func-item" data-idx="${idx}" data-id="${item.id}" role="menuitem">
          ${innerHtml}
          <span class="func-label">${item.label}</span>
        </button>
      `;
    }).join('');

    this.funcEls = Array.from(this.elFuncRail.querySelectorAll('.func-item'));

    this.funcEls.forEach((btn) => {
      btn.addEventListener('mouseenter', () => {
        if (this.phase !== 'home' || this.overlays.isAnyOpen()) return;
        if (this.focusRow === 'function') {
          const idx = Number(btn.dataset.idx);
          if (idx !== this.functionIndex) {
            this.functionIndex = idx;
            this._syncSelectionClasses();
            this._applyFuncMorph();
          }
        }
      });
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.idx);
        this.functionIndex = idx;
        if (this.focusRow !== 'function') {
          this._setFocusRow('function');
        } else {
          this.audio.play('decide');
          this.overlays.openApp(btn.dataset.id);
        }
      });
    });

    this._applyFuncMorph();
  }

  _applyFuncMorph() {
    if (!this.funcEls.length) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const m = this.funcMorph; // 0 = Home top bar, 1 = Function Area row (IMG_9810.png)

    // Fade out the top hairline divider immediately at transition start (ScreenRecording -> IMG_9811)
    const hairline = document.getElementById('ps4-top-hairline');
    if (hairline) {
      hairline.style.opacity = Math.max(0, 1 - m * 3.2).toFixed(3);
    }

    // Exact Home anchor X positions matching final_step_503.png
    const homeAnchorsX = [
      vw * 0.065, // 0: PS Store
      vw * 0.23,  // 1: Notifications + live ticker
      vw * 0.49,  // 2: Friends (Messages & Party tuck here)
      vw * 0.60,  // 3: Profile (+ username)
      vw * 0.80,  // 4: Trophies (Settings, GoldHEN, Power tuck here)
    ];
    const homeY = 48;

    // Exact Function Area centered row matching IMG_9810.png (~69% down the screen)
    const count = FUNCTION_ITEMS.length;
    const funcStartX = vw * 0.11;
    const funcEndX = vw * 0.89;
    const funcStep = (funcEndX - funcStartX) / Math.max(1, count - 1);
    const funcY = Math.max(250, vh * 0.69);

    for (let i = 0; i < this.funcEls.length; i++) {
      const el = this.funcEls[i];
      const item = FUNCTION_ITEMS[i];
      const hx = homeAnchorsX[item.homeAnchor] ?? vw * 0.5;
      const fx = funcStartX + i * funcStep;

      const x = hx + (fx - hx) * m;
      const y = homeY + (funcY - homeY) * m;

      // Focused icon scales up brightly when in Function Area (like Settings in IMG_9810.png)
      const isFocusedFunc = i === this.functionIndex && m > 0.25;
      const scale = isFocusedFunc ? 1 + 0.38 * m : 1 + 0.05 * m;

      // Hidden icons emerge & fan out smoothly from behind Friends/Trophies (like IMG_9811.png)
      const opacity = item.homeVisible ? 0.86 + 0.14 * m : Math.max(0, Math.min(1, (m - 0.06) / 0.68));

      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate3d(-50%, -50%, 0) scale3d(${scale.toFixed(3)}, ${scale.toFixed(3)}, 1)`;
      el.style.opacity = opacity.toFixed(3);
      el.style.pointerEvents = opacity > 0.25 ? 'auto' : 'none';

      // Fade out Profile username & Trophy star/count during glide
      const extra = el.querySelector('[data-home-extra]');
      if (extra) {
        const extraOp = Math.max(0, 1 - m * 2.4);
        extra.style.opacity = extraOp.toFixed(3);
        extra.style.display = extraOp <= 0.02 ? 'none' : 'inline-flex';
      }

      // Focused label fades in cleanly mid-flight (just like "Settings" in IMG_9811.png)
      const lbl = el.querySelector('.func-label');
      if (lbl) {
        const lblOp = isFocusedFunc ? Math.max(0, Math.min(1, (m - 0.35) / 0.5)) : 0;
        lbl.style.opacity = lblOp.toFixed(3);
      }
    }

    // Contextual Function Description Banner fades & glides smoothly in upper dark half
    const ctxBanner = document.getElementById('func-context-banner');
    if (ctxBanner) {
      const bannerOp = Math.max(0, Math.min(1, (m - 0.18) / 0.65));
      const bannerY = (1 - bannerOp) * -14;
      ctxBanner.style.opacity = bannerOp.toFixed(3);
      ctxBanner.style.transform = `translate3d(-50%, ${bannerY.toFixed(1)}px, 0)`;
    }

    // Main Content Area slides down to peek along the bottom edge (y ~ 86vh) and dims to ~24% (matches video)
    const targetShiftY = Math.max(250, vh * 0.86 - 118);
    const contentShiftY = m * targetShiftY;
    const contentOpacity = 1 - m * 0.76;
    this.elContentArea.style.transform = `translate3d(0, ${contentShiftY.toFixed(1)}px, 0)`;
    this.elContentArea.style.opacity = contentOpacity.toFixed(3);
  }

  _buildContentRail() {
    const tiles = this.store.state.tiles;
    this.elContentRail.innerHTML = tiles
      .map(
        (tile, idx) => `
      <button class="content-tile" data-idx="${idx}" data-id="${tile.id}" role="option">
        <div class="tile-art" style="background:${tile.gradient}">
          <div class="tile-gloss"></div>
          <div class="tile-icon">${getIconSvg(tile.icon)}</div>
          <span class="tile-art-title">${tile.title}</span>
        </div>
        <div class="tile-start-bar">
          <span class="tile-start-ring" aria-hidden="true"></span>
          <span class="tile-start-text">Start</span>
          <span class="tile-start-disc" aria-hidden="true"></span>
        </div>
      </button>
    `
      )
      .join('');

    this.elContentRail.querySelectorAll('.content-tile').forEach((btn) => {
      btn.addEventListener('mouseenter', () => {
        // Never steal focus back to 'content' while in or morphing to Function Area (fixes Up-arrow glitch)
        if (this.phase !== 'home' || this.overlays.isAnyOpen()) return;
        if (this.focusRow !== 'content' || this.funcMorph > 0.02) return;
        const idx = Number(btn.dataset.idx);
        if (idx !== this.contentIndex) {
          this.contentIndex = idx;
          this._updateRailTarget();
        }
      });
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = Number(btn.dataset.idx);
        if (this.focusRow !== 'content') {
          this.contentIndex = idx;
          this._setFocusRow('content');
          this._updateRailTarget();
          return;
        }
        if (idx !== this.contentIndex) {
          this.contentIndex = idx;
          this._updateRailTarget();
          this.audio.play('cursor');
        } else {
          this.activateTile(this.store.state.tiles[idx]);
        }
      });
    });
  }

  _setFocusRow(row, silent = false) {
    const changed = this.focusRow !== row;
    this.focusRow = row;

    const isFunc = row === 'function';
    const nextTarget = isFunc ? 1 : 0;
    if (nextTarget !== this.targetFuncMorph) {
      this.funcAnimFrom = this.funcMorph;
      this.funcAnimTo = nextTarget;
      this.funcAnimStart = performance.now();
      this.targetFuncMorph = nextTarget;
    }
    this.elFuncArea.classList.toggle('focused-row', isFunc);
    this.elContentArea.classList.toggle('dimmed-row', isFunc);
    this.wave.setFunctionAreaActive(isFunc);

    if (this.elFuncDimmer) {
      this.elFuncDimmer.classList.toggle('active', isFunc && this.store.state.settings.showFunctionDimmer);
    }

    if (row !== 'livearea') {
      this.elLiveArea.classList.add('hidden');
    }

    this._syncSelectionClasses();
    if (changed && !silent) {
      this.audio.play('rowSwitch');
    }
  }

  _syncSelectionClasses() {
    this.elFuncRail.querySelectorAll('.func-item').forEach((el, idx) => {
      el.classList.toggle('focused', this.focusRow === 'function' && idx === this.functionIndex);
    });
    this.elContentRail.querySelectorAll('.content-tile').forEach((el, idx) => {
      const isFocused = this.focusRow === 'content' && idx === this.contentIndex;
      el.classList.toggle('focused', isFocused);
      el.classList.toggle('active-tile', idx === this.contentIndex);
      const startText = el.querySelector('.tile-start-text');
      if (startText) {
        const tile = this.store.state.tiles[idx];
        const isSuspendedThis = this.games.hasActiveGame() && this.games.activeGame.id === tile?.gameId;
        startText.textContent = isSuspendedThis ? 'Resume' : 'Start';
      }
    });

    const tile = this.store.state.tiles[this.contentIndex];
    if (tile) {
      const titleEl = document.getElementById('active-tile-title');
      const descEl = document.getElementById('active-tile-desc');
      if (titleEl) titleEl.textContent = tile.title;
      if (descEl) descEl.textContent = tile.desc;

      const cardTitle = document.getElementById('la-card-primary-title');
      const cardTag = document.getElementById('la-card-primary-tag');
      const cardDesc = document.getElementById('la-card-primary-desc');
      const footerMeta = document.getElementById('home-overview-meta');
      if (cardTitle) cardTitle.textContent = tile.type === 'game' ? 'Game Overview' : 'Application Info';
      if (cardTag) cardTag.textContent = tile.badge || 'SYSTEM';
      if (cardDesc) cardDesc.textContent = tile.desc;
      if (footerMeta) {
        const kind = tile.type === 'game' ? 'Full Game' : 'System App';
        const runtime = tile.type === 'game' ? 'shadPS4 Web Runtime (240Hz)' : 'OpenOrbis-OS Native';
        footerMeta.textContent = `${kind}  |  ${runtime}  |  ${tile.sizeMB || 24} MB`;
      }
    }

    // Update Function Area contextual banner for the currently selected function icon
    const activeFunc = FUNCTION_ITEMS[this.functionIndex];
    if (activeFunc) {
      const ctxIcon = document.getElementById('func-context-icon');
      const ctxText = document.getElementById('func-context-text');
      if (ctxIcon) ctxIcon.innerHTML = getIconSvg(activeFunc.icon);
      if (ctxText) ctxText.textContent = activeFunc.desc || activeFunc.label;
    }

    // Update PS4 bottom button hints contextually
    const hintsLeft = document.getElementById('ps4-hints-left');
    const hintsRight = document.getElementById('ps4-hints-right');
    if (hintsLeft && hintsRight) {
      if (this.focusRow === 'function') {
        hintsLeft.innerHTML = `
          <span class="hint-item"><span class="ps-sym ps-cross">×</span> Enter</span>
          <span class="hint-item"><span class="ps-sym ps-circle">○</span> Back</span>
        `;
        hintsRight.innerHTML = '';
      } else {
        hintsLeft.innerHTML = `
          <span class="hint-item"><span class="ps-sym ps-cross">×</span> Enter</span>
          <span class="hint-item"><kbd>OPTIONS</kbd> Options</span>
        `;
        hintsRight.innerHTML = '';
      }
    }

    this._renderHomeTrophies();
  }

  _renderHomeTrophies() {
    const trophies = this.store.state.trophies;
    const unlocked = trophies.filter((t) => t.unlocked);
    const pct = Math.round((unlocked.length / Math.max(1, trophies.length)) * 100);
    const pctEl = document.getElementById('home-trophy-pct');
    const barEl = document.getElementById('home-trophy-bar');
    const gradesEl = document.getElementById('home-trophy-grades');
    const recentEl = document.getElementById('home-recent-trophy-name');

    if (pctEl) pctEl.textContent = `${pct}%`;
    if (barEl) barEl.style.width = `${pct}%`;
    if (recentEl) recentEl.textContent = unlocked[unlocked.length - 1]?.title || 'Welcome to OpenOrbis';

    if (gradesEl) {
      const count = (g) => unlocked.filter((t) => t.grade === g).length;
      gradesEl.innerHTML = `
        <span class="grade-item"><span class="grade-icon" style="color:#cbd5e1">🏆</span> ${count('Platinum')}</span>
        <span class="grade-item"><span class="grade-icon" style="color:#facc15">🏆</span> ${count('Gold')}</span>
        <span class="grade-item"><span class="grade-icon" style="color:#e2e8f0">🏆</span> ${count('Silver')}</span>
        <span class="grade-item"><span class="grade-icon" style="color:#d97706">🏆</span> ${count('Bronze')}</span>
      `;
    }
  }

  _updateRailTarget(snap = false) {
    const vw = window.innerWidth;
    const anchorX = Math.max(160, Math.min(285, vw * 0.21));
    this.railTargetX = anchorX - this.contentIndex * this.tileStride;
    if (snap) {
      this.railCurrentX = this.railTargetX;
      this.elContentRail.style.transform = `translate3d(${this.railCurrentX.toFixed(2)}px, 0, 0)`;
    }
    this._syncSelectionClasses();
  }

  _moveContent(delta) {
    const max = this.store.state.tiles.length - 1;
    const next = Math.max(0, Math.min(max, this.contentIndex + delta));
    if (next !== this.contentIndex) {
      this.contentIndex = next;
      this._updateRailTarget();
      this.audio.play('cursor');
    }
  }

  _moveFunction(delta) {
    const max = FUNCTION_ITEMS.length - 1;
    const next = Math.max(0, Math.min(max, this.functionIndex + delta));
    if (next !== this.functionIndex) {
      this.functionIndex = next;
      this._syncSelectionClasses();
      this._applyFuncMorph();
      this.audio.play('cursor');
    }
  }

  toggleLiveArea(open) {
    const tile = this.store.state.tiles[this.contentIndex];
    if (!tile) return;
    if (!open) {
      this._setFocusRow('content');
      return;
    }
    this.focusRow = 'livearea';
    this.elLiveArea.classList.remove('hidden');
    this.audio.play('rowSwitch');

    this.elLiveAreaInner.innerHTML = `
      <div class="livearea-head">
        <div>
          <span class="pill-accent">${tile.badge}</span>
          <h3>${tile.title}</h3>
          <p class="setting-sub">${tile.desc}</p>
        </div>
        <div class="livearea-actions">
          <button class="orbis-cta" id="la-start"><span class="ps-sym ps-cross">×</span> Start</button>
          <button class="orbis-secondary-btn" id="la-close"><span class="ps-sym ps-circle">○</span> Close Overview</button>
        </div>
      </div>
      <div class="livearea-stats">
        <div class="la-stat"><span>Runtime</span><strong>${tile.type === 'game' ? 'shadPS4 Web (240Hz)' : 'OpenOrbis Native'}</strong></div>
        <div class="la-stat"><span>Version</span><strong>v${tile.version || '1.02'}</strong></div>
        <div class="la-stat"><span>Install Size</span><strong>${tile.sizeMB || 24} MB</strong></div>
        <div class="la-stat"><span>Controller</span><strong>DS4 / DualSense / KB</strong></div>
      </div>
    `;

    this.elLiveAreaInner.querySelector('#la-start')?.addEventListener('click', () => {
      this.toggleLiveArea(false);
      this.activateTile(tile);
    });
    this.elLiveAreaInner.querySelector('#la-close')?.addEventListener('click', () => this.toggleLiveArea(false));
  }

  // -------------------------------------------------------------------------
  // TILE ACTIVATION & SHADPS4 WEB RUNTIME
  // -------------------------------------------------------------------------
  activateTile(tile) {
    this.audio.play('decide');
    if (tile.type === 'game') {
      if (this.games.hasActiveGame() && this.games.activeGame.id === tile.gameId) {
        this.resumeSuspendedGame();
      } else {
        this.launchGame(tile.gameId, tile.title);
      }
      return;
    }
    this.overlays.openApp(tile.id);
  }

  launchGame(gameId, title) {
    this.phase = 'game';
    this.elShell.classList.add('hidden');
    this.elGameRuntime.classList.remove('hidden');
    this.elGameSplash.classList.remove('hidden');
    this.elGameSplashTitle.textContent = title;
    this.elGameSplashProgress.style.transform = 'scaleX(0)';

    // Pause background WebGL2 wave during gameplay just like OpenOrbis-OS pauses bg_home for shadPS4!
    this.wave.setPaused(true);
    this.audio.duckBGM(true);

    requestAnimationFrame(() => {
      this.elGameSplashProgress.style.transform = 'scaleX(1)';
    });

    setTimeout(() => {
      this.elGameSplash.classList.add('hidden');
      this.games.launch(gameId, title);
      this.unlockTrophy('tr-gamer');
      if (gameId === 'motion-240hz') this.unlockTrophy('tr-240hz');
      this.updateStatusBar();
    }, 620);
  }

  suspendRunningGame() {
    if (!this.games.hasActiveGame()) return;
    this.games.suspend();
    this.phase = 'home';
    this.elGameRuntime.classList.add('hidden');
    this.elShell.classList.remove('hidden');
    this.wave.setPaused(false);
    this.audio.duckBGM(false);
    this.audio.play('rowSwitch');
    this.updateStatusBar();
    this._syncSelectionClasses();
    this.notify('Application Suspended', `${this.games.activeGame.title} is running in the background.`);
  }

  resumeSuspendedGame() {
    if (!this.games.hasActiveGame()) return;
    this.phase = 'game';
    this.elShell.classList.add('hidden');
    this.elGameRuntime.classList.remove('hidden');
    this.elGameSplash.classList.add('hidden');
    this.wave.setPaused(true);
    this.audio.duckBGM(true);
    this.games.resume();
    this.audio.play('decide');
  }

  closeRunningGame() {
    if (!this.games.hasActiveGame()) return;
    const title = this.games.activeGame.title;
    this.games.stop();
    this.phase = 'home';
    this.elGameRuntime.classList.add('hidden');
    this.elShell.classList.remove('hidden');
    this.wave.setPaused(false);
    this.audio.duckBGM(false);
    this.audio.play('cancel');
    this.updateStatusBar();
    this._syncSelectionClasses();
    this.notify('Application Closed', title);
  }

  // -------------------------------------------------------------------------
  // UNIFIED INPUT DISPATCH (Keyboard + 240Hz Gamepad)
  // -------------------------------------------------------------------------
  handleAction(action, payload) {
    if (action === 'gamepad-change') {
      const chipText = document.getElementById('status-gamepad-text');
      const chip = document.getElementById('status-gamepad-chip');
      if (chipText) chipText.textContent = payload.name;
      if (chip) chip.classList.toggle('connected', payload.connected);
      if (payload.connected) {
        this.notify('Controller Connected', `${payload.name} paired (240Hz polling).`);
      }
      return;
    }

    if (action === 'mute') {
      this.toggleMute();
      return;
    }

    if (action === 'switch-player') {
      this.switchProfile(payload.index);
      return;
    }

    if (this.phase === 'boot') {
      if (['cross', 'circle', 'right', 'left'].includes(action)) {
        this.showLoginScreen();
      }
      return;
    }

    if (this.phase === 'login') {
      if (action === 'left') {
        this.loginIndex = (this.loginIndex + 3) % 4;
        this._highlightLoginCard();
        this.audio.play('cursor');
      } else if (action === 'right') {
        this.loginIndex = (this.loginIndex + 1) % 4;
        this._highlightLoginCard();
        this.audio.play('cursor');
      } else if (action === 'cross') {
        this.audio.unlock();
        this.audio.play('boot');
        this.switchProfile(this.loginIndex, true);
        this.enterHomeScreen(false);
      }
      return;
    }

    if (this.phase === 'game') {
      if (action === 'ps-home') {
        this.suspendRunningGame();
      } else if (action === 'circle') {
        this.closeRunningGame();
      } else if (action === 'quick-menu') {
        this.suspendRunningGame();
        this.overlays.openQuickMenu();
      } else if (action === 'share') {
        this.captureScreenshot();
      } else if (action === 'goldhen') {
        const g = this.store.state.goldhen;
        g.fpsOverlay = !g.fpsOverlay;
        this.perf.setHudVisible(g.fpsOverlay);
        this.store.save();
      }
      return;
    }

    // Global shortcuts on Home / Overlays
    if (action === 'quick-menu') {
      if (!this.overlays.quickMenuEl.classList.contains('hidden')) this.overlays.closeDrawers();
      else this.overlays.openQuickMenu();
      return;
    }
    if (action === 'share') {
      if (!this.overlays.shareMenuEl.classList.contains('hidden')) this.overlays.closeDrawers();
      else this.overlays.openShareMenu();
      return;
    }
    if (action === 'install-pkg') {
      this.overlays.openApp('library', 'install-pkg');
      return;
    }
    if (action === 'goldhen') {
      this.overlays.openApp('goldhen');
      return;
    }

    if (this.overlays.isAnyOpen()) {
      if (action === 'circle') {
        this.overlays.closeOverlay();
      }
      return;
    }

    // Home screen navigation
    if (this.focusRow === 'livearea') {
      if (action === 'up' || action === 'circle') this.toggleLiveArea(false);
      else if (action === 'cross') {
        this.toggleLiveArea(false);
        this.activateTile(this.store.state.tiles[this.contentIndex]);
      }
      return;
    }

    if (action === 'triangle') {
      this._setFocusRow(this.focusRow === 'function' ? 'content' : 'function');
      return;
    }

    if (this.focusRow === 'function') {
      if (action === 'left') this._moveFunction(-1);
      else if (action === 'right') this._moveFunction(1);
      else if (action === 'down' || action === 'circle') this._setFocusRow('content');
      else if (action === 'l1') {
        this.functionIndex = 0;
        this._syncSelectionClasses();
        this.audio.play('cursor');
      } else if (action === 'r1') {
        this.functionIndex = FUNCTION_ITEMS.length - 1;
        this._syncSelectionClasses();
        this.audio.play('cursor');
      } else if (action === 'cross') {
        this.audio.play('decide');
        this.overlays.openApp(FUNCTION_ITEMS[this.functionIndex].id);
      }
      return;
    }

    // Content row navigation
    if (action === 'left') this._moveContent(-1);
    else if (action === 'right') this._moveContent(1);
    else if (action === 'up') this._setFocusRow('function');
    else if (action === 'down' || action === 'square') this.toggleLiveArea(true);
    else if (action === 'l1') {
      this.contentIndex = 0;
      this._updateRailTarget();
      this.audio.play('cursor');
    } else if (action === 'r1') {
      this.contentIndex = this.store.state.tiles.length - 1;
      this._updateRailTarget();
      this.audio.play('cursor');
    } else if (action === 'options') {
      this.overlays.openOptionsMenu(this.store.state.tiles[this.contentIndex]);
    } else if (action === 'cross') {
      this.activateTile(this.store.state.tiles[this.contentIndex]);
    }
  }

  // -------------------------------------------------------------------------
  // SYSTEM ACTIONS (Theme, Profile, Audio, Capture, Trophies, Toasts)
  // -------------------------------------------------------------------------
  applyTheme(themeId, silent = false) {
    this.store.state.selectedThemeId = themeId;
    const theme = this.store.getActiveTheme();
    this.wave.setTheme(theme);
    document.documentElement.style.setProperty('--focus-accent', theme.focusColor || '#4cc2ff');

    if (theme.isCustom && theme.customUrl) {
      this.elCustomBg.classList.remove('hidden');
      if (theme.customType === 'video') {
        this.elCustomBg.innerHTML = `<video src="${theme.customUrl}" autoplay loop muted playsinline></video>`;
      } else {
        this.elCustomBg.innerHTML = `<img src="${theme.customUrl}" alt="Custom theme background" />`;
      }
    } else {
      this.elCustomBg.classList.add('hidden');
      this.elCustomBg.innerHTML = '';
    }

    this.store.save();
    if (!silent) {
      this.audio.play('decide');
    }
  }

  switchProfile(index, silent = false) {
    this.store.state.activeProfileIndex = Math.max(0, Math.min(3, index));
    this.store.save();
    this.updateStatusBar();
    if (!silent) {
      const p = this.store.getActiveProfile();
      this.audio.play('decide');
      this.notify(`Switched to ${p.name}`, `Player ${p.slot} Controller Light Bar: ${p.ledName}`);
    }
  }

  toggleMute() {
    const next = !this.store.state.settings.muted;
    this.store.state.settings.muted = next;
    this.audio.setMuted(next);
    this.store.save();
    this.updateStatusBar();
    this.notify(next ? 'Audio Muted' : 'Audio Unmuted', 'Press M anytime to toggle.');
  }

  updateStatusBar() {
    const p = this.store.getActiveProfile();
    const led = document.getElementById('status-controller-led');
    const av = document.getElementById('status-player-avatar');
    const name = document.getElementById('status-player-name');
    if (led) {
      led.style.background = p.led;
      led.style.boxShadow = `0 0 10px ${p.led}`;
    }
    if (av) av.textContent = p.tag;
    if (name) name.textContent = p.name;

    const unlocked = this.store.state.trophies.filter((t) => t.unlocked).length;
    const tEl = document.getElementById('status-trophy-num');
    if (tEl) tEl.textContent = String(unlocked);

    const muted = this.store.state.settings.muted;
    document.getElementById('icon-audio-on')?.classList.toggle('hidden', muted);
    document.getElementById('icon-audio-off')?.classList.toggle('hidden', !muted);

    const suspChip = document.getElementById('status-suspended-chip');
    const suspText = document.getElementById('status-suspended-text');
    if (this.games.hasActiveGame() && this.games.suspended) {
      suspChip?.classList.remove('hidden');
      if (suspText) suspText.textContent = `Resume: ${this.games.activeGame.title}`;
    } else {
      suspChip?.classList.add('hidden');
    }
  }

  captureScreenshot() {
    this.audio.play('capture');
    const snap = document.createElement('canvas');
    snap.width = 960;
    snap.height = 540;
    const ctx = snap.getContext('2d');

    // Draw live active canvas (game or WebGL2 wave)
    const srcCanvas = this.games.isRunningVisible() ? document.getElementById('game-canvas') : this.waveCanvas;
    try {
      ctx.drawImage(srcCanvas, 0, 0, snap.width, snap.height);
    } catch {
      ctx.fillStyle = '#003791';
      ctx.fillRect(0, 0, snap.width, snap.height);
    }

    // Stamp authentic OpenOrbis capture watermark
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(0, snap.height - 54, snap.width, 54);
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 18px "Inter", sans-serif';
    const label = this.games.isRunningVisible()
      ? this.games.activeGame.title
      : this.store.state.tiles[this.contentIndex]?.title || 'OpenOrbis-OS Home';
    ctx.fillText(`OpenOrbis-OS • ${label}`, 24, snap.height - 22);
    ctx.fillStyle = '#4cc2ff';
    ctx.font = '500 14px "JetBrains Mono", monospace';
    ctx.fillText(`${this.perf.fps} FPS • ${this.perf.detectedHz}Hz`, snap.width - 170, snap.height - 22);

    const dataUrl = snap.toDataURL('image/png');
    this.store.addCapture(dataUrl, label);
    this.notify('Screenshot Saved', `Saved "${label}" to Capture Gallery.`);
    this.unlockTrophy('tr-capture');
  }

  unlockTrophy(id) {
    const tr = this.store.unlockTrophy(id);
    if (!tr) return;
    this.updateStatusBar();
    this.audio.play('trophy');
    this.notify(`Trophy Earned! (${tr.grade})`, tr.title, 'trophy');
  }

  notify(title, body, variant = 'system') {
    this.store.addNotification(title, body);
    if (variant !== 'trophy') this.audio.play('notify');

    const el = document.createElement('div');
    el.className = `orbis-toast ${variant}`;
    el.innerHTML = `
      <div class="toast-accent"></div>
      <div class="toast-body">
        <div class="toast-title">${title}</div>
        <div class="toast-sub">${body}</div>
      </div>
    `;
    this.elToastContainer.appendChild(el);
    requestAnimationFrame(() => el.classList.add('visible'));

    setTimeout(() => {
      el.classList.remove('visible');
      setTimeout(() => el.remove(), 320);
    }, 3400);
  }

  // -------------------------------------------------------------------------
  // MASTER 240HZ REQUESTANIMATIONFRAME LOOP
  // -------------------------------------------------------------------------
  _startMasterLoop() {
    let lastNow = performance.now();

    const frame = (now) => {
      const dtMs = now - lastNow;
      lastNow = now;
      // Clamp dt to avoid jumps when tab returns from background
      const dt = Math.min(0.05, Math.max(0.0005, dtMs / 1000));

      // 1. Poll DualShock 4 / DualSense / Xbox at full monitor refresh (240Hz)
      this.input.pollGamepad(now);

      // 2. Render WebGL2 PS4 Wave background (automatically skipped during full-screen gameplay)
      this.wave.render(dt);

      // 3. Critically-damped 240Hz spring physics for horizontal Content Rail & Home <-> Function Area morph
      if (this.phase === 'home') {
        const diff = this.railTargetX - this.railCurrentX;
        if (Math.abs(diff) > 0.08) {
          const alpha = 1 - Math.exp(-16.5 * dt);
          this.railCurrentX += diff * alpha;
          this.elContentRail.style.transform = `translate3d(${this.railCurrentX.toFixed(2)}px, 0, 0)`;
        } else if (diff !== 0) {
          this.railCurrentX = this.railTargetX;
          this.elContentRail.style.transform = `translate3d(${this.railCurrentX.toFixed(2)}px, 0, 0)`;
        }

        if (this.funcMorph !== this.targetFuncMorph) {
          const durationMs = 380;
          const raw = Math.min(1, Math.max(0, (now - (this.funcAnimStart || 0)) / durationMs));
          // Authentic PS4 ease-out-quartic curve: snappy launch, velvety 240Hz settle
          const eased = 1 - Math.pow(1 - raw, 4);
          this.funcMorph = (this.funcAnimFrom ?? 0) + ((this.funcAnimTo ?? this.targetFuncMorph) - (this.funcAnimFrom ?? 0)) * eased;
          if (raw >= 1) this.funcMorph = this.targetFuncMorph;
          this._applyFuncMorph();
        }
      }

      // 4. Tick active shadPS4 Web Runtime 240Hz game
      if (this.games.isRunningVisible()) {
        this.games.tick(dt, this.perf.fps);
      }

      // 5. Record frame time into zero-allocation 240-sample ring buffer
      this.perf.recordFrame(dtMs, now);

      requestAnimationFrame(frame);
    };

    requestAnimationFrame(frame);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.__openOrbis = new OpenOrbisApp();
});
