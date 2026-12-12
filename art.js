/* =====================================================================
 * WHYNT ATELIER — 100% BESPOKE SVG SYSTEM
 * Custom UI Iconography, Geometric Player Crests & Flagship Edition Covers.
 * Zero emojis. Zero stock icon libraries. Warm basalt & mineral enamel craft.
 * ===================================================================== */
(function (global) {
  'use strict';

  /* -------------------------------------------------------------------
   * 1. BESPOKE UI GLYPH SYSTEM (24×24 Architectural Grid, 1.75px Strokes)
   * ------------------------------------------------------------------- */
  const UI_ICONS = {
    brand: '<svg viewBox="0 0 32 32" fill="none"><path d="M5.5 8.5h4.2l3.1 10.6 2.6-7.6h1.2l2.6 7.6 3.1-10.6h4.2l-5.2 15.5h-3.6L16 18.2 14.3 24h-3.6L5.5 8.5Z" fill="currentColor"/><rect x="14.5" y="5" width="3" height="2" rx="1" fill="currentColor" opacity="0.72"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none"><path d="M7.5 5.2 19.2 12 7.5 18.8V5.2Z" fill="currentColor"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none"><path d="M15 5.5 8.5 12 15 18.5" stroke="currentColor" stroke-width="1.85" stroke-linecap="square"/><path d="M9.5 12H19" stroke="currentColor" stroke-width="1.85" stroke-linecap="square" opacity="0.45"/></svg>',
    reset: '<svg viewBox="0 0 24 24" fill="none"><path d="M18.8 12A6.8 6.8 0 1 1 16.5 6.9" stroke="currentColor" stroke-width="1.85" stroke-linecap="square"/><path d="M16.5 3.8v3.6h-3.6" stroke="currentColor" stroke-width="1.85" stroke-linecap="square"/></svg>',
    audioOn: '<svg viewBox="0 0 24 24" fill="none"><path d="M4.5 14.5v-5M8.5 17.5v-11M12.5 19.5v-15M16.5 16v-8M20.5 13.5v-3" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    audioOff: '<svg viewBox="0 0 24 24" fill="none"><path d="M4.5 13.5v-3M8.5 14v-4M12.5 13v-2M16.5 14v-4M20.5 13.5v-3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.4"/><path d="M4.5 19.5 19.5 4.5" stroke="currentColor" stroke-width="1.85" stroke-linecap="square"/></svg>',
    guide: '<svg viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="16" height="16" rx="4" stroke="currentColor" stroke-width="1.75"/><path d="M9.6 9.8a2.5 2.5 0 0 1 4.8.7c0 1.5-2.4 1.9-2.4 3.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/><rect x="11.1" y="16.2" width="1.8" height="1.8" rx="0.9" fill="currentColor"/></svg>',
    chalice: '<svg viewBox="0 0 24 24" fill="none"><path d="M6.5 4.5h11v4.2a5.5 5.5 0 0 1-11 0V4.5Z" stroke="currentColor" stroke-width="1.75"/><path d="M6.5 6.5H4a2.2 2.2 0 0 0 2.5 3.6M17.5 6.5H20a2.2 2.2 0 0 1-2.5 3.6" stroke="currentColor" stroke-width="1.6"/><path d="M12 14.2v4.3M8.5 19.5h7" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>',
    signal: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="2.4" fill="currentColor"/><path d="M8.2 8.2a5.4 5.4 0 0 0 0 7.6M15.8 8.2a5.4 5.4 0 0 1 0 7.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M5.4 5.4a9.4 9.4 0 0 0 0 13.2M18.6 5.4a9.4 9.4 0 0 1 0 13.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity="0.55"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none"><path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="square"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none"><path d="M4.5 6.2A2.2 2.2 0 0 1 6.7 4h10.6a2.2 2.2 0 0 1 2.2 2.2v8.1a2.2 2.2 0 0 1-2.2 2.2H11l-4.5 3.3v-3.3H6.7a2.2 2.2 0 0 1-2.2-2.2V6.2Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/><path d="M8.5 9.2h7M8.5 12.6h4.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="square"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none"><path d="M4.5 11.8 19.5 5l-4.2 14.5-3.4-5.2-7.4-2.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    undo: '<svg viewBox="0 0 24 24" fill="none"><path d="M8.5 7.5 4 12l4.5 4.5" stroke="currentColor" stroke-width="1.85" stroke-linecap="square"/><path d="M4.8 12h9.7a4.5 4.5 0 0 1 0 9H12" stroke="currentColor" stroke-width="1.85" stroke-linecap="square"/></svg>',
    solo: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8.2" r="3.4" stroke="currentColor" stroke-width="1.8"/><path d="M5.5 19.5a6.5 6.5 0 0 1 13 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>',
    multi: '<svg viewBox="0 0 24 24" fill="none"><circle cx="9" cy="8.5" r="3" stroke="currentColor" stroke-width="1.75"/><path d="M3.8 19a5.4 5.4 0 0 1 10.4 0" stroke="currentColor" stroke-width="1.75" stroke-linecap="square"/><circle cx="16.4" cy="9.4" r="2.4" stroke="currentColor" stroke-width="1.6" opacity="0.72"/><path d="M15.4 14.5a4.4 4.4 0 0 1 4.8 4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" opacity="0.72"/></svg>',
    key: '<svg viewBox="0 0 24 24" fill="none"><circle cx="8.5" cy="12" r="3.6" stroke="currentColor" stroke-width="1.8"/><path d="M12.2 12H20M17 12v3M19.8 12v2.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none"><rect x="5" y="10.5" width="14" height="9.5" rx="2.5" stroke="currentColor" stroke-width="1.75"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7" stroke="currentColor" stroke-width="1.75"/></svg>'
  };

  function getUiIcon(name) {
    return UI_ICONS[name] || '';
  }

  /* -------------------------------------------------------------------
   * 2. BESPOKE PLAYER CRESTS (Sculpted Architectural Geometry)
   * ------------------------------------------------------------------- */
  const EMBLEMS = [
    {
      id: 'bolt',
      label: 'Apex',
      svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M13.8 2.5 5 13.4h5.9l-1.4 8.1 9.5-11.2h-5.9l.7-7.8Z" fill="currentColor"/></svg>'
    },
    {
      id: 'fox',
      label: 'Kitsune',
      svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M4.2 4.6 9.3 9.4h5.4l5.1-4.8-.9 9.7L12 20.4 5.1 14.3 4.2 4.6Z" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M9 13.2h1.8M13.2 13.2H15" stroke="currentColor" stroke-width="1.85" stroke-linecap="square"/><path d="M12 15.8l1.6 1.6-1.6 1.4-1.6-1.4 1.6-1.6Z" fill="currentColor"/></svg>'
    },
    {
      id: 'prism',
      label: 'Facet',
      svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2.8 20.2 17.4 12 21.2 3.8 17.4 12 2.8Z" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M12 2.8v18.4M3.8 17.4 12 12.6l8.2 4.8" stroke="currentColor" stroke-width="1.45" opacity=".72"/></svg>'
    },
    {
      id: 'orbit',
      label: 'Saturne',
      svg: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3.4" fill="currentColor"/><ellipse cx="12" cy="12" rx="9.4" ry="4" transform="rotate(-26 12 12)" stroke="currentColor" stroke-width="1.75"/><circle cx="18.7" cy="8.1" r="1.75" fill="currentColor"/></svg>'
    },
    {
      id: 'crown',
      label: 'Monarch',
      svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M3.6 18.2 5.4 8l4.4 4L12 5.4l2.2 6.6 4.4-4 1.8 10.2H3.6Z" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M6.5 15.2h11" stroke="currentColor" stroke-width="1.4" opacity="0.6"/></svg>'
    },
    {
      id: 'nova',
      label: 'Aster',
      svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2.2 14.5 9.5 21.8 12l-7.3 2.5L12 21.8 9.5 14.5 2.2 12l7.3-2.5L12 2.2Z" fill="currentColor"/></svg>'
    },
    {
      id: 'shield',
      label: 'Bastion',
      svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2.7 19.5 5.8v5.8c0 4.6-3.1 8.1-7.5 9.7-4.4-1.6-7.5-5.1-7.5-9.7V5.8L12 2.7Z" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M12 6.8v10.2M8.4 10.6h7.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"/></svg>'
    },
    {
      id: 'bot',
      label: 'Atelier AI',
      svg: '<svg viewBox="0 0 24 24" fill="none"><rect x="4.2" y="6.8" width="15.6" height="12" rx="3.2" stroke="currentColor" stroke-width="1.85"/><path d="M12 3.2v3.6" stroke="currentColor" stroke-width="1.85" stroke-linecap="square"/><circle cx="9.4" cy="12.6" r="1.4" fill="currentColor"/><circle cx="14.6" cy="12.6" r="1.4" fill="currentColor"/><path d="M9.4 16h5.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" opacity="0.7"/></svg>'
    }
  ];

  const EMBLEM_MAP = {};
  EMBLEMS.forEach((e) => { EMBLEM_MAP[e.id] = e; });
  EMBLEM_MAP.ai = EMBLEM_MAP.bot;

  function getEmblemSvg(id) {
    return (EMBLEM_MAP[id] || EMBLEMS[0]).svg;
  }

  /* -------------------------------------------------------------------
   * 3. 5 FLAGSHIP EDITION COVER ARTWORKS (Honed Basalt & Enamel Craft)
   * ------------------------------------------------------------------- */
  function getGameCoverSvg(gameId) {
    const covers = {
      connect4: `
        <svg viewBox="0 0 320 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="at_c4bg" cx="50%" cy="42%" r="74%">
              <stop offset="0%" stop-color="#281C16"/><stop offset="100%" stop-color="#0E0D0B"/>
            </radialGradient>
            <linearGradient id="at_c4tray" x1="60" y1="24" x2="260" y2="168" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#221F1B"/><stop offset="100%" stop-color="#131210"/>
            </linearGradient>
            <radialGradient id="at_p1" cx="32%" cy="28%" r="70%">
              <stop offset="0%" stop-color="#F8A185"/><stop offset="55%" stop-color="#EA5833"/><stop offset="100%" stop-color="#9A2D14"/>
            </radialGradient>
            <radialGradient id="at_p2" cx="32%" cy="28%" r="70%">
              <stop offset="0%" stop-color="#A8D0F5"/><stop offset="55%" stop-color="#5294D8"/><stop offset="100%" stop-color="#254E80"/>
            </radialGradient>
          </defs>
          <rect width="320" height="190" fill="url(#at_c4bg)"/>
          <!-- Machined basalt board tray -->
          <rect x="64" y="28" width="192" height="134" rx="18" fill="url(#at_c4tray)" stroke="rgba(243,239,230,0.16)" stroke-width="1.2"/>
          <rect x="68" y="32" width="184" height="126" rx="14" stroke="rgba(243,239,230,0.05)" stroke-width="1"/>
          <!-- Recessed disc cavities -->
          <g fill="#0A0908" stroke="rgba(243,239,230,0.07)">
            <circle cx="96" cy="59" r="12"/><circle cx="138" cy="59" r="12"/><circle cx="180" cy="59" r="12"/><circle cx="222" cy="59" r="12"/>
            <circle cx="96" cy="95" r="12"/><circle cx="138" cy="95" r="12"/><circle cx="180" cy="95" r="12"/><circle cx="222" cy="95" r="12"/>
            <circle cx="96" cy="131" r="12"/><circle cx="138" cy="131" r="12"/><circle cx="180" cy="131" r="12"/><circle cx="222" cy="131" r="12"/>
          </g>
          <!-- Enamel tokens -->
          <circle cx="138" cy="131" r="11.2" fill="url(#at_p2)"/>
          <circle cx="180" cy="131" r="11.2" fill="url(#at_p2)"/>
          <circle cx="180" cy="95" r="11.2" fill="url(#at_p2)"/>
          <circle cx="96" cy="131" r="11.2" fill="url(#at_p1)"/>
          <circle cx="138" cy="95" r="11.2" fill="url(#at_p1)"/>
          <circle cx="180" cy="59" r="11.2" fill="url(#at_p1)"/>
          <circle cx="222" cy="131" r="11.2" fill="url(#at_p1)" opacity="0.88"/>
          <!-- Brass victory link -->
          <line x1="96" y1="131" x2="180" y2="59" stroke="#F3EFE6" stroke-width="2.4" stroke-linecap="round" opacity="0.82"/>
          <circle cx="96" cy="131" r="3.5" fill="#F3EFE6"/>
          <circle cx="138" cy="95" r="3.5" fill="#F3EFE6"/>
          <circle cx="180" cy="59" r="3.5" fill="#F3EFE6"/>
          <!-- Ghost preview token poised above col 4 -->
          <circle cx="222" cy="18" r="9.5" fill="url(#at_p1)" opacity="0.72" stroke="rgba(243,239,230,0.45)" stroke-width="1"/>
        </svg>`,

      pong: `
        <svg viewBox="0 0 320 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="at_pgbg" cx="50%" cy="50%" r="74%">
              <stop offset="0%" stop-color="#1A1E24"/><stop offset="100%" stop-color="#0E0D0B"/>
            </radialGradient>
            <linearGradient id="at_pgtr" x1="88" y1="134" x2="224" y2="62" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#EA5833" stop-opacity="0"/>
              <stop offset="100%" stop-color="#EA5833" stop-opacity="0.72"/>
            </linearGradient>
          </defs>
          <rect width="320" height="190" fill="url(#at_pgbg)"/>
          <!-- Architectural court frame -->
          <rect x="24" y="20" width="272" height="150" rx="16" stroke="rgba(243,239,230,0.1)" stroke-width="1.2"/>
          <line x1="160" y1="24" x2="160" y2="166" stroke="rgba(243,239,230,0.1)" stroke-dasharray="4 6" stroke-width="1.2"/>
          <circle cx="160" cy="95" r="28" stroke="rgba(243,239,230,0.06)" stroke-width="1.2"/>
          <!-- Sculpted wide vs shrunk paddles -->
          <rect x="44" y="45" width="11" height="96" rx="5.5" fill="#EA5833" stroke="rgba(243,239,230,0.42)" stroke-width="1"/>
          <rect x="265" y="72" width="11" height="46" rx="5.5" fill="#5294D8" stroke="rgba(243,239,230,0.42)" stroke-width="1"/>
          <!-- Ball arc & ivory ceramic orb -->
          <path d="M96 132 Q160 116 222 64" stroke="url(#at_pgtr)" stroke-width="5.5" stroke-linecap="round"/>
          <circle cx="224" cy="62" r="8.5" fill="#F3EFE6" stroke="#EA5833" stroke-width="2"/>
          <!-- Jade WIDE upgrade diamond -->
          <path d="M160 76 174 90 160 104 146 90Z" fill="#141311" stroke="#44A87D" stroke-width="1.75"/>
          <path d="M155 90h10M160 85v10" stroke="#44A87D" stroke-width="1.5" stroke-linecap="square"/>
        </svg>`,

      tug: `
        <svg viewBox="0 0 320 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="at_tgbg" cx="50%" cy="50%" r="72%">
              <stop offset="0%" stop-color="#271F14"/><stop offset="100%" stop-color="#0E0D0B"/>
            </radialGradient>
            <radialGradient id="at_core" cx="35%" cy="32%" r="68%">
              <stop offset="0%" stop-color="#FFF7DF"/><stop offset="52%" stop-color="#DEA23A"/><stop offset="100%" stop-color="#8B5A12"/>
            </radialGradient>
          </defs>
          <rect width="320" height="190" fill="url(#at_tgbg)"/>
          <!-- Tension tethers -->
          <path d="M62 95 Q110 85 160 95" stroke="#EA5833" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M160 95 Q210 105 258 95" stroke="#5294D8" stroke-width="3.6" stroke-linecap="round"/>
          <!-- Anchor sockets with stamina arcs -->
          <circle cx="62" cy="95" r="22" fill="#141311" stroke="rgba(234,88,51,0.45)" stroke-width="1.5"/>
          <path d="M62 69 A26 26 0 1 1 40 109" stroke="#EA5833" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="258" cy="95" r="22" fill="#141311" stroke="rgba(82,148,216,0.45)" stroke-width="1.5"/>
          <path d="M258 69 A26 26 0 1 1 236 109" stroke="#5294D8" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Resonance ring (brass outer + jade sweet spot) -->
          <circle cx="160" cy="95" r="46" stroke="rgba(222,162,58,0.48)" stroke-width="1.3" stroke-dasharray="5 5"/>
          <circle cx="160" cy="95" r="28" stroke="#44A87D" stroke-width="2.2"/>
          <!-- Brass core -->
          <circle cx="160" cy="95" r="14.5" fill="url(#at_core)" stroke="rgba(243,239,230,0.72)" stroke-width="1.2"/>
        </svg>`,

      reversi: `
        <svg viewBox="0 0 320 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="at_rvbg" cx="50%" cy="48%" r="72%">
              <stop offset="0%" stop-color="#16231D"/><stop offset="100%" stop-color="#0E0D0B"/>
            </radialGradient>
            <radialGradient id="at_rv1" cx="32%" cy="28%" r="70%">
              <stop offset="0%" stop-color="#F8A185"/><stop offset="56%" stop-color="#EA5833"/><stop offset="100%" stop-color="#9A2D14"/>
            </radialGradient>
            <radialGradient id="at_rv2" cx="32%" cy="28%" r="70%">
              <stop offset="0%" stop-color="#FFFFFF"/><stop offset="60%" stop-color="#E5DFD3"/><stop offset="100%" stop-color="#9E9689"/>
            </radialGradient>
          </defs>
          <rect width="320" height="190" fill="url(#at_rvbg)"/>
          <rect x="82" y="25" width="156" height="140" rx="16" fill="#141311" stroke="rgba(243,239,230,0.16)" stroke-width="1.2"/>
          <g stroke="rgba(243,239,230,0.08)" stroke-width="1">
            <line x1="121" y1="25" x2="121" y2="165"/><line x1="160" y1="25" x2="160" y2="165"/><line x1="199" y1="25" x2="199" y2="165"/>
            <line x1="82" y1="60" x2="238" y2="60"/><line x1="82" y1="95" x2="238" y2="95"/><line x1="82" y1="130" x2="238" y2="130"/>
          </g>
          <circle cx="140.5" cy="77.5" r="12" fill="url(#at_rv2)"/>
          <circle cx="179.5" cy="77.5" r="12" fill="url(#at_rv1)"/>
          <circle cx="140.5" cy="112.5" r="12" fill="url(#at_rv1)"/>
          <circle cx="179.5" cy="112.5" r="12" fill="url(#at_rv2)"/>
          <circle cx="101.5" cy="77.5" r="12" fill="url(#at_rv1)"/>
          <!-- Valid move jade reticle -->
          <circle cx="218.5" cy="112.5" r="8" stroke="#44A87D" stroke-width="1.6" stroke-dasharray="3 3"/>
          <circle cx="218.5" cy="112.5" r="2.2" fill="#44A87D"/>
        </svg>`,

      boxes: `
        <svg viewBox="0 0 320 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="at_bxbg" cx="50%" cy="48%" r="74%">
              <stop offset="0%" stop-color="#1B1E24"/><stop offset="100%" stop-color="#0E0D0B"/>
            </radialGradient>
          </defs>
          <rect width="320" height="190" fill="url(#at_bxbg)"/>
          <rect x="74" y="24" width="172" height="142" rx="18" fill="#141311" stroke="rgba(243,239,230,0.14)" stroke-width="1.2"/>
          <!-- Claimed enamel tiles -->
          <rect x="96" y="45" width="42" height="42" rx="6" fill="rgba(234,88,51,0.2)"/>
          <rect x="138" y="45" width="42" height="42" rx="6" fill="rgba(234,88,51,0.2)"/>
          <rect x="180" y="87" width="42" height="42" rx="6" fill="rgba(82,148,216,0.2)"/>
          <!-- Beams -->
          <path d="M96 45H180V87H96V45Z M138 45V87" stroke="#EA5833" stroke-width="3" stroke-linecap="round"/>
          <path d="M180 87H222V129H180V87Z" stroke="#5294D8" stroke-width="3" stroke-linecap="round"/>
          <path d="M96 129H138 M138 87V129" stroke="rgba(243,239,230,0.24)" stroke-width="1.8" stroke-dasharray="4 5"/>
          <!-- Brass pins -->
          <g fill="#F3EFE6">
            <circle cx="96" cy="45" r="3.6"/><circle cx="138" cy="45" r="3.6"/><circle cx="180" cy="45" r="3.6"/><circle cx="222" cy="45" r="3.6"/>
            <circle cx="96" cy="87" r="3.6"/><circle cx="138" cy="87" r="3.6"/><circle cx="180" cy="87" r="3.6"/><circle cx="222" cy="87" r="3.6"/>
            <circle cx="96" cy="129" r="3.6"/><circle cx="138" cy="129" r="3.6"/><circle cx="180" cy="129" r="3.6"/><circle cx="222" cy="129" r="3.6"/>
          </g>
        </svg>`,

      tile2048: `
        <svg viewBox="0 0 320 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="at_2048bg" cx="50%" cy="46%" r="74%">
              <stop offset="0%" stop-color="#282115"/><stop offset="100%" stop-color="#0E0D0B"/>
            </radialGradient>
            <linearGradient id="at_goldtile" x1="162" y1="96" x2="218" y2="152" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#F6C868"/><stop offset="100%" stop-color="#C98722"/>
            </linearGradient>
          </defs>
          <rect width="320" height="190" fill="url(#at_2048bg)"/>
          <rect x="86" y="20" width="148" height="150" rx="18" fill="#141311" stroke="rgba(243,239,230,0.16)" stroke-width="1.2"/>
          <!-- Recessed 3x3 showcase tiles -->
          <rect x="98" y="32" width="38" height="38" rx="8" fill="#1D1B18" stroke="rgba(243,239,230,0.08)"/>
          <rect x="141" y="32" width="38" height="38" rx="8" fill="#2A241E" stroke="rgba(243,239,230,0.12)"/>
          <rect x="184" y="32" width="38" height="38" rx="8" fill="#0B0A09"/>
          <rect x="98" y="76" width="38" height="38" rx="8" fill="#5294D8" fill-opacity="0.24" stroke="#5294D8" stroke-width="1.2"/>
          <rect x="141" y="76" width="38" height="38" rx="8" fill="#EA5833" stroke="rgba(243,239,230,0.32)" stroke-width="1"/>
          <rect x="184" y="76" width="38" height="38" rx="8" fill="#44A87D" fill-opacity="0.28" stroke="#44A87D" stroke-width="1.2"/>
          <rect x="98" y="120" width="38" height="38" rx="8" fill="#0B0A09"/>
          <rect x="141" y="120" width="38" height="38" rx="8" fill="#2A241E" stroke="rgba(243,239,230,0.12)"/>
          <rect x="184" y="120" width="38" height="38" rx="8" fill="url(#at_goldtile)" stroke="rgba(255,250,235,0.65)" stroke-width="1.2"/>
          <!-- Sculpted monospace numerals -->
          <g text-anchor="middle" dominant-baseline="central" font-family="IBM Plex Mono, monospace" font-weight="700">
            <text x="117" y="51" fill="#ABA396" font-size="13">4</text>
            <text x="160" y="51" fill="#F3EFE6" font-size="13">16</text>
            <text x="117" y="95" fill="#A8D0F5" font-size="12">64</text>
            <text x="160" y="95" fill="#FFFDF9" font-size="12">128</text>
            <text x="203" y="95" fill="#9EE3C4" font-size="11">512</text>
            <text x="160" y="139" fill="#F3EFE6" font-size="12">32</text>
            <text x="203" y="139" fill="#14110B" font-size="10.5">2048</text>
          </g>
        </svg>`
    };
    return covers[gameId] || covers.connect4;
  }

  global.WhyntArt = { UI_ICONS, EMBLEMS, getUiIcon, getEmblemSvg, getGameCoverSvg };
})(window);
