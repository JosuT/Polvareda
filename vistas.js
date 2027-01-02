// Vistas de cámara: desde arriba, detrás, en la antena y dentro del coche. index.html la usa en updateCamera y en la pausa.
(function (G) {
  'use strict';
  function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }

  // Nave del karting: paredes altas y techo que solo se ven desde dentro (en el juego normal no hacen falta)
  function hall(THREE, group, cx, cz, W, D, y0) {
    const g = new THREE.Group(), H = 15, put = (w, h, m, x, y, z, rx, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.rotation.set(rx, ry, 0); p.position.set(x, y, z); g.add(p); };
    const wall = new THREE.MeshLambertMaterial({ color: 0xb9bec4, emissive: 0x2c2f33 }), roof = new THREE.MeshLambertMaterial({ color: 0x6a7077, emissive: 0x23262a }), beam = new THREE.MeshLambertMaterial({ color: 0x3e444b }), lamp = new THREE.MeshBasicMaterial({ color: 0xfff8e4 }), h = H - y0, y = y0 + h / 2;
    put(W, h, wall, cx, y, cz - D / 2, 0, 0); put(W, h, wall, cx, y, cz + D / 2, 0, Math.PI); put(D, h, wall, cx - W / 2, y, cz, 0, Math.PI / 2); put(D, h, wall, cx + W / 2, y, cz, 0, -Math.PI / 2); put(W, D, roof, cx, H, cz, Math.PI / 2, 0);
    const nb = Math.round(W / 16), nl = Math.round(D / 20), bars = new THREE.InstancedMesh(new THREE.BoxGeometry(0.7, 1.1, D), beam, nb), lamps = new THREE.InstancedMesh(new THREE.BoxGeometry(7, 0.25, 1), lamp, nb * nl), m = new THREE.Matrix4(); let n = 0;
    for (let i = 0; i < nb; i++) { const x = cx - W / 2 + (i + 0.5) * W / nb; bars.setMatrixAt(i, m.makeTranslation(x, H - 0.6, cz)); for (let k = 0; k < nl; k++) lamps.setMatrixAt(n++, m.makeTranslation(x + W / nb / 2 - 0.01, H - 0.7, cz - D / 2 + (k + 0.5) * D / nl)); }
    bars.frustumCulled = lamps.frustumCulled = false; g.add(bars, lamps); group.add(g); api.roof = g;
  }

  // Interior del coche: salpicadero, volante, montantes, techo y capó del color del coche. Morro hacia +x, conductor a la izquierda (-z)
  const EYE = [-0.2, 1.3, -0.3];
  function cockpit(THREE, color) {
    const g = new THREE.Group(), L = (c, e) => new THREE.MeshLambertMaterial({ color: c, emissive: e || 0 }), dark = L(0x2a2c32, 0x0c0c0e), dark2 = L(0x3a3d45, 0x0e0e10), trim = L(0x17181c), paint = new THREE.MeshPhongMaterial({ color, shininess: 50, specular: 0x333333 }), inner = new THREE.MeshLambertMaterial({ color: new THREE.Color(color).multiplyScalar(0.55) });
    const box = (m, w, h, d, x, y, z, rx, ry, rz) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.set(rx || 0, ry || 0, rz || 0); g.add(b); return b; };
    const bar = (m, a, b, r) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), c = new THREE.Mesh(new THREE.BoxGeometry(r, d.length(), r * 1.3), m); c.position.copy(A).add(B).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(c); };
    // capó, con nervio central y aletas
    box(paint, 1.0, 0.1, 1.3, 1.22, 0.9, 0, 0, 0, -0.07); box(paint, 1.0, 0.04, 0.12, 1.22, 0.96, 0, 0, 0, -0.07); for (const z of [-0.68, 0.68]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.0, 12), paint); f.rotation.z = Math.PI / 2 - 0.07; f.position.set(1.22, 0.88, z); g.add(f); }
    // salpicadero y visera de los relojes
    box(dark, 0.34, 0.3, 1.56, 0.56, 0.86, 0); box(dark2, 0.05, 0.05, 1.56, 0.39, 0.99, 0); box(trim, 0.16, 0.03, 0.46, 0.4, 1.09, EYE[2], 0, 0, 0.12);
    const c = canvas(256, 128, (q, w, h) => { q.fillStyle = '#0d0e11'; q.fillRect(0, 0, w, h); for (const x of [64, 192]) { q.strokeStyle = '#e8e8e8'; q.lineWidth = 3; q.beginPath(); q.arc(x, 64, 52, 0, 7); q.stroke(); for (let k = 0; k <= 8; k++) { const a = (135 + k * 33.75) * Math.PI / 180; q.strokeStyle = k > 6 ? '#ff4a2a' : '#fff'; q.lineWidth = 5; q.beginPath(); q.moveTo(x + Math.cos(a) * 38, 64 + Math.sin(a) * 38); q.lineTo(x + Math.cos(a) * 49, 64 + Math.sin(a) * 49); q.stroke(); } } });
    const dial = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.18), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) })); dial.rotation.y = -Math.PI / 2; dial.position.set(0.355, 1.0, EYE[2]); g.add(dial);
    const needles = [-0.09, 0.09].map(z => { const p = new THREE.Group(), n = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.062, 0.007), new THREE.MeshBasicMaterial({ color: 0xff5a1f })); n.position.y = 0.03; p.add(n); p.position.set(0.345, 1.0, EYE[2] + z); g.add(p); return p; });
    // volante
    const wheel = new THREE.Group(), tilt = new THREE.Group(), rim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.02, 8, 28), trim); wheel.add(rim);
    for (const a of [0, Math.PI, -Math.PI / 2]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.015), dark2); s.position.set(Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0); s.rotation.z = a; wheel.add(s); } const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 14), paint); hub.rotation.x = Math.PI / 2; wheel.add(hub);
    tilt.rotation.order = 'YXZ'; tilt.rotation.set(-0.35, -Math.PI / 2, 0); tilt.position.set(0.24, 0.93, EYE[2]); tilt.add(wheel); g.add(tilt);
    // montantes, techo, puertas y retrovisor
    for (const z of [-1, 1]) { bar(dark, [0.62, 0.98, z * 0.8], [0.16, 1.62, z * 0.68], 0.042); bar(dark, [-0.75, 1.0, z * 0.8], [-0.75, 1.62, z * 0.68], 0.08); box(inner, 1.5, 0.5, 0.05, -0.15, 0.78, z * 0.82); box(dark, 1.5, 0.04, 0.09, -0.15, 1.04, z * 0.81); box(paint, 0.1, 0.11, 0.18, 0.5, 1.1, z * 0.98); }
    box(dark, 1.1, 0.05, 1.44, -0.36, 1.65, 0); box(dark2, 0.08, 0.06, 1.4, 0.17, 1.62, 0); box(trim, 0.03, 0.09, 0.3, 0.17, 1.52, 0.08, 0, 0.25); box(L(0x8fa3b0, 0x2a3238), 0.01, 0.07, 0.27, 0.15, 1.52, 0.085, 0, 0.25);
    g.userData = { wheel, needles, turn: 0, rpm: 0 }; g.visible = false; return g;
  }

  // ---- Cámaras ----
  const VIEWS = ['arriba', 'detras', 'antena', 'dentro'], NAMES = { antena: 'Antena', dentro: 'Dentro', detras: 'Detrás', arriba: 'Arriba' };
  // back: metros del juego por detrás del centro del coche; up: altura; fov vertical en vertical y en horizontal
  const V = { antena: { back: 0.1, up: 2.4, look: 9, aim: 1.75, near: 0.3, tall: 82, wide: 62, lag: 11, slip: 0.3 }, detras: { back: 6.2, up: 3.7, look: 7, aim: 1.1, near: 0.3, tall: 74, wide: 56, lag: 6, slip: 0.55 }, dentro: { look: 9, aim: 1.05, near: 0.14, tall: 78, wide: 60, lag: 13, slip: 0.2 } };
  const wrap = d => Math.atan2(Math.sin(d), Math.cos(d));
  // 'vista2': en la 1.12 la cámara inicial pasó a ser la de dentro, también para quien tenía otra guardada
  let view = 'dentro'; try { const v = localStorage.getItem('polvareda.vista2'); if (VIEWS.includes(v)) view = v; } catch (e) {}

  // Cielo y horizonte para las vistas a ras de suelo: [arriba, horizonte, montes lejanos, montes cercanos]
  const SKY = { green: [0x3f8fd8, 0xcfe3ee, 0x9fbccb, 0x7fa58a], sand: [0x4a9ad6, 0xf3dfc3, 0xdcb995, 0xc99a6c], port: [0x4d94c8, 0xd5e3e8, 0xa9c0cc, 0x8ea7b4] };
  function sky(THREE, scene, world, def) {
    const k = def.theme === 'port' ? 'port' : /desert|dunes/.test(def.theme) ? 'sand' : 'green', [top, hor, far, near] = SKY[k].map(c => '#' + c.toString(16).padStart(6, '0'));
    const c = canvas(1024, 512, (q, w, h) => { // el horizonte queda a media altura
      const g = q.createLinearGradient(0, 0, 0, h / 2); g.addColorStop(0, top); g.addColorStop(0.55, top); g.addColorStop(1, hor); q.fillStyle = g; q.fillRect(0, 0, w, h / 2); q.fillStyle = hor; q.fillRect(0, h / 2, w, h / 2);
      const hill = (col, a, f, p) => { q.fillStyle = col; q.beginPath(); q.moveTo(0, h / 2 + 2); for (let x = 0; x <= w; x += 4) { const t = x / w * Math.PI * 2; q.lineTo(x, h / 2 - a * (1.1 + Math.sin(t * f + p) * 0.6 + Math.sin(t * (f * 2 + 1) + p * 2) * 0.35 + Math.sin(t * (f * 5 + 2)) * 0.12)); } q.lineTo(w, h / 2 + 2); q.fill(); };
      hill(far, 11, 3, 1); hill(near, 5.5, 5, 4);
      const f = q.createLinearGradient(0, h / 2 - 16, 0, h / 2); f.addColorStop(0, hor + '00'); f.addColorStop(1, hor); q.fillStyle = f; q.fillRect(0, h / 2 - 16, w, 16);
    });
    const m = new THREE.Mesh(new THREE.SphereGeometry(380, 32, 16), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), side: THREE.BackSide, fog: false, depthWrite: false })); m.renderOrder = -10; m.frustumCulled = false; world.group.add(m);
    return { mesh: m, fog: new THREE.Fog(SKY[k][1], 90, 300) };
  }
  // De cerca el humo macizo tapa la vista: a ras de suelo es más pequeño y transparente
  function smoke(THREE, fx, low) {
    if (fx.low === low) return; fx.low = low; if (!fx.solid) fx.solid = [fx.smoke.geometry, fx.smoke.material];
    if (low && !fx.soft) fx.soft = [new THREE.IcosahedronGeometry(0.4, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false })];
    [fx.smoke.geometry, fx.smoke.material] = low ? fx.soft : fx.solid;
  }

  const api = G.Vistas = { list: VIEWS.map(id => [id, NAMES[id]]), FAR: 210,
    get view() { return view; }, low: () => view !== 'arriba',
    set(v) { if (!VIEWS.includes(v)) return; view = v; try { localStorage.setItem('polvareda.vista2', v); } catch (e) {} },
    hall, cockpit,
    // Devuelve true si se ha encargado de la cámara
    camera(THREE, renderer, scene, camera, sun, world, race, color, dt) {
      const me = race.me, T = race.T, top = view === 'arriba', inside = view === 'dentro', o = V[view], body = world.cars[race.cars.indexOf(me)].userData.body;
      // theme.cut: en un circuito bajo techo, altura a la que se corta para verlo desde arriba
      const none = api.none || (api.none = []), want = top && world.theme.cut ? api.cut || (api.cut = [new THREE.Plane(new THREE.Vector3(0, -1, 0), world.theme.cut)]) : none; if (renderer.clippingPlanes !== want) renderer.clippingPlanes = want;
      const near = top ? 1 : o.near, far = top ? 600 : 420, fov = top ? 36 : camera.aspect < 1 ? o.tall : o.wide;
      if (camera.near !== near || camera.fov !== fov) { camera.near = near; camera.far = far; camera.fov = fov; camera.updateProjectionMatrix(); }
      if (api.roof) api.roof.visible = !top;
      const open = !world.theme.tyres && !world.theme.indoor; if (!top && open && !world.sky) world.sky = sky(THREE, scene, world, T.def);
      if (world.sky) world.sky.mesh.visible = !top; scene.fog = !top && open ? world.sky.fog : null; smoke(THREE, world.fx, !top);
      if (!world.pit) { world.pit = cockpit(THREE, color); world.group.add(world.pit); }
      world.pit.visible = inside; body.visible = !inside;
      if (top) { world.yaw = undefined; return false; }
      for (const m of world.fade) m.opacity = 1;
      const sp = Math.hypot(me.vx, me.vz), travel = sp > 3 ? wrap(Math.atan2(me.vz, me.vx) - me.h) : 0, goal = me.h + travel * o.slip;
      world.yaw = world.yaw === undefined ? goal : world.yaw + wrap(goal - world.yaw) * Math.min(1, dt * o.lag);
      // cuesta: la cámara sube y baja el morro con el coche (en un salto, nada)
      const k = Math.min(1, dt * 8), rise = T.air[me.idx] ? 0 : Math.atan(me.slope || 0) * Math.cos(me.h - Math.atan2(T.tz[me.idx], T.tx[me.idx])); world.tip = (world.tip || 0) + (rise - (world.tip || 0)) * k;
      // por debajo de un puente, la cámara de detrás se agacha
      let low = 0; if (view === 'detras' && me.y < 2) for (let i = 0; i < T.N; i += 2) if (T.over[i] && (T.x[i] - me.x) ** 2 + (T.z[i] - me.z) ** 2 < 260) { low = 1; break; } world.duck = (world.duck || 0) + (low - (world.duck || 0)) * k;
      const c = Math.cos(world.yaw), s = Math.sin(world.yaw), ch = Math.cos(me.h), sh = Math.sin(me.h), ant = view === 'antena'; let sx = 0, sy = 0;
      if (world.shake > 0) { world.shake -= dt; const q = inside ? 0.12 : 0.7; sx = (Math.random() - 0.5) * world.shake * q; sy = (Math.random() - 0.5) * world.shake * q; }
      let px, py, pz;
      if (inside) {
        const p = world.pit, u = p.userData; p.position.set(me.x, me.y, me.z); p.rotation.order = 'YZX'; p.rotation.set(me.steer * 0.025 * Math.min(1, me.speed / 10), -me.h, world.tip); p.updateMatrixWorld();
        u.turn += ((me.steer || 0) * 1.5 - u.turn) * Math.min(1, dt * 9); u.wheel.rotation.z = -u.turn;
        const v = Math.min(1, me.speed / 42); u.rpm += (Math.min(1, 0.25 + v * 0.6 + (me.nitroT > 0 ? 0.2 : 0)) - u.rpm) * k; u.needles[0].rotation.x = (v * 2 - 1) * 2.36; u.needles[1].rotation.x = (u.rpm * 2 - 1) * 2.36;
        const e = (api.eye || (api.eye = new THREE.Vector3())).set(...EYE).applyMatrix4(p.matrixWorld); px = e.x + sx; py = e.y + sy; pz = e.z;
      } else { px = me.x - (ant ? ch : c) * o.back + sx; pz = me.z - (ant ? sh : s) * o.back; py = me.y + o.up + sy - world.duck * 1.3 - (ant ? 0 : Math.sin(world.tip) * o.back * 0.6); }
      camera.position.set(px, py, pz); camera.lookAt(px + c * o.look, (inside ? py - EYE[1] : me.y) + o.aim + Math.tan(world.tip * (ant ? 0.5 : 1)) * o.look, pz + s * o.look);
      world.cam.x = me.x; world.cam.z = me.z; world.cam.y = me.y; if (world.sky) world.sky.mesh.position.set(px, py, pz);
      sun.position.set(me.x - 12, 62, me.z + 9); sun.target.position.set(me.x, 0, me.z); sun.target.updateMatrixWorld();
      return true;
    } };
})(typeof window !== 'undefined' ? window : globalThis);
