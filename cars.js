// Polvareda: catálogo de coches y modelos low-poly (Three.js). Diseños propios por tipo de carrocería.
(function (G) {
  'use strict';

  // Estadísticas base de 0 a 100. Cada pieza mejora su estadística hasta +20 en 5 niveles.
  // inspo: tipo de coche real en el que se inspira la silueta.
  const CARS = [
    { id: 'chispa', name: 'Chispa', inspo: 'Mini urbano clásico', color: '#d8323f', roof: '#ffffff', stats: [38, 62, 70, 40, 35], price: 0,
      L: 2.9, W: 1.55, body: [[-1.45, .3], [-1.45, .78], [1.3, .8], [1.45, .7], [1.45, .3]], cab: [[-1.3, .78], [-1.2, 1.38], [.55, 1.38], [.8, .8]], wr: .36, wx: .98, extras: ['roofColor'], custom: 'mini' },
    { id: 'mariquita', name: 'Mariquita', inspo: 'Compacto de los 70', color: '#e3b94a', roof: null, stats: [34, 55, 64, 46, 50], price: 0,
      L: 3.1, W: 1.6, body: [[-1.55, .32], [-1.55, .62], [-1.35, .86], [-0.9, .95], [.9, .95], [1.3, .85], [1.55, .62], [1.55, .32]], cab: [[-1.1, .92], [-.55, 1.42], [.3, 1.44], [.75, .92]], wr: .4, wx: 1.0, extras: ['round', 'fenders'] },
    { id: 'bisonte', name: 'Bisonte', inspo: 'Muscle car de los 60', color: '#2f4a39', roof: '#1c1d24', stats: [64, 58, 42, 55, 30], price: 2500,
      L: 3.7, W: 1.75, body: [[-1.85, .3], [-1.85, .8], [1.75, .82], [1.85, .7], [1.85, .3]], cab: [[-1.05, .8], [-.55, 1.27], [.3, 1.27], [.75, .8]], wr: .43, wx: 1.18, extras: ['stripes', 'roofColor'] },
    { id: 'toro', name: 'Toro', inspo: 'Muscle car moderno', color: '#8d9096', roof: null, stats: [72, 60, 45, 58, 28], price: 6000,
      L: 3.8, W: 1.85, body: [[-1.9, .32], [-1.9, .88], [1.8, .86], [1.9, .72], [1.9, .32]], cab: [[-1.1, .88], [-.6, 1.32], [.25, 1.32], [.85, .88]], wr: .45, wx: 1.22, extras: ['scoop', 'stripes'] },
    { id: 'mula', name: 'Mula', inspo: 'Pick-up de los 80', color: '#e6d3a3', roof: '#f2f2f2', stats: [44, 48, 46, 42, 72], price: 1500,
      L: 3.8, W: 1.8, body: [[-1.9, .38], [-1.9, .95], [1.75, .95], [1.9, .82], [1.9, .38]], cab: [[-.45, .95], [-.4, 1.62], [.55, 1.62], [.75, .95]], wr: .48, wx: 1.2, extras: ['bed', 'roofColor'] },
    { id: 'jabali', name: 'Jabalí', inspo: 'Pick-up elevada', color: '#2b2d33', roof: null, stats: [56, 52, 48, 50, 92], price: 7000,
      L: 3.9, W: 1.95, body: [[-1.95, .5], [-1.95, 1.08], [1.8, 1.08], [1.95, .92], [1.95, .5]], cab: [[-.45, 1.08], [-.38, 1.72], [.5, 1.72], [.8, 1.08]], wr: .58, wx: 1.25, extras: ['bed', 'lightbar', 'fenders'] },
    { id: 'mamut', name: 'Mamut', inspo: 'Todoterreno militar', color: '#c9ab74', roof: null, stats: [48, 44, 40, 48, 100], price: 9000,
      L: 3.9, W: 2.1, body: [[-1.95, .5], [-1.95, 1.05], [1.6, 1.05], [1.95, .95], [1.95, .5]], cab: [[-1.2, 1.05], [-1.15, 1.6], [.35, 1.6], [.6, 1.05]], wr: .58, wx: 1.25, extras: ['bullbar', 'rack'] },
    { id: 'zorro', name: 'Zorro', inspo: 'Rally grupo B', color: '#e63b3b', roof: null, stats: [60, 72, 70, 60, 64], price: 5000,
      L: 3.4, W: 1.75, body: [[-1.7, .32], [-1.7, .85], [1.55, .82], [1.7, .7], [1.7, .32]], cab: [[-1.55, .85], [-1.35, 1.36], [.35, 1.36], [.85, .82]], wr: .42, wx: 1.08, extras: ['wing', 'fenders', 'stripesRally'] },
    { id: 'grulla', name: 'Grulla', inspo: 'Compacto deportivo de los 80', color: '#eeeeee', roof: '#1c1d24', stats: [55, 60, 80, 56, 36], price: 3500,
      L: 3.5, W: 1.65, body: [[-1.75, .3], [-1.75, .8], [1.6, .72], [1.75, .58], [1.75, .3]], cab: [[-1.3, .8], [-.95, 1.25], [.15, 1.27], [.75, .76]], wr: .4, wx: 1.1, extras: ['twoTone', 'popup'] },
    { id: 'halcon', name: 'Halcón', inspo: 'Coupé japonés de los 70', color: '#eeeeea', roof: null, stats: [62, 58, 66, 54, 34], price: 4000,
      L: 3.95, W: 1.62, body: [[-1.97, .3], [-1.97, .82], [1.97, .8], [1.97, .3]], cab: [[-1.3, .82], [-.9, 1.28], [-.1, 1.28], [.5, .82]], wr: .36, wx: 1.22, extras: [], custom: 'hako' },
    { id: 'tejon', name: 'Tejón', inspo: 'Coupé tuning de los 90', color: '#3f7fe0', roof: null, stats: [70, 74, 62, 58, 32], price: 8000,
      L: 3.5, W: 1.75, body: [[-1.75, .32], [-1.75, .72], [-1.3, .9], [1.45, .78], [1.75, .6], [1.75, .32]], cab: [[-1.35, .88], [-.75, 1.3], [.1, 1.3], [.6, .8]], wr: .42, wx: 1.08, extras: ['round', 'whaletail'] },
    { id: 'rayo', name: 'Rayo', inspo: 'Deportivo en cuña de los 80', color: '#eeeef0', roof: null, stats: [88, 78, 60, 70, 18], price: 15000,
      L: 3.9, W: 1.95, body: [[-1.95, .3], [-1.95, .8], [-1.0, .82], [1.8, .5], [1.95, .42], [1.95, .3]], cab: [[-.85, .82], [-.55, 1.12], [.15, 1.12], [.85, .66]], wr: .42, wx: 1.25, extras: ['wing'] },
    { id: 'cometa', name: 'Cometa', inspo: 'GT de competición', color: '#f07030', roof: null, stats: [84, 76, 74, 66, 20], price: 13000,
      L: 3.9, W: 1.95, body: [[-1.95, .3], [-1.95, .82], [-.8, .86], [1.75, .58], [1.95, .45], [1.95, .3]], cab: [[-.85, .86], [-.5, 1.18], [.2, 1.18], [.9, .7]], wr: .44, wx: 1.25, extras: ['bigWing', 'splitter', 'stripes'] },
    { id: 'duna', name: 'Duna', inspo: 'Buggy de dunas', color: '#f08a20', roof: null, stats: [66, 64, 56, 60, 96], price: 11000,
      L: 3.9, W: 2.0, body: [[-1.6, .55], [-1.75, .95], [1.5, .95], [1.95, .7], [1.75, .55]], cab: [[-.9, .95], [-.7, 1.6], [.3, 1.6], [.7, .95]], wr: .6, wx: 1.3, extras: ['cage', 'lightbar', 'fenders'] },
  ];
  const STAT_NAMES = ['Velocidad', 'Aceleración', 'Manejo', 'Nitro', 'Fuera de pista'];
  const PAINTS = ['#2f8fff', '#ff3b30', '#ff8a00', '#ffd21a', '#9b5cff', '#19c2a0', '#f4f4f0', '#30323d', '#e84393', '#8a8f5a'];

  // ---------- Modelos ----------
  function mats(T, color) {
    const m = c => new T.MeshPhongMaterial({ color: c, flatShading: true, shininess: 0, specular: 0x000000 });
    const c = new T.Color(color);
    return { m, body: m(c), dark: m(c.clone().offsetHSL(0, 0, -0.12)), glass: m(0x22263a), black: m(0x1c1d24), white: m(0xf2f2f2), chrome: m(0xc9ccd6) };
  }
  function extrude(T, pts, w, mat) {
    const s = new T.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    const g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 1, curveSegments: 1 });
    g.translate(0, 0, -w / 2);
    const mesh = new T.Mesh(g, mat); mesh.castShadow = true; return mesh;
  }
  function box(T, w, h, d, mat, x, y, z) { const b = new T.Mesh(new T.BoxGeometry(w, h, d), mat); b.position.set(x, y, z || 0); b.castShadow = true; return b; }

  // ---------- Modelos detallados (Mini clásico y coupé japonés de los 70) ----------
  // Materiales brillantes con sombreado suave.
  function smats(T, color) {
    const m = (c, sh) => new T.MeshPhongMaterial({ color: c, shininess: sh == null ? 60 : sh, specular: 0x333333 });
    const c = new T.Color(color);
    return { m, body: m(c), glass: m(0x15171f, 90), black: m(0x1a1b20, 10), white: m(0xf4f4f4), chrome: m(0xd8dbe3, 100), grey: m(0x4a4d55, 20), tyre: m(0x1d1e22, 5) };
  }
  // Caja con aristas redondeadas y normales suaves. deform(v, t) recibe cada vértice (local) y su altura relativa t (0 abajo, 1 arriba).
  function rbox(T, w, h, d, r, mat, deform, seg) {
    const c = seg || 4, N = 2 * c + 1, g = new T.BoxGeometry(w, h, d, N, N, N), p = g.attributes.position, n = g.attributes.normal;
    const half = [w / 2, h / 2, d / 2], rr = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3), v = new T.Vector3(), q = [0, 0, 0], nn = [0, 0, 0];
    for (let i = 0; i < p.count; i++) {
      const o = [p.getX(i), p.getY(i), p.getZ(i)];
      for (let a = 0; a < 3; a++) {
        const H = half[a], k = Math.round((o[a] + H) / (2 * H / N)); let x;
        if (k <= c) x = -H + rr * (k / c); else if (k >= N - c) x = H - rr * ((N - k) / c); else x = o[a];
        const inner = Math.max(-(H - rr), Math.min(H - rr, x)); q[a] = inner; nn[a] = x - inner;
      }
      v.set(nn[0], nn[1], nn[2]); if (v.lengthSq() < 1e-12) v.set(n.getX(i), n.getY(i), n.getZ(i)); v.normalize();
      const P = new T.Vector3(q[0] + v.x * rr, q[1] + v.y * rr, q[2] + v.z * rr);
      if (deform) deform(P, (P.y + h / 2) / h);
      p.setXYZ(i, P.x, P.y, P.z); n.setXYZ(i, v.x, v.y, v.z);
    }
    const mesh = new T.Mesh(g, mat); mesh.castShadow = true; return mesh;
  }
  function at(o, x, y, z, rx, ry, rz) { o.position.set(x, y, z || 0); if (rx) o.rotation.x = rx; if (ry) o.rotation.y = ry; if (rz) o.rotation.z = rz; return o; }
  function cyl(T, r, len, mat, seg) { const m = new T.Mesh(new T.CylinderGeometry(r, r, len, seg || 18), mat); m.castShadow = true; return m; }
  // Faro redondo mirando hacia +x (s=1) o -x (s=-1)
  function lamp(T, M, r, x, y, z, light, s) {
    const grp = new T.Group();
    grp.add(at(cyl(T, r * 1.22, 0.07, M.chrome), 0, 0, 0, 0, 0, Math.PI / 2));
    grp.add(at(cyl(T, r, 0.08, light), 0.02 * (s || 1), 0, 0, 0, 0, Math.PI / 2));
    return at(grp, x, y, z);
  }
  // Rueda: neumático, llanta con radios y tapacubos
  function wheel(T, M, wr, x, z, spokes) {
    const w = new T.Group(), s = Math.sign(z);
    w.add(at(cyl(T, wr, 0.26, M.tyre, 22), 0, 0, 0, Math.PI / 2));
    const face = s * 0.135;
    w.add(at(cyl(T, wr * 0.66, 0.02, M.chrome, 20), 0, 0, face, Math.PI / 2));
    w.add(at(cyl(T, wr * 0.5, 0.025, M.grey, 20), 0, 0, face + s * 0.004, Math.PI / 2));
    for (let k = 0; k < spokes; k++) { const a = k / spokes * Math.PI * 2, sp = box(T, wr * 0.5, wr * 0.13, 0.03, M.chrome, Math.cos(a) * wr * 0.27, Math.sin(a) * wr * 0.27, face + s * 0.008); sp.rotation.z = a; w.add(sp); }
    w.add(at(cyl(T, wr * 0.16, 0.04, M.chrome, 12), 0, 0, face + s * 0.015, Math.PI / 2));
    return at(w, x, wr, z);
  }
  // Placa lateral inclinada que sigue el cristal (pilares): x0..x1 abajo, desplazamientos arriba (sR atrás, sF delante), inclinación hacia dentro.
  function plate(T, mat, x0, x1, sR, sF, y0, h, z, lean, th) {
    const w = x1 - x0, p = rbox(T, w, h, th || 0.04, 0.015, mat, (P, t) => { const f = (P.x + w / 2) / w; P.x += t * (sR + (sF - sR) * f); }, 2);
    return at(p, (x0 + x1) / 2, y0 + h / 2, z, -Math.sign(z) * lean);
  }
  function finish(T, g, body, L, scale) { const n = addNitro(T, body, L); g.add(body); g.userData = { body, flame: n.flame, core: n.core }; g.scale.setScalar(scale); return g; }

  // Mini clásico: caja corta y alta, ruedas en las esquinas, techo blanco, franjas en el capó.
  function buildMini(T, spec, color, roofColor) {
    const M = smats(T, color), g = new T.Group(), body = new T.Group();
    const L = 3.0, W = 1.42, wr = 0.31, wx = 1.0;
    const glow = new T.MeshBasicMaterial({ color: 0xfffbe6 }), red = new T.MeshBasicMaterial({ color: 0xe8341f }), amber = new T.MeshBasicMaterial({ color: 0xff9a1a });
    const roofM = M.m(roofColor || spec.roof || 0xffffff);
    // carrocería baja: el capó cae un poco hacia el morro y la trasera es casi vertical
    body.add(at(rbox(T, L, 0.62, W, 0.2, M.body, (P, t) => { if (P.x > 0.75 && t > 0.5) P.y -= (P.x - 0.75) * 0.14 * (t - 0.5) * 2; if (t > 0.6) P.z *= 1 - (t - 0.6) * 0.08; }, 5), 0, 0.56));
    // pasos de rueda abultados (aletas)
    for (const x of [wx, -wx]) for (const s of [1, -1]) {
      const a = new T.Mesh(new T.TorusGeometry(wr + 0.06, 0.09, 8, 16, Math.PI), M.body); a.castShadow = true;
      body.add(at(a, x, wr + 0.04, s * (W / 2 - 0.02), 0, 0, 0)); a.scale.set(1, 1, 1.2);
    }
    // habitáculo: cristal oscuro inclinado (luna delantera y lateral ligeramente hacia dentro)
    const gx = -0.33, gh = 0.48;
    const glassDeform = (P, t) => { const k = P.x / 1.05; P.x -= t * (k > 0 ? 0.26 * k : 0.04 * k); P.z *= 1 - t * 0.1; };
    body.add(at(rbox(T, 2.1, gh, W - 0.1, 0.07, M.glass, glassDeform, 3), gx, 0.86 + gh / 2));
    // pilares y marco de ventanas del color de la carrocería
    for (const s of [1, -1]) {
      body.add(plate(T, M.body, 0.6, 0.72, -0.23, -0.26, 0.86, 0.48, s * 0.645, 0.137)); // pilar A
      body.add(plate(T, M.body, -0.39, -0.29, 0.012, 0.01, 0.86, 0.48, s * 0.645, 0.137)); // pilar B
      body.add(plate(T, M.body, -1.39, -1.22, 0.04, 0.035, 0.86, 0.48, s * 0.645, 0.137)); // pilar C
      body.add(at(rbox(T, 1.95, 0.06, 0.05, 0.02, M.body), -0.38, 0.89, s * 0.66));          // línea de cintura
      body.add(at(rbox(T, 0.14, 0.03, 0.03, 0.01, M.chrome), -0.15, 0.78, s * (W / 2 - 0.01))); // tirador de puerta
      body.add(at(rbox(T, 0.02, 0.5, 0.012, 0.005, M.black), 0.42, 0.6, s * (W / 2 - 0.004))); // junta de puerta
    }
    // techo blanco redondeado con un poco de vuelo
    body.add(at(rbox(T, 1.98, 0.1, W - 0.16, 0.05, roofM, null, 3), -0.38, 1.38));
    // franjas blancas del capó
    for (const z of [0.2, -0.2]) body.add(at(rbox(T, 0.78, 0.02, 0.16, 0.008, M.white), 1.08, 0.865, z, 0, 0, -0.06));
    // frontal: faros redondos en las aletas, rejilla cromada con lamas horizontales, intermitentes
    for (const s of [1, -1]) {
      body.add(at(rbox(T, 0.16, 0.26, 0.3, 0.1, M.body), 1.44, 0.68, s * 0.5));
      body.add(lamp(T, M, 0.105, 1.53, 0.69, s * 0.5, glow));
      body.add(at(rbox(T, 0.04, 0.06, 0.11, 0.02, amber), 1.5, 0.47, s * 0.52));
      // trasera: pilotos verticales y retrovisores
      body.add(at(rbox(T, 0.05, 0.26, 0.1, 0.02, red), -1.5, 0.66, s * 0.6));
      const mir = new T.Group(); mir.add(at(rbox(T, 0.05, 0.1, 0.16, 0.03, M.chrome), 0, 0, 0)); body.add(at(mir, 0.58, 0.9, s * (W / 2 + 0.06)));
    }
    body.add(at(rbox(T, 0.05, 0.28, 0.62, 0.05, M.chrome), 1.5, 0.56));
    body.add(at(rbox(T, 0.05, 0.22, 0.56, 0.03, M.black), 1.515, 0.56));
    for (let k = 0; k < 5; k++) body.add(at(rbox(T, 0.03, 0.018, 0.54, 0.005, M.chrome), 1.535, 0.47 + k * 0.045));
    // faros auxiliares de rally sobre el parachoques
    for (let k = 0; k < 4; k++) { const z = -0.33 + k * 0.22; body.add(at(cyl(T, 0.07, 0.08, M.chrome, 14), 1.6, 0.37, z, 0, 0, Math.PI / 2)); body.add(at(cyl(T, 0.055, 0.02, glow, 14), 1.645, 0.37, z, 0, 0, Math.PI / 2)); }
    // parachoques cromados y moldura lateral
    body.add(at(rbox(T, 0.1, 0.07, W + 0.06, 0.03, M.chrome), 1.55, 0.29));
    body.add(at(rbox(T, 0.1, 0.07, W + 0.06, 0.03, M.chrome), -1.55, 0.31));
    for (const s of [1, -1]) body.add(at(rbox(T, 2.3, 0.025, 0.02, 0.01, M.chrome), 0, 0.66, s * (W / 2 + 0.005)));
    // ruedas
    for (const x of [wx, -wx]) for (const s of [1, -1]) g.add(wheel(T, M, wr, x, s * (W / 2 - 0.05), 8));
    return finish(T, g, body, L, 1.1);
  }

  // Coupé japonés de los 70 (tipo Skyline "Hakosuka"): carrocería recta y baja, cuatro faros redondos,
  // rejilla negra a todo lo ancho, retrovisores en las aletas, aletines negros, alerón trasero y doble escape.
  function buildHako(T, spec, color) {
    const M = smats(T, color), g = new T.Group(), body = new T.Group();
    const L = 3.95, W = 1.62, wr = 0.36, wx = 1.22;
    const glow = new T.MeshBasicMaterial({ color: 0xfffbe6 }), red = new T.MeshBasicMaterial({ color: 0xe8341f }), amber = new T.MeshBasicMaterial({ color: 0xff9a1a });
    // carrocería: caja larga de aristas suaves; el capó baja levemente hacia el morro
    body.add(at(rbox(T, L, 0.5, W, 0.1, M.body, (P, t) => { if (P.x > 0.6 && t > 0.5) P.y -= (P.x - 0.6) * 0.05 * (t - 0.5) * 2; if (t > 0.55) P.z *= 1 - (t - 0.55) * 0.05; }, 4), 0, 0.57));
    // línea de cintura marcada (la "ola" lateral) y aletines negros
    for (const s of [1, -1]) {
      body.add(at(rbox(T, 2.2, 0.025, 0.02, 0.008, M.grey), -0.55, 0.6, s * (W / 2 + 0.004), 0, 0, 0.035));
      for (const x of [wx, -wx]) {
        const a = new T.Mesh(new T.TorusGeometry(wr + 0.07, 0.07, 6, 16, Math.PI), M.grey); a.castShadow = true; a.scale.set(1, 1, 1.4);
        body.add(at(a, x, wr + 0.05, s * (W / 2 + 0.0)));
      }
      body.add(at(rbox(T, 0.12, 0.03, 0.04, 0.01, M.chrome), -0.05, 0.7, s * (W / 2 + 0.005))); // tirador
      body.add(at(rbox(T, 0.02, 0.42, 0.012, 0.005, M.black), 0.42, 0.58, s * (W / 2 + 0.002))); // junta de puerta
      body.add(at(rbox(T, 0.02, 0.42, 0.012, 0.005, M.black), -0.75, 0.58, s * (W / 2 + 0.002)));
    }
    // habitáculo: luna delantera muy tumbada, trasera en caída suave, lateral hacia dentro
    const gx = -0.42, gh = 0.46;
    const gd = (P, t) => { const k = P.x / 0.95; P.x -= t * (k > 0 ? 0.55 * k : 0.38 * k); P.z *= 1 - t * 0.16; };
    body.add(at(rbox(T, 1.9, gh, W - 0.14, 0.08, M.glass, gd, 3), gx, 0.82 + gh / 2));
    // techo y pilares del color de la carrocería
    body.add(at(rbox(T, 1.0, 0.08, W - 0.34, 0.04, M.body, null, 3), gx - 0.08, 1.29));
    for (const s of [1, -1]) {
      body.add(plate(T, M.body, 0.43, 0.54, -0.49, -0.55, 0.82, 0.46, s * 0.695, 0.255)); // pilar A
      body.add(plate(T, M.body, -1.38, -1.0, 0.38, 0.23, 0.82, 0.46, s * 0.695, 0.255)); // pilar C ancho
      body.add(plate(T, M.chrome, -0.63, -0.59, 0.07, 0.07, 0.82, 0.46, s * 0.69, 0.255, 0.03)); // divisoria
      body.add(at(rbox(T, 1.6, 0.04, 0.04, 0.015, M.chrome), -0.36, 0.84, s * 0.735));                   // marco inferior
      // retrovisores sobre las aletas delanteras
      body.add(at(cyl(T, 0.015, 0.12, M.chrome, 6), 1.0, 0.87, s * 0.66));
      body.add(at(rbox(T, 0.05, 0.07, 0.13, 0.025, M.chrome), 1.0, 0.94, s * 0.66));
    }
    // rejillas de ventilación delante del parabrisas
    for (let k = 0; k < 4; k++) body.add(at(rbox(T, 0.1, 0.02, 0.22, 0.008, M.black), 0.68, 0.825, -0.45 + k * 0.3));
    // frontal: rejilla negra entre los faros, barra cromada y cuatro faros redondos
    body.add(at(rbox(T, 0.05, 0.22, W - 0.08, 0.03, M.chrome), 1.965, 0.6));
    body.add(at(rbox(T, 0.05, 0.18, W - 0.14, 0.02, M.black), 1.98, 0.6));
    body.add(at(rbox(T, 0.03, 0.03, 0.75, 0.01, M.chrome), 2.0, 0.6));
    body.add(at(rbox(T, 0.03, 0.17, 0.04, 0.01, M.chrome), 2.0, 0.6));
    for (const s of [1, -1]) for (const z of [0.6, 0.4]) body.add(lamp(T, M, 0.075, 1.995, 0.6, s * z, glow));
    for (const s of [1, -1]) body.add(at(rbox(T, 0.04, 0.05, 0.12, 0.02, amber), 1.98, 0.38, s * 0.62));
    body.add(at(rbox(T, 0.12, 0.08, W + 0.04, 0.035, M.chrome), 2.0, 0.34));
    body.add(at(rbox(T, 0.08, 0.08, W - 0.2, 0.03, M.black), 1.94, 0.27));
    // trasera: alerón, pilotos rectangulares dobles, panel negro con matrícula, parachoques y dos escapes
    body.add(at(rbox(T, 0.32, 0.05, W - 0.08, 0.02, M.body), -1.82, 0.88, 0, 0, 0, 0.25));
    body.add(at(rbox(T, 0.05, 0.16, W - 0.1, 0.02, M.black), -1.98, 0.65));
    for (const s of [1, -1]) for (const z of [0.62, 0.45]) body.add(at(rbox(T, 0.04, 0.12, 0.15, 0.03, red), -2.0, 0.65, s * z));
    body.add(at(rbox(T, 0.03, 0.12, 0.36, 0.01, M.white), -1.99, 0.46));
    body.add(at(rbox(T, 0.12, 0.08, W + 0.04, 0.035, M.chrome), -2.0, 0.35));
    for (const s of [1, -1]) body.add(at(cyl(T, 0.05, 0.22, M.chrome, 12), -2.02, 0.26, s * 0.3, 0, 0, Math.PI / 2));
    // ruedas de chapa plateadas
    for (const x of [wx, -wx]) for (const s of [1, -1]) g.add(wheel(T, M, wr, x, s * (W / 2 - 0.06), 6));
    return finish(T, g, body, L, 0.9);
  }
  function addNitro(T, body, L) {
    const flame = new T.Mesh(new T.ConeGeometry(0.42, 2.2, 6), new T.MeshBasicMaterial({ color: 0xff7a1a }));
    flame.rotation.z = Math.PI / 2; flame.position.set(-L / 2 - 1.0, 0.55, 0); flame.visible = false; body.add(flame);
    const core = new T.Mesh(new T.ConeGeometry(0.22, 1.3, 6), new T.MeshBasicMaterial({ color: 0xfff0a0 }));
    core.rotation.z = Math.PI / 2; core.position.set(-L / 2 - 0.6, 0.55, 0); core.visible = false; body.add(core);
    return { flame, core };
  }

  // ---------- Modelos realistas (models.js, CC0) ----------
  // Cada modelo es una sola malla con su textura. La pintura se cambia recoloreando los píxeles de la carrocería.
  const imgs = {}, geos = {}, texs = {};
  // Color de la carrocería en la textura original, cuando no coincide con spec.color.
  // [color, margen de brillo para colores neutros, altura mínima (0-1) para no pintar ruedas]
  const BASE = { bisonte: ['#34413b'], toro: ['#5c5e63', .36, .3], mula: ['#ceb997'], mamut: ['#b6a17e', 0, .12], jabali: ['#2b2d33', .17, .5], tejon: ['#6c95cf'], duna: ['#e76826'] };
  const ready = Promise.all(Object.keys(G.CarModels || {}).map(id => new Promise(res => {
    const im = new Image(); im.onload = () => { imgs[id] = im; res(); }; im.onerror = () => res(); im.src = G.CarModels[id].t;
  })));
  function bytes(b64) { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; }
  function hsv(r, g, b) { const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b); let h = 0; if (d) h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, mx ? d / mx : 0, mx / 255]; }
  function paintTex(T, id, color) {
    const spec = CARS.find(c => c.id === id), orig = !color || color.toLowerCase() === spec.color.toLowerCase();
    const key = id + (orig ? '' : color); if (texs[key]) return texs[key];
    const im = imgs[id], cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height;
    const x = cv.getContext('2d'); x.drawImage(im, 0, 0);
    if (!orig) {
      const d = x.getImageData(0, 0, cv.width, cv.height), a = d.data, cfg = BASE[id] || [], B = hsv(...hex(cfg[0] || spec.color)), P = hex(color), mask = cfg[2] ? heightMask(id, cfg[2], cv.width, cv.height) : null;
      for (let i = 0; i < a.length; i += 4) {
        const h = hsv(a[i], a[i + 1], a[i + 2]);
        if (mask && !mask[i + 3]) continue;
        const body = B[1] > 0.15 ? Math.abs(((h[0] - B[0] + 540) % 360) - 180) < 28 && h[1] > B[1] * 0.45 && h[2] > B[2] * 0.35 : h[1] < 0.3 && Math.abs(h[2] - B[2]) < (cfg[1] || 0.22);
        if (!body) continue;
        const k = Math.min(1.25, h[2] / Math.max(0.2, B[2]));
        a[i] = P[0] * k; a[i + 1] = P[1] * k; a[i + 2] = P[2] * k;
      }
      x.putImageData(d, 0, 0);
    }
    const t = new T.CanvasTexture(cv); t.flipY = false; t.anisotropy = 4; return (texs[key] = t);
  }
  // Zonas de la textura que usan las partes de la malla por encima de cierta altura
  function heightMask(id, min, w, h) {
    const m = G.CarModels[id], p = new Int16Array(bytes(m.p)), u = new Uint16Array(bytes(m.u)), idx = new Uint16Array(bytes(m.i));
    let top = 0; for (let i = 1; i < p.length; i += 3) top = Math.max(top, p[i]);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
    x.fillStyle = x.strokeStyle = '#000'; x.lineWidth = 2;
    for (let t = 0; t < idx.length; t += 3) {
      const v = [idx[t], idx[t + 1], idx[t + 2]]; if ((p[v[0] * 3 + 1] + p[v[1] * 3 + 1] + p[v[2] * 3 + 1]) / 3 < min * top) continue;
      x.beginPath(); v.forEach((k, j) => x[j ? 'lineTo' : 'moveTo'](u[k * 2] / 65535 * w, u[k * 2 + 1] / 65535 * h)); x.closePath(); x.fill(); x.stroke();
    }
    return x.getImageData(0, 0, w, h).data;
  }
  function hex(c) { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function geometry(T, id) {
    if (geos[id]) return geos[id];
    const m = G.CarModels[id], qp = new Int16Array(bytes(m.p)), qu = new Uint16Array(bytes(m.u));
    const pos = new Float32Array(qp.length), uv = new Float32Array(qu.length);
    let len = 0; for (let i = 2; i < qp.length; i += 3) len = Math.max(len, Math.abs(qp[i]));
    const k = 3.3 / (2 * len);
    // el modelo mira hacia z; el juego, hacia +x
    for (let i = 0; i < qp.length; i += 3) { pos[i] = qp[i + 2] * k; pos[i + 1] = qp[i + 1] * k; pos[i + 2] = -qp[i] * k; }
    for (let i = 0; i < qu.length; i++) uv[i] = qu[i] / 65535;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(m.i)), 1)); g.computeVertexNormals();
    return (geos[id] = g);
  }
  function buildModel(T, spec, color) {
    const g = new T.Group(), body = new T.Group();
    const mesh = new T.Mesh(geometry(T, spec.id), new T.MeshPhongMaterial({ map: paintTex(T, spec.id, color), shininess: 35, specular: 0x2a2a2a }));
    mesh.castShadow = true; body.add(mesh);
    return finish(T, g, body, 3.3, 1);
  }

  // Devuelve un grupo con el morro hacia +x. userData.body es la carrocería (para inclinarla) y flame/core el nitro.
  function buildCar(T, spec, color, roofColor) {
    if (G.CarModels && G.CarModels[spec.id] && imgs[spec.id]) return buildModel(T, spec, color);
    if (spec.custom === 'mini') return buildMini(T, spec, color, roofColor);
    if (spec.custom === 'hako') return buildHako(T, spec, color);
    const M = mats(T, color), g = new T.Group(), body = new T.Group(), ex = spec.extras || [];
    const W = spec.W, L = spec.L;
    body.add(extrude(T, spec.body, W - 0.1, M.body));
    // cabina: cristal oscuro y techo
    const glass = extrude(T, spec.cab, W * 0.8, M.glass); body.add(glass);
    const c = spec.cab, roofY = Math.max(c[1][1], c[2][1]);
    const rc = roofColor || spec.roof;
    const roofMat = ex.includes('roofColor') && rc ? M.m(rc) : ex.includes('twoTone') && rc ? M.m(rc) : M.body;
    body.add(box(T, (c[2][0] - c[1][0]) + 0.05, 0.1, W * 0.74, roofMat, (c[1][0] + c[2][0]) / 2, roofY + 0.07));
    if (ex.includes('twoTone') && rc) body.add(box(T, L - 0.02, 0.26, W - 0.04, M.m(rc), 0, 0.42));
    // ruedas
    const wg = new T.CylinderGeometry(spec.wr, spec.wr, 0.34, 10);
    const rim = new T.CylinderGeometry(spec.wr * 0.5, spec.wr * 0.5, 0.36, 8);
    for (const x of [spec.wx, -spec.wx]) for (const s of [1, -1]) {
      const w = new T.Mesh(wg, M.black); w.rotation.x = Math.PI / 2; w.position.set(x, spec.wr, s * (W / 2 - 0.08)); w.castShadow = true; g.add(w);
      const r = new T.Mesh(rim, M.chrome); r.rotation.x = Math.PI / 2; r.position.copy(w.position); g.add(r);
    }
    // luces
    const fx = L / 2 + 0.03, fy = spec.body[spec.body.length - 2][1] - 0.12;
    for (const s of [1, -1]) {
      body.add(box(T, 0.06, 0.14, 0.3, new T.MeshBasicMaterial({ color: ex.includes('popup') ? 0x30323d : 0xfff3b0 }), fx, Math.max(0.42, fy), s * (W / 2 - 0.3)));
      body.add(box(T, 0.06, 0.14, 0.32, new T.MeshBasicMaterial({ color: 0xff3b30 }), -L / 2 - 0.03, spec.body[1][1] - 0.14, s * (W / 2 - 0.3)));
    }
    const deckY = spec.body[1][1];
    if (ex.includes('stripes')) {
      // franjas sobre capó, techo y maletero
      const hoodY = spec.body[spec.body.length - 2][1];
      for (const s of [0.2, -0.2]) {
        body.add(box(T, L / 2 - c[3][0], 0.03, 0.18, M.white, (c[3][0] + L / 2) / 2, (hoodY + spec.body[spec.body.length - 3][1]) / 2 + 0.06, s));
        body.add(box(T, (c[2][0] - c[1][0]), 0.03, 0.18, M.white, (c[1][0] + c[2][0]) / 2, roofY + 0.13, s));
        body.add(box(T, c[0][0] + L / 2, 0.03, 0.18, M.white, (c[0][0] - L / 2) / 2, deckY + 0.06, s));
      }
    }
    if (ex.includes('stripesRally')) { body.add(box(T, L * 0.5, 0.03, 0.12, M.m(0xff3b30), 0.2, roofY + 0.13, 0.25)); body.add(box(T, L * 0.5, 0.03, 0.12, M.m(0x2f5fff), 0.2, roofY + 0.13, -0.05)); }
    if (ex.includes('scoop')) body.add(box(T, 0.7, 0.16, 0.5, M.black, (c[3][0] + L / 2) / 2, spec.body[spec.body.length - 3][1] + 0.1));
    if (ex.includes('wing')) { body.add(box(T, 0.35, 0.06, W * 0.95, M.dark, -L / 2 + 0.2, deckY + 0.32)); for (const s of [1, -1]) body.add(box(T, 0.12, 0.3, 0.08, M.dark, -L / 2 + 0.22, deckY + 0.16, s * W * 0.35)); }
    if (ex.includes('bigWing')) { body.add(box(T, 0.45, 0.07, W * 1.05, M.black, -L / 2 + 0.15, deckY + 0.5)); for (const s of [1, -1]) body.add(box(T, 0.14, 0.48, 0.08, M.black, -L / 2 + 0.2, deckY + 0.25, s * W * 0.32)); }
    if (ex.includes('whaletail')) body.add(box(T, 0.4, 0.1, W * 0.8, M.body, -L / 2 + 0.25, deckY + 0.22));
    if (ex.includes('splitter')) body.add(box(T, 0.3, 0.05, W * 1.0, M.black, L / 2 + 0.05, 0.32));
    if (ex.includes('bed')) { body.add(box(T, (-0.5) + L / 2 - 0.15, 0.1, W - 0.4, M.black, (-0.5 - L / 2) / 2 + 0.05, deckY + 0.02)); }
    if (ex.includes('lightbar')) { body.add(box(T, 0.16, 0.14, W * 0.8, M.black, c[2][0] - 0.1, roofY + 0.2)); for (let k = -1; k <= 1; k += 0.66) body.add(box(T, 0.06, 0.1, 0.2, new T.MeshBasicMaterial({ color: 0xfff3b0 }), c[2][0] - 0.01, roofY + 0.2, k * W * 0.3)); }
    if (ex.includes('rack')) { body.add(box(T, (c[2][0] - c[1][0]) * 0.9, 0.12, W * 0.7, M.black, (c[1][0] + c[2][0]) / 2, roofY + 0.2)); body.add(box(T, 0.5, 0.3, 0.5, M.m(0x6d6a4a), (c[1][0] + c[2][0]) / 2 - 0.3, roofY + 0.38, 0.2)); }
    if (ex.includes('bullbar')) { body.add(box(T, 0.12, 0.5, W * 0.8, M.black, L / 2 + 0.12, 0.7)); }
    if (ex.includes('fenders')) for (const x of [spec.wx, -spec.wx]) for (const s of [1, -1]) body.add(box(T, spec.wr * 2.1, 0.1, 0.16, M.dark, x, spec.wr * 1.9, s * (W / 2 - 0.02)));
    if (ex.includes('cage')) { for (const s of [1, -1]) body.add(box(T, 0.08, 0.7, 0.08, M.black, c[2][0] + 0.15, roofY - 0.1, s * W * 0.38)); }
    if (ex.includes('longHood')) body.add(box(T, 0.9, 0.04, 0.5, M.dark, 1.1, spec.body[spec.body.length - 3][1] + 0.05));
    // llamarada del nitro
    const flame = new T.Mesh(new T.ConeGeometry(0.42, 2.2, 6), new T.MeshBasicMaterial({ color: 0xff7a1a }));
    flame.rotation.z = Math.PI / 2; flame.position.set(-L / 2 - 1.0, 0.55, 0); flame.visible = false; body.add(flame);
    const core = new T.Mesh(new T.ConeGeometry(0.22, 1.3, 6), new T.MeshBasicMaterial({ color: 0xfff0a0 }));
    core.rotation.z = Math.PI / 2; core.position.set(-L / 2 - 0.6, 0.55, 0); core.visible = false; body.add(core);
    g.add(body); g.userData = { body, flame, core };
    // escala común para que todos midan parecido en pista (física igual para todos)
    const k = 3.3 / Math.max(3.3, L * 0.95); g.scale.setScalar(k);
    return g;
  }

  // Convierte estadísticas (0-100, con mejoras) en parámetros de física.
  function physics(stats) {
    const [sp, ac, ha, ni, of] = stats.map(v => Math.max(0, Math.min(120, v)) / 100);
    // Medido en un vídeo del original con el coche más rápido (largos de coche por segundo): ~9 en recta,
    // ~7 derrapando y ~11 con nitro. Aquí un coche mide ~3,25. El primer coche se queda como estaba (18,4).
    const vMax = 12.7 + sp * 15.1;    // Chispa 18,4 – Rayo a tope 29
    return {
      vMax,
      accel: 11 + ac * 10,            // 11 – 21
      steer: 1.75 + ha * 0.55,        // 1.75 – 2.3
      gripSteer: 2.0 + ha * 0.6,
      nitroMul: 1 + (5.7 + ni * 2.7) / vMax, // el nitro suma lo mismo a todos: unos 7 u/s
      chargeRate: 0.19 + ni * 0.1,
      offroad: 0.5 + of * 0.42,       // 0.50 – 0.92
      driftLoss: 0.13 + Math.max(0, sp - 0.38) * 0.2, // los rápidos pierden más al cruzarse
    };
  }

  G.Cars = { ready, CARS, STAT_NAMES, PAINTS, buildCar, physics };
})(typeof window !== 'undefined' ? window : globalThis);
