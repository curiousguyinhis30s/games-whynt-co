/* =====================================================================
 * WHYNT GAMES — ZERO-LOGIN WEBRTC P2P ONLINE MULTIPLAYER (2P–4P)
 * 4-Letter Room Codes + Direct ?room=XXXX Invite Links via PeerJS WebRTC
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
    return String(str || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  }

  function createOnlineManager(callbacks = {}) {
    let peer = null;
    let role = 'offline'; // 'offline' | 'host' | 'guest'
    let roomCode = '';
    let status = 'idle'; // 'idle' | 'connecting' | 'connected' | 'error'
    let errorMsg = '';
    let localSlot = 0;
    let pingMs = 0;
    let hostConn = null;
    const guestConns = new Map(); // slotIndex -> { conn, player }
    let roomRoster = []; // [{ slot, name, avatar, color, mark, isHost, ready, isAi:false }]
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
        status,
        errorMsg,
        localSlot,
        pingMs,
        vibe: roomVibe,
        roster: roomRoster.map((p) => ({ ...p })),
        inviteUrl: roomCode ? `${window.location.origin}${window.location.pathname}?room=${roomCode}` : ''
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
          color: slots[slotIdx % 4].color,
          mark: slots[slotIdx % 4].mark,
          isHost: false,
          ready: !!entry.player.ready,
          isAi: false
        });
      });

      roomRoster = list;
      broadcast({ t: 'roster', roster: roomRoster, roomCode, vibe: roomVibe });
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
      status = 'idle';
      errorMsg = '';
      localSlot = 0;
      pingMs = 0;
      hostReady = true;
      roomRoster = [];
      notifyState();
    }

    async function hostRoom(localProfile, vibe = 'relax') {
      cleanup();
      status = 'connecting';
      role = 'host';
      localSlot = 0;
      roomVibe = vibe || 'relax';
      hostProfileRef = localProfile;
      hostReady = true;
      roomCode = generateCode();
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
        rebuildHostRoster(localProfile);
        if (callbacks.onToast) callbacks.onToast(`Room ${roomCode} open — share link!`);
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

        conn.on('data', (msg) => {
          if (!msg || typeof msg !== 'object') return;
          if (msg.t === 'hello') {
            guestConns.set(freeSlot, {
              conn,
              player: {
                name: String(msg.name || `PLAYER ${freeSlot + 1}`).slice(0, 14).toUpperCase(),
                avatar: msg.avatar || global.WhyntStore.PLAYER_SLOTS[freeSlot].defaultAvatar,
                ready: false
              }
            });
            conn.send({ t: 'welcome', slot: freeSlot, roomCode, vibe: roomVibe });
            rebuildHostRoster();
            if (callbacks.onToast) callbacks.onToast(`${guestConns.get(freeSlot).player.name} joined room!`);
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
          rebuildHostRoster();
          if (left && callbacks.onToast) callbacks.onToast(`${left.player.name} left room.`);
          if (callbacks.onPeerLeft) callbacks.onPeerLeft(freeSlot);
        });

        conn.on('error', () => {
          guestConns.delete(freeSlot);
          rebuildHostRoster();
        });
      });

      peer.on('error', (err) => {
        if (err && err.type === 'unavailable-id') {
          // Rare room code collision — retry automatically with fresh code
          hostRoom(localProfile, roomVibe);
          return;
        }
        status = 'error';
        errorMsg = err?.message || 'Connection error';
        notifyState();
      });
    }

    async function joinRoom(codeInput, localProfile) {
      const code = cleanCode(codeInput);
      if (code.length < 4) {
        status = 'error';
        errorMsg = 'Enter a 4-character Room Code.';
        notifyState();
        return;
      }

      cleanup();
      status = 'connecting';
      role = 'guest';
      roomCode = code;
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
          errorMsg = `Room ${code} not found or host offline.`;
          notifyState();
        }
      }, 11000);

      peer.on('open', () => {
        hostConn = peer.connect(PEER_PREFIX + code, { reliable: true });

        hostConn.on('open', () => {
          clearTimeout(timeoutId);
          hostConn.send({ t: 'hello', name: localProfile.name, avatar: localProfile.avatar });
          pingTimer = setInterval(() => {
            if (hostConn && hostConn.open) hostConn.send({ t: 'ping', ts: performance.now() });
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
          } else if (msg.t === 'welcome') {
            localSlot = msg.slot;
            if (msg.vibe) roomVibe = msg.vibe;
            status = 'connected';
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
          if (callbacks.onToast) callbacks.onToast('Disconnected from host.');
          const wasConnected = status === 'connected';
          cleanup();
          if (wasConnected && callbacks.onHostDisconnected) callbacks.onHostDisconnected();
        });

        hostConn.on('error', () => {
          clearTimeout(timeoutId);
          status = 'error';
          errorMsg = `Could not reach room ${code}.`;
          notifyState();
        });
      });

      peer.on('error', (err) => {
        clearTimeout(timeoutId);
        status = 'error';
        errorMsg = err?.type === 'peer-unavailable'
          ? `Room ${code} not found. Check the code.`
          : (err?.message || 'Connection failed.');
        notifyState();
      });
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
      leaveRoom: cleanup,
      setVibe,
      toggleReady,
      broadcast,
      sendToHost,
      getInfo,
      isOnline() { return role !== 'offline' && status === 'connected'; },
      isHost() { return role === 'host' && status === 'connected'; },
      isGuest() { return role === 'guest' && status === 'connected'; },
      getLocalSlot() { return localSlot; }
    };
  }

  global.createWhyntOnline = createOnlineManager;
})(window);
