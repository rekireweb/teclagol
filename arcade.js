// Teclagol · zona arcade: tres juegos rápidos con récord, medallas y multiplicador de combo.
// Las palabras salen del mismo generador adaptativo que el curso, así que también entrenan las teclas flojas.
'use strict';

const Arcade = {
  JUEGOS: {
    regate: { n: 'Regate infinito', ic: '🏃', fondo: 'estadio-cesped', medallas: [1500, 4000, 8000],
      d: 'Los defensas vienen a por ti: teclea su palabra para regatearlos. Cada 10 regates, gol.' },
    escuadras: { n: 'A la escuadra', ic: '🎯', fondo: 'tirolibre', medallas: [1500, 3500, 6000],
      d: 'Un minuto para clavar balones en las dianas. Las de las esquinas valen el doble.' },
    minuto: { n: 'Minuto 90', ic: '⏱️', fondo: 'estadio-noche', medallas: [1500, 4000, 8000],
      d: 'Cada palabra suma segundos al reloj. Aguanta todo lo que puedas antes del pitido final.' },
  },
  s: null,

  // ---------- Utilidades comunes ----------
  abierta(p) { return contarMisiones(p) > 0 || p.inicio > 0; },
  record(p, id) { return +((p.arcade || {})[id] || 0); },
  medallas(id) { const f = App.modo().tiempo; return this.JUEGOS[id].medallas.map((x) => Math.round(x / f / 50) * 50); },
  medalla(id, pts) { const t = this.medallas(id); return pts >= t[2] ? 3 : pts >= t[1] ? 2 : pts >= t[0] ? 1 : 0; },
  icMedalla(n) { return ['', '🥉', '🥈', '🥇'][n] || ''; },
  mult(combo) { return combo >= 25 ? 4 : combo >= 12 ? 3 : combo >= 5 ? 2 : 1; },
  palabra(conPalabras) {
    const p = App.perfil; return Generador.objetivo(p, MODULOS[Math.min(moduloActual(p), 6)], conPalabras);
  },
  // Tiempo que tarda este jugador en teclear un texto, según su velocidad real por tecla
  tiempoPara(txt) { return [...txt].length * limitar(mediaTiempo(App.perfil), 250, 1400); },
  zona() { return $('#ar-zona'); },
  flotar(txt, x, y, cls = '') {
    const e = document.createElement('div'); e.className = 'flota ' + cls; e.innerHTML = txt;
    e.style.left = x + '%'; e.style.top = y + '%'; this.zona().appendChild(e); setTimeout(() => e.remove(), 1000);
  },
  etiqueta(txt, pos) { return [...txt].map((c, i) => `<span class="${i < pos ? 'hecho' : ''}">${esc(c)}</span>`).join(''); },

  // ---------- Partida ----------
  empezar(id) {
    const p = App.perfil; const j = this.JUEGOS[id]; App.actual = null; App.inicioJuego = Date.now();
    App.ir('arcade');
    const s = this.s = { id, j, puntos: 0, combo: 0, maxCombo: 0, maxMult: 1, bien: 0, mal: 0, chars: 0, raf: 0, antes: 0,
      jugando: false, falladas: {}, record: this.record(p, id), recordBatido: false, obj: [], fijo: null, t: 0 };
    $('#ar-titulo').textContent = `${j.ic} ${j.n}`;
    const z = this.zona(); z.className = 'zona-arcade ' + id; z.innerHTML = ''; z.style.backgroundPositionY = ''; z.style.setProperty('--foto', `url("img/fondos/${j.fondo}.webp")`);
    this[id].preparar(s);
    z.insertAdjacentHTML('beforeend', `<div class="ar-record">Récord <b>${s.record.toLocaleString('es')}</b></div><div id="ar-msg" class="msg-juego"></div>`);
    this.hud();
    Entrada.activar((c) => this.tecla(c));
    this.cuenta(3);
  },
  cuenta(n) {
    const s = this.s; const m = $('#ar-msg');
    if (n > 0) { m.innerHTML = `<b class="cuenta">${n}</b><small>${esc(s.j.d)}</small>`; Sonido.tono(660, 0.12, 'square', 0.04); }
    else { m.innerHTML = '<b class="cuenta">¡YA!</b>'; Sonido.pito(); }
    setTimeout(() => {
      if (this.s !== s) return;
      if (n > 0) return this.cuenta(n - 1);
      m.innerHTML = ''; s.jugando = true; s.antes = performance.now(); s.raf = requestAnimationFrame((t) => this.bucle(t));
    }, n > 0 ? 900 : 500);
  },
  bucle(t) {
    const s = this.s; if (!s || !s.jugando) return;
    const dt = Math.min(t - s.antes, 100); s.antes = t; s.t += dt;
    this[s.id].bucle(s, dt);
    if (this.s === s && s.jugando) s.raf = requestAnimationFrame((x) => this.bucle(x));
  },
  // Fija un objetivo con la primera letra (el más urgente de los que empiezan por ella) y lo completa letra a letra
  tecla(c) {
    const s = this.s; if (!s || !s.jugando) return;
    const juego = this[s.id];
    if (juego.tecla) return juego.tecla(s, c);
    if (!s.fijo) {
      const cand = s.obj.filter((o) => !o.fuera && [...o.txt][0] === c).sort((a, b) => juego.urgencia(b) - juego.urgencia(a))[0];
      if (!cand) { const otro = s.obj.filter((o) => !o.fuera).sort((a, b) => juego.urgencia(b) - juego.urgencia(a))[0]; return this.fallo(otro ? [...otro.txt][0] : c); }
      s.fijo = cand; cand.pos = 0; cand.e.classList.add('fijo');
    }
    const o = s.fijo; const esperado = [...o.txt][o.pos];
    if (c !== esperado) return this.fallo(esperado);
    o.pos++; this.acierto(esperado); o.e.querySelector('.txt').innerHTML = this.etiqueta(o.txt, o.pos);
    if (o.pos >= [...o.txt].length) { s.fijo = null; juego.completar(s, o); }
  },
  acierto(c) {
    const s = this.s; const ahora = performance.now();
    registrar(App.perfil, c, true, s.ultima ? Math.min(ahora - s.ultima, 4000) : 0); s.ultima = ahora;
    s.bien++; s.chars++; s.combo++; s.maxCombo = Math.max(s.maxCombo, s.combo);
    const m = this.mult(s.combo);
    if (m > s.maxMult) s.maxMult = m;
    if (m !== s.multAntes) {
      s.multAntes = m; const b = $('#ar-mult'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
      if (m >= 2) Sonido.tono(500 + m * 180, 0.15, 'triangle', 0.07);
      if (m === 4) this.flotar('¡FIEBRE x4!', 50, 30, 'grande');
    }
    Sonido.tecla(s.combo); this.hud();
  },
  fallo(esperado) {
    const s = this.s; registrar(App.perfil, esperado, false, 0); s.mal++; s.combo = 0; s.multAntes = 1;
    s.falladas[esperado] = (s.falladas[esperado] || 0) + 1; Sonido.error();
    const z = this.zona(); z.classList.remove('temblor'); void z.offsetWidth; z.classList.add('temblor'); this.hud();
  },
  sumar(base, x, y, txt) {
    const s = this.s; const m = this.mult(s.combo); const pts = base * m; s.puntos += pts;
    this.flotar(`${txt ? txt + '<br>' : ''}+${pts}${m > 1 ? ` <i>x${m}</i>` : ''}`, x, y);
    if (!s.recordBatido && s.record > 0 && s.puntos > s.record) { s.recordBatido = true; this.flotar('¡NUEVO RÉCORD!', 50, 42, 'grande oro'); Sonido.premio(); App.confeti(25); }
    this.hud();
  },
  hud() {
    const s = this.s; const m = this.mult(s.combo);
    $('#ar-puntos').textContent = s.puntos.toLocaleString('es');
    const b = $('#ar-mult'); b.textContent = 'x' + m; b.className = 'mult n' + m + (b.classList.contains('pop') ? ' pop' : '');
    this.zona().classList.toggle('fiebre', m === 4);
    $('#ar-vidas').textContent = s.vidas != null ? '⚽'.repeat(Math.max(0, s.vidas)) + '·'.repeat(Math.max(0, 3 - s.vidas)) : '';
  },
  fin() {
    const s = this.s; if (!s || !s.jugando) return; s.jugando = false; cancelAnimationFrame(s.raf);
    Sonido.pito(); $('#ar-msg').innerHTML = `<b class="cuenta">${s.id === 'regate' ? '¡Se acabó!' : '¡Final!'}</b>`;
    setTimeout(() => {
      if (this.s !== s) return; this.parar();
      App.fin({ tipo: 'arcade', juego: s.id, puntos: s.puntos, recordAntes: s.record, chars: s.chars, errores: s.mal, combo: s.maxCombo,
        mult: s.maxMult, aciertos: s.aciertos || 0, prec: s.bien + s.mal ? Math.round((s.bien / (s.bien + s.mal)) * 100) : 100, falladas: s.falladas });
    }, 1300);
  },
  parar() { if (this.s) { this.s.jugando = false; cancelAnimationFrame(this.s.raf); } this.s = null; Entrada.parar(); },

  // ---------- Juego 1: regate infinito ----------
  regate: {
    CARRILES: [22, 50, 78], ALTO_JUGADOR: 80,
    preparar(s) {
      const p = App.perfil; s.vidas = 3; s.aciertos = 0; s.nivel = 1; s.sigue = 600; s.carril = 1; s.scroll = 0; s.ultimoCarril = -1;
      const rival = p.camiseta === 'noche' ? 'roja' : 'noche';
      s.camRival = App.camiseta(rival, '');
      Arcade.zona().innerHTML = `<div class="lineas"></div><div class="jugador" id="ar-jugador" style="left:50%">${App.camiseta(p.camiseta, p.dorsal)}<span class="pelota">${Penaltis.balon()}</span></div>`;
    },
    urgencia(o) { return o.y; },
    velocidad(s) { return 1 + (s.nivel - 1) * 0.13; },
    nuevo(s) {
      const libres = [0, 1, 2].filter((c) => c !== s.ultimoCarril && !s.obj.some((o) => o.carril === c && o.y < 25));
      if (!libres.length) return false;
      const carril = elegir(libres); s.ultimoCarril = carril;
      const txt = Arcade.palabra(s.aciertos >= 3 || Math.random() < 0.5);
      const e = document.createElement('div'); e.className = 'defensa';
      e.innerHTML = `<div class="txt">${Arcade.etiqueta(txt, 0)}</div>${s.camRival}`; e.style.left = this.CARRILES[carril] + '%';
      Arcade.zona().appendChild(e);
      // Tiempo hasta llegar al jugador: lo que tardaría en teclearla, con holgura, y cada vez menos
      const ms = ((Arcade.tiempoPara(txt) * 2.3 + 1700) * App.modo().tiempo) / this.velocidad(s);
      s.obj.push({ txt, e, carril, y: -12, v: (this.ALTO_JUGADOR + 12) / ms, pos: 0 });
      s.sigue = ms / 2.3;
      return true;
    },
    bucle(s, dt) {
      s.scroll += dt * 0.05 * this.velocidad(s); Arcade.zona().style.backgroundPositionY = s.scroll + 'px';
      s.sigue -= dt; if (s.sigue <= 0 && s.obj.length < 4 && !this.nuevo(s)) s.sigue = 250;
      for (const o of [...s.obj]) {
        if (o.fuera) continue;
        o.y += o.v * dt; o.e.style.top = o.y + '%';
        if (o.y >= this.ALTO_JUGADOR - 4) this.entrada(s, o);
      }
    },
    entrada(s, o) {
      o.fuera = true; s.obj.splice(s.obj.indexOf(o), 1); if (s.fijo === o) s.fijo = null;
      o.e.classList.add('roba'); setTimeout(() => o.e.remove(), 500);
      [...o.txt].slice(o.pos, o.pos + 1).forEach((c) => registrar(App.perfil, c, false, 0));
      s.vidas--; s.combo = 0; s.multAntes = 1; Sonido.fallo(); Arcade.flotar('¡Te la roba!', this.CARRILES[o.carril], 62, 'mal');
      const z = Arcade.zona(); z.classList.remove('temblor'); void z.offsetWidth; z.classList.add('temblor'); Arcade.hud();
      if (s.vidas <= 0) Arcade.fin();
    },
    completar(s, o) {
      o.fuera = true; s.obj.splice(s.obj.indexOf(o), 1); s.aciertos++;
      const lado = o.carril === 0 ? 1 : o.carril === 2 ? -1 : (Math.random() < 0.5 ? -1 : 1);
      o.e.style.setProperty('--lado', lado); o.e.classList.add('regateado'); setTimeout(() => o.e.remove(), 500);
      const j = $('#ar-jugador'); j.style.left = this.CARRILES[o.carril] + '%'; j.classList.remove('salta'); void j.offsetWidth; j.classList.add('salta');
      clearTimeout(s.vuelta); s.vuelta = setTimeout(() => { if ($('#ar-jugador')) $('#ar-jugador').style.left = '50%'; }, 450);
      Arcade.sumar(100, this.CARRILES[o.carril], o.y, elegir(['¡Olé!', '¡Caño!', '¡Regate!', '¡Bicicleta!', '¡Sombrero!']));
      if (s.aciertos % 10 === 0) {
        s.nivel++; s.puntos += 500; Sonido.gol(); App.confeti(35);
        Arcade.flotar(`¡GOOOL! +500<br><small>Nivel ${s.nivel}: más rápido</small>`, 50, 38, 'grande');
        Arcade.hud();
      }
    },
  },

  // ---------- Juego 2: a la escuadra ----------
  escuadras: {
    DURACION: 60000,
    // Posiciones dentro de la portería de la foto (porcentaje del fondo, que se ve entero)
    SITIOS: [
      { x: 23, y: 33, esq: true }, { x: 77, y: 33, esq: true }, { x: 23, y: 61, esq: true }, { x: 77, y: 61, esq: true },
      { x: 50, y: 33 }, { x: 38, y: 50 }, { x: 62, y: 50 },
    ],
    preparar(s) {
      s.aciertos = 0; s.sigue = 300; s.restante = this.DURACION;
      Arcade.zona().innerHTML = `<div class="reloj"><i id="ar-tiempo"></i></div><div class="segundos" id="ar-seg">60</div><div class="tiro" id="ar-tiro">${Penaltis.balon()}</div>`;
    },
    urgencia(o) { return 1 - o.vida / o.total; },
    nuevo(s) {
      const libres = this.SITIOS.filter((x) => !s.obj.some((o) => o.sitio === x));
      const sitio = elegir(libres); const oro = Math.random() < 0.1;
      const txt = Arcade.palabra(s.aciertos >= 4 || Math.random() < 0.4);
      const total = ((Arcade.tiempoPara(txt) * 2.4 + 2200) * App.modo().tiempo) * Math.max(0.6, 1 - s.t / 150000);
      const e = document.createElement('div'); e.className = 'diana' + (oro ? ' oro' : '') + (sitio.esq ? ' esq' : '');
      e.style.left = sitio.x + '%'; e.style.top = sitio.y + '%'; e.style.setProperty('--vida', total + 'ms');
      e.innerHTML = `<i class="aro"></i><div class="txt">${Arcade.etiqueta(txt, 0)}</div>`;
      Arcade.zona().appendChild(e);
      s.obj.push({ txt, e, sitio, oro, vida: total, total, pos: 0 });
    },
    bucle(s, dt) {
      s.restante -= dt;
      $('#ar-tiempo').style.width = Math.max(0, s.restante / this.DURACION) * 100 + '%';
      const seg = Math.max(0, Math.ceil(s.restante / 1000)); const se = $('#ar-seg');
      if (se.textContent !== String(seg)) { se.textContent = seg; se.classList.toggle('apuro', seg <= 10); if (seg <= 5 && seg > 0) Sonido.tono(900, 0.06, 'square', 0.04); }
      if (s.restante <= 0) return Arcade.fin();
      const max = s.t > 30000 ? 3 : 2;
      s.sigue -= dt; if (s.sigue <= 0 && s.obj.length < max) { this.nuevo(s); s.sigue = 700; }
      for (const o of [...s.obj]) {
        o.vida -= dt;
        if (o.vida <= 0) {
          s.obj.splice(s.obj.indexOf(o), 1); if (s.fijo === o) s.fijo = null;
          o.e.classList.add('fuera'); setTimeout(() => o.e.remove(), 400);
          if (s.combo) { s.combo = 0; s.multAntes = 1; Arcade.hud(); }
          Arcade.flotar('Fuera', o.sitio.x, o.sitio.y, 'mal');
        }
      }
    },
    completar(s, o) {
      s.obj.splice(s.obj.indexOf(o), 1); s.aciertos++;
      const t = $('#ar-tiro'); t.classList.remove('vuela'); void t.offsetWidth;
      t.style.setProperty('--x', o.sitio.x + '%'); t.style.setProperty('--y', o.sitio.y + '%'); t.classList.add('vuela');
      setTimeout(() => { o.e.classList.add('rota'); Sonido.gol(); }, 220); setTimeout(() => o.e.remove(), 650);
      let base = o.sitio.esq ? 200 : 100; let txt = o.sitio.esq ? '¡A la escuadra!' : '¡Gol!';
      if (o.oro) { base *= 2; s.restante += 5000; txt = '¡Diana de oro! +5 s'; App.confeti(20); }
      Arcade.sumar(base, o.sitio.x, o.sitio.y - 8, txt);
    },
  },

  // ---------- Juego 3: minuto 90 ----------
  minuto: {
    preparar(s) {
      s.aciertos = 0; s.restante = 20000 * App.modo().tiempo; s.seg = -1;
      s.actual = Arcade.palabra(true); s.siguiente = Arcade.palabra(true); s.pos = 0;
      Arcade.zona().innerHTML = `<div class="videomarcador"><small>TIEMPO</small><b id="ar-reloj">0:20</b></div>
        <div class="palabra-grande" id="ar-palabra"></div><div class="despues" id="ar-despues"></div>`;
      this.pintar(s);
    },
    pintar(s) {
      $('#ar-palabra').innerHTML = Arcade.etiqueta(s.actual, s.pos);
      $('#ar-despues').innerHTML = `Después: <b>${esc(s.siguiente)}</b>`;
    },
    bucle(s, dt) {
      s.restante -= dt; const seg = Math.max(0, Math.ceil(s.restante / 1000));
      if (seg !== s.seg) {
        s.seg = seg; const r = $('#ar-reloj'); r.textContent = `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')}`;
        r.parentNode.classList.toggle('apuro', seg <= 5); if (seg <= 5 && seg > 0) Sonido.tono(seg % 2 ? 880 : 660, 0.08, 'square', 0.05);
      }
      if (s.restante <= 0) Arcade.fin();
    },
    tecla(s, c) {
      const esperado = [...s.actual][s.pos];
      if (c !== esperado) { Arcade.fallo(esperado); const w = $('#ar-palabra'); w.classList.remove('temblor'); void w.offsetWidth; w.classList.add('temblor'); return; }
      s.pos++; Arcade.acierto(esperado);
      if (s.pos < [...s.actual].length) return this.pintar(s);
      // Palabra hecha: suma segundos (cada vez algo menos, para que el partido acabe) y puntos
      s.aciertos++;
      const extra = (Arcade.tiempoPara(s.actual) * 1.25 + 300) * App.modo().tiempo * Math.max(0.45, 1 - s.aciertos * 0.012);
      s.restante += extra;
      Arcade.sumar(100, 50, 30, `+${(extra / 1000).toFixed(1)} s`);
      if (s.aciertos % 15 === 0) { Sonido.gol(); App.confeti(25); }
      s.actual = s.siguiente; s.siguiente = Arcade.palabra(true); s.pos = 0; this.pintar(s);
    },
  },
};
