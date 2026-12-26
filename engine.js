// Polvareda: sonido de motor. Todo se genera aquí con Web Audio, sin grabaciones.
// Cada explosión del motor es un golpe corto que hace resonar el escape; el orden y el reparto de los golpes
// (cilindros), el tamaño del escape y el régimen dan a cada coche su voz. Encima van el turbo, el silbido de los
// engranajes y el petardeo de rally al soltar gas o cambiar de marcha.
(function (G) {
  'use strict';
  const even = n => Array.from({ length: n }, (_, i) => i / n);
  // V8 americano: cada escape recibe las explosiones a destiempo y suena a borboteo
  const V8 = [0, 0.115, 0.25, 0.385, 0.5, 0.615, 0.75, 0.885], V8W = [1, 0.55, 0.9, 0.5, 1, 0.6, 0.45, 0.85];
  // fire: momento de cada explosión en el ciclo; w: fuerza; idle/red: ralentí y corte (rpm); res: resonancias del
  // escape (Hz); ring: lo que duran (s); air: soplido; rasp: aspereza; turbo, whine, pop: 0-1; gears: marchas;
  // bank: grabación de sounds.js que se usa en su lugar (el resto de datos sigue mandando en marchas, turbo y petardeo)
  const ENGINES = {
    chispa: { bank: 'diesel', fire: even(4), w: [1, 0.8, 0.95, 0.75], idle: 1100, red: 7400, res: [210, 640, 1500], ring: 0.006, air: 0.22, rasp: 2.2, pop: 0.5, gears: 4 },
    mariquita: { bank: 'boxer', fire: [0, 0.24, 0.51, 0.74], w: [1, 0.6, 0.85, 0.7], idle: 950, red: 6400, res: [165, 480, 2300], ring: 0.008, air: 0.35, rasp: 1.6, pop: 0.35, gears: 4 },
    bisonte: { bank: 'realv8', fire: V8, w: V8W, idle: 750, red: 5900, res: [92, 235, 620], ring: 0.014, air: 0.16, rasp: 2.2, pop: 0.6, gears: 4 },
    toro: { bank: 'v8c', fire: V8, w: [1, 0.7, 0.9, 0.65, 1, 0.7, 0.6, 0.9], idle: 800, red: 6900, res: [115, 330, 900], ring: 0.011, air: 0.18, rasp: 2.8, whine: 0.55, whineK: 11.5, pop: 0.65, gears: 5 },
    mula: { bank: 'v8b', fire: even(6), w: [1, 0.75, 0.85, 0.9, 0.7, 0.8], idle: 700, red: 4900, res: [105, 270, 540], ring: 0.012, air: 0.3, rasp: 1.4, pop: 0.2, gears: 4 },
    jabali: { bank: 'v8a', fire: V8, w: [1, 0.35, 0.8, 0.4, 0.95, 0.45, 0.3, 0.75], idle: 650, red: 5300, res: [70, 175, 430], ring: 0.018, air: 0.22, rasp: 3, pop: 0.6, gears: 4 },
    mamut: { bank: 'diesel', fire: even(8), w: [1, 0.85, 0.95, 0.8, 1, 0.9, 0.8, 0.95], idle: 650, red: 3600, res: [82, 310, 1900], ring: 0.007, air: 0.55, rasp: 1.8, turbo: 0.6, turboHz: 5200, pop: 0, gears: 5 },
    zorro: { bank: 'turbo4', fire: even(5), w: [1, 0.7, 0.92, 0.6, 0.85], idle: 1200, red: 8300, res: [175, 520, 1250], ring: 0.008, air: 0.25, rasp: 3.2, turbo: 0.8, turboHz: 7800, whine: 0.3, whineK: 8.3, pop: 1, gears: 5 },
    grulla: { bank: 'realm3', fire: even(4), w: [1, 0.92, 0.97, 0.9], idle: 1000, red: 8600, res: [290, 880, 2100], ring: 0.005, air: 0.4, rasp: 2.4, pop: 0.6, gears: 5 },
    halcon: { bank: 'seis', fire: even(6), w: [1, 0.9, 0.96, 0.92, 0.98, 0.88], idle: 850, red: 7300, res: [185, 430, 1100], ring: 0.009, air: 0.2, rasp: 2, pop: 0.45, gears: 5 },
    tejon: { bank: 'real6', fire: even(6), w: [1, 0.95, 0.9, 1, 0.92, 0.94], idle: 950, red: 8200, res: [135, 390, 760], ring: 0.009, air: 0.2, rasp: 2.6, turbo: 1, turboHz: 6400, pop: 0.85, gears: 6 },
    rayo: { bank: 'v12', fire: even(12), w: [1, 0.86, 0.93, 0.84, 0.97, 0.88, 0.95, 0.85, 0.98, 0.87, 0.92, 0.89], idle: 1000, red: 8700, res: [240, 720, 1750], ring: 0.006, air: 0.16, rasp: 2, pop: 0.55, gears: 5 },
    cometa: { bank: 'v8d', fire: even(10), w: [1, 0.72, 0.95, 0.7, 0.98, 0.74, 0.94, 0.71, 0.97, 0.73], idle: 1300, red: 9000, res: [320, 1050, 2600], ring: 0.005, air: 0.18, rasp: 3, whine: 0.6, whineK: 6.7, pop: 0.8, gears: 6 },
    duna: { bank: 'boxer2', fire: [0, 0.27, 0.5, 0.77], w: [1, 0.5, 0.95, 0.45], idle: 850, red: 6300, res: [125, 560, 980], ring: 0.011, air: 0.45, rasp: 3, pop: 0.75, gears: 4 },
  };
  const DEEP = 0.86; // tono general: por debajo de 1, motores más graves
  const SKID = 'skid-k', GRAVEL = 'grava-c';
  const RATE = 32000, cache = {};
  function rng(s) { return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  // Un trozo de motor a un régimen fijo que se repite sin corte: las colas del final se suman al principio.
  function loop(id, e, rpm) {
    const cycle = 120 / rpm * RATE, cycles = Math.max(6, Math.round(0.9 * RATE / cycle)), N = Math.round(cycle * cycles), out = new Float32Array(N);
    let seed = 7; for (const ch of id) seed = seed * 31 + ch.charCodeAt(0); const r = rng(seed + rpm);
    const len = Math.min(N, Math.round(e.ring * 7 * RATE)), amp = [1, 0.6, 0.28];
    for (let c = 0; c < cycles; c++) for (let k = 0; k < e.fire.length; k++) {
      // ninguna explosión es igual a otra: sin esto suena a zumbador
      const at = Math.round((c + e.fire[k] + (r() - 0.5) * 0.008) * cycle), g = e.w[k] * (0.86 + r() * 0.28);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / RATE; let v = 0;
        for (let q = 0; q < 3; q++) v += amp[q] * Math.sin(6.2832 * e.res[q] * t) * Math.exp(-t / (e.ring / (1 + q * 0.6)));
        lp += ((r() * 2 - 1) - lp) * 0.5;
        v += lp * e.air * 2 * Math.exp(-t / (e.ring * 0.8));
        out[((at + i) % N + N) % N] += v * g * Math.min(1, i / 8);
      }
    }
    let mean = 0, sq = 0; for (const v of out) mean += v / N; for (let i = 0; i < N; i++) { out[i] -= mean; sq += out[i] * out[i] / N; }
    const k = e.rasp / (Math.sqrt(sq) * 2.6); sq = 0;
    for (let i = 0; i < N; i++) { out[i] = Math.tanh(out[i] * k); sq += out[i] * out[i] / N; }
    // Volumen parejo entre coches tal como se oye en un móvil, cuyo altavoz apenas da graves
    let low = 0, hs = 0, top = 0; const a = 1 - Math.exp(-6.2832 * 300 / RATE);
    for (let i = 0; i < N; i++) { low += (out[i] - low) * a; hs += (out[i] - low) ** 2 / N; top = Math.max(top, Math.abs(out[i])); }
    const n = Math.min(0.2 / Math.sqrt(hs), 0.95 / top); for (let i = 0; i < N; i++) out[i] *= n;
    return out;
  }
  function buffers(ctx, id) {
    const e = ENGINES[id]; let c = cache[id];
    if (!c) { const lo = e.idle * 1.9, hi = e.red * 0.72; c = cache[id] = { lo, hi, a: loop(id, e, lo), b: loop(id, e, hi) }; }
    const mk = d => { const b = ctx.createBuffer(1, d.length, RATE); b.copyToChannel(d, 0); return b; };
    return { lo: c.lo, hi: c.hi, a: mk(c.a), b: mk(c.b) };
  }
  let noiseData = null;
  function noise(ctx) {
    if (!noiseData) { const r = rng(99); noiseData = new Float32Array(RATE); for (let i = 0; i < RATE; i++) noiseData[i] = r() * 2 - 1; }
    const b = ctx.createBuffer(1, RATE, RATE); b.copyToChannel(noiseData, 0); return b;
  }

  // Grabaciones (sounds.js): bucles a varios regímenes, en µ-law a 22 kHz
  const DATA_RATE = 22050, decoded = {}, MU = Float32Array.from({ length: 256 }, (_, i) => { const u = (i - 128) / 127; return Math.sign(u) * (Math.pow(256, Math.abs(u)) - 1) / 255; });
  function sample(ctx, key, b64) {
    let d = decoded[key];
    if (!d) { const s = atob(b64); d = decoded[key] = new Float32Array(s.length); for (let i = 0; i < d.length; i++) d[i] = MU[s.charCodeAt(i)]; }
    const b = ctx.createBuffer(1, d.length, DATA_RATE); b.copyToChannel(d, 0); return b;
  }

  // El motor de un coche. full: con turbo, engranajes y petardeo (el tuyo); los rivales van sin adornos.
  function Voice(ctx, id, dest, full, bankId) {
    const e = ENGINES[id] || ENGINES.chispa, bank = bankId && G.SOUND_BANKS && G.SOUND_BANKS[bankId], B = bank ? null : buffers(ctx, ENGINES[id] ? id : 'chispa'), nodes = [];
    const gain = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
    const src = b => { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.start(); nodes.push(s); return s; };
    const osc = (type, f) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.start(); nodes.push(o); return o; };
    const out = gain(0), pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null, lp = ctx.createBiquadFilter(), ga = gain(1), gb = gain(0), top = bank && bank[bank.length - 1][0] * 1.12;
    lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.8;
    let sa, sb, loops = null;
    if (bank) loops = bank.map(([r, d], i) => { const s = src(sample(ctx, bankId + i, d)), g = gain(0); s.connect(g).connect(lp); return { r, s, g }; });
    else { sa = src(B.a); sb = src(B.b); sa.connect(ga).connect(lp); sb.connect(gb).connect(lp); }
    lp.connect(out);
    if (pan) out.connect(pan).connect(dest); else out.connect(dest);
    let nz = null, tO, tG, tF, wO, wG;
    if (full) {
      nz = noise(ctx);
      if (e.turbo) { tO = osc('sine', 1500); tG = gain(0); tO.connect(tG).connect(out); const s = src(nz); tF = ctx.createBiquadFilter(); tF.type = 'bandpass'; tF.Q.value = 5; const g = gain(1.6); s.connect(tF).connect(g).connect(tG); }
      if (e.whine) { wO = osc('triangle', 400); wG = gain(0); wO.connect(wG).connect(out); }
    }
    let rpm = e.idle, gear = 0, cut = 0, hold = 0, boost = 0, thr = 0, bog = 0, fly = 0, cough = 0, coughT = 0, popT = 0, pops = 0;
    const tops = Array.from({ length: e.gears }, (_, i) => 0.36 + 0.64 * Math.pow(i / (e.gears - 1), 0.85)); // la última parte es la que más se usa: derrapar baja una marcha
    const set = (p, v, k) => p.setTargetAtTime(v, ctx.currentTime, k || 0.025);
    function burst(freq, dur, vol, q) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
      s.buffer = nz; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.7, dur + 0.02);
    }
    function lift() { // se suelta el gas: descarga del turbo y petardeo
      if (!full) return;
      if (e.turbo && boost > 0.5) burst(1700, 0.28, 0.4 * e.turbo, 1);
      if (e.pop && Math.random() < 0.35 + e.pop * 0.6) { pops = 1 + Math.floor(Math.random() * 4 * e.pop); popT = 0.03; }
    }
    return {
      get rpm() { return rpm; }, get gear() { return gear; },
      // s: { x: velocidad / máxima, gas: 0-1, free: motor en vacío, slip: 0-1 derrape, vol, pan,
      //      bog: 0-1 lo que se ahoga fuera de pista, air: en el aire }
      update(dt, s) {
        let want, gas = s.gas;
        if (s.free) { gear = 0; want = e.idle + (e.red * 0.8 - e.idle) * gas; }
        else {
          const x = Math.max(0, s.x);
          hold -= dt;
          bog += ((s.bog || 0) - bog) * Math.min(1, dt * 6); fly += ((s.air ? 1 : 0) - fly) * Math.min(1, dt * (s.air ? 12 : 6));
          if (cut <= 0 && hold <= 0 && !s.air) {
            if (gear < e.gears - 1 && x > tops[gear] * 0.97) { gear++; cut = 0.12; hold = 0.3; lift(); }
            else if (gear > 0 && x < tops[gear - 1] * (0.92 - 0.3 * bog)) { gear--; hold = 0.15; } // ahogado, va arrastrando la marcha
          }
          want = e.red * Math.min(1.06, x / tops[gear] * 0.97 + s.slip * 0.09); // las ruedas patinan al derrapar
          want *= 1 - 0.24 * bog;
          want = Math.max(want, e.red * 0.42 * (0.5 + gas * 0.5) * (1 - 0.2 * bog));
          want = Math.min(e.red * 1.15, want * (1 + 0.13 * fly)); // en un salto las ruedas giran libres
        }
        // toses irregulares del motor ahogado
        coughT -= dt; if (coughT <= 0) { coughT = 0.05 + Math.random() * 0.11; cough = Math.random() < 0.55 ? Math.random() : 0; }
        if (cut > 0) { cut -= dt; gas = 0.1; }
        if (thr > 0.6 && gas < 0.4 && cut <= 0) lift();
        thr = gas;
        rpm += (want - rpm) * Math.min(1, dt * (s.free ? 7 : 14));
        const load = (0.35 + 0.65 * gas) * (1 - 0.5 * bog), rel = rpm / e.red;
        if (loops) { // se mezclan los dos bucles grabados más cercanos al régimen actual
          const r = Math.max(loops[0].r * 0.8, rel * top); let i = 0; while (i < loops.length - 2 && r > loops[i + 1].r) i++;
          const a = loops[i], b = loops[i + 1], m = Math.max(0, Math.min(1, Math.log(r / a.r) / Math.log(b.r / a.r)));
          loops.forEach((l, k) => { set(l.s.playbackRate, r / l.r); set(l.g.gain, k === i ? Math.cos(m * Math.PI / 2) : k === i + 1 ? Math.sin(m * Math.PI / 2) : 0); });
          set(lp.frequency, 450 + 3800 * load * (0.3 + 0.7 * rel));
        } else {
          const mix = Math.max(0, Math.min(1, (rpm - B.lo * 1.15) / (B.hi * 0.85 - B.lo * 1.15)));
          set(sa.playbackRate, rpm * DEEP / B.lo); set(sb.playbackRate, rpm * DEEP / B.hi);
          set(ga.gain, Math.cos(mix * Math.PI / 2)); set(gb.gain, Math.sin(mix * Math.PI / 2));
          set(lp.frequency, 320 + 2300 * load * (0.3 + 0.7 * rel));
        }
        set(out.gain, s.vol * (0.45 + 0.55 * load) * (0.7 + 0.35 * rel) * (1 - 0.6 * bog * cough), 0.02);
        if (pan) set(pan.pan, s.pan || 0, 0.05);
        boost += ((gas > 0.6 ? rel : 0) - boost) * Math.min(1, dt * (gas > 0.6 ? 2.2 : 9));
        if (tO) { const f = e.turboHz * (0.35 + 0.65 * boost); set(tO.frequency, f, 0.05); set(tF.frequency, f, 0.05); set(tG.gain, 0.018 * e.turbo * boost * boost, 0.04); }
        if (wO) { set(wO.frequency, rpm / 60 * e.whineK); set(wG.gain, 0.025 * e.whine * load * rel, 0.04); }
        if (pops > 0) { popT -= dt; if (popT <= 0) { pops--; popT = 0.05 + Math.random() * 0.09; burst(380 + Math.random() * 500, 0.07, 1.1, 0.7); burst(1200, 0.03, 0.5, 0.6); } }
      },
      stop() { const t = ctx.currentTime; out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(0, t, 0.04); nodes.forEach(n => n.stop(t + 0.3)); setTimeout(() => { try { (pan || out).disconnect(); } catch (err) {} }, 500); },
    };
  }

  // Ruedas de tu coche: roce sordo al derrapar y piedrecitas al pisar la grava o la hierba.
  function Tyres(ctx, dest, bankId, gravelId) {
    const nodes = [], loop = d => { const s = ctx.createBufferSource(), b = ctx.createBuffer(1, d.length, RATE); b.copyToChannel(d, 0); s.buffer = b; s.loop = true; s.start(); nodes.push(s); return s; };
    const filt = (type, f, q) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
    const vol = () => { const g = ctx.createGain(); g.gain.value = 0; g.connect(dest); return g; };
    const r = rng(5), N = RATE * 2, white = new Float32Array(N), stones = new Float32Array(N);
    for (let i = 0; i < N; i++) white[i] = r() * 2 - 1;
    for (let k = 0; k < 420; k++) { // golpecitos sueltos de tamaños distintos
      const at = Math.floor(r() * N), f = 350 + r() * r() * 2200, a = 0.15 + r() * r() * 0.85, d = 0.002 + r() * 0.006;
      for (let i = 0; i < d * 6 * RATE; i++) { const t = i / RATE; stones[(at + i) % N] += a * Math.sin(6.2832 * f * t) * Math.exp(-t / d); }
    }
    const skidF = filt('bandpass', 420, 0.9), skidL = filt('lowpass', bankId ? 1700 : 900, 0.5), skid = vol(), rec = bankId && G.SOUND_BANKS && G.SOUND_BANKS[bankId]; let recS = null;
    if (rec) { recS = ctx.createBufferSource(); recS.buffer = sample(ctx, bankId, rec); recS.loop = true; recS.start(); nodes.push(recS); skidF.type = 'lowpass'; }
    (recS || loop(white)).connect(skidF).connect(skidL).connect(skid);
    const recG = gravelId && G.SOUND_BANKS && G.SOUND_BANKS[gravelId]; let st;
    if (recG) { st = ctx.createBufferSource(); st.buffer = sample(ctx, gravelId, recG); st.loop = true; st.start(); nodes.push(st); } else st = loop(stones);
    const stL = filt('lowpass', recG ? 3200 : 2600, 0.5), gravel = vol(); st.connect(stL).connect(gravel);
    const rumF = filt('lowpass', 230, 0.7), rum = vol(); loop(white).connect(rumF).connect(rum);
    let slip = 0, off = 0;
    return {
      // s: { slip: 0-1, loose: 0-1 (fuera de pista o barro), sp: velocidad 0-1 }
      update(dt, s) {
        const t = ctx.currentTime, set = (p, v) => p.setTargetAtTime(v, t, 0.04);
        slip += (s.slip * (1 - s.loose) - slip) * Math.min(1, dt * 9); off += (s.loose - off) * Math.min(1, dt * 14);
        set(skid.gain, 0.5 * slip * Math.min(1, s.sp * 1.4)); if (recS) { set(skidF.frequency, 1100 + 700 * slip); set(recS.playbackRate, 0.72 + 0.16 * s.sp); } else set(skidF.frequency, 330 + 200 * s.sp + 90 * slip);
        set(gravel.gain, (recG ? 0.75 : 0.5) * off * Math.min(1, s.sp * 1.6)); set(st.playbackRate, recG ? 0.75 + 0.35 * s.sp : 0.55 + 0.6 * s.sp);
        set(rum.gain, (recG ? 0.35 : 0.55) * off * Math.min(1, s.sp * 1.6));
      },
      stop() { const t = ctx.currentTime; for (const g of [skid, gravel, rum]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.04); } nodes.forEach(n => n.stop(t + 0.3)); setTimeout(() => { for (const g of [skid, gravel, rum]) g.disconnect(); }, 500); },
    };
  }

  // ---------- Uso en el juego ----------
  let ctx = null, master = null, voices = [], tyres = null, prev = null, muted = false, hush = 1;
  try { muted = localStorage.getItem('polvareda.silencio') === '1'; } catch (e) {}
  const level = () => muted ? 0 : hush * 1.4;
  const clear = () => { voices.forEach(v => v.v.stop()); voices = []; if (tyres) { tyres.stop(); tyres = null; } };
  // El navegador solo deja sonar después de que el jugador toque la pantalla
  function unlock() {
    if (!ctx) {
      const AC = G.AudioContext || G.webkitAudioContext; if (!AC) return;
      try { ctx = new AC(); } catch (e) { return; }
      const c = ctx.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 6; c.attack.value = 0.004; c.release.value = 0.15;
      master = ctx.createGain(); master.gain.value = level(); master.connect(c).connect(ctx.destination);
    }
    if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {});
  }
  if (G.document) {
    for (const t of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(t, unlock, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else ctx.resume().catch(() => {}); });
  }
  const setLevel = () => { if (master) master.gain.setTargetAtTime(level(), ctx.currentTime, 0.04); };
  const bankOf = id => (ENGINES[id] || ENGINES.chispa).bank;
  let list = null, blip = 0;
  G.Engine = {
    ENGINES, Voice, Tyres,
    // offroad = parte de la velocidad que conserva fuera de pista (0,5 a 0,92): cuanto menos, más se ahoga
    bog: offroad => Math.max(0, Math.min(1, (0.95 - offroad) / 0.42)),
    // Pitido de la cuenta atrás, como en las recreativas: tres iguales y el de salida, más agudo y largo
    beep(go) {
      if (!ctx || muted) return;
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + 0.01, d = go ? 0.6 : 0.18;
      o.type = 'square'; o.frequency.value = go ? 1046.5 : 523.25; f.type = 'lowpass'; f.frequency.value = 2600;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.2, t + 0.006); g.gain.setValueAtTime(0.2, t + d); g.gain.linearRampToValueAtTime(0, t + d + 0.05);
      o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + d + 0.08);
    },
    get muted() { return muted; },
    mute(on) { muted = on; try { localStorage.setItem('polvareda.silencio', on ? '1' : '0'); } catch (e) {} setLevel(); },
    // cars: [{ id, vMax, offroad }] en el orden de la carrera; me: cuál es el tuyo
    start(cars, me) { this.stop(); list = { cars, me }; blip = 0; },
    // Cada imagen: st = coches de la carrera; counting: en la salida; quiet: en pausa
    update(dt, st, counting, quiet) {
      if (hush !== (quiet ? 0 : 1)) { hush = quiet ? 0 : 1; setLevel(); }
      if (!list || !ctx || muted || quiet) return;
      if (!voices.length) voices = list.cars.map((c, i) => ({ v: Voice(ctx, c.id, master, i === list.me, bankOf(c.id)), sp: 0, acc: 0 }));
      blip += dt;
      const me = st[list.me];
      if (!tyres) tyres = Tyres(ctx, master, SKID, GRAVEL);
      tyres.update(dt, { slip: me.drifting && !me.air ? Math.min(1, 0.35 + (me.drift || 0)) : 0, loose: me.air ? 0 : me.off ? 1 : me.mud ? 0.6 : 0, sp: Math.min(1, me.speed / list.cars[list.me].vMax) });
      voices.forEach((o, i) => {
        const c = st[i], own = i === list.me; if (!c) return;
        o.acc += ((c.speed - o.sp) / dt - o.acc) * Math.min(1, dt * 10); o.sp = c.speed;
        const dx = c.x - me.x, d = Math.hypot(dx, c.z - me.z);
        // en la salida, acelerones; en carrera el coche va siempre a fondo salvo cuando frena de golpe
        const gas = counting ? (Math.sin(blip * (own ? 5.2 : 4.1 + i * 0.7) + i * 2) > 0.1 ? 0.75 : 0.05) : c.finished ? 0.35 : c.off ? 1 : o.acc < -9 ? 0.1 : 1;
        const bog = c.air || counting ? 0 : this.bog(list.cars[i].offroad) * (c.off ? 1 : c.mud ? 0.5 : 0);
        o.v.update(dt, { bog, air: c.air, x: c.speed / list.cars[i].vMax, gas, free: counting, slip: c.drifting ? Math.min(1, (c.drift || 0.5) * 1.3) : 0, vol: c.gone ? 0 : own ? (counting ? 0.5 : 0.8) : 0.42 / (1 + d * d / 120), pan: own ? 0 : Math.max(-0.8, Math.min(0.8, dx / 25)) });
      });
    },
    stop() { clear(); list = null; if (prev) { prev.v.stop(); prev = null; } },
    // Garaje: dos acelerones y se apaga
    preview(id) { unlock(); if (!ctx || muted) return; if (prev) prev.v.stop(); if (hush !== 1) { hush = 1; setLevel(); } prev = { v: Voice(ctx, id, master, true, bankOf(id)), t: 0 }; },
    tick(dt) {
      if (!prev) return; prev.t += dt; const t = prev.t;
      if (t > 2.6) { prev.v.stop(); prev = null; return; }
      prev.v.update(dt, { x: 0, free: true, slip: 0, gas: (t > 0.25 && t < 0.6) || (t > 0.95 && t < 1.6) ? 1.15 : 0, vol: t < 2.1 ? 0.75 : 0.75 * (2.6 - t) * 2, pan: 0 });
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
