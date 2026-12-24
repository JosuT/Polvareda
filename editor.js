// Polvareda: creador de circuitos. La primera parte (Maps) no usa la pantalla y se puede probar en Node.
(function (G) {
  'use strict';
  // id: [nombre, grupo, tamaño normal, mínimo, máximo, ancho (x) y fondo (z) respecto al tamaño, colores]
  // El orden de KINDS es parte del formato guardado: los nuevos van siempre al final.
  const K = {
    pine: ['Pino', 'campo', 6, 3, 12, 0.3, 0.3], oak: ['Roble', 'campo', 6, 3, 12, 0.3, 0.3], bush: ['Arbusto', 'campo', 2.4, 1, 6, 0.8, 0.8],
    hay: ['Paca de heno', 'campo', 1.8, 1, 4, 1, 0.84], barn: ['Granero', 'campo', 13, 8, 24, 0.88, 1], mill: ['Molino', 'campo', 14, 8, 24, 0.38, 0.38],
    stand: ['Grada', 'carreras', 16, 10, 26, 1, 0.46], awning: ['Grada con toldo', 'carreras', 14, 10, 26, 1, 0.5], tyres: ['Neumáticos', 'carreras', 6, 1.5, 14, 1, 1.4], ad: ['Valla', 'carreras', 9, 5, 16, 1, 0.25, 3],
    light: ['Torre de luz', 'carreras', 10, 6, 16, 0.1, 0.1], barrel: ['Barril (se mueve)', 'carreras', 1.2, 1.2, 1.2, 1, 1],
    saguaro: ['Cactus', 'desierto', 5, 2, 10, 0.3, 0.3], sandrock: ['Roca', 'desierto', 4, 1.5, 12, 0.9, 0.9], spire: ['Aguja de roca', 'desierto', 12, 6, 24, 0.8, 0.8], acacia: ['Acacia', 'desierto', 7, 4, 13, 0.2, 0.2],
    adobe: ['Casa de adobe', 'desierto', 11, 7, 20, 1, 0.88], tower: ['Depósito alto', 'desierto', 9, 6, 18, 0.36, 0.36], tanker: ['Camión cisterna', 'desierto', 8, 6, 14, 0.25, 1],
    box: ['Contenedor', 'puerto', 12, 6, 14, 1, 0.21, 8], boxes: ['Pila de contenedores', 'puerto', 12, 6, 14, 1, 0.42, 8], tank: ['Depósito redondo', 'puerto', 14, 6, 26, 1, 1], gantry: ['Grúa de carga', 'puerto', 25, 14, 40, 0.34, 1],
    ship: ['Barco de carga', 'puerto', 70, 30, 100, 0.26, 1], tug: ['Remolcador', 'puerto', 9, 6, 18, 0.74, 1], forklift: ['Carretilla', 'puerto', 3.4, 2.5, 6, 0.4, 1], warehouse: ['Nave', 'puerto', 26, 14, 44, 1, 0.73],
  };
  const KINDS = Object.keys(K), THEME_IDS = ['meadow', 'circuit', 'dunes', 'port', 'desert'];
  const THEME_NAMES = { meadow: 'Campo', circuit: 'Carreras', dunes: 'Desierto', port: 'Puerto', desert: 'Cañón' };
  const MAX_DECO = 220, MAX_MAPS = 12;
  const num = (v, a, b, d) => { v = Number(v); return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d; };
  const rid = () => Math.random().toString(36).slice(2, 8);
  const blank = () => ({ id: rid(), name: 'Mi circuito', theme: 'circuit', laps: 3, sea: false, pts: [], mud: [], jumps: [], deco: [] });

  // mapa <-> código de texto (para guardar y compartir)
  const b64 = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64 = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
  const r1 = v => Math.round(v * 10);
  function encode(m) {
    return 'PV1.' + b64(JSON.stringify({ i: m.id, n: m.name, t: THEME_IDS.indexOf(m.theme), l: m.laps, s: m.sea ? 1 : 0, p: m.pts.flatMap(p => [r1(p[0]), r1(p[1])]), m: m.mud.flatMap(q => [r1(q[0]), r1(q[1]), Math.round(q[2])]), j: m.jumps.flatMap(q => [r1(q[0]), r1(q[1])]),
      d: m.deco.flatMap(o => [KINDS.indexOf(o.k), r1(o.x), r1(o.z), Math.round(o.a * 180 / Math.PI), r1(o.s), o.c || 0]) }));
  }
  function decode(code) {
    try {
      const t = String(code).trim().match(/PV1\.([A-Za-z0-9_-]+)/); if (!t || t[1].length > 30000) return null;
      const o = JSON.parse(unb64(t[1])), arr = (v, k, max) => { const out = []; if (Array.isArray(v)) for (let i = 0; i + k <= v.length && out.length < max; i += k) out.push(v.slice(i, i + k)); return out; };
      const c = v => num(v, -9000, 9000, 0) / 10, m = blank();
      m.id = /^[a-z0-9]{1,12}$/.test(o.i) ? o.i : rid(); m.name = String(o.n || 'Circuito').slice(0, 18); m.theme = THEME_IDS[o.t] || 'circuit'; m.laps = Math.round(num(o.l, 1, 9, 3)); m.sea = !!o.s;
      m.pts = arr(o.p, 2, 160).map(q => q.map(c)); m.mud = arr(o.m, 3, 12).map(q => [c(q[0]), c(q[1]), num(q[2], 8, 120, 30)]); m.jumps = arr(o.j, 2, 4).map(q => q.map(c));
      m.deco = arr(o.d, 6, MAX_DECO).filter(q => KINDS[q[0]]).map(q => { const k = KINDS[q[0]]; return { k, x: c(q[1]), z: c(q[2]), a: num(q[3], -720, 720, 0) * Math.PI / 180, s: num(q[4] / 10, K[k][3], K[k][4], K[k][2]), c: Math.round(num(q[5], 0, 7, 0)) }; });
      return m.pts.length >= 6 && lengthOf(m.pts) > 120 && lengthOf(m.pts) < 4000 ? m : null;
    } catch (e) { return null; }
  }
  const lengthOf = p => p.reduce((s, q, i) => s + Math.hypot(q[0] - p[(i + 1) % p.length][0], q[1] - p[(i + 1) % p.length][1]), 0);

  // mapa -> definición de pista que entiende sim.js
  const BOAT = { ship: 1, tug: 1 };
  function toDef(m, S) {
    const def = { id: 'mio-' + m.id, name: m.name, theme: m.theme, w: 13, scale: 1, laps: m.laps, seed: 7, custom: true, clean: true, kerbs: m.theme === 'circuit' || m.theme === 'dunes', autoBridges: true, pts: m.pts, mudAt: m.mud, jumpAt: m.jumps, deco: m.deco, blocks: [], barrels: [] };
    if (m.sea) { const z = seaLine(m); def.water = [[-900, z], [900, z]]; }
    if (S && m.deco.length) { // solo chocan los elementos que pisan la pista o el arcén
      const T = S.buildTrack(Object.assign({}, def, { blocks: [], barrels: [], deco: [] }));
      for (const o of m.deco) {
        if (BOAT[o.k] && m.sea && o.z < seaLine(m)) continue;
        const l = o.s * K[o.k][5], w = o.k === 'box' ? 2.44 : o.k === 'boxes' ? 4.9 : o.k === 'tyres' ? 1.4 : o.s * K[o.k][6], n = S.nearest(T, o.x, o.z, -1);
        if (n.d > T.wall + Math.hypot(l, w) / 2) continue;
        if (o.k === 'barrel') def.barrels.push([o.x, o.z]); else def.blocks.push([o.x, o.z, -o.a, Math.max(0.8, l), Math.max(0.8, w)]);
      }
    }
    return def;
  }
  const seaLine = m => Math.min(...m.pts.map(p => p[1])) - 24;

  // ---- trazado a mano alzada ----
  function resample(p, step) {
    const L = lengthOf(p), n = Math.max(8, Math.round(L / step)), out = []; let i = 0, acc = 0;
    for (let k = 0; k < n; k++) {
      const want = k * L / n;
      for (;;) { const a = p[i % p.length], b = p[(i + 1) % p.length], s = Math.hypot(b[0] - a[0], b[1] - a[1]); if (acc + s >= want || i > p.length * 2) { const t = s ? (want - acc) / s : 0; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); break; } acc += s; i++; }
    }
    return out;
  }
  const smooth = (p, f) => p.map((q, i) => { const a = p[(i - 1 + p.length) % p.length], b = p[(i + 1) % p.length]; return [q[0] + ((a[0] + b[0]) / 2 - q[0]) * f, q[1] + ((a[1] + b[1]) / 2 - q[1]) * f]; });
  // abre las curvas imposibles (radio menor que el que admite la pista)
  function relax(p, minR) {
    for (let it = 0; it < 80; it++) {
      let bad = 0;
      p = p.map((q, i) => {
        const a = p[(i - 1 + p.length) % p.length], b = p[(i + 1) % p.length], A = Math.hypot(q[0] - a[0], q[1] - a[1]), B = Math.hypot(b[0] - q[0], b[1] - q[1]), C = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const area = Math.abs((q[0] - a[0]) * (b[1] - a[1]) - (q[1] - a[1]) * (b[0] - a[0])) / 2, back = A * A + B * B > C * C ? 0 : 1, R = area < 1e-6 ? (back || C > A ? 1e9 : 0) : A * B * C / 4 / area;
        if (R >= minR) return q; bad++; return [q[0] + ((a[0] + b[0]) / 2 - q[0]) * 0.3, q[1] + ((a[1] + b[1]) / 2 - q[1]) * 0.3];
      });
      if (!bad) break;
    }
    return p;
  }
  function fromStroke(stroke, S) {
    let p = resample(stroke, 5); p = smooth(smooth(smooth(p, 0.6), 0.6), 0.6);
    p = relax(resample(p, 20), 13);
    // la salida, en el tramo más recto
    const T = S.buildTrack({ pts: p, w: 13, scale: 1, seed: 1, clean: true, theme: 'circuit', autoBridges: true }), N = T.N, X = T.crossings.flat(); let best = 0, bc = 1e9;
    for (let i = 0; i < N; i += 3) { let c = 0; for (let d = -32; d <= 12; d += 2) c = Math.max(c, Math.abs(T.curv[(i + d + N) % N])); if (X.some(q => { const d = Math.abs(q - i); return Math.min(d, N - d) < 64; })) c += 0.5; /* lejos de los puentes */ if (c < bc - 1e-4) { bc = c; best = i; } }
    const n = Math.max(8, Math.round(N / 20)), out = []; for (let k = 0; k < n; k++) { const i = (best + Math.round(k * N / n)) % N; out.push([T.x[i], T.z[i]]); }
    return out;
  }
  // Avisos sobre el trazado. bad: muestras que se pintan en rojo
  function check(T, m) {
    const N = T.N, bad = new Uint8Array(N), msg = [], mark = (i, w) => { for (let d = -w; d <= w; d++) bad[(i + d + N) % N] = 1; };
    if (N < 250) msg.push('Es muy corto: alárgalo un poco.');
    let tight = false; for (let i = 0; i < N; i++) if (Math.abs(T.curv[i]) > 0.16) { tight = true; mark(i, 3); } if (tight) msg.push('Hay curvas demasiado cerradas.');
    let near = false;
    for (let i = 0; i < N; i += 4) for (let j = i + 50; j < N; j += 4) { if (i + N - j < 50) break; if ((T.x[i] - T.x[j]) ** 2 + (T.z[i] - T.z[j]) ** 2 < 361 && Math.abs(T.y[i] - T.y[j]) < 2.5 && !T.air[i] && !T.air[j] && !(T.crossings || []).some(c => Math.min(Math.abs(c[0] - i) + Math.abs(c[1] - j), Math.abs(c[0] - j) + Math.abs(c[1] - i)) < 50)) { near = true; mark(i, 2); mark(j, 2); } }
    if (near) msg.push('Dos tramos van demasiado juntos.');
    if ((T.badCross || []).length) { msg.push('Hay cruces muy seguidos: no cabe el puente.'); T.badCross.forEach(c => { mark(c[0], 8); mark(c[1], 8); }); }
    let c = 0; for (let d = -16; d <= 4; d++) c = Math.max(c, Math.abs(T.curv[(d + N) % N])); if (c > 0.04) msg.push('La salida está en curva: ponla en una recta.');
    if ((T.crossings || []).flat().some(q => Math.min(q, N - q) < 24)) msg.push('La salida está en un cruce: muévela.');
    for (const [x, z] of m.jumps) {
      const i = S0.nearest(T, x, z, -1).i; let k = 0; for (let d = -34; d <= 24; d++) k = Math.max(k, Math.abs(T.curv[(i + d + N) % N]));
      if (k > 0.035) { msg.push('El salto necesita una recta más larga.'); mark(i, 8); }
      if (Math.min(i, N - i) < 45) { msg.push('El salto está muy cerca de la salida.'); mark(i, 8); }
    }
    for (let i = 0; i < N; i++) if (T.hi[i] - T.lo[i] < 1.5) { msg.push('Un objeto casi tapa la pista.'); mark(i, 6); break; }
    return { bad, msg: [...new Set(msg)] };
  }
  let S0 = G.Sim;

  // ---- decorado automático según la temática ----
  const AUTO = {
    meadow: { road: ['stand', 'hay', 'barn', 'hay', 'mill', 'hay'], wild: ['pine', 'oak', 'pine', 'bush'] },
    circuit: { road: ['stand', 'ad', 'light', 'awning', 'ad', 'tyres', 'stand', 'ad', 'light'], wild: ['oak', 'oak', 'pine', 'bush'] },
    dunes: { road: ['awning', 'spire', 'ad', 'adobe', 'tanker', 'light', 'spire', 'tower'], wild: ['saguaro', 'sandrock', 'acacia', 'sandrock'] },
    port: { road: ['boxes', 'light', 'tank', 'forklift', 'boxes', 'gantry', 'boxes', 'warehouse', 'tank', 'box'], wild: ['boxes', 'box', 'boxes', 'tank'] },
    desert: { road: ['spire', 'adobe', 'sandrock', 'tower'], wild: ['saguaro', 'sandrock', 'saguaro', 'acacia'] },
  };
  const FACE_SIDE = { tanker: 1, ship: 1 }; // estos se ponen de lado a la pista
  function autoDeco(m, S, seed) {
    const T = S.buildTrack(toDef(Object.assign({}, m, { deco: [] }))), r = S.rng(seed || 1), A = AUTO[m.theme], out = [], used = [], sea = m.sea ? seaLine(m) : -1e9;
    const rad = o => Math.hypot(o.s * K[o.k][5], o.k === 'box' || o.k === 'boxes' ? 5 : o.s * K[o.k][6]) / 2;
    const put = (k, x, z, a, s, gap) => { const o = { k, x, z, a, s: s || K[k][2], c: Math.floor(r() * (K[k][7] || 1)) }, q = rad(o); if (S.nearest(T, x, z, -1).d < T.wall + q + gap || (z - q < sea + 2) || used.some(u => Math.hypot(u.x - x, u.z - z) < rad(u) + q + 0.5)) return false; out.push(o); used.push(o); return true; };
    let n = 0;
    for (let i = 6; i < T.N && out.length < 60; i += 13) for (const s of r() < 0.5 ? [1, -1] : [-1, 1]) {
      const k = A.road[n % A.road.length], q = rad({ k, s: K[k][2] }), d = T.wall + q + 1.2, a = Math.atan2(-T.nx[i] * s, -T.nz[i] * s) + (FACE_SIDE[k] ? Math.PI / 2 : 0);
      if (put(k, T.x[i] + T.nx[i] * s * d, T.z[i] + T.nz[i] * s * d, a, 0, 0.6)) { n++; break; }
    }
    const xs = m.pts.map(p => p[0]), zs = m.pts.map(p => p[1]), x0 = Math.min(...xs) - 45, x1 = Math.max(...xs) + 45, z0 = Math.min(...zs) - 45, z1 = Math.max(...zs) + 45;
    for (let t = 0; t < 900 && out.length < 150; t++) { const k = A.wild[t % A.wild.length], v = 0.75 + r() * 0.6; put(k, x0 + r() * (x1 - x0), z0 + r() * (z1 - z0), m.theme === 'port' ? 0 : r() * 6.28, Math.max(K[k][3], Math.min(K[k][4], K[k][2] * v)), 2); }
    if (m.sea) { const cx = (x0 + x1) / 2; out.push({ k: 'ship', x: cx, z: sea - 22, a: Math.PI / 2, s: 70, c: 0 }, { k: 'tug', x: cx - 60, z: sea - 14, a: 0.6, s: 9, c: 0 }); }
    return out;
  }

  G.PolvMaps = { K, KINDS, THEME_IDS, THEME_NAMES, MAX_MAPS, blank, encode, decode, toDef, fromStroke, relax, resample, check, autoDeco, lengthOf, seaLine, setSim: s => { S0 = s; } };
  if (typeof document === 'undefined') return;

  // =================== Pantalla ===================
  // api: { S, THEMES, test(def), save(map), remove(id), exit(), toast(t), sprite(kind, c, top) -> canvas, esc }
  G.PolvEditor = function (api) {
    const S = api.S, $ = id => document.getElementById(id), root = document.createElement('div'); S0 = S; root.id = 'editor'; root.className = 'hidden';
    root.innerHTML = '<canvas id="edC"></canvas><div id="edTop"><button id="edBack">◀ Salir</button><button id="edUndo" aria-label="Deshacer">↶</button><span></span><button id="edTest">▶ Probar</button><button id="edSave">Guardar</button></div><div id="edMsg"></div>'
      + '<div id="edZoom"><button id="edIn" aria-label="Acercar">+</button><button id="edOut" aria-label="Alejar">−</button><button id="edFit" aria-label="Ver todo">⛶</button></div>'
      + '<div id="edPanel"><div id="edTabs">' + [['draw', 'Trazado'], ['zone', 'Tramos'], ['deco', 'Decorado'], ['conf', 'Ajustes']].map(t => '<button data-tab="' + t[0] + '">' + t[1] + '</button>').join('') + '</div><div id="edBody"></div></div>';
    document.body.appendChild(root);
    const cv = $('edC'), g = cv.getContext('2d');
    let m = blank(), T = null, info = { bad: [], msg: [] }, tab = 'draw', tool = 'pen', sel = -1, zsel = null, group = 'carreras', hist = [], view = { x: 0, z: 0, s: 1.3 }, stroke = null, dirty = false, raf = 0, ghost = null, W = 1, H = 1, drawn = false;
    const snap = () => JSON.stringify(m), push = () => { hist.push(snap()); if (hist.length > 60) hist.shift(); dirty = true; };
    const draft = () => { try { localStorage.setItem('polvareda.borrador', m.pts.length ? encode(m) : ''); } catch (e) {} };
    const scr = (x, z) => [(x - view.x) * view.s + W / 2, (z - view.z) * view.s + mapH() / 2], wor = (x, y) => [(x - W / 2) / view.s + view.x, (y - mapH() / 2) / view.s + view.z];
    const wide = () => W > H && H < 620, panelH = () => wide() ? 0 : $('edPanel').offsetHeight, mapH = () => H - panelH();

    function rebuild() {
      T = null; info = { bad: [], msg: [] };
      if (m.pts.length >= 6 && lengthOf(m.pts) > 120) { T = S.buildTrack(toDef(m, S)); info = check(T, m); }
      else info.msg = [m.pts.length ? 'Es muy corto: dibújalo más grande.' : 'Dibuja el circuito con el dedo, de una sola pasada.'];
      $('edMsg').innerHTML = info.msg.slice(0, 2).map(t => '<div' + (m.pts.length ? '' : ' class="ok"') + '>' + t + '</div>').join('') || (T ? '<div class="ok">Vuelta de unos ' + Math.round(T.N / 18) + ' s</div>' : '');
      $('edTest').disabled = $('edSave').disabled = !T; $('edUndo').disabled = !hist.length; draw();
    }
    const change = () => { rebuild(); draft(); };
    const draw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };
    const hex = n => '#' + n.toString(16).padStart(6, '0');
    function path(a, b, lat) { g.beginPath(); for (let i = a; i <= b; i++) { const k = ((i % T.N) + T.N) % T.N, p = scr(T.x[k] + T.nx[k] * (lat || 0), T.z[k] + T.nz[k] * (lat || 0)); i === a ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]); } }
    function runs(f) { const out = []; let a = -1; for (let i = 0; i <= T.N; i++) { const on = i < T.N && f(i); if (on && a < 0) a = i; if (!on && a >= 0) { out.push([a, i]); a = -1; } } return out; }
    function road(a, b) {
      const th = api.THEMES[m.theme], s = view.s, line = (w, c, lat) => { path(a, b, lat); g.lineWidth = w * s; g.strokeStyle = c; g.stroke(); };
      line(23.6, hex(th.wallA)); line(22.6, hex(th.shoulder)); line(13, '#efece2'); line(12.2, hex(th.road));
    }
    function paint() {
      const th = api.THEMES[m.theme], s = view.s; g.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); g.lineJoin = 'round'; g.lineCap = 'butt';
      g.fillStyle = hex(th.ground); g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(0,0,0,.09)'; g.lineWidth = 1; const o = wor(0, 0), e = wor(W, H), st = 25;
      for (let x = Math.ceil(o[0] / st) * st; x < e[0]; x += st) { const p = scr(x, 0)[0]; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, H); g.stroke(); }
      for (let z = Math.ceil(o[1] / st) * st; z < e[1]; z += st) { const p = scr(0, z)[1]; g.beginPath(); g.moveTo(0, p); g.lineTo(W, p); g.stroke(); }
      if (m.sea && m.pts.length) { const y = scr(0, seaLine(m))[1]; g.fillStyle = '#2f8fa8'; g.fillRect(0, 0, W, Math.max(0, y)); g.fillStyle = '#f2b21b'; g.fillRect(0, y - 1, W, 3); }
      if (T) {
        road(0, T.N);
        for (const [a, b] of runs(i => T.mud[i])) { path(a, b); g.lineWidth = 13.5 * s; g.strokeStyle = '#5b3b22'; g.stroke(); }
        if (m.theme === 'circuit' || m.theme === 'dunes') for (const sd of [1, -1]) for (const [a, b] of runs(i => T.kerb[i] === sd)) { path(a, b, sd * 7.2); g.lineWidth = 1.6 * s; g.strokeStyle = '#f4f4f4'; g.stroke(); g.setLineDash([2 * s, 2 * s]); g.strokeStyle = '#d8202a'; g.stroke(); g.setLineDash([]); }
        for (const [a, b] of runs(i => T.over[i])) road(a - 3, b + 3);
        for (const [a, b] of runs(i => T.air[i])) { path(a, b); g.lineWidth = 23.6 * s; g.strokeStyle = hex(th.ground); g.stroke(); g.lineWidth = 13 * s; g.strokeStyle = 'rgba(255,184,0,.35)'; g.stroke(); }
        for (const [x, z] of m.jumps) { const i = S.nearest(T, x, z, -1).i; for (const d of [-20, -16, -12]) { const k = (i + d + T.N) % T.N; chevron(T.x[k], T.z[k], T.tx[k], T.tz[k], '#ffb800', 4); } }
        for (const [a, b] of runs(i => info.bad[i])) { path(a, b); g.lineWidth = 5 * s; g.strokeStyle = 'rgba(255,40,40,.75)'; g.stroke(); }
        // salida y sentido
        g.save(); const p = scr(T.x[0], T.z[0]); g.translate(p[0], p[1]); g.rotate(Math.atan2(T.tz[0], T.tx[0])); const c = 13 / 8 * s;
        for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#111' : '#fff'; g.fillRect((j - 1) * c, (i - 4) * c, c + 0.5, c + 0.5); } g.restore();
        for (let i = 14; i < T.N; i += 60) if (!T.air[i]) chevron(T.x[i], T.z[i], T.tx[i], T.tz[i], 'rgba(255,255,255,.55)', 2.4);
      }
      m.deco.forEach((q, i) => sprite(q, 1, i === sel && tab === 'deco')); if (ghost) sprite(ghost, 0.75, true);
      if (tab === 'zone' && T) for (const z of m.mud.map((q, i) => [q, 'mud', i]).concat(m.jumps.map((q, i) => [q, 'jump', i]))) { const n = S.nearest(T, z[0][0], z[0][1], -1).i, p = scr(T.x[n], T.z[n]), on = zsel && zsel[0] === z[1] && zsel[1] === z[2]; g.beginPath(); g.arc(p[0], p[1], on ? 15 : 12, 0, 7); g.fillStyle = z[1] === 'mud' ? '#8a5a34' : '#ff6a1a'; g.fill(); g.lineWidth = on ? 4 : 2; g.strokeStyle = '#fff'; g.stroke(); }
      if (tab === 'draw' && tool === 'move') m.pts.forEach((q, i) => { const p = scr(q[0], q[1]); g.beginPath(); g.arc(p[0], p[1], i === sel ? 12 : 7, 0, 7); g.fillStyle = i === sel ? '#ff6a1a' : i ? '#fff' : '#ffb800'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#20222d'; g.stroke(); });
      if (stroke) { g.beginPath(); stroke.forEach((q, i) => { const p = scr(q[0], q[1]); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.lineWidth = 13 * s; g.lineCap = 'round'; g.strokeStyle = 'rgba(58,61,69,.8)'; g.stroke(); const a = scr(...stroke[0]); g.beginPath(); g.arc(a[0], a[1], 9, 0, 7); g.fillStyle = '#ffb800'; g.fill(); }
    }
    function chevron(x, z, tx, tz, col, r) { const p = scr(x, z), k = r * view.s; g.save(); g.translate(p[0], p[1]); g.rotate(Math.atan2(tz, tx)); g.beginPath(); g.moveTo(-k * 0.5, -k); g.lineTo(k * 0.5, 0); g.lineTo(-k * 0.5, k); g.lineWidth = Math.max(1.5, k * 0.4); g.strokeStyle = col; g.stroke(); g.restore(); }
    const foot = q => [q.s * K[q.k][5], q.k === 'box' ? 2.44 : q.k === 'boxes' ? 4.9 : q.k === 'tyres' ? 1.4 : q.s * K[q.k][6]];
    function sprite(q, al, on) {
      const p = scr(q.x, q.z), im = api.sprite(q.k, q.c, true), d = q.s * im.span * view.s; g.save(); g.globalAlpha = al; g.translate(p[0], p[1]); g.rotate(-q.a); g.drawImage(im.cv, -d / 2, -d / 2, d, d);
      if (on) { const f = foot(q), a = Math.max(22, f[0] * view.s + 10), b = Math.max(22, f[1] * view.s + 10); g.globalAlpha = 1; g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.strokeRect(-a / 2, -b / 2, a, b); g.setLineDash([6, 5]); g.strokeStyle = '#ff6a1a'; g.strokeRect(-a / 2, -b / 2, a, b); } g.restore();
    }

    // ---- paneles ----
    const btn = (id, t, on, extra) => '<button data-do="' + id + '" class="' + (on ? 'on' : '') + '"' + (extra || '') + '>' + t + '</button>';
    function panel() {
      root.querySelectorAll('#edTabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === tab)); const B = $('edBody'), keep = B.querySelector('.edPal'), left = keep ? keep.scrollLeft : 0; let h = '';
      if (tab === 'draw') {
        h = '<div class="edRow">' + btn('pen', '✏️ Dibujar', tool === 'pen') + btn('move', '✥ Ajustar', tool === 'move') + btn('soft', 'Suavizar') + btn('flip', 'Cambiar sentido') + '</div>';
        if (tool === 'move') h += sel >= 0 && m.pts[sel] ? '<div class="edRow">' + btn('start', '🏁 Salida aquí') + btn('addp', '+ Punto') + btn('delp', 'Borrar punto') + '</div>' : '<p>Toca un punto blanco y arrástralo.</p>'; else h += '<p>' + (m.pts.length ? 'Si dibujas otra vez, sustituye al trazado actual.' : 'Dibuja la vuelta entera. Si cruzas la pista, pongo un puente.') + ' Con dos dedos mueves y amplías el mapa.</p>';
      } else if (tab === 'zone') {
        h = '<div class="edRow">' + btn('mud', '+ Barro', tool === 'mud') + btn('jump', m.theme === 'port' ? '+ Salto de contenedores' : '+ Salto', tool === 'jump') + '</div>';
        if (zsel) h += '<div class="edRow">' + (zsel[0] === 'mud' ? '<label>Largo <input type="range" id="edLen" min="10" max="110" value="' + m.mud[zsel[1]][2] + '"></label>' : '') + btn('delz', '🗑 Borrar') + '</div>';
        else h += '<p>' + (tool === 'mud' || tool === 'jump' ? 'Toca la pista donde lo quieras.' : 'Elige un tramo y toca la pista. Los puentes salen solos donde la pista se cruza.') + '</p>';
      } else if (tab === 'deco') {
        const q = m.deco[sel];
        if (q) h = '<div class="edRow"><b>' + K[q.k][0] + '</b>' + (K[q.k][7] ? btn('col', 'Color') : '') + btn('dup', 'Duplicar') + btn('deld', '🗑 Borrar') + '</div><div class="edRow"><label>Giro <input type="range" id="edRot" min="0" max="360" step="5" value="' + Math.round(((q.a * 180 / Math.PI) % 360 + 360) % 360) + '"></label>' + (K[q.k][3] < K[q.k][4] ? '<label>Tamaño <input type="range" id="edSize" min="' + K[q.k][3] + '" max="' + K[q.k][4] + '" step="0.1" value="' + q.s + '"></label>' : '') + '</div>';
        else h = '<div class="edRow edCats">' + ['carreras', 'puerto', 'desierto', 'campo'].map(c => btn('cat:' + c, c[0].toUpperCase() + c.slice(1), c === group)).join('') + btn('auto', '✨ Decorar solo') + '</div>';
        h += '<div class="edPal">' + KINDS.filter(k => K[k][1] === group).map(k => '<div class="edIt" data-k="' + k + '" role="button" tabindex="0"><span></span>' + K[k][0] + '</div>').join('') + '</div>' + (q ? '' : '<p>Arrastra un elemento hacia arriba y suéltalo en el mapa. ' + m.deco.length + ' de ' + MAX_DECO + '</p>');
      } else {
        h = '<div class="edRow"><label>Nombre <input id="edName" maxlength="18" value="' + api.esc(m.name) + '"></label><label>Vueltas <input type="range" id="edLaps" min="1" max="6" value="' + m.laps + '"> <b id="edLapN">' + m.laps + '</b></label></div>'
          + '<div class="edRow edCats">' + THEME_IDS.map(t => btn('theme:' + t, THEME_NAMES[t], t === m.theme)).join('') + btn('sea', '🌊 Mar al norte', m.sea) + '</div>'
          + '<div class="edRow">' + btn('copy', '📋 Copiar código', false, T ? '' : ' disabled') + btn('paste', 'Pegar código') + btn('new', 'Empezar de cero') + (api.has(m.id) ? btn('del', '🗑 Borrar circuito') : '') + '</div>';
      }
      B.innerHTML = h; const pal = B.querySelector('.edPal'); if (pal) { pal.scrollLeft = left; pal.querySelectorAll('.edIt').forEach(d => { const c = document.createElement('canvas'); c.width = c.height = 112; c.getContext('2d').drawImage(api.sprite(d.dataset.k, 0, false).cv, 0, 0, 112, 112); d.firstChild.appendChild(c); }); }
      size();
    }
    const ACT = {
      pen() { tool = 'pen'; sel = -1; }, move() { tool = 'move'; sel = -1; },
      soft() { if (!m.pts.length) return; push(); m.pts = relax(m.pts.map((q, i, p) => { const a = p[(i - 1 + p.length) % p.length], b = p[(i + 1) % p.length]; return [q[0] + ((a[0] + b[0]) / 2 - q[0]) * 0.35, q[1] + ((a[1] + b[1]) / 2 - q[1]) * 0.35]; }), 11); change(); },
      flip() { if (!m.pts.length) return; push(); m.pts = [m.pts[0], ...m.pts.slice(1).reverse()]; sel = -1; change(); },
      start() { push(); m.pts = m.pts.slice(sel).concat(m.pts.slice(0, sel)); sel = 0; change(); },
      addp() { if (m.pts.length >= 160) return; push(); const a = m.pts[sel], b = m.pts[(sel + 1) % m.pts.length]; m.pts.splice(sel + 1, 0, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); sel++; change(); },
      delp() { if (m.pts.length <= 7) return api.toast('Hacen falta al menos 7 puntos'); push(); m.pts.splice(sel, 1); sel = -1; change(); },
      mud() { tool = tool === 'mud' ? '' : 'mud'; zsel = null; }, jump() { tool = tool === 'jump' ? '' : 'jump'; zsel = null; },
      delz() { push(); (zsel[0] === 'mud' ? m.mud : m.jumps).splice(zsel[1], 1); zsel = null; change(); },
      col() { push(); const q = m.deco[sel]; q.c = (q.c + 1) % K[q.k][7]; change(); }, deld() { push(); m.deco.splice(sel, 1); sel = -1; change(); },
      dup() { if (m.deco.length >= MAX_DECO) return api.toast('Has llegado al máximo de elementos'); push(); const q = Object.assign({}, m.deco[sel]), f = foot(q); q.x += Math.cos(q.a) * (f[0] + 0.6); q.z -= Math.sin(q.a) * (f[0] + 0.6); m.deco.push(q); sel = m.deco.length - 1; change(); },
      auto() { if (!T) return api.toast('Primero dibuja el circuito'); push(); m.deco = autoDeco(m, S, 1 + Math.floor(Math.random() * 1e6)); sel = -1; change(); api.toast('Decorado puesto. Si no te gusta, dale a deshacer ↶'); },
      sea() { push(); m.sea = !m.sea; change(); if (m.sea) fit(); },
      copy() { const c = encode(m); const ok = () => api.toast('Código copiado'); const show = () => ask('Copia este código', c, null); try { navigator.clipboard.writeText(c).then(ok, show); } catch (e) { show(); } },
      paste() { ask('Pega aquí el código', '', t => { const n = decode(t); if (!n) { api.toast('Ese código no es válido'); return false; } push(); if (api.has(n.id)) n.id = rid(); m = n; sel = -1; zsel = null; change(); fit(); panel(); return true; }); },
      new() { push(); m = blank(); sel = -1; zsel = null; tab = 'draw'; tool = 'pen'; view = { x: 0, z: 0, s: Math.min(W, mapH()) / 260 }; change(); },
      del() { ask('¿Borrar «' + m.name + '»?', null, () => { api.remove(m.id); m = blank(); hist = []; draft(); close(); return true; }, 'Borrar'); },
    };
    // cuadro propio: los avisos del navegador no funcionan dentro de Claude
    function ask(title, text, ok, label) {
      const d = document.createElement('div'); d.className = 'modal'; d.style.zIndex = 40; d.innerHTML = '<div class="card" style="max-width:440px"><h2 style="font-size:26px"></h2>' + (text === null ? '' : '<textarea id="edTxt" rows="5"></textarea>') + '<div class="row">' + (ok ? '<button class="pri" data-ok>' + (label || 'Aceptar') + '</button>' : '') + '<button data-no>Cerrar</button></div></div>';
      d.querySelector('h2').textContent = title; const x = d.querySelector('textarea'); if (x) x.value = text; document.body.appendChild(d); if (x) { x.focus(); if (text) x.select(); }
      d.onclick = e => { if (e.target.closest('[data-no]')) d.remove(); else if (e.target.closest('[data-ok]') && ok(x ? x.value : '')) d.remove(); };
    }
    root.addEventListener('click', e => {
      const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; sel = -1; zsel = null; tool = tab === 'draw' ? (m.pts.length ? 'move' : 'pen') : ''; panel(); draw(); return; }
      const b = e.target.closest('[data-do]'); if (!b) return; const [a, v] = b.dataset.do.split(':');
      if (a === 'cat') group = v; else if (a === 'theme') { push(); m.theme = v; if (v === 'port' && !m.sea) m.sea = true; group = { meadow: 'campo', circuit: 'carreras', dunes: 'desierto', desert: 'desierto', port: 'puerto' }[v]; change(); } else ACT[a]();
      if (root.classList.contains('hidden')) return; panel(); draw();
    });
    let slide = null; // deshacer: una sola entrada por cada gesto con un deslizador
    root.addEventListener('input', e => { const t = e.target, q = m.deco[sel]; if (slide !== t) { push(); slide = t; }
      if (t.id === 'edRot') q.a = t.value * Math.PI / 180; else if (t.id === 'edSize') q.s = +t.value; else if (t.id === 'edLen') m.mud[zsel[1]][2] = +t.value; else if (t.id === 'edLaps') { m.laps = +t.value; $('edLapN').textContent = m.laps; } else if (t.id === 'edName') m.name = t.value.trim().slice(0, 18) || 'Mi circuito'; else return;
      if (t.id === 'edRot' || t.id === 'edSize') draw(); else change(); });
    root.addEventListener('change', () => { slide = null; change(); });
    $('edUndo').onclick = () => { if (!hist.length) return; m = JSON.parse(hist.pop()); sel = -1; zsel = null; slide = null; change(); panel(); };
    $('edBack').onclick = () => { if (dirty && T) ask('Hay cambios sin guardar', null, () => { store(); close(); return true; }, 'Guardar y salir'), addLeave(); else close(); };
    function addLeave() { const r = document.querySelector('.modal:last-of-type .row'); if (!r) return; const b = document.createElement('button'); b.textContent = 'Salir sin guardar'; b.onclick = e => { e.stopPropagation(); r.closest('.modal').remove(); close(); }; r.insertBefore(b, r.lastChild); r.lastChild.textContent = 'Seguir'; }
    function store() { const ok = api.save(JSON.parse(snap())); if (ok) dirty = false; return ok; }
    $('edSave').onclick = () => { if (!T) return; if (store()) { api.toast('Guardado en tu lista de circuitos'); panel(); } };
    $('edTest').onclick = () => { if (!T) return; root.classList.add('hidden'); api.test(toDef(m, S)); };
    const zoom = (f, x, y) => { const a = wor(x, y); view.s = Math.max(0.35, Math.min(14, view.s * f)); const b = wor(x, y); view.x += a[0] - b[0]; view.z += a[1] - b[1]; draw(); };
    $('edIn').onclick = () => zoom(1.4, W / 2, mapH() / 2); $('edOut').onclick = () => zoom(1 / 1.4, W / 2, mapH() / 2); $('edFit').onclick = () => fit();
    function fit() { if (!m.pts.length) return; const xs = m.pts.map(p => p[0]), zs = m.pts.map(p => p[1]), a = Math.min(...xs) - 22, b = Math.max(...xs) + 22, c = Math.min(...zs) - (m.sea ? 52 : 22), d = Math.max(...zs) + 22; const top = 50, hh = mapH() - top; view.s = Math.min(W / (b - a), hh / (d - c)); view.x = (a + b) / 2; view.z = (c + d) / 2 - top / 2 / view.s; draw(); }
    function size() { W = root.clientWidth || innerWidth; H = root.clientHeight || innerHeight; if (wide()) W -= $('edPanel').offsetWidth; const d = devicePixelRatio; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); cv.style.width = W + 'px'; cv.style.height = H + 'px'; } draw(); }
    addEventListener('resize', () => { if (!root.classList.contains('hidden')) size(); });

    // ---- gestos en el mapa ----
    const P = new Map(); let act = null;
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    function hitDeco(w) { let b = -1, bd = 1e9; m.deco.forEach((q, i) => { const f = foot(q), c = Math.cos(q.a), s = Math.sin(q.a), dx = w[0] - q.x, dz = w[1] - q.z, u = dx * c - dz * s, v = dx * s + dz * c, pad = 9 / view.s, ex = Math.abs(u) - f[0] / 2, ez = Math.abs(v) - f[1] / 2; if (ex < pad && ez < pad) { const d = Math.max(ex, ez, 0) * 50 + f[0] * f[1] * 0.01 + Math.hypot(dx, dz) * 0.1 - (i === sel ? 5 : 0); if (d < bd) { bd = d; b = i; } } }); return b; }
    cv.addEventListener('pointerdown', e => {
      e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} const p = pos(e); P.set(e.pointerId, p); if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      if (P.size === 2) { if (act && act.undo) { m = JSON.parse(hist.pop()); change(); } stroke = null; const [a, b] = [...P.values()]; act = { t: 'pinch', d: Math.hypot(a[0] - b[0], a[1] - b[1]), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; draw(); return; }
      if (P.size > 2) return; const w = wor(...p);
      if (tab === 'draw' && tool === 'pen') { stroke = [w]; act = { t: 'pen' }; }
      else if (tab === 'draw') { let b = -1, bd = 24; m.pts.forEach((q, i) => { const s = scr(...q), d = Math.hypot(s[0] - p[0], s[1] - p[1]); if (d < bd) { bd = d; b = i; } }); sel = b; act = b >= 0 ? { t: 'pt', off: [m.pts[b][0] - w[0], m.pts[b][1] - w[1]] } : { t: 'pan', p }; panel(); }
      else if (tab === 'zone') { let f = null; if (T) m.mud.map((q, i) => ['mud', i, q]).concat(m.jumps.map((q, i) => ['jump', i, q])).forEach(z => { const n = S.nearest(T, z[2][0], z[2][1], -1).i, s = scr(T.x[n], T.z[n]); if (Math.hypot(s[0] - p[0], s[1] - p[1]) < 24) f = z; }); if (f) { zsel = [f[0], f[1]]; act = { t: 'zone' }; panel(); } else act = { t: 'pan', p, tap: true }; }
      else if (tab === 'deco') { const i = hitDeco(w), ch = i !== sel; sel = i; if (i >= 0) { group = K[m.deco[i].k][1]; act = { t: 'deco', off: [m.deco[i].x - w[0], m.deco[i].z - w[1]] }; } else act = { t: 'pan', p }; if (ch) panel(); }
      else act = { t: 'pan', p };
      draw();
    });
    cv.addEventListener('pointermove', e => {
      if (!P.has(e.pointerId) || !act) return; const p = pos(e), old = P.get(e.pointerId); P.set(e.pointerId, p); const w = wor(...p);
      if (act.t === 'pinch') { if (P.size < 2) return; const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; view.x -= (x - act.x) / view.s; view.z -= (y - act.y) / view.s; zoom(d / Math.max(20, act.d), x, y); act.d = d; act.x = x; act.y = y; return; }
      if (act.t === 'pen') { const l = stroke[stroke.length - 1]; if (Math.hypot(l[0] - w[0], l[1] - w[1]) > 2) { stroke.push(w); draw(); } return; }
      if (act.t === 'pan') { if (act.tap && Math.hypot(p[0] - act.p[0], p[1] - act.p[1]) < 8) return; act.tap = false; view.x -= (p[0] - old[0]) / view.s; view.z -= (p[1] - old[1]) / view.s; draw(); return; }
      if (!act.undo) { if (Math.hypot(p[0] - old[0], p[1] - old[1]) < 0.5) return; push(); act.undo = true; }
      if (act.t === 'pt') { // los puntos vecinos acompañan un poco, para no hacer picos
        const nx = w[0] + act.off[0], nz = w[1] + act.off[1], dx = nx - m.pts[sel][0], dz = nz - m.pts[sel][1], n = m.pts.length; m.pts[sel] = [nx, nz];
        for (const [k, f] of [[1, 0.5], [2, 0.12]]) for (const s of [-k, k]) { const q = m.pts[(sel + s + n) % n]; q[0] += dx * f; q[1] += dz * f; }
        if (!act.r) act.r = requestAnimationFrame(() => { if (act) act.r = 0; rebuild(); }); }
      else if (act.t === 'deco') { m.deco[sel].x = w[0] + act.off[0]; m.deco[sel].z = w[1] + act.off[1]; draw(); }
      else if (act.t === 'zone' && T) { const n = S.nearest(T, w[0], w[1], -1).i, q = (zsel[0] === 'mud' ? m.mud : m.jumps)[zsel[1]]; q[0] = T.x[n]; q[1] = T.z[n]; if (!act.r) act.r = requestAnimationFrame(() => { if (act) act.r = 0; rebuild(); }); }
    });
    const up = e => {
      if (!P.has(e.pointerId)) return; const p = P.get(e.pointerId); P.delete(e.pointerId); const a = act; if (!a) return;
      if (a.t === 'pinch') { if (!P.size) act = null; return; } act = null;
      if (a.t === 'pen') { const s = stroke; stroke = null; if (s && s.length > 8 && lengthOf(s) > 180) { push(); m.pts = fromStroke(s, S); m.mud = []; m.jumps = []; tool = 'move'; sel = -1; change(); panel(); } else { draw(); if (s && s.length > 3) api.toast('Dibújalo más grande'); } return; }
      if (a.t === 'pan' && a.tap && (tool === 'mud' || tool === 'jump') && T) { const w = wor(...p), n = S.nearest(T, w[0], w[1], -1); if (n.d > 16) return api.toast('Toca encima de la pista'); const L = tool === 'mud' ? m.mud : m.jumps; if (L.length >= (tool === 'mud' ? 12 : 4)) return api.toast('No caben más'); push(); L.push(tool === 'mud' ? [T.x[n.i], T.z[n.i], 30] : [T.x[n.i], T.z[n.i]]); zsel = [tool, L.length - 1]; tool = ''; change(); panel(); return; }
      if (a.undo) change();
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12, ...pos(e)); }, { passive: false });
    // arrastrar desde la paleta
    let drag = null; const body = $('edBody');
    const add = (k, w) => { if (m.deco.length >= MAX_DECO) return api.toast('Has llegado al máximo de elementos'); push(); m.deco.push({ k, x: w[0], z: w[1], a: 0, s: K[k][2], c: 0 }); sel = m.deco.length - 1; change(); panel(); };
    body.addEventListener('pointerdown', e => { const it = e.target.closest('.edIt'); if (it) drag = { k: it.dataset.k, id: e.pointerId, x: e.clientX, y: e.clientY, on: false }; });
    addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const r = cv.getBoundingClientRect(), over = wide() ? e.clientX < W : e.clientY < mapH(); if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) drag.on = true; const w = wor(e.clientX - r.left, e.clientY - r.top - (e.pointerType === 'touch' ? 34 : 0)); ghost = drag.on && over ? { k: drag.k, x: w[0], z: w[1], a: 0, s: K[drag.k][2], c: 0 } : null; draw(); });
    addEventListener('pointerup', e => { if (!drag || e.pointerId !== drag.id) return; const d = drag, q = ghost; drag = ghost = null; if (q) add(q.k, [q.x, q.z]); else if (!d.on) add(d.k, [view.x, view.z]); draw(); });
    addEventListener('pointercancel', e => { if (drag && e.pointerId === drag.id) { drag = ghost = null; draw(); } });

    function close() { root.classList.add('hidden'); api.exit(); }
    function show() { root.classList.remove('hidden'); size(); panel(); rebuild(); }
    return {
      open(map) { let d = null; if (!map) try { d = decode(localStorage.getItem('polvareda.borrador') || ''); } catch (e) {} if (d && api.has(d.id)) d = null; m = map ? JSON.parse(JSON.stringify(map)) : d || blank(); hist = []; dirty = !!d; sel = -1; zsel = null; tab = 'draw'; tool = m.pts.length ? 'move' : 'pen'; group = { meadow: 'campo', circuit: 'carreras', dunes: 'desierto', desert: 'desierto', port: 'puerto' }[m.theme]; show(); if (m.pts.length) fit(); else { view = { x: 0, z: 0, s: Math.min(W, mapH()) / 260 }; draw(); } },
      back: show, get map() { return m; },
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
