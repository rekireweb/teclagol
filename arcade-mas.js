// Teclagol · más juegos arcade, compartidos por las dos temáticas (cambian textos, fondos y adornos):
//   ritmo       «Toques de balón» / «Pista de baile»: pulsa cada letra justo cuando llega a la marca, al compás
//   autografos  «Firma autógrafos» (las dos): nombres propios con su mayúscula antes de que el fan se canse
//   memoria     «Pizarra táctica» / «Copia la coreografía»: mira la secuencia, se esconde y la repites de memoria
// y, solo en fútbol, «Cánticos de la grada»: el karaoke de musica.js con cánticos escritos para el juego.
'use strict';

Object.assign(Arcade.JUEGOS, {
  canticos: { n: 'Cánticos de la grada', ic: '📣', fondo: 'estadio-noche', obj: 'vitrina', medallas: [1200, 3000, 5500], nuevo: true, clase: 'karaoke', fin: '¡La grada en pie!',
    d: 'La afición canta contigo: cada letra toca una nota del cántico. Termina cada verso antes de que la barra llegue al final.' },
  ritmo: { n: 'Toques de balón', ic: '⚽', fondo: 'cesped-cenital', obj: 'rondo', medallas: [2000, 5000, 9000], nuevo: true, fin: '¡Qué toque!',
    d: 'Las letras llegan al compás: pulsa cada una justo cuando pase por el círculo para dar el toque. Cuanto más clavado, más puntos.' },
  autografos: { n: 'Firma autógrafos', ic: '✍️', fondo: 'estadio-cesped', obj: 'album', medallas: [1500, 4000, 8000], nuevo: true, fin: '¡Sesión de firmas cerrada!',
    d: 'Los fans hacen cola: escribe el nombre de cada uno, con su mayúscula, antes de que se canse de esperar. Tres fans tristes y se acaba.' },
  memoria: { n: 'Pizarra táctica', ic: '📋', fondo: 'vestuario', obj: 'libre', medallas: [800, 2000, 4000], nuevo: true, fin: '¡Fin de la charla!',
    d: 'El míster dibuja la jugada letra a letra en la pizarra. Cuando la borre, escríbela de memoria. Cada ronda, una más.' },
});
Object.assign(MUSICA.arcadeTxt, {
  ritmo: { n: 'Pista de baile', ic: '💃', fondo: 'suelo-escenario', obj: 'nota', fin: '¡Qué baile!',
    d: 'Las letras llegan al compás de la canción: pulsa cada una justo cuando pase por el círculo. Cuanto más clavado, más puntos.' },
  autografos: { n: 'Firma de discos', ic: '✍️', fondo: 'backstage', obj: 'album', fin: '¡Firma cerrada!',
    d: 'Tus fans hacen cola con su disco: escribe su nombre, con mayúscula, antes de que se cansen de esperar. Tres fans tristes y se acaba.' },
  memoria: { n: 'Copia la coreografía', ic: '🕺', fondo: 'escenario-sala', obj: 'coreo', fin: '¡Fin del ensayo!',
    d: 'La coach marca los pasos letra a letra en la pista. Cuando se apaguen, repítelos de memoria. Cada ronda, un paso más.' },
});

// Cánticos de fútbol escritos para Teclagol (letra y melodía propias, no son de ninguna afición real)
const CANTICOS = [
  { id: 'grada', titulo: 'La grada canta', bpm: 120,
    notas: [67, 67, 69, 71, 71, 69, 67, 64, 62, 64, 67, 69, 67, 64, 62, 60, 67, 67, 69, 71, 74, 72, 71, 69, 67, 69, 71, 72, 71, 69, 67, 67],
    bajo: [43, 40, 36, 38],
    lineas: ['La grada canta por ti', 'Corre, pasa y chuta ya', 'Con los diez dedos al balón', 'Nadie nos puede ganar', 'Arriba, arriba, mi equipo', 'Hoy salimos a jugar'] },
  { id: 'remontada', titulo: 'Remontada', bpm: 112,
    notas: [64, 64, 67, 69, 67, 64, 62, 60, 62, 64, 67, 64, 62, 60, 59, 60, 64, 67, 69, 72, 71, 69, 67, 64, 65, 67, 69, 67, 65, 64, 62, 60],
    bajo: [36, 41, 43, 36],
    lineas: ['Aunque vayamos perdiendo', 'Nunca dejamos de luchar', 'Un pase, un toque, un gol', 'La remontada va a llegar', 'Suena el bombo en la grada', 'Todo el campo a celebrar'] },
  { id: 'campeones', titulo: 'Noche de campeones', bpm: 100,
    notas: [69, 72, 76, 76, 74, 72, 71, 69, 67, 69, 71, 72, 71, 69, 67, 64, 69, 72, 76, 79, 77, 76, 74, 72, 71, 72, 74, 76, 74, 72, 71, 69],
    bajo: [45, 41, 43, 40],
    lineas: ['Esta noche es especial', 'Brillan los focos del campo', 'Cada tecla es un regate', 'Cada frase es un golazo', 'Levantamos la copa al cielo', 'Somos un equipo de verdad'] },
];
Arcade.canticos = Object.assign(Object.create(Arcade.karaoke), { CANCIONES: CANTICOS });

// Letras sueltas para los juegos de ritmo y memoria: sobre todo las flojas del jugador
function letrasJuego(n) {
  const p = App.perfil; const per = permitidasHasta(Math.min(moduloActual(p), 9));
  const todas = [...per.letras].filter((k) => /^[a-zñ]$/.test(k)); const flojas = teclasFlojas(p, new Set(todas), 5);
  return Array.from({ length: n }, () => (Math.random() < 0.55 && flojas.length ? elegir(flojas) : elegir(todas)));
}

// ---------- Ritmo: las letras corren por una pista hasta el círculo y se pulsan al compás ----------
Arcade.ritmo = {
  DURACION: 60000, MARCA: 16, // la marca, en % del ancho de la pista
  preparar(s) {
    const musica = Tema.musical;
    s.cancion = elegir(Tema.id === 'rock' ? CANCIONES_ROCK : musica ? CANCIONES : CANTICOS); s.nota = 0;
    s.negra = 60000 / s.cancion.bpm; s.viaje = 2300 * App.modo().tiempo; s.restante = this.DURACION; s.proxima = 600; s.aciertos = 0; s.perfectos = 0;
    s.ventana = 230 * Math.max(1, App.modo().tiempo * 0.9); s.cola = letrasJuego(400); s.n = 0;
    Arcade.zona().innerHTML = `<div class="reloj"><i id="ar-tiempo"></i></div><div class="segundos" id="ar-seg">60</div>
      <div class="ri-cab"><b>${musica ? '♪ ' + esc(s.cancion.titulo) : '⚽ Al ritmo de «' + esc(s.cancion.titulo) + '»'}</b><small id="ri-racha">Pulsa cada letra cuando entre en el círculo</small></div>
      <div class="ri-pista" id="ri-pista"><div class="ri-marca" style="left:${this.MARCA}%"><i>${Tema.id === 'rock' ? '🎸' : musica ? '💃' : App.avatar(App.perfil)}</i></div></div>
      <div class="ri-juez" id="ri-juez"></div>`;
  },
  bucle(s, dt) {
    if (!s.sonando) { s.sonando = true; Banda.silencio(); Melodia.ritmo(s.cancion); }
    s.restante -= dt;
    $('#ar-tiempo').style.width = Math.max(0, s.restante / this.DURACION) * 100 + '%';
    const seg = Math.max(0, Math.ceil(s.restante / 1000)); const se = $('#ar-seg');
    if (se.textContent !== String(seg)) { se.textContent = seg; se.classList.toggle('apuro', seg <= 10); }
    if (s.restante <= -s.viaje * 0.3 || (s.restante <= 0 && !s.obj.length)) return Arcade.fin();
    // Notas nuevas: una por tiempo; a partir de los 20 s, a veces corcheas
    s.proxima -= dt;
    if (s.proxima <= 0 && s.restante > s.viaje * 0.6) {
      const c = s.cola[s.n++ % s.cola.length]; const e = document.createElement('div'); e.className = 'ri-nota'; e.textContent = c;
      $('#ri-pista').appendChild(e); s.obj.push({ c, e, t: 0 });
      s.proxima += s.t > 20000 && Math.random() < Math.min(0.45, (s.t - 20000) / 60000) ? s.negra / 2 : s.negra;
    }
    const x0 = 100; const x1 = this.MARCA;
    for (const o of [...s.obj]) {
      o.t += dt; const q = o.t / s.viaje; o.e.style.left = x0 + (x1 - x0) * q + '%';
      if (o.t - s.viaje > s.ventana) { // se pasó sin tocarla
        s.obj.splice(s.obj.indexOf(o), 1); o.e.classList.add('fallada'); setTimeout(() => o.e.remove(), 300);
        if (s.combo) { s.combo = 0; s.multAntes = 1; Arcade.hud(); } this.juez('Se escapó', 'mal');
      }
    }
  },
  juez(txt, cls) { const j = $('#ri-juez'); if (!j) return; j.textContent = txt; j.className = 'ri-juez ' + cls; void j.offsetWidth; j.classList.add('sale'); },
  tecla(s, c) {
    const cerca = s.obj.filter((o) => Math.abs(o.t - s.viaje) <= Math.max(s.ventana * 2, 420)).sort((a, b) => Math.abs(a.t - s.viaje) - Math.abs(b.t - s.viaje))[0];
    if (!cerca) return this.juez('¡Espera al círculo!', 'mal');
    const d = Math.abs(cerca.t - s.viaje);
    if (c !== cerca.c || d > s.ventana) { Arcade.fallo(cerca.c); return this.juez(c !== cerca.c ? 'Otra tecla' : cerca.t < s.viaje ? 'Muy pronto' : 'Muy tarde', 'mal'); }
    s.obj.splice(s.obj.indexOf(cerca), 1); cerca.e.classList.add('tocada'); setTimeout(() => cerca.e.remove(), 350);
    s.ultima = 0; Arcade.acierto(c); s.aciertos++;
    Melodia.nota(s.cancion.notas[s.nota++ % s.cancion.notas.length], 0.22, 0.06);
    const perfecto = d <= s.ventana * 0.4; if (perfecto) s.perfectos++;
    this.juez(perfecto ? '¡Perfecto!' : '¡Bien!', perfecto ? 'oro' : 'bien');
    const m = Arcade.mult(s.combo); s.puntos += (perfecto ? 60 : 35) * m;
    if (!s.recordBatido && s.record > 0 && s.puntos > s.record) { s.recordBatido = true; Arcade.flotar('¡NUEVO RÉCORD!', 50, 42, 'grande oro'); Sonido.premio(); App.confeti(25); }
    if (s.combo && s.combo % 25 === 0) { Arcade.flotar(`¡${s.combo} seguidas!`, 50, 30, 'grande'); App.confeti(15); }
    $('#ri-racha').textContent = s.combo >= 5 ? `Racha de ${s.combo}` : 'Pulsa cada letra cuando entre en el círculo';
    Arcade.hud();
  },
};

// ---------- Autógrafos: nombres con mayúscula antes de que se agote la paciencia del fan ----------
const NOMBRES_FANS = ['Lucía', 'Hugo', 'Sofía', 'Mateo', 'Martina', 'Leo', 'Valeria', 'Daniel', 'Paula', 'Álvaro', 'Julia', 'Pablo', 'Emma', 'Marco',
  'Noa', 'Adrián', 'Alba', 'Mario', 'Sara', 'Iker', 'Carla', 'Bruno', 'Vega', 'Nico', 'Lola', 'Gael', 'Irene', 'Dani', 'Aitana', 'Unai', 'Elena', 'Marcos',
  'Claudia', 'Izan', 'Olivia', 'Rubén', 'Nerea', 'Jorge', 'Ana', 'Raúl', 'Inés', 'Javier', 'Laia', 'Sergio', 'Abril', 'Diego', 'Lara', 'Óscar', 'Nora', 'Eric'];
const CARAS_FANS = ['🧒', '👧', '👦', '🧑', '👩', '👨', '🧓', '👵', '👴', '🧑‍🦱', '👩‍🦰', '👨‍🦱', '👱', '👩‍🦳'];
Arcade.autografos = {
  preparar(s) {
    const p = App.perfil; const per = permitidasHasta(Math.min(moduloActual(p), 9));
    // Los nombres se adaptan a lo que ya sabe: sin tildes ni mayúsculas mientras no las haya aprendido
    s.nombres = NOMBRES_FANS.map((n) => letraPosible(n, per)).filter((n) => n && n.length >= 2);
    s.vidas = 3; s.aciertos = 0; s.sigue = 400; s.carriles = [0, 1, 2, 3];
    Arcade.zona().innerHTML = `<div class="au-mesa"><span>${Tema.musical ? '💿' : '⚽'}</span><b>${Tema.musical ? 'Mesa de firmas' : 'Zona de autógrafos'}</b></div><div class="au-cola" id="au-cola"></div>`;
  },
  urgencia(o) { return 1 - o.vida / o.total; },
  nuevo(s) {
    const libres = s.carriles.filter((k) => !s.obj.some((o) => o.carril === k)); if (!libres.length) return;
    const carril = elegir(libres); const usados = s.obj.map((o) => o.txt[0]);
    const pool = s.nombres.length >= 6 ? s.nombres.filter((n) => !usados.includes(n[0])) : [];
    const txt = pool.length ? elegir(pool) : Arcade.palabra(true);
    const total = ((Arcade.tiempoPara(txt) * 2.6 + 2600) * App.modo().tiempo) * Math.max(0.55, 1 - s.t / 140000);
    const vip = Math.random() < 0.1;
    const e = document.createElement('div'); e.className = 'au-fan' + (vip ? ' vip' : ''); e.style.setProperty('--c', carril);
    e.innerHTML = `<i class="cara">${elegir(CARAS_FANS)}</i><div class="bocadillo"><small>${vip ? '⭐ Superfán' : 'Para…'}</small><div class="txt">${Arcade.etiqueta(txt, 0)}</div></div><div class="paciencia"><i></i></div>`;
    $('#au-cola').appendChild(e);
    s.obj.push({ txt, e, carril, vip, vida: total, total, pos: 0 });
  },
  bucle(s, dt) {
    const max = s.t > 40000 ? 4 : s.t > 15000 ? 3 : 2;
    s.sigue -= dt; if (s.sigue <= 0 && s.obj.length < max) { this.nuevo(s); s.sigue = 900; }
    for (const o of [...s.obj]) {
      o.vida -= dt; const q = Math.max(0, o.vida / o.total); o.e.querySelector('.paciencia i').style.width = q * 100 + '%'; o.e.classList.toggle('prisa', q < 0.3);
      if (o.vida <= 0) {
        s.obj.splice(s.obj.indexOf(o), 1); if (s.fijo === o) s.fijo = null;
        o.e.classList.add('triste'); o.e.querySelector('.cara').textContent = '😢'; setTimeout(() => o.e.remove(), 700);
        s.vidas--; s.combo = 0; s.multAntes = 1; Sonido.fallo(); Arcade.hud();
        if (s.vidas <= 0) return Arcade.fin();
      }
    }
  },
  completar(s, o) {
    s.obj.splice(s.obj.indexOf(o), 1); s.aciertos++;
    o.e.classList.add('feliz'); o.e.querySelector('.cara').textContent = elegir(['😄', '🤩', '🥳', '😍']); setTimeout(() => o.e.remove(), 650);
    const rapido = o.vida / o.total > 0.6; let base = 100 + [...o.txt].length * 10; let txt = rapido ? '¡Firma exprés!' : '¡Firmado!';
    if (rapido) base += 50;
    if (o.vip) { base *= 2; txt = '¡Superfán feliz!'; App.confeti(20); if (s.vidas < 3) { s.vidas++; txt += ' +1 ❤'; } }
    Melodia.nota(72 + (s.aciertos % 5) * 2, 0.18, 0.05);
    Arcade.sumar(base, 20 + o.carril * 20, 40, txt);
  },
};

// ---------- Memoria: secuencias que se ven, se esconden y se repiten ----------
Arcade.memoria = {
  CASILLAS: 9,
  preparar(s) {
    s.vidas = 3; s.ronda = 1; s.aciertos = 0; s.fase = 'ver';
    const musica = Tema.musical;
    Arcade.zona().innerHTML = `<div class="me-tablero ${musica ? 'me-baile' : 'me-pizarra'}" id="me-tab">${'<div class="me-casilla"><b></b></div>'.repeat(this.CASILLAS)}</div>
      <div class="me-panel"><div class="me-ronda" id="me-ronda"></div><div class="me-hueco" id="me-hueco"></div><div class="me-ayuda" id="me-ayuda"></div></div>`;
    this.nueva(s);
  },
  largo(s) { return Math.min(2 + s.ronda, 12); },
  nueva(s) { s.seq = letrasJuego(this.largo(s)); this.mostrar(s); },
  mostrar(s) {
    s.fase = 'ver'; s.pos = 0; const musica = Tema.musical; const rock = Tema.id === 'rock';
    $('#me-ronda').textContent = `Ronda ${s.ronda} · ${s.seq.length} ${rock ? 'notas' : musica ? 'pasos' : 'letras'}`;
    $('#me-ayuda').textContent = rock ? 'Escucha el riff…' : musica ? 'Mira los pasos…' : 'Mira la jugada…';
    $('#me-hueco').innerHTML = s.seq.map(() => '<i></i>').join('');
    const cas = [...Arcade.zona().querySelectorAll('.me-casilla')]; cas.forEach((c) => { c.className = 'me-casilla'; c.querySelector('b').textContent = ''; });
    const paso = Math.max(420, 800 - s.ronda * 30) * App.modo().tiempo; let anterior = -1;
    s.seq.forEach((l, i) => {
      setTimeout(() => {
        if (Arcade.s !== s) return;
        let k; do { k = azar(this.CASILLAS); } while (k === anterior); anterior = k;
        cas.forEach((c) => c.classList.remove('luz')); const c = cas[k]; c.querySelector('b').textContent = l; c.classList.add('luz', 'vista');
        c.dataset.n = i + 1; Melodia.nota(64 + (i % 8) * 2, 0.2, 0.05);
      }, 500 + i * paso);
    });
    s.espera = setTimeout(() => {
      if (Arcade.s !== s) return;
      cas.forEach((c) => { c.classList.remove('luz'); c.classList.add('borrada'); c.querySelector('b').textContent = ''; });
      s.fase = 'escribir'; $('#me-ayuda').textContent = rock ? '¡Tu turno! Toca el riff en orden' : musica ? '¡Tu turno! Repite los pasos en orden' : '¡Tu turno! Escribe la jugada en orden';
    }, 500 + s.seq.length * paso + 250);
  },
  bucle() {},
  tecla(s, c) {
    if (s.fase !== 'escribir') return;
    const esperado = s.seq[s.pos]; const huecos = $('#me-hueco').children;
    if (c !== esperado) {
      Arcade.fallo(esperado); s.vidas--; Arcade.hud(); s.fase = 'ver';
      huecos[s.pos].textContent = esperado; huecos[s.pos].className = 'mal';
      if (s.vidas <= 0) return setTimeout(() => Arcade.fin(), 700);
      Arcade.flotar('¡Casi! Otra vez', 50, 30, 'mal');
      s.espera = setTimeout(() => { if (Arcade.s === s) this.mostrar(s); }, 1300); return;
    }
    s.ultima = 0; Arcade.acierto(esperado); huecos[s.pos].textContent = esperado; huecos[s.pos].className = 'bien'; s.pos++;
    if (s.pos < s.seq.length) return;
    s.aciertos++; s.fase = 'ver';
    Arcade.sumar(100 * s.ronda, 50, 26, s.ronda % 5 === 0 ? `¡Ronda ${s.ronda}!` : '¡Clavado!');
    if (s.ronda % 5 === 0) { Sonido.gol(); App.confeti(30); } else Sonido.premio();
    s.ronda++; s.espera = setTimeout(() => { if (Arcade.s === s) this.nueva(s); }, 1100);
  },
};
