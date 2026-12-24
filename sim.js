// Polvareda: simulación del juego (sin gráficos). La usa index.html y se puede probar en Node.
(function (G) {
  'use strict';

  // Unidades: 1 unidad ≈ 1 m. El coche mide 3,2 de largo.
  const CFG = {
    carLen: 3.2, carR: 1.3,
    vMax: 19,          // ≈ 6 largos de coche por segundo
    accel: 16, decel: 12,
    steer: 2.0,        // giro del morro (rad/s) con el botón pulsado
    gripSteer: 2.3,    // rapidez con la que la trayectoria sigue al morro al girar (derrape)
    gripFree: 6,       // igual, sin girar (el coche se endereza)
    align: 3.5,        // el morro vuelve hacia la trayectoria al soltar
    driftLoss: 0.13,   // pérdida de velocidad al derrapar a fondo
    offroad: 0.64,     // velocidad punta fuera de la pista
    nitroMul: 1.42, nitroTime: 1.3,
    chargeRate: 0.24,  // segmentos de nitro por segundo de derrape
    driftMin: 0.26,    // ángulo (rad) a partir del cual cuenta como derrape
    shoulder: 5,       // arcén entre el borde de la pista y el muro
    laps: 3,
  };

  // ---------- Utilidades ----------
  const TAU = Math.PI * 2;
  function angDiff(a, b) { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ---------- Pistas ----------
  // Cada pista es un circuito cerrado de puntos de control; se suaviza con una spline Catmull-Rom.
  const PORT = ([px, py]) => [px - 1100, py - 950]; // píxeles del dibujo del puerto → coordenadas de la pista
  const KART = ([px, py]) => [px - 600, py - 450]; // píxeles del plano del karting → coordenadas de la pista
  const TRACKS = [
    {
      id: 'pradera', name: 'Pradera', theme: 'meadow', w: 13, scale: 0.72, seed: 7,
      pts: [[0, 0], [45, -2], [80, -14], [96, -40], [84, -64], [52, -70], [36, -92], [50, -118], [88, -124], [122, -108],
            [134, -76], [152, -44], [150, -6], [126, 26], [92, 32], [64, 44], [34, 62], [-4, 60], [-34, 44], [-42, 16], [-26, 2]],
    },
    {
      id: 'canon', name: 'Cañón', theme: 'desert', w: 13, scale: 0.72, seed: 21,
      pts: [[0, 0], [40, 4], [70, 22], [78, 52], [60, 76], [28, 78], [10, 100], [24, 126], [62, 132], [98, 116], [118, 86],
            [146, 70], [170, 44], [162, 10], [134, -8], [112, -34], [80, -52], [44, -44], [14, -46], [-18, -40], [-34, -16], [-24, 0]],
    },
    {
      id: 'valle', name: 'Valle', theme: 'meadow', w: 13, scale: 0.72, seed: 33,
      pts: [[0, 0], [40, 0], [72, -8], [88, -30], [76, -54], [90, -78], [120, -76], [142, -94], [136, -122], [108, -132],
            [84, -118], [56, -128], [26, -120], [20, -94], [40, -70], [32, -46], [4, -42], [-24, -56], [-52, -42], [-50, -14], [-28, 0]],
    },
    {
      // Trazado dibujado a mano por Josu: coordenadas en píxeles de la foto, giradas para que se lea "INICIO – FIN".
      // bridges/jump se indican por número de punto de control.
      id: 'revirado', name: 'Revirado', theme: 'circuit', kerbs: true, w: 13, scale: 0.15, seed: 51, laps: 2,
      // La recta de salida es más larga que en el dibujo, para que quepa la parrilla detrás de la línea.
      pts: [[700, 912], [620, 912], [535, 905], [490, 880], [457, 820], [453, 740], [460, 660], [472, 590], [455, 545], [425, 485], [365, 405], [320, 320], [295, 235], [310, 150], [365, 119],
        [440, 140], [490, 200], [540, 300], [600, 420], [645, 458], [760, 470], [880, 472], [1000, 474], [1070, 492], [1135, 512], [1230, 532], [1340, 546], [1400, 485], [1385, 390], [1320, 305],
        [1215, 270], [1125, 274], [1082, 322], [1069, 400], [1071, 490], [1074, 580], [1092, 690], [1130, 800], [1168, 890], [1165, 935], [1115, 990], [1078, 1075], [1063, 1200],
        [1052, 1320], [1046, 1450], [1045, 1540], [1062, 1600], [1135, 1690], [1130, 1780], [1095, 1815], [1045, 1880], [1028, 1940], [1038, 2010], [1075, 2065], [1155, 2108],
        [1235, 2080], [1272, 2040], [1298, 1940], [1315, 1790], [1305, 1645], [1230, 1570], [1145, 1495], [1055, 1410], [960, 1322], [860, 1258], [780, 1195], [720, 1140],
        [660, 1128], [610, 1150], [587, 1235], [588, 1330], [592, 1400], [583, 1600], [590, 1670], [650, 1728], [720, 1737], [780, 1720], [825, 1660], [845, 1550], [850, 1365],
        [866, 1225], [876, 1100], [878, 970], [850, 918], [790, 912]].map(([px, py]) => [py - 912, 800 - px]),
      bridges: [34], jump: { from: 61, to: 63, land: 64 },
    },
    {
      // Desierto con dos bucles que se cruzan por un puente y un salto sobre la arena
      id: 'dunas', name: 'Dunas', theme: 'dunes', kerbs: true, w: 13, scale: 1, seed: 77, laps: 2,
      pts: [[0, 100], [40, 100], [78, 99], [104, 86], [112, 58], [112, 30], [112, 1], [112, -30], [127, -57], [154, -54], [164, -26], [146, -3], [112, 1], [78, 4], [50, -8], [40, -34], [24, -58], [-2, -68], [-28, -69], [-60, -76],
        [-86, -66], [-94, -38], [-91, -12], [-90, 14], [-106, 37], [-136, 35], [-149, 8], [-129, -13], [-91, -13], [-54, -13], [-28, -3], [-24, 22], [-46, 36], [-74, 48], [-90, 72], [-78, 95], [-52, 100]],
      bridges: [6, 28], jump: { from: 17, to: 18 },
    },
    {
      // Trazado dibujado por Josu. stack: montón de contenedores al que se sube y desde el que se salta (labio, aterrizaje);
      // mud: tramo de barro; blocks: contenedores fijos [x, y, ángulo]; water: orilla del mar (el agua queda al norte).
      id: 'puerto', name: 'Puerto', theme: 'port', w: 13, scale: 0.137, seed: 91, laps: 3, clean: true,
      pts: [[1360, 1216], [1250, 1160], [1155, 1110], [1114, 1055], [1099, 990], [1074, 944], [1015, 931], [900, 945], [795, 957], [735, 940], [680, 904], [560, 828], [440, 752], [355, 732], [280, 758], [250, 820], [270, 875], [330, 912], [450, 980], [585, 1058],
        [638, 1105], [642, 1165], [598, 1218], [490, 1290], [388, 1364], [355, 1420], [375, 1482], [430, 1522], [500, 1528], [560, 1502], [640, 1447], [700, 1415], [750, 1424], [800, 1446], [848, 1430], [915, 1376], [960, 1326], [971, 1265], [970, 1180], [970, 1100], [970, 1021],
        [969, 846], [963, 755], [955, 680], [975, 615], [1030, 577], [1140, 558], [1280, 541], [1390, 532], [1450, 514], [1505, 490], [1580, 487], [1700, 487], [1860, 486], [1955, 510], [2015, 570], [2027, 640], [1995, 715], [1920, 762], [1800, 790], [1690, 815],
        [1620, 858], [1588, 930], [1578, 1020], [1579, 1110], [1583, 1185], [1579, 1250], [1547, 1297], [1490, 1290], [1430, 1254]].map(PORT),
      stack: { from: 40, to: 41 }, mud: { from: 63, to: 66 },
      blocks: [[440, 815, 0.56], [1391, 493, -0.08], [1532, 541, 0]].map(([x, y, a]) => [...PORT([x, y]), a]),
      water: [[-3500, -1460], [160, 480], [740, 782], [862, 782], [826, 436], [1300, 400], [2045, 366], [6000, 250]].map(PORT),
    },
    {
      // Karting indoor de Burgos, calcado del plano que mandó Josu. pts: eje de cada calle; rails: las barreras del plano,
      // que dan a cada tramo su anchura real (ver railLimits). El puente pasa por encima de dos calles.
      id: 'karting', name: 'Karting Burgos', theme: 'kart', w: 20, shoulder: 1.5, scale: 0.27, seed: 63, laps: 2, clean: true, slick: true,
      pts: [[370, 622], [430, 680], [500, 730], [580, 772], [680, 795], [780, 800], [865, 780], [920, 730], [938, 650], [938, 540], [928, 430], [890, 362], [835, 345], [787, 380], [768, 450], [762, 520], [735, 590], [680, 632], [610, 635],
        [540, 603], [475, 555], [430, 505], [420, 450], [444, 408], [510, 376], [590, 350], [645, 305], [677, 245], [685, 180], [700, 130], [745, 104], [820, 99], [900, 99], [960, 110], [988, 150], [973, 192], [925, 203], [850, 203], [735, 203],
        [640, 203], [530, 203], [440, 203], [370, 206], [320, 232], [306, 285], [310, 340], [345, 374], [400, 354], [460, 312], [525, 285], [567, 250], [582, 200], [580, 150], [555, 119], [500, 108], [400, 108], [310, 110], [250, 132], [222, 185],
        [218, 260], [220, 340], [238, 420], [275, 490], [320, 560]].map(KART),
      bridges: [38, 40],
      rails: [[[632, 250], [632, 90], [600, 62], [240, 62], [195, 80], [178, 120], [178, 400], [240, 530], [370, 660], [520, 780], [640, 830], [760, 850], [930, 850], [985, 825], [1012, 770], [1012, 370], [985, 310], [920, 268], [850, 262], [780, 272], [720, 320], [682, 385], [688, 500], [672, 545], [630, 570], [580, 552], [520, 500], [490, 460], [497, 435], [600, 405], [670, 350], [715, 300], [738, 250], [960, 243], [1010, 225], [1040, 165], [1030, 110], [980, 60], [930, 50], [690, 52], [650, 75], [638, 155], [638, 250]],
        [[530, 250], [530, 155], [290, 158], [270, 180], [268, 370], [290, 420], [350, 435], [385, 400], [440, 350], [520, 325], [600, 300], [630, 250]], [[290, 420], [370, 530]], [[385, 400], [362, 470], [372, 530], [480, 620], [600, 690], [740, 735], [830, 710], [858, 650], [855, 540], [848, 440], [836, 445], [855, 540]],
        [[345, 340], [345, 250], [530, 250]], [[735, 250], [735, 150], [940, 150]]].map(l => l.map(KART)),
    },
  ];

  function catmull(p0, p1, p2, p3, t) {
    const t2 = t * t, t3 = t2 * t;
    return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
  }

  function buildTrack(def) {
    const P = def.pts.map(([x, z]) => [x * def.scale, z * def.scale]);
    const n = P.length, dense = [];
    for (let i = 0; i < n; i++) {
      const a = P[(i - 1 + n) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n];
      for (let k = 0; k < 60; k++) { const t = k / 60; dense.push([catmull(a[0], b[0], c[0], d[0], t), catmull(a[1], b[1], c[1], d[1], t)]); }
    }
    // Remuestreo cada 1 unidad de longitud
    const xs = [], zs = [], at = []; // at[k]: muestra en la que cae el punto de control k
    let carry = 0; xs.push(dense[0][0]); zs.push(dense[0][1]);
    for (let i = 0; i < dense.length; i++) {
      const a = dense[i], b = dense[(i + 1) % dense.length];
      const seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
      let pos = 1 - carry;
      if (i % 60 === 0) at.push(xs.length - 1);
      while (pos <= seg) { const t = pos / seg; xs.push(a[0] + (b[0] - a[0]) * t); zs.push(a[1] + (b[1] - a[1]) * t); pos += 1; }
      carry = seg - (pos - 1);
    }
    if (Math.hypot(xs[xs.length - 1] - xs[0], zs[zs.length - 1] - zs[0]) < 0.5) { xs.pop(); zs.pop(); }
    const N = xs.length, tx = new Float32Array(N), tz = new Float32Array(N), nx = new Float32Array(N), nz = new Float32Array(N), curv = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const a = (i - 1 + N) % N, b = (i + 1) % N;
      let dx = xs[b] - xs[a], dz = zs[b] - zs[a]; const l = Math.hypot(dx, dz); dx /= l; dz /= l;
      tx[i] = dx; tz[i] = dz; nx[i] = -dz; nz[i] = dx; // normal a la izquierda
    }
    for (let i = 0; i < N; i++) {
      const a = (i - 3 + N) % N, b = (i + 3) % N;
      curv[i] = angDiff(Math.atan2(tz[b], tx[b]), Math.atan2(tz[a], tx[a])) / 6;
    }
    const T = { def, N, x: xs, z: zs, tx, tz, nx, nz, curv, w: def.w, half: def.w / 2, wall: def.w / 2 + (def.shoulder || CFG.shoulder) };
    T.laps = def.laps || CFG.laps;
    T.kerb = kerbs(T);
    // hasta dónde llega el muro a cada lado: en el interior de una horquilla no puede pasar del centro de la curva
    T.limP = new Float32Array(N).fill(T.wall - CFG.carR); T.limM = new Float32Array(N).fill(T.wall - CFG.carR);
    for (let i = 0; i < N; i++) { const l = 0.9 / Math.abs(curv[i]), L = curv[i] > 0 ? T.limP : T.limM; if (l < T.wall - CFG.carR) for (let d = -24; d <= 24; d++) { const j = (i + d + N) % N; L[j] = Math.min(L[j], l + 0.2 * Math.abs(d)); } }
    T.mud = new Uint8Array(N); if (def.mud) for (let i = at[def.mud.from]; i <= at[def.mud.to]; i++) T.mud[i] = 1;
    // circuitos del creador: el barro y los saltos se guardan como posiciones [x, z, largo]
    for (const [x, z, len] of def.mudAt || []) { const c = nearest(T, x, z, -1).i, h = Math.round(len / 2); for (let d = -h; d <= h; d++) T.mud[(c + d + 2 * N) % N] = 1; }
    T.water = (def.water || []).map(([x, z]) => [x * def.scale, z * def.scale]);
    heights(T, at); if (def.rails) railLimits(T);
    T.objects = placeObjects(T).filter(o => clearSpot(T, o.x, o.z)).concat(fixedBlocks(T));
    return T;
  }

  // Calles de anchura variable: el límite a cada lado es la primera barrera del plano que se encuentra hacia ese lado
  const RAIL = 0.65; // medio grosor de la barrera de neumáticos
  function railLimits(T) {
    const N = T.N, k = T.def.scale, seg = []; for (const l of T.def.rails) for (let i = 1; i < l.length; i++) seg.push([l[i - 1][0] * k, l[i - 1][1] * k, (l[i][0] - l[i - 1][0]) * k, (l[i][1] - l[i - 1][1]) * k]);
    for (const [L, s] of [[T.limP, 1], [T.limM, -1]]) {
      const raw = L.slice(), full = T.wall - CFG.carR;
      for (let i = 0; i < N; i++) {
        if (T.y[i] > 0.1) { raw[i] = full; continue; } // el puente y sus rampas, siempre igual de anchos
        const dx = T.nx[i] * s, dz = T.nz[i] * s; let d = 1e9;
        for (const [x, z, ex, ez] of seg) { const den = dx * ez - dz * ex; if (Math.abs(den) < 1e-6) continue; const t = ((x - T.x[i]) * ez - (z - T.z[i]) * ex) / den, u = ((x - T.x[i]) * dz - (z - T.z[i]) * dx) / den; if (t > 2 && u >= 0 && u <= 1) d = Math.min(d, t); }
        const inner = T.curv[i] * s > 0 ? 0.9 / Math.abs(T.curv[i]) : 1e9;
        raw[i] = Math.min(inner, d > 60 ? full : Math.max(6, Math.min(17.5, d - CFG.carR - RAIL)));
      }
      for (let i = 0; i < N; i++) { let v = 1e9; for (let d = -24; d <= 24; d++) v = Math.min(v, raw[(i + d + N) % N] + 0.3 * Math.abs(d)); L[i] = v; } // sin escalones
    }
  }

  // Pianos en el interior de las curvas (solo circuitos de asfalto): 1 a la izquierda, -1 a la derecha, 0 sin piano
  function kerbs(T) {
    const N = T.N, k = new Int8Array(N); if (!T.def.kerbs) return k;
    for (let i = 0; i < N; i++) if (Math.abs(T.curv[i]) > 0.022) for (let d = -4; d <= 4; d++) { const j = (i + d + N) % N; if (!k[j] || !d) k[j] = Math.sign(T.curv[i]); }
    // fuera los trocitos sueltos en curvas que casi no lo son
    for (let i = 0; i < N; i++) if (k[i] && !k[(i - 1 + N) % N]) { let n = 0; while (n < N && k[(i + n) % N]) n++; if (n < 15) for (let d = 0; d < n; d++) k[(i + d) % N] = 0; }
    return k;
  }

  // Contenedores fijos junto a la pista o metidos en ella. lo/hi: por dónde puede pasar la IA (posición lateral)
  function fixedBlocks(T) {
    T.lo = new Float32Array(T.N).fill(-T.half); T.hi = new Float32Array(T.N).fill(T.half);
    return (T.def.blocks || []).map(([bx, bz, rot, l = 8, w = 5]) => {
      const o = { type: 'block', x: bx * T.def.scale, z: bz * T.def.scale, rot, l, w, r: 0, fixed: true }, n = nearest(T, o.x, o.z, -1);
      const a = rot - Math.atan2(T.tz[n.i], T.tx[n.i]), ca = Math.abs(Math.cos(a)), sa = Math.abs(Math.sin(a)), along = Math.round(ca * l / 2 + sa * w / 2), across = sa * l / 2 + ca * w / 2;
      o.seal = T.wall - CFG.carR - (Math.abs(n.lat) + across + CFG.carR) < 0.6; // entre él y el muro no cabe un coche
      for (let d = -along - 8; d <= along + 5; d++) { const j = (n.i + d + 2 * T.N) % T.N; if (n.lat > 0) T.hi[j] = Math.min(T.hi[j], n.lat - across - 2.1); else T.lo[j] = Math.max(T.lo[j], n.lat + across + 2.1); }
      return o;
    }).concat((T.def.barrels || []).map(([x, z]) => ({ type: 'barrel', x, z, r: 0.6, vx: 0, vz: 0, spin: 0, tilt: 0, fixed: false })));
  }
  // Choque de un coche (círculo) con un contenedor (caja girada)
  function hitBlock(race, c, o) {
    const ca = Math.cos(o.rot), sa = Math.sin(o.rot), dx = c.x - o.x, dz = c.z - o.z, R = CFG.carR;
    const u = dx * ca + dz * sa, hl = o.l / 2, hw = o.w / 2, T = race.T, k = c.idx;
    // entre el contenedor y el muro no cabe un coche: por fuera se trata como si la caja llegase hasta el muro
    const side = Math.sign((o.x - T.x[k]) * T.nx[k] + (o.z - T.z[k]) * T.nz[k]), out = Math.sign(-T.nx[k] * sa + T.nz[k] * ca) * side;
    let v = -dx * sa + dz * ca; if (o.seal && v * out > 0 && Math.abs(v) < hw + 4) v = 0;
    let eu = u - Math.max(-hl, Math.min(hl, u)), ev = v - Math.max(-hw, Math.min(hw, v)), d = Math.hypot(eu, ev), push;
    if (d > R) return;
    if (d < 1e-4) { // el centro ha entrado en la caja: sale por la cara más cercana
      const pu = hl - Math.abs(u), pv = hw - Math.abs(v);
      if (pu < pv) { eu = Math.sign(u) || 1; ev = 0; push = pu + R; } else { eu = 0; ev = Math.sign(v) || 1; push = pv + R; }
    } else { eu /= d; ev /= d; push = R - d; }
    const nx = eu * ca - ev * sa, nz = eu * sa + ev * ca;
    c.x += nx * push; c.z += nz * push;
    const vn = c.vx * nx + c.vz * nz;
    if (vn < 0) { c.vx -= nx * vn * 1.35; c.vz -= nz * vn * 1.35; c.vx *= 0.9; c.vz *= 0.9; if (vn < -4) race.events.push({ t: 'wall', c, v: -vn }); }
    // de frente contra la caja: resbala hacia el centro de la pista para no quedarse clavado
    if (Math.abs(nx * T.tx[k] + nz * T.tz[k]) > 0.6) {
      c.x -= T.nx[k] * side * 0.05; c.z -= T.nz[k] * side * 0.05;
      const vl = -(c.vx * T.nx[k] + c.vz * T.nz[k]) * side; if (vl < 6) { c.vx -= T.nx[k] * side * (6 - vl); c.vz -= T.nz[k] * side * (6 - vl); }
      c.h += angDiff(Math.atan2(T.tz[k] - T.nz[k] * side, T.tx[k] - T.nx[k] * side), c.h) * 0.12;
    }
  }

  // Alturas: puentes donde el trazado se cruza y un salto. y[i] es la altura, air[i] marca el vuelo
  // y over[i] las partes elevadas que pasan por encima de otro tramo.
  function heights(T, at) {
    const N = T.N, y = T.y = new Float32Array(N), air = T.air = new Uint8Array(N), over = T.over = new Uint8Array(N), def = T.def;
    const H = 5, FLAT = 14, RAMP = 28, ease = t => t * t * (3 - 2 * t);
    const set = (i, v) => { const j = ((i % N) + N) % N; if (v > y[j]) y[j] = v; };
    for (const k of def.bridges || []) for (let d = -FLAT - RAMP; d <= FLAT + RAMP; d++) set(at[k] + d, H * ease(Math.min(1, (FLAT + RAMP - Math.abs(d)) / RAMP)));
    const m = i => ((i % N) + N) % N;
    T.landAt = new Int32Array(N); T.piles = []; // landAt[i]: dónde se aterriza si en i se va volando
    T.stack = new Uint8Array(N); // 1 rampa de chapa, 2 techo de contenedores
    // salto desde una rampa; con cross se aterriza sobre un puente que cruza ese punto, si no, a ras de suelo
    const ramp = (a, b, cross) => {
      const LIP = 3.5, END = cross === undefined ? 0 : H;
      for (let d = -18; d <= 0; d++) set(a + d, LIP * (d + 18) / 18);
      for (let i = a + 1; i < b; i++) { const t = (i - a) / (b - a); set(i, LIP + (END - LIP) * t + 16 * t * (1 - t)); air[m(i)] = 1; T.landAt[m(i)] = m(b); }
      if (cross !== undefined) for (let i = b; i <= cross + FLAT + RAMP; i++) set(i, H * ease(Math.min(1, (cross + FLAT + RAMP - i) / RAMP)));
    };
    // salto desde un montón de contenedores
    const pile = (a, b) => {
      const C = 2.6, put = (i, v, k) => { y[m(i)] = v; T.stack[m(i)] = k; };
      for (let d = -27; d <= 0; d++) put(a + d, d < -18 ? C * (d + 27) / 9 : d < -13 ? C : d < -5 ? C + C * (d + 13) / 8 : 2 * C, d < -18 || (d >= -13 && d < -5) ? 1 : 2);
      for (let i = a + 1; i < b; i++) { const t = (i - a) / (b - a); y[m(i)] = 2 * C - C * t + 9 * t * (1 - t); air[m(i)] = 1; T.landAt[m(i)] = m(b); }
      for (let d = 0; d <= 14; d++) put(b + d, d < 6 ? C : C * (14 - d) / 8, d < 6 ? 2 : 1);
      T.piles.push([a, b]);
    };
    if (def.jump) ramp(at[def.jump.from], at[def.jump.to], def.jump.land && at[def.jump.land]);
    if (def.stack) pile(at[def.stack.from], at[def.stack.to]);
    if (def.jumpAt || def.autoBridges) {
      const jumps = (def.jumpAt || []).map(([x, z]) => nearest(T, x, z, -1).i);
      T.crossings = def.autoBridges ? crossings(T) : [];
      for (const k of pickBridges(T, T.crossings, jumps)) for (let d = -FLAT - RAMP; d <= FLAT + RAMP; d++) set(k + d, H * ease(Math.min(1, (FLAT + RAMP - Math.abs(d)) / RAMP)));
      for (const c of jumps) if (def.theme === 'port') pile(c - 11, c + 12); else ramp(c - 13, c + 13);
    }
    const R = T.wall + T.half - 1;
    for (let i = 0; i < N; i++) if (y[i] > 2.5 && !air[i] && !T.stack[i] && otherRoad(T, T.x[i], T.z[i], i, R, y[i])) over[i] = 1;
  }
  // Dónde se cruza la pista consigo misma: pares de muestras
  function crossings(T) {
    const N = T.N, st = 2, out = [];
    for (let i = 0; i < N; i += st) for (let j = i + 40; j < N; j += st) {
      if (i + N - j < 40) break;
      const ax = T.x[i], az = T.z[i], cx = T.x[j], cz = T.z[j]; if (Math.abs(ax - cx) > 5 || Math.abs(az - cz) > 5) continue;
      const i2 = (i + st) % N, j2 = (j + st) % N, rx = T.x[i2] - ax, rz = T.z[i2] - az, sx = T.x[j2] - cx, sz = T.z[j2] - cz, den = rx * sz - rz * sx; if (Math.abs(den) < 1e-9) continue;
      const t = ((cx - ax) * sz - (cz - az) * sx) / den, u = ((cx - ax) * rz - (cz - az) * rx) / den;
      if (t >= 0 && t < 1 && u >= 0 && u < 1) out.push([i, j]);
    }
    return out;
  }
  // Elige qué paso de cada cruce va por el puente, sin levantar la salida, los saltos ni el paso de abajo de otro cruce
  function pickBridges(T, X, jumps) {
    const N = T.N, gap = (a, b) => { const d = Math.abs(a - b) % N; return Math.min(d, N - d); }, need = [];
    T.badCross = [];
    for (const c of X) if (!jumps.some(j => gap(j, c[0]) < 9 || gap(j, c[1]) < 9)) need.push(c); // si se salta por encima no hace falta puente
    const n = Math.min(need.length, 9); let best = [], cost = 1e9, bad = [];
    for (let mask = 0; mask < 1 << n; mask++) {
      let k = 0; const ups = [], b = [];
      for (let q = 0; q < n; q++) ups.push(need[q][(mask >> q) & 1]);
      for (let q = 0; q < n; q++) { const low = need[q][1 - ((mask >> q) & 1)]; if (ups.some(u => gap(u, low) < 38)) { k += 10; b.push(need[q]); } if (gap(ups[q], 0) < 58) k += 4; if (jumps.some(j => gap(j, ups[q]) < 74)) k += 6; }
      if (k < cost) { cost = k; best = ups; bad = b; }
    }
    T.badCross = bad; return best;
  }
  // ¿Pasa por aquí otro tramo del circuito (lejos en el recorrido) y más abajo, o al mismo nivel?
  function otherRoad(T, x, z, i, radius, height, same) {
    for (let j = 0; j < T.N; j++) {
      const gap = Math.abs(j - i); if (Math.min(gap, T.N - gap) < 40) continue;
      if ((T.x[j] - x) ** 2 + (T.z[j] - z) ** 2 < radius * radius && (same ? Math.abs(T.y[j] - height) < 2.5 : height - T.y[j] > 2.5)) return true;
    }
    return false;
  }
  // Los obstáculos solo van en tramos a ras de suelo y sin otro tramo encima o al lado.
  function clearSpot(T, x, z) {
    const n = nearest(T, x, z, -1);
    return T.y[n.i] < 0.1 && !otherRoad(T, x, z, n.i, T.half + 2, 0, true) && !otherRoad(T, x, z, n.i, T.half + 2, 5, true);
  }

  function nearest(T, x, z, hint) {
    let best = -1, bd = 1e18;
    if (hint >= 0) {
      for (let k = -40; k <= 40; k++) { const i = (hint + k + T.N) % T.N; const d = (T.x[i] - x) ** 2 + (T.z[i] - z) ** 2; if (d < bd) { bd = d; best = i; } }
    }
    if (best < 0 || bd > 400) {
      for (let i = 0; i < T.N; i++) { const d = (T.x[i] - x) ** 2 + (T.z[i] - z) ** 2; if (d < bd) { bd = d; best = i; } }
    }
    const lat = (x - T.x[best]) * T.nx[best] + (z - T.z[best]) * T.nz[best];
    return { i: best, lat, d: Math.sqrt(bd) };
  }

  // Barriles sueltos en las rectas y pilas de neumáticos en el interior de las curvas cerradas.
  function placeObjects(T) {
    const r = rng(T.def.seed), objs = [];
    if (T.def.kerbs || T.def.clean) return objs; // pista limpia: los neumáticos van contra las barreras
    // Pilas de neumáticos: máximos locales de curvatura
    for (let i = 0; i < T.N; i++) {
      const c = T.curv[i];
      if (Math.abs(c) < 0.045) continue;
      let isMax = true;
      for (let k = -12; k <= 12; k++) if (Math.abs(T.curv[(i + k + T.N) % T.N]) > Math.abs(c)) { isMax = false; break; }
      if (!isMax) continue;
      const side = c > 0 ? 1 : -1; // curva a la izquierda → interior a la izquierda (normal +)
      const lat = side * (T.half + 1.4);
      objs.push({ type: 'tyres', x: T.x[i] + T.nx[i] * lat, z: T.z[i] + T.nz[i] * lat, r: 1.3, fixed: true });
    }
    // Barriles en grupos en tramos rectos (lejos de la salida)
    let placed = 0;
    for (let tries = 0; tries < 400 && placed < 7; tries++) {
      const i = Math.floor(r() * T.N);
      if (i < 40 || i > T.N - 30) continue;
      let straight = true;
      for (let k = -15; k <= 15; k++) if (Math.abs(T.curv[(i + k) % T.N]) > 0.02) { straight = false; break; }
      if (!straight) continue;
      if (objs.some(o => !o.fixed && Math.hypot(o.x - T.x[i], o.z - T.z[i]) < 50)) continue;
      const side = r() < 0.5 ? -1 : 1, cnt = 2 + Math.floor(r() * 3);
      for (let k = 0; k < cnt; k++) {
        const lat = side * (T.half - 1.5 - r() * 3.5), j = (i + k * 2) % T.N;
        objs.push({ type: 'barrel', x: T.x[j] + T.nx[j] * lat + (r() - 0.5), z: T.z[j] + T.nz[j] * lat + (r() - 0.5), r: 0.6, vx: 0, vz: 0, spin: 0, tilt: 0, fixed: false });
      }
      placed++;
    }
    return objs;
  }

  // ---------- Coches ----------
  function makeCar(T, slot, opts) {
    const back = [6, 6, 13, 13][slot], lat = [-1, 1, -1, 1][slot] * T.w * 0.22;
    const i = (T.N - back) % T.N;
    return Object.assign({
      x: T.x[i] + T.nx[i] * lat, z: T.z[i] + T.nz[i] * lat, vx: 0, vz: 0,
      h: Math.atan2(T.tz[i], T.tx[i]), steer: 0, nitroBtn: false, nitroPrev: false,
      y: 0, charge: 0, nitroT: 0, drift: 0, drifting: false, off: false, idx: i, lap: 0, half: true,
      finished: false, finishTime: 0, bot: true, skill: 1, lane: 0, laneT: 0, bump: 0, wall: 0, speed: 0,
    }, opts || {});
  }

  // opts.params: parámetros de física por coche (índice 0 = jugador 1); opts.botSkill: [3 valores]
  function newRace(trackIndex, players, seed, opts) {
    opts = opts || {};
    const T = buildTrack(typeof trackIndex === 'object' ? trackIndex : TRACKS[trackIndex]);
    const r = rng(seed || 1);
    const cars = [];
    const humans = players || 1;
    // Los humanos salen detrás, como en el juego original: hay que remontar. En online (opts.online) solo hay humanos.
    const slots = opts.online ? [0, 1, 2, 3] : humans === 1 ? [3, 0, 1, 2] : [2, 3, 0, 1];
    const skills = opts.botSkill || [0.965, 0.95, 0.935];
    let b = 0;
    for (let s = 0; s < (opts.online ? humans : 4); s++) {
      const human = s < humans;
      const p = opts.params && opts.params[s] ? Object.assign({}, CFG, opts.params[s]) : null;
      cars.push(makeCar(T, slots[s], { bot: !human, player: human ? s : -1, skill: human ? 1 : skills[b++], lane: (r() - 0.5) * 0.8, rnd: r, p }));
    }
    T.objects.forEach(o => { if (!o.fixed) { o.x0 = o.x; o.z0 = o.z; } });
    return { T, cars, time: 0, state: 'countdown', countdown: 3.2, rnd: r, events: [] };
  }

  function key(T, c) { return c.finished ? 1e9 - c.finishTime : c.lap * T.N + c.idx; }
  function ranking(race) { return race.cars.slice().sort((a, b) => key(race.T, b) - key(race.T, a)); }

  // IA: sigue un punto por delante en su carril, gira con dos botones como un jugador.
  function botInput(race, c, dt) {
    const T = race.T, sp = Math.hypot(c.vx, c.vz);
    c.laneT -= dt;
    if (c.laneT <= 0) { c.laneT = 2 + c.rnd() * 3; c.lane = (c.rnd() - 0.5) * 0.9; }
    const la = Math.round(5 + sp * 0.42);
    const j = (c.idx + la) % T.N;
    // en curva, cerrar hacia el interior
    const inside = Math.max(-0.6, Math.min(0.6, T.curv[j] * 12));
    let lat = (c.lane * 0.6 + inside) * (T.half - 2);
    for (let k = 0; k <= la; k += 3) { const q = (c.idx + k) % T.N; lat = Math.max(T.lo[q], Math.min(T.hi[q], lat)); }
    const px = T.x[j] + T.nx[j] * lat, pz = T.z[j] + T.nz[j] * lat;
    const want = Math.atan2(pz - c.z, px - c.x);
    const va = sp > 2 ? Math.atan2(c.vz, c.vx) : c.h;
    const mix = Math.atan2(Math.sin(c.h) * 0.45 + Math.sin(va) * 0.55, Math.cos(c.h) * 0.45 + Math.cos(va) * 0.55);
    const d = angDiff(want, mix);
    c.steer = d > 0.07 ? 1 : d < -0.07 ? -1 : 0;
    // nitro si lo que viene es bastante recto
    let maxC = 0; for (let k = 0; k < 45; k += 3) maxC = Math.max(maxC, Math.abs(T.curv[(c.idx + k) % T.N]));
    c.nitroBtn = c.charge >= 1 && maxC < 0.03 && c.nitroT <= 0;
  }

  function physicsCar(race, c, dt, vmaxMul) {
    const T = race.T, P = c.p || CFG;
    let sp = Math.hypot(c.vx, c.vz);
    let va = sp > 0.5 ? Math.atan2(c.vz, c.vx) : c.h;
    if (c.steer) c.h += c.steer * P.steer * dt * Math.min(1, sp / 5);
    else if (sp > 1) c.h += angDiff(va, c.h) * Math.min(1, CFG.align * dt);
    const grip = (c.steer ? P.gripSteer : CFG.gripFree) * (c.mud ? 0.55 : 1); // en el barro resbala más y corre menos
    va += angDiff(c.h, va) * Math.min(1, grip * dt);
    c.drift = Math.abs(angDiff(c.h, va));
    c.drifting = c.drift > CFG.driftMin && sp > 6;
    if (c.drifting) c.charge = Math.min(3, c.charge + P.chargeRate * dt);
    if (c.nitroBtn && !c.nitroPrev && c.charge >= 1 && c.nitroT <= 0) { c.charge -= 1; c.nitroT = CFG.nitroTime; race.events.push({ t: 'nitro', c }); }
    c.nitroPrev = c.nitroBtn;
    if (c.nitroT > 0) c.nitroT -= dt;
    let vt = P.vMax * vmaxMul * (1 - CFG.driftLoss * Math.min(1, c.drift / 1.0));
    if (c.off) vt *= P.offroad; else if (c.mud) vt *= 0.8;
    if (c.nitroT > 0) vt *= P.nitroMul;
    if (sp < vt) sp = Math.min(vt, sp + P.accel * (c.nitroT > 0 ? 1.8 : 1) * dt);
    else sp = Math.max(vt, sp - CFG.decel * dt * (c.off ? 1.6 : 1));
    c.vx = Math.cos(va) * sp; c.vz = Math.sin(va) * sp;
    c.x += c.vx * dt; c.z += c.vz * dt;
    c.speed = sp;
  }

  function trackContact(race, c) {
    const T = race.T, n = nearest(T, c.x, c.z, c.idx);
    const prev = c.idx; c.idx = n.i; c.mud = !!T.mud[n.i];
    c.off = !T.def.slick && Math.abs(n.lat) > T.half + (T.kerb[n.i] && T.kerb[n.i] === Math.sign(n.lat) ? 1.6 : 0.3); // el piano no frena
    const lim = n.lat > 0 ? T.limP[n.i] : T.limM[n.i];
    if (Math.abs(n.lat) > lim) {
      const s = Math.sign(n.lat), over = Math.abs(n.lat) - lim;
      const nx = T.nx[n.i] * s, nz = T.nz[n.i] * s;
      c.x -= nx * over; c.z -= nz * over;
      const vn = c.vx * nx + c.vz * nz;
      if (vn > 0) { c.vx -= nx * vn * 1.35; c.vz -= nz * vn * 1.35; c.vx *= 0.97; c.vz *= 0.97; if (vn > 4) race.events.push({ t: 'wall', c, v: vn }); }
      // casi parado contra el muro (o en el pico de una horquilla): sale empujado hacia delante
      if (Math.hypot(c.vx, c.vz) < 4 && race.state === 'race') { c.vx += T.tx[n.i] * 3 - nx; c.vz += T.tz[n.i] * 3 - nz; c.h += angDiff(Math.atan2(T.tz[n.i], T.tx[n.i]), c.h) * 0.1; }
    }
    // vueltas
    if (c.idx > T.N * 0.4 && c.idx < T.N * 0.6) c.half = true;
    if (prev > T.N * 0.85 && c.idx < T.N * 0.15) {
      if (c.half) { c.lap++; c.half = false; if (c.lap > T.laps && !c.finished) { c.finished = true; c.finishTime = race.time; race.events.push({ t: 'finish', c }); } else if (c.lap > 1) race.events.push({ t: 'lap', c }); }
    } else if (prev < T.N * 0.15 && c.idx > T.N * 0.85) {
      if (c.lap > 0 && !c.finished) { c.lap--; c.half = true; }
    }
  }

  function collide(race) {
    const cars = race.cars, R = CFG.carR;
    for (let a = 0; a < cars.length; a++) for (let b = a + 1; b < cars.length; b++) {
      const A = cars[a], B = cars[b];
      let dx = B.x - A.x, dz = B.z - A.z; const d = Math.hypot(dx, dz);
      if (d < 2 * R && d > 1e-4 && Math.abs(A.y - B.y) < 2.5) {
        dx /= d; dz /= d; const o = (2 * R - d) / 2;
        // contra un coche remoto, el local se lleva todo el empujón (el otro lo calcula en su teléfono)
        const wa = A.remote ? 0 : B.remote ? 2 : 1, wb = B.remote ? 0 : A.remote ? 2 : 1;
        A.x -= dx * o * wa; A.z -= dz * o * wa; B.x += dx * o * wb; B.z += dz * o * wb;
        const rv = (B.vx - A.vx) * dx + (B.vz - A.vz) * dz;
        if (rv < 0) {
          const j = -rv * 0.65; // contacto blando
          A.vx -= dx * j * wa; A.vz -= dz * j * wa; B.vx += dx * j * wb; B.vz += dz * j * wb;
          if (-rv > 3) race.events.push({ t: 'bump', x: (A.x + B.x) / 2, z: (A.z + B.z) / 2, v: -rv });
        }
      }
    }
    for (const o of race.T.objects) {
      for (const c of cars) {
        if (o.type === 'block') { if (!c.remote && c.y < 2) hitBlock(race, c, o); continue; }
        let dx = o.x - c.x, dz = o.z - c.z; const d = Math.hypot(dx, dz), m = R + o.r;
        if (d < m && d > 1e-4 && c.y < 2) {
          dx /= d; dz /= d;
          if (o.fixed) {
            if (c.remote) continue;
            c.x -= dx * (m - d); c.z -= dz * (m - d);
            const vn = c.vx * dx + c.vz * dz;
            if (vn > 0) { c.vx -= dx * vn * 1.4; c.vz -= dz * vn * 1.4; c.vx *= 0.88; c.vz *= 0.88; race.events.push({ t: 'tyres', x: o.x, z: o.z, v: vn }); }
          } else {
            o.x += dx * (m - d); o.z += dz * (m - d);
            const sp = Math.hypot(c.vx, c.vz);
            o.vx = c.vx * 1.25 + dx * 5; o.vz = c.vz * 1.25 + dz * 5; o.spin = (race.rnd() - 0.5) * 16; o.tilt = 1;
            c.vx *= 0.95; c.vz *= 0.95;
            if (sp > 4) race.events.push({ t: 'barrel', x: o.x, z: o.z });
          }
        }
      }
    }
  }

  function moveObjects(race, dt) {
    const T = race.T;
    for (const o of T.objects) {
      if (o.fixed) continue;
      if (o.vx || o.vz) {
        o.x += o.vx * dt; o.z += o.vz * dt;
        const f = Math.exp(-1.6 * dt); o.vx *= f; o.vz *= f; o.spin *= f;
        if (Math.hypot(o.vx, o.vz) < 0.05) { o.vx = 0; o.vz = 0; }
        const n = nearest(T, o.x, o.z, o.hint ?? -1); o.hint = n.i;
        if (Math.abs(n.lat) > T.wall - o.r) { const s = Math.sign(n.lat); o.x -= T.nx[n.i] * s * (Math.abs(n.lat) - T.wall + o.r); o.z -= T.nz[n.i] * s * (Math.abs(n.lat) - T.wall + o.r); o.vx *= -0.3; o.vz *= -0.3; }
      }
      o.rot = (o.rot || 0) + o.spin * dt;
    }
  }

  // inputs: [{steer:-1|0|1, nitro:bool}] por jugador humano
  function step(race, dt, inputs) {
    race.events.length = 0;
    if (race.state === 'countdown') {
      race.countdown -= dt;
      if (race.countdown <= 0) { race.state = 'race'; race.time = 0; race.events.push({ t: 'go' }); }
      return;
    }
    race.time += dt;
    const ranked = ranking(race), leaderHuman = ranked.find(c => !c.bot) || ranked[0];
    const hk = key(race.T, leaderHuman);
    for (const c of race.cars) {
      if (c.remote) { remoteStep(race, c, dt); setHeight(race.T, c); continue; }
      if (c.bot || c.finished || c.auto) botInput(race, c, dt);
      else { const inp = inputs[c.player] || {}; c.steer = inp.steer || 0; c.nitroBtn = !!inp.nitro; }
      let mul = c.skill;
      if (c.bot) {
        // la IA se adapta un poco al jugador para que la carrera esté reñida
        const gap = (hk - key(race.T, c)) / (race.T.N * 0.25);
        mul *= 1 + Math.max(-0.07, Math.min(0.09, gap * 0.08));
      }
      const T = race.T, flying = T.air[c.idx];
      if (flying) jumpStep(T, c, dt);
      physicsCar(race, c, dt, mul);
      trackContact(race, c);
      setHeight(T, c);
    }
    collide(race);
    moveObjects(race, dt);
    if (race.state === 'race' && race.cars.filter(c => !c.bot).every(c => c.finished || c.gone)) { race.state = 'done'; race.events.push({ t: 'done' }); }
  }

  // En el aire no se puede girar: el coche va hacia el punto de aterrizaje, con velocidad suficiente para llegar.
  function jumpStep(T, c, dt) {
    const want = Math.atan2(T.z[T.landAt[c.idx]] - c.z, T.x[T.landAt[c.idx]] - c.x), k = Math.min(1, dt * 8);
    const sp = Math.max(16, Math.hypot(c.vx, c.vz));
    let va = Math.atan2(c.vz, c.vx); va += angDiff(want, va) * k; c.h += angDiff(want, c.h) * k;
    c.vx = Math.cos(va) * sp; c.vz = Math.sin(va) * sp; c.steer = 0;
  }
  function setHeight(T, c) {
    const i = c.idx, j = (i + 1) % T.N, f = (c.x - T.x[i]) * T.tx[i] + (c.z - T.z[i]) * T.tz[i];
    c.slope = T.y[j] - T.y[i]; c.y = Math.max(0, T.y[i] + c.slope * Math.max(-1, Math.min(1, f)));
  }

  // Coche de otro jugador (online): se mueve con su última velocidad conocida y se corrige suavemente hacia
  // la posición recibida (c.net = {x, z, h, vx, vz, age}), sin física propia.
  function remoteStep(race, c, dt) {
    c.x += c.vx * dt; c.z += c.vz * dt;
    const n = c.net; if (!n) return;
    n.age = Math.min(0.5, (n.age || 0) + dt);
    const tx = n.x + n.vx * n.age, tz = n.z + n.vz * n.age, k = Math.min(1, dt * 8);
    if (Math.hypot(tx - c.x, tz - c.z) > 8) { c.x = tx; c.z = tz; } else { c.x += (tx - c.x) * k; c.z += (tz - c.z) * k; }
    c.vx += (n.vx - c.vx) * k; c.vz += (n.vz - c.vz) * k; c.h += angDiff(n.h, c.h) * k;
    c.speed = Math.hypot(c.vx, c.vz);
  }

  // Tiempo estimado para los que no han terminado cuando se cierra la carrera
  function results(race) {
    const T = race.T;
    return ranking(race).map(c => {
      if (c.finished) return { c, time: c.finishTime, est: false };
      const left = (T.laps - Math.max(c.lap, 1)) * T.N + (T.N - c.idx);
      return { c, time: race.time + left / (CFG.vMax * 0.9), est: true };
    }).sort((a, b) => a.time - b.time);
  }

  G.Sim = { CFG, TRACKS, buildTrack, nearest, otherRoad, newRace, step, ranking, results, angDiff, rng };
})(typeof window !== 'undefined' ? window : globalThis);
