// Polvareda: salas online entre teléfonos sin servidor propio (PeerJS / WebRTC).
// El que crea la sala hace de centro: recibe el estado de cada jugador y lo reenvía a todos.
// Ofrece la misma forma que usa el juego: join(nombre, {create}) -> sala con presence/peers/onPeers/leave.
(function (G) {
  'use strict';
  const PREFIX = 'polvareda-v1-';
  const opts = Object.assign({ debug: 0 }, G.POLVAREDA_PEER || {});

  function makeRoom(name, create) {
    return new Promise((resolve, reject) => {
      const hostId = PREFIX + name;
      let mine = {}, myId = '', hub = !!create, all = {}, conns = new Map(), toHost = null, closed = false;
      const subs = new Set(), errs = new Set();
      let pend = false;
      const snapshot = () => Object.keys(all).map(id => ({ peer: id, by: null, isMe: id === myId, sameTab: id === myId, kind: 'viewer', guest: false, presence: all[id], updatedAt: Date.now() }));
      let snap = [];
      const notify = () => { if (pend) return; pend = true; setTimeout(() => { pend = false; snap = snapshot(); subs.forEach(f => { try { f({ peers: snap, joined: [], left: [], updated: [] }); } catch (e) { console.error(e); } }); }, 16); };
      const fail = (code, message) => { errs.forEach(f => { try { f({ code, message }); } catch (e) {} }); };
      // el centro reenvía el estado de todos, como mucho 20 veces por segundo
      let bT = 0;
      const broadcast = () => { if (bT) return; bT = setTimeout(() => { bT = 0; const msg = { t: 'all', all }; conns.forEach(c => { if (c.open) c.send(msg); }); }, 50); };

      let fastCb = null;
      const push = (c, m) => { if (c && c.open && !(c.dataChannel && c.dataChannel.bufferedAmount > 3000)) c.send(m); };
      const relay = (m, from) => conns.forEach((c, id) => { if (id !== from) push(c, m); });

      const peer = hub ? new G.Peer(hostId, opts) : new G.Peer(opts);
      const api = {
        name,
        presence: async patch => {
          mine = Object.assign({}, mine); for (const k in patch) { if (patch[k] === null) delete mine[k]; else mine[k] = patch[k]; }
          if (!myId) return;
          all = Object.assign({}, all, { [myId]: Object.freeze(Object.assign({}, mine)) }); notify();
          if (hub) broadcast(); else if (toHost && toHost.open) toHost.send({ t: 'p', pr: mine });
        },
        // Posición en carrera: mensaje pequeño y directo. Si la conexión va atascada se salta y ya irá la siguiente.
        fast: rs => { const m = { t: 's', id: myId, rs }; if (hub) relay(m, null); else push(toHost, m); },
        onFast: f => { fastCb = f; },
        peers: () => snap,
        onPeers: (f, onErr) => { subs.add(f); if (onErr) errs.add(onErr); notify(); return () => { subs.delete(f); if (onErr) errs.delete(onErr); }; },
        emit: async () => {}, on: () => () => {}, connected: () => !closed && (hub || !!(toHost && toHost.open)), onConnection: () => () => {},
        leave: async () => { closed = true; try { peer.destroy(); } catch (e) {} },
      };
      let settled = false;
      const done = ok => { if (settled) return; settled = true; ok ? resolve(api) : null; };
      const timer = setTimeout(() => { if (!settled) { settled = true; try { peer.destroy(); } catch (e) {} reject({ code: 'timeout', message: 'Sin respuesta' }); } }, 15000);

      peer.on('open', id => {
        myId = id;
        all = { [myId]: Object.freeze(Object.assign({}, mine)) };
        if (hub) { clearTimeout(timer); done(true); notify(); return; }
        toHost = peer.connect(hostId, { reliable: false, serialization: 'json' });
        toHost.on('open', () => { clearTimeout(timer); toHost.send({ t: 'p', pr: mine }); done(true); notify(); });
        toHost.on('data', m => { if (m && m.t === 's') { if (fastCb && m.id !== myId) fastCb(m.id, m.rs); return; } if (m && m.t === 'all' && m.all && typeof m.all === 'object') { const o = {}; for (const k in m.all) if (k !== myId) o[k] = Object.freeze(m.all[k]); o[myId] = Object.freeze(Object.assign({}, mine)); all = o; notify(); } });
        toHost.on('close', () => { if (!closed) { closed = true; fail('host_left', 'El anfitrión ha cerrado la sala'); } });
      });
      if (hub) peer.on('connection', c => {
        c.on('open', () => { conns.set(c.peer, c); broadcast(); });
        c.on('data', m => { if (m && m.t === 's') { const s = { t: 's', id: c.peer, rs: m.rs }; relay(s, c.peer); if (fastCb) fastCb(c.peer, m.rs); return; } if (m && m.t === 'p' && m.pr && typeof m.pr === 'object') { all = Object.assign({}, all, { [c.peer]: Object.freeze(m.pr) }); notify(); broadcast(); } });
        const gone = () => { conns.delete(c.peer); const o = Object.assign({}, all); delete o[c.peer]; all = o; notify(); broadcast(); };
        c.on('close', gone); c.on('error', gone);
      });
      peer.on('error', e => {
        const t = e && e.type;
        if (!settled) {
          clearTimeout(timer); settled = true; try { peer.destroy(); } catch (x) {}
          reject({ code: t === 'unavailable-id' ? 'taken' : t === 'peer-unavailable' ? 'not_found' : t || 'error', message: String(e && e.message || e) });
        } else if (t === 'peer-unavailable' && !hub) { closed = true; fail('host_left', 'El anfitrión ha cerrado la sala'); }
        else if (t === 'network' || t === 'server-error' || t === 'socket-error') fail('upstream_error', 'Problema de conexión');
      });
      peer.on('disconnected', () => { if (!closed) try { peer.reconnect(); } catch (e) {} });
    });
  }

  G.NetRoom = { join: (name, o) => makeRoom(name, o && o.create) };
})(window);
