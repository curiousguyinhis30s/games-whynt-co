/* =====================================================================
 * WHYNT GAMES — BESPOKE GEOMETRIC CRESTS & FLAGSHIP COVER ARTWORKS
 * Zero emojis. Architectural obsidian-glass vector graphics.
 * ===================================================================== */
(function (global) {
  'use strict';

  const EMBLEMS = [
    {
      id: 'bolt',
      label: 'Apex',
      svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M13.6 2.5 4.8 13.5h6.1l-1.5 8 9.8-11.2h-6.1l.5-7.8Z" fill="currentColor"/></svg>'
    },
    {
      id: 'fox',
      label: 'Vulpine',
      svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M4 4.5 9.2 9.4h5.6L20 4.5l-.8 9.8L12 20.5 4.8 14.3 4 4.5Z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M9.2 13.2h1.6M13.2 13.2h1.6M12 16.4l1.3 1.4-1.3 1.2-1.3-1.2 1.3-1.4Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
    },
    {
      id: 'prism',
      label: 'Prism',
      svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2.8 20.4 17.6 12 21.2 3.6 17.6 12 2.8Z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M12 2.8v18.4M3.6 17.6 12 12.6l8.4 5" stroke="currentColor" stroke-width="1.5" opacity=".75"/></svg>'
    },
    {
      id: 'orbit',
      label: 'Orbital',
      svg: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3.4" fill="currentColor"/><ellipse cx="12" cy="12" rx="9.5" ry="4.1" transform="rotate(-28 12 12)" stroke="currentColor" stroke-width="1.8"/><circle cx="18.8" cy="7.8" r="1.8" fill="currentColor"/></svg>'
    },
    {
      id: 'crown',
      label: 'Sovereign',
      svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M3.5 18.2 5.2 7.8l4.5 4.1L12 5.5l2.3 6.4 4.5-4.1 1.7 10.4H3.5Z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>'
    },
    {
      id: 'nova',
      label: 'Nova',
      svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2.2 14.6 9.4 21.8 12l-7.2 2.6L12 21.8l-2.6-7.2L2.2 12l7.2-2.6L12 2.2Z" fill="currentColor"/></svg>'
    },
    {
      id: 'shield',
      label: 'Aegis',
      svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2.6 19.6 5.8v5.9c0 4.6-3.2 8.2-7.6 9.8-4.4-1.6-7.6-5.2-7.6-9.8V5.8L12 2.6Z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M12 6.8v10.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
    },
    {
      id: 'bot',
      label: 'Automaton',
      svg: '<svg viewBox="0 0 24 24" fill="none"><rect x="4.2" y="6.8" width="15.6" height="12.2" rx="3.4" stroke="currentColor" stroke-width="1.9"/><path d="M12 3.2v3.6M8.8 12.6h2.2M13 12.6h2.2M9.2 15.8h5.6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>'
    }
  ];

  const EMBLEM_MAP = {};
  EMBLEMS.forEach((e) => { EMBLEM_MAP[e.id] = e; });

  function getEmblemSvg(id) {
    return (EMBLEM_MAP[id] || EMBLEMS[0]).svg;
  }

  /* =====================================================================
   * 5 FLAGSHIP STUDIO COVER ARTWORKS (Minimal Architectural Luxury)
   * ===================================================================== */
  function getGameCoverSvg(gameId) {
    const covers = {
      connect4: `
        <svg viewBox="0 0 320 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="c4bg" cx="50%" cy="45%" r="72%">
              <stop offset="0%" stop-color="#231712"/><stop offset="100%" stop-color="#0C0E13"/>
            </radialGradient>
            <linearGradient id="c4beam" x1="88" y1="138" x2="214" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#FF5D2E" stop-opacity="0.15"/>
              <stop offset="50%" stop-color="#FFB088"/>
              <stop offset="100%" stop-color="#FF5D2E" stop-opacity="0.15"/>
            </linearGradient>
          </defs>
          <rect width="320" height="190" fill="url(#c4bg)"/>
          <rect x="64" y="28" width="192" height="134" rx="18" fill="#141822" stroke="rgba(255,255,255,0.12)" stroke-width="1.4"/>
          <g fill="#0A0C11" stroke="rgba(255,255,255,0.06)">
            <circle cx="96" cy="58" r="11.5"/><circle cx="138" cy="58" r="11.5"/><circle cx="180" cy="58" r="11.5"/><circle cx="222" cy="58" r="11.5"/>
            <circle cx="96" cy="95" r="11.5"/><circle cx="138" cy="95" r="11.5"/><circle cx="180" cy="95" r="11.5"/><circle cx="222" cy="95" r="11.5"/>
            <circle cx="96" cy="132" r="11.5"/><circle cx="138" cy="132" r="11.5"/><circle cx="180" cy="132" r="11.5"/><circle cx="222" cy="132" r="11.5"/>
          </g>
          <circle cx="138" cy="132" r="11" fill="#60A5FA"/>
          <circle cx="180" cy="132" r="11" fill="#60A5FA"/>
          <circle cx="180" cy="95" r="11" fill="#60A5FA"/>
          <circle cx="96" cy="132" r="11" fill="#FF5D2E"/>
          <circle cx="138" cy="95" r="11" fill="#FF5D2E"/>
          <circle cx="180" cy="58" r="11" fill="#FF5D2E"/>
          <circle cx="222" cy="132" r="11" fill="#FF5D2E" opacity="0.9"/>
          <line x1="92" y1="135" x2="184" y2="54" stroke="url(#c4beam)" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="222" cy="34" r="9.5" fill="#FF5D2E" opacity="0.45" stroke="#FF8A65" stroke-width="1.2"/>
        </svg>`,

      pong: `
        <svg viewBox="0 0 320 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="pgbg" cx="50%" cy="50%" r="72%">
              <stop offset="0%" stop-color="#141B29"/><stop offset="100%" stop-color="#0A0C11"/>
            </radialGradient>
            <linearGradient id="pgtr" x1="88" y1="138" x2="230" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#FF5D2E" stop-opacity="0"/>
              <stop offset="100%" stop-color="#FF5D2E" stop-opacity="0.72"/>
            </linearGradient>
          </defs>
          <rect width="320" height="190" fill="url(#pgbg)"/>
          <line x1="160" y1="24" x2="160" y2="166" stroke="rgba(255,255,255,0.08)" stroke-dasharray="5 6" stroke-width="1.5"/>
          <rect x="44" y="48" width="11" height="92" rx="5.5" fill="#FF5D2E"/>
          <rect x="265" y="72" width="11" height="46" rx="5.5" fill="#60A5FA"/>
          <path d="M96 134 Q162 118 222 66" stroke="url(#pgtr)" stroke-width="7" stroke-linecap="round"/>
          <circle cx="224" cy="64" r="9" fill="#FFF7F2" stroke="#FF5D2E" stroke-width="2.2"/>
          <path d="M160 72 174 86 160 100 146 86Z" fill="#0D1118" stroke="#4ADE80" stroke-width="1.8"/>
        </svg>`,

      tug: `
        <svg viewBox="0 0 320 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="tgbg" cx="50%" cy="50%" r="70%">
              <stop offset="0%" stop-color="#24190E"/><stop offset="100%" stop-color="#0A0C11"/>
            </radialGradient>
          </defs>
          <rect width="320" height="190" fill="url(#tgbg)"/>
          <line x1="62" y1="95" x2="160" y2="95" stroke="#FF5D2E" stroke-width="4" stroke-linecap="round"/>
          <line x1="160" y1="95" x2="258" y2="95" stroke="#60A5FA" stroke-width="4" stroke-linecap="round"/>
          <circle cx="62" cy="95" r="22" fill="rgba(255,93,46,0.12)" stroke="#FF5D2E" stroke-width="1.6"/>
          <circle cx="258" cy="95" r="22" fill="rgba(96,165,250,0.12)" stroke="#60A5FA" stroke-width="1.6"/>
          <circle cx="160" cy="95" r="42" stroke="#FBBF24" stroke-width="1.5" stroke-dasharray="6 6" opacity="0.65"/>
          <circle cx="160" cy="95" r="26" stroke="rgba(251,191,36,0.4)" stroke-width="2"/>
          <circle cx="160" cy="95" r="14" fill="#FBBF24"/>
          <circle cx="156" cy="91" r="4" fill="#FFFBEB"/>
        </svg>`,

      reversi: `
        <svg viewBox="0 0 320 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="rvbg" cx="50%" cy="48%" r="70%">
              <stop offset="0%" stop-color="#11221B"/><stop offset="100%" stop-color="#0A0C11"/>
            </radialGradient>
          </defs>
          <rect width="320" height="190" fill="url(#rvbg)"/>
          <rect x="82" y="25" width="156" height="140" rx="16" fill="#121720" stroke="rgba(255,255,255,0.12)" stroke-width="1.4"/>
          <g stroke="rgba(255,255,255,0.07)" stroke-width="1">
            <line x1="121" y1="25" x2="121" y2="165"/><line x1="160" y1="25" x2="160" y2="165"/><line x1="199" y1="25" x2="199" y2="165"/>
            <line x1="82" y1="60" x2="238" y2="60"/><line x1="82" y1="95" x2="238" y2="95"/><line x1="82" y1="130" x2="238" y2="130"/>
          </g>
          <circle cx="140.5" cy="77.5" r="12" fill="#F5F3EE"/>
          <circle cx="179.5" cy="77.5" r="12" fill="#FF5D2E"/>
          <circle cx="140.5" cy="112.5" r="12" fill="#FF5D2E"/>
          <circle cx="179.5" cy="112.5" r="12" fill="#F5F3EE"/>
          <circle cx="101.5" cy="77.5" r="12" fill="#FF5D2E"/>
          <circle cx="218.5" cy="112.5" r="6" stroke="#4ADE80" stroke-width="1.8" stroke-dasharray="3 3"/>
        </svg>`,

      boxes: `
        <svg viewBox="0 0 320 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="bxbg" cx="50%" cy="48%" r="72%">
              <stop offset="0%" stop-color="#141C2B"/><stop offset="100%" stop-color="#0A0C11"/>
            </radialGradient>
          </defs>
          <rect width="320" height="190" fill="url(#bxbg)"/>
          <rect x="94" y="42" width="44" height="44" rx="6" fill="rgba(255,93,46,0.2)"/>
          <rect x="138" y="42" width="44" height="44" rx="6" fill="rgba(255,93,46,0.2)"/>
          <rect x="182" y="86" width="44" height="44" rx="6" fill="rgba(96,165,250,0.2)"/>
          <path d="M94 42H182V86H94V42Z M138 42V86" stroke="#FF5D2E" stroke-width="3" stroke-linecap="round"/>
          <path d="M182 86H226V130H182V86Z" stroke="#60A5FA" stroke-width="3" stroke-linecap="round"/>
          <path d="M94 130H138 M138 86V130" stroke="rgba(255,255,255,0.22)" stroke-width="2" stroke-dasharray="4 5"/>
          <g fill="#F5F3EE">
            <circle cx="94" cy="42" r="4"/><circle cx="138" cy="42" r="4"/><circle cx="182" cy="42" r="4"/><circle cx="226" cy="42" r="4"/>
            <circle cx="94" cy="86" r="4"/><circle cx="138" cy="86" r="4"/><circle cx="182" cy="86" r="4"/><circle cx="226" cy="86" r="4"/>
            <circle cx="94" cy="130" r="4"/><circle cx="138" cy="130" r="4"/><circle cx="182" cy="130" r="4"/><circle cx="226" cy="130" r="4"/>
          </g>
        </svg>`
    };
    return covers[gameId] || covers.connect4;
  }

  global.WhyntArt = { EMBLEMS, getEmblemSvg, getGameCoverSvg };
})(window);
