/* =====================================================================
 * WHYNT GAMES — ZERO-LOGIN WEBRTC P2P MULTI-ROOM ONLINE ENGINE (2P–4P)
 * Supports unlimited simultaneous rooms via custom Room Passcodes / Passwords,
 * optional secret Host Lock PIN, and direct ?room=PASSCODE invite links.
 * ===================================================================== */
(function (global) {
  'use strict';

  const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const PEER_PREFIX = 'whynt-games-v1-';

  const ICE_CONFIG = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun.cloudflare.com:3478' }
    ]
  };

  function generateCode() {
    let out = '';
    for (let i = 0; i < 4; i++) {
      out += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    }
    return out;
  }

  function cleanCode(str) {
    return String(str || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 14);
  }

  function cleanPin(str) {
    return String(str || '').trim().slice(0, 16);
  }

  function cleanPhoto(val) {
    return (typeof val === 'string' && val.startsWith('data:image/') && val.length <= 75000) ? val : null;
  }

  function createOnlineManager(callbacks = {}) {
    let peer = null;
    let role = 'offline'; // 'offline' | 'host' | 'guest'
    let roomCode = '';
    let roomPin = ''; // Optional secret PIN set by host
    let isCustomCode = false;
    let status = 'idle'; // 'idle' | 'connecting' | 'connected' | 'needPin' | 'error'
    let errorMsg = '';
    let localSlot = 0;
    let pingMs = 0;
    let hostConn = null;
    const guestConns = new Map(); // slotIndex -> { conn, player }
    let roomRoster = [];
    let pingTimer = null;
    let hostProfileRef = null;
    let hostReady = true;
    let roomVibe = 'relax'; // 'relax' | 'balanced' | 'pro'

    function notifyState() {
      if (callbacks.onStateChange) {
        callbacks.onStateChange(getInfo());
      }
    }

    function getInfo() {
      return {
        role,
        online: role !== 'offline' && status === 'connected',
        roomCode,
        locked: !!roomPin,
        status,
        errorMsg,
        localSlot,
        pingMs,
        vibe: roomVibe,
        roster: roomRoster.map((p) => ({ ...p })),
        inviteUrl: roomCode ? `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(roomCode)}` : ''
      };
    }

    function ensurePeerLib() {
      if (typeof global.Peer !== 'undefined') return Promise.resolve();
      return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
        script.onload = () => (typeof global.Peer !== 'undefined' ? resolve() : reject(new Error('PeerJS unavailable')));
        script.onerror = () => reject(new Error('Could not load WebRTC networking library'));
        document.head.appendChild(script);
      });
    }

    function rebuildHostRoster(localProfile = hostProfileRef) {
      if (!localProfile) return;
      hostProfileRef = localProfile;
      const slots = global.WhyntStore.PLAYER_SLOTS;
      const list = [{
        slot: 0,
        name: localProfile.name,
        avatar: localProfile.avatar,
        photo: cleanPhoto(localProfile.photo),
        color: slots[0].color,
        mark: slots[0].mark,
        isHost: true,
        ready: hostReady,
        isAi: false
      }];

      const ordered = Array.from(guestConns.entries()).sort((a, b) => a[0] - b[0]);
      ordered.forEach(([slotIdx, entry]) => {
        list.push({
          slot: slotIdx,
          name: entry.player.name,
          avatar: entry.player.avatar,
          photo: cleanPhoto(entry.player.photo),
          color: slots[slotIdx % 4].color,
          mark: slots[slotIdx % 4].mark,
          isHost: false,
          ready: !!entry.player.ready,
          isAi: false
        });
      });

      roomRoster = list;
      broadcast({ t: 'roster', roster: roomRoster, roomCode, vibe: roomVibe, locked: !!roomPin });
      notifyState();
    }

    function findFreeSlot() {
      for (let s = 1; s < 4; s++) {
        if (!guestConns.has(s)) return s;
      }
      return -1;
    }

    function cleanup() {
      if (pingTimer) { clearInterval(pingTimer); pingTimer = null; }
      guestConns.forEach((entry) => { try { entry.conn.close(); } catch (e) {} });
      guestConns.clear();
      if (hostConn) { try { hostConn.close(); } catch (e) {} hostConn = null; }
      if (peer) { try { peer.destroy(); } catch (e) {} peer = null; }
      role = 'offline';
      roomCode = '';
      roomPin = '';
      isCustomCode = false;
      status = 'idle';
      errorMsg = '';
      localSlot = 0;
      pingMs = 0;
      hostReady = true;
      roomRoster = [];
      notifyState();
    }

    async function hostRoom(localProfile, vibe = 'relax', customCodeInput = '', optionalPin = '') {
      const custom = cleanCode(customCodeInput);
      if (customCodeInput && custom.length < 3) {
        status = 'error';
        errorMsg = 'Custom room password must be at least 3 letters/numbers.';
        notifyState();
        return;
      }

      cleanup();
      status = 'connecting';
      role = 'host';
      localSlot = 0;
      roomVibe = vibe || 'relax';
      hostProfileRef = localProfile;
      hostReady = true;
      isCustomCode = custom.length >= 3;
      roomCode = isCustomCode ? custom : generateCode();
      roomPin = cleanPin(optionalPin);
      errorMsg = '';
      notifyState();

      try {
        await ensurePeerLib();
      } catch (err) {
        status = 'error';
        errorMsg = err.message;
        role = 'offline';
        notifyState();
        return;
      }

      const peerId = PEER_PREFIX + roomCode;
      peer = new global.Peer(peerId, { config: ICE_CONFIG });

      peer.on('open', () => {
        status = 'connected';
        if (global.WhyntStore && global.WhyntStore.addRecentRoom) {
          global.WhyntStore.addRecentRoom(roomCode, 'host');
        }
        rebuildHostRoster(localProfile);
        if (callbacks.onToast) callbacks.onToast(`Room ${roomCode} open — share link or password!`);
      });

      peer.on('connection', (conn) => {
        const freeSlot = findFreeSlot();
        if (freeSlot < 0) {
          conn.on('open', () => {
            conn.send({ t: 'full' });
            setTimeout(() => conn.close(), 200);
          });
          return;
        }

        let verified = !roomPin;
        conn.on('data', (msg) => {
          if (!msg || typeof msg !== 'object') return;
          if (msg.t === 'hello') {
            if (roomPin && cleanPin(msg.pin) !== roomPin) {
              conn.send({ t: 'needPin', badPin: !!msg.pin, roomCode });
              return;
            }
            verified = true;
            guestConns.set(freeSlot, {
              conn,
              player: {
                name: String(msg.name || `PLAYER ${freeSlot + 1}`).slice(0, 14).toUpperCase(),
                avatar: msg.avatar || global.WhyntStore.PLAYER_SLOTS[freeSlot].defaultAvatar,
                photo: cleanPhoto(msg.photo),
                ready: false
              }
            });
            conn.send({ t: 'welcome', slot: freeSlot, roomCode, vibe: roomVibe, locked: !!roomPin });
            rebuildHostRoster();
            if (callbacks.onToast) callbacks.onToast(`${guestConns.get(freeSlot).player.name} joined room!`);
          } else if (!verified) {
            return;
          } else if (msg.t === 'ready') {
            const entry = guestConns.get(freeSlot);
            if (entry) {
              entry.player.ready = !!msg.ready;
              rebuildHostRoster();
            }
          } else if (msg.t === 'ping') {
            conn.send({ t: 'pong', ts: msg.ts });
          } else if (callbacks.onMessage) {
            callbacks.onMessage(msg, freeSlot);
          }
        });

        conn.on('close', () => {
          const left = guestConns.get(freeSlot);
          guestConns.delete(freeSlot);
          if (left) {
            rebuildHostRoster();
            if (callbacks.onToast) callbacks.onToast(`${left.player.name} left room.`);
            if (callbacks.onPeerLeft) callbacks.onPeerLeft(freeSlot);
          }
        });

        conn.on('error', () => {
          guestConns.delete(freeSlot);
          rebuildHostRoster();
        });
      });

      peer.on('error', (err) => {
        if (err && err.type === 'unavailable-id') {
          if (!isCustomCode) {
            hostRoom(localProfile, roomVibe, '', roomPin);
            return;
          }
          const taken = roomCode;
          cleanup();
          status = 'error';
          errorMsg = `Room "${taken}" is already active — join it instead or pick another password.`;
          notifyState();
          return;
        }
        status = 'error';
        errorMsg = err?.message || 'Connection error';
        notifyState();
      });
    }

    async function joinRoom(codeInput, localProfile, pinInput = '') {
      const code = cleanCode(codeInput);
      if (code.length < 3) {
        status = 'error';
        errorMsg = 'Enter a room password / code (at least 3 characters).';
        notifyState();
        return;
      }

      cleanup();
      status = 'connecting';
      role = 'guest';
      roomCode = code;
      roomPin = cleanPin(pinInput);
      errorMsg = '';
      notifyState();

      try {
        await ensurePeerLib();
      } catch (err) {
        status = 'error';
        errorMsg = err.message;
        role = 'offline';
        notifyState();
        return;
      }

      peer = new global.Peer(undefined, { config: ICE_CONFIG });

      const timeoutId = setTimeout(() => {
        if (status === 'connecting') {
          status = 'error';
          errorMsg = `Room "${code}" not found or host offline.`;
          notifyState();
        }
      }, 11000);

      peer.on('open', () => {
        hostConn = peer.connect(PEER_PREFIX + code, { reliable: true });

        hostConn.on('open', () => {
          clearTimeout(timeoutId);
          hostConn.send({ t: 'hello', name: localProfile.name, avatar: localProfile.avatar, photo: cleanPhoto(localProfile.photo), pin: roomPin });
          pingTimer = setInterval(() => {
            if (hostConn && hostConn.open && status === 'connected') {
              hostConn.send({ t: 'ping', ts: performance.now() });
            }
          }, 3000);
        });

        hostConn.on('data', (msg) => {
          if (!msg || typeof msg !== 'object') return;
          if (msg.t === 'full') {
            clearTimeout(timeoutId);
            cleanup();
            status = 'error';
            errorMsg = 'Room is full (max 4 players).';
            notifyState();
          } else if (msg.t === 'needPin') {
            clearTimeout(timeoutId);
            status = 'needPin';
            errorMsg = msg.badPin ? 'Incorrect room PIN — try again.' : `Room "${code}" is locked. Enter the PIN to join.`;
            notifyState();
          } else if (msg.t === 'welcome') {
            localSlot = msg.slot;
            if (msg.vibe) roomVibe = msg.vibe;
            status = 'connected';
            errorMsg = '';
            if (global.WhyntStore && global.WhyntStore.addRecentRoom) {
              global.WhyntStore.addRecentRoom(code, 'guest');
            }
            notifyState();
            if (callbacks.onToast) callbacks.onToast(`Connected to room ${code}!`);
          } else if (msg.t === 'roster') {
            roomRoster = msg.roster || [];
            if (msg.vibe) roomVibe = msg.vibe;
            notifyState();
          } else if (msg.t === 'pong') {
            pingMs = Math.max(1, Math.round(performance.now() - msg.ts));
            notifyState();
          } else if (callbacks.onMessage) {
            callbacks.onMessage(msg, 0);
          }
        });

        hostConn.on('close', () => {
          clearTimeout(timeoutId);
          if (callbacks.onToast && status === 'connected') callbacks.onToast('Disconnected from host.');
          const wasConnected = status === 'connected';
          cleanup();
          if (wasConnected && callbacks.onHostDisconnected) callbacks.onHostDisconnected();
        });

        hostConn.on('error', () => {
          clearTimeout(timeoutId);
          status = 'error';
          errorMsg = `Could not reach room "${code}".`;
          notifyState();
        });
      });

      peer.on('error', (err) => {
        clearTimeout(timeoutId);
        status = 'error';
        errorMsg = err?.type === 'peer-unavailable'
          ? `Room "${code}" not found. Check the password or create it.`
          : (err?.message || 'Connection failed.');
        notifyState();
      });
    }

    function submitPin(pinInput, localProfile) {
      if (role !== 'guest' || !hostConn || !hostConn.open) return;
      roomPin = cleanPin(pinInput);
      status = 'connecting';
      errorMsg = '';
      notifyState();
      hostConn.send({ t: 'hello', name: localProfile.name, avatar: localProfile.avatar, photo: cleanPhoto(localProfile.photo), pin: roomPin });
    }

    function setVibe(nextVibe) {
      roomVibe = nextVibe || 'relax';
      if (role === 'host' && status === 'connected') rebuildHostRoster();
      else notifyState();
    }

    function toggleReady() {
      if (role === 'host' && status === 'connected') {
        hostReady = !hostReady;
        rebuildHostRoster();
      } else if (role === 'guest' && status === 'connected') {
        const me = roomRoster.find((p) => p.slot === localSlot);
        sendToHost({ t: 'ready', ready: !(me && me.ready) });
      }
    }

    function broadcast(payload) {
      if (role !== 'host') return;
      guestConns.forEach(({ conn }) => {
        if (conn && conn.open) {
          try { conn.send(payload); } catch (e) {}
        }
      });
    }

    function sendToHost(payload) {
      if (role !== 'guest' || !hostConn || !hostConn.open) return;
      try { hostConn.send(payload); } catch (e) {}
    }

    return {
      hostRoom,
      joinRoom,
      submitPin,
      leaveRoom: cleanup,
      setVibe,
      toggleReady,
      broadcast,
      sendToHost,
      getInfo,
      cleanCode,
      isOnline() { return role !== 'offline' && status === 'connected'; },
      isHost() { return role === 'host' && status === 'connected'; },
      isGuest() { return role === 'guest' && status === 'connected'; },
      getLocalSlot() { return localSlot; }
    };
  }

  global.createWhyntOnline = createOnlineManager;
})(window);
