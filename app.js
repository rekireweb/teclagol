// Teclagol · pantallas, misiones, premios y progreso.
'use strict';

const CHARLAS_EXTRA = {
  bienvenida: '¡Hola! Soy el míster Rayo, entrenador del Teclagol. Aquí jugamos la temporada con los dedos: cada tecla tiene su dedo, igual que cada jugador tiene su puesto. Entrena un ratito cada día y acabarás escribiendo sin mirar. ¿Empezamos?',
  escuela: 'Antes de la temporada, pasa por la escuela de teclado. Aquí aprendes las teclas especiales: Intro para confirmar, la barra de espacio, las de borrar y las flechas para moverte. También los números, los signos y los atajos de los cracks: copiar, pegar y deshacer.',
  campeon: '¡Campeones! Has ganado la temporada entera y ya escribes con los diez dedos sin mirar el teclado. Estoy muy orgulloso de ti. El diploma es tuyo: te lo has ganado tecla a tecla.',
};
// Objeto realista de cada tipo de misión (img/iconos) y tecla que se dibuja en cada lección de la escuela
const ICONO_MISION = { nuevas: 'calentamiento', palabras: 'rondo', adaptado: 'adaptado', penaltis: 'penaltis', portero: 'portero', partido: 'partido', examen: 'examen' };
const TAPAS = { espacio: '⏎', flechas: '← →', borrar: '⌫', mayus: '⇧', numeros: '1 2 3', signos: '¿ @', tab: 'Tab', inicio: 'Inicio', copiar: 'Ctrl C', deshacer: 'Ctrl Z' };

const App = {
  perfil: null, actual: null, pantalla: '', borrador: null,

  // ---------- Arranque y navegación ----------
  iniciar() {
    Datos.cargar(); Entrada.iniciar(); this.perfil = Datos.perfil();
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ir],[data-accion],[data-salir]'); if (!b) return;
      if (b.dataset.salir !== undefined) return this.salir();
      if (b.dataset.ir) return this.ir(b.dataset.ir);
      if (b.dataset.accion === 'libre') this.libre();
    });
    document.addEventListener('keydown', (e) => {
      if (Entrada.fn || e.key !== 'Enter' || /INPUT|BUTTON/.test(e.target.tagName) || document.getElementById('apertura')) return;
      const b = document.querySelector('#modal:not([hidden]) [data-enter]') || document.querySelector('.pantalla.activa [data-enter]');
      if (b) { e.preventDefault(); b.click(); }
    });
    $('#n-crear').onclick = () => this.crear();
    $('#v-saltar').onclick = () => this.finVideo();
    $('#v-video').addEventListener('error', () => this.sinVideo());
    $('#v-video').addEventListener('ended', () => $('#v-saltar').classList.add('late'));
    $('#a-nombre').oninput = (e) => { this.perfil.nombre = e.target.value.trim() || this.perfil.nombre; Datos.guardar(); };
    $('#a-sonido').onchange = (e) => { this.perfil.sonido = e.target.checked; this.aplicar(); Datos.guardar(); };
    $('#a-voz').onchange = (e) => { this.perfil.voz = e.target.checked; this.aplicar(); Datos.guardar(); };
    $('#a-exportar').onclick = () => this.exportar();
    $('#a-importar').onchange = (e) => this.importar(e.target.files[0]);
    $('#a-borrar').onclick = () => this.modal(`<h2>¿Borrar a ${esc(this.perfil.nombre)}?</h2><p>Se pierde todo su progreso y no se puede deshacer.</p>
      <div class="botones centro"><button class="sec" onclick="App.cerrarModal()">No</button><button class="peligro" onclick="App.borrar()">Sí, borrar</button></div>`);
    this.ir(this.perfil ? 'menu' : 'perfiles');
    Nube.bajar().then((ok) => { if (ok && (this.pantalla === 'menu' || this.pantalla === 'perfiles')) { this.perfil = Datos.perfil(); this.ir(this.pantalla); } });
  },
  ir(nombre) {
    Teclear.parar(); Penaltis.parar(); Portero.parar(); Academia.parar(); Arcade.parar(); Sonido.callar();
    const ap = document.getElementById('apertura'); if (ap) ap.remove();
    if (nombre !== 'resultado' && nombre !== 'diploma') $('#confeti').innerHTML = '';
    const v = $('#v-video'); if (nombre !== 'video') { v.pause(); }
    if (nombre !== 'perfiles' && nombre !== 'nuevo' && !this.perfil) nombre = 'perfiles';
    document.querySelectorAll('.pantalla').forEach((s) => s.classList.toggle('activa', s.id === 'p-' + nombre));
    this.pantalla = nombre; this.aplicar();
    const f = this['ver_' + nombre]; if (f) f.call(this);
    window.scrollTo(0, 0);
  },
  salir() { this.ir(this.perfil ? 'menu' : 'perfiles'); },
  aplicar() {
    const p = this.perfil; const b = document.body;
    if (p) { p.tema = TEMAS[p.tema] ? p.tema : 'futbol'; p.look = p.look || 'chandal'; p.micro = p.micro || 'clasico'; p.escenario = p.escenario || 'sala'; }
    Tema.aplicar(this.pantalla === 'nuevo' && this.borrador ? this.borrador.tema : p ? p.tema : 'futbol');
    b.dataset.modo = p ? p.modo : 'normal'; b.dataset.estadio = p ? (Tema.id === 'musica' ? 'esc-' + p.escenario : p.estadio) : 'cesped';
    Sonido.activo = !p || p.sonido; Sonido.conVoz = !p || p.voz;
  },
  modo() { return MODOS.find((m) => m.id === this.perfil.modo) || MODOS[1]; },

  // ---------- Piezas ----------
  camiseta(idCam, dorsal) {
    // Foto de la camiseta (img/tienda) con el dorsal encima; tinta oscura en las camisetas claras
    const c = TIENDA.camiseta.find((x) => x.id === idCam) || TIENDA.camiseta[0];
    const tinta = ['blanquiazul', 'franja', 'amarilla', 'oro', 'blancoro', 'blancaroja', 'naranja', 'celeste', 'bandaverde'].includes(c.id) ? '#14213d' : '#fff';
    return `<span class="camiseta foto" style="--img:url('img/tienda/camiseta-${c.id}.webp');--tinta:${tinta}" aria-hidden="true">${dorsal !== '' && dorsal != null ? `<b>${esc(dorsal)}</b>` : ''}</span>`;
  },
  look(id) {
    const l = TIENDA.look.find((x) => x.id === id) || TIENDA.look[0];
    return `<span class="camiseta foto look" style="--img:url('img/musica/tienda/look-${l.id}.webp')" aria-hidden="true"></span>`;
  },
  // Lo que representa al jugador: su camiseta con dorsal o su vestuario de escenario
  avatar(p) { return p.tema === 'musica' ? this.look(p.look) : this.camiseta(p.camiseta, p.dorsal); },
  estrellas(n) { return `<div class="estrellas">${[1, 2, 3].map((i) => `<span class="${i <= n ? 'on' : ''}">⭐</span>`).join('')}</div>`; },
  mister(clave) {
    const lista = FRASES_MISTER[clave]; const i = azar(lista.length); Sonido.voz(`${Tema.id === 'musica' ? 'musica/' : ''}${clave}-${i + 1}`); return lista[i];
  },
  confeti(n) {
    const c = $('#confeti'); const col = Tema.id === 'musica' ? ['#ff4fd8', '#b388ff', '#4fd1ff', '#ffd23f', '#ffffff'] : ['#3fa34d', '#f5b301', '#e03131', '#1c7ed6', '#ffffff'];
    for (let i = 0; i < n; i++) {
      const e = document.createElement('i'); e.style.left = Math.random() * 100 + '%'; e.style.background = elegir(col);
      e.style.animationDuration = 1.6 + Math.random() * 1.6 + 's'; e.style.animationDelay = Math.random() * 0.3 + 's';
      c.appendChild(e); setTimeout(() => e.remove(), 3600);
    }
  },
  modal(html) { const m = $('#modal'); m.innerHTML = `<div class="tarjeta">${html}</div>`; m.hidden = false; },
  cerrarModal() { $('#modal').hidden = true; },

  // ---------- Perfiles ----------
  ver_perfiles() {
    $('#lista-perfiles').innerHTML = Datos.todo.perfiles.map((p) => `<button class="perfil" data-p="${p.id}">${this.avatar(p)}<b>${esc(p.nombre)}</b>
      <small>${(TEMAS[p.tema] || TEMAS.futbol).ic} ${(TEMAS[p.tema] || TEMAS.futbol).n} · ⭐ ${contarEstrellas(p)}</small></button>`).join('') + '<button class="perfil nuevo" data-ir="nuevo"><span class="mas">＋</span><b>Nuevo jugador</b></button>';
    const f = Nube.familia();
    $('#nube').innerHTML = f
      ? `<span class="ic">☁️</span><div class="txt"><b>Familia ${esc(f.nombre)}</b><small>El progreso se guarda en el servidor. Código para otros equipos: <kbd>${esc(f.codigo)}</kbd></small></div>
         <a class="boton sec" href="padres.html">Panel para padres</a><button class="sec mini" id="nube-salir" title="Dejar de sincronizar en este equipo">Desconectar</button>`
      : `<span class="ic">☁️</span><div class="txt"><b>Guardar el progreso en el servidor</b><small>Para seguir en otro ordenador y ver los avances desde el panel para padres.</small></div>
         <button class="sec" id="nube-crear">Crear familia</button><button class="sec" id="nube-entrar">Tengo un código</button>`;
    if (f) $('#nube-salir').onclick = () => { Nube.salir(); this.ver_perfiles(); };
    else { $('#nube-crear').onclick = () => this.formFamilia(true); $('#nube-entrar').onclick = () => this.formFamilia(false); }
    $('#lista-perfiles').querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { Datos.todo.actual = b.dataset.p; Datos.guardar(); this.perfil = Datos.perfil(); this.ir('menu'); }));
  },
  formFamilia(nueva) {
    this.modal(nueva
      ? `<h2>Crear familia</h2><p>Lo hace una persona adulta. La contraseña es para el panel de padres.</p>
         <div class="formulario"><label>Nombre de la familia<input id="f-nombre" maxlength="30" autocomplete="off"></label>
         <label>Contraseña (mínimo 6)<input id="f-clave" type="password" maxlength="100" autocomplete="new-password"></label></div>
         <p id="f-error" class="error"></p><div class="botones centro"><button class="sec" onclick="App.cerrarModal()">Cancelar</button><button class="prim" id="f-ok">Crear</button></div>`
      : `<h2>Código de familia</h2><p>Escribe el código que aparece en el otro equipo.</p>
         <div class="formulario"><label>Código<input id="f-codigo" maxlength="9" placeholder="ABCD-2345" autocomplete="off" style="text-transform:uppercase"></label></div>
         <p id="f-error" class="error"></p><div class="botones centro"><button class="sec" onclick="App.cerrarModal()">Cancelar</button><button class="prim" id="f-ok">Entrar</button></div>`);
    $('#f-ok').onclick = async () => {
      $('#f-ok').disabled = true; $('#f-error').textContent = '';
      try {
        if (nueva) {
          const j = await Nube.crear($('#f-nombre').value.trim(), $('#f-clave').value);
          this.modal(`<h2>¡Familia creada!</h2><p>Apunta este código. Con él se entra desde cualquier otro ordenador:</p><p class="codigo">${esc(j.codigo)}</p>
            <div class="botones centro"><button class="prim" data-enter onclick="App.cerrarModal()">Apuntado</button></div>`);
        } else { await Nube.entrar($('#f-codigo').value); this.cerrarModal(); }
        this.perfil = Datos.perfil(); this.ver_perfiles();
      } catch (x) { $('#f-error').textContent = x.message; $('#f-ok').disabled = false; }
    };
  },
  ver_nuevo() {
    const d = this.borrador = { tema: 'futbol', camiseta: 'verde', look: 'chandal', dorsal: 10, modo: 'nino', inicio: 0 };
    const pintar = () => {
      Tema.aplicar(d.tema); const mus = d.tema === 'musica';
      $('#n-tema').innerHTML = Object.values(TEMAS).map((t) => `<button class="${t.id === d.tema ? 'sel' : ''}" data-v="${t.id}"><b>${t.ic} ${t.n}</b><small>${t.d}</small></button>`).join('');
      $('#n-dorsal-caja').hidden = mus;
      $('#n-camisetas').innerHTML = mus
        ? TIENDA.look.filter((c) => !c.precio).map((c) => `<button class="${c.id === d.look ? 'sel' : ''}" data-v="${c.id}" title="${c.n}">${this.look(c.id)}</button>`).join('')
        : TIENDA.camiseta.filter((c) => !c.precio).map((c) => `<button class="${c.id === d.camiseta ? 'sel' : ''}" data-v="${c.id}" title="${c.n}">${this.camiseta(c.id, d.dorsal)}</button>`).join('');
      $('#n-dorsales').innerHTML = [1, 4, 6, 7, 8, 9, 10, 11, 14, 21].map((n) => `<button class="${n === d.dorsal ? 'sel' : ''}" data-v="${n}">${n}</button>`).join('');
      $('#n-modos').innerHTML = MODOS.map((m) => `<button class="${m.id === d.modo ? 'sel' : ''}" data-v="${m.id}"><b>${m.n}</b><small>${m.d}</small></button>`).join('');
      $('#n-inicio').innerHTML = [[0, 'Desde cero', 'Nunca he escrito con todos los dedos'], [3, 'Conozco la fila central', 'Empiezo en: ' + MODULOS[3].nombre], [7, 'Ya escribo sin mirar', 'Solo mayúsculas, tildes y velocidad']]
        .map(([n, t, s]) => `<button class="${n === d.inicio ? 'sel' : ''}" data-v="${n}"><b>${t}</b><small>${s}</small></button>`).join('');
      [['#n-tema', 'tema', String], ['#n-camisetas', mus ? 'look' : 'camiseta', String], ['#n-dorsales', 'dorsal', Number], ['#n-modos', 'modo', String], ['#n-inicio', 'inicio', Number]].forEach(([sel, campo, tipo]) =>
        $(sel).querySelectorAll('button').forEach((b) => (b.onclick = () => { d[campo] = tipo(b.dataset.v); pintar(); })));
    };
    pintar(); $('#n-nombre').value = ''; setTimeout(() => $('#n-nombre').focus(), 50);
  },
  crear() {
    const nombre = $('#n-nombre').value.trim(); const d = this.borrador;
    if (!nombre) { $('#n-nombre').focus(); $('#n-nombre').classList.add('falta'); return; }
    this.perfil = Datos.nuevo(nombre, d.modo, d.camiseta, d.dorsal, d.inicio);
    Object.assign(this.perfil, { tema: d.tema, look: d.look, micro: 'clasico', escenario: 'sala' }); this.borrador = null; Datos.guardar();
    this.video('bienvenida', () => this.ir('menu'));
  },
  borrar() {
    Datos.todo.perfiles = Datos.todo.perfiles.filter((p) => p.id !== this.perfil.id); Datos.todo.actual = null; Datos.guardar();
    this.perfil = null; this.cerrarModal(); this.ir('perfiles');
  },

  // ---------- Vestuario ----------
  ver_menu() {
    const p = this.perfil; const cat = categoria(p); this.diaria();
    $('#cabecera').innerHTML = `${this.avatar(p)}<div class="quien"><b>${esc(p.nombre)}</b>
      <small>${cat.nombre}${cat.falta ? ` · faltan ${cat.falta} puntos para subir` : ''}</small><div class="xp"><i style="width:${Math.round(cat.pct * 100)}%"></i></div></div>
      <div class="chips"><span class="chip" title="Días seguidos entrenando">🔥 ${+p.racha || 0}</span><span class="chip" title="Estrellas">⭐ ${contarEstrellas(p)}</span><span class="chip" title="Monedas">💰 ${+p.monedas || 0}</span></div>`;
    const sig = siguienteMision(p);
    const saludo = p.ultimoDia === hoy() ? Tema.t('saludoHoy', '¡Buen trabajo hoy! ¿Otra misión?') : (p.racha > 1 && p.ultimoDia === ayer() ? Tema.t('saludoRacha', 'Llevas {n} días seguidos. ¡Hoy no se rompe la racha!', { n: p.racha }) : elegir(FRASES_MISTER.hola));
    $('#mister').innerHTML = `<div class="foto-mister"><img src="${Tema.img('img/mister.webp')}" alt="" onerror="this.remove()"></div><div class="bocadillo"><p>${saludo}</p>
      ${sig ? `<button class="prim grande" data-enter id="continuar">${sig.m.misiones[sig.i].icono} ${sig.m.nombre}: ${sig.m.misiones[sig.i].nombre} ▶</button>` : '<button class="prim grande" data-ir="diploma">📜 Ver mi diploma</button>'}</div>`;
    if (sig) $('#continuar').onclick = () => this.lanzar(sig.m, sig.i);
    const d = p.diaria;
    $('#diaria').className = 'tarjeta diaria' + (d.hecha ? ' hecha' : '');
    $('#diaria').innerHTML = `<span class="ic">${d.hecha ? '✅' : '📋'}</span><div class="txt"><b>Reto de hoy: ${esc(d.texto)}</b>
      <div class="barra"><i style="width:${Math.min(100, (d.prog / d.meta) * 100)}%"></i></div></div><span class="chip">${d.hecha ? '¡Hecho!' : '💰 40'}</span>`;
    p.academia = p.academia || {}; const hechasEsc = Academia.hechas(p); const sigEsc = Academia.siguiente(p);
    $('#escuela').innerHTML = `<article class="competicion${sigEsc ? '' : ' ganado'}"><header><span class="escudo">🎓</span>
      <div><h3>Las teclas especiales</h3><small>Para quien empieza con el ordenador: Intro, borrar, flechas, números, signos y atajos · ${hechasEsc} de ${LECCIONES.length}</small></div>
      ${sigEsc ? '' : '<span class="chip">🏆 Completada</span>'}<button class="sec mini" data-charla="escuela" title="${Tema.t('charlaMister', 'Ver la charla del míster')}">🎬</button></header>
      <div class="nodos">${LECCIONES.map((l, i) => { const e = p.academia[l.id] || 0; const abierta = Academia.abierta(p, i);
        return `<button class="nodo${abierta ? '' : ' bloq'}${e ? ' hecha' : ''}${sigEsc === l && !contarMisiones(p) ? ' sigue' : ''}" ${abierta ? `data-l="${i}"` : 'disabled'}>
          <i>${abierta ? `<span class="tapa">${TAPAS[l.id] || l.icono}</span>` : '🔒'}</i><b>${l.nombre}</b><span>${'⭐'.repeat(e)}<s>${'⭐'.repeat(3 - e)}</s></span></button>`; }).join('')}</div></article>`;
    const abierta = Arcade.abierta(p);
    $('#arcade').innerHTML = Arcade.lista(p).map((id) => { const j = Arcade.juego(id);
      const rec = Arcade.record(p, id); const med = Arcade.medalla(id, rec);
      const sinTeclado = j.teclado && matchMedia('(pointer:coarse)').matches; const ok = abierta && !sinTeclado;
      return `<button class="carta-arcade" style="--foto:url('img/fondos/${j.fondo}.webp')" ${ok ? `data-arcade="${id}"` : 'disabled'}>
        ${j.obj ? `<img class="obj" src="${Tema.id === 'musica' && MUSICA.arcadeTxt[id] || Arcade.JUEGOS[id].tema === 'musica' || ['karaoke', 'montaje'].includes(id) ? `img/musica/iconos/${j.obj}.webp` : `img/iconos/${j.obj}.webp`}" alt="">` : ''}${j.nuevo && !rec && ok ? '<span class="nuevo">NUEVO</span>' : ''}
        <b>${j.n}</b><small>${!abierta ? 'Se abre al superar tu primera misión de la temporada' : sinTeclado ? 'Necesita un teclado de verdad' : j.d}</small>
        <span class="rec">${rec ? `${Arcade.icMedalla(med)} Récord ${rec.toLocaleString('es')}${j.unidad ? ' ' + j.unidad : ''}` : abierta ? '¡Estrena el marcador!' : ''}</span></button>`;
    }).join('');
    this.barraSobres('#sobres');
    $('#arcade').querySelectorAll('[data-arcade]').forEach((b) => (b.onclick = () => Arcade.empezar(b.dataset.arcade)));
    $('#escuela').querySelectorAll('[data-l]').forEach((b) => (b.onclick = () => this.leccion(+b.dataset.l)));
    $('#escuela').querySelectorAll('[data-charla]').forEach((b) => (b.onclick = () => this.video('escuela', () => this.ir('menu'))));
    const act = moduloActual(p);
    $('#temporada').innerHTML = MODULOS.map((m) => {
      const estado = m.n < act ? 'ganado' : m.n === act ? 'actual' : 'cerrado';
      const teclas = [...m.teclas].map((k) => `<kbd>${k === '⇧' ? 'Mayús' : k === '´' ? 'tildes' : k}</kbd>`).join('');
      const nodos = estado === 'cerrado' ? '' : `<div class="nodos">${m.misiones.map((ms, i) => {
        const e = p.misiones[claveMision(m, i)] || 0; const abierta = misionAbierta(p, m, i);
        const sigue = sig && sig.m === m && sig.i === i;
        return `<button class="nodo${abierta ? '' : ' bloq'}${sigue ? ' sigue' : ''}${e ? ' hecha' : ''}" ${abierta ? `data-m="${m.n}" data-i="${i}"` : 'disabled'} title="${ms.ayuda}">
          <i><img src="${Tema.img(`img/iconos/${ICONO_MISION[ms.sub || ms.t] || 'partido'}.webp`)}" alt="" loading="lazy"></i><b>${ms.nombre}</b><span>${'⭐'.repeat(e)}<s>${'⭐'.repeat(3 - e)}</s></span></button>`;
      }).join('')}</div>`;
      return `<article class="competicion ${estado}" id="c-${m.id}"><header><span class="escudo"><img src="img/trofeos/m${m.n + 1}.webp" alt="" loading="lazy"></span>
        <div><h3>${m.n + 1}. ${m.nombre}</h3><small>${teclas ? 'Teclas: ' + teclas + ' · ' : ''}${Tema.t('rival', 'Rival')}: ${m.rival}</small></div>
        ${estado === 'ganado' ? `<span class="chip">${Tema.t('ganada', '🏆 Ganada')}</span>` : ''}${estado !== 'cerrado' ? `<button class="sec mini" data-charla="${m.id}" title="${Tema.t('charlaMister', 'Ver la charla del míster')}">🎬</button>` : ''}</header>${nodos}</article>`;
    }).join('');
    $('#temporada').querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => this.lanzar(MODULOS[+b.dataset.m], +b.dataset.i)));
    $('#temporada').querySelectorAll('[data-charla]').forEach((b) => (b.onclick = () => this.video(b.dataset.charla, () => this.ir('menu'))));
  },
  diaria() {
    const p = this.perfil; if (p.diaria && p.diaria.dia === hoy()) return;
    const peque = p.modo !== 'normal';
    const t = elegir([
      { tipo: 'estrellas', meta: peque ? 3 : 5, texto: `gana ${peque ? 3 : 5} estrellas` },
      { tipo: 'misiones', meta: 2, texto: 'supera 2 misiones' },
      { tipo: 'pulsaciones', meta: peque ? 150 : 400, texto: `acierta ${peque ? 150 : 400} teclas` },
      { tipo: 'precision', meta: 1, texto: 'termina un entreno con 95% de acierto' },
    ]);
    p.diaria = { ...t, dia: hoy(), prog: 0, hecha: false }; Datos.guardar();
  },

  // ---------- Vídeos del míster ----------
  video(id, luego) {
    this.luegoVideo = luego; this.ir('video');
    const m = MODULOS.find((x) => x.id === id);
    $('#v-charla').innerHTML = `<div class="foto-mister"><img src="${Tema.img('img/mister.webp')}" alt="" onerror="this.remove()"></div><p>${m ? m.charla : CHARLAS_EXTRA[id]}</p>`;
    $('#v-charla').hidden = true; $('#v-saltar').classList.remove('late');
    const v = $('#v-video'); v.hidden = false; v.controls = true; v.src = Tema.video(id); v.play().catch(() => {});
    if (this.perfil && !this.perfil.vistos.includes(id)) { this.perfil.vistos.push(id); Datos.guardar(); }
  },
  sinVideo() { $('#v-video').hidden = true; $('#v-charla').hidden = false; },
  finVideo() { const f = this.luegoVideo; this.luegoVideo = null; $('#v-video').pause(); if (f) f(); else this.ir('menu'); },

  // ---------- Misiones ----------
  lanzar(m, i) {
    const p = this.perfil;
    if (i === 0 && !p.vistos.includes(m.id)) return this.video(m.id, () => this.empezar(m, i));
    this.empezar(m, i);
  },
  empezar(m, i) {
    const p = this.perfil; const ms = m.misiones[i]; this.actual = { m, i, ms }; this.inicioJuego = Date.now();
    const disp = permitidasHasta(m.n).letras; const titulo = `${ms.icono} ${ms.nombre}`;
    if (ms.t === 'penaltis') { this.ir('penaltis'); return Penaltis.empezar(m); }
    if (ms.t === 'portero') { this.ir('portero'); return Portero.empezar(m); }
    this.ir('teclear');
    if (ms.t === 'partido') {
      const derrotas = p.derrotas[claveMision(m, i)] || 0;
      return Teclear.empezar({ tipo: 'partido', titulo: `${titulo} contra ${m.rival}`, lineas: Generador.jugadas(p, m, 5), pista: true, disponibles: disp,
        rivalNombre: m.rival, rivalPpm: Math.max(10, p.ppm * 0.85 * Math.pow(0.9, derrotas)) });
    }
    if (ms.t === 'examen') return Teclear.empezar({ tipo: 'examen', titulo, lineas: [Generador.examen(p)], pista: false, disponibles: disp });
    Teclear.empezar({ tipo: 'entreno', titulo, lineas: [Generador.entreno(p, m, ms.sub)], pista: true, disponibles: disp });
  },
  leccion(i) {
    const p = this.perfil;
    if (!p.vistos.includes('escuela')) return this.video('escuela', () => this.leccion(i));
    this.actual = null; this.inicioJuego = Date.now(); this.ir('academia'); Academia.empezar(i);
  },
  libre() {
    const p = this.perfil; const g = Generador.libre(p); this.actual = null; this.ir('teclear'); this.inicioJuego = Date.now();
    const n = Math.min(moduloActual(p), MODULOS.length - 1);
    Teclear.empezar({ tipo: 'entreno', titulo: `${Tema.t('libreTitulo', '🎯 Entreno libre · hoy toca')}: ${g.foco.join(' ').toUpperCase()}`, lineas: [g.texto], pista: true, disponibles: permitidasHasta(n).letras });
  },

  // ---------- Fin de un juego: estrellas, premios y pantalla de resultado ----------
  fin(r) {
    const p = this.perfil; const a = this.actual; const u = p.modo === 'normal' ? 0 : 5;
    let e = 0;
    if (r.tipo === 'entreno') e = r.prec >= 97 - u ? 3 : r.prec >= 92 - u ? 2 : r.prec >= 85 - u ? 1 : 0;
    if (r.tipo === 'examen') e = r.prec >= 98 ? 3 : r.prec >= 95 ? 2 : r.prec >= 90 ? 1 : 0;
    if (r.tipo === 'partido') e = r.goles > r.contra ? (r.prec >= 93 - u ? 3 : 2) : r.goles === r.contra ? 1 : 0;
    if (r.tipo === 'penaltis') e = r.goles >= 6 ? 3 : r.goles >= 5 ? 2 : r.goles >= 3 ? 1 : 0;
    if (r.tipo === 'escuela') e = r.estrellas;
    if (r.tipo === 'arcade') e = Arcade.medalla(r.juego, r.puntos);
    if (r.tipo === 'portero') { const t = u ? [8, 15, 24] : [12, 22, 32]; e = r.paradas >= t[2] ? 3 : r.paradas >= t[1] ? 2 : r.paradas >= t[0] ? 1 : 0; }

    const catAntes = categoria(p).nivel; const modAntes = moduloActual(p); const premios = [];
    if (r.ppm && r.chars >= 20) { p.ppm = Math.round(p.ppm * 0.6 + r.ppm * 0.4); p.historial.push({ f: hoy(), ppm: r.ppm, prec: r.prec }); p.historial = p.historial.slice(-30); }
    const xp = r.chars + e * 20; p.xp += xp; premios.push(`+${xp} puntos`);
    // Actividad del día, para el panel de padres: segundos, teclas acertadas y misiones superadas
    const dia = (p.dias = p.dias || {})[hoy()] = p.dias[hoy()] || { s: 0, c: 0, m: 0 };
    dia.s += Math.round(limitar((Date.now() - (this.inicioJuego || Date.now())) / 1000, 0, 900)); dia.c += r.chars; if (a && e > 0) dia.m++;
    Object.keys(p.dias).sort().slice(0, -90).forEach((k) => delete p.dias[k]);
    let monedas = e * 10; let primera = false;
    if (a) {
      const k = claveMision(a.m, a.i); primera = !(p.misiones[k] > 0) && e > 0;
      if (e === 3 && (p.misiones[k] || 0) < 3) this.darSobre(premios, 'Sobre por las 3 estrellas');
      if (e > (p.misiones[k] || 0)) p.misiones[k] = e;
      if (e === 0) p.derrotas[k] = (p.derrotas[k] || 0) + 1;
      if (primera) monedas += 15;
    } else if (r.tipo === 'escuela') {
      p.academia = p.academia || {}; primera = !(p.academia[r.id] > 0);
      if (e > (p.academia[r.id] || 0)) p.academia[r.id] = e;
      if (primera) monedas += 15;
    } else if (r.tipo === 'arcade') {
      // Récord y monedas de la zona arcade, con tope diario para que no sustituya a la temporada
      p.arcade = p.arcade || {}; r.recordNuevo = r.puntos > (+p.arcade[r.juego] || 0);
      if (r.recordNuevo) p.arcade[r.juego] = r.puntos;
      const ah = p.arcadeHoy && p.arcadeHoy.dia === hoy() ? p.arcadeHoy : (p.arcadeHoy = { dia: hoy(), m: 0 });
      monedas = Math.max(0, Math.min([0, 10, 20, 35][e] + (r.recordNuevo && r.recordAntes > 0 ? 15 : 0), 120 - ah.m)); ah.m += monedas;
    } else if (e > 0) monedas = Math.ceil(monedas / 2);
    if (e > 0 || !a) {
      if (p.ultimoDia !== hoy()) { p.racha = p.ultimoDia === ayer() ? p.racha + 1 : 1; p.ultimoDia = hoy(); if (p.racha > 1) premios.push(`🔥 ${p.racha} días seguidos`); }
    }
    // Reto del día
    const d = p.diaria;
    if (d && !d.hecha) {
      if (d.tipo === 'estrellas') d.prog += e;
      if (d.tipo === 'misiones' && a && e > 0) d.prog++;
      if (d.tipo === 'pulsaciones') d.prog += r.chars;
      if (d.tipo === 'precision' && r.tipo === 'entreno' && r.prec >= 95) d.prog = 1;
      if (d.prog >= d.meta) { d.hecha = true; monedas += 40; premios.push('📋 Reto del día'); this.darSobre(premios, 'Sobre del reto'); }
    }
    if (p.sobreDia !== hoy()) { p.sobreDia = hoy(); this.darSobre(premios, 'Sobre del día'); }
    if (r.tipo === 'arcade' && e === 3) this.darSobre(premios, 'Sobre por el oro');
    // Cromo
    let cromo = null;
    if (a && e > 0 && (primera || Math.random() < 0.3)) {
      const disp = CROMOS.filter((c) => permitidasHasta(Math.min(moduloActual(p), 9)).letras.has(c.id) || permitidasHasta(a.m.n).letras.has(c.id));
      const faltan = disp.filter((c) => !p.cromos[c.id]);
      if (faltan.length) { cromo = elegir(faltan); p.cromos[cromo.id] = 1; } else monedas += 10;
    }
    if (r.tipo === 'examen' && e > 0 && (!p.diploma || r.ppm > p.diploma.ppm)) p.diploma = { fecha: hoy(), ppm: r.ppm, prec: r.prec };
    // Trofeos
    const nuevos = TROFEOS.filter((t) => !p.trofeos[t.id] && t.si(p, { ...r, estrellas: e }));
    nuevos.forEach((t) => { p.trofeos[t.id] = hoy(); monedas += 20; });
    p.monedas += monedas; if (monedas) premios.push(`+${monedas} 💰`);
    const sube = categoria(p).nivel > catAntes; const modDespues = moduloActual(p);
    Datos.guardar();

    // Pantalla
    const titulos = r.tipo === 'arcade'
      ? { 0: '¡Buen intento!', 1: '¡Medalla de bronce!', 2: '¡Medalla de plata!', 3: '¡Medalla de oro!' }
      : { 0: r.tipo === 'partido' ? Tema.t('tDerrota', 'Hoy ganó el rival') : 'Casi, casi…', 1: '¡Superada!', 2: Tema.t('tBien', '¡Muy bien jugado!'), 3: Tema.t('tPerfecto', '¡Partidazo!') };
    let cifras = '';
    if (r.tipo === 'arcade') cifras = `<div class="cifra"><b>${r.puntos.toLocaleString('es')}</b><small>${Arcade.JUEGOS[r.juego].unidad || 'puntos'}</small></div><div class="cifra"><b>${(+p.arcade[r.juego]).toLocaleString('es')}</b><small>tu récord</small></div><div class="cifra"><b>${r.aciertos}</b><small>${{ regate: 'regates', escuadras: 'dianas', minuto: 'palabras', contra: 'palabras', var: Tema.id === 'musica' ? 'ajustes' : 'decisiones', karaoke: 'versos', montaje: 'piezas montadas' }[r.juego]}</small></div><div class="cifra"><b>x${r.mult}</b><small>mejor multiplicador</small></div>`;
    else if (r.tipo === 'escuela') cifras = `<div class="cifra"><b>${r.pasos}</b><small>pasos superados</small></div><div class="cifra"><b>${r.fallos}</b><small>teclas equivocadas</small></div><div class="cifra"><b>${Academia.hechas(p)}/${LECCIONES.length}</b><small>lecciones</small></div>`;
    else if (r.tipo === 'penaltis') cifras = `<div class="cifra"><b>${r.goles}/${r.tiros}</b><small>${Tema.t('golesNombre', 'goles')}</small></div><div class="cifra"><b>${r.prec}%</b><small>acierto</small></div>`;
    else if (r.tipo === 'portero') cifras = `<div class="cifra"><b>${r.paradas}</b><small>${Tema.t('paradas', 'paradas')}</small></div><div class="cifra"><b>${r.errores}</b><small>teclas falladas</small></div>`;
    else cifras = (r.tipo === 'partido' ? `<div class="cifra"><b>${r.goles} – ${r.contra}</b><small>${Tema.t('resultado', 'resultado')}</small></div>` : '') +
      `<div class="cifra"><b>${r.ppm}</b><small>pulsaciones/min</small></div><div class="cifra"><b>${r.prec}%</b><small>acierto</small></div>` +
      (r.tipo !== 'partido' ? `<div class="cifra"><b>${r.combo}</b><small>mejor racha</small></div>` : '');
    const flojas = r.falladas ? Object.entries(r.falladas).sort((x, y) => y[1] - x[1]).slice(0, 4).filter(([k]) => k !== ' ') : [];
    this.ir('resultado');
    const frase = e === 0 ? this.mister(r.tipo === 'partido' ? 'derrota' : 'animo') : e === 3 && r.errores === 0 ? this.mister('perfecto') : this.mister('bien');
    const sig = siguienteMision(p);
    const final = modDespues > modAntes && modDespues >= MODULOS.length;
    const t = r.tipo === 'arcade' ? Arcade.medallas(r.juego) : null;
    const cabeza = r.tipo === 'arcade'
      ? `${r.recordNuevo ? `<div class="sello-record">${r.recordAntes ? '¡NUEVO RÉCORD!' : '¡Primer récord!'}</div>` : ''}<h2>${titulos[e]}</h2>
         <div class="medalla-grande">${e ? Arcade.icMedalla(e) : Tema.t('medallaVacia', '⚽')}</div><p class="ayuda">${e < 3 ? `${['Bronce', 'Plata', 'Oro'][e]} a partir de ${t[e].toLocaleString('es')} ${Arcade.JUEGOS[r.juego].unidad || 'puntos'}` : 'Has llegado al oro. ¿Y si superas tu récord?'}</p>`
      : `<h2>${titulos[e]}</h2>${this.estrellas(e)}`;
    $('#resultado').innerHTML = `${cabeza}
      <div class="cifras">${cifras}</div>
      <div class="dice-mister"><div class="foto-mister"><img src="${Tema.img('img/mister.webp')}" alt="" onerror="this.remove()"></div><p>${frase}${flojas.length ? ` El próximo entreno llevará más <b>${flojas.map(([k]) => esc(k.toUpperCase())).join(', ')}</b>.` : ''}</p></div>
      <div class="premios">${premios.map((x) => `<span class="chip">${x}</span>`).join('')}</div>
      ${+p.sobres > 0 ? `<div class="botones centro"><button class="sec" onclick="App.abrirSobre()">🎴 Abrir sobre (${+p.sobres})</button></div>` : ''}
      ${cromo ? `<div class="nuevo-cromo"><small>${Tema.t('nuevoCromo', '¡Cromo nuevo!')}</small>${this.cromo(cromo, true)}</div>` : ''}
      ${nuevos.map((t) => `<div class="nuevo-trofeo"><i>${t.ic}</i><div><b>Trofeo: ${t.n}</b><small>${t.d}</small></div></div>`).join('')}
      ${sube ? `<div class="nuevo-trofeo"><i>📣</i><div><b>¡Subes de categoría!</b><small>Ahora eres ${categoria(p).nombre}</small></div></div>` : ''}
      ${modDespues > modAntes ? `<div class="nuevo-trofeo oro"><i>🏆</i><div><b>${Tema.t('has', '¡Has ganado: {m}!', { m: MODULOS[modAntes].nombre })}</b><small>${final ? Tema.t('completada', 'Temporada completada') : 'Se abre: ' + MODULOS[modDespues].nombre}</small></div></div>` : ''}
      <div class="botones centro">
        <button class="sec" id="r-repetir">↻ Repetir</button>
        <button class="sec" data-ir="menu">${Tema.t('vestuario', 'Vestuario')}</button>
        ${final ? `<button class="prim" data-enter id="r-sig">${Tema.t('celebracion', '🎉 Celebración')}</button>` : e > 0 && sig && a ? '<button class="prim" data-enter id="r-sig">Siguiente ▶</button>' : `<button class="prim" data-enter id="r-otra">${a ? 'Revancha ▶' : Tema.t('otraBien', 'Otro entreno ▶')}</button>`}
      </div><p class="atajo">Pulsa Intro para continuar</p>`;
    setTimeout(() => document.querySelectorAll('#resultado .estrellas span.on').forEach((s, i) => { s.style.transitionDelay = i * 0.25 + 's'; s.classList.add('ya'); }), 60);
    if (e > 0) { this.confeti(r.tipo === 'arcade' ? e * 15 : e * 25); if (cromo || nuevos.length) setTimeout(() => Sonido.premio(), 700); }
    const repetir = () => (r.tipo === 'escuela' ? this.leccion(r.indice) : r.tipo === 'arcade' ? Arcade.empezar(r.juego) : a ? this.empezar(a.m, a.i) : this.libre());
    if (r.tipo === 'arcade') { $('#r-otra').textContent = '¡Otra partida! ▶'; if (r.recordNuevo && r.recordAntes) setTimeout(() => { Sonido.premio(); this.confeti(60); }, 400); }
    if (r.tipo === 'escuela') {
      const otra = r.indice + 1 < LECCIONES.length; const b = $('#r-otra');
      b.textContent = otra ? 'Siguiente lección ▶' : 'Al vestuario ▶'; b.onclick = () => (otra ? this.leccion(r.indice + 1) : this.ir('menu'));
      $('#r-repetir').onclick = repetir; return;
    }
    $('#r-repetir').onclick = repetir; if ($('#r-otra')) $('#r-otra').onclick = repetir;
    if ($('#r-sig')) $('#r-sig').onclick = () => (final ? this.video('campeon', () => this.ir('diploma')) : this.lanzar(sig.m, sig.i));
  },

  // ---------- Álbum, vitrina, tienda ----------
  rareza(c) { return 'ñwxk'.includes(c.id) ? 'leyenda' : 'zqyjh'.includes(c.id) ? 'epica' : 'vbgfp'.includes(c.id) ? 'rara' : 'comun'; },
  // Carta de jugador: la media sube con el dominio de su tecla, así que mejorar la tecla mejora la carta
  cromo(c, tengo) {
    const d = dominio(this.perfil, c.id); const oro = tengo && d >= 0.9; const rz = this.rareza(c);
    const media = tengo ? Math.round(48 + d * 51) : '?';
    return `<div class="carta ${rz}${tengo ? '' : ' falta'}${oro ? ' oro' : ''}"><div class="retrato" style="--img:url('${Tema.img(`img/cromos/${c.id === 'ñ' ? 'enye' : c.id}.webp`)}')"></div>
      <div class="media">${media}<small>${tengo ? c.puesto.slice(0, 3).toUpperCase() : ''}</small></div><div class="letra"><span class="tapa">${esc(c.id)}</span></div>
      <div class="nombre"><b>${tengo ? c.nombre : '???'}</b><small>${tengo ? c.puesto + (oro ? ' · dorado' : '') : Tema.t('sinConseguir', 'Sin conseguir')}</small></div>
      <span class="etiqueta-rareza">${{ comun: 'común', rara: 'rara', epica: 'épica', leyenda: 'leyenda' }[rz]}</span></div>`;
  },
  ver_album() {
    const p = this.perfil; $('#al-cuenta').textContent = `${Object.keys(p.cromos).length} de ${CROMOS.length}`;
    this.barraSobres('#al-sobres');
    $('#album').innerHTML = CROMOS.map((c) => this.cromo(c, !!p.cromos[c.id])).join('');
  },
  // ---------- Sobres de cromos ----------
  darSobre(premios, motivo) { const p = this.perfil; p.sobres = (+p.sobres || 0) + 1; premios.push('🎴 ' + motivo); },
  barraSobres(sel) {
    const p = this.perfil; const n = +p.sobres || 0; const el = $(sel); if (!el) return;
    el.innerHTML = n ? `<div class="sobres-barra"><img src="${Tema.img('img/iconos/sobre.webp')}" alt=""><div class="txt"><b>${n === 1 ? Tema.t('unSobre', 'Tienes un sobre') : Tema.t('variosSobres', 'Tienes {n} sobres', { n })} por abrir</b>
      <small>${Tema.t('sobreDesc', '3 cromos en cada uno. Las teclas difíciles son las cartas más raras.')}</small></div><button class="prim" onclick="App.abrirSobre()">Abrir ▶</button></div>` : '';
    const b = document.querySelector('.accesos [data-ir="album"]'); if (b) { const c = b.querySelector('.cuenta-sobres'); if (c) c.remove(); if (n) b.insertAdjacentHTML('beforeend', `<span class="cuenta-sobres">${n}</span>`); }
  },
  sacarCarta() {
    const tiradas = Math.random(); const rz = tiradas < 0.06 ? 'leyenda' : tiradas < 0.2 ? 'epica' : tiradas < 0.5 ? 'rara' : 'comun';
    const grupo = CROMOS.filter((c) => this.rareza(c) === rz); const faltan = grupo.filter((c) => !this.perfil.cromos[c.id]);
    return faltan.length && Math.random() < 0.7 ? elegir(faltan) : elegir(grupo);
  },
  // ---------- Reto para abrir un sobre: un minijuego de escritura según el nivel del jugador ----------
  retoSobre() {
    const p = this.perfil; const n = Math.min(moduloActual(p), 9); const per = permitidasHasta(n); const ac = p.academia || {};
    const corto = p.modo !== 'normal'; const mod = MODULOS[Math.min(n, 6)];
    const palabras = (k) => { const ws = []; for (let i = 0; i < k; i++) ws.push(Generador.objetivo(p, mod, true)); return ws; };
    const tipos = ['rasga', 'reloj'];
    if (ac.numeros) tipos.push('codigo');
    if (n >= 7 && frasesPosibles(per).length) tipos.push('grito', 'grito');
    const tipo = elegir(tipos);
    if (tipo === 'grito') {
      const fr = frasesPosibles(per).filter((f) => f.length <= (corto ? 32 : 46)); const f = fr.length ? elegir(fr) : elegir(frasesPosibles(per));
      return { tipo, titulo: Tema.t('grito', 'El grito de la grada'), texto: f, ayuda: Tema.t('gritoAyuda', 'Escribe la frase que canta la grada para abrir el sobre'), premio: 'Sin fallos: una carta mejorada' };
    }
    if (tipo === 'codigo') {
      const w = palabras(1)[0]; const num = String(10 + azar(89)); const cod = (per.shift ? w.toUpperCase() : w) + '-' + num;
      return { tipo, titulo: 'Sobre con candado', texto: cod, ayuda: 'Teclea el código del candado: letras, guion y números', premio: 'Sin fallos: una carta mejorada' };
    }
    let ws = palabras(corto ? 3 : 4);
    if (ws.every((w) => w.length === 1)) ws = [0, 1, 2].map(() => palabras(3).join(''));
    const texto = ws.join(' ');
    if (tipo === 'reloj') {
      const ms = ([...texto].length * limitar(mediaTiempo(p), 250, 1400) * 2.2 + 2500) * this.modo().tiempo;
      return { tipo, titulo: Tema.t('reloj', 'Contrarreloj del utillero'), texto, ms, ayuda: 'Escríbelo antes de que se acabe el tiempo', premio: 'A tiempo y sin fallos: una carta mejorada' };
    }
    return { tipo, titulo: 'Rasga el sobre', texto, ayuda: 'Cada letra bien escrita rasga un poco más el sobre', premio: 'Sin fallos: una carta mejorada' };
  },
  abrirSobre() {
    const p = this.perfil; if (!(+p.sobres > 0)) return;
    const r = this.retoSobre(); const chars = [...r.texto]; let pos = 0; let fallos = 0; let t0 = 0; let reloj = 0; let tarde = false;
    const ap = document.createElement('div'); ap.className = 'apertura'; ap.id = 'apertura';
    ap.innerHTML = `<div class="rayos"></div><h2>${esc(r.titulo)}</h2><div class="sobre-reto"><img class="sobre" src="${Tema.img('img/iconos/sobre.webp')}" alt=""><i class="rasgo" id="rt-rasgo"></i></div>
      <div class="reto"><div class="reto-texto" id="rt-texto"></div>${r.ms ? '<div class="reto-reloj"><i id="rt-reloj"></i></div>' : ''}
      <p class="nota" id="rt-nota">${esc(r.ayuda)}</p><small class="reto-premio">⭐ ${esc(r.premio)}</small></div>
      <div class="botones centro" style="position:relative"><button class="sec mini" id="ap-luego">Abrir más tarde</button></div>`;
    document.body.appendChild(ap); Sonido.tono(300, 0.3, 'sine', 0.05);
    const pintar = () => {
      $('#rt-texto').innerHTML = chars.map((c, i) => `<span class="${i < pos ? 'hecho' : i === pos ? 'actual' : ''}">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');
      $('#rt-rasgo').style.width = (pos / chars.length) * 100 + '%';
    };
    pintar();
    $('#ap-luego').onclick = () => { clearInterval(reloj); Entrada.parar(); ap.remove(); };
    Entrada.activar((c) => {
      if (!t0) {
        t0 = performance.now();
        if (r.ms) reloj = setInterval(() => {
          const q = 1 - (performance.now() - t0) / r.ms; const b = $('#rt-reloj'); if (!b) return clearInterval(reloj);
          b.style.width = Math.max(0, q) * 100 + '%';
          if (q <= 0 && !tarde) { tarde = true; clearInterval(reloj); $('#rt-nota').textContent = 'Se acabó el tiempo: termina igualmente para abrirlo'; Sonido.fallo(); }
        }, 60);
      }
      const esperado = chars[pos];
      if (c !== esperado) {
        fallos++; registrar(p, esperado, false, 0); Sonido.error();
        const t = $('#rt-texto'); t.classList.remove('temblor'); void t.offsetWidth; t.classList.add('temblor'); return;
      }
      registrar(p, esperado, true, 0); pos++; Sonido.tecla(pos); pintar();
      const sb = ap.querySelector('.sobre'); sb.classList.remove('tira'); void sb.offsetWidth; sb.classList.add('tira');
      if (pos < chars.length) return;
      clearInterval(reloj); Entrada.parar(); ap.querySelector('.reto').remove(); $('#ap-luego').parentNode.remove();
      revelar(fallos === 0 && !tarde);
    });

    const revelar = (perfecto) => {
    p.sobres--; const cartas = [this.sacarCarta(), this.sacarCarta(), this.sacarCarta()];
    const orden = { comun: 0, rara: 1, epica: 2, leyenda: 3 }; cartas.sort((a, b) => orden[this.rareza(a)] - orden[this.rareza(b)]);
    if (perfecto) { let mejor; do { mejor = this.sacarCarta(); } while (orden[this.rareza(mejor)] < Math.max(1, orden[this.rareza(cartas[0])] + 1) && Math.random() < 0.97); cartas[0] = mejor; cartas.sort((a, b) => orden[this.rareza(a)] - orden[this.rareza(b)]); }
    let repes = 0; const nuevas = cartas.map((c) => { const nueva = !p.cromos[c.id]; if (nueva) p.cromos[c.id] = 1; else repes++; return nueva; });
    p.monedas += repes * 15; Datos.guardar();
    ap.insertAdjacentHTML('beforeend', `<p class="nota" style="position:relative">${perfecto ? '¡Reto perfecto! Una de tus cartas sale mejorada' : '¡Abierto! La próxima vez, sin fallos, sale una carta mejor'}</p>`);
    if (perfecto) { Sonido.premio(); this.confeti(30); }
    const abrir = () => {
      const s = ap.querySelector('.sobre'); if (!s || s.classList.contains('abre')) return;
      s.classList.add('abre'); Sonido.tono(200, 0.6, 'sawtooth', 0.04); Sonido.tono(400, 0.6, 'sawtooth', 0.03, 0.2);
      setTimeout(() => {
        s.closest('.sobre-reto').remove(); ap.querySelectorAll('.nota').forEach((x, k) => { if (k) x.remove(); }); ap.querySelector('.nota').textContent = '';
        ap.insertAdjacentHTML('beforeend', `<div class="cartas">${cartas.map((c, i) => `<div class="hueco-carta"><div class="giro ${this.rareza(c)}" id="giro-${i}">${this.cromo(c, true)}<div class="dorso">${Tema.id === 'musica' ? '♪' : 'TG'}</div></div></div>`).join('')}</div>`);
        cartas.forEach((c, i) => setTimeout(() => {
          const g = $('#giro-' + i); if (!g) return; g.classList.add('vista');
          const rz = this.rareza(c); if (rz === 'leyenda' || rz === 'epica') { Sonido.premio(); this.confeti(rz === 'leyenda' ? 80 : 35); } else Sonido.tono(700 + i * 120, 0.15, 'triangle', 0.07);
          ap.querySelector('.nota').textContent = `${c.nombre}${nuevas[i] ? ' · ¡nuevo!' : ' · repetido, +15 monedas'}`;
          if (i === cartas.length - 1) setTimeout(() => {
            ap.insertAdjacentHTML('beforeend', `<div class="botones centro" style="position:relative">${+p.sobres > 0 ? `<button class="prim" id="ap-otro">Abrir otro (${+p.sobres})</button>` : ''}<button class="sec" id="ap-album">Ver el álbum</button><button class="sec" id="ap-cerrar">Seguir</button></div>`);
            const fuera = () => { ap.remove(); };
            $('#ap-cerrar').onclick = () => { fuera(); if (this.pantalla === 'menu' || this.pantalla === 'album') this.ir(this.pantalla); };
            $('#ap-album').onclick = () => { fuera(); this.ir('album'); };
            if ($('#ap-otro')) $('#ap-otro').onclick = () => { fuera(); this.abrirSobre(); };
          }, 700);
        }, 500 + i * 900));
      }, 650);
    };
    setTimeout(abrir, 500);
    };
  },
  ver_trofeos() {
    const p = this.perfil; $('#tr-cuenta').textContent = `${Object.keys(p.trofeos).length} de ${TROFEOS.length}`;
    $('#trofeos').innerHTML = TROFEOS.map((t) => `<div class="trofeo${p.trofeos[t.id] ? '' : ' no'}"><i>${t.ic}</i><div><b>${t.n}</b><small>${t.d}</small></div></div>`).join('');
  },
  ver_tienda() {
    const p = this.perfil; $('#ti-monedas').textContent = `💰 ${p.monedas}`;
    const dibujos = {
      camiseta: (x) => this.camiseta(x.id, p.dorsal), look: (x) => this.look(x.id),
      balon: (x) => `<img class="foto" src="img/tienda/balon-${x.id}.webp" alt="" loading="lazy">`, micro: (x) => `<img class="foto" src="img/musica/tienda/micro-${x.id}.webp" alt="" loading="lazy">`,
      estadio: (x) => `<span class="estadio-foto" style="--img:url('img/fondos/estadio-${x.id}.webp')"></span>`, escenario: (x) => `<span class="estadio-foto" style="--img:url('img/fondos/escenario-${x.id}.webp')"></span>`,
    };
    const fila = (tipo) => TIENDA[tipo].map((x) => {
      const mio = !x.precio || p.compras.includes(tipo + ':' + x.id); const puesto = p[tipo] === x.id;
      return `<button class="articulo${puesto ? ' sel' : ''}" data-t="${tipo}" data-id="${x.id}" ${!mio && p.monedas < x.precio ? 'disabled' : ''}>${dibujos[tipo](x)}<b>${x.n}</b>
        <small>${puesto ? 'Puesto' : mio ? 'Tuyo · usar' : '💰 ' + x.precio}</small></button>`;
    }).join('');
    const secs = Tema.def().tienda;
    $('#ti-secciones').innerHTML = secs.slice(0, 2).map(([t, n]) => `<h3>${n}</h3><div class="tienda">${fila(t)}</div>`).join('') +
      `<h3>${Tema.t('sobresTit', 'Sobres de cromos')}</h3><div class="tienda"><button class="articulo" id="ti-sobre" ${p.monedas < 120 ? 'disabled' : ''}><img class="foto" src="${Tema.img('img/iconos/sobre.webp')}" alt=""><b>${Tema.t('sobreTienda', 'Sobre de 3 cromos')}</b><small>💰 120</small></button></div>` +
      secs.slice(2).map(([t, n]) => `<h3>${n}</h3><div class="tienda">${fila(t)}</div>`).join('');
    $('#ti-sobre').onclick = () => { if (p.monedas < 120) return; p.monedas -= 120; p.sobres = (+p.sobres || 0) + 1; Datos.guardar(); this.ver_tienda(); this.abrirSobre(); };
    document.querySelectorAll('#p-tienda .articulo[data-t]').forEach((b) => (b.onclick = () => {
      const tipo = b.dataset.t; const x = TIENDA[tipo].find((y) => y.id === b.dataset.id); const cl = tipo + ':' + x.id;
      if (x.precio && !p.compras.includes(cl)) { if (p.monedas < x.precio) return; p.monedas -= x.precio; p.compras.push(cl); Sonido.premio(); this.confeti(20); }
      p[tipo] = x.id; Datos.guardar(); this.aplicar(); this.ver_tienda();
    }));
  },

  // ---------- Progreso y diploma ----------
  ver_progreso() {
    const p = this.perfil; const h = p.historial;
    const mejor = h.reduce((a, x) => Math.max(a, +x.ppm || 0), 0); const prec = h.length ? Math.round(h.slice(-10).reduce((a, x) => a + (+x.prec || 0), 0) / Math.min(10, h.length)) : 0;
    $('#pr-resumen').innerHTML = [[p.ppm, 'pulsaciones/min ahora'], [mejor, 'tu récord'], [prec + '%', 'acierto medio'], [contarMisiones(p), 'misiones'], [contarEstrellas(p), 'estrellas'], [p.racha, 'días seguidos']]
      .map(([v, t]) => `<div class="cifra"><b>${esc(v)}</b><small>${t}</small></div>`).join('');
    $('#pr-teclado').innerHTML = Teclado.html(null);
    $('#pr-teclado').querySelectorAll('.tecla').forEach((t) => {
      const k = t.dataset.k[0] === '⇧' ? '⇧' : t.dataset.k; const s = p.teclas[k]; let n = 0;
      if (s && s.n >= 5) { const d = dominio(p, k); n = d >= 0.8 ? 3 : d >= 0.35 ? 2 : 1; }
      t.classList.add('n' + n); if (s) t.title = `${Math.round(s.p * 100)}% de acierto · ${s.n} veces`;
    });
    const max = Math.max(60, ...h.map((x) => +x.ppm || 0));
    $('#pr-grafica').innerHTML = h.length ? h.slice(-20).map((x) => `<div class="col" title="${esc(x.f)}: ${+x.ppm || 0} puls/min, ${+x.prec || 0}%"><small>${+x.ppm || 0}</small><i style="height:${((+x.ppm || 0) / max) * 100}%"></i></div>`).join('') : '<p class="vacio">Aquí verás cómo sube tu velocidad</p>';
    $('#pr-diploma').innerHTML = p.diploma ? '<div class="botones"><button class="prim" data-ir="diploma">📜 Ver mi diploma</button></div>' : '';
  },
  ver_diploma() {
    const p = this.perfil; if (!p.diploma) return this.ir('menu');
    const f = esc(String(p.diploma.fecha).split('-').reverse().join('/'));
    $('#diploma').innerHTML = `<div class="orla"><div class="sello">${Tema.t('sello', '⚽')}</div><small>${Tema.t('diplomaCurso', 'TECLAGOL · CURSO DE MECANOGRAFÍA')}</small><h1>Diploma</h1><p>Se concede a</p><h2>${esc(p.nombre)}</h2>
      <p>${Tema.t('diplomaTexto', 'por completar la temporada y escribir al tacto, con los diez dedos y sin mirar el teclado.')}</p>
      <div class="cifras"><div class="cifra"><b>${+p.diploma.ppm || 0}</b><small>pulsaciones por minuto</small></div><div class="cifra"><b>${+p.diploma.prec || 0}%</b><small>de acierto</small></div></div>
      <div class="pie"><span>${f}</span><span class="firma">${Tema.t('firma', 'Míster Rayo')}<small>${Tema.t('firmaCargo', 'Entrenador')}</small></span></div></div>`;
    this.confeti(60);
  },

  // ---------- Ajustes ----------
  ver_ajustes() {
    const p = this.perfil; $('#a-nombre').value = p.nombre; $('#a-sonido').checked = p.sonido; $('#a-voz').checked = p.voz;
    $('#a-modos').innerHTML = MODOS.map((m) => `<button class="${m.id === p.modo ? 'sel' : ''}" data-v="${m.id}"><b>${m.n}</b><small>${m.d}</small></button>`).join('');
    $('#a-temas').innerHTML = Object.values(TEMAS).map((t) => `<button class="${t.id === p.tema ? 'sel' : ''}" data-v="${t.id}"><b>${t.ic} ${t.n}</b><small>${t.d}</small></button>`).join('');
    $('#a-temas').querySelectorAll('button').forEach((b) => (b.onclick = () => { p.tema = b.dataset.v; Datos.guardar(); this.aplicar(); this.ver_ajustes(); }));
    $('#a-borrar').hidden = !!Nube.familia(); $('#a-aviso-borrar').hidden = !Nube.familia();
    $('#a-modos').querySelectorAll('button').forEach((b) => (b.onclick = () => { p.modo = b.dataset.v; Datos.guardar(); this.aplicar(); this.ver_ajustes(); }));
  },
  exportar() {
    const p = this.perfil; const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ teclagol: 1, perfil: p })], { type: 'application/json' }));
    a.download = `teclagol-${p.nombre.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },
  importar(f) {
    if (!f) return;
    f.text().then((t) => {
      const d = JSON.parse(t); if (!d.teclagol || !d.perfil || !d.perfil.id || !d.perfil.teclas) throw new Error('formato');
      Datos.todo.perfiles = Datos.todo.perfiles.filter((p) => p.id !== d.perfil.id); Datos.todo.perfiles.push(d.perfil);
      Datos.todo.actual = d.perfil.id; Datos.guardar(); this.perfil = Datos.perfil(); this.ir('menu');
    }).catch(() => this.modal('<h2>No se pudo cargar</h2><p>Ese fichero no es una copia de Teclagol.</p><div class="botones centro"><button class="prim" data-enter onclick="App.cerrarModal()">Vale</button></div>'));
  },
};

document.addEventListener('DOMContentLoaded', () => App.iniciar());
