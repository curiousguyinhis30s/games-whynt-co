/* =====================================================================
 * WHYNT ATELIER — 100% BESPOKE SVG SYSTEM (v7 DELUSIONAL CRAFT)
 * Custom UI Iconography, Geometric Player Crests & 12 Edition Covers.
 * Zero emojis. Zero stock icon libraries. Mineral-glass & deep-sea craft.
 * ===================================================================== */
(function (global) {
  'use strict';

  /* -------------------------------------------------------------------
   * 1. BESPOKE UI GLYPH SYSTEM (24×24 Architectural Grid, 1.75px Strokes)
   * ------------------------------------------------------------------- */
  const BRAND_LOGO_SVG = `<svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="whynt_bezel" x1="4" y1="2" x2="40" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#F6D58E" stop-opacity="0.72"/>
        <stop offset="45%" stop-color="#F3EFE6" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#EA5833" stop-opacity="0.58"/>
      </linearGradient>
      <linearGradient id="whynt_body" x1="8" y1="6" x2="36" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#221F1B"/>
        <stop offset="100%" stop-color="#0E0D0B"/>
      </linearGradient>
      <linearGradient id="whynt_ivory" x1="8" y1="12" x2="36" y2="34" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FFFDF8"/>
        <stop offset="100%" stop-color="#DCD4C4"/>
      </linearGradient>
      <linearGradient id="whynt_gold" x1="16" y1="14" x2="29" y2="33" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FCE09B"/>
        <stop offset="55%" stop-color="#DEA23A"/>
        <stop offset="100%" stop-color="#A66718"/>
      </linearGradient>
      <linearGradient id="whynt_spark" x1="22" y1="6" x2="22" y2="15" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FF9A70"/>
        <stop offset="100%" stop-color="#EA5833"/>
      </linearGradient>
    </defs>
    <!-- Chamfered obsidian chassis & gold micro-rim -->
    <rect x="2" y="2" width="40" height="40" rx="12" fill="url(#whynt_body)" stroke="url(#whynt_bezel)" stroke-width="1.35"/>
    <rect x="5" y="5" width="34" height="34" rx="9" stroke="rgba(243,239,230,0.06)" stroke-width="1"/>
    <!-- Left & Right Sculpted Prism Wings of W -->
    <path d="M9.5 14.2H14.4L18.4 27.6L21.9 18.2L25.4 27.6L29.4 14.2H34.3L27.9 33.4H23.6L21.9 28.4L20.2 33.4H15.9L9.5 14.2Z" fill="url(#whynt_ivory)"/>
    <!-- Interlocking Burnished Brass Inner Prism Facet -->
    <path d="M18.4 27.6L21.9 18.2L25.4 27.6L21.9 24.4L18.4 27.6Z" fill="url(#whynt_gold)"/>
    <path d="M21.9 18.2L23.6 33.4H27.9L25.4 27.6L21.9 18.2Z" fill="url(#whynt_gold)" opacity="0.28"/>
    <!-- Floating Vermilion Diamond Spark -->
    <path d="M22 7.2L25.1 10.6L22 14L18.9 10.6L22 7.2Z" fill="url(#whynt_spark)"/>
  </svg>`;

  const UI_ICONS = {
    brand: BRAND_LOGO_SVG,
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
    lock: '<svg viewBox="0 0 24 24" fill="none"><rect x="5" y="10.5" width="14" height="9.5" rx="2.5" stroke="currentColor" stroke-width="1.75"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7" stroke="currentColor" stroke-width="1.75"/></svg>',
    camera: '<svg viewBox="0 0 24 24" fill="none"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h2l1.4-2h4.2l1.4 2h2A2.5 2.5 0 0 1 20 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-9Z" stroke="currentColor" stroke-width="1.75"/><circle cx="12" cy="13" r="3.4" stroke="currentColor" stroke-width="1.75"/></svg>',
    pencil: '<svg viewBox="0 0 24 24" fill="none"><path d="M15.8 4.8 19.2 8.2 8.4 19H5v-3.4L15.8 4.8Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/><path d="M13.5 7.1 16.9 10.5" stroke="currentColor" stroke-width="1.6"/></svg>',
    hint: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3.5a5.5 5.5 0 0 0-3.2 10c.6.5 1 1.2 1.1 2h4.2c.1-.8.5-1.5 1.1-2a5.5 5.5 0 0 0-3.2-10Z" stroke="currentColor" stroke-width="1.75"/><path d="M9.6 18.4h4.8M10.4 21h3.2" stroke="currentColor" stroke-width="1.75" stroke-linecap="square"/></svg>',
    flag: '<svg viewBox="0 0 24 24" fill="none"><path d="M6.5 4.2v16M6.5 5h10.8l-2.4 4.2 2.4 4.2H6.5" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    erase: '<svg viewBox="0 0 24 24" fill="none"><path d="M14.5 5.5 20 11l-7.2 7.2H7.2L4 15l10.5-9.5Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/><path d="M12.5 18.2H20" stroke="currentColor" stroke-width="1.75" stroke-linecap="square"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none"><path d="M10 5H6a1.8 1.8 0 0 0-1.8 1.8v10.4A1.8 1.8 0 0 0 6 19h4" stroke="currentColor" stroke-width="1.75"/><path d="M14.5 8.5 19 12l-4.5 3.5M18.5 12H9.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>',
    wave: '<svg viewBox="0 0 24 24" fill="none"><path d="M3 10.5c2.2-2.2 4.3-2.2 6.5 0s4.3 2.2 6.5 0 4.3-2.2 5-1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M3 15.5c2.2-2.2 4.3-2.2 6.5 0s4.3 2.2 6.5 0 4.3-2.2 5-1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity="0.6"/></svg>',
    blade: '<svg viewBox="0 0 24 24" fill="none"><path d="M19.5 4.5C15 6 10.5 10 6 16.5l1.5 1.5C14 13.5 18 9 19.5 4.5Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/><path d="M4.5 19.5 8 16" stroke="currentColor" stroke-width="2" stroke-linecap="square"/></svg>',
    brain: '<svg viewBox="0 0 24 24" fill="none"><rect x="4.5" y="4.5" width="6.5" height="6.5" rx="1.6" stroke="currentColor" stroke-width="1.7"/><rect x="13" y="4.5" width="6.5" height="6.5" rx="1.6" stroke="currentColor" stroke-width="1.7"/><rect x="4.5" y="13" width="6.5" height="6.5" rx="1.6" stroke="currentColor" stroke-width="1.7"/><rect x="13" y="13" width="6.5" height="6.5" rx="1.6" fill="currentColor" opacity="0.78"/></svg>'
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
   * 3. 12 SCULPTED EDITION COVER ARTWORKS
   * ------------------------------------------------------------------- */
  function getGameCoverSvg(gameId) {
    const covers = {
      sudoku: `
        <svg viewBox="0 0 320 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="at_sdkbg" cx="50%" cy="46%" r="74%">
              <stop offset="0%" stop-color="#261F17"/><stop offset="100%" stop-color="#0D0C0A"/>
            </radialGradient>
            <linearGradient id="at_sdkhi" x1="120" y1="54" x2="200" y2="136" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="rgba(234,88,51,0.28)"/><stop offset="100%" stop-color="rgba(222,162,58,0.12)"/>
            </linearGradient>
          </defs>
          <rect width="320" height="190" fill="url(#at_sdkbg)"/>
          <!-- Architectural stone tablet -->
          <rect x="86" y="18" width="148" height="154" rx="16" fill="#141311" stroke="rgba(243,239,230,0.18)" stroke-width="1.2"/>
          <!-- Active row & col highlight ribbons -->
          <rect x="94" y="70" width="132" height="34" rx="4" fill="rgba(222,162,58,0.08)"/>
          <rect x="142" y="26" width="36" height="138" rx="4" fill="rgba(222,162,58,0.08)"/>
          <!-- Selected cell glow -->
          <rect x="142" y="70" width="36" height="34" rx="6" fill="url(#at_sdkhi)" stroke="#EA5833" stroke-width="1.6"/>
          <!-- Grid lines -->
          <g stroke="rgba(243,239,230,0.1)" stroke-width="1">
            <line x1="118" y1="26" x2="118" y2="164"/><line x1="142" y1="26" x2="142" y2="164"/>
            <line x1="178" y1="26" x2="178" y2="164"/><line x1="202" y1="26" x2="202" y2="164"/>
            <line x1="94" y1="52" x2="226" y2="52"/><line x1="94" y1="70" x2="226" y2="70"/>
            <line x1="94" y1="104" x2="226" y2="104"/><line x1="94" y1="138" x2="226" y2="138"/>
          </g>
          <!-- Brass 3x3 heavy dividers -->
          <g stroke="rgba(222,162,58,0.52)" stroke-width="1.6">
            <line x1="142" y1="24" x2="142" y2="166"/>
            <line x1="92" y1="104" x2="228" y2="104"/>
          </g>
          <!-- Numerals & delicate pencil notes -->
          <g text-anchor="middle" dominant-baseline="central" font-family="IBM Plex Mono, monospace" font-weight="700">
            <text x="106" y="40" fill="#F3EFE6" font-size="14">9</text>
            <text x="160" y="40" fill="#DEA23A" font-size="14">4</text>
            <text x="214" y="40" fill="#F3EFE6" font-size="14">7</text>
            <text x="130" y="87" fill="#ABA396" font-size="14">2</text>
            <text x="160" y="87" fill="#FFFDF9" font-size="16">5</text>
            <text x="190" y="87" fill="#F3EFE6" font-size="14">8</text>
            <text x="106" y="121" fill="#44A87D" font-size="14">3</text>
            <text x="160" y="151" fill="#F3EFE6" font-size="14">1</text>
            <text x="214" y="121" fill="#5294D8" font-size="14">6</text>
            <!-- Pencil candidate marks -->
            <text x="190" y="116" fill="rgba(243,239,230,0.45)" font-size="7">1 4</text>
            <text x="190" y="126" fill="rgba(243,239,230,0.45)" font-size="7">7 9</text>
          </g>
        </svg>`,

      slice: `
        <svg viewBox="0 0 320 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="at_slbg" cx="52%" cy="48%" r="76%">
              <stop offset="0%" stop-color="#2D1712"/><stop offset="55%" stop-color="#17110E"/><stop offset="100%" stop-color="#0B0A09"/>
            </radialGradient>
            <linearGradient id="at_blade" x1="42" y1="158" x2="282" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#F3EFE6" stop-opacity="0"/>
              <stop offset="35%" stop-color="#F3EFE6" stop-opacity="0.72"/>
              <stop offset="78%" stop-color="#FFFDF8" stop-opacity="1"/>
              <stop offset="100%" stop-color="#DEA23A" stop-opacity="0.9"/>
            </linearGradient>
            <radialGradient id="at_citrus" cx="42%" cy="40%" r="65%">
              <stop offset="0%" stop-color="#FF9F5A"/><stop offset="65%" stop-color="#EA5833"/><stop offset="100%" stop-color="#9A2411"/>
            </radialGradient>
          </defs>
          <rect width="320" height="190" fill="url(#at_slbg)"/>
          <!-- Translucent juice splatter decals -->
          <circle cx="144" cy="98" r="38" fill="rgba(234,88,51,0.14)"/>
          <circle cx="212" cy="70" r="24" fill="rgba(68,168,125,0.14)"/>
          <circle cx="110" cy="64" r="7" fill="rgba(234,88,51,0.45)"/>
          <circle cx="196" cy="128" r="5" fill="rgba(222,162,58,0.5)"/>
          <circle cx="236" cy="108" r="4" fill="rgba(68,168,125,0.5)"/>
          <!-- Left sliced half of Blood Orange -->
          <g transform="translate(132 104) rotate(-28)">
            <path d="M-32 0 A32 32 0 0 1 32 0 Z" fill="url(#at_citrus)" stroke="#F6C868" stroke-width="2.4"/>
            <path d="M-24 -2 A24 24 0 0 1 24 -2 Z" fill="#F2693D" opacity="0.88"/>
            <line x1="0" y1="0" x2="0" y2="-25" stroke="rgba(255,244,225,0.55)" stroke-width="1.3"/>
            <line x1="0" y1="0" x2="-17" y2="-17" stroke="rgba(255,244,225,0.55)" stroke-width="1.3"/>
            <line x1="0" y1="0" x2="17" y2="-17" stroke="rgba(255,244,225,0.55)" stroke-width="1.3"/>
          </g>
          <!-- Right sliced half separated across blade -->
          <g transform="translate(156 118) rotate(-28)">
            <path d="M-32 0 A32 32 0 0 0 32 0 Z" fill="url(#at_citrus)" stroke="#F6C868" stroke-width="2.4"/>
            <path d="M-24 2 A24 24 0 0 0 24 2 Z" fill="#D94524" opacity="0.85"/>
            <line x1="0" y1="0" x2="0" y2="24" stroke="rgba(255,244,225,0.5)" stroke-width="1.3"/>
            <line x1="0" y1="0" x2="-16" y2="17" stroke="rgba(255,244,225,0.5)" stroke-width="1.3"/>
            <line x1="0" y1="0" x2="16" y2="17" stroke="rgba(255,244,225,0.5)" stroke-width="1.3"/>
          </g>
          <!-- Jade Kiwi slice upper right -->
          <g transform="translate(220 66) rotate(22)">
            <circle cx="0" cy="0" r="22" fill="#44A87D" stroke="#85603F" stroke-width="2.4"/>
            <circle cx="0" cy="0" r="8" fill="#D8F3DF"/>
            <g fill="#161412">
              <circle cx="0" cy="-12" r="1.4"/><circle cx="10" cy="-6" r="1.4"/><circle cx="10" cy="6" r="1.4"/>
              <circle cx="0" cy="12" r="1.4"/><circle cx="-10" cy="6" r="1.4"/><circle cx="-10" cy="-6" r="1.4"/>
            </g>
          </g>
          <!-- Razor-sharp katana motion ribbon -->
          <path d="M36 164 Q154 96 286 24 Q168 106 44 170 Z" fill="url(#at_blade)"/>
          <path d="M52 156 Q160 98 282 28" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity="0.9"/>
        </svg>`,

      abyss: `
        <svg viewBox="0 0 320 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="at_abybg" x1="160" y1="0" x2="160" y2="190" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#0E3B4A"/>
              <stop offset="48%" stop-color="#091D2C"/>
              <stop offset="100%" stop-color="#050B12"/>
            </linearGradient>
            <linearGradient id="at_ray" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#7EE8F5" stop-opacity="0.34"/>
              <stop offset="100%" stop-color="#7EE8F5" stop-opacity="0"/>
            </linearGradient>
            <linearGradient id="at_cone" x1="145" y1="98" x2="270" y2="108" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#F6C868" stop-opacity="0.46"/>
              <stop offset="100%" stop-color="#F6C868" stop-opacity="0"/>
            </linearGradient>
            <radialGradient id="at_sub" cx="38%" cy="34%" r="68%">
              <stop offset="0%" stop-color="#F6C868"/><stop offset="55%" stop-color="#C98722"/><stop offset="100%" stop-color="#5E3C0D"/>
            </radialGradient>
          </defs>
          <rect width="320" height="190" fill="url(#at_abybg)"/>
          <!-- Volumetric underwater god-rays -->
          <polygon points="56,0 116,0 74,190 12,190" fill="url(#at_ray)"/>
          <polygon points="154,0 218,0 184,190 116,190" fill="url(#at_ray)" opacity="0.72"/>
          <polygon points="244,0 296,0 272,190 216,190" fill="url(#at_ray)" opacity="0.45"/>
          <!-- Swaying silhouette kelp -->
          <path d="M36 190 Q28 152 40 122 Q50 96 38 72" stroke="#0B2E3B" stroke-width="8" stroke-linecap="round"/>
          <path d="M286 190 Q296 150 282 118 Q272 90 284 62" stroke="#082430" stroke-width="9" stroke-linecap="round"/>
          <!-- Bathysphere headlight beam -->
          <polygon points="152,96 276,66 276,138 152,106" fill="url(#at_cone)"/>
          <!-- Brass Whynt Bathysphere -->
          <ellipse cx="122" cy="100" rx="34" ry="22" fill="url(#at_sub)" stroke="rgba(255,244,218,0.52)" stroke-width="1.3"/>
          <rect x="112" y="72" width="16" height="10" rx="4" fill="#DEA23A"/>
          <circle cx="136" cy="99" r="10.5" fill="#103647" stroke="#F3EFE6" stroke-width="2"/>
          <circle cx="139" cy="96" r="3" fill="#8BF3FF" opacity="0.85"/>
          <!-- Bioluminescent Jellyfish -->
          <g transform="translate(232 94)">
            <path d="M-16 2 C-16 -14 16 -14 16 2 Z" fill="rgba(126,232,245,0.34)" stroke="#7EE8F5" stroke-width="1.5"/>
            <path d="M-9 3 Q-12 18 -6 30 M0 3 Q3 18 -1 34 M9 3 Q13 18 7 29" stroke="#7EE8F5" stroke-width="1.2" opacity="0.75" stroke-linecap="round"/>
          </g>
          <!-- Rising glass bubbles & pearls -->
          <g stroke="rgba(190,246,255,0.65)" stroke-width="1.1">
            <circle cx="78" cy="84" r="5" fill="rgba(126,232,245,0.14)"/>
            <circle cx="68" cy="64" r="3" fill="rgba(126,232,245,0.18)"/>
            <circle cx="196" cy="130" r="4.5" fill="#F6C868" stroke="#FFF6DF"/>
          </g>
        </svg>`,

      reef: `
        <svg viewBox="0 0 320 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="at_rfbg" x1="160" y1="0" x2="160" y2="190" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#134D59"/>
              <stop offset="55%" stop-color="#0C2A38"/>
              <stop offset="100%" stop-color="#071620"/>
            </linearGradient>
            <radialGradient id="at_pearl" cx="35%" cy="30%" r="68%">
              <stop offset="0%" stop-color="#FFFFFF"/><stop offset="55%" stop-color="#F6D58E"/><stop offset="100%" stop-color="#B97B22"/>
            </radialGradient>
            <linearGradient id="at_manta" x1="88" y1="54" x2="188" y2="128" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#6FE9EA"/><stop offset="100%" stop-color="#2884A6"/>
            </linearGradient>
          </defs>
          <rect width="320" height="190" fill="url(#at_rfbg)"/>
          <!-- Sunlit water caustics ripple arcs -->
          <path d="M20 42 Q84 22 148 44 T298 38" stroke="rgba(139,243,255,0.22)" stroke-width="1.5"/>
          <path d="M34 68 Q106 50 174 70 T304 62" stroke="rgba(139,243,255,0.14)" stroke-width="1.2"/>
          <!-- Sculpted coral branches along seafloor -->
          <path d="M24 190 C28 158 46 146 54 128 C58 148 70 156 76 190 Z" fill="#1C4B52"/>
          <path d="M238 190 C246 154 264 142 274 118 C282 144 294 156 302 190 Z" fill="#EA5833" opacity="0.34"/>
          <!-- Bioluminescent Manta Ray gliding -->
          <g transform="translate(136 96) rotate(-14)">
            <path d="M-42 6 Q-6 -26 42 0 Q-4 28 -42 6 Z" fill="url(#at_manta)" stroke="rgba(220,255,255,0.68)" stroke-width="1.4"/>
            <path d="M-40 6 Q-68 12 -86 4" stroke="#6FE9EA" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
            <circle cx="16" cy="-4" r="2.2" fill="#FFFFFF"/>
            <circle cx="16" cy="5" r="2.2" fill="#FFFFFF"/>
          </g>
          <!-- Glowing pearl arc trail & giant golden pearl -->
          <path d="M188 90 Q222 76 248 92" stroke="rgba(246,200,104,0.45)" stroke-width="1.8" stroke-dasharray="4 5"/>
          <circle cx="248" cy="92" r="24" fill="rgba(246,200,104,0.16)"/>
          <circle cx="248" cy="92" r="12" fill="url(#at_pearl)" stroke="rgba(255,252,240,0.8)" stroke-width="1.2"/>
          <circle cx="206" cy="82" r="4.5" fill="url(#at_pearl)"/>
          <circle cx="226" cy="79" r="3.5" fill="url(#at_pearl)" opacity="0.8"/>
        </svg>`,

      mines: `
        <svg viewBox="0 0 320 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="at_mnbg" cx="50%" cy="48%" r="74%">
              <stop offset="0%" stop-color="#17241F"/><stop offset="100%" stop-color="#0D0C0A"/>
            </radialGradient>
          </defs>
          <rect width="320" height="190" fill="url(#at_mnbg)"/>
          <rect x="82" y="20" width="156" height="150" rx="18" fill="#141311" stroke="rgba(243,239,230,0.16)" stroke-width="1.2"/>
          <!-- 4x3 sculpted tile matrix -->
          <rect x="94" y="32" width="30" height="30" rx="7" fill="#0B0A09" stroke="rgba(243,239,230,0.08)"/>
          <rect x="128" y="32" width="30" height="30" rx="7" fill="#0B0A09" stroke="rgba(243,239,230,0.08)"/>
          <rect x="162" y="32" width="30" height="30" rx="7" fill="#23201C" stroke="rgba(243,239,230,0.16)"/>
          <rect x="196" y="32" width="30" height="30" rx="7" fill="#23201C" stroke="rgba(243,239,230,0.16)"/>
          <rect x="94" y="66" width="30" height="30" rx="7" fill="#0B0A09" stroke="rgba(243,239,230,0.08)"/>
          <rect x="128" y="66" width="30" height="30" rx="7" fill="rgba(234,88,51,0.16)" stroke="#EA5833" stroke-width="1.4"/>
          <rect x="162" y="66" width="30" height="30" rx="7" fill="#0B0A09" stroke="rgba(243,239,230,0.08)"/>
          <rect x="196" y="66" width="30" height="30" rx="7" fill="#23201C" stroke="rgba(243,239,230,0.16)"/>
          <rect x="94" y="100" width="30" height="30" rx="7" fill="#23201C" stroke="rgba(243,239,230,0.16)"/>
          <rect x="128" y="100" width="30" height="30" rx="7" fill="#0B0A09" stroke="rgba(243,239,230,0.08)"/>
          <rect x="162" y="100" width="30" height="30" rx="7" fill="rgba(222,162,58,0.16)" stroke="#DEA23A" stroke-width="1.3"/>
          <rect x="196" y="100" width="30" height="30" rx="7" fill="#23201C" stroke="rgba(243,239,230,0.16)"/>
          <!-- Proximity numerals -->
          <g text-anchor="middle" dominant-baseline="central" font-family="IBM Plex Mono, monospace" font-weight="700" font-size="14">
            <text x="109" y="47" fill="#5294D8">1</text>
            <text x="143" y="47" fill="#44A87D">2</text>
            <text x="109" y="81" fill="#5294D8">1</text>
            <text x="177" y="81" fill="#EA5833">3</text>
            <text x="143" y="115" fill="#44A87D">2</text>
          </g>
          <!-- Brass Pennant Flag -->
          <path d="M139 73v16M139 73l12 4.5-12 4.5" stroke="#EA5833" stroke-width="2" fill="#EA5833" fill-opacity="0.35"/>
          <!-- Faceted Prism Mine -->
          <path d="M177 107 184 115 177 123 170 115Z" fill="#DEA23A" stroke="#FFF6DF" stroke-width="1"/>
          <rect x="94" y="138" width="132" height="18" rx="6" fill="#0E0D0B" stroke="rgba(68,168,125,0.28)"/>
          <text x="160" y="150" text-anchor="middle" fill="#44A87D" font-family="IBM Plex Mono, monospace" font-size="8.5" font-weight="700">SAFE FIRST CLICK</text>
        </svg>`,

      cipher: `
        <svg viewBox="0 0 320 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="at_cpbg" cx="50%" cy="46%" r="74%">
              <stop offset="0%" stop-color="#22192A"/><stop offset="100%" stop-color="#0D0C0A"/>
            </radialGradient>
          </defs>
          <rect width="320" height="190" fill="url(#at_cpbg)"/>
          <rect x="68" y="20" width="184" height="150" rx="18" fill="#141311" stroke="rgba(243,239,230,0.16)" stroke-width="1.2"/>
          <!-- Row 1 (Solved Vault Code) -->
          <rect x="82" y="34" width="114" height="32" rx="10" fill="#0B0A09" stroke="rgba(222,162,58,0.45)"/>
          <circle cx="101" cy="50" r="8.5" fill="#EA5833"/><circle cx="127" cy="50" r="8.5" fill="#5294D8"/>
          <circle cx="153" cy="50" r="8.5" fill="#44A87D"/><circle cx="179" cy="50" r="8.5" fill="#DEA23A"/>
          <!-- 4 Gold Exact Pins -->
          <g fill="#DEA23A"><circle cx="216" cy="44" r="3.5"/><circle cx="230" cy="44" r="3.5"/><circle cx="216" cy="56" r="3.5"/><circle cx="230" cy="56" r="3.5"/></g>
          <!-- Row 2 -->
          <rect x="82" y="78" width="114" height="32" rx="10" fill="#1B1917" stroke="rgba(243,239,230,0.08)"/>
          <circle cx="101" cy="94" r="8.5" fill="#EA5833"/><circle cx="127" cy="94" r="8.5" fill="#9B6EE6"/>
          <circle cx="153" cy="94" r="8.5" fill="#44A87D"/><circle cx="179" cy="94" r="8.5" fill="#5294D8"/>
          <circle cx="216" cy="88" r="3.5" fill="#DEA23A"/><circle cx="230" cy="88" r="3.5" fill="#DEA23A"/>
          <circle cx="216" cy="100" r="3.5" fill="#F3EFE6"/><circle cx="230" cy="100" r="3.5" fill="rgba(243,239,230,0.16)"/>
          <!-- Row 3 -->
          <rect x="82" y="122" width="114" height="32" rx="10" fill="#1B1917" stroke="rgba(243,239,230,0.08)"/>
          <circle cx="101" cy="138" r="8.5" fill="#DEA23A"/><circle cx="127" cy="138" r="8.5" fill="#EA5833"/>
          <circle cx="153" cy="138" r="8.5" fill="#9B6EE6"/><circle cx="179" cy="138" r="8.5" fill="#44A87D"/>
          <circle cx="216" cy="132" r="3.5" fill="#F3EFE6"/><circle cx="230" cy="132" r="3.5" fill="#F3EFE6"/>
          <circle cx="216" cy="144" r="3.5" fill="#F3EFE6"/><circle cx="230" cy="144" r="3.5" fill="rgba(243,239,230,0.16)"/>
        </svg>`,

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
          <rect x="64" y="28" width="192" height="134" rx="18" fill="url(#at_c4tray)" stroke="rgba(243,239,230,0.16)" stroke-width="1.2"/>
          <rect x="68" y="32" width="184" height="126" rx="14" stroke="rgba(243,239,230,0.05)" stroke-width="1"/>
          <g fill="#0A0908" stroke="rgba(243,239,230,0.07)">
            <circle cx="96" cy="59" r="12"/><circle cx="138" cy="59" r="12"/><circle cx="180" cy="59" r="12"/><circle cx="222" cy="59" r="12"/>
            <circle cx="96" cy="95" r="12"/><circle cx="138" cy="95" r="12"/><circle cx="180" cy="95" r="12"/><circle cx="222" cy="95" r="12"/>
            <circle cx="96" cy="131" r="12"/><circle cx="138" cy="131" r="12"/><circle cx="180" cy="131" r="12"/><circle cx="222" cy="131" r="12"/>
          </g>
          <circle cx="138" cy="131" r="11.2" fill="url(#at_p2)"/>
          <circle cx="180" cy="131" r="11.2" fill="url(#at_p2)"/>
          <circle cx="180" cy="95" r="11.2" fill="url(#at_p2)"/>
          <circle cx="96" cy="131" r="11.2" fill="url(#at_p1)"/>
          <circle cx="138" cy="95" r="11.2" fill="url(#at_p1)"/>
          <circle cx="180" cy="59" r="11.2" fill="url(#at_p1)"/>
          <circle cx="222" cy="131" r="11.2" fill="url(#at_p1)" opacity="0.88"/>
          <line x1="96" y1="131" x2="180" y2="59" stroke="#F3EFE6" stroke-width="2.4" stroke-linecap="round" opacity="0.82"/>
          <circle cx="96" cy="131" r="3.5" fill="#F3EFE6"/>
          <circle cx="138" cy="95" r="3.5" fill="#F3EFE6"/>
          <circle cx="180" cy="59" r="3.5" fill="#F3EFE6"/>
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
          <rect x="24" y="20" width="272" height="150" rx="16" stroke="rgba(243,239,230,0.1)" stroke-width="1.2"/>
          <line x1="160" y1="24" x2="160" y2="166" stroke="rgba(243,239,230,0.1)" stroke-dasharray="4 6" stroke-width="1.2"/>
          <circle cx="160" cy="95" r="28" stroke="rgba(243,239,230,0.06)" stroke-width="1.2"/>
          <rect x="44" y="45" width="11" height="96" rx="5.5" fill="#EA5833" stroke="rgba(243,239,230,0.42)" stroke-width="1"/>
          <rect x="265" y="72" width="11" height="46" rx="5.5" fill="#5294D8" stroke="rgba(243,239,230,0.42)" stroke-width="1"/>
          <path d="M96 132 Q160 116 222 64" stroke="url(#at_pgtr)" stroke-width="5.5" stroke-linecap="round"/>
          <circle cx="224" cy="62" r="8.5" fill="#F3EFE6" stroke="#EA5833" stroke-width="2"/>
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
          <path d="M62 95 Q110 85 160 95" stroke="#EA5833" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M160 95 Q210 105 258 95" stroke="#5294D8" stroke-width="3.6" stroke-linecap="round"/>
          <circle cx="62" cy="95" r="22" fill="#141311" stroke="rgba(234,88,51,0.45)" stroke-width="1.5"/>
          <path d="M62 69 A26 26 0 1 1 40 109" stroke="#EA5833" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="258" cy="95" r="22" fill="#141311" stroke="rgba(82,148,216,0.45)" stroke-width="1.5"/>
          <path d="M258 69 A26 26 0 1 1 236 109" stroke="#5294D8" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="160" cy="95" r="46" stroke="rgba(222,162,58,0.48)" stroke-width="1.3" stroke-dasharray="5 5"/>
          <circle cx="160" cy="95" r="28" stroke="#44A87D" stroke-width="2.2"/>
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
          <rect x="96" y="45" width="42" height="42" rx="6" fill="rgba(234,88,51,0.2)"/>
          <rect x="138" y="45" width="42" height="42" rx="6" fill="rgba(234,88,51,0.2)"/>
          <rect x="180" y="87" width="42" height="42" rx="6" fill="rgba(82,148,216,0.2)"/>
          <path d="M96 45H180V87H96V45Z M138 45V87" stroke="#EA5833" stroke-width="3" stroke-linecap="round"/>
          <path d="M180 87H222V129H180V87Z" stroke="#5294D8" stroke-width="3" stroke-linecap="round"/>
          <path d="M96 129H138 M138 87V129" stroke="rgba(243,239,230,0.24)" stroke-width="1.8" stroke-dasharray="4 5"/>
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
          <rect x="98" y="32" width="38" height="38" rx="8" fill="#1D1B18" stroke="rgba(243,239,230,0.08)"/>
          <rect x="141" y="32" width="38" height="38" rx="8" fill="#2A241E" stroke="rgba(243,239,230,0.12)"/>
          <rect x="184" y="32" width="38" height="38" rx="8" fill="#0B0A09"/>
          <rect x="98" y="76" width="38" height="38" rx="8" fill="#5294D8" fill-opacity="0.24" stroke="#5294D8" stroke-width="1.2"/>
          <rect x="141" y="76" width="38" height="38" rx="8" fill="#EA5833" stroke="rgba(243,239,230,0.32)" stroke-width="1"/>
          <rect x="184" y="76" width="38" height="38" rx="8" fill="#44A87D" fill-opacity="0.28" stroke="#44A87D" stroke-width="1.2"/>
          <rect x="98" y="120" width="38" height="38" rx="8" fill="#0B0A09"/>
          <rect x="141" y="120" width="38" height="38" rx="8" fill="#2A241E" stroke="rgba(243,239,230,0.12)"/>
          <rect x="184" y="120" width="38" height="38" rx="8" fill="url(#at_goldtile)" stroke="rgba(255,250,235,0.65)" stroke-width="1.2"/>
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
    return covers[gameId] || covers.sudoku;
  }

  const COVER_IDS = new Set(['slice', 'abyss', 'reef', 'sudoku', 'tile2048', 'mines', 'cipher', 'connect4', 'pong', 'tug', 'reversi', 'boxes']);

  function getGameCoverUrl(gameId) {
    return COVER_IDS.has(gameId) ? `assets/covers/${gameId}.webp?v=8` : `assets/covers/slice.webp?v=8`;
  }

  function getBrandLogoSvg() {
    return BRAND_LOGO_SVG;
  }

  global.WhyntArt = {
    UI_ICONS,
    EMBLEMS,
    getUiIcon,
    getEmblemSvg,
    getGameCoverSvg,
    getGameCoverUrl,
    getBrandLogoSvg
  };
})(window);
