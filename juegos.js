// Teclagol · sonido, teclado en pantalla y los tres juegos (teclear, penaltis, portero).
'use strict';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- Sonido ----------
const Sonido = {
  ctx: null, activo: true, conVoz: true, audio: null,
  _ctx() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.activo = false; } } return this.ctx; },
  tono(f, dur, tipo = 'sine', vol = 0.08, cuando = 0) {
    if (!this.activo) return; const c = this._ctx(); if (!c) return;
    const o = c.createOscillator(); const g = c.createGain(); const t = c.currentTime + cuando;
    o.type = tipo; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur);
  },
  tecla(combo) { this.tono(420 + Math.min(combo, 40) * 9, 0.06, 'triangle', 0.05); },
  error() { this.tono(140, 0.18, 'sawtooth', 0.06); },
  pito() { this.tono(2100, 0.12, 'square', 0.04); this.tono(2100, 0.3, 'square', 0.04, 0.16); },
  gol() {
    [523, 659, 784, 1047].forEach((f, i) => this.tono(f, 0.22, 'triangle', 0.09, i * 0.09));
    if (!this.activo) return; const c = this._ctx(); if (!c) return;
    // Grada: ruido filtrado que sube y baja
    const n = c.sampleRate * 1.4; const buf = c.createBuffer(1, n, c.sampleRate); const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / n);
    const s = c.createBufferSource(); s.buffer = buf; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.6;
    const g = c.createGain(); g.gain.value = 0.12; s.connect(f).connect(g).connect(c.destination); s.start();
  },
  fallo() { [330, 262, 196].forEach((f, i) => this.tono(f, 0.25, 'sine', 0.08, i * 0.13)); },
  premio() { [784, 988, 1175, 1568].forEach((f, i) => this.tono(f, 0.18, 'sine', 0.08, i * 0.07)); },
  voz(fichero) {
    if (!this.conVoz) return;
    try { if (this.audio) this.audio.pause(); this.audio = new Audio('voz/' + fichero + '.mp3'); this.audio.play().catch(() => {}); if (typeof Banda !== 'undefined') Banda.agachar(this.audio); } catch (e) { /* sin voz */ }
  },
  callar() { if (this.audio) { this.audio.pause(); this.audio = null; } },
};

// ---------- Entrada de teclado (física y de móvil) ----------
const Entrada = {
  fn: null, muerta: false,
  iniciar() {
    const cap = $('#captura');
    document.addEventListener('keydown', (e) => {
      if (!this.fn || e.ctrlKey || e.metaKey) return;
      if (e.key === 'Escape') { App.salir(); return; }
      if (e.key === 'Dead') { this.muerta = true; return; }
      if (e.key.length !== 1) return;
      e.preventDefault();
      let k = e.key;
      if (this.muerta) { const a = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ú' }[k]; if (a) k = a; }
      this.muerta = false; cap.value = '';
      this.fn(k);
    });
    cap.addEventListener('input', (e) => {
      const v = e.data || cap.value; cap.value = '';
      if (this.fn && v && !e.isComposing) [...v].forEach((c) => this.fn(c));
    });
    document.addEventListener('pointerdown', (e) => {
      if (this.fn && matchMedia('(pointer:coarse)').matches && !e.target.closest('button')) setTimeout(() => cap.focus(), 0);
    });
  },
  activar(fn) { this.fn = fn; this.muerta = false; },
  parar() { this.fn = null; $('#captura').blur(); },
};

// ---------- Teclado y manos en pantalla ----------
const Teclado = {
  html(disponibles) {
    const fila = (ks, n) => `<div class="fila f${n}">` + ks.map((k) => {
      if (k[0] === '⇧') return `<div class="tecla ancha" data-k="${k}" data-d="${k === '⇧i' ? 'mi' : 'md'}">⇧</div>`;
      const bloq = disponibles && !disponibles.has(k) ? ' bloq' : '';
      return `<div class="tecla${k === 'f' || k === 'j' ? ' base' : ''}${bloq}" data-k="${k}" data-d="${DEDO[k] || 'md'}">${k}</div>`;
    }).join('') + '</div>';
    return FILAS.map(fila).join('') + '<div class="fila"><div class="tecla espacio" data-k=" " data-d="pu"></div></div>';
  },
  mano(lado) {
    const dedos = lado === 'i' ? [['mi', 4, 38], ['ai', 26, 54], ['ci', 48, 62], ['ii', 70, 52], ['pu', 96, 24]] : [['pu', 4, 24], ['id', 30, 52], ['cd', 52, 62], ['ad', 74, 54], ['md', 96, 38]];
    return `<svg viewBox="0 0 120 110" aria-hidden="true"><rect x="${lado === 'i' ? 4 : 30}" y="62" width="86" height="44" rx="18" class="palma"/>` +
      dedos.map(([d, x, h]) => `<rect data-d="${d}${d === 'pu' ? lado : ''}" x="${x}" y="${d === 'pu' ? 62 : 70 - h}" width="19" height="${d === 'pu' ? 30 : h + 8}" rx="9.5" class="dedo"${d === 'pu' ? ` transform="rotate(${lado === 'i' ? 28 : -28} ${x + 9} 80)"` : ''}/>`).join('') + '</svg>';
  },
  // Qué teclas hay que pulsar para un carácter, con el Mayús de la mano contraria
  necesarias(c) {
    return partes(c).map((k, _, todas) => {
      if (k !== '⇧') return k;
      const base = todas[todas.length - 1]; return MANO_IZQ.has(DEDO[base]) ? '⇧d' : '⇧i';
    });
  },
  iluminar(raiz, c, conPista) {
    raiz.querySelectorAll('.ilumina').forEach((e) => e.classList.remove('ilumina'));
    document.querySelectorAll('.mano .ilumina').forEach((e) => e.classList.remove('ilumina'));
    if (c == null || !conPista) return '';
    const ks = this.necesarias(c);
    ks.forEach((k) => {
      const t = raiz.querySelector(`[data-k="${CSS.escape(k)}"]`); if (t) t.classList.add('ilumina');
      const d = k === '⇧i' ? 'mi' : k === '⇧d' ? 'md' : DEDO[k];
      if (d === 'pu') document.querySelectorAll('.mano [data-d^="pu"]').forEach((e) => e.classList.add('ilumina'));
      else { const e = document.querySelector(`.mano [data-d="${d}"]`); if (e) { e.classList.add('ilumina'); e.style.setProperty('--c', `var(--d-${d})`); } }
    });
    const base = ks[ks.length - 1];
    if (c === ' ') return 'Espacio con el <b>pulgar</b>';
    let t = `<b>${esc(c)}</b> con el <b>${NOMBRE_DEDO[DEDO[base]]}</b>`;
    if (ks.includes('´')) t = `Primero la tilde <b>´</b> y después la <b>${base}</b>`;
    if (ks[0][0] === '⇧') t = `Mantén <b>⇧ Mayús</b> con el otro meñique y pulsa <b>${base}</b>`;
    return t;
  },
  pulsar(raiz, c, mal) {
    const k = partes(c).pop(); const t = raiz.querySelector(`[data-k="${CSS.escape(k)}"]`); if (!t) return;
    t.classList.add(mal ? 'mal' : 'pulsada'); setTimeout(() => t.classList.remove('mal', 'pulsada'), 160);
  },
};

// ---------- Juego 1: teclear (entreno, partido, examen) ----------
const Teclear = {
  s: null,
  empezar(cfg) {
    // cfg: {tipo, titulo, lineas[], pista, rivalPpm, rivalNombre, disponibles:Set}
    const p = App.perfil;
    const s = this.s = { ...cfg, i: 0, pos: 0, bien: 0, mal: 0, combo: 0, maxCombo: 0, activo: 0, ultima: 0, goles: 0, contra: 0, pausa: false, tiempoJugada: 0, tick: null, falladas: {} };
    $('#t-titulo').innerHTML = esc(cfg.titulo);
    $('#t-teclado').innerHTML = Teclado.html(cfg.disponibles);
    $('#t-manos-i').innerHTML = Teclado.mano('i'); $('#t-manos-d').innerHTML = Teclado.mano('d');
    $('#t-combo').textContent = '';
    const balon = Penaltis.balon();
    $('#t-campo').innerHTML = cfg.tipo === 'partido'
      ? `<div class="marcador"><span>${esc(p.nombre)}</span><b id="t-goles">0</b><i>–</i><b id="t-contra">0</b><span>${esc(cfg.rivalNombre)}</span></div>
         <div class="cesped"><span class="porteria-d">${Tema.t('porteria', '🥅')}</span><span id="t-rival" class="ficha rival">${Tema.t('rivalFicha', '🏃')}</span><span id="t-balon" class="ficha">${balon}</span></div>
         <div id="t-aviso" class="aviso-campo">${Tema.t('avisoPartido', 'Completa la jugada antes de que el rival llegue a la portería')}</div>`
      : `<div class="cesped"><span class="porteria-d">${Tema.t('porteria', '🥅')}</span><span id="t-balon" class="ficha">${balon}</span></div>`;
    this.linea();
    Entrada.activar((c) => this.tecla(c));
  },
  linea() {
    const s = this.s; const texto = s.lineas[s.i]; s.pos = 0; s.tiempoJugada = 0;
    // Palabras enteras: una palabra nunca se parte entre dos líneas
    let n = 0;
    $('#t-texto').innerHTML = texto.split(' ').map((w, k, arr) => {
      const letras = [...w].map((c) => `<span data-n="${n++}">${esc(c)}</span>`).join('');
      const espacio = k < arr.length - 1 ? `<span class="esp" data-n="${n++}"> </span>` : '';
      return `<span class="palabra">${letras}</span>${espacio}`;
    }).join('');
    s.chars = [...texto]; this.pintar();
    if (s.tipo === 'partido') { $('#t-rival').style.left = '3%'; }
  },
  pintar() {
    const s = this.s; const spans = $('#t-texto').querySelectorAll('[data-n]');
    spans.forEach((e, n) => { e.classList.toggle('hecho', n < s.pos); e.classList.toggle('actual', n === s.pos); });
    const act = spans[s.pos]; if (act && act.scrollIntoView && act.offsetTop > $('#t-texto').clientHeight) act.scrollIntoView({ block: 'center' });
    const total = s.tipo === 'partido' ? s.chars.length : s.lineas.reduce((a, l) => a + [...l].length, 0);
    const hecho = s.tipo === 'partido' ? s.pos : s.lineas.slice(0, s.i).reduce((a, l) => a + [...l].length, 0) + s.pos;
    $('#t-balon').style.left = 3 + (hecho / total) * 88 + '%';
    $('#t-pista').innerHTML = Teclado.iluminar($('#t-teclado'), s.chars[s.pos], s.pista);
    const min = s.activo / 60000;
    $('#t-ppm').textContent = min > 0.03 ? Math.round(s.bien / min) : 0;
    $('#t-prec').textContent = (s.bien + s.mal ? Math.round((s.bien / (s.bien + s.mal)) * 100) : 100) + '%';
  },
  tecla(c) {
    const s = this.s; if (!s || s.pausa) return;
    const ahora = performance.now(); const dt = s.ultima ? Math.min(ahora - s.ultima, 4000) : 0; s.ultima = ahora;
    const esperado = s.chars[s.pos]; const p = App.perfil;
    if (s.tipo === 'partido' && !s.tick) this.reloj();
    if (c === esperado) {
      s.activo += dt; s.bien++; s.combo++; s.maxCombo = Math.max(s.maxCombo, s.combo); s.pos++;
      registrar(p, esperado, true, dt); Sonido.tecla(s.combo); Teclado.pulsar($('#t-teclado'), esperado, false);
      const cb = $('#t-combo');
      if (s.combo >= 10 && s.combo % 5 === 0) { cb.innerHTML = `<b>${s.combo >= 30 ? '🔥' : '⚡'} ${s.combo} seguidas</b>`; cb.classList.toggle('fuego', s.combo >= 30); }
      if (s.pos >= s.chars.length) return this.finLinea(true);
    } else {
      s.activo += dt; s.mal++; s.combo = 0; $('#t-combo').textContent = '';
      s.falladas[esperado] = (s.falladas[esperado] || 0) + 1;
      registrar(p, esperado, false, 0); Sonido.error(); Teclado.pulsar($('#t-teclado'), esperado, true);
      const t = $('#t-texto'); t.classList.remove('temblor'); void t.offsetWidth; t.classList.add('temblor');
      const sp = t.querySelector(`[data-n="${s.pos}"]`); if (sp) sp.classList.add('fallado');
    }
    this.pintar();
  },
  reloj() {
    // El rival corre hacia la portería mientras dura la jugada
    const s = this.s; const limite = (s.chars.length / (s.rivalPpm / 60)) * 1000; let antes = performance.now();
    s.tick = setInterval(() => {
      const ah = performance.now(); if (!s.pausa) s.tiempoJugada += ah - antes; antes = ah;
      const r = $('#t-rival'); if (!r) return;
      r.style.left = 3 + Math.min(1, s.tiempoJugada / limite) * 88 + '%';
      if (s.tiempoJugada >= limite && !s.pausa) this.finLinea(false);
    }, 60);
  },
  finLinea(completa) {
    const s = this.s; clearInterval(s.tick); s.tick = null;
    if (s.tipo !== 'partido') {
      if (s.i + 1 < s.lineas.length) { s.i++; this.linea(); return; }
      Sonido.gol(); return this.fin();
    }
    s.pausa = true; const av = $('#t-aviso');
    if (completa) { s.goles++; $('#t-goles').textContent = s.goles; av.innerHTML = `<b class="gol">${Tema.t('gol', '¡GOOOL!')}</b>`; Sonido.gol(); App.confeti(30); }
    else { s.contra++; $('#t-contra').textContent = s.contra; av.innerHTML = `<b class="gol-rival">${Tema.t('golRival', 'Gol de {r}', { r: esc(s.rivalNombre) })}</b>`; Sonido.fallo(); }
    setTimeout(() => {
      if (this.s !== s) return;
      if (s.i + 1 < s.lineas.length) { s.i++; s.pausa = false; s.ultima = 0; av.textContent = `${Tema.t('jugada', 'Jugada')} ${s.i + 1} de ${s.lineas.length}`; this.linea(); }
      else this.fin();
    }, 1500);
  },
  fin() {
    const s = this.s; this.parar();
    const min = Math.max(s.activo / 60000, 0.02);
    App.fin({ tipo: s.tipo, ppm: Math.round(s.bien / min), prec: s.bien + s.mal ? Math.round((s.bien / (s.bien + s.mal)) * 100) : 100,
      errores: s.mal, combo: s.maxCombo, chars: s.bien, goles: s.goles, contra: s.contra, falladas: s.falladas });
  },
  parar() { if (this.s) clearInterval(this.s.tick); this.s = null; Entrada.parar(); },
};

// ---------- Juego 2: penaltis ----------
const Penaltis = {
  s: null, TIROS: 6,
  empezar(m) {
    const s = this.s = { m, n: 0, goles: 0, chars: 0, mal: 0, t: null, marcas: [], espera: true };
    this.marcas(); $('#pe-msg').innerHTML = Tema.t('instrPenaltis', '<b>Teclea lo que pone en el balón</b><small>antes de que se acabe el tiempo</small>');
    $('#pe-objetivo').textContent = ''; $('#pe-balon').innerHTML = this.balon();
    Entrada.activar((c) => this.tecla(c));
    setTimeout(() => { if (this.s === s) this.tiro(); }, 1800);
  },
  balon() {
    const p = App.perfil;
    if (Tema.id === 'rock') { const g = TIENDA.guitarra.find((x) => x.id === p.guitarra) || TIENDA.guitarra[0]; return `<img class="balon-img micro" src="img/rock/tienda/guitarra-${g.id}.webp" alt="🎸">`; }
    if (Tema.id === 'musica') { const m = TIENDA.micro.find((x) => x.id === p.micro) || TIENDA.micro[0]; return `<img class="balon-img micro" src="img/musica/tienda/micro-${m.id}.webp" alt="🎤">`; }
    const b = TIENDA.balon.find((x) => x.id === p.balon) || TIENDA.balon[0]; return `<img class="balon-img" src="img/tienda/balon-${b.id}.webp" alt="${b.ic}">`;
  },
  marcas() { const s = this.s; $('#pe-marcas').innerHTML = Array.from({ length: this.TIROS }, (_, i) => `<i class="${s.marcas[i] || ''}"></i>`).join(''); },
  tiro() {
    const s = this.s; const p = App.perfil; if (s.n >= this.TIROS) return this.fin();
    const palabra = s.m.n >= 2 && s.n >= this.TIROS / 2;
    s.obj = Generador.objetivo(p, s.m, palabra); s.pos = 0; s.espera = false; s.ultima = performance.now();
    const base = [...s.obj].reduce((a, c) => a + partes(c).reduce((x, k) => x + tecla(p, k).t, 0), 0);
    s.limite = limitar(base * 2.6 + 1300, 2200, 11000) * App.modo().tiempo; s.ini = performance.now();
    $('#pe-msg').textContent = ''; Sonido.pito();
    const b = $('#pe-balon'); b.className = 'balon-penalti'; $('#pe-portero').className = 'portero';
    this.pintarObjetivo();
    clearInterval(s.t);
    s.t = setInterval(() => {
      const q = 1 - (performance.now() - s.ini) / s.limite; $('#pe-tiempo').style.width = Math.max(0, q) * 100 + '%';
      if (q <= 0) this.resolver(false);
    }, 50);
  },
  pintarObjetivo() { const s = this.s; $('#pe-objetivo').innerHTML = [...s.obj].map((c, i) => `<span class="${i < s.pos ? 'hecho' : ''}">${esc(c)}</span>`).join(''); },
  tecla(c) {
    const s = this.s; if (!s || s.espera) return; const p = App.perfil; const ahora = performance.now();
    const esperado = [...s.obj][s.pos];
    if (c === esperado) {
      registrar(p, esperado, true, ahora - s.ultima); s.ultima = ahora; s.pos++; s.chars++; Sonido.tecla(s.pos); this.pintarObjetivo();
      if (s.pos >= [...s.obj].length) this.resolver(true);
    } else {
      registrar(p, esperado, false, 0); s.mal++; Sonido.error();
      if ([...s.obj].length === 1) this.resolver(false); else { s.ini -= s.limite * 0.12; const o = $('#pe-objetivo'); o.classList.remove('temblor'); void o.offsetWidth; o.classList.add('temblor'); }
    }
  },
  resolver(gol) {
    const s = this.s; if (s.espera) return; s.espera = true; clearInterval(s.t);
    const lado = Math.random() < 0.5 ? 'izq' : 'der';
    $('#pe-balon').classList.add(gol ? 'gol-' + lado : 'parado');
    $('#pe-portero').classList.add(gol ? (lado === 'izq' ? 'tira-der' : 'tira-izq') : 'para');
    s.marcas[s.n] = gol ? 'si' : 'no'; if (gol) { s.goles++; Sonido.gol(); App.confeti(20); } else Sonido.fallo();
    $('#pe-msg').innerHTML = gol ? `<b class="gol">${Tema.t('golPenalti', '¡GOOOL!')}</b>` : `<b class="gol-rival">${Tema.t('paradon', '¡Paradón del portero!')}</b>`;
    s.n++; this.marcas();
    setTimeout(() => { if (this.s === s) this.tiro(); }, 1500);
  },
  fin() {
    const s = this.s; this.parar();
    App.fin({ tipo: 'penaltis', goles: s.goles, tiros: this.TIROS, perfecto: s.goles === this.TIROS, chars: s.chars, errores: s.mal,
      prec: s.chars + s.mal ? Math.round((s.chars / (s.chars + s.mal)) * 100) : 0 });
  },
  parar() { if (this.s) clearInterval(this.s.t); this.s = null; Entrada.parar(); },
};

// ---------- Juego 3: portero ----------
const Portero = {
  s: null, META: 40,
  empezar(m) {
    const p = App.perfil;
    const s = this.s = { m, balones: [], paradas: 0, vidas: 3, mal: 0, raf: 0, sigue: 0, antes: 0,
      caida: limitar(mediaTiempo(p) * 6.5, 3800, 9000) * App.modo().tiempo };
    $('#po-zona').querySelectorAll('.balon-p').forEach((e) => e.remove());
    $('#po-msg').innerHTML = Tema.t('instrPortero', '<b>¡Que no entre ninguno!</b><small>Teclea la letra de cada balón para pararlo</small>');
    this.marcador(); Entrada.activar((c) => this.tecla(c));
    setTimeout(() => { if (this.s !== s) return; $('#po-msg').textContent = ''; Sonido.pito(); s.antes = performance.now(); s.raf = requestAnimationFrame((t) => this.bucle(t)); }, 1800);
  },
  marcador() { const s = this.s; $('#po-vidas').textContent = Tema.t('vidaPortero', '🧤').repeat(s.vidas) + '✖️'.repeat(3 - s.vidas); $('#po-paradas').textContent = s.paradas; },
  nuevo() {
    const s = this.s; const c = Generador.objetivo(App.perfil, s.m, false);
    const e = document.createElement('div'); e.className = 'balon-p'; e.innerHTML = `<span>${esc(c)}</span>`;
    const x = 8 + Math.random() * 84; e.style.left = x + '%'; $('#po-zona').appendChild(e);
    s.balones.push({ c, e, y: 0, nace: performance.now() });
  },
  bucle(t) {
    const s = this.s; if (!s) return; const dt = Math.min(t - s.antes, 100); s.antes = t;
    const caida = s.caida * Math.max(0.42, 1 - s.paradas * 0.02);
    s.sigue -= dt; if (s.sigue <= 0 && s.balones.length < 6) { this.nuevo(); s.sigue = caida / 2.4; }
    for (const b of [...s.balones]) {
      b.y += dt / caida; b.e.style.top = b.y * 88 + '%'; b.e.style.setProperty('--e', 0.55 + b.y * 0.6);
      if (b.y >= 1) {
        s.balones.splice(s.balones.indexOf(b), 1); b.e.classList.add('dentro'); setTimeout(() => b.e.remove(), 400);
        registrar(App.perfil, b.c, false, 0); s.vidas--; Sonido.fallo(); this.marcador();
        const z = $('#po-zona'); z.classList.remove('temblor'); void z.offsetWidth; z.classList.add('temblor');
        if (s.vidas <= 0) return this.fin();
      }
    }
    s.raf = requestAnimationFrame((x) => this.bucle(x));
  },
  tecla(c) {
    const s = this.s; if (!s || !s.raf) return;
    const b = s.balones.filter((x) => x.c === c).sort((a, z) => z.y - a.y)[0];
    if (!b) { s.mal++; Sonido.error(); return; }
    s.balones.splice(s.balones.indexOf(b), 1); b.e.classList.add('parado'); setTimeout(() => b.e.remove(), 300);
    registrar(App.perfil, c, true, 0); s.paradas++; Sonido.tecla(s.paradas); this.marcador();
    if (s.paradas >= this.META) this.fin();
  },
  fin() {
    const s = this.s; this.parar();
    App.fin({ tipo: 'portero', paradas: s.paradas, chars: s.paradas, errores: s.mal, completo: s.paradas >= this.META });
  },
  parar() { if (this.s) cancelAnimationFrame(this.s.raf); this.s = null; Entrada.parar(); document.querySelectorAll('.balon-p').forEach((e) => e.remove()); },
};
