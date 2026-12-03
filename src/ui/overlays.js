// OpenOrbis-OS System Applications, Settings Tree, GoldHEN, Package Installer, Quick Menu, Share Menu & OSK
import { BUILTIN_THEMES } from '../engine/waveShader.js';

export class OrbisOverlays {
  constructor(app) {
    this.app = app;
    this.overlayEl = document.getElementById('system-overlay');
    this.titleEl = document.getElementById('overlay-title');
    this.breadcrumbEl = document.getElementById('overlay-breadcrumb');
    this.headerRightEl = document.getElementById('overlay-header-right');
    this.bodyEl = document.getElementById('overlay-body');
    this.backBtn = document.getElementById('overlay-back-btn');

    this.quickMenuEl = document.getElementById('quick-menu');
    this.quickMenuPanel = document.getElementById('quick-menu-panel');
    this.shareMenuEl = document.getElementById('share-menu');
    this.shareMenuPanel = document.getElementById('share-menu-panel');
    this.optionsMenuEl = document.getElementById('options-menu');
    this.optionsMenuPanel = document.getElementById('options-menu-panel');
    this.oskModalEl = document.getElementById('osk-modal');
    this.oskPanelEl = document.getElementById('osk-panel');

    this.currentApp = null;
    this.settingsTab = 'sound-screen';
    this.libraryTab = 'games';
    this.oskCallback = null;
    this.oskValue = '';

    this.backBtn?.addEventListener('click', () => this.closeOverlay());
    document.getElementById('quick-menu-backdrop')?.addEventListener('click', () => this.closeDrawers());
    document.getElementById('share-menu-backdrop')?.addEventListener('click', () => this.closeDrawers());
    document.getElementById('options-menu-backdrop')?.addEventListener('click', () => this.closeDrawers());
  }

  isAnyOpen() {
    return (
      !this.overlayEl.classList.contains('hidden') ||
      !this.quickMenuEl.classList.contains('hidden') ||
      !this.shareMenuEl.classList.contains('hidden') ||
      !this.optionsMenuEl.classList.contains('hidden') ||
      !this.oskModalEl.classList.contains('hidden')
    );
  }

  closeDrawers() {
    this.quickMenuEl.classList.add('hidden');
    this.shareMenuEl.classList.add('hidden');
    this.optionsMenuEl.classList.add('hidden');
    this.oskModalEl.classList.add('hidden');
  }

  closeOverlay() {
    if (!this.oskModalEl.classList.contains('hidden')) {
      this.oskModalEl.classList.add('hidden');
      this.app.audio.play('cancel');
      return;
    }
    if (
      !this.quickMenuEl.classList.contains('hidden') ||
      !this.shareMenuEl.classList.contains('hidden') ||
      !this.optionsMenuEl.classList.contains('hidden')
    ) {
      this.closeDrawers();
      this.app.audio.play('cancel');
      return;
    }
    if (!this.overlayEl.classList.contains('hidden')) {
      this.overlayEl.classList.add('hidden');
      this.currentApp = null;
      this.app.audio.duckBGM(false);
      this.app.audio.play('cancel');
    }
  }

  openApp(appId, subTab = null) {
    this.closeDrawers();
    this.currentApp = appId;
    this.overlayEl.classList.remove('hidden');
    this.app.audio.duckBGM(true);
    this.headerRightEl.innerHTML = '';

    switch (appId) {
      case 'settings':
        if (subTab) this.settingsTab = subTab;
        this._renderSettings();
        break;
      case 'goldhen':
        this._renderGoldHEN();
        break;
      case 'library':
        if (subTab) this.libraryTab = subTab;
        this._renderLibrary();
        break;
      case 'ps-store':
        this._renderStore();
        break;
      case 'capture-gallery':
        this._renderCaptureGallery();
        break;
      case 'media-player':
        this._renderMediaPlayer();
        break;
      case 'browser':
        this._renderBrowser();
        break;
      case 'trophies':
        this._renderTrophies();
        break;
      case 'notifications':
        this._renderNotifications();
        break;
      case 'friends':
        this._renderFriends();
        break;
      case 'messages':
        this._renderMessages();
        break;
      case 'party':
        this._renderParty();
        break;
      case 'profile':
        this._renderProfile();
        break;
      case 'power':
        this._renderPower();
        break;
      case 'whats-new':
        this._renderWhatsNew();
        break;
      default:
        this._renderWhatsNew();
    }
  }

  // -------------------------------------------------------------------------
  // SETTINGS (Full PS4 Settings Tree)
  // -------------------------------------------------------------------------
  _renderSettings() {
    this.titleEl.textContent = 'Settings';
    const tabs = [
      { id: 'sound-screen', label: 'Sound and Screen (240Hz)' },
      { id: 'themes', label: 'Themes' },
      { id: 'devices', label: 'Devices & Controllers' },
      { id: 'storage', label: 'Storage' },
      { id: 'network', label: 'Network' },
      { id: 'system', label: 'System & Software' },
    ];
    const activeTabObj = tabs.find((t) => t.id === this.settingsTab) || tabs[0];
    this.breadcrumbEl.textContent = `> ${activeTabObj.label}`;

    const s = this.app.store.state.settings;

    let contentHtml = '';
    if (this.settingsTab === 'sound-screen') {
      contentHtml = `
        <div class="panel-section">
          <h3>240Hz Video Output &amp; Frame Pacing</h3>
          <div class="setting-row">
            <div>
              <div class="setting-label">Detected Display Refresh</div>
              <div class="setting-sub">Live browser rAF pacing &bull; GPU Backend: ${this.app.wave.backend}</div>
            </div>
            <span class="pill-accent">${this.app.perf.detectedHz} Hz (${this.app.perf.fps} FPS)</span>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-label">Wave Shader Render Resolution</div>
              <div class="setting-sub">Performance (0.65x) locks 240Hz on integrated GPUs; Balanced (1.0x) is native crispness.</div>
            </div>
            <div class="segmented" id="seg-quality">
              <button data-val="performance" class="${s.renderQuality === 'performance' ? 'active' : ''}">Performance</button>
              <button data-val="balanced" class="${s.renderQuality === 'balanced' ? 'active' : ''}">Balanced</button>
              <button data-val="ultra" class="${s.renderQuality === 'ultra' ? 'active' : ''}">Ultra</button>
            </div>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-label">240Hz Ultra-Low-Latency Compositing</div>
              <div class="setting-sub">Disables heavy animated backdrop-blur passes so every frame stays under 4.16 ms.</div>
            </div>
            <button class="toggle-btn ${s.ultraLowLatency ? 'on' : ''}" id="toggle-ull">${s.ultraLowLatency ? 'ON' : 'OFF'}</button>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-label">Function Area Dimmer</div>
              <div class="setting-sub">Smoothly dims the background when navigating the top Function Bar.</div>
            </div>
            <button class="toggle-btn ${s.showFunctionDimmer ? 'on' : ''}" id="toggle-dimmer">${s.showFunctionDimmer ? 'ON' : 'OFF'}</button>
          </div>
        </div>
        <div class="panel-section">
          <h3>Audio Output Settings (Web Audio 48kHz)</h3>
          <div class="setting-row">
            <div>
              <div class="setting-label">Master Volume (${Math.round(s.volume * 100)}%)</div>
              <div class="setting-sub">Controls ambient Home BGM and PS4 UI sound effects.</div>
            </div>
            <input type="range" id="range-volume" min="0" max="100" value="${Math.round(s.volume * 100)}" />
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-label">System Music (Home BGM)</div>
              <div class="setting-sub">Ambient PS4-inspired harmonic pad.</div>
            </div>
            <button class="toggle-btn ${s.bgmEnabled ? 'on' : ''}" id="toggle-bgm">${s.bgmEnabled ? 'ON' : 'OFF'}</button>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-label">Key Tone (UI Sound Effects)</div>
              <div class="setting-sub">Zero-latency cursor, confirm, back, and notification chimes.</div>
            </div>
            <button class="toggle-btn ${s.sfxEnabled ? 'on' : ''}" id="toggle-sfx">${s.sfxEnabled ? 'ON' : 'OFF'}</button>
          </div>
        </div>
      `;
    } else if (this.settingsTab === 'themes') {
      const themes = this.app.store.getAllThemes();
      const activeId = this.app.store.state.selectedThemeId;
      contentHtml = `
        <div class="panel-section">
          <div class="section-head-row">
            <div>
              <h3>Select Theme</h3>
              <p class="setting-sub">Switch between 240Hz WebGL2 Flow/Dual/Particle shaders or import a custom background image/video.</p>
            </div>
            <label class="orbis-cta small" style="cursor:pointer;">
              + Import Custom Theme
              <input type="file" id="input-theme-file" accept="image/*,video/webm,video/mp4" hidden />
            </label>
          </div>
          <div class="theme-grid">
            ${themes
              .map(
                (t) => `
              <div class="theme-card ${t.id === activeId ? 'selected' : ''}" data-theme-id="${t.id}">
                <div class="theme-preview" style="background: ${t.previewGradient || '#003791'}; ${t.customUrl && t.customType === 'image' ? `background-image:url('${t.customUrl}');background-size:cover;background-position:center;` : ''}">
                  ${t.id === activeId ? '<span class="in-use-badge">In Use</span>' : ''}
                </div>
                <div class="theme-info">
                  <div class="theme-name">${t.name}</div>
                  <div class="theme-tags">${(t.tags || ['Custom']).map((tag) => `<span>${tag}</span>`).join('')}</div>
                  <div class="theme-actions">
                    <button class="orbis-secondary-btn small btn-apply-theme" data-id="${t.id}">${t.id === activeId ? 'Active' : 'Apply'}</button>
                    ${t.isCustom ? `<button class="orbis-secondary-btn small danger btn-delete-theme" data-id="${t.id}">Delete</button>` : ''}
                  </div>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `;
    } else if (this.settingsTab === 'devices') {
      const p = this.app.store.getActiveProfile();
      contentHtml = `
        <div class="panel-section">
          <h3>Controllers (DUALSHOCK 4 / DualSense / Xbox)</h3>
          <div class="setting-row">
            <div>
              <div class="setting-label">Active Input Device</div>
              <div class="setting-sub">Polled inside the 240Hz rAF loop for minimum latency.</div>
            </div>
            <span class="pill-accent">${this.app.input.connectedGamepadName || 'Keyboard / Mouse'}</span>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-label">Player ${p.slot} Light Bar Color (${p.ledName})</div>
              <div class="setting-sub">Press Alt+1..4 anytime to switch between Player 1 (Blue), P2 (Red), P3 (Green), P4 (Pink).</div>
            </div>
            <div class="led-swatch-row">
              ${this.app.store.state.profiles
                .map(
                  (prof, idx) => `
                <button class="led-btn ${idx === this.app.store.state.activeProfileIndex ? 'active' : ''}" data-pidx="${idx}" style="--led:${prof.led}">
                  <span class="led-dot"></span> P${prof.slot}
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        </div>
        <div class="panel-section">
          <h3>OpenOrbis-OS Keyboard Shortcuts</h3>
          <div class="controls-grid">
            <div><kbd>Arrows</kbd> / <kbd>WASD</kbd> Navigate</div>
            <div><kbd>Enter</kbd> / <kbd>Space</kbd> Confirm (×)</div>
            <div><kbd>Esc</kbd> / <kbd>Backspace</kbd> Back (○)</div>
            <div><kbd>T</kbd> / <kbd>↑</kbd> Function Row (△)</div>
            <div><kbd>Tab</kbd> / <kbd>O</kbd> Options Menu</div>
            <div><kbd>F1</kbd> Quick Menu Overlay</div>
            <div><kbd>F3</kbd> Install PKG</div>
            <div><kbd>F4</kbd> GoldHEN Menu</div>
            <div><kbd>F9</kbd> Share / Screenshot</div>
            <div><kbd>M</kbd> Mute / Unmute Audio</div>
          </div>
        </div>
      `;
    } else if (this.settingsTab === 'storage') {
      const gamesMB = this.app.store.state.tiles.reduce((acc, t) => acc + (t.sizeMB || 20), 0);
      const themesMB = 42 + this.app.store.state.customThemes.length * 18;
      const capturesMB = Math.max(1, this.app.store.state.captures.length * 2);
      const totalGB = 500;
      const usedGB = ((gamesMB + themesMB + capturesMB + 42000) / 1024).toFixed(1);
      contentHtml = `
        <div class="panel-section">
          <h3>System Storage (Browser Virtual SSD)</h3>
          <div class="storage-bar-wrap">
            <div class="storage-bar">
              <div class="storage-seg apps" style="width: 12%"></div>
              <div class="storage-seg themes" style="width: 3%"></div>
              <div class="storage-seg captures" style="width: 2%"></div>
              <div class="storage-seg system" style="width: 8%"></div>
            </div>
            <div class="storage-meta">
              <span>Used: <strong>${usedGB} GB</strong> / ${totalGB} GB</span>
              <span>Free Space: <strong>${(totalGB - Number(usedGB)).toFixed(1)} GB</strong></span>
            </div>
          </div>
          <div class="setting-row"><div class="setting-label">Applications &amp; shadPS4 Games</div><span>${gamesMB} MB</span></div>
          <div class="setting-row"><div class="setting-label">Themes (${this.app.store.getAllThemes().length} installed)</div><span>${themesMB} MB</span></div>
          <div class="setting-row"><div class="setting-label">Capture Gallery (${this.app.store.state.captures.length} items)</div><span>${capturesMB} MB</span></div>
          <div class="setting-row"><div class="setting-label">OpenOrbis-OS System</div><span>41.0 GB</span></div>
        </div>
      `;
    } else if (this.settingsTab === 'network') {
      contentHtml = `
        <div class="panel-section">
          <h3>Network Status</h3>
          <div class="setting-row"><div class="setting-label">Internet Connection</div><span class="pill-accent">${navigator.onLine ? 'Connected' : 'Offline'}</span></div>
          <div class="setting-row"><div class="setting-label">Connection Method</div><span>Browser Native Stack</span></div>
          <div class="setting-row"><div class="setting-label">GoldHEN FTP Server</div><span>${this.app.store.state.goldhen.ftpServer ? 'Listening (Port 2121 Sim)' : 'Disabled'}</span></div>
          <div class="setting-row"><div class="setting-label">NAT Type</div><span>Type 2 (Open Web)</span></div>
        </div>
      `;
    } else {
      contentHtml = `
        <div class="panel-section">
          <h3>System Information</h3>
          <div class="setting-row"><div class="setting-label">System Software</div><span>OpenOrbis-OS v1.0.2 (Web 240Hz)</span></div>
          <div class="setting-row"><div class="setting-label">Based On</div><span>stormwiwormPI/OpenOrbis-OS</span></div>
          <div class="setting-row"><div class="setting-label">Graphics Engine</div><span>${this.app.wave.backend} Single-Pass Analytical Wave</span></div>
          <div class="setting-row"><div class="setting-label">24-Hour Clock</div>
            <button class="toggle-btn ${s.clock24h ? 'on' : ''}" id="toggle-24h">${s.clock24h ? 'ON' : 'OFF'}</button>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-label">Skip Boot Splash on Next Launch</div>
              <div class="setting-sub">Jump directly to the OpenOrbis-OS Home screen.</div>
            </div>
            <button class="toggle-btn ${s.skipBootNextTime ? 'on' : ''}" id="toggle-skipboot">${s.skipBootNextTime ? 'ON' : 'OFF'}</button>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-label">Initialize OpenOrbis-OS (Reset State)</div>
              <div class="setting-sub">Clears saved themes, captures, trophies, and settings from localStorage.</div>
            </div>
            <button class="orbis-secondary-btn danger" id="btn-reset-os">Reset Console</button>
          </div>
        </div>
      `;
    }

    this.bodyEl.innerHTML = `
      <div class="split-layout">
        <aside class="split-sidebar">
          ${tabs
            .map(
              (t) =>
                `<button class="sidebar-item ${t.id === this.settingsTab ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`
            )
            .join('')}
        </aside>
        <div class="split-content">${contentHtml}</div>
      </div>
    `;

    // Bind sidebar
    this.bodyEl.querySelectorAll('.sidebar-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.settingsTab = btn.dataset.tab;
        this.app.audio.play('cursor');
        this._renderSettings();
      });
    });

    // Bind controls
    this.bodyEl.querySelectorAll('#seg-quality button').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.app.store.state.settings.renderQuality = btn.dataset.val;
        this.app.wave.setQuality(btn.dataset.val);
        this.app.store.save();
        this.app.audio.play('decide');
        this._renderSettings();
      });
    });

    this.bodyEl.querySelector('#toggle-ull')?.addEventListener('click', () => {
      const next = !this.app.store.state.settings.ultraLowLatency;
      this.app.store.state.settings.ultraLowLatency = next;
      document.body.classList.toggle('ultra-low-latency', next);
      this.app.store.save();
      this.app.audio.play('decide');
      this._renderSettings();
    });

    this.bodyEl.querySelector('#toggle-dimmer')?.addEventListener('click', () => {
      this.app.store.state.settings.showFunctionDimmer = !this.app.store.state.settings.showFunctionDimmer;
      this.app.store.save();
      this.app.audio.play('decide');
      this._renderSettings();
    });

    this.bodyEl.querySelector('#range-volume')?.addEventListener('input', (e) => {
      const vol = Number(e.target.value) / 100;
      this.app.store.state.settings.volume = vol;
      this.app.audio.setVolume(vol);
      this.app.store.save();
    });

    this.bodyEl.querySelector('#toggle-bgm')?.addEventListener('click', () => {
      const next = !this.app.store.state.settings.bgmEnabled;
      this.app.store.state.settings.bgmEnabled = next;
      this.app.audio.setBGMEnabled(next);
      this.app.store.save();
      this.app.audio.play('decide');
      this._renderSettings();
    });

    this.bodyEl.querySelector('#toggle-sfx')?.addEventListener('click', () => {
      const next = !this.app.store.state.settings.sfxEnabled;
      this.app.store.state.settings.sfxEnabled = next;
      this.app.audio.setSFXEnabled(next);
      this.app.store.save();
      this._renderSettings();
    });

    this.bodyEl.querySelector('#toggle-24h')?.addEventListener('click', () => {
      this.app.store.state.settings.clock24h = !this.app.store.state.settings.clock24h;
      this.app.store.save();
      this.app.audio.play('decide');
      this._renderSettings();
    });

    this.bodyEl.querySelector('#toggle-skipboot')?.addEventListener('click', () => {
      this.app.store.state.settings.skipBootNextTime = !this.app.store.state.settings.skipBootNextTime;
      this.app.store.save();
      this.app.audio.play('decide');
      this._renderSettings();
    });

    this.bodyEl.querySelector('#btn-reset-os')?.addEventListener('click', () => {
      this.app.store.resetAll();
      this.app.notify('OpenOrbis-OS Initialized', 'Reloading default console state...');
      setTimeout(() => window.location.reload(), 650);
    });

    this.bodyEl.querySelectorAll('.btn-apply-theme').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.app.applyTheme(btn.dataset.id);
        this.app.unlockTrophy('tr-theme');
        this._renderSettings();
      });
    });

    this.bodyEl.querySelectorAll('.btn-delete-theme').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.app.store.deleteCustomTheme(btn.dataset.id);
        this.app.applyTheme(this.app.store.state.selectedThemeId);
        this.app.notify('Theme Deleted', 'Custom theme removed from Storage.');
        this._renderSettings();
      });
    });

    this.bodyEl.querySelector('#input-theme-file')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) this._importCustomThemeFile(file, () => this._renderSettings());
    });

    this.bodyEl.querySelectorAll('.led-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.app.switchProfile(Number(btn.dataset.pidx));
        this._renderSettings();
      });
    });
  }

  _importCustomThemeFile(file, onDone) {
    const isVideo = file.type.startsWith('video/');
    const reader = new FileReader();
    reader.onload = () => {
      const customTheme = {
        id: `custom-${Date.now()}`,
        name: file.name.replace(/\.[^.]+$/, '').slice(0, 28),
        category: 'Custom',
        isCustom: true,
        customType: isVideo ? 'video' : 'image',
        customUrl: isVideo ? URL.createObjectURL(file) : reader.result,
        tags: ['Custom PKG', isVideo ? 'Dynamic Video' : 'HD Wallpaper'],
        focusColor: '#4cc2ff',
        mode: 0,
        top: BUILTIN_THEMES[0].top,
        mid: BUILTIN_THEMES[0].mid,
        bot: BUILTIN_THEMES[0].bot,
        ribbonA: BUILTIN_THEMES[0].ribbonA,
        ribbonB: BUILTIN_THEMES[0].ribbonB,
      };
      this.app.store.addCustomTheme(customTheme);
      this.app.applyTheme(customTheme.id);
      this.app.unlockTrophy('tr-theme');
      this.app.notify('Custom Theme Installed', `${customTheme.name} applied to Home screen.`);
      if (onDone) onDone();
    };
    if (isVideo) {
      reader.onload();
    } else {
      reader.readAsDataURL(file);
    }
  }

  // -------------------------------------------------------------------------
  // GOLDHEN MENU (F4)
  // -------------------------------------------------------------------------
  _renderGoldHEN() {
    this.titleEl.textContent = 'GoldHEN';
    this.breadcrumbEl.textContent = `> ${this.app.store.state.goldhen.version}`;
    const g = this.app.store.state.goldhen;

    const toggleItems = [
      { key: 'fpsOverlay', label: '240Hz FPS & Frame-Time Overlay', desc: 'Displays live FPS, 1% low, frame time (ms), and frametime sparkline graph.' },
      { key: 'unlock240Hz', label: '240Hz Immediate Frame Pacing', desc: 'Uses desynchronized canvas & compositor-only transforms for sub-4.16ms frames.' },
      { key: 'ftpServer', label: 'FTP Server (Port 2121)', desc: 'Simulated GoldHEN FTP payload server status.' },
      { key: 'binLoader', label: 'BinLoader Server (Port 9090)', desc: 'Accepts homebrew payload injection.' },
      { key: 'klogServer', label: 'Klog Server (Port 3232)', desc: 'Kernel / Web Runtime diagnostic stream.' },
      { key: 'cheatsEnabled', label: 'GoldHEN Cheats Manager', desc: 'Enable runtime patches & cheats for shadPS4 titles.' },
      { key: 'patchesEnabled', label: '60/120/240 FPS Game Patches', desc: 'Unlock high-refresh-rate gameplay across all built-in titles.' },
    ];

    this.bodyEl.innerHTML = `
      <div class="goldhen-banner">
        <div>
          <div class="goldhen-badge">GOLDHEN ${g.version}</div>
          <h3>OpenOrbis-OS Homebrew Enabler &amp; 240Hz Performance Suite</h3>
          <p>Toggle live frame-time telemetry, open Package Installer (F3), or inspect active runtime services.</p>
        </div>
        <button class="orbis-cta" id="btn-gh-pkg">Open Package Installer (F3)</button>
      </div>
      <div class="panel-section">
        ${toggleItems
          .map(
            (item) => `
          <div class="setting-row">
            <div>
              <div class="setting-label">${item.label}</div>
              <div class="setting-sub">${item.desc}</div>
            </div>
            <button class="toggle-btn ${g[item.key] ? 'on' : ''}" data-gh-key="${item.key}">${g[item.key] ? 'ON' : 'OFF'}</button>
          </div>
        `
          )
          .join('')}
      </div>
    `;

    this.bodyEl.querySelector('#btn-gh-pkg')?.addEventListener('click', () => {
      this.openApp('library', 'install-pkg');
    });

    this.bodyEl.querySelectorAll('[data-gh-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.ghKey;
        g[key] = !g[key];
        this.app.store.save();
        this.app.audio.play('decide');
        if (key === 'fpsOverlay') {
          this.app.perf.setHudVisible(g.fpsOverlay);
          if (g.fpsOverlay) this.app.unlockTrophy('tr-240hz');
        }
        this._renderGoldHEN();
      });
    });
  }

  // -------------------------------------------------------------------------
  // LIBRARY & PACKAGE INSTALLER (F3)
  // -------------------------------------------------------------------------
  _renderLibrary() {
    this.titleEl.textContent = 'Library';
    const tabs = [
      { id: 'games', label: 'Games (shadPS4)' },
      { id: 'apps', label: 'Applications' },
      { id: 'install-pkg', label: 'Install PKG (F3)' },
    ];
    this.breadcrumbEl.textContent = `> ${tabs.find((t) => t.id === this.libraryTab)?.label || ''}`;

    let contentHtml = '';
    if (this.libraryTab === 'install-pkg') {
      this.app.unlockTrophy('tr-pkg');
      contentHtml = `
        <div class="panel-section">
          <h3>Package Installer (Themes &amp; Homebrew)</h3>
          <p class="setting-sub" style="margin-bottom:16px;">
            Drop any image/video background to install it as a Custom PS4 Theme (just like OpenOrbis-OS v1.0.2 Theme PKG auto-detection), or select a community package below.
          </p>
          <label class="dropzone" id="pkg-dropzone">
            <input type="file" id="pkg-file-input" accept="image/*,video/webm,video/mp4,.pkg,.json" hidden />
            <div class="dropzone-title">Drop Image / WebM / MP4 Theme File Here</div>
            <div class="dropzone-sub">Automatically installs directly into Settings → Themes (never clutters Games)</div>
          </label>
          <div class="pkg-list">
            <div class="pkg-item">
              <div>
                <div class="setting-label">PS4_Dynamic_Cyber_Grid_240Hz.pkg <span class="pill-accent">THEME</span></div>
                <div class="setting-sub">High-contrast OLED midnight theme pack &bull; 14.2 MB</div>
              </div>
              <button class="orbis-cta small" id="btn-install-sample-theme">Install</button>
            </div>
            <div class="pkg-item">
              <div>
                <div class="setting-label">shadPS4_240Hz_Motion_Benchmark_v1.02.pkg <span class="pill-accent">HOMEBREW</span></div>
                <div class="setting-sub">Already installed &bull; Launch directly from Home or Library</div>
              </div>
              <button class="orbis-secondary-btn small" id="btn-launch-bench">Launch</button>
            </div>
          </div>
        </div>
      `;
    } else {
      const list = this.app.store.state.tiles.filter((t) =>
        this.libraryTab === 'games' ? t.type === 'game' : t.type === 'app'
      );
      contentHtml = `
        <div class="library-grid">
          ${list
            .map(
              (item) => `
            <button class="library-card" data-tile-id="${item.id}">
              <div class="library-art" style="background:${item.gradient}">
                <span class="library-badge">${item.badge}</span>
              </div>
              <div class="library-meta">
                <div class="library-title">${item.title}</div>
                <div class="library-size">${item.sizeMB || 24} MB</div>
              </div>
            </button>
          `
            )
            .join('')}
        </div>
      `;
    }

    this.bodyEl.innerHTML = `
      <div class="split-layout">
        <aside class="split-sidebar">
          ${tabs
            .map(
              (t) =>
                `<button class="sidebar-item ${t.id === this.libraryTab ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`
            )
            .join('')}
        </aside>
        <div class="split-content">${contentHtml}</div>
      </div>
    `;

    this.bodyEl.querySelectorAll('.sidebar-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.libraryTab = btn.dataset.tab;
        this.app.audio.play('cursor');
        this._renderLibrary();
      });
    });

    this.bodyEl.querySelectorAll('.library-card').forEach((card) => {
      card.addEventListener('click', () => {
        const tile = this.app.store.state.tiles.find((t) => t.id === card.dataset.tileId);
        if (tile) {
          this.closeOverlay();
          this.app.activateTile(tile);
        }
      });
    });

    this.bodyEl.querySelector('#pkg-file-input')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) this._importCustomThemeFile(file, () => this.openApp('settings', 'themes'));
    });

    this.bodyEl.querySelector('#btn-install-sample-theme')?.addEventListener('click', () => {
      this.app.applyTheme('particle-midnight');
      this.app.unlockTrophy('tr-theme');
      this.app.notify('PKG Installed', 'Installed & applied Particle (Obsidian Starfield) theme.');
    });

    this.bodyEl.querySelector('#btn-launch-bench')?.addEventListener('click', () => {
      this.closeOverlay();
      this.app.launchGame('motion-240hz', '240Hz Motion Test');
    });
  }

  // -------------------------------------------------------------------------
  // PLAYSTATION STORE (HOMEBREW & THEMES)
  // -------------------------------------------------------------------------
  _renderStore() {
    this.titleEl.textContent = 'PlayStation Store';
    this.breadcrumbEl.textContent = '> OpenOrbis Homebrew & Dynamic Themes';
    this.bodyEl.innerHTML = `
      <div class="store-hero">
        <div>
          <span class="pill-accent">FEATURED 240HZ SHOWCASE</span>
          <h3>OpenOrbis-OS v1.0.2 Web Edition</h3>
          <p>All community themes and 240Hz WebGL/Canvas homebrew run natively inside your browser with zero downloads required.</p>
        </div>
        <button class="orbis-cta" id="btn-store-try-240">Launch 240Hz Motion Test</button>
      </div>
      <div class="panel-section">
        <h3>Featured Dynamic WebGL2 Themes</h3>
        <div class="theme-grid">
          ${BUILTIN_THEMES.map(
            (t) => `
            <div class="theme-card">
              <div class="theme-preview" style="background:${t.previewGradient}"></div>
              <div class="theme-info">
                <div class="theme-name">${t.name}</div>
                <div class="theme-tags">${t.tags.map((tag) => `<span>${tag}</span>`).join('')}</div>
                <button class="orbis-cta small btn-store-theme" data-id="${t.id}">Download &amp; Apply (Free)</button>
              </div>
            </div>
          `
          ).join('')}
        </div>
      </div>
    `;

    this.bodyEl.querySelector('#btn-store-try-240')?.addEventListener('click', () => {
      this.closeOverlay();
      this.app.launchGame('motion-240hz', '240Hz Motion Test');
    });

    this.bodyEl.querySelectorAll('.btn-store-theme').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.app.applyTheme(btn.dataset.id);
        this.app.unlockTrophy('tr-theme');
        this.app.notify('Theme Applied', 'New dynamic 240Hz theme is now active.');
      });
    });
  }

  // -------------------------------------------------------------------------
  // CAPTURE GALLERY
  // -------------------------------------------------------------------------
  _renderCaptureGallery() {
    this.titleEl.textContent = 'Capture Gallery';
    this.breadcrumbEl.textContent = `> ${this.app.store.state.captures.length} Screenshots`;
    const caps = this.app.store.state.captures;

    this.headerRightEl.innerHTML = `<button class="orbis-cta small" id="btn-cap-now">Capture Now (F9)</button>`;
    this.headerRightEl.querySelector('#btn-cap-now')?.addEventListener('click', () => {
      this.app.captureScreenshot();
      this._renderCaptureGallery();
    });

    if (!caps.length) {
      this.bodyEl.innerHTML = `
        <div class="empty-state">
          <h3>No Captures Yet</h3>
          <p>Press <kbd>F9</kbd> or click <strong>Capture Now</strong> to snap a screenshot of OpenOrbis-OS.</p>
        </div>
      `;
      return;
    }

    this.bodyEl.innerHTML = `
      <div class="capture-grid">
        ${caps
          .map(
            (c) => `
          <div class="capture-card">
            <img src="${c.dataUrl}" alt="${c.label}" />
            <div class="capture-meta">
              <div>
                <div class="setting-label">${c.label}</div>
                <div class="setting-sub">${c.createdAt}</div>
              </div>
              <a class="orbis-secondary-btn small" href="${c.dataUrl}" download="openorbis-capture.png">Save PNG</a>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // MEDIA PLAYER
  // -------------------------------------------------------------------------
  _renderMediaPlayer() {
    this.titleEl.textContent = 'Media Player';
    this.breadcrumbEl.textContent = '> Web Audio Soundscapes & Local Media';
    const s = this.app.store.state.settings;
    this.bodyEl.innerHTML = `
      <div class="panel-section">
        <h3>OpenOrbis-OS Ambient Sound Engine</h3>
        <div class="setting-row">
          <div>
            <div class="setting-label">PS4 Orbis Ambient Flow (Synthesized 48kHz)</div>
            <div class="setting-sub">Continuous harmonic pad running natively on Web Audio API.</div>
          </div>
          <button class="toggle-btn ${s.bgmEnabled ? 'on' : ''}" id="mp-toggle-bgm">${s.bgmEnabled ? 'PLAYING' : 'PAUSED'}</button>
        </div>
        <div class="setting-row">
          <div>
            <div class="setting-label">Play Local Audio File (.mp3 / .ogg / .wav)</div>
            <div class="setting-sub">Stream your own music while browsing OpenOrbis-OS at 240Hz.</div>
          </div>
          <label class="orbis-cta small" style="cursor:pointer;">
            Browse Audio
            <input type="file" id="mp-audio-file" accept="audio/*" hidden />
          </label>
        </div>
        <audio id="mp-audio-el" controls style="width:100%;margin-top:14px;display:none;"></audio>
      </div>
    `;

    this.bodyEl.querySelector('#mp-toggle-bgm')?.addEventListener('click', () => {
      const next = !this.app.store.state.settings.bgmEnabled;
      this.app.store.state.settings.bgmEnabled = next;
      this.app.audio.setBGMEnabled(next);
      this.app.store.save();
      this._renderMediaPlayer();
    });

    this.bodyEl.querySelector('#mp-audio-file')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const el = this.bodyEl.querySelector('#mp-audio-el');
      el.src = URL.createObjectURL(file);
      el.style.display = 'block';
      el.play();
      this.app.notify('Now Playing', file.name);
    });
  }

  // -------------------------------------------------------------------------
  // INTERNET BROWSER
  // -------------------------------------------------------------------------
  _renderBrowser() {
    this.titleEl.textContent = 'Internet Browser';
    this.breadcrumbEl.textContent = '> OpenOrbis Web Bookmarks';
    this.bodyEl.innerHTML = `
      <div class="panel-section">
        <div class="browser-bar">
          <input type="text" id="browser-url-input" class="orbis-input" value="https://github.com/stormwiwormPI/OpenOrbis-OS" />
          <button class="orbis-secondary-btn" id="btn-open-osk">OSK</button>
          <button class="orbis-cta small" id="btn-browser-go">Open Tab</button>
        </div>
        <div class="bookmark-grid">
          <a class="bookmark-card" href="https://github.com/stormwiwormPI/OpenOrbis-OS" target="_blank" rel="noopener">
            <div class="setting-label">OpenOrbis-OS on GitHub</div>
            <div class="setting-sub">Original Linux-based PS4 Orbis OS project by stormiewormie</div>
          </a>
          <a class="bookmark-card" href="https://github.com/shadps4-emu/shadPS4" target="_blank" rel="noopener">
            <div class="setting-label">shadPS4 Emulator</div>
            <div class="setting-sub">Open-source PlayStation 4 emulator for Windows, Linux &amp; macOS</div>
          </a>
          <a class="bookmark-card" href="https://www.testufo.com/" target="_blank" rel="noopener">
            <div class="setting-label">Blur Busters TestUFO</div>
            <div class="setting-sub">External 240Hz refresh rate &amp; motion blur verifier</div>
          </a>
        </div>
      </div>
    `;

    const input = this.bodyEl.querySelector('#browser-url-input');
    this.bodyEl.querySelector('#btn-open-osk')?.addEventListener('click', () => {
      this.openOSK(input.value, (val) => {
        input.value = val;
      });
    });
    this.bodyEl.querySelector('#btn-browser-go')?.addEventListener('click', () => {
      let url = input.value.trim();
      if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
      window.open(url, '_blank', 'noopener');
    });
  }

  // -------------------------------------------------------------------------
  // TROPHIES
  // -------------------------------------------------------------------------
  _renderTrophies() {
    this.titleEl.textContent = 'Trophies';
    const trophies = this.app.store.state.trophies;
    const unlocked = trophies.filter((t) => t.unlocked).length;
    const pct = Math.round((unlocked / trophies.length) * 100);
    this.breadcrumbEl.textContent = `> ${unlocked}/${trophies.length} (${pct}%)`;

    this.bodyEl.innerHTML = `
      <div class="panel-section">
        <div class="trophy-summary">
          <div>
            <h3>OpenOrbis-OS Web Edition</h3>
            <p class="setting-sub">Complete console actions to unlock Platinum.</p>
          </div>
          <div class="trophy-pct">${pct}%</div>
        </div>
        <div class="trophy-list">
          ${trophies
            .map(
              (tr) => `
            <div class="trophy-row ${tr.unlocked ? 'unlocked' : 'locked'}">
              <div class="trophy-grade ${tr.grade.toLowerCase()}">${tr.grade}</div>
              <div class="trophy-info">
                <div class="setting-label">${tr.title}</div>
                <div class="setting-sub">${tr.desc}</div>
              </div>
              <div class="trophy-status">${tr.unlocked ? `Unlocked • ${tr.unlockedAt}` : 'Locked'}</div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // NOTIFICATIONS / FRIENDS / MESSAGES / PARTY / PROFILE / POWER / WHATS NEW
  // -------------------------------------------------------------------------
  _renderNotifications() {
    this.titleEl.textContent = 'Notifications';
    this.breadcrumbEl.textContent = `> ${this.app.store.state.notifications.length} Items`;
    this.bodyEl.innerHTML = `
      <div class="panel-section">
        ${this.app.store.state.notifications
          .map(
            (n) => `
          <div class="setting-row">
            <div>
              <div class="setting-label">${n.title}</div>
              <div class="setting-sub">${n.body}</div>
            </div>
            <span class="setting-sub">${n.time}</span>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  _renderFriends() {
    this.titleEl.textContent = 'Friends';
    this.breadcrumbEl.textContent = '> Online (3)';
    const friends = [
      { name: 'stormiewormie', game: 'OpenOrbis-OS v1.0.2', status: 'Online' },
      { name: 'shadPS4_Dev', game: 'Wave Runner 240 (240 FPS)', status: 'Online' },
      { name: 'GoldHEN_Tester', game: 'Settings → Themes', status: 'Online' },
      { name: 'RetroOrbis', game: 'Last online 2 hours ago', status: 'Offline' },
    ];
    this.bodyEl.innerHTML = `
      <div class="panel-section">
        ${friends
          .map(
            (f) => `
          <div class="setting-row">
            <div>
              <div class="setting-label">${f.name}</div>
              <div class="setting-sub">${f.game}</div>
            </div>
            <span class="${f.status === 'Online' ? 'pill-accent' : 'setting-sub'}">${f.status}</span>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  _renderMessages() {
    this.titleEl.textContent = 'Messages';
    this.breadcrumbEl.textContent = '> Recent Threads';
    this.bodyEl.innerHTML = `
      <div class="panel-section">
        <div class="setting-row">
          <div>
            <div class="setting-label">stormiewormie</div>
            <div class="setting-sub">"Welcome to OpenOrbis-OS Web! Try the 240Hz Motion Test or press F4 for GoldHEN."</div>
          </div>
          <span class="setting-sub">Now</span>
        </div>
        <div class="setting-row">
          <div>
            <div class="setting-label">shadPS4 Web Runtime</div>
            <div class="setting-sub">"Desynchronized 240Hz canvas &amp; Gamepad polling active."</div>
          </div>
          <span class="setting-sub">Today</span>
        </div>
      </div>
    `;
  }

  _renderParty() {
    this.titleEl.textContent = 'Party';
    this.breadcrumbEl.textContent = '> Local 1–4 Player Session';
    this.bodyEl.innerHTML = `
      <div class="panel-section">
        <h3>Active Local Controllers</h3>
        ${this.app.store.state.profiles
          .map(
            (p, idx) => `
          <div class="setting-row">
            <div style="display:flex;align-items:center;gap:12px;">
              <span class="controller-led" style="background:${p.led};box-shadow:0 0 10px ${p.led};"></span>
              <div>
                <div class="setting-label">${p.name} (Player ${p.slot})</div>
                <div class="setting-sub">Light Bar: ${p.ledName} &bull; Level ${p.level}</div>
              </div>
            </div>
            <button class="orbis-secondary-btn small btn-party-switch" data-idx="${idx}">
              ${idx === this.app.store.state.activeProfileIndex ? 'Active' : 'Switch'}
            </button>
          </div>
        `
          )
          .join('')}
      </div>
    `;
    this.bodyEl.querySelectorAll('.btn-party-switch').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.app.switchProfile(Number(btn.dataset.idx));
        this._renderParty();
      });
    });
  }

  _renderProfile() {
    const p = this.app.store.getActiveProfile();
    this.titleEl.textContent = 'Profile';
    this.breadcrumbEl.textContent = `> ${p.name}`;
    const unlocked = this.app.store.state.trophies.filter((t) => t.unlocked).length;
    this.bodyEl.innerHTML = `
      <div class="panel-section">
        <div class="profile-hero">
          <div class="profile-avatar-lg" style="border-color:${p.led}">${p.tag}</div>
          <div>
            <h3>${p.name}</h3>
            <p class="setting-sub">Player ${p.slot} &bull; Light Bar: ${p.ledName} &bull; Level ${p.level} &bull; ${unlocked} Trophies</p>
            <div style="margin-top:12px;display:flex;gap:10px;">
              <button class="orbis-cta small" id="btn-rename-profile">Edit Profile Name (OSK)</button>
              <button class="orbis-secondary-btn small" id="btn-open-trophies">View Trophies</button>
            </div>
          </div>
        </div>
      </div>
    `;
    this.bodyEl.querySelector('#btn-rename-profile')?.addEventListener('click', () => {
      this.openOSK(p.name, (newName) => {
        if (newName.trim()) {
          p.name = newName.trim().slice(0, 20);
          this.app.store.save();
          this.app.updateStatusBar();
          this._renderProfile();
        }
      });
    });
    this.bodyEl.querySelector('#btn-open-trophies')?.addEventListener('click', () => this.openApp('trophies'));
  }

  _renderPower() {
    this.titleEl.textContent = 'Power';
    this.breadcrumbEl.textContent = '> Power Options';
    this.bodyEl.innerHTML = `
      <div class="panel-section">
        <div class="setting-row">
          <div>
            <div class="setting-label">Switch User</div>
            <div class="setting-sub">Return to the OpenOrbis-OS Profile Selection screen.</div>
          </div>
          <button class="orbis-cta small" id="btn-pwr-switch">Switch User</button>
        </div>
        <div class="setting-row">
          <div>
            <div class="setting-label">Restart OpenOrbis-OS</div>
            <div class="setting-sub">Re-run the PlayStation / OpenOrbis boot sequence.</div>
          </div>
          <button class="orbis-secondary-btn small" id="btn-pwr-restart">Restart</button>
        </div>
        <div class="setting-row">
          <div>
            <div class="setting-label">Enter Rest Mode</div>
            <div class="setting-sub">Pauses the 240Hz WebGL2 shader and dims the display until you click or press any key.</div>
          </div>
          <button class="orbis-secondary-btn small" id="btn-pwr-rest">Rest Mode</button>
        </div>
      </div>
    `;
    this.bodyEl.querySelector('#btn-pwr-switch')?.addEventListener('click', () => {
      this.closeOverlay();
      this.app.showLoginScreen();
    });
    this.bodyEl.querySelector('#btn-pwr-restart')?.addEventListener('click', () => {
      window.location.reload();
    });
    this.bodyEl.querySelector('#btn-pwr-rest')?.addEventListener('click', () => {
      this.closeOverlay();
      this.app.enterRestMode();
    });
  }

  _renderWhatsNew() {
    this.titleEl.textContent = "What's New";
    this.breadcrumbEl.textContent = '> OpenOrbis-OS v1.0.2 Web Edition';
    this.bodyEl.innerHTML = `
      <div class="panel-section">
        <h3>OpenOrbis-OS v1.0.2 — Browser Edition (240Hz Tuned)</h3>
        <p class="setting-sub" style="line-height:1.6;margin-bottom:16px;">
          Built from <strong>stormwiwormPI/OpenOrbis-OS</strong>, this web console shell brings the PlayStation 4 Orbis OS experience directly into your browser with a single-pass WebGL2 Flow Wave, GoldHEN telemetry HUD, Custom Theme importer, Capture Gallery, DUALSHOCK 4 / DualSense support, and dt-normalized spring physics tuned for 240Hz displays.
        </p>
        <div class="whatsnew-grid">
          <div class="wn-card">
            <div class="pill-accent">240HZ ENGINE</div>
            <h4>4.16ms Frame Budget</h4>
            <p>Compositor-only <code>translate3d</code> rail physics, zero-allocation frametime ring buffer, and analytical WebGL2 shader.</p>
          </div>
          <div class="wn-card">
            <div class="pill-accent">GOLDHEN v2.4b18.2</div>
            <h4>Live FPS &amp; 1% Low HUD</h4>
            <p>Press <kbd>F4</kbd> to enable the live 240Hz frametime sparkline graph and instant Package Installer (<kbd>F3</kbd>).</p>
          </div>
          <div class="wn-card">
            <div class="pill-accent">SHADPS4 WEB</div>
            <h4>4 Playable 240Hz Titles</h4>
            <p>Launch Wave Runner 240, Orbis Breaker, Astro Invaders, or the 240Hz Motion Clarity Test with suspend/resume.</p>
          </div>
        </div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // QUICK MENU (F1 / Hold PS)
  // -------------------------------------------------------------------------
  openQuickMenu() {
    this.closeDrawers();
    this.quickMenuEl.classList.remove('hidden');
    this.app.audio.play('rowSwitch');

    const s = this.app.store.state.settings;
    const g = this.app.store.state.goldhen;
    const hasGame = this.app.games.hasActiveGame();

    this.quickMenuPanel.innerHTML = `
      <div class="qm-header">
        <div class="qm-title">Quick Menu</div>
        <span class="pill-accent">${this.app.perf.fps} FPS &bull; ${this.app.perf.detectedHz}Hz</span>
      </div>
      ${
        hasGame
          ? `<button class="qm-item accent" id="qm-resume">Resume ${this.app.games.activeGame.title}</button>
             <button class="qm-item danger" id="qm-close-game">Close Application</button>`
          : ''
      }
      <div class="qm-group">
        <div class="qm-label">Sound / Volume (${Math.round(s.volume * 100)}%)</div>
        <input type="range" id="qm-vol" min="0" max="100" value="${Math.round(s.volume * 100)}" />
      </div>
      <button class="qm-item" id="qm-mute">${s.muted ? 'Unmute Audio (M)' : 'Mute Audio (M)'}</button>
      <button class="qm-item" id="qm-hud">GoldHEN 240Hz HUD: <strong>${g.fpsOverlay ? 'ON' : 'OFF'}</strong></button>
      <button class="qm-item" id="qm-capture">Take Screenshot (F9)</button>
      <button class="qm-item" id="qm-themes">Themes</button>
      <button class="qm-item" id="qm-settings">Settings</button>
      <button class="qm-item" id="qm-power">Power Options</button>
    `;

    this.quickMenuPanel.querySelector('#qm-resume')?.addEventListener('click', () => {
      this.closeDrawers();
      this.app.resumeSuspendedGame();
    });
    this.quickMenuPanel.querySelector('#qm-close-game')?.addEventListener('click', () => {
      this.closeDrawers();
      this.app.closeRunningGame();
    });
    this.quickMenuPanel.querySelector('#qm-vol')?.addEventListener('input', (e) => {
      const vol = Number(e.target.value) / 100;
      s.volume = vol;
      this.app.audio.setVolume(vol);
      this.app.store.save();
    });
    this.quickMenuPanel.querySelector('#qm-mute')?.addEventListener('click', () => {
      this.app.toggleMute();
      this.openQuickMenu();
    });
    this.quickMenuPanel.querySelector('#qm-hud')?.addEventListener('click', () => {
      g.fpsOverlay = !g.fpsOverlay;
      this.app.perf.setHudVisible(g.fpsOverlay);
      if (g.fpsOverlay) this.app.unlockTrophy('tr-240hz');
      this.app.store.save();
      this.openQuickMenu();
    });
    this.quickMenuPanel.querySelector('#qm-capture')?.addEventListener('click', () => {
      this.closeDrawers();
      this.app.captureScreenshot();
    });
    this.quickMenuPanel.querySelector('#qm-themes')?.addEventListener('click', () => this.openApp('settings', 'themes'));
    this.quickMenuPanel.querySelector('#qm-settings')?.addEventListener('click', () => this.openApp('settings', 'sound-screen'));
    this.quickMenuPanel.querySelector('#qm-power')?.addEventListener('click', () => this.openApp('power'));
  }

  // -------------------------------------------------------------------------
  // SHARE MENU (F9 / SHARE)
  // -------------------------------------------------------------------------
  openShareMenu() {
    this.closeDrawers();
    this.shareMenuEl.classList.remove('hidden');
    this.app.audio.play('rowSwitch');

    this.shareMenuPanel.innerHTML = `
      <div class="qm-header">
        <div class="qm-title">Share</div>
        <span class="setting-sub">Capture &amp; Broadcast</span>
      </div>
      <button class="qm-item accent" id="sh-screenshot">Save Screenshot (Instant)</button>
      <button class="qm-item" id="sh-gallery">Open Capture Gallery (${this.app.store.state.captures.length})</button>
      <button class="qm-item" id="sh-fullscreen">Toggle Fullscreen Mode</button>
    `;

    this.shareMenuPanel.querySelector('#sh-screenshot')?.addEventListener('click', () => {
      this.closeDrawers();
      this.app.captureScreenshot();
    });
    this.shareMenuPanel.querySelector('#sh-gallery')?.addEventListener('click', () => {
      this.openApp('capture-gallery');
    });
    this.shareMenuPanel.querySelector('#sh-fullscreen')?.addEventListener('click', () => {
      this.closeDrawers();
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });
  }

  // -------------------------------------------------------------------------
  // OPTIONS MENU (Tab / O)
  // -------------------------------------------------------------------------
  openOptionsMenu(tile) {
    if (!tile) return;
    this.closeDrawers();
    this.optionsMenuEl.classList.remove('hidden');
    this.app.audio.play('rowSwitch');

    this.optionsMenuPanel.innerHTML = `
      <div class="qm-header">
        <div class="qm-title">Options</div>
        <span class="setting-sub">${tile.title}</span>
      </div>
      <button class="qm-item accent" id="opt-start">Start ${tile.title}</button>
      <button class="qm-item" id="opt-info">Information (${tile.sizeMB || 24} MB • v${tile.version || '1.02'})</button>
      <button class="qm-item" id="opt-update">Check for Update</button>
      <button class="qm-item" id="opt-pkg">Install PKG (F3)</button>
    `;

    this.optionsMenuPanel.querySelector('#opt-start')?.addEventListener('click', () => {
      this.closeDrawers();
      this.app.activateTile(tile);
    });
    this.optionsMenuPanel.querySelector('#opt-info')?.addEventListener('click', () => {
      this.closeDrawers();
      this.app.notify(tile.title, `Version ${tile.version || '1.02'} • Size: ${tile.sizeMB || 24} MB • 240Hz Ready`);
    });
    this.optionsMenuPanel.querySelector('#opt-update')?.addEventListener('click', () => {
      this.closeDrawers();
      this.app.notify('Up to Date', `${tile.title} is the latest version.`);
    });
    this.optionsMenuPanel.querySelector('#opt-pkg')?.addEventListener('click', () => {
      this.openApp('library', 'install-pkg');
    });
  }

  // -------------------------------------------------------------------------
  // ON-SCREEN KEYBOARD (OSK)
  // -------------------------------------------------------------------------
  openOSK(initialValue, onSubmit) {
    this.oskValue = initialValue || '';
    this.oskCallback = onSubmit;
    this.oskModalEl.classList.remove('hidden');
    this._renderOSK();
  }

  _renderOSK() {
    const rows = [
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '_'],
      ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '.', '/'],
      ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ':', '@'],
      ['z', 'x', 'c', 'v', 'b', 'n', 'm', 'Space', '⌫', 'Done'],
    ];
    this.oskPanelEl.innerHTML = `
      <div class="osk-top">
        <span class="pill-accent">OpenOrbis OSK</span>
        <input type="text" id="osk-preview" class="orbis-input" value="${this.oskValue.replace(/"/g, '&quot;')}" />
      </div>
      <div class="osk-keys">
        ${rows
          .map(
            (row) =>
              `<div class="osk-row">${row
                .map((k) => `<button class="osk-key ${k === 'Done' ? 'accent' : ''}" data-key="${k}">${k}</button>`)
                .join('')}</div>`
          )
          .join('')}
      </div>
    `;
    const input = this.oskPanelEl.querySelector('#osk-preview');
    input.addEventListener('input', (e) => {
      this.oskValue = e.target.value;
    });
    this.oskPanelEl.querySelectorAll('.osk-key').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.key;
        this.app.audio.play('cursor');
        if (k === '⌫') this.oskValue = this.oskValue.slice(0, -1);
        else if (k === 'Space') this.oskValue += ' ';
        else if (k === 'Done') {
          this.oskModalEl.classList.add('hidden');
          this.app.audio.play('decide');
          if (this.oskCallback) this.oskCallback(this.oskValue);
          return;
        } else {
          this.oskValue += k;
        }
        input.value = this.oskValue;
      });
    });
  }
}
