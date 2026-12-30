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
    cone: ['Cono (se mueve)', 'carreras', 0.9, 0.9, 0.9, 1, 1],
    palm: ['Palmera', 'desierto', 9, 4, 16, 0.1, 0.1], grove: ['Grupo de palmeras', 'desierto', 11, 6, 18, 0.6, 0.6], pyramid: ['Pirámide', 'desierto', 26, 8, 60, 1, 1], sphinx: ['Esfinge', 'desierto', 22, 10, 40, 0.42, 1], oasis: ['Oasis', 'desierto', 28, 12, 60, 0.98, 0.84],
    house: ['Casa del desierto', 'desierto', 11, 7, 20, 1, 0.66], tent: ['Jaima', 'desierto', 9, 5, 16, 0.95, 0.95], camel: ['Camello', 'desierto', 4, 2.5, 7, 0.36, 1], obelisk: ['Obelisco', 'desierto', 12, 6, 24, 0.27, 0.27], ruins: ['Ruinas', 'desierto', 13, 8, 24, 1, 0.5],
    well: ['Pozo', 'desierto', 4, 3, 7, 1, 0.9], pots: ['Vasijas', 'desierto', 2.6, 1.6, 5, 1, 0.6], dune: ['Duna', 'desierto', 22, 10, 50, 1, 0.45], sand: ['Arena en la pista', 'desierto', 14, 5, 40, 1, 0.64],
  };
  const KINDS = Object.keys(K), THEME_IDS = ['meadow', 'circuit', 'dunes', 'port', 'desert'];
  const THEME_NAMES = { meadow: 'Campo', circuit: 'Carreras', dunes: 'Desierto', port: 'Puerto', desert: 'Cañón' };
  const MAX_DECO = 220, MAX_MAPS = 12;
  const num = (v, a, b, d) => { v = Number(v); return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d; };
  const rid = () => Math.random().toString(36).slice(2, 8);
  const blank = () => ({ id: rid(), name: 'Mi circuito', theme: 'circuit', laps: 3, sea: false, pts: [], pieces: null, org: [0, 0, 0], st: 0, cl: null, mud: [], jumps: [], br: [], deco: [] });

  // mapa <-> código de texto (para guardar y compartir)
  const b64 = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64 = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
  const r1 = v => Math.round(v * 10);
  function encode(m) {
    return 'PV1.' + b64(JSON.stringify({ i: m.id, n: m.name, t: THEME_IDS.indexOf(m.theme), l: m.laps, s: m.sea ? 1 : 0, p: m.pieces ? [] : m.pts.flatMap(p => [r1(p[0]), r1(p[1])]), ...(!m.pieces && m.pts.some(p => p[2]) ? { k: m.pts.flatMap((p, i) => p[2] === 1 ? [i] : []), r: m.pts.flatMap((p, i) => p[2] > 1 ? [i, r1(p[2])] : []) } : {}), ...(m.s0 && !m.pieces ? { a: m.s0.map(r1) } : {}), ...(m.br && m.br.length ? { b: m.br.flatMap(q => [r1(q[0]), r1(q[1]), Math.round(q[2] * 100)]) } : {}), ...(m.pieces ? { q: m.pieces.flatMap(q => ['RAC'.indexOf(q.t), r1(q.t === 'R' ? q.l : q.a), r1(q.r || 0), q.s || 1]), o: [r1(m.org[0]), r1(m.org[1]), Math.round(m.org[2] * 1000)], st: m.st, c: m.cl, f: m.open ? 1 : 0 } : {}), m: m.mud.flatMap(q => [r1(q[0]), r1(q[1]), Math.round(q[2])]), j: m.jumps.flatMap(q => [r1(q[0]), r1(q[1])]),
      d: m.deco.flatMap(o => [KINDS.indexOf(o.k), r1(o.x), r1(o.z), Math.round(o.a * 180 / Math.PI), r1(o.s), o.c || 0]) }));
  }
  // draft: admite trazados aún sin cerrar (borradores)
  function decode(code, draft) {
    try {
      const t = String(code).trim().match(/PV1\.([A-Za-z0-9_-]+)/); if (!t || t[1].length > 30000) return null;
      const o = JSON.parse(unb64(t[1])), arr = (v, k, max) => { const out = []; if (Array.isArray(v)) for (let i = 0; i + k <= v.length && out.length < max; i += k) out.push(v.slice(i, i + k)); return out; };
      const c = v => num(v, -9000, 9000, 0) / 10, m = blank();
      m.id = /^[a-z0-9]{1,12}$/.test(o.i) ? o.i : rid(); m.name = String(o.n || 'Circuito').slice(0, 18); m.theme = THEME_IDS[o.t] || 'circuit'; m.laps = Math.round(num(o.l, 1, 9, 3)); m.sea = !!o.s;
      m.pts = arr(o.p, 2, 160).map(q => q.map(c)); if (Array.isArray(o.k)) for (const i of o.k.slice(0, 160)) if (m.pts[i]) m.pts[i][2] = 1; for (const [i, r] of arr(o.r, 2, 160)) if (m.pts[i]) m.pts[i][2] = num(r / 10, RAD[0], RAD[1], 25); if (Array.isArray(o.a)) m.s0 = [c(o.a[0]), c(o.a[1])]; m.br = arr(o.b, 3, 12).map(q => [c(q[0]), c(q[1]), num(q[2], -700, 700, 0) / 100]); m.mud = arr(o.m, 3, 12).map(q => [c(q[0]), c(q[1]), num(q[2], 8, 120, 30)]); m.jumps = arr(o.j, 2, 4).map(q => q.map(c));
      m.deco = arr(o.d, 6, MAX_DECO).filter(q => KINDS[q[0]]).map(q => { const k = KINDS[q[0]]; return { k, x: c(q[1]), z: c(q[2]), a: num(q[3], -720, 720, 0) * Math.PI / 180, s: num(q[4] / 10, K[k][3], K[k][4], K[k][2]), c: Math.round(num(q[5], 0, 7, 0)) }; });
      if (Array.isArray(o.q) && o.q.length) {
        m.pieces = arr(o.q, 4, 80).map(q => { const t = 'RAC'[q[0]] || 'R', s = q[3] < 0 ? -1 : 1; return t === 'R' ? { t, l: lim(t, 'l', q[1] / 10) } : t === 'A' ? { t, a: lim(t, 'a', q[1] / 10), s } : { t, a: lim(t, 'a', q[1] / 10), r: lim(t, 'r', q[2] / 10), s }; });
        const g = Array.isArray(o.o) ? o.o : []; m.org = [c(g[0]), c(g[1]), num(g[2], -7000, 7000, 0) / 1000]; m.st = Math.round(num(o.st, 0, 80, 0));
        m.cl = Array.isArray(o.c) && (o.c[0] === 'H' || WORDS.includes(o.c[0])) ? [o.c[0], num(o.c[1], 1, 60, 14), o.c[2] ? 1 : 0] : null; m.open = o.f === 1 || (!!draft && o.f === undefined); if (!m.pieces.length || !solve(m, S0, true)) return null; if (draft && !m.pts.length) return m;
      }
      return m.pts.length >= (m.pts.every(p => p[2]) ? 4 : 6) && lengthOf(m.pts) > 120 && lengthOf(m.pts) < 4000 ? m : null;
    } catch (e) { return null; }
  }
  const lengthOf = p => p.reduce((s, q, i) => s + Math.hypot(q[0] - p[(i + 1) % p.length][0], q[1] - p[(i + 1) % p.length][1]), 0);

  // Un punto es [x, z, tipo]. Tipo 0: libre, la pista pasa por él haciendo una curva suave. Tipo 1: ángulo, con los bordes en pico.
  // Desde 2: esquina redondeada, y el número es el radio. En ángulos y esquinas la pista llega recta, gira con un arco y sale recta.
  const RAD = [11, 120];
  // giro en un punto: grados, lado y distancia que necesita antes y después (need)
  function rawTurn(P, i) {
    const n = P.length, a = P[(i - 1 + n) % n], b = P[i], c = P[(i + 1) % n], A = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6, B = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1e-6, u = [(b[0] - a[0]) / A, (b[1] - a[1]) / A], v = [(c[0] - b[0]) / B, (c[1] - b[1]) / B];
    const cr = u[0] * v[1] - u[1] * v[0], t = Math.atan2(Math.abs(cr), u[0] * v[0] + u[1] * v[1]), deg = t * 180 / Math.PI; return { u, v, t, A, B, deg, s: cr < 0 ? -1 : 1, on: !!b[2] && deg > 5 && deg < 152, need: (b[2] > 1 ? b[2] : CORNER) * Math.tan(Math.min(t, 2.65) / 2) };
  }
  // lo mismo con el sitio que hay hasta los puntos vecinos; entre dos esquinas se reparte según lo que necesita cada una
  function turnAt(P, i) {
    const n = P.length, k = rawTurn(P, i), room = (j, d) => { const q = P[j]; if (!q[2]) return d - 2; const o = rawTurn(P, j), w = o.on ? o.need : 0; return k.need + w > d ? d * k.need / (k.need + w) : d - w; };
    k.roomA = room((i - 1 + n) % n, k.A); k.roomB = room((i + 1) % n, k.B); return k;
  }
  // s0: sitio de la salida. open: trazado sin cerrar (solo la línea)
  function sharpPath(P, s0, open) {
    const n = P.length, out = [], corners = [], K = P.map((p, i) => { const k = p[2] && !(open && (!i || i === n - 1)) ? turnAt(P, i) : null; return k && k.on ? k : null; });
    const TT = K.map(k => k ? Math.min(k.need, Math.max(1, Math.min(k.roomA, k.roomB))) : 0);
    const ends = K.map((k, i) => { if (!k) return null; const t = TT[i], r = t / Math.tan(k.t / 2), b = P[i], at = (d, w) => [b[0] + w[0] * d, b[1] + w[1] * d], e = (j, d, q) => t + Math.max(0, Math.min(5, K[j] ? (d - t - TT[j]) / 2 : q - t)); return { r, t, in: at(-e((i - 1 + n) % n, k.A, k.roomA), k.u), a: at(-t, k.u), b: at(t, k.v), out: at(e((i + 1) % n, k.B, k.roomB), k.v) }; });
    const arcs = (i, half) => { // el arco entre los dos puntos de tangencia; half: 0 entero, 1 desde el vértice, 2 hasta el vértice
      const k = K[i], e = ends[i], o = [e.a[0], e.a[1], Math.atan2(k.u[1], k.u[0])]; if (!half && P[i][2] === 1) { const m = arc(o, k.t / 2, e.r, k.s); corners.push([m[0], m[1], k.deg, k.s, e.r]); }
      const q = Math.max(4, Math.ceil(e.r * k.t)); for (let j = half === 1 ? q >> 1 : 0; j <= (half === 2 ? q >> 1 : q); j++) out.push(arc(o, k.t * j / q, e.r, k.s).slice(0, 2)); };
    const tan = i => { const a = P[open && !i ? 0 : (i - 1 + n) % n], c = P[open && i === n - 1 ? i : (i + 1) % n], w = a === P[i] || c === P[i] ? 2 : 1; if (w > 1) return [c[0] - a[0], c[1] - a[1]]; return [(c[0] - a[0]) / 2, (c[1] - a[1]) / 2]; };
    if (K[0]) arcs(0, 1);
    if (K[0] && P[0][2] === 1) { const k = K[0], e = ends[0], m = arc([e.a[0], e.a[1], Math.atan2(k.u[1], k.u[0])], k.t / 2, e.r, k.s); corners.push([m[0], m[1], k.deg, k.s, e.r]); }
    for (let i = 0; i < (open ? n - 1 : n); i++) {
      const j = (i + 1) % n, p = K[i] ? ends[i].out : P[i], q = K[j] ? ends[j].in : P[j], d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const m0 = K[i] ? K[i].v.map(w => w * d) : tan(i), m1 = K[j] ? K[j].u.map(w => w * d) : tan(j), N = Math.max(2, Math.ceil(d));
      for (let k = 0; k <= N; k++) { const t = k / N, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(c => (2 * t3 - 3 * t2 + 1) * p[c] + (t3 - 2 * t2 + t) * m0[c] + (3 * t2 - 2 * t3) * q[c] + (t3 - t2) * m1[c])); }
      if (K[j]) arcs(j, j ? 0 : 2);
    }
    if (open) return out;
    const line = out.filter((q, i) => { const b = out[(i + 1) % out.length]; return Math.hypot(q[0] - b[0], q[1] - b[1]) > 0.02; });
    let k = 0; if (s0) { let bd = 1e9; line.forEach((q, i) => { const d = Math.hypot(q[0] - s0[0], q[1] - s0[1]); if (d < bd) { bd = d; k = i; } }); } // la vuelta empieza en la salida
    return { pts: resample(line.slice(k).concat(line.slice(0, k)), 4), corners };
  }
  // Mejor sitio para la salida: una recta, lejos de cruces y saltos
  function bestStart(m, S) {
    const T = S.buildTrack(toDef(Object.assign({}, m, { deco: [] }))), N = T.N, far = (T.crossings || []).flat().concat(m.jumps.map(q => S.nearest(T, q[0], q[1], -1).i)); let best = null, top = -1e9;
    for (let i = 0; i < N; i += 2) {
      let run = 0; while (run < 60 && Math.abs(T.curv[(i - run + N) % N]) < 0.006) run++; let on = 0; while (on < 30 && Math.abs(T.curv[(i + on) % N]) < 0.006) on++;
      let gap = 90; for (const f of far) { const d = Math.abs(i - f) % N; gap = Math.min(gap, d, N - d); }
      const v = Math.min(run, 34) * 2 + run * 0.3 + Math.min(on, 16) * 2 + Math.min(gap, 62) * 1.5; if (v > top) { top = v; best = [T.x[i], T.z[i]]; }
    }
    return best;
  }

  // mapa -> definición de pista que entiende sim.js
  const FLAT = { cone: 1, oasis: 1, sand: 1 }; // nunca son un obstáculo fijo
  const BOAT = { ship: 1, tug: 1 };
  function toDef(m, S) {
    const def = { id: 'mio-' + m.id, name: m.name, theme: m.theme, w: 13, scale: 1, laps: m.laps, seed: 7, custom: true, clean: true, kerbs: m.theme === 'circuit' || m.theme === 'dunes', autoBridges: true, pts: m.pts, mudAt: m.mud, jumpAt: m.jumps, overAt: m.br || [], deco: m.deco, blocks: [], barrels: [], cones: m.deco.filter(o => o.k === 'cone').map(o => [o.x, o.z]), corners: m.pieces ? m.ang || [] : [] };
    if (!m.pieces && (m.s0 || m.pts.some(p => p[2]))) Object.assign(def, sharpPath(m.pts, m.s0));
    if (m.sea) { const z = seaLine(m); def.water = [[-900, z], [900, z]]; }
    if (S && m.deco.length) { // solo chocan los elementos que pisan la pista o el arcén
      const T = S.buildTrack(Object.assign({}, def, { blocks: [], barrels: [], cones: [], deco: [] }));
      for (const o of m.deco) {
        if (FLAT[o.k]) continue;
        if (BOAT[o.k] && m.sea && o.z < seaLine(m)) continue;
        const l = o.s * K[o.k][5], w = o.k === 'box' ? 2.44 : o.k === 'boxes' ? 4.9 : o.k === 'tyres' ? 1.4 : o.s * K[o.k][6], n = S.nearest(T, o.x, o.z, -1);
        if (n.d > S.wallAt(T, n) + Math.hypot(l, w) / 2) continue;
        if (o.k === 'barrel') def.barrels.push([o.x, o.z]); else def.blocks.push([o.x, o.z, -o.a, Math.max(0.8, l), Math.max(0.8, w)]);
      }
    }
    return def;
  }
  const seaLine = m => Math.min(...m.pts.map(p => p[1])) - 24;

  // ---- trazado por piezas ----
  // Una pieza empieza donde acaba la anterior, con su misma dirección. org: [x, z, dirección] del comienzo; st: recta de la salida;
  // cl: forma del cierre automático [tipo, medida, elegido a mano]. Tipos: R recta (l), A ángulo (a), C curva (a, r); s: 1 derecha, -1 izquierda.
  const CORNER = 9, LIMITS = { l: [10, 300], a: [10, 330], aA: [10, 150], r: [11, 120] };
  const START = 34; // recta mínima de la salida: caben los cuatro coches detrás de la línea y queda sitio delante
  const lim = (t, k, v) => { const L = LIMITS[t === 'A' && k === 'a' ? 'aA' : k]; return num(v, L[0], L[1], L[0]); };
  const arc = (o, ang, r, s) => { const c = [o[0] - Math.sin(o[2]) * r * s, o[1] + Math.cos(o[2]) * r * s], h = o[2] + ang * s; return [c[0] + Math.sin(h) * r * s, c[1] - Math.cos(h) * r * s, h]; };
  // extremo de una pieza que sale de o; f: qué parte de ella (0 a 1)
  function advance(o, q, f = 1) { return q.t === 'R' ? [o[0] + Math.cos(o[2]) * q.l * f, o[1] + Math.sin(o[2]) * q.l * f, o[2]] : arc(o, q.a * Math.PI / 180 * f, q.t === 'A' ? CORNER : q.r, q.s); }
  const sizeOf = q => q.t === 'R' ? q.l : q.a * Math.PI / 180 * (q.t === 'A' ? CORNER : q.r);
  function joints(m) { let o = m.org.slice(); const out = [o]; for (const q of m.pieces) out.push(o = advance(o, q)); return out; }
  const M2 = a => { a %= 2 * Math.PI; return a < 0 ? a + 2 * Math.PI : a; };
  // Camino más corto entre dos posiciones con dirección usando giros de radio r (curvas de Dubins)
  function dubins(a, b, r, word) {
    const dx = (b[0] - a[0]) / r, dz = (b[1] - a[1]) / r, d = Math.hypot(dx, dz), th = Math.atan2(dz, dx), A = M2(a[2] - th), B = M2(b[2] - th), sa = Math.sin(A), sb = Math.sin(B), ca = Math.cos(A), cb = Math.cos(B), cab = Math.cos(A - B); let t, p, q, k;
    if (word === 'LSL') { k = 2 + d * d - 2 * cab + 2 * d * (sa - sb); if (k < 0) return null; p = Math.sqrt(k); const u = Math.atan2(cb - ca, d + sa - sb); t = M2(u - A); q = M2(B - u); }
    else if (word === 'RSR') { k = 2 + d * d - 2 * cab + 2 * d * (sb - sa); if (k < 0) return null; p = Math.sqrt(k); const u = Math.atan2(ca - cb, d - sa + sb); t = M2(A - u); q = M2(u - B); }
    else if (word === 'LSR') { k = d * d - 2 + 2 * cab + 2 * d * (sa + sb); if (k < 0) return null; p = Math.sqrt(k); const u = Math.atan2(-ca - cb, d + sa + sb) - Math.atan2(-2, p); t = M2(u - A); q = M2(u - B); }
    else if (word === 'RSL') { k = d * d - 2 + 2 * cab - 2 * d * (sa + sb); if (k < 0) return null; p = Math.sqrt(k); const u = Math.atan2(ca + cb, d - sa - sb) - Math.atan2(2, p); t = M2(A - u); q = M2(B - u); }
    else return null;
    const full = v => v > 2 * Math.PI - 1e-3 ? 0 : v, D = 180 / Math.PI; t = full(t); q = full(q);
    const s = c => c === 'L' ? 1 : -1, out = []; if (t > 0.01) out.push({ t: 'C', a: t * D, r, s: s(word[0]) }); if (p * r > 0.5) out.push({ t: 'R', l: p * r }); if (q > 0.01) out.push({ t: 'C', a: q * D, r, s: s(word[2]) }); return out;
  }
  const WORDS = ['LSL', 'RSR', 'LSR', 'RSL'];
  // Puntos del cierre, del final de la última pieza al comienzo de la primera
  function closing(a, b, cl) {
    const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d < 0.6 && Math.cos(a[2] - b[2]) > 0.9995) return [];
    if (cl[0] === 'H') {
      const k = Math.max(d, 8) * cl[1], out = [], n = Math.max(6, Math.round(d * 1.5)); let len = 0, turn = 0, prev = null;
      for (let i = 1; i < n; i++) { const t = i / n, t2 = t * t, t3 = t2 * t, h0 = 2 * t3 - 3 * t2 + 1, h1 = t3 - 2 * t2 + t, h2 = 3 * t2 - 2 * t3, h3 = t3 - t2; out.push([h0 * a[0] + h1 * k * Math.cos(a[2]) + h2 * b[0] + h3 * k * Math.cos(b[2]), h0 * a[1] + h1 * k * Math.sin(a[2]) + h2 * b[1] + h3 * k * Math.sin(b[2])]); }
      const all = [a, ...out, b]; for (let i = 1; i < all.length; i++) { const x = all[i][0] - all[i - 1][0], z = all[i][1] - all[i - 1][1], l = Math.hypot(x, z), g = Math.atan2(z, x); if (prev !== null && l > 0.05) { let c = M2(g - prev); if (c > Math.PI) c -= 2 * Math.PI; if (Math.abs(c) / ((l + len) / 2) > 0.1) return null; turn += Math.abs(c); } prev = g; len = l; }
      return out;
    }
    const ps = dubins(a, b, cl[1], cl[0]); if (!ps) return null; let o = a; const out = [];
    for (const q of ps) { const n = Math.max(2, Math.round(sizeOf(q))); for (let i = 1; i <= n; i++) out.push(advance(o, q, i / n).slice(0, 2)); o = advance(o, q); } out.pop(); return out;
  }
  const SHAPES = [['H', 1], ['H', 1.6], ['H', 2.4]].concat(...[14, 22, 34, 50].map(r => WORDS.map(w => [w, r])));
  // Rellena m.pts a partir de las piezas. m.own[i]: pieza de cada punto (-1 el cierre)
  // spread: sin tramo de cierre; el pequeño hueco que queda se reparte por toda la vuelta (las rectas siguen rectas)
  function layout(m, cl, spread) {
    const J = joints(m), end = J[J.length - 1], c = spread ? [] : closing(end, J[0], cl || m.cl || ['LSL', 14]); if (!c) return false;
    const raw = [], own = []; let st = 0; const si = startPiece(m);
    m.pieces.forEach((q, i) => { const n = Math.max(2, Math.round(sizeOf(q))); if (i === si) st = raw.length + Math.round(n * Math.max(0.5, 1 - 16 / n)); for (let k = 0; k < n; k++) { raw.push(advance(J[i], q, k / n).slice(0, 2)); own.push(i); } });
    if (spread) raw.forEach((q, i) => { q[0] -= (end[0] - J[0][0]) * i / raw.length; q[1] -= (end[1] - J[0][1]) * i / raw.length; });
    for (const q of c) { raw.push(q); own.push(-1); } if (raw.length < 40) return false;
    m.ang = []; m.pieces.forEach((q, i) => { if (q.t !== 'A') return; const a = own.indexOf(i), k = a + Math.max(2, Math.round(sizeOf(q))) / 2, p = raw[Math.floor(k)], r = raw[Math.ceil(k) % raw.length]; m.ang.push([(p[0] + r[0]) / 2, (p[1] + r[1]) / 2, q.a, q.s]); }); // dónde está el vértice de cada ángulo
    const line = raw.map((q, i) => [q[0], q[1], own[i]]), rot = raw.slice(st).concat(raw.slice(0, st)); m.pts = resample(rot, 6); Object.defineProperty(m, 'line', { value: line, enumerable: false, configurable: true, writable: true }); return true;
  }
  // Busca la mejor forma de cerrar: sin tramos pegados ni cruces, y corta
  function closeBest(m, S, list) {
    const res = [];
    for (const cl of SHAPES) {
      if (!layout(m, cl)) continue; const T = S.buildTrack(toDef(Object.assign({}, m, { deco: [], mud: [], jumps: [] }))), k = check(T, Object.assign({}, m, { jumps: [] })); let bad = 0; for (const v of k.bad) bad += v;
      res.push({ cl, cost: bad * 3 + T.crossings.length * 60 + T.N * 0.35 + k.msg.length * 40 });
    }
    res.sort((a, b) => a.cost - b.cost); if (list) return res.map(q => q.cl); if (res.length) { m.cl = [...res[0].cl, 0]; layout(m); } return !!res.length;
  }
  // Trazado abierto: solo las piezas. Si el final llega casi al comienzo y en su misma dirección, se une solo
  function layoutOpen(m) {
    const J = joints(m), a = J[0], b = J[J.length - 1], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (m.pieces.length > 2 && d < 12 && Math.cos(a[2] - b[2]) > 0.93 && layout(m, null, true)) return true;
    const line = []; m.pieces.forEach((q, i) => { const n = Math.max(2, Math.round(sizeOf(q))); for (let k = 0; k < n; k++) line.push([...advance(J[i], q, k / n).slice(0, 2), i]); }); line.push([b[0], b[1], m.pieces.length - 1]);
    m.pts = []; Object.defineProperty(m, 'line', { value: line, enumerable: false, configurable: true, writable: true }); return true;
  }
  // Recalcula tras un cambio. quick: durante un gesto, mantiene la forma del cierre
  const startPiece = m => m.pieces[m.st] && m.pieces[m.st].t === 'R' ? m.st : m.pieces.findIndex(q => q.t === 'R');
  function solve(m, S, quick) {
    if (!m.pieces.length) { m.cl = null; return false; }
    const s = m.pieces[startPiece(m)]; if (s && s.l < START) s.l = START;
    if (m.open) return layoutOpen(m);
    if (m.cl && (quick || m.cl[2]) && layout(m)) return true;
    if (quick) for (const c of SHAPES) if (layout(m, c)) { m.cl = [...c, 0]; return true; }
    return closeBest(m, S);
  }
  const starter = () => Object.assign(blank(), { pieces: [], open: true });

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
    dunes: { road: ['awning', 'spire', 'ad', 'adobe', 'grove', 'light', 'tent', 'tower', 'house', 'tanker'], wild: ['saguaro', 'sandrock', 'palm', 'acacia', 'sandrock'] },
    port: { road: ['boxes', 'light', 'tank', 'forklift', 'boxes', 'gantry', 'boxes', 'warehouse', 'tank', 'box'], wild: ['boxes', 'box', 'boxes', 'tank'] },
    desert: { road: ['spire', 'adobe', 'sandrock', 'tower'], wild: ['saguaro', 'sandrock', 'saguaro', 'acacia'] },
  };
  const FACE_SIDE = { tanker: 1, ship: 1 }; // estos se ponen de lado a la pista
  function autoDeco(m, S, seed) {
    const T = S.buildTrack(toDef(Object.assign({}, m, { deco: [] }))), r = S.rng(seed || 1), A = AUTO[m.theme], out = [], used = [], sea = m.sea ? seaLine(m) : -1e9;
    const rad = o => Math.hypot(o.s * K[o.k][5], o.k === 'box' || o.k === 'boxes' ? 5 : o.s * K[o.k][6]) / 2;
    const put = (k, x, z, a, s, gap) => { const o = { k, x, z, a, s: s || K[k][2], c: Math.floor(r() * (K[k][7] || 1)) }, q = rad(o); const n = S.nearest(T, x, z, -1); if (n.d < S.wallAt(T, n) + q + gap || (z - q < sea + 2) || used.some(u => Math.hypot(u.x - x, u.z - z) < rad(u) + q + 0.5)) return false; out.push(o); used.push(o); return true; };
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

  G.PolvMaps = { RAD, turnAt, sharpPath, bestStart, K, KINDS, THEME_IDS, THEME_NAMES, MAX_MAPS, blank, encode, decode, toDef, fromStroke, starter, sizeOf, START, startPiece, solve, joints, closeBest, layout, advance, relax, resample, check, autoDeco, lengthOf, seaLine, setSim: s => { S0 = s; } };
  // Circuitos del juego hechos con el diseñador, como códigos: [id, nombre, código, sitio en la lista]
  const GAME = [
    ['puerto-2', 'Puerto', 'PV1.eyJpIjoiNnVmMHl4IiwibiI6IlB1ZXJ0byAyIiwidCI6MywibCI6MywicyI6MSwicCI6W10sInEiOlsxLDI1MCwwLDEsMSw5MDAsMCwtMSwwLDIyMiwwLDEsMSw1MTAsMCwxLDAsMzgwLDAsMSwyLDE4MDAsMTEwLC0xLDAsMzk4LDAsMSwxLDM5NCwwLDEsMCwxMjEsMCwxLDEsNDUwLDAsMSwwLDE3NiwwLDEsMiwxODAwLDExMCwtMSwxLDkwMCwwLDEsMSw5MDAsMCwtMSwwLDE2MCwwLDEsMSw0NTAsMCwtMSwwLDkwNCwwLDEsMiw5MDAsMTEwLDEsMCw4MTIsMCwxLDIsMTc2NiwxODYsMSwwLDEwMCwwLDEsMSwzMDAsMCwtMSwwLDEwMCwwLDEsMSw2MDAsMCwtMSwwLDQ0NCwwLDEsMiwxMzYwLDExMCwxLDAsMzQwLDAsMV0sIm8iOlstMTIsMTQ0LDQ0MjBdLCJzdCI6MjYsImMiOlsiTFNMIiwxNCwxXSwiZiI6MCwibSI6WzUwOCw0MTgsNDNdLCJqIjpbLTEyMSwtN10sImQiOlsyMCwzMDQsMzg4LC0yMzEsMTIwLDAsMTAsMjQ1LDE1OCwtMjYsMTAwLDAsMjEsODQsLTIwMCwtMzMsMTQwLDAsMjUsLTMxNiwtMTQ4LDgsMzQsMCwyMCwtMzQ4LDEyOCwtMTg5LDEyMCwzLDIyLC0zNTQsLTUzMSwtMzIsMjUwLDAsMjYsLTk1OCwtNTg0LC02LDI2MCwwLDIxLC0xMjQzLC00NTUsMzUsMTQwLDAsMTksLTg1OSwtMjUxLDEwMCwxMjAsNCwyMCwtMTE2OCwxMDUsMTUyLDEyMCw1LDEwLC0xMDMwLDExNiwxNTEsMTAwLDAsMjEsLTk2MiwyNjEsMTUxLDE0MCwwLDI1LC01NTMsLTE1OCwtMjQwLDM0LDAsMjAsLTY0OCwxNjEsLTEwMSwxMjAsNCwyMiwtMTI3Nyw3MDEsOTgsMjUwLDAsMjAsLTEwNTEsOTMxLDE0OCwxMjAsNSwyNiwtNzgyLDEwNzcsLTE3MiwyNjAsMCwyMSwtMjUxLDg2NSwtMTUyLDE0MCwwLDE5LC0xMjYsNzI4LC0xMzcsMTIwLDUsMjAsNyw1MTksLTEwMSwxMjAsNywxMCwtMzExLDM1OCw5MiwxMDAsMCwyMSwtMTU1LC03MzUsMTQsMTQwLDAsMjUsMTMsLTY4MCw2LDM0LDAsMjAsMTM2LC03NDEsNiwxMjAsNiwyMiwzMjksLTMwMCwtMTg4LDI1MCwwLDIwLDM3NiwtNzY0LDEyLDEyMCwxLDI2LDE1MzMsLTYwMywtNzAsMjYwLDAsMjEsMTQ2OCwtMjk0LC0xMTEsMTQwLDAsMTksMTI2NSwtMTEyLC0xNTEsMTIwLDAsMjAsMTA5MCwtNTAsLTE2OCwxMjAsMiwxMCw0MjYsNDQwLC0xOTUsMTAwLDAsMjEsODYzLC0yMjIsMjIsMTQwLDAsMjUsNTY5LC0xNzQsNjEsMzQsMCwyMCw0NjAsLTE2LDgzLDEyMCw1LDIyLDYzNywzMzAsLTE4NiwyNTAsMCwyMCw4NDAsNDY3LC0xMDcsMTIwLDQsMjYsNTE2LDgwMCwxNjYsMjYwLDAsMjAsMTUyOCw1MSwwLDExOCw3LDE5LDc2MSw2OTgsMCw5NiwzLDIwLDExNjUsNzg0LDAsOTYsNywxOSwxNDEwLDY0OSwwLDE0MCwzLDE5LDI2NCw4ODAsMCwxMzgsMiwyMCw0MDMsMTM3LDAsOTQsNiwyMCwxMTY1LDU4NSwwLDk4LDAsMjAsLTEzODgsMjI5LDAsMTA5LDUsMTksLTE0ODUsMTI2LDAsMTM2LDIsMjAsMTY5Nyw2ODgsMCwxMDcsMCwyMCwtNjYzLC02MTQsMCwxMDMsMSwxOSwxMDY0LDY4MywwLDk4LDIsMTksMTM5NiwyODgsMCwxMzIsNSwxOSwxMjY4LDM4LDAsMTA5LDYsMjAsMTYxMCwtMTM0LDAsMTIzLDAsMjEsMTA5MiwzOTMsMCwxODIsMCwyMCwxNjc1LDUyMSwwLDE0MCwwLDIwLDE2OTUsLTQxLDAsOTUsMSwyMSwxNjk4LDEzMCwwLDE0NCwwLDIwLDE1MzYsNzE4LDAsOTcsMiwyMCwzOSw3NTEsMCwxNDAsMCwyMCw4NjYsNjEyLDAsMTQwLDAsMjAsMTY1MiwtMzgxLDAsMTQwLDUsMjAsLTEzODAsLTMwOSwwLDkzLDYsMjEsLTE0MDMsNDQ4LDAsMTA3LDAsMjEsMTE3NSwxNzEsMCwxMDYsMCwyMCwtNTgwLDk3MCwwLDk4LDcsMjAsMTQ0LDY0MCwwLDEyMSw1LDIwLDk2OSwxMDIyLDAsMTAzLDMsMTksMjQyLC00NiwwLDEwNiw2LDE5LDEzMzYsODIzLDAsMTQwLDAsMjAsLTcwMywtNzk4LDAsMTA0LDQsMjAsNzI4LDgzMCwwLDEwNiwyLDE5LDEzNTksLTc3MywwLDExMiw0LDE5LDE0MTUsNDY4LDAsMTMzLDQsMjAsLTExOTAsMjU3LDAsMTQwLDcsMTksLTM0MCwtNzkxLDAsMTA2LDMsMTksLTExOTIsNDc4LDAsMTEyLDUsMTksMTYzNiwzNTUsMCwxMDQsNCwyMyw4NTksLTg4MCw5MCw3MDAsMCwyNCwtMzIwLC05NTUsMzQsOTAsMCwxOSw0OTcsLTUxMSwtNTMsMTIwLDAsMTksNjA0LC0zODYsLTE0MSwxMjAsMCwyNiwtMzc4LDMwMyw4MiwyNjAsMCwyMSwtNjYwLDQ3OSwzNCw2OCwwLDI0LC02NDgsLTMyMywtMTUwLDkwLDAsMTEsLTgyLC00ODMsMCwxMiwwLDExLC01NywtNTEzLDAsMTIsMCwxMSwtMjksLTUzNywwLDEyLDAsMTEsNjAsLTU2MSwwLDEyLDAsMTEsMTMsLTU1MywwLDEyLDBdfQ', 2],
    ['desierto', 'Desierto', 'PV1.eyJpIjoiZGVzaWVydG8xIiwibiI6IkRlc2llcnRvIiwidCI6MiwibCI6MywicyI6MCwicCI6WzQ4OSwxNjMsODY0LDQyMCwxMDM5LDI1MCw4MDUsMzgsODAyLC02MDMsMTEyMCwtNjA4LDExMjUsLTIzMCw2NiwtMjM1LDEzOSwtNTkyLC0xNSwtNzAwLC00NzksLTQxMywtNDc5LC04MywtNjY2LDMxNywtOTYxLDMxNywtOTYxLDQ3LC03ODAsMCwtMjU4LDIxMCwtMjc0LDcxNl0sImsiOltdLCJyIjpbMCwxNjAsMSwxOTAsMiwxNzAsMywxODAsNCwxODAsNSwxNjAsNiwxMTAsNywxNjAsOCwxMzAsOSw0ODAsMTAsMTcwLDExLDI1MCwxMiwyNDAsMTMsMTkwLDE0LDE4MCwxNSwxMjAsMTYsMTMwLDE3LDE2MF0sImEiOlsyNzcsMzE3XSwiYiI6WzgwNCwtMjIyLC0xNTgsLTU2Niw4NiwzOF0sIm0iOltdLCJqIjpbXSwiZCI6WzcsMjA2LDExNSwzNiwxNDAsMCwxNCwzNjMsMjgsMjEsMTIwLDAsOSw2MzYsNTgsLTI2LDkwLDAsMTYsNTU2LDQ1MSwxNDYsMTEwLDAsMTgsNjg3LDUwMiwyMzgsODAsMCwxMCw5NTIsNDk0LC0xNTgsMTAwLDAsMTQsMTE3MiwzMDcsLTEwMCwxMjAsMCwxNywxMDQwLDQ4LC00Myw5MCwwLDcsNTk4LC00NTAsODgsMTQwLDAsMTQsNzIwLC02OTksNDQsMTIwLDAsOSw5NzUsLTc3OSwtMSw5MCwwLDE2LDEyNDAsLTY4MSwtNTAsMTEwLDAsMTgsMTI5MSwtNDMwLDAsODAsMCwxMCwxMjQyLC0yNTQsLTExMCwxMDAsMCwxNCw0OTUsLTM4LDE4MCwxMjAsMCwxNywzNjcsLTM4MywwLDkwLDAsNywtNDEsLTE4OSwxMjQsMTQwLDAsMTQsMzI0LC01MzEsLTk3LDEyMCwwLDksMTA3LC04MDcsLTE5LDkwLDAsMTYsLTEyNiwtODQzLDE0LDExMCwwLDE4LC0xMDQsLTQ0NywtNTgsODAsMCwxMCwtMjMzLC00MDgsLTE0OCwxMDAsMCwxNCwtNTMyLC02MDcsMzcsMTIwLDAsMTcsLTYyNiwtMzY0LDgyLDkwLDAsNywtNjg0LC0yMTMsOTAsMTQwLDAsMTQsLTI5NSwtNDAsLTEwMywxMjAsMCw5LC01NDIsMzkyLC0xMzgsOTAsMiwxNiwtNzU0LDUxNSwtMTc0LDExMCwwLDE4LC05OTksNDIxLDIzMyw4MCwwLDEwLC04MjcsMTYzLC04NSwxMDAsMCwxNCwtMTA1NiwtODAsNDUsMTIwLDAsMTcsLTc4MiwxNTYsLTE3Myw5MCwwLDcsLTU2LDI5NiwtODgsMTQwLDAsMTQsLTQ0OSw0NzYsMTAzLDEyMCwwLDksLTI3Miw2ODMsMTUwLDkwLDAsMTYsLTMsNzQxLC0xNjQsMTEwLDAsMTgsMTUwLDYxNywtNTQsODAsMCwxMCwyMzUsNTEzLC0xNDQsMTAwLDAsMTQsMzc2LDQ4NiwtMTQ0LDEyMCwwLDEyLC05ODksODU0LDE1NSw1NiwwLDEzLDk3MCw5MzksMTI0LDQ5LDAsMTMsNDMxLDU4NCw0OSw0NCwwLDEyLDM1MCwtNzAzLDEzMSw2NSwwLDE1LC0yMTQsNzYyLDY5LDc5LDAsMTMsLTEyMjcsLTk1OCw0OSw1MSwwLDEzLDQ3NCwtMTEwNSw0MSw0OCwwLDE1LDM0MSwtMTA2Myw1Nyw5MiwwLDEzLDEyNDIsODgxLDMxOSw0NiwwLDEyLDc5NCw2NTcsMzUxLDY3LDAsMTMsMTUzOCw0NSwyNzgsNTEsMCwxNSwtOTA3LDUxMiwyODAsODksMCwxMywtODM2LC03MjUsMjA0LDQ5LDAsMTIsMTEwNSw4MDIsMzQxLDQ4LDAsMTMsLTk5OCwxMDE5LDIzNCw0MCwwLDEzLC0xMzMwLDczMSwyNTYsNDgsMCwxMyw5MzYsMTAxNyw4OCwzOSwwLDE1LDE1MjcsLTg3OSwyNCw3MiwwLDEzLC0xMDkzLDYxMiw4MCw1MywwLDE1LDE1MjcsMjMyLDE4Niw4MCwwLDEzLDY0MiwxMTA4LDI0Niw1MSwwLDEyLDE0NTQsLTgxNywyOTQsMzgsMCwxNSwtMzE0LDEwMTMsNjUsODYsMCwxMyw1MiwyMDYsMzQ3LDUyLDAsMTMsMTU1NiwtMTA5MCwzNTIsNDUsMCwxMiwxMjY3LDk0MCw4Nyw1MSwwLDEzLDExMjksLTExMDYsMjEyLDQxLDAsMTUsLTEyMzUsOTQsNDEsODAsMCwxMywtNzMwLC01MDIsMTAwLDM3LDAsMTIsLTEzOTEsLTMzNCwyMDAsNDksMCwxMyw0NzksNzk2LDI4NCwzMSwwLDE1LC0xMjE5LDkwOCwyNjQsODcsMCwxMyw1MjgsLTkzNCw2LDM5LDAsMTIsLTI2MSwtOTc0LDM0MCw2NCwwLDE1LDcwMiwxMDQ4LDIxOCw4NCwwLDEzLC0xNzIsNzcwLDI5MywzNSwwLDEzLC02MzksLTkyOSwzOSw0MywwLDEyLDExMzksMTIzLDI3MSw0NSwwLDEzLC05MTgsNzQ1LDI2Myw0OCwwLDEyLC0xMjk4LC03MjcsNzIsNjYsMCwxMyw0NjQsLTY0OCwyNjMsMzcsMCwxMywtMTE2MSwtOTExLDE0MCw0NCwwLDEyLC03MzQsLTg4MSw1LDYwLDAsMTMsODUzLC04NjQsMTcwLDMyLDAsMTIsNDMyLC01MzAsMTQyLDQ0LDAsMTMsLTExMTAsNDcxLDEwNCw1MiwwLDE1LC04NjUsLTEyOSw2Miw3OSwwLDEzLC0xMzI3LDk2OCw0NCwzOSwwLDEzLC04MiwxMDI2LDI5OCw0NiwwLDEyLDU3MSwtODQ1LDI2MCw2MCwwLDEzLDYxOSwtMTAyNCwyODksNDYsMCwxNSwtODc1LC0xMDUzLDMzNSw3OSwwLDEzLC0yNTMsOTQ0LDIwOCw0MSwwLDEyLDE1NSwtOTY1LDI1Myw0NiwwLDE1LC05MjEsLTk3MiwyOCw1NSwwLDEzLC0yMzcsLTg5MCwxMzQsNDIsMCwxMiwxNDEzLDg4Myw1NCw2MywwLDEzLC02MzQsLTgyNywxNTUsMzUsMCwxNSwtMTI2OCwxMzAsMjkwLDkwLDAsMTMsMTQ3MywtNjE2LDI2MSwzNywwLDEyLC0xMjIyLC03NDQsMTUwLDU3LDAsMTMsLTYsLTk4OSwxNDEsNDksMCwxMyw3NTMsMTA3NCwxOTQsNDcsMCwxMiwxMTQyLDIyLDg2LDY0LDAsMTMsNTAwLC01MjUsMjg5LDM3LDAsMTMsLTg5NSwtODQzLDMyOCw0OSwwLDEzLC05OTUsLTEwNTAsMjIzLDQzLDAsMTIsODksNzM4LDQ0LDM4LDAsMTMsLTIxNywtMjY0LDc0LDQ1LDAsMTMsMTI0LDIwNywxOTcsNDMsMCwxMiw3MzgsLTEwODAsMTg1LDU1LDAsMTMsLTk0OSwtNDAxLDE0OCwzMiwwLDE1LDU4OSwxMDUzLDUyLDk0LDAsMTIsLTEyMDAsLTUyLDE4OSw0OSwwLDE1LDIyMSwtOTk1LDE5OCw4MiwwLDEyLDExNzYsODI1LDU4LDM4LDAsMTMsNDU3LDM4MCwxMjgsMzIsMCwxNSwxNDU3LC01MjcsMjYsNzgsMCwxMiwxMDUxLC03OTIsMjczLDU1LDAsMTMsLTEzOTUsLTE1MSwzMTYsNDAsMCwxNSwtMTQ3LDE2MCwxMTIsNjQsMCwxMywtMTMwOSw2MDYsMTcsMzYsMCwxMiwtMjc5LC0xNDAsNiw2MywwLDE1LDExNzYsMTAyMCwxMDMsODcsMCwxMiw1NTksODQ2LDM1LDM5LDAsMTMsMTA5Myw0MzEsMTUsNDEsMCwxNSw5OTksLTEwNzEsMjk1LDc5LDAsMTMsLTExMjksNywxODgsNDAsMCwxMiw0MywtODc4LDIzMiwzOSwwLDEyLC0yNjgsLTM1OCwxMDIsNTAsMCwxMyw0NDQsMTA0NCw4MSw1MywwLDE1LDEzMzMsLTIyMywxOTAsNjQsMCwxMywxMzI0LDIxLDU1LDQxLDAsMTUsLTk1OSwtNjgwLDk3LDYzLDAsMTMsMTUyNiwxMTI1LDI0Miw0NiwwLDEyLC0xMTI1LC04MzIsMjEsNDYsMCwxNSwtODM4LDEwODYsMjIsNzksMCwxMiwxNDE3LC00NzgsNTcsNTcsMCwxNSwtOTI4LC0xNTksMzMwLDc4LDAsMTMsLTc0NCwtNzIwLDIzMSwzNiwwLDEyLC0yNTIsLTkzOCwyMzAsNjEsMCwxNSwxMzQ5LC02OSw3NSw4MywwLDEzLC02ODgsLTg1NywzMDMsMzMsMCwxNSwxMzU5LC0xMDk2LDMsNzksMCwxMywxMzQ4LDg2NiwxNzUsMzgsMCwxNSwxMjA3LDE5MSwyNzEsODQsMCwxMiw4NDEsLTEwNDUsMTA1LDY1LDAsMTMsLTQzOCw4ODUsNDcsNDgsMCwxMywtNzExLC0xMTQ3LDM0MSw0MiwwLDEyLC03MjksODY3LDE3Niw2MSwwLDEzLDIwLDExMjIsMjMsMzksMCwyNyw0NzQsMjg3LDAsOSwwLDI3LDQ5MiwyODUsMCw5LDAsMjcsNTE1LDI4OSwwLDksMCwyNyw4NTgsMjk0LDAsOSwwLDI3LDg4OCwyNzYsMCw5LDAsMjcsODk2LDI1MCwwLDksMCwyNyw5NzIsLTUyMCwwLDksMCwyNywxMDA1LC01MTAsMCw5LDAsMjcsMTAyNiwtNDkwLDAsOSwwLDI3LDEwMzUsLTMzMCwwLDksMCwyNywxMDMwLC0zMjMsMCw5LDAsMjcsMTAyMSwtMzE4LDAsOSwwLDI3LDIyNCwtMzMxLDAsOSwwLDI3LDIwMywtMzQ5LDAsOSwwLDI3LDE5MCwtMzc4LDAsOSwwLDI3LDUzLC01NDgsMCw5LDAsMjcsMTEsLTU2NiwwLDksMCwyNywtMzIsLTU2OSwwLDksMCwyNywtMzc1LC0zNzAsMCw5LDAsMjcsLTM4NSwtMzU0LDAsOSwwLDI3LC0zOTAsLTM0MCwwLDksMCwyNywtNzc5LDIyOSwwLDksMCwyNywtODU0LDIxMSwwLDksMCwyNywtODcyLDE0MywwLDksMCwyNywtMTY1LDQzNywwLDksMCwyNywtMTM3LDQ2MSwwLDksMCwyNywtOTcsNDY5LDAsOSwwXX0', 4],
    ['oasis', 'Oasis', 'PV1.eyJpIjoib2FzaXMxIiwibiI6Ik9hc2lzIiwidCI6MiwibCI6MywicyI6MCwicCI6Wy0xMDA5LC0yNjQsLTk4NCwtNTU4LC00MjcsLTQyNiwtMTU1LC02MzgsODAsLTY0OCwxOTksLTE2Miw0NTIsLTE1MywzNDksLTY1Myw2MjEsLTczMSw4OTYsNDQxLDYwMyw0NDQsNDIxLDE3Nyw0MywyMzksLTE3MSw1NTEsLTM4OSw1MTIsLTUzMCwzMjMsLTIyOCwxNjUsLTE4NiwtNDldLCJrIjpbXSwiciI6WzAsMTMyLDEsMTYyLDIsNDIxLDMsMjgyLDQsMTYzLDUsMTYyLDYsMTgwLDcsMTU2LDgsMTgzLDksMjgwLDEwLDIwOCwxMSwyMTcsMTIsMzE5LDEzLDE3NSwxNCwyMzUsMTUsMzIyLDE2LDE2OCwxNywxOTJdLCJhIjpbLTUzMCwtMTUwXSwibSI6W10sImoiOls3NDksLTIwMl0sImQiOlszMiw0Miw0MCwwLDI4OCwwLDMzLC0xNzEsLTQwNSwyNSwxMDUsMCwzMywtMjgsLTM1OSwtNzgsMTA1LDAsMzAsOTcxLC02MDksOCwzNDAsMCwzMCwtNDk2LDc3LDAsMTQwLDAsMzEsMTAwNSwtMjE4LC05MCwyNDAsMCwyOCwtODY3LC0zNzQsMTAwODQsODAsMCwyOCwtODMwLC0zNTYsMTEyMzAsNzAsMCwyOCwtNzk4LC0zODEsMTIyNjEsNzUsMCwyOCwtMTAyLC01MDksMzEyMjYsNzAsMCwyOCwtNTksLTUxMywzMjQyOSw3NSwwLDI4LC0yNywtNTA5LDMzNTc1LDcwLDAsMjksLTU5NSw0NzgsNTcsMTIwLDAsMjgsLTUzMCw1NjIsMTE1LDkwLDAsMjgsLTYxNCwzNjQsMjI5LDEwMCwwLDM1LC0yNjAsLTM1NCwxMjAsMzgsMCwzNSwtMjk3LC0zMzEsMTAwLDM2LDAsMzgsLTEyNSwtMzE4LDIwLDQwLDAsMzksLTE1NiwtMzcyLDAsMjQsMCwzOSwtNzMsLTI4MSw1NywyNCwwLDI5LDIxMSwtMTksMTE1LDkwLDAsMjgsMTk4LDU2LDU3LDgwLDAsMjgsLTczLC00MiwxNzIsODAsMCwyOCw0NiwxMjcsMjg2LDc1LDAsMzQsMzEyLDIxLC0xNDAsOTAsMCwzNSwyNDYsNjMsLTYwLDM4LDAsMzksMzU0LDU2LDExNSwyNCwwLDM5LC02MTQsLTMzMSwwLDI2LDAsMzYsLTcxOSwtMzU1LDAsODAsMCwzNiw4NTIsLTM3NywwLDEzMCwwLDM2LDkyOSwtNDcsMCwxMzAsMCwyOCwxMTU0LC0yODEsNTcsMTAwLDAsMjgsMTE1OSwtMTU2LDExNSwxMTAsMCwzMCwxMjM4LC00NDcsMCwyMDAsMCwzMCwxMjc5LDczLDIwLDI2MCwwLDM3LDEwNzEsMTk4LC05MCwxNTAsMCwzNSwxMDA5LDMxLC0xMDAsNDAsMCwzNSwxMDE5LDgzLC05NSw0MCwwLDM1LDEwMzAsMTM1LC05MCw0MCwwLDM3LDU1MSw3MywxMCwxMzAsMCwyOCw0MjYsMzEsNTcsODUsMCwzNiw2NDUsMTc3LDAsMTAwLDAsMzEsNTY4LC0xNDQsMCwxNDAsMCwzNCwtMjc2LDM2NSwtOTAsNTYsMCwyOCwtMjQ2LDQwNyw1Nyw2MCwwLDM0LC02OTcsMTE0LDUwLDEwMCwwLDM0LC03OTAsMTk4LDcwLDkwLDAsMzUsLTcwNywyMTgsMTAsNDAsMCwzOCwtNjQ1LDE5OCwwLDQwLDAsMzMsMTk4LDQ2OCwxNzAsMTIwLDAsMzMsMzEyLDU1MSwxODUsMTEwLDAsMjksNDI2LDUzMCw1NywxMTAsMCwzOSwyNTAsNDE2LDAsMjYsMCw3LDMzNSwzODcsMTgwLDE0MCwwLDQwLC0xMTEzLDExNCwxMCw0MDAsMCw0MCwtOTg4LDM2NCwtMTUsNDYwLDAsNDAsMTE1NCw0ODksMTAsNDYwLDAsNDAsLTYwNSwtNzkzLDUsNDQwLDAsNDAsMjA3LC04MzYsLTEwLDM0MCwwLDQwLDk0LDY5Nyw1LDQwMCwwLDQwLDEwNTAsLTkyNiwwLDUwMCwwLDI5LC0xMTc1LC02MTQsMCwxNDAsMCwyOSwxMDMwLDM2NCwxNzIsMTMwLDAsMTQsLTExNzUsLTE3NywwLDEyMCwwLDQxLC03OTQsLTI0NCwxNzcsODAsMCw0MSwtODQ5LC0xOTEsMTU1LDEwMCwwLDQxLC04NzcsLTI0MCwxNjksMTQwLDAsNDEsLTkwMywtMjc4LDE3MSwxMTAsMCw0MSwtOTY1LC0yMjYsMTMzLDEyMCwwLDQxLC05NjksLTI4NiwxMjksMTgwLDAsNDEsLTk1OCwtMzMwLDEyMiwxMjAsMCw0MSwtMTAxOSwtMzQ1LDkwLDE1MCwwLDQxLC05NTQsLTM3OSw5NSwxMzAsMCw0MSwtMTAyNSwtNDI5LDU2LDEyMCwwLDQxLC05NjMsLTQ0Niw1OSwxNzAsMCw0MSwtOTY0LC01MDQsMzAsMTEwLDAsNDEsLTkwMywtNDY5LDQyLDEyMCwwLDQxLC04NzYsLTUyNiw5LDEzMCwwLDQxLC04MjcsLTQ4OSw0LDgwLDAsMjcsLTE4LC01NTEsMCw5LDAsMjcsNiwtNTM2LDAsOSwwLDI3LDI4MSwtMjQ3LDAsOSwwLDI3LDMxNywtMjUzLDAsOSwwLDI3LDQ3MiwtNTk0LDAsOSwwLDI3LDUyMSwtNjA1LDAsOSwwLDI3LDc0NywzMTksMCw5LDAsMjcsNjkyLDM1NSwwLDksMCwyNywzODksMzAzLDAsOSwwLDI3LDM1NiwyODgsMCw5LDAsMjcsLTIwMyw0MzMsMCw5LDAsMjcsLTIyNiw0NDQsMCw5LDAsMjcsLTM1NCw0MTMsMCw5LDAsMjcsLTM2MSwzNjMsMCw5LDAsMjcsLTMwMCw4NSwwLDksMCwyNywtMzA0LDM4LDAsOSwwLDE2LC0xMTk1LC00MjIsODAsMTEwLDAsMjksLTEwMjUsLTYzNywzNCwxMTAsMCwxOCwtMjgzLC03NDcsMTIxLDgwLDAsNywtOTIsLTg0Niw1LDE0MCwwLDI5LDksLTIwOCwxMDQsMTEwLDAsMzMsNjM3LC04NjAsLTIyLDExMCwwLDEwLDcxNSwyNzMsODAsMTAwLDAsMTcsNjQ3LDU5MiwxNzUsOTAsMCwxNiwtMzA2LDczMCwxNzIsMTEwLDAsMTAsLTU4MywzNzIsODksMTAwLDAsMjgsNjQ5LDg1MSwyMTIsNzUsMCwxMiwtNDMyLDczNiwyMiw0MywwLDEyLDI4OSw5ODEsMjY2LDY0LDAsMTMsLTEzMTQsNzYxLDM1NSw1MywwLDEzLDExNzIsOTQ3LDM4LDMyLDAsMTUsNTI5LDY3Myw0Miw2NywwLDEyLDM2Niw3MzAsMjQ3LDUzLDAsMTMsLTEwMSwtMTE1NiwzNDUsNDYsMCwxNSwtMTMxMiw1NjIsMTMyLDU1LDAsMTIsNTk2LC0xMDIwLDM1OCw2NywwLDEzLC01NDYsODIwLDE3Niw1MSwwLDEyLC0xNDQ4LC0yMjEsMzA2LDQ1LDAsMTMsMTA2OCw3NjMsMTM5LDM0LDAsMjgsLTE4NSw5NDIsODgsMTE5LDAsMTIsLTEyNTQsNDY5LDU5LDYwLDAsMjgsNjAwLC0xMDc4LDIxMSw3MiwwLDE1LDYzNSw4ODcsMTQsODksMCwxMywtMTQzOSwtNTg4LDIyNiwzNSwwLDI4LC03MTUsNDU1LDgyLDg4LDAsMTUsNzM2LC0xMDA2LDI3Myw1MywwLDI4LC01OTcsNzc3LDM2LDg5LDAsMTIsLTEyMjEsLTMxMiwzMDcsNDEsMCwyOCwxMzI5LC0yMDUsMTM5LDExOCwwLDEzLC0xMTk3LDk5MywxMTcsNDcsMCwxMiwtMTI0NCwtMTAzMiw1OSw1NiwwLDI4LC0xODIsNjk4LDM0MCw4OCwwLDE1LDEyNjksLTcyMSw5NCw1OSwwLDEyLC0xMDc4LC0xMDg5LDI1MCw2MiwwLDEzLDg1Myw5MDcsMTEzLDQzLDAsMTUsNjY2LDcxOSwzMDgsODUsMCwyOCwtMTA4OCwtMTE3MSw3NywxMTcsMCwxNSw1ODYsODU0LDIzMyw2NywwLDEyLC0xNDE3LC0yOCw1MCw2NCwwLDEzLDI4MiwtMTExNCwxODEsNDUsMCwyOCwtMTI5Niw5ODIsMjQxLDkwLDAsMjgsLTcxNCwzOTYsMjMyLDk3LDAsMTUsLTEyNzEsLTExNjYsMzEyLDc3LDAsMTIsLTE0NDYsMTU2LDM0Niw0OCwwLDEyLDEyODcsLTY0NiwxMiw0NywwLDEyLC0xMTkxLC0xMTA4LDIzNyw0NSwwLDEzLC02NzYsLTEwNzYsMTc1LDQzLDAsMTMsLTExNzgsNjk5LDEwMiwzMiwwLDI4LDU5Niw1ODgsMjIyLDEwNCwwLDEyLDYzOCw5OTQsMTcxLDQ2LDAsMTMsLTEzNDQsOTQxLDIzNiwzMSwwLDI4LC0xNDQ3LDEwLDY0LDExNywwLDEzLC0xMzY2LC01OTksODAsMzcsMCwxMiwtMTI0NCw2MzUsMTY3LDY0LDAsMTUsLTE3Miw4MzQsMjcxLDY5LDAsMTIsOTcxLDcyNSwxMjUsNDEsMCwxNSwtOTI5LC0xMTY3LDM1Miw3NCwwLDEzLDM0MCw4MTgsMjA1LDM2LDAsMTUsMjE3LDkyMCwxODIsODcsMCwxNSwtMTEzNiw2MDQsMzIwLDg4LDBdfQ', 5],
  ];
  G.PolvMaps.install = S => { for (const [id, name, code, at] of GAME) if (!S.TRACKS.some(t => t.id === id)) { const m = decode(code); m.name = name; S.TRACKS.splice(at, 0, Object.assign(toDef(m, S), { id })); } };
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
    const draft = () => { try { localStorage.setItem('polvareda.borrador', m.pts.length || loose() ? encode(m) : ''); } catch (e) {} };
    const scr = (x, z) => [(x - view.x) * view.s + W / 2, (z - view.z) * view.s + mapH() / 2], wor = (x, y) => [(x - W / 2) / view.s + view.x, (y - mapH() / 2) / view.s + view.z];
    const wide = () => W > H && H < 620, panelH = () => wide() ? 0 : $('edPanel').offsetHeight, mapH = () => H - panelH();

    let head = false; // seleccionado el punto de comienzo (y no el final de la pieza sel)
    const loose = () => !!m.pieces && m.pieces.length > 0 && !m.pts.length; // trazado por piezas sin cerrar
    let moving = false; // en mitad de un gesto: el cierre conserva su forma
    function rebuild() {
      if (m.pieces && !solve(m, S, moving)) m.pts = [];
      T = null; info = { bad: [], msg: [] };
      if (m.pts.length >= 6 && lengthOf(m.pts) > 120) { T = S.buildTrack(toDef(m, S)); info = check(T, m); }
      else info.msg = [m.pts.length ? 'Es muy corto: dibújalo más grande.' : m.pieces ? 'Toca el mapa donde quieras la salida.' : 'Dibuja el circuito con el dedo, de una sola pasada.'];
      const first = loose(); if (first) info.msg = [m.pieces.length === 1 ? 'Toca un extremo y añade una pieza.' : 'Abierto: une el final con el inicio.'];
      $('edMsg').innerHTML = info.msg.slice(0, 2).map(t => '<div' + (m.pts.length && !first ? '' : ' class="ok"') + '>' + t + '</div>').join('') || (T ? '<div class="ok">Vuelta de unos ' + Math.round(T.N / 18) + ' s</div>' : '');
      $('edTest').disabled = $('edSave').disabled = !T && !loose(); $('edUndo').disabled = !hist.length; draw();
    }
    const change = () => { rebuild(); draft(); };
    const draw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };
    const hex = n => '#' + n.toString(16).padStart(6, '0');
    function path(a, b, lat) { let l; g.beginPath(); for (let i = a; i <= b; i++) { const k = ((i % T.N) + T.N) % T.N, p = scr(T.x[k] + T.nx[k] * (l = lat ? lat(k) : 0), T.z[k] + T.nz[k] * l); i === a ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]); } }
    function runs(f) { const out = []; let a = -1; for (let i = 0; i <= T.N; i++) { const on = i < T.N && f(i); if (on && a < 0) a = i; if (!on && a >= 0) { out.push([a, i]); a = -1; } } return out; }
    const trace = p => { g.beginPath(); p.forEach((q, i) => { const a = scr(q[0], q[1]); i ? g.lineTo(a[0], a[1]) : g.moveTo(a[0], a[1]); }); };
    // calzada (h = 6,5) y muro (h = 11,5) con los ángulos en pico. Fuera de ellos, un trazo; en ellos, el polígono de sus bordes
    const HALF = 6.5, WALL = 11.5;
    function poly(p) { g.beginPath(); p.forEach((q, i) => { const a = scr(q[0], q[1]); i ? g.lineTo(a[0], a[1]) : g.moveTo(a[0], a[1]); }); g.closePath(); g.fill(); }
    function layer(a, b, h, e, col) {
      const P = h === HALF ? T.roadP : T.wallP, Q = h === HALF ? T.roadM : T.wallM, at = i => ((i % T.N) + T.N) % T.N; g.strokeStyle = g.fillStyle = col; g.lineWidth = 2 * (h + e) * view.s;
      for (let i = a; i < b;) {
        const c = T.corner[at(i)]; let j = i; while (j < b && T.corner[at(j)] === c) j++;
        if (!c) { path(Math.max(a, i - 1), Math.min(b, j)); g.stroke(); }
        else { const L = [], M = [], cap = (v, s) => c === s ? Math.min(v, 8.8) : v; for (let k = i - 1; k <= j; k++) { const n = at(k), l = cap(P[n] + e, 1), r = cap(Q[n] + e, 2); L.push([T.x[n] + T.nx[n] * l, T.z[n] + T.nz[n] * l]); M.unshift([T.x[n] - T.nx[n] * r, T.z[n] - T.nz[n] * r]); } poly(L.concat(M));
          if (h + e > 8.8) for (let k = i - 1; k < j; k++) { const w = c === 1 ? 1 : -1, p = (q, l) => [T.x[q] + T.nx[q] * l * w, T.z[q] + T.nz[q] * l * w], u = at(k), v = at(k + 2); poly([p(u, 6), p(u, h + e), p(v, h + e), p(v, 6)]); } }
        i = j;
      }
    }
    // lo mismo para el trazado aún abierto, directamente con las piezas
    function openLayer(h, e, col) {
      const J = joints(m); g.strokeStyle = g.fillStyle = col; g.lineWidth = 2 * (h + e) * view.s;
      m.pieces.forEach((q, i) => {
        const o = J[i], z = J[i + 1]; if (q.t !== 'A') { trace(m.line.filter(p => p[2] === i).concat([z])); g.stroke(); return; }
        const s = q.s, v = advance(o, q, 0.5), [to, ti] = S.cornerLat(h, HALF, q.a), p = (c, l) => [c[0] - Math.sin(c[2]) * l * s, c[1] + Math.cos(c[2]) * l * s], inn = Math.min(8.8, h + e); // + hacia dentro
        poly([p(o, -h - e), p(v, -to - e), p(z, -h - e), p(z, inn), p(v, Math.min(8.8, ti + e)), p(o, inn)]);
      });
    }
    function road(a, b) {
      const th = api.THEMES[m.theme];
      layer(a, b, WALL, 0.3, hex(th.wallA)); layer(a, b, WALL, -0.2, hex(th.shoulder)); layer(a, b, HALF, 0, '#efece2'); layer(a, b, HALF, -0.4, hex(th.road));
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
        for (const [a, b] of runs(i => T.mud[i])) { layer(a, b, HALF, 0.25, '#5b3b22'); }
        if (m.theme === 'circuit' || m.theme === 'dunes') for (const sd of [1, -1]) for (const [a, b] of runs(i => T.kerb[i] === sd)) { path(a, b, i => sd * ((sd > 0 ? T.roadP : T.roadM)[i] + 0.7)); g.lineWidth = 1.6 * s; g.strokeStyle = '#f4f4f4'; g.stroke(); g.setLineDash([2 * s, 2 * s]); g.strokeStyle = '#d8202a'; g.stroke(); g.setLineDash([]); }
        for (const [a, b] of runs(i => T.over[i])) road(a - 3, b + 3);
        for (const [a, b] of runs(i => T.air[i])) { path(a, b); g.lineWidth = 23.6 * s; g.strokeStyle = hex(th.ground); g.stroke(); g.lineWidth = 13 * s; g.strokeStyle = 'rgba(255,184,0,.35)'; g.stroke(); }
        if (T.piles.length) { // montón de contenedores: solo el ancho de la calzada, sin arcén
          for (const [a, b] of runs(i => T.stack[i] || T.air[i])) { path(a, b); g.lineWidth = 23.8 * s; g.strokeStyle = hex(th.floor || th.ground); g.stroke(); }
          for (const [k, c] of [[1, '#8f969c'], [2, '#1f63c4']]) for (const [a, b] of runs(i => T.stack[i] === k)) { path(a, b); g.lineWidth = 13 * s; g.strokeStyle = c; g.stroke(); }
        }
        for (const [x, z] of m.jumps) { const i = S.nearest(T, x, z, -1).i; for (const d of [-20, -16, -12]) { const k = (i + d + T.N) % T.N; chevron(T.x[k], T.z[k], T.tx[k], T.tz[k], '#ffb800', 4); } }
        for (const [a, b] of runs(i => info.bad[i])) { path(a, b); g.lineWidth = 5 * s; g.strokeStyle = 'rgba(255,40,40,.75)'; g.stroke(); }
        // salida y sentido
        g.save(); const p = scr(T.x[0], T.z[0]); g.translate(p[0], p[1]); g.rotate(Math.atan2(T.tz[0], T.tx[0])); const c = 13 / 8 * s;
        for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#111' : '#fff'; g.fillRect((j - 1) * c, (i - 4) * c, c + 0.5, c + 0.5); } g.restore();
        for (let i = 14; i < T.N; i += 60) if (!T.air[i]) chevron(T.x[i], T.z[i], T.tx[i], T.tz[i], 'rgba(255,255,255,.55)', 2.4);
      }
      if (loose() && m.line) {
        openLayer(WALL, 0.3, hex(th.wallA)); openLayer(WALL, -0.2, hex(th.shoulder)); openLayer(HALF, 0, '#efece2'); openLayer(HALF, -0.4, hex(th.road));
        const J = joints(m), k = startPiece(m); if (k >= 0) { const q = m.pieces[k], o = advance(J[k], q, Math.max(0.5, 1 - 16 / q.l)), p = scr(o[0], o[1]), c = 13 / 8 * s; g.save(); g.translate(p[0], p[1]); g.rotate(o[2]); for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#111' : '#fff'; g.fillRect((j - 1) * c, (i - 4) * c, c + 0.5, c + 0.5); } g.restore(); }
        m.pieces.forEach((q, i) => { const o = advance(J[i], q, 0.25); chevron(o[0], o[1], Math.cos(o[2]), Math.sin(o[2]), 'rgba(255,255,255,.55)', 2.4); });
      }
      m.deco.forEach((q, i) => sprite(q, 1, i === sel && tab === 'deco')); if (ghost) sprite(ghost, 0.75, true);
      if (tab === 'zone' && T) for (const z of m.mud.map((q, i) => [q, 'mud', i]).concat(m.jumps.map((q, i) => [q, 'jump', i]))) { const n = S.nearest(T, z[0][0], z[0][1], -1).i, p = scr(T.x[n], T.z[n]), on = zsel && zsel[0] === z[1] && zsel[1] === z[2]; g.beginPath(); g.arc(p[0], p[1], on ? 15 : 12, 0, 7); g.fillStyle = z[1] === 'mud' ? '#8a5a34' : '#ff6a1a'; g.fill(); g.lineWidth = on ? 4 : 2; g.strokeStyle = '#fff'; g.stroke(); }
      if (tab === 'draw' && tool === 'move') m.pts.forEach((q, i) => { const p = scr(q[0], q[1]); g.beginPath(); g.arc(p[0], p[1], i === sel ? 12 : 7, 0, 7); g.fillStyle = i === sel ? '#ff6a1a' : i ? '#fff' : '#ffb800'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#20222d'; g.stroke(); });
      if (tab === 'draw' && m.pieces && m.pieces.length && m.line) {
        const seg = i => { g.beginPath(); let on = false; for (const q of m.line) if (q[2] === i) { const p = scr(q[0], q[1]); on ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); on = true; } if (i >= 0) { const p = scr(...J[i + 1]); g.lineTo(p[0], p[1]); } }, J = joints(m);
        g.setLineDash([9, 8]); seg(-1); g.lineWidth = sel === -2 ? 6 : 3; g.strokeStyle = sel === -2 ? '#ff6a1a' : 'rgba(255,255,255,.75)'; g.stroke(); g.setLineDash([]);
        const at = target();
        const q = m.pieces[sel];
        if (q) {
          seg(sel); g.lineCap = 'round'; g.lineWidth = 12 * s; g.strokeStyle = 'rgba(255,106,26,.45)'; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#ff6a1a'; g.stroke(); g.lineCap = 'butt';
          const mid = advance(J[sel], q, 0.5), p = scr(mid[0], mid[1]), tx = q.t === 'R' ? Math.round(q.l) + ' m' : Math.round(q.a) + '°' + (q.t === 'C' ? ' · radio ' + Math.round(q.r) : ''); g.font = '800 14px Rubik, sans-serif'; const w = g.measureText(tx).width + 14; g.fillStyle = 'rgba(20,22,30,.88)'; g.fillRect(p[0] - w / 2, p[1] - 12, w, 24); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tx, p[0], p[1] + 1);
        }
        // puntos de unión: el elegido, en naranja, es donde se añade la siguiente pieza
        J.forEach((o, i) => { const p = scr(o[0], o[1]), on = i === at; g.beginPath(); g.arc(p[0], p[1], on ? 13 : 8, 0, 7); g.fillStyle = on ? '#ff6a1a' : '#fff'; g.fill(); g.lineWidth = on ? 3 : 2; g.strokeStyle = on ? '#fff' : '#20222d'; g.stroke(); });
      }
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
      if (tab === 'draw' && m.pieces) {
        let dirRow = ''; const q = m.pieces[sel], par = (k, name, unit, st) => { const L = k === 'l' && sel === startPiece(m) ? [START, LIMITS.l[1]] : LIMITS[q.t === 'A' ? 'aA' : k]; return '<div class="edPar"><span>' + name + '</span><button data-do="step:' + k + ':-' + st + '" aria-label="Menos">−</button><input type="range" data-par="' + k + '" min="' + L[0] + '" max="' + L[1] + '" step="1" value="' + Math.round(q[k]) + '" aria-label="' + name + '"><button data-do="step:' + k + ':' + st + '" aria-label="Más">+</button><b data-val="' + k + '">' + Math.round(q[k]) + unit + '</b></div>'; };
        if (q && q.t === 'R') { const d = degOf(); dirRow = '<div class="edPar"><span>Giro</span><button data-do="step:dir:-5" aria-label="Menos">−</button><input type="range" data-par="dir" min="0" max="359" step="1" value="' + d + '" aria-label="Giro"><button data-do="step:dir:5" aria-label="Más">+</button><b data-val="dir">' + d + '°</b></div>'; }
        const ico = d => '<svg viewBox="0 0 24 18" width="26" height="20"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg> ';
        h = '<div class="edRow edAdd">' + btn('piece:R', ico('M2 9H22') + 'Recta') + btn('piece:A', ico('M2 15H12L20 3') + 'Ángulo') + btn('piece:C', ico('M2 15C14 15 20 11 21 2') + 'Curva') + '</div>';
        if (q) {
          h += q.t === 'R' ? par('l', 'Largo', ' m', 5) + dirRow : par('a', 'Ángulo', '°', 5) + (q.t === 'C' ? par('r', 'Radio', ' m', 2) : '');
          h += '<div class="edRow">' + (q.t === 'R' ? btn('level:0', '─ Horizontal') + btn('level:1', '│ Vertical') + (m.pieces.length > 1 ? btn('flag', '🏁 Salida aquí', startPiece(m) === sel) : '') : btn('side:-1', '↰ Izq.', q.s < 0) + btn('side:1', 'Der. ↱', q.s > 0) + (q.t === 'A' ? [45, 90, 120] : [90, 180, 270]).map(v => btn('ang:' + v, v + '°', Math.round(q.a) === v)).join('')) + '</div><div class="edRow">' + btn('delq', '🗑 Borrar pieza') + btn('new', 'Borrar todo') + (loose() && m.pieces.length > 1 ? btn('shut', '⟲ Cerrar') : '') + '</div>';
        } else if (sel === -2) h += '<p>Este tramo une el final con el comienzo y se adapta a tus piezas.</p><div class="edRow">' + (m.open ? '' : btn('shape', '↻ Otra forma') + btn('unshut', 'Quitar este tramo')) + '</div>';
        else if (!m.pieces.length) h += '<p>Toca el mapa para poner la salida. Sin levantar el dedo, arrastra para orientar la recta.</p>';
        else h += '<p>Toca un punto para añadir ahí una pieza, o toca una pieza para cambiarla. Los puntos se arrastran.</p>';
        if (!q) h += '<div class="edRow">' + btn('hand', '✏️ Pasar a mano alzada') + (m.pieces.length ? btn('new', '🗑 Borrar todo') : '') + (loose() && m.pieces.length > 1 ? btn('shut', '⟲ Cerrar circuito') : '') + '</div>';
      } else if (tab === 'draw') {
        h = '<div class="edRow">' + btn('bypiece', '▟ Por piezas') + btn('pen', '✏️ Dibujar', tool === 'pen') + btn('move', '✥ Ajustar', tool === 'move') + btn('soft', 'Suavizar') + btn('flip', 'Cambiar sentido') + (m.pts.length ? btn('new', '🗑 Borrar todo') : '') + '</div>';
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
    const target = () => sel < 0 ? m.pieces.length : head ? 0 : sel + 1; // punto de unión donde se añade
    const degOf = () => Math.round(M2(joints(m)[sel][2]) * 180 / Math.PI) % 360;
    // gira el circuito entero alrededor del centro de la recta elegida
    function turnTo(deg) {
      const J = joints(m), da = deg * Math.PI / 180 - J[sel][2], c = advance(J[sel], m.pieces[sel], 0.5), C = Math.cos(da), D = Math.sin(da), rot = (x, z) => [c[0] + (x - c[0]) * C - (z - c[1]) * D, c[1] + (x - c[0]) * D + (z - c[1]) * C];
      m.org = [...rot(m.org[0], m.org[1]), M2(m.org[2] + da)]; for (const q of m.mud.concat(m.jumps)) [q[0], q[1]] = rot(q[0], q[1]); for (const q of m.deco) { [q.x, q.z] = rot(q.x, q.z); q.a = (q.a - da) % (2 * Math.PI); }
    }
    const turned = v => { const q = m.pieces[sel]; q.a = lim(q.t, 'a', v); };
    const ACT = {
piece(t) {
        if (m.pieces.length >= 80) return api.toast('No caben más piezas'); push();
        if (!m.pieces.length) { m.org = [view.x - START / 2, view.z, 0]; m.st = 0; m.pieces = [{ t: 'R', l: START }]; head = false; if (t === 'R') { sel = 0; change(); return; } }
        const i = target(), near = m.pieces[i ? i - 1 : 0], q = t === 'R' ? { t, l: 50 } : t === 'A' ? { t, a: 90, s: near.s || 1 } : { t, a: 90, r: 25, s: near.s || 1 };
        if (head) { const o = advance([m.org[0], m.org[1], m.org[2] + Math.PI], q.s ? { ...q, s: -q.s } : q); m.org = [o[0], o[1], M2(o[2] + Math.PI)]; } // por delante del comienzo, sin mover el resto
        m.pieces.splice(i, 0, q); if (m.st >= i) m.st++; sel = i; change(); seeEnd();
      },
      level(v) { push(); const d = degOf(), b = +v * 90; turnTo(Math.abs(((d - b + 540) % 360) - 180) <= 90 ? b : b + 180); change(); },
      shut() { push(); m.open = false; m.cl = null; sel = -2; head = false; if (!closeBest(m, S)) { m.open = true; m.pts = []; sel = -1; api.toast('Desde aquí no se puede unir: añade otra pieza'); } change(); fit(); },
      unshut() { push(); m.open = true; m.cl = null; sel = -1; change(); },
      step(k, d) { push(); if (k === 'dir') { turnTo(degOf() + +d); return change(); } const q = m.pieces[sel]; q[k] = lim(q.t, k, Math.round(q[k]) + +d); change(); },
      side(s) { push(); m.pieces[sel].s = +s; change(); }, ang(v) { push(); turned(+v); change(); }, flag() { push(); m.st = sel; change(); },
      delq() { push(); if (head || !sel) m.org = joints(m)[1]; m.pieces.splice(sel, 1); if (m.st >= sel && m.st) m.st--; sel = Math.min(sel, m.pieces.length - 1); head = false; change(); },
      shape() { push(); const L = closeBest(m, S, true), i = m.cl ? L.findIndex(c => c[0] === m.cl[0] && c[1] === m.cl[1]) : -1; if (L.length) m.cl = [...L[(i + 1) % L.length], 1]; change(); },
      hand() { if (loose() && m.pieces.length > 1) return api.toast('Primero cierra el circuito'); push(); if (loose()) m.pieces = []; m.pts = m.pts.length ? resample(m.pts, 20) : []; m.pieces = null; sel = -1; tool = m.pts.length ? 'move' : 'pen'; change(); },
      bypiece() { push(); const n = m.pts.length; Object.assign(m, { pieces: [], open: true, pts: [], st: 0, cl: null, mud: [], jumps: [], br: [], s0: null }); sel = -1; tool = ''; change(); home(); if (n) api.toast('Empiezas uno nuevo por piezas. Para volver al anterior, dale a deshacer ↶'); },
      pen() { tool = 'pen'; sel = -1; }, move() { tool = 'move'; sel = -1; },
      soft() { if (!m.pts.length) return; push(); const old = m.pts; m.pts = relax(m.pts.map((q, i, p) => { const a = p[(i - 1 + p.length) % p.length], b = p[(i + 1) % p.length]; return [q[0] + ((a[0] + b[0]) / 2 - q[0]) * 0.35, q[1] + ((a[1] + b[1]) / 2 - q[1]) * 0.35]; }), 11).map((q, i) => old[i][2] ? old[i] : q); change(); },
      flip() { if (!m.pts.length || m.pieces) return; push(); m.pts = [m.pts[0], ...m.pts.slice(1).reverse()]; sel = -1; change(); },
      start() { push(); m.s0 = null; m.pts = m.pts.slice(sel).concat(m.pts.slice(0, sel)); sel = 0; change(); },
      addp() { if (m.pts.length >= 160) return; push(); const a = m.pts[sel], b = m.pts[(sel + 1) % m.pts.length]; m.pts.splice(sel + 1, 0, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); sel++; change(); },
      delp() { if (m.pts.length <= 7) return api.toast('Hacen falta al menos 7 puntos'); push(); m.pts.splice(sel, 1); sel = -1; change(); },
      mud() { tool = tool === 'mud' ? '' : 'mud'; zsel = null; }, jump() { tool = tool === 'jump' ? '' : 'jump'; zsel = null; },
      delz() { push(); (zsel[0] === 'mud' ? m.mud : m.jumps).splice(zsel[1], 1); zsel = null; change(); },
      col() { push(); const q = m.deco[sel]; q.c = (q.c + 1) % K[q.k][7]; change(); }, deld() { push(); m.deco.splice(sel, 1); sel = -1; change(); },
      dup() { if (m.deco.length >= MAX_DECO) return api.toast('Has llegado al máximo de elementos'); push(); const q = Object.assign({}, m.deco[sel]), f = foot(q); q.x += Math.cos(q.a) * (f[0] + 0.6); q.z -= Math.sin(q.a) * (f[0] + 0.6); m.deco.push(q); sel = m.deco.length - 1; change(); },
      auto() { if (!T) return api.toast(m.pieces ? 'Primero cierra el circuito' : 'Primero dibuja el circuito'); push(); m.deco = autoDeco(m, S, 1 + Math.floor(Math.random() * 1e6)); sel = -1; change(); api.toast('Decorado puesto. Si no te gusta, dale a deshacer ↶'); },
      sea() { push(); m.sea = !m.sea; change(); if (m.sea) fit(); },
      copy() { const c = encode(m); const ok = () => api.toast('Código copiado'); const show = () => ask('Copia este código', c, null); try { navigator.clipboard.writeText(c).then(ok, show); } catch (e) { show(); } },
      paste() { ask('Pega aquí el código', '', t => { const n = decode(t); if (!n) { api.toast('Ese código no es válido'); return false; } push(); if (api.has(n.id)) n.id = rid(); m = n; sel = -1; zsel = null; change(); fit(); panel(); return true; }); },
      new() { push(); const saved = api.has(m.id), theme = m.theme; m = starter(); m.theme = theme; sel = -1; zsel = null; tab = 'draw'; tool = ''; change(); home(); api.toast(saved ? 'Mapa vacío. El circuito guardado sigue en tu lista.' : 'Mapa vacío. Si te arrepientes, dale a deshacer ↶'); },
      del() { ask('¿Borrar «' + m.name + '»?', null, () => { api.remove(m.id); m = blank(); hist = []; draft(); close(); return true; }, 'Borrar'); },
    };
    // cuadro propio: los avisos del navegador no funcionan dentro de Claude
    function ask(title, text, ok, label) {
      const d = document.createElement('div'); d.className = 'modal'; d.style.zIndex = 40; d.innerHTML = '<div class="card" style="max-width:440px"><h2 style="font-size:26px"></h2>' + (text === null ? '' : '<textarea id="edTxt" rows="5"></textarea>') + '<div class="row">' + (ok ? '<button class="pri" data-ok>' + (label || 'Aceptar') + '</button>' : '') + '<button data-no>Cerrar</button></div></div>';
      d.querySelector('h2').textContent = title; const x = d.querySelector('textarea'); if (x) x.value = text; document.body.appendChild(d); if (x) { x.focus(); if (text) x.select(); }
      d.onclick = e => { if (e.target.closest('[data-no]')) d.remove(); else if (e.target.closest('[data-ok]') && ok(x ? x.value : '')) d.remove(); };
    }
    root.addEventListener('click', e => {
      const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; sel = -1; zsel = null; tool = tab === 'draw' && !m.pieces ? (m.pts.length ? 'move' : 'pen') : ''; panel(); draw(); return; }
      const b = e.target.closest('[data-do]'); if (!b) return; const [a, v, v2] = b.dataset.do.split(':');
      if (a === 'cat') group = v; else if (a === 'theme') { push(); m.theme = v; if (v === 'port' && !m.sea) m.sea = true; group = { meadow: 'campo', circuit: 'carreras', dunes: 'desierto', desert: 'desierto', port: 'puerto' }[v]; change(); } else ACT[a](v, v2);
      if (root.classList.contains('hidden')) return; panel(); draw();
    });
    let slide = null; // deshacer: una sola entrada por cada gesto con un deslizador
    root.addEventListener('input', e => { const t = e.target, q = m.deco[sel]; if (slide !== t) { push(); slide = t; }
      if (t.dataset.par === 'dir') { turnTo(+t.value); $('edBody').querySelector('[data-val=dir]').textContent = t.value + '°'; moving = true; rebuild(); moving = false; return; }
      if (t.dataset.par) { const w = m.pieces[sel], k = t.dataset.par; w[k] = lim(w.t, k, t.value); $('edBody').querySelector('[data-val=' + k + ']').textContent = t.value + (k === 'a' ? '°' : ' m'); moving = true; rebuild(); moving = false; return; }
      if (t.id === 'edRot') q.a = t.value * Math.PI / 180; else if (t.id === 'edSize') q.s = +t.value; else if (t.id === 'edLen') m.mud[zsel[1]][2] = +t.value; else if (t.id === 'edLaps') { m.laps = +t.value; $('edLapN').textContent = m.laps; } else if (t.id === 'edName') m.name = t.value.trim().slice(0, 18) || 'Mi circuito'; else return;
      if (t.id === 'edRot' || t.id === 'edSize') draw(); else change(); });
    root.addEventListener('change', e => { slide = null; change(); if (e.target.dataset.par) panel(); });
    $('edUndo').onclick = () => { if (!hist.length) return; m = JSON.parse(hist.pop()); sel = -1; zsel = null; slide = null; if (tab === 'draw') tool = m.pieces ? '' : m.pts.length ? tool || 'move' : 'pen'; change(); panel(); };
    $('edBack').onclick = () => { if (loose() && dirty && api.has(m.id)) return ask('El circuito está abierto y no se puede guardar', null, () => { close(); return true; }, 'Salir sin guardar'); if (!m.pts.length) { draft(); return close(); } if (dirty && T) ask('Hay cambios sin guardar', null, () => { store(); close(); return true; }, 'Guardar y salir'), addLeave(); else close(); };
    function addLeave() { const r = document.querySelector('.modal:last-of-type .row'); if (!r) return; const b = document.createElement('button'); b.textContent = 'Salir sin guardar'; b.onclick = e => { e.stopPropagation(); r.closest('.modal').remove(); close(); }; r.insertBefore(b, r.lastChild); r.lastChild.textContent = 'Seguir'; }
    function store() { const ok = api.save(JSON.parse(snap())); if (ok) dirty = false; return ok; }
    const shutFirst = () => { if (loose()) api.toast('Primero cierra el circuito'); };
    $('edSave').onclick = () => { if (!T) return shutFirst(); if (store()) { api.toast('Guardado en tu lista de circuitos'); panel(); } };
    $('edTest').onclick = () => { if (!T) return shutFirst(); root.classList.add('hidden'); api.test(toDef(m, S)); };
    const zoom = (f, x, y) => { const a = wor(x, y); view.s = Math.max(0.35, Math.min(14, view.s * f)); const b = wor(x, y); view.x += a[0] - b[0]; view.z += a[1] - b[1]; draw(); };
    $('edIn').onclick = () => zoom(1.4, W / 2, mapH() / 2); $('edOut').onclick = () => zoom(1 / 1.4, W / 2, mapH() / 2); $('edFit').onclick = () => fit();
    function fit() { const all = loose() ? m.line : m.pts; if (!all.length) return; const xs = all.map(p => p[0]), zs = all.map(p => p[1]), a = Math.min(...xs) - 22, b = Math.max(...xs) + 22, c = Math.min(...zs) - (m.sea ? 52 : 22), d = Math.max(...zs) + 22; const top = 95, hh = mapH() - top; const side = 56; /* botones de zoom */ view.s = Math.min((W - side) / (b - a), hh / (d - c), Math.min(W, mapH()) / 150); view.x = (a + b) / 2 + side / 2 / view.s; view.z = (c + d) / 2 - top / 2 / view.s; draw(); }
    function home() { view = { x: 0, z: 0, s: Math.min(W, mapH()) / 200 }; draw(); }
    // si el final de la pieza queda fuera de la vista, encuadra todo
    function seeEnd() { const p = scr(...joints(m)[target()]); if (p[0] < 30 || p[0] > W - 60 || p[1] < 110 || p[1] > mapH() - 30) fit(); }
    function size() { W = root.clientWidth || innerWidth; H = root.clientHeight || innerHeight; if (wide()) W -= $('edPanel').offsetWidth; const d = devicePixelRatio; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); cv.style.width = W + 'px'; cv.style.height = H + 'px'; } draw(); }
    addEventListener('resize', () => { if (!root.classList.contains('hidden')) size(); });

    // ---- gestos en el mapa ----
    const P = new Map(); let act = null;
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    function hitDeco(w) { let b = -1, bd = 1e9; m.deco.forEach((q, i) => { const f = foot(q), c = Math.cos(q.a), s = Math.sin(q.a), dx = w[0] - q.x, dz = w[1] - q.z, u = dx * c - dz * s, v = dx * s + dz * c, pad = 9 / view.s, ex = Math.abs(u) - f[0] / 2, ez = Math.abs(v) - f[1] / 2; if (ex < pad && ez < pad) { const d = Math.max(ex, ez, 0) * 50 + f[0] * f[1] * 0.01 + Math.hypot(dx, dz) * 0.1 - (i === sel ? 5 : 0); if (d < bd) { bd = d; b = i; } } }); return b; }
    cv.addEventListener('pointerdown', e => {
      e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} const p = pos(e); P.set(e.pointerId, p); if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      if (P.size === 2) { moving = false; if (act && act.undo) { m = JSON.parse(hist.pop()); if (m.pieces && !m.pieces[sel]) sel = -1; change(); panel(); } stroke = null; const [a, b] = [...P.values()]; act = { t: 'pinch', d: Math.hypot(a[0] - b[0], a[1] - b[1]), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; draw(); return; }
      if (P.size > 2) return; const w = wor(...p);
      if (tab === 'draw' && tool === 'pen') { stroke = [w]; act = { t: 'pen' }; }
      else if (tab === 'draw' && m.pieces && !m.pieces.length) { // mapa vacío: aquí empieza la recta de salida
        push(); m.org = [w[0], w[1], 0]; m.st = 0; m.pieces = [{ t: 'R', l: START }]; sel = 0; head = false; act = { t: 'end', o: m.org.slice(), off: [0, 0], undo: true, wait: p }; change(); panel();
      }
      else if (tab === 'draw' && m.pieces) {
        const J = joints(m), near = o => { const s = scr(o[0], o[1]); return Math.hypot(s[0] - p[0], s[1] - p[1]); }, old = sel;
        let k = -1, kd = 28; J.forEach((o, i) => { const d = near(o) - (i === target() && sel >= 0 ? 6 : 0); if (d < kd) { kd = d; k = i; } });
        if (k >= 0) { // un punto: queda elegido y al arrastrarlo cambia su pieza
          head = !k; sel = k ? k - 1 : 0; const o = J[head ? 1 : k - 1]; act = { t: 'end', rev: head, o: head ? [o[0], o[1], o[2] + Math.PI] : o, off: [J[k][0] - w[0], J[k][1] - w[1]], wait: p }; panel();
        }
        else { let b = null, bd = Math.max(9, 16 / view.s); for (const q of m.line || []) { const d = Math.hypot(q[0] - w[0], q[1] - w[1]); if (d < bd) { bd = d; b = q[2]; } } sel = b === null ? -1 : b === -1 ? -2 : b; head = false; act = { t: 'pan', p }; if (sel !== old) panel(); }
      }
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
      if (act.wait) { if (Math.hypot(p[0] - act.wait[0], p[1] - act.wait[1]) < (act.undo ? 24 : 7)) return; act.wait = null; }
      if (!act.undo) { if (Math.hypot(p[0] - old[0], p[1] - old[1]) < 0.5) return; push(); act.undo = true; }
      if (act.t === 'end') {
        const x = w[0] + act.off[0], z = w[1] + act.off[1], o = act.o, real = m.pieces[sel], q = act.rev && real.s ? { ...real, s: -real.s } : real;
        if (q.t === 'R') { const dx = x - o[0], dz = z - o[1]; if (act.rev ? m.pieces.length === 1 : !sel) { let g = Math.atan2(dz, dx); const st = Math.PI / 12, n = Math.round(g / st) * st; if (Math.abs(g - n) < 0.06) g = n; o[2] = g; if (!act.rev) m.org[2] = g; q.l = lim('R', 'l', Math.hypot(dx, dz)); } else q.l = lim('R', 'l', dx * Math.cos(o[2]) + dz * Math.sin(o[2])); if (sel === startPiece(m)) q.l = Math.max(START, q.l); }
        else if (q.t === 'A') { let g = (Math.atan2(z - o[1], x - o[0]) - o[2]) * 180 / Math.PI; g = ((g + 540) % 360) - 180; if (Math.abs(g) > 3) { q.s = g < 0 ? -1 : 1; let v = Math.min(150, Math.abs(g) * 2); const n = Math.round(v / 15) * 15; if (Math.abs(v - n) < 3) v = n; q.a = lim('A', 'a', v); } }
        else { const f = -Math.sin(o[2]) * (x - o[0]) + Math.cos(o[2]) * (z - o[1]), u = Math.cos(o[2]) * (x - o[0]) + Math.sin(o[2]) * (z - o[1]), d2 = f * f + u * u; if (Math.abs(f) > 1.5) { // círculo tangente al comienzo que pasa por el dedo
          const s = f < 0 ? -1 : 1, r = d2 / (2 * Math.abs(f)); q.s = s; q.r = lim('C', 'r', r); let v = M2(Math.atan2(u, r - Math.abs(f))) * 180 / Math.PI; const n = Math.round(v / 15) * 15; if (Math.abs(v - n) < 3) v = n; q.a = lim('C', 'a', v); } }
        if (act.rev) { if (real.s) Object.assign(real, q, { s: -q.s }); const b = advance(o, q); m.org = [b[0], b[1], M2(b[2] + Math.PI)]; } // se mueve el comienzo y el resto queda quieto
        moving = true; if (!act.r) act.r = requestAnimationFrame(() => { if (act) act.r = 0; rebuild(); });
        for (const k of ['l', 'a', 'r']) { const b = $('edBody').querySelector('[data-val=' + k + ']'); if (b) { b.textContent = Math.round(q[k]) + (k === 'a' ? '°' : ' m'); $('edBody').querySelector('[data-par=' + k + ']').value = q[k]; } }
        const bd = $('edBody').querySelector('[data-val=dir]'); if (bd) { const d = degOf(); bd.textContent = d + '°'; $('edBody').querySelector('[data-par=dir]').value = d; }
      } else if (act.t === 'pt') { // los puntos vecinos acompañan un poco, para no hacer picos
        const nx = w[0] + act.off[0], nz = w[1] + act.off[1], dx = nx - m.pts[sel][0], dz = nz - m.pts[sel][1], n = m.pts.length; m.pts[sel][0] = nx; m.pts[sel][1] = nz;
        if (!m.pts[sel][2]) for (const [k, f] of [[1, 0.5], [2, 0.12]]) for (const s of [-k, k]) { const q = m.pts[(sel + s + n) % n]; q[0] += dx * f; q[1] += dz * f; }
        if (!act.r) act.r = requestAnimationFrame(() => { if (act) act.r = 0; rebuild(); }); }
      else if (act.t === 'deco') { m.deco[sel].x = w[0] + act.off[0]; m.deco[sel].z = w[1] + act.off[1]; draw(); }
      else if (act.t === 'zone' && T) { const n = S.nearest(T, w[0], w[1], -1).i, q = (zsel[0] === 'mud' ? m.mud : m.jumps)[zsel[1]]; q[0] = T.x[n]; q[1] = T.z[n]; if (!act.r) act.r = requestAnimationFrame(() => { if (act) act.r = 0; rebuild(); }); }
    });
    const up = e => {
      if (!P.has(e.pointerId)) return; const p = P.get(e.pointerId); P.delete(e.pointerId); const a = act; if (!a) return;
      if (a.t === 'pinch') { if (!P.size) act = null; return; } act = null; if (moving) { moving = false; change(); panel(); return; }
      if (a.t === 'pen') { const s = stroke; stroke = null; if (s && s.length > 8 && lengthOf(s) > 180) { push(); m.pts = fromStroke(s, S); m.mud = []; m.jumps = []; m.br = []; m.s0 = null; tool = 'move'; sel = -1; change(); panel(); } else { draw(); if (s && s.length > 3) api.toast('Dibújalo más grande'); } return; }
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
      open(map) { let d = null; if (!map) try { d = decode(localStorage.getItem('polvareda.borrador') || '', true); } catch (e) {} if (d && api.has(d.id)) d = null; m = map ? JSON.parse(JSON.stringify(map)) : d || starter(); hist = []; dirty = !!d; sel = -1; zsel = null; tab = 'draw'; tool = m.pieces ? '' : m.pts.length ? 'move' : 'pen'; group = { meadow: 'campo', circuit: 'carreras', dunes: 'desierto', desert: 'desierto', port: 'puerto' }[m.theme]; show(); if (m.pts.length || loose()) fit(); else home(); },
      back: show, get map() { return m; },
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
