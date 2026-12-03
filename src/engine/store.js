// Persistent OpenOrbis-OS System State (localStorage-backed)
import { BUILTIN_THEMES } from './waveShader.js';

const STORAGE_KEY = 'openorbis_os_web_v102';

export const DEFAULT_PROFILES = [
  { id: 'p1', slot: 1, name: 'stormiewormie', tag: 'P1', led: '#0070ff', ledName: 'Blue', level: 42, status: 'Online' },
  { id: 'p2', slot: 2, name: 'Player 2', tag: 'P2', led: '#ff2e4c', ledName: 'Red', level: 18, status: 'Online' },
  { id: 'p3', slot: 3, name: 'Player 3', tag: 'P3', led: '#22c55e', ledName: 'Green', level: 11, status: 'Appear Offline' },
  { id: 'p4', slot: 4, name: 'Player 4', tag: 'P4', led: '#ec4899', ledName: 'Pink', level: 7, status: 'Online' },
];

export const DEFAULT_TROPHIES = [
  { id: 'tr-boot', title: 'Welcome to OpenOrbis', desc: 'Booted OpenOrbis-OS Web Edition for the first time.', grade: 'Bronze', unlocked: true, unlockedAt: 'Today' },
  { id: 'tr-240hz', title: '240Hz Velocity', desc: 'Launched the 240Hz Motion Clarity Test or enabled the GoldHEN FPS Overlay.', grade: 'Gold', unlocked: false, unlockedAt: null },
  { id: 'tr-theme', title: 'Style Architect', desc: 'Switched or installed a custom PS4 theme in Settings → Themes.', grade: 'Silver', unlocked: false, unlockedAt: null },
  { id: 'tr-capture', title: 'Share the Moment', desc: 'Captured a screenshot to Capture Gallery using Share / F9.', grade: 'Bronze', unlocked: false, unlockedAt: null },
  { id: 'tr-gamer', title: 'shadPS4 Pioneer', desc: 'Launched a playable 240Hz title via the shadPS4 Web Runtime.', grade: 'Silver', unlocked: false, unlockedAt: null },
  { id: 'tr-pkg', title: 'Homebrew Installer', desc: 'Opened Package Installer (F3) or installed a homebrew package.', grade: 'Gold', unlocked: false, unlockedAt: null },
  { id: 'tr-platinum', title: 'Orbis Master', desc: 'Unlock all other OpenOrbis-OS Web trophies.', grade: 'Platinum', unlocked: false, unlockedAt: null },
];

export const DEFAULT_TILES = [
  {
    id: 'whats-new',
    title: "What's New",
    badge: 'SYSTEM',
    type: 'app',
    accent: '#1d72f3',
    gradient: 'linear-gradient(145deg, #0642b5 0%, #1064e8 100%)',
    icon: 'sparkles',
    desc: 'Latest OpenOrbis-OS v1.0.2 activity, 240Hz optimizations, and community updates.',
    sizeMB: 24,
  },
  {
    id: 'ps-store',
    title: 'PlayStation Store',
    badge: 'HOMEBREW & THEMES',
    type: 'app',
    accent: '#0066cc',
    gradient: 'linear-gradient(145deg, #092c7a 0%, #0d4cc4 100%)',
    icon: 'bag',
    desc: 'Download free community homebrew apps, 240Hz demos, and dynamic OpenOrbis themes.',
    sizeMB: 48,
  },
  {
    id: 'wave-runner',
    title: 'Wave Runner 240',
    badge: 'SHADPS4 WEB',
    type: 'game',
    gameId: 'wave-runner',
    accent: '#dc2626',
    gradient: 'radial-gradient(circle at 50% 42%, #e11d2e 0%, #990814 68%, #4c040a 100%)',
    icon: 'rocket',
    desc: 'High-speed 240Hz perspective tunnel reflex racer. Supports DualShock 4, DualSense, Keyboard & Mouse.',
    version: '2.40',
    sizeMB: 184,
  },
  {
    id: 'motion-240hz',
    title: '240Hz Motion Test',
    badge: '240HZ BENCHMARK',
    type: 'game',
    gameId: 'motion-240hz',
    accent: '#38bdf8',
    gradient: 'linear-gradient(145deg, #0b1026 0%, #102a6b 100%)',
    icon: 'gauge',
    desc: 'Side-by-side 240Hz vs 120Hz vs 60Hz motion clarity, frame-pacing, and input-response verifier.',
    version: '1.02',
    sizeMB: 12,
  },
  {
    id: 'orbis-breaker',
    title: 'Orbis Breaker',
    badge: 'SHADPS4 WEB',
    type: 'game',
    gameId: 'orbis-breaker',
    accent: '#f97316',
    gradient: 'linear-gradient(145deg, #09090b 0%, #1c1917 60%, #c2410c 100%)',
    icon: 'grid',
    desc: 'Silky-smooth 240Hz physics brick breaker with zero-latency paddle control and combo bursts.',
    version: '1.18',
    sizeMB: 126,
  },
  {
    id: 'astro-invaders',
    title: 'Astro Invaders',
    badge: 'SHADPS4 WEB',
    type: 'game',
    gameId: 'astro-invaders',
    accent: '#f43f5e',
    gradient: 'linear-gradient(145deg, #ec4899 0%, #f43f5e 55%, #fb7185 100%)',
    icon: 'gamepad',
    desc: '240Hz vector arcade space shooter with smooth sub-pixel projectiles and wave bosses.',
    version: '1.05',
    sizeMB: 142,
  },
  {
    id: 'media-player',
    title: 'TV & Video',
    badge: 'MEDIA',
    type: 'app',
    accent: '#0284c7',
    gradient: 'linear-gradient(145deg, #06399c 0%, #0d54d4 100%)',
    icon: 'music',
    desc: 'Synthesized PS4 ambient soundscapes and local audio/video media player.',
    sizeMB: 34,
  },
  {
    id: 'browser',
    title: 'Internet Browser',
    badge: 'APPLICATION',
    type: 'app',
    accent: '#0ea5e9',
    gradient: 'linear-gradient(145deg, #0891b2 0%, #0284c7 100%)',
    icon: 'globe',
    desc: 'Built-in OpenOrbis Web Browser with ad-free quick bookmarks and GitHub access.',
    sizeMB: 62,
  },
  {
    id: 'capture-gallery',
    title: 'Capture Gallery',
    badge: 'MEDIA',
    type: 'app',
    accent: '#f59e0b',
    gradient: 'linear-gradient(145deg, #111827 0%, #ea580c 100%)',
    icon: 'camera',
    desc: 'View, inspect, and download screenshots captured with the SHARE / F9 button.',
    sizeMB: 16,
  },
  {
    id: 'library',
    title: 'Library',
    badge: 'SYSTEM',
    type: 'app',
    accent: '#1e3a8a',
    gradient: 'linear-gradient(145deg, #08276b 0%, #0e3d9e 100%)',
    icon: 'library',
    desc: 'All installed games, applications, custom themes, and Package Installer (F3).',
    sizeMB: 18,
  },
];

export const FUNCTION_ITEMS = [
  {
    id: 'ps-store',
    label: 'PlayStation®Store',
    icon: 'bag',
    homeVisible: true,
    homeAnchor: 0,
    desc: 'Get more for your PS4. Discover and download games, add-ons and demos from PlayStation®Store.',
  },
  {
    id: 'notifications',
    label: 'Notifications',
    icon: 'bell',
    homeVisible: true,
    homeAnchor: 1,
    badge: '2',
    desc: 'Check new system notifications, downloads, uploads, game alerts, and trophy unlocks.',
  },
  {
    id: 'friends',
    label: 'Friends',
    icon: 'users',
    homeVisible: true,
    homeAnchor: 2,
    badge: '7',
    desc: 'See which Friends are online, view their profiles, and join their game sessions.',
  },
  {
    id: 'messages',
    label: 'Messages',
    icon: 'mail',
    homeVisible: false,
    homeAnchor: 2,
    desc: 'Send and receive text messages, screenshots, and voice clips with Friends.',
  },
  {
    id: 'party',
    label: 'Party',
    icon: 'mic',
    homeVisible: false,
    homeAnchor: 2,
    desc: 'Start a voice chat Party with Friends and play multiplayer games together.',
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: 'user',
    homeVisible: true,
    homeAnchor: 3,
    isProfile: true,
    desc: 'View your player profile, online status, recent activities, and avatar settings.',
  },
  {
    id: 'trophies',
    label: 'Trophies',
    icon: 'trophy',
    homeVisible: true,
    homeAnchor: 4,
    isTrophy: true,
    desc: 'Track your Trophy level, progress across games, and recently earned Trophies.',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'settings',
    homeVisible: false,
    homeAnchor: 4,
    desc: 'Adjust display, audio, themes, controller light bar, storage, and system settings.',
  },
  {
    id: 'goldhen',
    label: 'GoldHEN',
    icon: 'goldhen',
    homeVisible: false,
    homeAnchor: 4,
    desc: 'Configure GoldHEN 240Hz frame-pacing HUD, homebrew servers, patches, and cheats.',
  },
  {
    id: 'power',
    label: 'Power',
    icon: 'power',
    homeVisible: false,
    homeAnchor: 4,
    desc: 'Enter Rest Mode, switch user profile, or restart OpenOrbis-OS.',
  },
];

function createInitialState() {
  return {
    activeProfileIndex: 0,
    profiles: DEFAULT_PROFILES,
    selectedThemeId: 'flow-blue',
    customThemes: [],
    tiles: DEFAULT_TILES,
    trophies: DEFAULT_TROPHIES,
    captures: [],
    notifications: [
      { id: 'n1', title: 'OpenOrbis-OS v1.0.2 Ready', body: '240Hz WebGL2 Flow Wave & shadPS4 Web Runtime active.', time: 'Just now' },
      { id: 'n2', title: 'Controller Support Active', body: 'Plug in a DUALSHOCK 4, DualSense, or Xbox controller anytime.', time: 'Just now' },
    ],
    settings: {
      volume: 0.75,
      muted: false,
      bgmEnabled: true,
      sfxEnabled: true,
      renderQuality: 'balanced', // 'performance' | 'balanced' | 'ultra'
      ultraLowLatency: true,
      showFunctionDimmer: true,
      clock24h: false,
      language: 'English (United States)',
      skipBootNextTime: false,
    },
    goldhen: {
      version: 'v2.4b18.2 (Web)',
      ftpServer: true,
      binLoader: false,
      klogServer: false,
      fpsOverlay: false,
      cheatsEnabled: true,
      patchesEnabled: true,
      unlock240Hz: true,
    },
  };
}

export class OrbisStore {
  constructor() {
    this.state = this._load();
  }

  _load() {
    const base = createInitialState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      return {
        ...base,
        ...parsed,
        settings: { ...base.settings, ...(parsed.settings || {}) },
        goldhen: { ...base.goldhen, ...(parsed.goldhen || {}) },
        profiles: parsed.profiles?.length === 4 ? parsed.profiles : base.profiles,
        tiles: parsed.tiles?.length ? parsed.tiles : base.tiles,
        trophies: parsed.trophies?.length ? parsed.trophies : base.trophies,
        customThemes: Array.isArray(parsed.customThemes) ? parsed.customThemes : [],
        captures: Array.isArray(parsed.captures) ? parsed.captures : [],
        notifications: Array.isArray(parsed.notifications) ? parsed.notifications : base.notifications,
      };
    } catch {
      return base;
    }
  }

  save() {
    try {
      // Cap captures to avoid localStorage quota issues
      const toSave = {
        ...this.state,
        captures: this.state.captures.slice(0, 12),
        notifications: this.state.notifications.slice(0, 25),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch {
      // Ignore quota errors gracefully
    }
  }

  getActiveProfile() {
    return this.state.profiles[this.state.activeProfileIndex] || this.state.profiles[0];
  }

  getAllThemes() {
    return [...this.state.customThemes, ...BUILTIN_THEMES];
  }

  getActiveTheme() {
    return this.getAllThemes().find((t) => t.id === this.state.selectedThemeId) || BUILTIN_THEMES[0];
  }

  addNotification(title, body) {
    this.state.notifications.unshift({
      id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      body,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    this.save();
  }

  unlockTrophy(id) {
    const tr = this.state.trophies.find((t) => t.id === id);
    if (!tr || tr.unlocked) return null;
    tr.unlocked = true;
    tr.unlockedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Check Platinum
    const nonPlat = this.state.trophies.filter((t) => t.id !== 'tr-platinum');
    if (nonPlat.every((t) => t.unlocked)) {
      const plat = this.state.trophies.find((t) => t.id === 'tr-platinum');
      if (plat && !plat.unlocked) {
        plat.unlocked = true;
        plat.unlockedAt = tr.unlockedAt;
      }
    }
    this.save();
    return tr;
  }

  addCapture(dataUrl, label) {
    this.state.captures.unshift({
      id: `cap-${Date.now()}`,
      dataUrl,
      label,
      createdAt: new Date().toLocaleString(),
    });
    this.save();
  }

  addCustomTheme(theme) {
    this.state.customThemes.unshift(theme);
    this.state.selectedThemeId = theme.id;
    this.save();
  }

  deleteCustomTheme(id) {
    this.state.customThemes = this.state.customThemes.filter((t) => t.id !== id);
    if (this.state.selectedThemeId === id) {
      this.state.selectedThemeId = 'flow-blue';
    }
    this.save();
  }

  resetAll() {
    localStorage.removeItem(STORAGE_KEY);
    this.state = createInitialState();
  }
}
