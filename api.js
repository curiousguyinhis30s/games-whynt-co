/* =====================================================================
 * WHYNT ATELIER — OPTIONAL CLOUD BACKEND BRIDGE (api.games.whynt.co)
 * Connects seamlessly to the Cloudflare Worker + D1 backend in /backend/
 * once deployed. When WHYNT_API_URL is unset, falls back silently to
 * secure local PBKDF2 storage with zero console errors.
 * ===================================================================== */
(function (global) {
  'use strict';

  // Once you deploy /backend/ via Cloudflare Workers, set your live endpoint here
  // (e.g. 'https://api.games.whynt.co') or via window.WHYNT_API_URL before scripts load.
  const API_BASE = String(global.WHYNT_API_URL || '').replace(/\/$/, '');
  const TOKEN_KEY = 'whynt_auth_jwt_v1';

  function getToken() {
    try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; }
  }
  function setToken(tok) {
    try {
      if (tok) localStorage.setItem(TOKEN_KEY, tok);
      else localStorage.removeItem(TOKEN_KEY);
    } catch (e) {}
  }

  async function req(path, { method = 'GET', body = null, auth = false } = {}) {
    if (!API_BASE) return { offline: true };
    const headers = { 'Content-Type': 'application/json' };
    if (auth) {
      const tok = getToken();
      if (tok) headers.Authorization = `Bearer ${tok}`;
    }
    try {
      const res = await fetch(`${API_BASE}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        credentials: 'omit'
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { ok: false, status: res.status, error: data.error || 'Request failed' };
      return { ok: true, ...data };
    } catch (err) {
      return { offline: true, error: err?.message || 'Network unavailable' };
    }
  }

  const WhyntAPI = {
    isConfigured() { return !!API_BASE; },
    getBaseUrl() { return API_BASE; },
    getToken,
    clearToken() { setToken(''); },

    async register({ username, pin, avatar, photo, favoriteMode }) {
      const res = await req('/api/auth/register', {
        method: 'POST',
        body: { username, pin, avatar, photo, favoriteMode }
      });
      if (res.ok && res.token) setToken(res.token);
      return res;
    },

    async login({ username, pin }) {
      const res = await req('/api/auth/login', {
        method: 'POST',
        body: { username, pin }
      });
      if (res.ok && res.token) setToken(res.token);
      return res;
    },

    async updateProfile({ avatar, photo, favoriteMode }) {
      return req('/api/profile', { method: 'PUT', auth: true, body: { avatar, photo, favoriteMode } });
    },

    async submitScore(payload) {
      return req('/api/scores', { method: 'POST', auth: true, body: payload });
    },

    async fetchLeaderboard() {
      return req('/api/leaderboard');
    },

    async fetchRequests() {
      return req('/api/requests');
    },

    async submitRequest({ author, category, title, details }) {
      return req('/api/requests', { method: 'POST', body: { author, category, title, details } });
    },

    async upvoteRequest(id) {
      return req(`/api/requests/${encodeURIComponent(id)}/upvote`, { method: 'POST' });
    }
  };

  global.WhyntAPI = WhyntAPI;
})(window);
