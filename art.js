/* =====================================================================
 * WHYNT GAMES — BESPOKE VECTOR ARTWORK & PLAYER EMBLEM LIBRARY
 * Zero emojis. Zero generic wireframe icons. Handcrafted studio SVGs.
 * ===================================================================== */
(function (global) {
  'use strict';

  /* ---------------------------------------------------------------------
   * 8 CUSTOM GEOMETRIC PLAYER EMBLEMS (Crisp Studio Crests)
   * --------------------------------------------------------------------- */
  const EMBLEMS = [
    {
      id: 'bolt',
      name: 'Volt',
      svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M18.5 3L7 17.5h7.8L13.5 29 25 14.5h-7.8L18.5 3Z" fill="currentColor"/><path d="M18.5 3L14.2 14.5h5.2L18.5 3Z" fill="#fff" fill-opacity=".35"/></svg>`
    },
    {
      id: 'fox',
      name: 'Kitsune',
      svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M5 6l7.5 6.5h7L27 6l-2 13.5L16 27 7 19.5 5 6Z" fill="currentColor"/><path d="M12.5 12.5L16 27l3.5-14.5h-7Z" fill="#090B10" fill-opacity=".28"/><path d="M11 16.5l2.5 1.8L11 19v-2.5Zm10 0l-2.5 1.8 2.5.7v-2.5Z" fill="#fff"/></svg>`
    },
    {
      id: 'crown',
      name: 'Sovereign',
      svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M4 23L6.5 9l6.5 6 3-8 3 8 6.5-6L28 23H4Z" fill="currentColor"/><rect x="5" y="25" width="22" height="3" rx="1.5" fill="currentColor" fill-opacity=".75"/><circle cx="16" cy="17.5" r="2" fill="#fff"/></svg>`
    },
    {
      id: 'prism',
      name: 'Prism',
      svg: `<svg viewBox="0 0 32 32" fill="none"><polygon points="16,3 28,16 16,29 4,16" fill="currentColor"/><polygon points="16,3 28,16 16,16" fill="#fff" fill-opacity=".32"/><polygon points="16,16 28,16 16,29" fill="#090B10" fill-opacity=".24"/><polygon points="16,9 22,16 16,23 10,16" fill="#fff" fill-opacity=".85"/></svg>`
    },
    {
      id: 'nova',
      name: 'Nova',
      svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 2l3.8 10.2L30 16l-10.2 3.8L16 30l-3.8-10.2L2 16l10.2-3.8L16 2Z" fill="currentColor"/><circle cx="16" cy="16" r="3.5" fill="#fff"/></svg>`
    },
    {
      id: 'wing',
      name: 'Valkyrie',
      svg: `<svg viewBox="0 0 32 32" fill="none"><path d="M4 9c6.5 0 11 4.2 12 10 1-5.8 5.5-10 12-10-1.5 7.5-5.5 12.5-12 16-6.5-3.5-10.5-8.5-12-16Z" fill="currentColor"/><path d="M16 11l3 5.5-3 6.5-3-6.5L16 11Z" fill="#fff" fill-opacity=".85"/></svg>`
    },
    {
      id: 'hex',
      name: 'Core',
      svg: `<svg viewBox="0 0 32 32" fill="none"><polygon points="16,3 27,9.5 27,22.5 16,29 5,22.5 5,9.5" fill="currentColor"/><polygon points="16,8.5 22.5,12.2 22.5,19.8 16,23.5 9.5,19.8 9.5,12.2" fill="#090B10" fill-opacity=".42"/><circle cx="16" cy="16" r="3.5" fill="#fff"/></svg>`
    },
    {
      id: 'visor',
      name: 'Ace',
      svg: `<svg viewBox="0 0 32 32" fill="none"><rect x="4" y="6" width="24" height="20" rx="8" fill="currentColor"/><path d="M8 14.5c0-1.4 1.1-2.5 2.5-2.5h11c1.4 0 2.5 1.1 2.5 2.5v1c0 1.9-1.6 3.5-3.5 3.5h-9C9.6 19 8 17.4 8 15.5v-1Z" fill="#090B10"/><rect x="11" y="14.2" width="10" height="2.4" rx="1.2" fill="#fff"/></svg>`
    }
  ];

  const AI_EMBLEM_SVG = `<svg viewBox="0 0 32 32" fill="none"><rect x="5" y="5" width="22" height="22" rx="6" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="2"/><path d="M11 13h10v6H11z" fill="currentColor"/><circle cx="13.5" cy="16" r="1.4" fill="#090B10"/><circle cx="18.5" cy="16" r="1.4" fill="#090B10"/><path d="M16 2v3M16 27v3M2 16h3M27 16h3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;

  function getEmblemSvg(idOrLegacy) {
    if (idOrLegacy === 'ai') return AI_EMBLEM_SVG;
    const found = EMBLEMS.find((e) => e.id === idOrLegacy);
    return (found || EMBLEMS[0]).svg;
  }

  /* ---------------------------------------------------------------------
   * CUSTOM UI MICRO-ICONS (Solid Sculpted Marks)
   * --------------------------------------------------------------------- */
  const UI_ICONS = {
    trophy: `<svg viewBox="0 0 24 24" fill="none"><path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" fill="currentColor"/><path d="M7 6H4a2 2 0 0 0 0 4h3M17 6h3a2 2 0 0 1 0 4h-3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 14v4M8 20h8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    play: `<svg viewBox="0 0 24 24" fill="none"><path d="M7 5.2c0-1 1.1-1.6 1.9-1.1l10.6 6.8c.8.5.8 1.7 0 2.2L8.9 19.9c-.8.5-1.9-.1-1.9-1.1V5.2Z" fill="currentColor"/></svg>`,
    shuffle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/></svg>`,
    music: `<svg viewBox="0 0 24 24" fill="none"><path d="M9 17V6l11-2v11" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.5" cy="17.5" r="2.8" fill="currentColor"/><circle cx="17.5" cy="15.5" r="2.8" fill="currentColor"/></svg>`,
    sfx: `<svg viewBox="0 0 24 24" fill="none"><path d="M4 9.5h4.2L13.5 5v14l-5.3-4.5H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1Z" fill="currentColor"/><path d="M17.2 8.8a4.5 4.5 0 0 1 0 6.4M19.8 6.2a8.2 8.2 0 0 1 0 11.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    cup: `<svg viewBox="0 0 24 24" fill="none"><path d="M6 3h12v6a6 6 0 0 1-12 0V3Z" fill="currentColor"/><path d="M6 5H3.5a1.5 1.5 0 0 0 0 3H6M18 5h2.5a1.5 1.5 0 0 1 0 3H18" stroke="currentColor" stroke-width="1.9"/><path d="M12 15v4M7.5 21h9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`
  };

  /* ---------------------------------------------------------------------
   * 12 BESPOKE GAME CARTRIDGE COVER ARTWORKS (280 x 140 ViewBox)
   * Every game has a custom, rich, multi-layered studio illustration!
   * --------------------------------------------------------------------- */
  const GAME_COVERS = {
    pong: `
      <svg viewBox="0 0 280 132" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="pg_bg" cx="50%" cy="50%" r="65%"><stop offset="0%" stop-color="#FF6A2B" stop-opacity=".28"/><stop offset="100%" stop-color="#0C101B" stop-opacity="0"/></radialGradient>
          <linearGradient id="pg_p1" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#FFB188"/><stop offset="100%" stop-color="#FF5A1F"/></linearGradient>
          <linearGradient id="pg_p2" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#BAE6FD"/><stop offset="100%" stop-color="#0EA5E9"/></linearGradient>
          <linearGradient id="pg_arc" x1="78" y1="30" x2="195" y2="100" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#FF6A2B" stop-opacity="0"/><stop offset="55%" stop-color="#FF8A4C" stop-opacity=".7"/><stop offset="100%" stop-color="#FFF"/></linearGradient>
        </defs>
        <rect width="280" height="132" fill="url(#pg_bg)"/>
        <line x1="24" y1="66" x2="256" y2="66" stroke="#fff" stroke-opacity=".1" stroke-dasharray="5 6"/>
        <!-- Curved Magnus Spin Trajectory -->
        <path d="M88 30 C168 38, 130 92, 186 98" stroke="url(#pg_arc)" stroke-width="4" stroke-linecap="round"/>
        <circle cx="122" cy="48" r="4" fill="#FF6A2B" fill-opacity=".25"/>
        <circle cx="144" cy="68" r="6" fill="#FF8A4C" fill-opacity=".42"/>
        <circle cx="164" cy="84" r="8" fill="#FFB188" fill-opacity=".6"/>
        <!-- Glowing Ball -->
        <circle cx="182" cy="95" r="11" fill="#FFF7ED"/>
        <circle cx="182" cy="95" r="11" fill="#FF6A2B" fill-opacity=".4"/>
        <circle cx="179" cy="91" r="3.5" fill="#fff"/>
        <!-- Top & Bottom Glass Paddles -->
        <rect x="46" y="18" width="84" height="13" rx="6.5" fill="url(#pg_p1)"/>
        <rect x="52" y="20" width="44" height="3" rx="1.5" fill="#fff" fill-opacity=".6"/>
        <rect x="148" y="102" width="84" height="13" rx="6.5" fill="url(#pg_p2)"/>
        <rect x="156" y="104" width="44" height="3" rx="1.5" fill="#fff" fill-opacity=".65"/>
        <!-- Quad Side Accent Bars -->
        <rect x="14" y="42" width="7" height="48" rx="3.5" fill="#34D399" fill-opacity=".75"/>
        <rect x="259" y="42" width="7" height="48" rx="3.5" fill="#FBBF24" fill-opacity=".75"/>
      </svg>`,

    quickdraw: `
      <svg viewBox="0 0 280 132" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="qd_glow" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#34D399" stop-opacity=".38"/><stop offset="100%" stop-color="#0C101B" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="280" height="132" fill="url(#qd_glow)"/>
        <!-- Target Reticle Rings -->
        <circle cx="140" cy="66" r="46" stroke="#34D399" stroke-opacity=".22" stroke-width="1.5"/>
        <circle cx="140" cy="66" r="33" stroke="#34D399" stroke-opacity=".5" stroke-width="2" stroke-dasharray="14 8"/>
        <line x1="76" y1="66" x2="102" y2="66" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>
        <line x1="178" y1="66" x2="204" y2="66" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>
        <line x1="140" y1="14" x2="140" y2="28" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>
        <line x1="140" y1="104" x2="140" y2="118" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>
        <!-- Sculpted Lightning Core -->
        <circle cx="140" cy="66" r="24" fill="#10B981" fill-opacity=".22" stroke="#34D399" stroke-width="2"/>
        <path d="M144 43L126 68h11.5L135 89l19-25h-11.5L144 43Z" fill="#ECFDF5"/>
        <path d="M144 43L135 68h7.5L144 43Z" fill="#34D399"/>
        <!-- 4 Corner Reflex Pulses -->
        <circle cx="42" cy="28" r="6" fill="#FF6A2B"/><circle cx="238" cy="28" r="6" fill="#38BDF8"/>
        <circle cx="42" cy="104" r="6" fill="#34D399"/><circle cx="238" cy="104" r="6" fill="#FBBF24"/>
      </svg>`,

    tug: `
      <svg viewBox="0 0 280 132" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="tg_core" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FEF3C7"/><stop offset="55%" stop-color="#FBBF24"/><stop offset="100%" stop-color="#D97706"/></radialGradient>
        </defs>
        <!-- 4 Corner Energy Tethers -->
        <line x1="44" y1="26" x2="140" y2="66" stroke="#FF6A2B" stroke-width="3.5" stroke-opacity=".85"/>
        <line x1="236" y1="26" x2="140" y2="66" stroke="#38BDF8" stroke-width="3.5" stroke-opacity=".85"/>
        <line x1="44" y1="106" x2="140" y2="66" stroke="#34D399" stroke-width="3.5" stroke-opacity=".85"/>
        <line x1="236" y1="106" x2="140" y2="66" stroke="#FBBF24" stroke-width="3.5" stroke-opacity=".85"/>
        <!-- Corner Goals -->
        <circle cx="44" cy="26" r="14" fill="#FF6A2B" fill-opacity=".22" stroke="#FF6A2B" stroke-width="2.5"/>
        <circle cx="236" cy="26" r="14" fill="#38BDF8" fill-opacity=".22" stroke="#38BDF8" stroke-width="2.5"/>
        <circle cx="44" cy="106" r="14" fill="#34D399" fill-opacity=".22" stroke="#34D399" stroke-width="2.5"/>
        <circle cx="236" cy="106" r="14" fill="#FBBF24" fill-opacity=".22" stroke="#FBBF24" stroke-width="2.5"/>
        <!-- Golden Surge Outer Ring -->
        <circle cx="140" cy="66" r="30" stroke="#FBBF24" stroke-opacity=".45" stroke-width="2" stroke-dasharray="6 5"/>
        <circle cx="140" cy="66" r="19" fill="url(#tg_core)"/>
        <ellipse cx="134" cy="59" rx="5.5" ry="3" transform="rotate(-30 134 59)" fill="#fff" fill-opacity=".85"/>
      </svg>`,

    orbit: `
      <svg viewBox="0 0 280 132" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="ob_sun" cx="40%" cy="35%" r="60%"><stop offset="0%" stop-color="#FFFBEB"/><stop offset="55%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#9A3412"/></radialGradient>
        </defs>
        <ellipse cx="140" cy="66" rx="92" ry="44" stroke="#fff" stroke-opacity=".16" stroke-width="1.6"/>
        <ellipse cx="140" cy="66" rx="54" ry="26" stroke="#fff" stroke-opacity=".26" stroke-width="1.6"/>
        <!-- Central Core -->
        <circle cx="140" cy="66" r="14" fill="url(#ob_sun)"/>
        <!-- Orange Satellite & Pearls -->
        <circle cx="66" cy="40" r="4" fill="#FF6A2B" fill-opacity=".45"/>
        <circle cx="80" cy="31" r="5.5" fill="#FF6A2B" fill-opacity=".75"/>
        <circle cx="98" cy="25" r="9" fill="#FF6A2B" stroke="#fff" stroke-width="1.6"/>
        <!-- Sky Satellite & Pearls -->
        <circle cx="212" cy="92" r="4" fill="#38BDF8" fill-opacity=".45"/>
        <circle cx="198" cy="100" r="5.5" fill="#38BDF8" fill-opacity=".75"/>
        <circle cx="180" cy="106" r="9" fill="#38BDF8" stroke="#fff" stroke-width="1.6"/>
        <!-- Mint Inner Satellite -->
        <circle cx="194" cy="66" r="7.5" fill="#34D399" stroke="#fff" stroke-width="1.4"/>
      </svg>`,

    bocce: `
      <svg viewBox="0 0 280 132" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="140" cy="66" r="50" fill="#FBBF24" fill-opacity=".06" stroke="#FBBF24" stroke-opacity=".24" stroke-width="1.5"/>
        <path d="M140 16 A50 50 0 1 1 95 88" stroke="#FBBF24" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="140" cy="66" r="24" stroke="#fff" stroke-opacity=".14" stroke-width="1.4"/>
        <!-- Golden Jack -->
        <circle cx="140" cy="66" r="9" fill="#FBBF24" stroke="#fff" stroke-width="1.8"/>
        <!-- Sliding Glass Curling Stones -->
        <circle cx="114" cy="56" r="14" fill="#FF6A2B" stroke="#FFD4BC" stroke-width="2"/>
        <ellipse cx="109" cy="51" rx="4" ry="2" transform="rotate(-30 109 51)" fill="#fff" fill-opacity=".75"/>
        <circle cx="164" cy="78" r="14" fill="#38BDF8" stroke="#E0F2FE" stroke-width="2"/>
        <ellipse cx="159" cy="73" rx="4" ry="2" transform="rotate(-30 159 73)" fill="#fff" fill-opacity=".75"/>
        <circle cx="166" cy="40" r="11" fill="#34D399" stroke="#D1FAE5" stroke-width="1.8"/>
      </svg>`,

    connect4: `
      <svg viewBox="0 0 280 132" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="64" y="14" width="152" height="104" rx="16" fill="#161C2C" stroke="#fff" stroke-opacity=".22" stroke-width="1.6"/>
        <!-- 5x3 Showcase Rack -->
        <g opacity=".32" fill="#07090F">
          <circle cx="92" cy="38" r="10"/><circle cx="116" cy="38" r="10"/><circle cx="140" cy="38" r="10"/><circle cx="164" cy="38" r="10"/><circle cx="188" cy="38" r="10"/>
          <circle cx="92" cy="66" r="10"/><circle cx="116" cy="66" r="10"/><circle cx="140" cy="66" r="10"/><circle cx="164" cy="66" r="10"/><circle cx="188" cy="66" r="10"/>
          <circle cx="92" cy="94" r="10"/><circle cx="116" cy="94" r="10"/><circle cx="140" cy="94" r="10"/><circle cx="164" cy="94" r="10"/><circle cx="188" cy="94" r="10"/>
        </g>
        <!-- Colored Discs -->
        <circle cx="92" cy="94" r="9.5" fill="#FF6A2B"/><circle cx="116" cy="94" r="9.5" fill="#38BDF8"/>
        <circle cx="140" cy="94" r="9.5" fill="#34D399"/><circle cx="164" cy="94" r="9.5" fill="#38BDF8"/>
        <circle cx="188" cy="94" r="9.5" fill="#FBBF24"/>
        <circle cx="116" cy="66" r="9.5" fill="#FF6A2B"/><circle cx="140" cy="66" r="9.5" fill="#38BDF8"/>
        <circle cx="164" cy="66" r="9.5" fill="#FBBF24"/>
        <circle cx="140" cy="38" r="9.5" fill="#FF6A2B"/>
        <circle cx="164" cy="38" r="9.5" fill="#FF6A2B" stroke="#fff" stroke-width="2"/>
        <!-- Winning Beam -->
        <line x1="92" y1="94" x2="164" y2="38" stroke="#FBBF24" stroke-width="3.5" stroke-linecap="round" stroke-opacity=".9"/>
      </svg>`,

    ttt: `
      <svg viewBox="0 0 280 132" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Crisp 3x3 Board -->
        <line x1="120" y1="16" x2="120" y2="116" stroke="#fff" stroke-opacity=".2" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="160" y1="16" x2="160" y2="116" stroke="#fff" stroke-opacity=".2" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="86" y1="48" x2="194" y2="48" stroke="#fff" stroke-opacity=".2" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="86" y1="84" x2="194" y2="84" stroke="#fff" stroke-opacity=".2" stroke-width="2.5" stroke-linecap="round"/>
        <!-- Bold Orange X -->
        <path d="M94 22l18 18M112 22L94 40" stroke="#FF6A2B" stroke-width="5" stroke-linecap="round"/>
        <path d="M131 57l18 18M149 57l-18 18" stroke="#FF6A2B" stroke-width="5" stroke-linecap="round"/>
        <!-- Ghosting Expiring X -->
        <path d="M168 91l16 16M184 91l-16 16" stroke="#FBBF24" stroke-opacity=".42" stroke-width="4" stroke-linecap="round" stroke-dasharray="4 4"/>
        <!-- Sky O Marks -->
        <circle cx="176" cy="31" r="10.5" stroke="#38BDF8" stroke-width="4.5"/>
        <circle cx="103" cy="99" r="10.5" stroke="#38BDF8" stroke-width="4.5"/>
      </svg>`,

    memory: `
      <svg viewBox="0 0 280 132" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="mp_glow" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#38BDF8" stop-opacity=".26"/><stop offset="100%" stop-color="#0C101B" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="280" height="132" fill="url(#mp_glow)"/>
        <!-- 3x3 Tactile Synth Pads -->
        <g transform="translate(88 14)">
          <rect x="0" y="0" width="30" height="30" rx="8" fill="#182032" stroke="#fff" stroke-opacity=".14"/>
          <rect x="37" y="0" width="30" height="30" rx="8" fill="#FF6A2B" stroke="#fff" stroke-width="1.6"/>
          <rect x="74" y="0" width="30" height="30" rx="8" fill="#182032" stroke="#fff" stroke-opacity=".14"/>
          <rect x="0" y="37" width="30" height="30" rx="8" fill="#38BDF8" stroke="#fff" stroke-width="1.6"/>
          <rect x="37" y="37" width="30" height="30" rx="8" fill="#182032" stroke="#fff" stroke-opacity=".14"/>
          <rect x="74" y="37" width="30" height="30" rx="8" fill="#34D399" stroke="#fff" stroke-width="1.6"/>
          <rect x="0" y="74" width="30" height="30" rx="8" fill="#182032" stroke="#fff" stroke-opacity=".14"/>
          <rect x="37" y="74" width="30" height="30" rx="8" fill="#FBBF24" stroke="#fff" stroke-width="1.6"/>
          <rect x="74" y="74" width="30" height="30" rx="8" fill="#182032" stroke="#fff" stroke-opacity=".14"/>
        </g>
        <!-- Acoustic Ripples -->
        <path d="M58 46a28 28 0 0 0 0 40M222 46a28 28 0 0 1 0 40" stroke="#38BDF8" stroke-opacity=".45" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`,

    hockey: `
      <svg viewBox="0 0 280 132" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="28" y="16" width="224" height="100" rx="22" fill="#121826" stroke="#fff" stroke-opacity=".22" stroke-width="1.8"/>
        <line x1="140" y1="16" x2="140" y2="116" stroke="#fff" stroke-opacity=".15" stroke-width="1.6"/>
        <circle cx="140" cy="66" r="22" stroke="#FF6A2B" stroke-opacity=".35" stroke-width="1.8"/>
        <!-- Goals -->
        <rect x="25" y="44" width="6" height="44" rx="3" fill="#FF6A2B"/>
        <rect x="249" y="44" width="6" height="44" rx="3" fill="#38BDF8"/>
        <!-- Mallets & High-Speed Puck -->
        <circle cx="80" cy="54" r="18" fill="#FF6A2B" stroke="#FFD4BC" stroke-width="2.2"/>
        <circle cx="80" cy="54" r="7" fill="#090B10" fill-opacity=".35"/>
        <circle cx="204" cy="78" r="18" fill="#38BDF8" stroke="#E0F2FE" stroke-width="2.2"/>
        <circle cx="204" cy="78" r="7" fill="#090B10" fill-opacity=".35"/>
        <line x1="104" y1="58" x2="152" y2="66" stroke="#FBBF24" stroke-width="5" stroke-linecap="round" stroke-opacity=".4"/>
        <circle cx="154" cy="66" r="10" fill="#FBBF24" stroke="#fff" stroke-width="2"/>
      </svg>`,

    prism: `
      <svg viewBox="0 0 280 132" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Crystal Brick Wall -->
        <rect x="38" y="46" width="38" height="14" rx="5" fill="#FF6A2B" fill-opacity=".85" stroke="#fff" stroke-opacity=".45"/>
        <rect x="82" y="46" width="38" height="14" rx="5" fill="#38BDF8" fill-opacity=".75" stroke="#fff" stroke-opacity=".45"/>
        <rect x="160" y="46" width="38" height="14" rx="5" fill="#FF6A2B" fill-opacity=".85" stroke="#fff" stroke-opacity=".45"/>
        <rect x="204" y="46" width="38" height="14" rx="5" fill="#38BDF8" fill-opacity=".75" stroke="#fff" stroke-opacity=".45"/>
        <rect x="60" y="66" width="38" height="14" rx="5" fill="#38BDF8" fill-opacity=".65"/>
        <rect x="182" y="66" width="38" height="14" rx="5" fill="#FF6A2B" fill-opacity=".7"/>
        <!-- Shattering Shards in Center -->
        <polygon points="134,54 146,44 150,58" fill="#FF8A4C" stroke="#fff"/>
        <polygon points="124,68 134,62 132,76" fill="#38BDF8" stroke="#fff"/>
        <polygon points="148,70 160,64 156,78" fill="#FBBF24" stroke="#fff"/>
        <circle cx="140" cy="62" r="8" fill="#fff"/>
        <!-- Paddles -->
        <rect x="96" y="16" width="88" height="11" rx="5.5" fill="#FF6A2B"/>
        <rect x="96" y="104" width="88" height="11" rx="5.5" fill="#38BDF8"/>
      </svg>`,

    laser: `
      <svg viewBox="0 0 280 132" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Luminous Ricochet Laser Beam -->
        <path d="M140 66 L76 26 L216 96 L184 114" stroke="#FF6A2B" stroke-width="9" stroke-opacity=".28" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M140 66 L76 26 L216 96 L184 114" stroke="#FFE4D4" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Center Emitter & Orbiting Pillars -->
        <circle cx="140" cy="66" r="11" fill="#FBBF24" stroke="#fff" stroke-width="2"/>
        <circle cx="96" cy="84" r="12" fill="#38BDF8" fill-opacity=".3" stroke="#38BDF8" stroke-width="2"/>
        <circle cx="192" cy="44" r="12" fill="#FF6A2B" fill-opacity=".3" stroke="#FF6A2B" stroke-width="2"/>
        <!-- Tilted Prism Mirrors -->
        <rect x="44" y="20" width="66" height="11" rx="5.5" transform="rotate(-14 77 25)" fill="#FF6A2B" stroke="#fff" stroke-width="1.5"/>
        <rect x="176" y="92" width="66" height="11" rx="5.5" transform="rotate(18 209 97)" fill="#38BDF8" stroke="#fff" stroke-width="1.5"/>
      </svg>`,

    portal: `
      <svg viewBox="0 0 280 132" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Linked Warp Portals -->
        <ellipse cx="64" cy="66" rx="18" ry="38" fill="#FF6A2B" fill-opacity=".2" stroke="#FF6A2B" stroke-width="3"/>
        <ellipse cx="64" cy="66" rx="9" ry="24" fill="#FF8A4C" fill-opacity=".35"/>
        <ellipse cx="216" cy="66" rx="18" ry="38" fill="#38BDF8" fill-opacity=".2" stroke="#38BDF8" stroke-width="3"/>
        <ellipse cx="216" cy="66" rx="9" ry="24" fill="#7DD3FC" fill-opacity=".35"/>
        <!-- Drawn Glass Deflector Wall -->
        <line x1="118" y1="96" x2="164" y2="34" stroke="#34D399" stroke-width="8" stroke-linecap="round" stroke-opacity=".75"/>
        <line x1="118" y1="96" x2="164" y2="34" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Warping Orb Trajectory -->
        <path d="M64 66 L138 66 L186 42" stroke="#FBBF24" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round"/>
        <circle cx="188" cy="40" r="9.5" fill="#FBBF24" stroke="#fff" stroke-width="2"/>
      </svg>`
  };

  global.WhyntArt = {
    EMBLEMS,
    UI_ICONS,
    GAME_COVERS,
    getEmblemSvg
  };
})(window);
