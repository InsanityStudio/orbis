// Authentic PS4 Orbis OS (Launch / Dynamic Menu) solid vector SVG icons
// Matched to PS4 Orbis OS UI: solid white silhouettes + glowing cyan PS Store bag

const ICONS = {
  // PlayStation Store: iconic glowing cyan-blue shopping bag with 2x2 PS symbols
  bag: `<svg viewBox="0 0 48 48" fill="none">
    <defs>
      <linearGradient id="psBagGrad" x1="8" y1="12" x2="40" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#38bdf8"/>
        <stop offset="55%" stop-color="#0ea5e9"/>
        <stop offset="100%" stop-color="#0369a1"/>
      </linearGradient>
    </defs>
    <path d="M17 15v-3a7 7 0 0 1 14 0v3" stroke="#bae6fd" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M9.5 15.5h29l2.2 24.5a3 3 0 0 1-3 3.2H10.3a3 3 0 0 1-3-3.2l2.2-24.5Z" fill="url(#psBagGrad)" stroke="#7dd3fc" stroke-width="1.4"/>
    <rect x="14.2" y="20.5" width="7.2" height="7.2" rx="1" stroke="#ffffff" stroke-width="2"/>
    <polygon points="30.2,20.3 34.1,27.5 26.3,27.5" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/>
    <path d="M14.6 31.4l6.4 6.4M21 31.4l-6.4 6.4" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
    <circle cx="30.2" cy="34.6" r="3.6" stroke="#ffffff" stroke-width="2"/>
  </svg>`,

  // Notifications: solid PS4 speech bubble with 'i' cutout
  bell: `<svg viewBox="0 0 32 32" fill="currentColor">
    <path fill-rule="evenodd" clip-rule="evenodd" d="M16 5C9.37 5 4 9.48 4 15c0 3.04 1.63 5.76 4.2 7.58L7.2 27.5l5.04-2.36c1.19.34 2.45.53 3.76.53 6.63 0 12-4.48 12-10.67C28 9.48 22.63 5 16 5Zm1.4 6.2a1.4 1.4 0 1 1-2.8 0 1.4 1.4 0 0 1 2.8 0Zm-2.6 3.1h2.4v6.7h-2.4v-6.7Z"/>
  </svg>`,

  // Friends: two overlapping solid rounded-square PS4 smiling faces
  users: `<svg viewBox="0 0 32 32" fill="currentColor">
    <path fill-rule="evenodd" clip-rule="evenodd" d="M13 6h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-1.8v-6.2A4.8 4.8 0 0 0 16.4 10H10V9a3 3 0 0 1 3-3Zm6.5 4.8a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Zm3.6 0a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Z"/>
    <path fill-rule="evenodd" clip-rule="evenodd" d="M7.5 11.5h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-10a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3Zm2.8 4.6a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Zm4.4 0a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Zm-5.4 4.4c.7 1.35 1.9 2.05 3.2 2.05s2.5-.7 3.2-2.05h-1.65c-.4.55-.9.85-1.55.85s-1.15-.3-1.55-.85H9.3Z"/>
  </svg>`,

  // Messages: overlapping solid PS4 chat bubbles
  mail: `<svg viewBox="0 0 32 32" fill="currentColor">
    <path d="M13 7h12a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 25 19h-3.5L18 22.8V19h-5a2.5 2.5 0 0 1-2.5-2.5v-7A2.5 2.5 0 0 1 13 7Z"/>
    <path d="M6.5 13.5H12v4.8a3 3 0 0 0 3 3h1.5V23a2 2 0 0 1-2 2H9.8L6.5 27.6V25H6a2 2 0 0 1-2-2v-7.5a2 2 0 0 1 2.5-2Z" opacity="0.72"/>
  </svg>`,

  // Party: solid PS4 headset with boom microphone
  mic: `<svg viewBox="0 0 32 32" fill="currentColor">
    <path d="M16 5C10.2 5 5.5 9.6 5.5 15.4v4.1a2.5 2.5 0 0 0 2.5 2.5h1.8a1.5 1.5 0 0 0 1.5-1.5v-5.2a1.5 1.5 0 0 0-1.5-1.5H8.2c.6-3.7 3.8-6.4 7.8-6.4s7.2 2.7 7.8 6.4h-1.6a1.5 1.5 0 0 0-1.5 1.5v5.2a1.5 1.5 0 0 0 1.5 1.5h1.3c-.4 2.1-2.2 3.4-4.7 3.7a1.8 1.8 0 0 0-1.6-.9h-1.8a1.8 1.8 0 1 0 0 3.6h1.8c.7 0 1.3-.4 1.6-1 3.7-.4 6.4-2.8 6.8-6.4.4-.4.6-1 .6-1.6v-4.1C26.5 9.6 21.8 5 16 5Z"/>
  </svg>`,

  // Profile: single solid rounded-square PS4 smiling face
  user: `<svg viewBox="0 0 32 32" fill="currentColor">
    <path fill-rule="evenodd" clip-rule="evenodd" d="M9.5 6.5h13a3.5 3.5 0 0 1 3.5 3.5v12a3.5 3.5 0 0 1-3.5 3.5h-13A3.5 3.5 0 0 1 6 22V10a3.5 3.5 0 0 1 3.5-3.5Zm3.3 6.2a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm6.4 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm-7.6 5.6c.95 1.85 2.55 2.8 4.4 2.8s3.45-.95 4.4-2.8h-2.15c-.55.8-1.25 1.25-2.25 1.25s-1.7-.45-2.25-1.25H11.6Z"/>
  </svg>`,

  // Trophies: solid PS4 Trophy cup silhouette
  trophy: `<svg viewBox="0 0 32 32" fill="currentColor">
    <path d="M9 6h14v3h3.5a1 1 0 0 1 1 1v2.5c0 3.2-2.2 5.7-5.3 6.3-.9 1.6-2.4 2.8-4.2 3.2v2.5h3.5a1 1 0 0 1 1 1V27h-13v-1.5a1 1 0 0 1 1-1H14V22c-1.8-.4-3.3-1.6-4.2-3.2C6.7 18.2 4.5 15.7 4.5 12.5V10a1 1 0 0 1 1-1H9V6Zm-2.2 5v1.5c0 1.8 1.1 3.3 2.7 3.8-.3-.9-.5-1.9-.5-3V11H6.8Zm18.4 0H23v2.3c0 1.1-.2 2.1-.5 3 1.6-.5 2.7-2 2.7-3.8V11Z"/>
  </svg>`,

  // Settings: solid PS4 Toolbox / Briefcase with latch
  settings: `<svg viewBox="0 0 32 32" fill="currentColor">
    <path fill-rule="evenodd" clip-rule="evenodd" d="M12.5 7h7a2 2 0 0 1 2 2v2h4.5a2 2 0 0 1 2 2v3.5H4V13a2 2 0 0 1 2-2h4.5V9a2 2 0 0 1 2-2Zm0 2v2h7V9h-7Z"/>
    <path d="M4 18.2h10v1.8a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-1.8h10V24a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-5.8Z"/>
  </svg>`,

  // GoldHEN: solid PS4-style star emblem
  goldhen: `<svg viewBox="0 0 32 32" fill="currentColor">
    <path d="M16 4.2 19.6 11.6 27.8 12.8 21.9 18.5 23.3 26.7 16 22.8 8.7 26.7 10.1 18.5 4.2 12.8 12.4 11.6 16 4.2Z"/>
  </svg>`,

  // Power: crisp PS4 Power symbol
  power: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round">
    <path d="M22.4 9.6a9.5 9.5 0 1 1-12.8 0"/>
    <line x1="16" y1="5" x2="16" y2="15"/>
  </svg>`,

  // What's New: authentic PS4 2x2 PlayStation shapes emblem (Square Triangle / Cross Circle)
  sparkles: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
    <rect x="9.5" y="9.5" width="11" height="11" rx="0.8"/>
    <polygon points="33,9.5 39,20.5 27,20.5"/>
    <path d="M10.5 28.5l9 9M19.5 28.5l-9 9"/>
    <circle cx="33" cy="33" r="5.5"/>
  </svg>`,

  // TV & Video: authentic PS4 crisp white widescreen monitor icon
  music: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
    <rect x="7" y="10" width="34" height="22" rx="2"/>
    <line x1="24" y1="32" x2="24" y2="38"/>
    <line x1="16" y1="38" x2="32" y2="38"/>
  </svg>`,

  gauge: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/><circle cx="12" cy="14" r="1.7" fill="currentColor"/></svg>`,
  rocket: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>`,
  grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="5" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="3" y="11" width="7" height="5" rx="1"/><rect x="14" y="11" width="7" height="5" rx="1"/><line x1="7" y1="20" x2="17" y2="20" stroke-width="2.5"/></svg>`,
  gamepad: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="4"/></svg>`,
  globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  camera: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`,
  library: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/></svg>`,
};

export function getIconSvg(name) {
  return ICONS[name] || ICONS.sparkles;
}
