// Teclagol · temática de música: canciones propias, sintetizador y dos juegos arcade (karaoke y monta el escenario).
// Letras y melodías escritas para el juego: no son de ninguna canción existente.
'use strict';

// notas: la melodía en MIDI (cada letra bien escrita toca la siguiente); bajo: una nota por compás para el acompañamiento
const CANCIONES = [
  { id: 'neon', titulo: 'Brillo de neón', bpm: 118,
    notas: [72, 72, 74, 76, 76, 74, 72, 71, 69, 71, 72, 74, 72, 71, 69, 67, 72, 72, 74, 76, 79, 77, 76, 74, 72, 74, 76, 77, 76, 74, 72, 72],
    bajo: [48, 45, 41, 43],
    lineas: ['Enciende la luz, que empieza el show', 'Mis dedos bailan al compás', 'Cada tecla suena como una canción',
      'Y nadie nos puede parar', 'Brillo de neón, brillo de neón', 'Late fuerte mi corazón'] },
  { id: 'gira', titulo: 'Gira mundial', bpm: 124,
    notas: [67, 71, 74, 74, 72, 71, 69, 67, 67, 69, 71, 72, 71, 69, 67, 66, 67, 71, 74, 76, 74, 72, 71, 69, 71, 72, 74, 72, 71, 69, 67, 67],
    bajo: [43, 40, 36, 38],
    lineas: ['Hoy Madrid, mañana Tokio', 'Mil ciudades por cantar', 'Con la maleta llena de sueños',
      'Vamos juntos a volar', 'Gira mundial, gira mundial', 'El mundo entero va a bailar'] },
  { id: 'ensayo', titulo: 'Ensayo infinito', bpm: 110,
    notas: [69, 69, 72, 69, 67, 69, 64, 64, 65, 67, 69, 67, 65, 64, 62, 64, 69, 71, 72, 74, 72, 71, 69, 67, 65, 67, 69, 71, 69, 68, 69, 69],
    bajo: [45, 41, 43, 40],
    lineas: ['Uno, dos, tres, otra vez', 'Ensayamos sin parar', 'Si me caigo me levanto',
      'Y lo vuelvo a intentar', 'Paso a paso, nota a nota', 'Hasta el cielo vamos a llegar'] },
  { id: 'luces', titulo: 'Luces en el estadio', bpm: 92,
    notas: [65, 69, 72, 72, 70, 69, 67, 65, 64, 65, 67, 69, 67, 65, 64, 62, 65, 69, 72, 77, 76, 74, 72, 70, 69, 70, 72, 74, 72, 70, 69, 65],
    bajo: [41, 38, 34, 36],
    lineas: ['Mira las luces del estadio', 'Brillan solo para ti', 'Cada voz es una estrella',
      'Que no deja de lucir', 'Levanta tu luz al cielo', 'Esta noche es para ti'] },
];

// Canciones de la banda de rock (letra y melodía propias, no son de ningún grupo real)
const CANCIONES_ROCK = [
  { id: 'trueno', titulo: 'Dedos de trueno', bpm: 140,
    notas: [64, 64, 67, 69, 69, 67, 64, 62, 64, 67, 69, 71, 69, 67, 64, 64, 69, 69, 72, 74, 72, 69, 67, 64, 67, 69, 71, 72, 71, 69, 67, 64],
    bajo: [40, 40, 45, 43],
    lineas: ['Enchufa la guitarra ya', 'Que el local va a temblar', 'Diez dedos y un teclado', 'Hoy salimos a tocar', 'Somos fuego, somos rock', 'Que suene fuerte el corazón'] },
  { id: 'carretera', titulo: 'Carretera y furgoneta', bpm: 128,
    notas: [62, 62, 66, 69, 69, 66, 64, 62, 64, 66, 67, 69, 67, 66, 64, 62, 69, 69, 71, 74, 71, 69, 67, 66, 67, 69, 71, 69, 67, 66, 64, 62],
    bajo: [38, 43, 45, 38],
    lineas: ['Cargamos la furgoneta', 'Rumbo a la ciudad', 'Cada pueblo es un concierto', 'Cada noche, un lugar más', 'Carretera, carretera', 'El rock no se va a parar'] },
  { id: 'garaje', titulo: 'Desde el garaje', bpm: 120,
    notas: [69, 69, 72, 74, 72, 69, 67, 64, 67, 69, 72, 69, 67, 64, 62, 64, 69, 72, 74, 76, 74, 72, 69, 67, 69, 72, 74, 72, 69, 67, 64, 69],
    bajo: [45, 43, 41, 40],
    lineas: ['Empezamos en un garaje', 'Con dos cables y un tambor', 'Los vecinos protestaban', 'Pero sonaba mejor', 'Desde el garaje al escenario', 'Paso a paso, con valor'] },
  { id: 'luces', titulo: 'Encended las luces', bpm: 96,
    notas: [64, 67, 71, 71, 69, 67, 66, 64, 62, 64, 66, 67, 66, 64, 62, 59, 64, 67, 71, 76, 74, 71, 69, 67, 66, 67, 69, 71, 69, 67, 66, 64],
    bajo: [40, 36, 38, 35],
    lineas: ['Encended todas las luces', 'Que esta noche es de verdad', 'Mil voces cantan conmigo', 'Nadie se quiere marchar', 'Levanta la mano al cielo', 'Que el rock nos hace volar'] },
];

// ---------- Sintetizador: la melodía de cada letra y un acompañamiento sencillo ----------
const Melodia = {
  hz(m) { return 440 * Math.pow(2, (m - 69) / 12); },
  nota(m, dur = 0.3, vol = 0.07) {
    if (!Sonido.activo) return; const c = Sonido._ctx(); if (!c) return; const t = c.currentTime;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const vib = c.createOscillator(); const vg = c.createGain(); vib.frequency.value = 5.5; vg.gain.value = 3; vib.connect(vg);
    [['triangle', 1, 1], ['sine', 2, 0.35]].forEach(([tipo, mult, v]) => {
      const o = c.createOscillator(); const og = c.createGain(); o.type = tipo; o.frequency.value = this.hz(m) * mult; og.gain.value = v;
      vg.connect(o.frequency); o.connect(og).connect(g); o.start(t); o.stop(t + dur + 0.05);
    });
    vib.start(t); vib.stop(t + dur + 0.05); g.connect(c.destination);
  },
  golpe(tipo, t) {
    const c = Sonido.ctx; const g = c.createGain(); g.connect(c.destination);
    if (tipo === 'bombo') {
      const o = c.createOscillator(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.18);
      g.gain.setValueAtTime(0.13, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.connect(g); o.start(t); o.stop(t + 0.25); return;
    }
    const n = Math.round(c.sampleRate * 0.05); const b = c.createBuffer(1, n, c.sampleRate); const d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000;
    g.gain.value = 0.035; s.connect(f).connect(g); s.start(t);
  },
  bajo(m, t, dur) {
    const c = Sonido.ctx; const o = c.createOscillator(); const g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = this.hz(m);
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.045, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f).connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
  },
  // Programa el acompañamiento por adelantado en tandas cortas (no se desfasa aunque la pestaña vaya lenta)
  ritmo(cancion) {
    this.parar(); if (!Sonido.activo || !Sonido._ctx()) return;
    const c = Sonido.ctx; const negra = 60 / cancion.bpm; let t = c.currentTime + 0.1; let n = 0;
    this.timer = setInterval(() => {
      while (t < c.currentTime + 0.4) {
        if (n % 2 === 0) this.golpe('bombo', t);
        this.golpe('plato', t + negra / 2);
        if (n % 4 === 0) this.bajo(cancion.bajo[(n / 4) % cancion.bajo.length], t, negra * 3.6);
        t += negra; n++;
      }
    }, 100);
  },
  parar() { clearInterval(this.timer); this.timer = null; },
};

// ---------- Juegos arcade de la temática ----------
Object.assign(Arcade.JUEGOS, {
  karaoke: { n: 'Karaoke', ic: '🎙️', fondo: 'karaoke', obj: 'karaoke', medallas: [1200, 3000, 5500], nuevo: true,
    d: 'Canta escribiendo: cada letra toca una nota de la canción. Termina cada verso antes de que la barra llegue al final.' },
  montaje: { n: 'Monta el escenario', ic: '🏗️', fondo: 'montaje', obj: 'escenario', medallas: [1500, 3500, 6000], nuevo: true,
    d: 'Un minuto para montar el concierto: escribe la palabra de cada caja y su pieza aparece en el escenario.' },
});

// La letra de una canción, adaptada a las teclas que ya sabe el jugador
function letraPosible(l, per) {
  l = l.replace(/[¡!¿?]/g, '');
  if (!per.tilde) l = l.normalize('NFD').replace(/́/g, '').normalize('NFC');
  if (!per.shift) l = l.toLowerCase();
  if (!per.letras.has(',')) l = l.replace(/,/g, '');
  if (!per.letras.has('.')) l = l.replace(/\./g, '');
  l = l.replace(/\s+/g, ' ').trim();
  return seTeclea(l, per) ? l : null;
}

Arcade.karaoke = {
  preparar(s) {
    const p = App.perfil; const per = permitidasHasta(Math.min(moduloActual(p), 9));
    const lista = this.CANCIONES || (Tema.id === 'rock' ? CANCIONES_ROCK : CANCIONES); const otras = lista.filter((c) => c.id !== Arcade.ultimaCancion); const can = elegir(otras.length ? otras : lista);
    Arcade.ultimaCancion = can.id;
    const posibles = can.lineas.map((l) => letraPosible(l, per)).filter(Boolean);
    s.cancion = can; s.completa = posibles.length === can.lineas.length; s.vidas = 3; s.aciertos = 0; s.i = 0; s.nota = 0;
    if (posibles.length >= 4) s.lineas = posibles;
    else {
      // Aún faltan letras para cantar la canción: versión de ensayo con palabras de sus teclas
      const largo = p.modo === 'normal' ? 22 : 15; s.lineas = [];
      for (let i = 0; i < 6; i++) s.lineas.push(palabrasAdaptadas(p, per, teclasFlojas(p, per.letras, 3), largo).join(' '));
    }
    Arcade.zona().innerHTML = `<div class="kara-cab"><b>♪ ${esc(can.titulo)}</b><small>${s.completa ? 'Letra completa' : posibles.length >= 4 ? 'Letra adaptada a tus teclas' : 'Versión ensayo: la letra de verdad se desbloquea al aprender más teclas'}</small></div>
      <div class="kara-letras"><div class="kara-otra" id="kr-prev"></div><div class="kara-linea" id="kr-linea"></div><div class="kara-otra" id="kr-sig"></div></div>
      <div class="kara-guia"><i id="kr-guia"></i></div><div class="kara-eq">${'<i></i>'.repeat(18)}</div>`;
    this.linea(s);
  },
  linea(s) {
    s.letras = [...s.lineas[s.i]]; s.pos = 0; s.tLinea = 0;
    s.limite = (Arcade.tiempoPara(s.lineas[s.i]) * 1.6 + 2200) * App.modo().tiempo * Math.max(0.7, 1 - s.i * 0.03);
    $('#kr-prev').textContent = s.i > 0 ? s.lineas[s.i - 1] : '';
    $('#kr-sig').textContent = s.lineas[s.i + 1] || '♪ ♪ ♪';
    this.pintar(s);
  },
  pintar(s) {
    $('#kr-linea').innerHTML = s.letras.map((c, i) => `<span class="${i < s.pos ? 'hecho' : i === s.pos ? 'actual' : ''}">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');
  },
  bucle(s, dt) {
    if (!s.sonando) { s.sonando = true; if (!Banda.cancion(s.cancion.id)) Melodia.ritmo(s.cancion); }
    if (s.pausa) return;
    s.tLinea += dt; const q = Math.min(1, s.tLinea / s.limite);
    $('#kr-guia').style.width = q * 100 + '%'; $('#kr-guia').classList.toggle('apuro', q > 0.8);
    if (q >= 1) {
      s.vidas--; s.combo = 0; s.multAntes = 1; Sonido.fallo(); Arcade.flotar('¡Te has quedado atrás!', 50, 40, 'mal'); Arcade.hud();
      if (s.vidas <= 0) return Arcade.fin();
      this.siguiente(s);
    }
  },
  siguiente(s) {
    s.i++;
    if (s.i >= s.lineas.length) {
      s.ganada = true; Arcade.sumar(500, 50, 30, '¡Canción completa!'); Sonido.gol(); App.confeti(50); return Arcade.fin();
    }
    s.pausa = true; setTimeout(() => { if (Arcade.s === s) { s.pausa = false; this.linea(s); } }, 350);
  },
  tecla(s, c) {
    if (s.pausa) return;
    const esperado = s.letras[s.pos];
    if (c !== esperado) { Arcade.fallo(esperado); const l = $('#kr-linea'); l.classList.remove('temblor'); void l.offsetWidth; l.classList.add('temblor'); return; }
    s.pos++; Arcade.acierto(esperado);
    if (esperado !== ' ' && !Banda.sonandoCancion) { Melodia.nota(s.cancion.notas[s.nota % s.cancion.notas.length]); s.nota++; }
    const eq = Arcade.zona().querySelectorAll('.kara-eq i'); eq.forEach((e) => (e.style.height = 10 + Math.random() * 90 + '%'));
    this.pintar(s);
    if (s.pos < s.letras.length) return;
    s.aciertos++; const q = s.tLinea / s.limite;
    Arcade.sumar(s.letras.length * 10, 50, 30, q < 0.6 ? '¡Perfecto!' : q < 0.85 ? '¡Bien cantado!' : '¡Justo a tiempo!');
    this.siguiente(s);
  },
};

Arcade.montaje = {
  DURACION: 60000,
  // Dónde va cada pieza en la foto del escenario vacío (porcentajes) y su ancho
  PIEZAS: [
    { id: 'pantalla', x: 50, y: 30, w: 30 }, { id: 'pie', x: 50, y: 66, w: 9 }, { id: 'altavoz', x: 9, y: 55, w: 13 },
    { id: 'altavoz', x: 91, y: 55, w: 13 }, { id: 'focos', x: 24, y: 10, w: 9 }, { id: 'focos', x: 76, y: 10, w: 9 },
    { id: 'bateria', x: 30, y: 60, w: 15 }, { id: 'teclado', x: 70, y: 62, w: 14 }, { id: 'espejos', x: 38, y: 8, w: 7 },
    { id: 'laser', x: 62, y: 8, w: 8 }, { id: 'humo', x: 17, y: 82, w: 10 }, { id: 'confeti', x: 83, y: 82, w: 10 },
    { id: 'fuego', x: 4, y: 84, w: 8 }, { id: 'pasarela', x: 50, y: 88, w: 30 },
  ],
  FONDOS: ['montaje', 'escenario-club', 'escenario-festival', 'escenario-estadio', 'escenario-arena'],
  preparar(s) {
    s.aciertos = 0; s.restante = this.DURACION * App.modo().tiempo; s.total = s.restante; s.ronda = 0; s.sigue = 200;
    Arcade.zona().innerHTML = `<div class="reloj"><i id="ar-tiempo"></i></div><div class="segundos" id="ar-seg">60</div>
      <div class="escena" id="mt-escena"></div><div class="cajas" id="mt-cajas"></div><div class="mt-cuenta" id="mt-cuenta"></div>`;
    this.ronda(s);
  },
  ronda(s) {
    s.faltan = this.PIEZAS.map((x, i) => i).sort(() => Math.random() - 0.5); s.puestas = 0;
    $('#mt-escena').innerHTML = ''; Arcade.zona().style.setProperty('--foto', `url("img/fondos/${this.FONDOS[s.ronda % this.FONDOS.length]}.webp")`);
    this.cuenta(s);
  },
  cuenta(s) { $('#mt-cuenta').textContent = `Escenario ${s.ronda + 1} · ${s.puestas}/${this.PIEZAS.length} piezas`; },
  urgencia(o) { return -o.nace; },
  nueva(s) {
    const usadas = s.obj.map((o) => o.pieza); const i = s.faltan.find((k) => !usadas.includes(k)); if (i == null) return;
    const pz = this.PIEZAS[i]; const txt = Arcade.palabra(s.aciertos >= 3 || Math.random() < 0.5);
    const e = document.createElement('div'); e.className = 'caja';
    e.innerHTML = `<img src="img/musica/iconos/${pz.id}.webp" alt=""><div class="txt">${Arcade.etiqueta(txt, 0)}</div>`;
    $('#mt-cajas').appendChild(e); s.obj.push({ txt, e, pieza: i, nace: performance.now(), pos: 0 });
  },
  bucle(s, dt) {
    s.restante -= dt;
    $('#ar-tiempo').style.width = Math.max(0, Math.min(1, s.restante / s.total)) * 100 + '%';
    const seg = Math.max(0, Math.ceil(s.restante / 1000)); const se = $('#ar-seg');
    if (se.textContent !== String(seg)) { se.textContent = seg; se.classList.toggle('apuro', seg <= 10); if (seg <= 5 && seg > 0) Sonido.tono(900, 0.06, 'square', 0.04); }
    if (s.restante <= 0) return Arcade.fin();
    s.sigue -= dt; if (s.sigue <= 0 && s.obj.length < 3) { this.nueva(s); s.sigue = 250; }
  },
  completar(s, o) {
    s.obj.splice(s.obj.indexOf(o), 1); o.e.classList.add('sale'); setTimeout(() => o.e.remove(), 300);
    s.faltan.splice(s.faltan.indexOf(o.pieza), 1); s.puestas++; s.aciertos++;
    const pz = this.PIEZAS[o.pieza]; const im = document.createElement('img'); im.className = 'pieza'; im.src = `img/musica/iconos/${pz.id}.webp`;
    im.style.left = pz.x + '%'; im.style.top = pz.y + '%'; im.style.width = pz.w + '%'; $('#mt-escena').appendChild(im);
    Melodia.nota(60 + [0, 4, 7, 12, 16, 19, 24][s.puestas % 7], 0.25, 0.06);
    Arcade.sumar(100, pz.x, Math.max(12, pz.y - 6), '');
    this.cuenta(s);
    if (!s.faltan.length) {
      s.restante += 8000 * App.modo().tiempo; s.total = Math.max(s.total, s.restante);
      Arcade.sumar(600, 50, 40, '¡Escenario listo! +8 s'); Sonido.gol(); App.confeti(40);
      s.obj.forEach((x) => x.e.remove()); s.obj = []; s.fijo = null; s.ronda++;
      setTimeout(() => { if (Arcade.s === s && s.jugando) this.ronda(s); }, 900);
    }
  },
};
