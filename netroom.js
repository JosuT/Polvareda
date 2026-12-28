// Polvareda: salas online entre teléfonos sin servidor propio.
// El que crea la sala hace de centro: recibe el estado de cada jugador y lo reenvía a todos.
// Cada invitado llega al centro por uno de estos caminos, en este orden:
//   1. conexión directa entre teléfonos (PeerJS / WebRTC), con un repetidor TURN público si hace falta;
//   2. un puente por web normal (MQTT sobre WebSocket) en servidores públicos, para redes que
//      bloquean lo anterior, como muchas conexiones de datos móviles.
// Ofrece la misma forma que usa el juego: join(nombre, {create}) -> sala con presence/peers/onPeers/leave.
(function (G) {
  'use strict';
  const PREFIX = 'polvareda-v1-';
  const BRIDGES = G.POLVAREDA_BRIDGES || ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt'];
  const BRIDGE_AFTER = 4000, JOIN_MAX = 16000, REJOIN_MAX = 10000, SILENCE = 45000;
  const rid = () => { const a = crypto.getRandomValues(new Uint8Array(10)); return Array.from(a, b => (b % 36).toString(36)).join(''); };

  // ---- Repetidor TURN de Open Relay (metered.ca): clave pública del servicio, contraseña con caducidad
  async function peerOptions() {
    if (G.POLVAREDA_PEER) return Object.assign({ debug: 0 }, G.POLVAREDA_PEER);
    const ice = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
    try {
      const user = String(Math.floor(Date.now() / 1000) + 86400), enc = new TextEncoder();
      const key = await crypto.subtle.importKey('raw', enc.encode('openrelayprojectsecret'), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
      const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(user)));
      const h = 'staticauth.openrelay.metered.ca';
      ice.push({ urls: ['turn:' + h + ':80', 'turn:' + h + ':443?transport=tcp', 'turns:' + h + ':443?transport=tcp'], username: user, credential: btoa(String.fromCharCode.apply(null, mac)) });
    } catch (e) { /* sin repetidor: queda el puente */ }
    return { debug: 0, config: { iceServers: ice } };
  }

  // ---- Cliente MQTT 3.1.1 mínimo (QoS 0) con reconexión
  function bridge(url, topics, onMsg, onUp) {
    const enc = new TextEncoder(), dec = new TextDecoder();
    let ws = null, up = false, dead = false, buf = new Uint8Array(0), rx = 0, pingAt = 0, opened = 0, wait = 1000, retry = 0;
    const str = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
    const pkt = (type, body) => { const L = []; let n = body.length; do { let d = n & 127; n >>= 7; if (n) d |= 128; L.push(d); } while (n); const o = new Uint8Array(1 + L.length + body.length); o[0] = type; o.set(L, 1); o.set(body, 1 + L.length); return o; };
    const raw = p => { if (ws && ws.readyState === 1) try { ws.send(p); } catch (e) {} };
    const drop = () => {
      up = false; if (ws) { const w = ws; ws = null; w.onopen = w.onclose = w.onerror = w.onmessage = null; try { w.close(); } catch (e) {} }
      if (dead) return; clearTimeout(retry); retry = setTimeout(open, wait); wait = Math.min(8000, wait * 2);
    };
    const packet = (type, b) => {
      if (type === 0x20) { if (b[1]) return drop(); raw(pkt(0x82, [0, 1, ...topics.flatMap(t => [...str(t), 0])])); }
      else if (type === 0x90) { if (b[2] === 0x80) return drop(); up = true; wait = 1000; onUp(); }
      else if ((type & 0xf0) === 0x30) { const n = b[0] << 8 | b[1]; let m; try { m = JSON.parse(dec.decode(b.subarray(2 + n + (type & 6 ? 2 : 0)))); } catch (e) { return; } if (m && typeof m === 'object') onMsg(dec.decode(b.subarray(2, 2 + n)), m); }
    };
    function open() {
      if (dead) return; opened = rx = Date.now(); pingAt = 0; buf = new Uint8Array(0);
      try { ws = new WebSocket(url, 'mqtt'); } catch (e) { return drop(); }
      ws.binaryType = 'arraybuffer'; ws.onclose = ws.onerror = drop;
      ws.onopen = () => raw(pkt(0x10, [...str('MQTT'), 4, 2, 0, 30, ...str('pv' + rid() + rid())]));
      ws.onmessage = e => {
        const add = new Uint8Array(e.data), j = new Uint8Array(buf.length + add.length); j.set(buf); j.set(add, buf.length); buf = j; rx = Date.now(); pingAt = 0;
        if (buf.length > 262144) return drop();
        for (;;) {
          let n = 0, i = 1, sh = 0, d = 128;
          while (d & 128) { if (i >= buf.length || i > 4) return; d = buf[i++]; n |= (d & 127) << sh; sh += 7; }
          if (buf.length < i + n) return;
          const type = buf[0], body = buf.subarray(i, i + n); buf = buf.subarray(i + n); packet(type, body); if (!ws) return;
        }
      };
    }
    const ping = () => { raw(new Uint8Array([0xc0, 0])); pingAt = Date.now(); };
    const tick = setInterval(() => {
      const now = Date.now(); if (!ws) return;
      if (!up) { if (now - opened > 8000) drop(); } else if (pingAt) { if (now - pingAt > 5000) drop(); } else if (now - rx > 10000) ping();
    }, 1000);
    // al volver de otra app (por ejemplo, de enviar el código) la conexión puede estar muerta: comprobarlo ya
    const wake = () => { if (document.visibilityState !== 'visible' || dead) return; if (!ws) { clearTimeout(retry); wait = 1000; open(); } else if (up) ping(); };
    document.addEventListener('visibilitychange', wake); G.addEventListener('pageshow', wake);
    open();
    return {
      up: () => up, load: () => ws ? ws.bufferedAmount : 0,
      pub: (topic, m) => { if (!up) return false; raw(pkt(0x30, [...str(topic), ...enc.encode(JSON.stringify(m))])); return true; },
      close: () => { dead = true; clearInterval(tick); clearTimeout(retry); document.removeEventListener('visibilitychange', wake); G.removeEventListener('pageshow', wake); setTimeout(drop, 200); },
    };
  }

  async function makeRoom(name, create) {
    const opts = await peerOptions();
    return new Promise((resolve, reject) => {
      const hub = !!create, hostId = PREFIX + name, myId = hub ? hostId : 'pvg-' + rid() + rid();
      const TH = 'polvareda/v1/' + name + '/h', TC = id => 'polvareda/v1/' + name + '/c/' + id;
      let mine = {}, all = { [myId]: Object.freeze({}) }, closed = false, settled = false, peer = null, bridges = [], toHost = null, fastCb = null;
      const conns = new Map(); // centro: id del invitado -> enlace
      const subs = new Set(), errs = new Set();
      let snap = [], pend = false, bT = 0;
      const snapshot = () => Object.keys(all).map(id => ({ peer: id, by: null, isMe: id === myId, sameTab: id === myId, kind: 'viewer', guest: false, presence: all[id], updatedAt: Date.now() }));
      const notify = () => { if (pend) return; pend = true; setTimeout(() => { pend = false; snap = snapshot(); subs.forEach(f => { try { f({ peers: snap, joined: [], left: [], updated: [] }); } catch (e) { console.error(e); } }); }, 16); };
      const fail = (code, message) => { errs.forEach(f => { try { f({ code, message }); } catch (e) {} }); };
      const setMine = () => { all = Object.assign({}, all, { [myId]: Object.freeze(Object.assign({}, mine)) }); };

      // ---- Enlaces: misma forma para la conexión directa y para el puente
      const direct = c => ({ via: 'directa', c, open: () => c.open, send: m => { if (c.open) c.send(m); }, fast: m => { if (c.open && !(c.dataChannel && c.dataChannel.bufferedAmount > 3000)) c.send(m); }, close: () => { try { c.close(); } catch (e) {} } });
      const bridged = (b, topic) => { const last = {}; return { via: 'puente', b, seen: Date.now(), open: () => b.up(), send: m => b.pub(topic, m),
        // por el puente bastan 15 posiciones por segundo de cada coche
        fast: m => { const n = performance.now(); if (n - (last[m.id] || 0) < 58 || b.load() > 3000) return; last[m.id] = n; b.pub(topic, m); }, close: () => {} }; };

      const stop = () => { closed = true; clearInterval(beat); clearTimeout(giveUp); if (peer) try { peer.destroy(); } catch (e) {} bridges.forEach(b => b.close()); };
      const ok = () => { if (settled) return; settled = true; resolve(api); notify(); };
      const no = code => { if (settled) return; settled = true; stop(); reject({ code, message: code }); };

      // ---- Centro
      // el centro reenvía el estado de todos, como mucho 20 veces por segundo
      const broadcast = () => { if (bT || !hub) return; bT = setTimeout(() => { bT = 0; const m = { t: 'all', all }; conns.forEach(l => l.send(m)); }, 50); };
      const relay = (m, from) => conns.forEach((l, id) => { if (id !== from) l.fast(m); });
      const drop = (id, l) => { if (l && conns.get(id) !== l) return; conns.delete(id); const o = Object.assign({}, all); delete o[id]; all = o; notify(); broadcast(); };
      const attach = (id, l) => { const old = conns.get(id); conns.set(id, l); if (old) old.close(); broadcast(); };
      const fromGuest = (id, m) => {
        if (m.t === 's') { const s = { t: 's', id, rs: m.rs }; relay(s, id); if (fastCb) fastCb(id, m.rs); }
        else if (m.t === 'p' && m.pr && typeof m.pr === 'object') { all = Object.assign({}, all, { [id]: Object.freeze(m.pr) }); notify(); broadcast(); }
        else if (m.t === 'c') { const l = conns.get(id); if (l) l.send({ t: 'c', a: m.a, b: Date.now() }); }
        else if (m.t === 'bye') drop(id);
      };

      // ---- Invitado
      // Reloj común: se pregunta la hora al centro y vale la respuesta que menos ha tardado
      const clk = [];
      const askTime = () => { if (toHost) toHost.send({ t: 'c', a: Date.now() }); };
      const clockOff = () => clk.length ? clk.reduce((a, b) => b.rtt < a.rtt ? b : a).off : 0;
      const fromHost = (l, m) => {
        if (l !== toHost) return; l.seen = Date.now();
        if (m.t === 's') { if (fastCb && m.id !== myId) fastCb(m.id, m.rs); }
        else if (m.t === 'all' && m.all && typeof m.all === 'object') { const o = {}; for (const k in m.all) if (k !== myId) o[k] = Object.freeze(m.all[k]); o[myId] = Object.freeze(Object.assign({}, mine)); all = o; notify(); }
        else if (m.t === 'c' && Number.isFinite(m.a) && Number.isFinite(m.b)) { const now = Date.now(), rtt = now - m.a; if (rtt >= 0 && rtt < 5000) { clk.push({ rtt, off: m.b + rtt / 2 - now }); if (clk.length > 20) clk.shift(); } }
        else if (m.t === 'bye') hostLeft();
      };
      const hostLeft = () => { if (closed) return; if (!settled) return no('not_found'); stop(); fail('host_left', 'El anfitrión ha cerrado la sala'); };
      const link = l => { toHost = l; clearTimeout(giveUp); api.via = l.via; l.send({ t: 'p', pr: mine }); ok(); notify(); clk.length = 0; for (let i = 0; i < 8; i++) setTimeout(askTime, 100 + i * 250); };
      let giveUp = 0, noPeer = false, server = false, asking = 0;
      const openBridges = () => { if (!bridges.length && !closed) bridges = BRIDGES.map(u => { const b = bridge(u, [hub ? TH : TC(myId)], (tp, m) => onBridge(b, m), () => { if (hub) hubUp(); else { server = true; if (asking) ask(); } }); return b; }); };
      const ask = () => { asking = asking || 1; bridges.forEach(b => b.pub(TH, { t: 'hi', id: myId })); };
      const closeBridges = keep => { bridges.forEach(b => { if (b !== keep) b.close(); }); bridges = keep ? [keep] : []; };
      // la conexión directa se ha caído a mitad: seguir por el puente
      const lost = l => { if (closed || l !== toHost) return; toHost = null; openBridges(); ask(); giveUp = setTimeout(hostLeft, REJOIN_MAX); };

      function onBridge(b, m) {
        if (closed) return;
        if (hub) {
          const id = m.id; if (typeof id !== 'string' || !/^pvg-[a-z0-9]{10,30}$/.test(id)) return;
          if (m.t === 'hi') { b.pub(TC(id), { t: 'ok' }); return; }
          let l = conns.get(id);
          if (m.t === 'p' && (!l || l.b !== b)) { if (!l && conns.size > 11) return; l = bridged(b, TC(id)); attach(id, l); }
          if (!l || l.b !== b) return;
          l.seen = Date.now(); fromGuest(id, m);
        } else if (m.t === 'ok') {
          if (toHost) return; asking = 0; closeBridges(b);
          if (peer) { const p = peer; peer = null; try { p.destroy(); } catch (e) {} }
          const l = bridged(b, TH), add = f => m2 => f(Object.assign({ id: myId }, m2)); l.send = add(l.send); l.fast = add(l.fast); link(l);
        } else if (toHost && toHost.b === b) fromHost(toHost, m);
      }

      // ---- Conexión directa
      let hubT = 0;
      const hubUp = () => { if (settled) return; if (peer && peer.open) ok(); else if (!hubT) hubT = setTimeout(ok, 5000); }; // sin PeerJS, la sala funciona solo por el puente
      const call = () => {
        const p = peer; if (!p || closed || toHost || p.disconnected || p.destroyed) return;
        const c = p.connect(hostId, { reliable: false, serialization: 'json' }); if (!c) return; const l = direct(c);
        c.on('open', () => { if (closed || toHost) { l.close(); return; } asking = 0; closeBridges(null); link(l); });
        c.on('data', m => { if (m && typeof m === 'object') fromHost(l, m); });
        c.on('close', () => lost(l)); c.on('error', () => { if (toHost === l) lost(l); });
      };
      const startPeer = () => {
        if (!G.Peer) return; let p; try { p = peer = new G.Peer(myId, opts); } catch (e) { return; }
        p.on('open', () => { if (p !== peer) return; server = true; if (hub) { ok(); notify(); } else if (!toHost) call(); });
        if (hub) p.on('connection', c => {
          const l = direct(c);
          c.on('open', () => attach(c.peer, l));
          c.on('data', m => { if (m && typeof m === 'object') fromGuest(c.peer, m); });
          c.on('close', () => drop(c.peer, l)); c.on('error', () => drop(c.peer, l));
        });
        p.on('error', e => {
          if (p !== peer) return; const t = e && e.type;
          if (t === 'unavailable-id' && hub && !settled) no('taken');
          else if (t === 'peer-unavailable' && !hub) { if (!noPeer) { noPeer = true; if (!settled) { clearTimeout(giveUp); giveUp = setTimeout(() => no('not_found'), 6000); } } if (!toHost) { ask(); setTimeout(call, 1000); } }
        });
      };
      // cada poco: rehacer lo que se haya caído y dar señales de vida por el puente
      let n = 0;
      const beat = setInterval(() => {
        const now = Date.now(); n++;
        if (asking && !toHost) ask();
        if (!hub) askTime();
        if (n % 3) return;
        if (peer && !closed && (hub || !toHost)) { if (peer.destroyed) startPeer(); else if (peer.disconnected) try { peer.reconnect(); } catch (e) {} }
        if (hub) conns.forEach((l, id) => { if (l.b) { if (now - l.seen > SILENCE) drop(id, l); else l.send({ t: 'k' }); } });
        else if (toHost && toHost.b) { toHost.send({ t: 'p', pr: mine }); if (now - toHost.seen > SILENCE) hostLeft(); }
      }, 1000);

      const api = {
        name, via: hub ? 'centro' : '',
        presence: async patch => {
          mine = Object.assign({}, mine); for (const k in patch) { if (patch[k] === null) delete mine[k]; else mine[k] = patch[k]; }
          setMine(); notify();
          if (hub) broadcast(); else if (toHost) toHost.send({ t: 'p', pr: mine });
        },
        // Posición en carrera: mensaje pequeño y directo. Si la conexión va atascada se salta y ya irá la siguiente.
        fast: rs => { const m = { t: 's', id: myId, rs }; if (hub) relay(m, null); else if (toHost) toHost.fast(m); },
        // Hora del centro en milisegundos: la misma en todos los teléfonos de la sala
        now: () => Date.now() + (hub ? 0 : clockOff()), synced: () => hub || clk.length > 2,
        onFast: f => { fastCb = f; },
        peers: () => snap,
        onPeers: (f, onErr) => { subs.add(f); if (onErr) errs.add(onErr); notify(); return () => { subs.delete(f); if (onErr) errs.delete(onErr); }; },
        emit: async () => {}, on: () => () => {}, connected: () => !closed && (hub || !!(toHost && toHost.open())), onConnection: () => () => {},
        leave: async () => {
          if (closed) return;
          if (hub) conns.forEach(l => l.send({ t: 'bye' })); else if (toHost) toHost.send({ t: 'bye' });
          closed = true; await new Promise(r => setTimeout(r, 150)); stop();
        },
      };

      startPeer(); openBridges();
      if (hub) giveUp = setTimeout(() => { if (!settled) no('offline'); }, 12000);
      else { setTimeout(() => { if (!toHost && !closed) ask(); }, BRIDGE_AFTER); giveUp = setTimeout(() => no(noPeer ? 'not_found' : server ? 'blocked' : 'offline'), JOIN_MAX); }
    });
  }

  G.NetRoom = { join: (name, o) => makeRoom(name, o && o.create) };
})(window);
