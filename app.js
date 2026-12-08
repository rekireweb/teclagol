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
      if (b.dataset.accion === 'postura') this.postura();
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
    $('#a-musica').onchange = (e) => { this.perfil.musica = e.target.checked; this.aplicar(); Datos.guardar(); };
    $('#a-exportar').onclick = () => this.exportar();
    $('#a-importar').onchange = (e) => this.importar(e.target.files[0]);
    $('#a-borrar').onclick = () => this.modal(`<h2>¿Borrar a ${esc(this.perfil.nombre)}?</h2><p>Se pierde todo su progreso y no se puede deshacer.</p>
      <div class="botones centro"><button class="sec" onclick="App.cerrarModal()">No</button><button class="peligro" onclick="App.borrar()">Sí, borrar</button></div>`);
    this.ir(this.perfil ? 'menu' : 'perfiles');
    Nube.bajar().then((ok) => {
      if (!ok) return; this.perfil = Datos.perfil();
      if ((this.pantalla === 'menu' || this.pantalla === 'perfiles') && !document.getElementById('apertura')) this.ir(this.pantalla);
    });
  },
  ir(nombre) {
    Teclear.parar(); Penaltis.parar(); Portero.parar(); Academia.parar(); Arcade.parar(); Sonido.callar();
    this.cerrarApertura();
    if (nombre !== 'resultado' && nombre !== 'diploma') $('#confeti').innerHTML = '';
    const v = $('#v-video'); if (nombre !== 'video') { v.pause(); }
    if (nombre !== 'perfiles' && nombre !== 'nuevo' && !this.perfil) nombre = 'perfiles';
    document.querySelectorAll('.pantalla').forEach((s) => s.classList.toggle('activa', s.id === 'p-' + nombre));
    this.pantalla = nombre; this.aplicar();
    const f = this['ver_' + nombre]; if (f) f.call(this);
    window.scrollTo(0, 0);
  },
  salir() { this.ir(this.perfil ? 'menu' : 'perfiles'); },
  // Quita el sobre abierto (si lo hay) soltando el teclado y su reloj
  cerrarApertura() { const ap = document.getElementById('apertura'); if (!ap) return; if (ap.cerrar) ap.cerrar(); else ap.remove(); },
  aplicar() {
    const p = this.perfil; const b = document.body;
    if (p) { p.tema = TEMAS[p.tema] ? p.tema : 'futbol'; p.look = p.look || 'chandal'; p.micro = p.micro || 'clasico'; p.escenario = p.escenario || 'sala'; p.chupa = p.chupa || 'basica'; p.guitarra = p.guitarra || 'acustica'; p.sala = p.sala || 'local'; }
    Tema.aplicar(this.pantalla === 'nuevo' && this.borrador ? this.borrador.tema : p ? p.tema : 'futbol');
    b.dataset.modo = p ? p.modo : 'normal'; b.dataset.estadio = p ? (Tema.id === 'musica' ? 'esc-' + p.escenario : Tema.id === 'rock' ? 'rock-' + p.sala : p.estadio) : 'cesped';
    Sonido.activo = !p || p.sonido; Sonido.conVoz = !p || p.voz;
    if (typeof Banda !== 'undefined') { Banda.activa = !p || p.musica !== false; Banda.pantalla(this.pantalla); }
  },
  modo() { return MODOS.find((m) => m.id === this.perfil.modo) || MODOS[1]; },

  // ---------- Piezas ----------
  camiseta(idCam, dorsal) {
    // Foto de la camiseta (img/tienda) con el dorsal encima; tinta oscura en las camisetas claras
    const c = TIENDA.camiseta.find((x) => x.id === idCam) || TIENDA.camiseta[0];
    const tinta = ['blanquiazul', 'franja', 'amarilla', 'oro', 'blancoro', 'blancaroja', 'naranja', 'celeste', 'bandaverde'].includes(c.id) ? '#14213d' : '#fff';
    return `<span class="camiseta foto" style="--img:url('img/tienda/camiseta-${c.id}.webp');--tinta:${tinta}" aria-hidden="true">${dorsal !== '' && dorsal != null ? `<b>${esc(dorsal)}</b>` : ''}</span>`;
  },
  look(id, rock) {
    const lista = rock ? TIENDA.chupa : TIENDA.look; const l = lista.find((x) => x.id === id) || lista[0];
    return `<span class="camiseta foto look" style="--img:url('img/${rock ? 'rock' : 'musica'}/tienda/look-${l.id}.webp')" aria-hidden="true"></span>`;
  },
  // Lo que representa al jugador: su camiseta con dorsal o su vestuario de escenario
  avatar(p) { return p.tema === 'rock' ? this.look(p.chupa, true) : p.tema === 'musica' ? this.look(p.look) : this.camiseta(p.camiseta, p.dorsal); },
  estrellas(n) { return `<div class="estrellas">${[1, 2, 3].map((i) => `<span class="${i <= n ? 'on' : ''}">⭐</span>`).join('')}</div>`; },
  mister(clave) {
    const lista = FRASES_MISTER[clave]; const i = azar(lista.length);
    // Solo tienen voz grabada las primeras frases de cada tipo (y el profe del rock aún no tiene)
    if (Tema.id !== 'rock' && i < ({ bien: 3, perfecto: 2, animo: 3, derrota: 2 }[clave] || 0)) Sonido.voz(`${Tema.voz}${clave}-${i + 1}`);
    return lista[i];
  },
  confeti(n) {
    const c = $('#confeti'); const col = Tema.id === 'rock' ? ['#ff3b30', '#ff9500', '#ffd60a', '#ffffff', '#9ca3af'] : Tema.id === 'musica' ? ['#ff4fd8', '#b388ff', '#4fd1ff', '#ffd23f', '#ffffff'] : ['#3fa34d', '#f5b301', '#e03131', '#1c7ed6', '#ffffff'];
    for (let i = 0; i < n; i++) {
      const e = document.createElement('i'); e.style.left = Math.random() * 100 + '%'; e.style.background = elegir(col);
      e.style.animationDuration = 1.6 + Math.random() * 1.6 + 's'; e.style.animationDelay = Math.random() * 0.3 + 's';
      c.appendChild(e); setTimeout(() => e.remove(), 3600);
    }
  },
  modal(html) { const m = $('#modal'); m.innerHTML = `<div class="tarjeta">${html}</div>`; m.hidden = false; },
  cerrarModal() { $('#modal').hidden = true; },

  // ---------- Postura: cómo sentarse, las muñecas y los descansos ----------
  CONSEJOS: [
    ['🪑', 'Siéntate bien', 'Espalda recta y apoyada en el respaldo, los pies planos en el suelo y las rodillas dobladas en ángulo recto. Si no llegas al suelo, pon una caja debajo de los pies.'],
    ['🖥️', 'La pantalla, enfrente', 'El borde de arriba de la pantalla a la altura de tus ojos y a un brazo de distancia. Así no agachas el cuello.'],
    ['💪', 'Codos y hombros', 'Los hombros sueltos, sin subirlos, y los codos pegados al cuerpo, doblados en ángulo recto. El teclado queda a la altura de los codos.'],
    ['✋', 'Muñecas rectas', 'La mano sigue la línea del brazo: ni doblada hacia arriba ni torcida hacia los lados. Mientras escribes las muñecas flotan; apóyalas solo cuando descanses.'],
    ['⚾', 'Dedos curvados', 'Como si sujetaras una pelota pequeña. Los índices en la F y la J, los pulgares sobre la barra de espacio, y cada dedo vuelve a su tecla después de pulsar.'],
    ['👆', 'Pulsa suave', 'Las teclas no se golpean: basta un toque corto y ligero. Si los dedos se cansan, estás apretando de más.'],
    ['👀', 'Ojos en la pantalla', 'No mires al teclado. Si te pierdes, busca con los índices las rayitas de la F y la J y vuelve a empezar.'],
    ['⏰', 'Descansa cada 20 minutos', 'Levántate, sacude las manos, abre y cierra los dedos y mira a lo lejos durante 20 segundos. Un ratito cada día es mejor que una hora seguida.'],
    ['💡', 'Buena luz', 'Luz por un lado o por arriba, sin reflejos en la pantalla, y bebe agua de vez en cuando.'],
  ],
  // Dibujo de la postura correcta, de perfil
  dibujoPostura() {
    return `<svg class="pos-dibujo" viewBox="0 0 320 240" role="img" aria-label="Postura correcta: espalda recta, codos en ángulo recto, muñecas rectas, pies en el suelo y pantalla a la altura de los ojos">
      <rect x="8" y="222" width="304" height="6" rx="3" class="pos-suelo"/>
      <path d="M64 96v94M64 150h70M134 150v72M70 190v32M52 222h30M124 222h24" class="pos-silla"/>
      <path d="M170 132h120M282 132v90M196 132v90" class="pos-mesa"/><rect x="176" y="122" width="62" height="9" rx="3" class="pos-teclado"/>
      <rect x="246" y="52" width="10" height="62" rx="3" class="pos-pantalla"/><path d="M251 114v18M238 132h26" class="pos-mesa"/>
      <path d="M92 150V84M92 150h52M144 150v64M144 214h26" class="pos-cuerpo"/><circle cx="96" cy="60" r="19" class="pos-cabeza"/>
      <path d="M94 92l34 34M128 126h58" class="pos-brazo"/>
      <path d="M116 56h118" class="pos-guia"/><path d="M128 110a16 16 0 0 1 16 16" class="pos-guia"/><path d="M128 150a16 16 0 0 1 16 16" class="pos-guia"/>
      <g class="pos-num"><circle cx="64" cy="118" r="10"/><text x="64" y="122">1</text><circle cx="176" cy="48" r="10"/><text x="176" y="52">2</text>
        <circle cx="118" cy="140" r="10"/><text x="118" y="144">3</text><circle cx="168" cy="112" r="10"/><text x="168" y="116">4</text><circle cx="158" cy="206" r="10"/><text x="158" y="210">5</text></g></svg>
      <ol class="pos-leyenda"><li>Espalda recta y apoyada</li><li>Ojos a la altura de la pantalla</li><li>Codos en ángulo recto</li><li>Muñecas rectas, sin apoyar</li><li>Pies planos en el suelo</li></ol>`;
  },
  postura() {
    const p = this.perfil; if (p && !p.vistos.includes('postura')) { p.vistos.push('postura'); Datos.guardar(); }
    this.modal(`<div class="postura"><h2>🪑 Postura de campeón</h2><p class="ayuda">Escribir bien empieza antes de tocar una tecla. Repasa estos puntos cada vez que te sientes.</p>
      <div class="pos-figura">${this.dibujoPostura()}</div>
      <div class="pos-lista">${this.CONSEJOS.map(([ic, t, d]) => `<div class="pos-consejo"><i>${ic}</i><div><b>${t}</b><small>${d}</small></div></div>`).join('')}</div>
      <div class="botones centro"><button class="prim" data-enter onclick="App.cerrarModal()">¡Entendido!</button></div></div>`);
  },
  // Un consejo corto distinto cada vez, para el resultado de las partidas
  consejo() { const p = this.perfil; p.consejo = ((+p.consejo || 0) + 1) % this.CONSEJOS.length; const c = this.CONSEJOS[p.consejo]; return `${c[0]} <b>${c[1]}.</b> ${c[2]}`; },
  // Aviso de descanso: tras 20 minutos seguidos jugando (una pausa de más de 5 minutos reinicia la cuenta)
  descanso() {
    const t = Date.now(); const s = this.sesion = this.sesion || { ini: t, ult: t };
    if (t - s.ult > 5 * 60000) s.ini = t; s.ult = t;
    if (t - s.ini < 20 * 60000) return false; s.ini = t; return true;
  },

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
    const d = this.borrador = { tema: 'futbol', camiseta: 'verde', look: 'chandal', chupa: 'basica', dorsal: 10, modo: 'nino', inicio: 0 };
    const pintar = () => {
      Tema.aplicar(d.tema); const mus = d.tema !== 'futbol'; const rock = d.tema === 'rock'; const campoLook = rock ? 'chupa' : 'look';
      $('#n-tema').innerHTML = Object.values(TEMAS).map((t) => `<button class="${t.id === d.tema ? 'sel' : ''}" data-v="${t.id}"><b>${t.ic} ${t.n}</b><small>${t.d}</small></button>`).join('');
      $('#n-dorsal-caja').hidden = mus;
      $('#n-camisetas').innerHTML = mus
        ? TIENDA[campoLook].filter((c) => !c.precio).map((c) => `<button class="${c.id === d[campoLook] ? 'sel' : ''}" data-v="${c.id}" title="${c.n}">${this.look(c.id, rock)}</button>`).join('')
        : TIENDA.camiseta.filter((c) => !c.precio).map((c) => `<button class="${c.id === d.camiseta ? 'sel' : ''}" data-v="${c.id}" title="${c.n}">${this.camiseta(c.id, d.dorsal)}</button>`).join('');
      $('#n-dorsales').innerHTML = [1, 4, 6, 7, 8, 9, 10, 11, 14, 21].map((n) => `<button class="${n === d.dorsal ? 'sel' : ''}" data-v="${n}">${n}</button>`).join('');
      $('#n-modos').innerHTML = MODOS.map((m) => `<button class="${m.id === d.modo ? 'sel' : ''}" data-v="${m.id}"><b>${m.n}</b><small>${m.d}</small></button>`).join('');
      $('#n-inicio').innerHTML = [[0, 'Desde cero', 'Nunca he escrito con todos los dedos'], [3, 'Conozco la fila central', 'Empiezo en: ' + MODULOS[3].nombre], [7, 'Ya escribo sin mirar', 'Solo mayúsculas, tildes y velocidad']]
        .map(([n, t, s]) => `<button class="${n === d.inicio ? 'sel' : ''}" data-v="${n}"><b>${t}</b><small>${s}</small></button>`).join('');
      [['#n-tema', 'tema', String], ['#n-camisetas', mus ? campoLook : 'camiseta', String], ['#n-dorsales', 'dorsal', Number], ['#n-modos', 'modo', String], ['#n-inicio', 'inicio', Number]].forEach(([sel, campo, tipo]) =>
        $(sel).querySelectorAll('button').forEach((b) => (b.onclick = () => { d[campo] = tipo(b.dataset.v); pintar(); })));
    };
    pintar(); $('#n-nombre').value = ''; setTimeout(() => $('#n-nombre').focus(), 50);
  },
  crear() {
    const nombre = $('#n-nombre').value.trim(); const d = this.borrador;
    if (!nombre) { $('#n-nombre').focus(); $('#n-nombre').classList.add('falta'); return; }
    this.perfil = Datos.nuevo(nombre, d.modo, d.camiseta, d.dorsal, d.inicio);
    Object.assign(this.perfil, { tema: d.tema, look: d.look, micro: 'clasico', escenario: 'sala', chupa: d.chupa, guitarra: 'acustica', sala: 'local' }); this.borrador = null; Datos.guardar();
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
    $('#estilos').innerHTML = `<span>Estilo</span>${Object.values(TEMAS).map((t) => `<button class="${t.id === p.tema ? 'sel' : ''}" data-v="${t.id}" title="${t.d}">${t.ic} ${t.n}</button>`).join('')}<small>Cámbialo cuando quieras: conservas teclas, estrellas, monedas y trofeos</small>`;
    $('#estilos').querySelectorAll('button').forEach((b) => (b.onclick = () => { if (b.dataset.v === p.tema) return; p.tema = b.dataset.v; Datos.guardar(); this.ir('menu'); }));
    if (!p.vistos.includes('postura') && !document.getElementById('apertura')) setTimeout(() => { if (this.pantalla === 'menu' && $('#modal').hidden) this.postura(); }, 500);
    const sig = siguienteMision(p);
    const saludo = p.ultimoDia === hoy() ? Tema.t('saludoHoy', '¡Buen trabajo hoy! ¿Otra misión?') : (p.racha > 1 && p.ultimoDia === ayer() ? Tema.t('saludoRacha', 'Llevas {n} días seguidos. ¡Hoy no se rompe la racha!', { n: p.racha }) : elegir(FRASES_MISTER.hola));
    $('#mister').innerHTML = `<div class="foto-mister"><img src="${Tema.img('img/mister.webp')}" alt="" onerror="this.remove()"></div><div class="bocadillo"><p>${saludo}</p><p class="chiste" id="chiste" title="Toca para otro chiste">😄 <span>${Tema.chiste()}</span> <u>Otro</u></p>
      ${sig ? `<button class="prim grande" data-enter id="continuar">${sig.m.misiones[sig.i].icono} ${sig.m.nombre}: ${sig.m.misiones[sig.i].nombre} ▶</button>` : '<button class="prim grande" data-ir="diploma">📜 Ver mi diploma</button>'}</div>`;
    if (sig) $('#continuar').onclick = () => this.lanzar(sig.m, sig.i);
    $('#chiste').onclick = () => { $('#chiste span').textContent = Tema.chiste(); };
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
        ${j.obj ? `<img class="obj" src="${Tema.iconoJuego(id, j)}" alt="">` : ''}${j.nuevo && !rec && ok ? '<span class="nuevo">NUEVO</span>' : ''}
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
          <i><img src="${ms.img}" alt="" loading="lazy" onerror="this.replaceWith(document.createTextNode('${ms.icono}'))"></i><b>${ms.nombre}</b><span>${'⭐'.repeat(e)}<s>${'⭐'.repeat(3 - e)}</s></span></button>`;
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
    if (ms.t === 'reto') { Arcade.empezar(ms.juego); this.actual = { m, i, ms }; return; }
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
    // Un reto arcade dentro de la temporada es más fácil que la medalla: 1 estrella con el 40 % del bronce, 2 con el bronce y 3 con la plata
    const reto = r.tipo === 'arcade' && a ? Arcade.medallas(r.juego) : null;
    if (reto) e = r.puntos >= reto[1] ? 3 : r.puntos >= reto[0] ? 2 : r.puntos >= reto[0] * 0.4 ? 1 : 0;
    if (r.tipo === 'arcade') { p.arcade = p.arcade || {}; r.recordNuevo = r.puntos > (+p.arcade[r.juego] || 0); if (r.recordNuevo) p.arcade[r.juego] = r.puntos; }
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
    const titulos = r.tipo === 'arcade' && !a
      ? { 0: '¡Buen intento!', 1: '¡Medalla de bronce!', 2: '¡Medalla de plata!', 3: '¡Medalla de oro!' }
      : { 0: r.tipo === 'partido' ? Tema.t('tDerrota', 'Hoy ganó el rival') : 'Casi, casi…', 1: '¡Superada!', 2: Tema.t('tBien', '¡Muy bien jugado!'), 3: Tema.t('tPerfecto', '¡Partidazo!') };
    let cifras = '';
    if (r.tipo === 'arcade') cifras = `<div class="cifra"><b>${r.puntos.toLocaleString('es')}</b><small>${Arcade.JUEGOS[r.juego].unidad || 'puntos'}</small></div><div class="cifra"><b>${(+p.arcade[r.juego]).toLocaleString('es')}</b><small>tu récord</small></div><div class="cifra"><b>${r.aciertos}</b><small>${{ regate: 'regates', escuadras: 'dianas', minuto: 'palabras', contra: 'palabras', var: Tema.musical ? 'ajustes' : 'decisiones', karaoke: 'versos', montaje: 'piezas montadas' }[r.juego]}</small></div><div class="cifra"><b>x${r.mult}</b><small>mejor multiplicador</small></div>`;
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
    const cabeza = r.tipo === 'arcade' && !a
      ? `${r.recordNuevo ? `<div class="sello-record">${r.recordAntes ? '¡NUEVO RÉCORD!' : '¡Primer récord!'}</div>` : ''}<h2>${titulos[e]}</h2>
         <div class="medalla-grande">${e ? Arcade.icMedalla(e) : Tema.t('medallaVacia', '⚽')}</div><p class="ayuda">${e < 3 ? `${['Bronce', 'Plata', 'Oro'][e]} a partir de ${t[e].toLocaleString('es')} ${Arcade.JUEGOS[r.juego].unidad || 'puntos'}` : 'Has llegado al oro. ¿Y si superas tu récord?'}</p>`
      : `<h2>${titulos[e]}</h2>${this.estrellas(e)}${reto && e < 3 ? `<p class="ayuda">${e ? 'Otra estrella' : 'Primera estrella'} a partir de ${Math.ceil([reto[0] * 0.4, reto[0], reto[1]][e]).toLocaleString('es')} ${Arcade.JUEGOS[r.juego].unidad || 'puntos'}</p>` : ''}`;
    $('#resultado').innerHTML = `${cabeza}
      <div class="cifras">${cifras}</div>
      <div class="dice-mister"><div class="foto-mister"><img src="${Tema.img('img/mister.webp')}" alt="" onerror="this.remove()"></div><p>${frase}${e === 0 ? ` <i class="chiste-animo">Y para que se te pase: ${Tema.chiste()}</i>` : ''}${flojas.length ? ` El próximo entreno llevará más <b>${flojas.map(([k]) => esc(k.toUpperCase())).join(', ')}</b>.` : ''}</p></div>
      <div class="premios">${premios.map((x) => `<span class="chip">${x}</span>`).join('')}</div>
      ${this.descanso() ? '<div class="nuevo-trofeo descanso"><i>⏰</i><div><b>¡Hora de un descanso!</b><small>Llevas 20 minutos seguidos. Levántate, sacude las manos, abre y cierra los dedos y mira a lo lejos 20 segundos.</small></div></div>' : `<p class="consejo-postura">${this.consejo()}</p>`}
      ${+p.sobres > 0 ? `<div class="botones centro"><button class="sec" onclick="App.abrirSobre()">🎴 Abrir sobre (${+p.sobres})</button></div>` : ''}
      ${cromo ? `<div class="nuevo-cromo"><small>${Tema.t('nuevoCromo', '¡Cromo nuevo!')}</small>${this.cromo(cromo, true)}</div>` : ''}
      ${nuevos.map((t) => `<div class="nuevo-trofeo con-foto"><img src="${this.imgTrofeo(t)}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('i'),{textContent:'${t.ic}'}))"><div><b>Trofeo: ${t.n}</b><small>${t.d}</small></div></div>`).join('')}
      ${sube ? `<div class="nuevo-trofeo"><i>📣</i><div><b>¡Subes de categoría!</b><small>Ahora eres ${categoria(p).nombre}</small></div></div>` : ''}
      ${modDespues > modAntes ? `<div class="nuevo-trofeo oro"><i>🏆</i><div><b>${Tema.t('has', '¡Has ganado: {m}!', { m: MODULOS[modAntes].nombre })}</b><small>${final ? Tema.t('completada', 'Temporada completada') : 'Se abre: ' + MODULOS[modDespues].nombre}</small></div></div>` : ''}
      <div class="botones centro">
        <button class="sec" id="r-repetir">↻ Repetir</button>
        <button class="sec" data-ir="menu">${Tema.t('vestuario', 'Vestuario')}</button>
        ${final ? `<button class="prim" data-enter id="r-sig">${Tema.t('celebracion', '🎉 Celebración')}</button>` : e > 0 && sig && a ? '<button class="prim" data-enter id="r-sig">Siguiente ▶</button>' : `<button class="prim" data-enter id="r-otra">${a ? 'Revancha ▶' : Tema.t('otraBien', 'Otro entreno ▶')}</button>`}
      </div><p class="atajo">Pulsa Intro para continuar</p>`;
    setTimeout(() => document.querySelectorAll('#resultado .estrellas span.on').forEach((s, i) => { s.style.transitionDelay = i * 0.25 + 's'; s.classList.add('ya'); }), 60);
    if (e > 0) { this.confeti(r.tipo === 'arcade' ? e * 15 : e * 25); if (cromo || nuevos.length) setTimeout(() => Sonido.premio(), 700); }
    const repetir = () => (r.tipo === 'escuela' ? this.leccion(r.indice) : a ? this.empezar(a.m, a.i) : r.tipo === 'arcade' ? Arcade.empezar(r.juego) : this.libre());
    if (r.tipo === 'arcade' && !a) { $('#r-otra').textContent = '¡Otra partida! ▶'; if (r.recordNuevo && r.recordAntes) setTimeout(() => { Sonido.premio(); this.confeti(60); }, 400); }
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
    // Un solo sobre a la vez: el botón que lo abrió se queda con el foco, y un Intro o un espacio lo pulsaría otra vez
    const p = this.perfil; if (!(+p.sobres > 0) || document.getElementById('apertura')) return;
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
    const r = this.retoSobre(); const chars = [...r.texto]; let pos = 0; let fallos = 0; let t0 = 0; let reloj = 0; let tarde = false;
    const ap = document.createElement('div'); ap.className = 'apertura'; ap.id = 'apertura';
    ap.innerHTML = `<div class="rayos"></div><h2>${esc(r.titulo)}</h2><div class="sobre-reto"><img class="sobre" src="${Tema.img('img/iconos/sobre.webp')}" alt=""><i class="rasgo" id="rt-rasgo"></i></div>
      <div class="reto"><div class="reto-texto" id="rt-texto"></div>${r.ms ? '<div class="reto-reloj"><i id="rt-reloj"></i></div>' : ''}
      <p class="nota" id="rt-nota">${esc(r.ayuda)}</p><small class="reto-premio">⭐ ${esc(r.premio)}</small></div>
      <div class="botones centro" style="position:relative"><button class="sec mini" id="ap-luego">Abrir más tarde</button></div>`;
    document.body.appendChild(ap); Sonido.tono(300, 0.3, 'sine', 0.05);
    const q = (sel) => ap.querySelector(sel); const vivo = () => ap.isConnected;
    ap.cerrar = () => { clearInterval(reloj); Entrada.parar(); ap.remove(); };
    const pintar = () => {
      q('#rt-texto').innerHTML = chars.map((c, i) => `<span class="${i < pos ? 'hecho' : i === pos ? 'actual' : ''}">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');
      q('#rt-rasgo').style.width = (pos / chars.length) * 100 + '%';
    };
    pintar();
    q('#ap-luego').onclick = ap.cerrar;
    Entrada.activar((c) => {
      if (!t0) {
        t0 = performance.now();
        if (r.ms) reloj = setInterval(() => {
          const resto = 1 - (performance.now() - t0) / r.ms; const b = q('#rt-reloj'); if (!b || !vivo()) return clearInterval(reloj);
          b.style.width = Math.max(0, resto) * 100 + '%';
          if (resto <= 0 && !tarde) { tarde = true; clearInterval(reloj); q('#rt-nota').textContent = 'Se acabó el tiempo: termina igualmente para abrirlo'; Sonido.fallo(); }
        }, 60);
      }
      const esperado = chars[pos];
      if (!vivo()) return Entrada.parar();
      if (c !== esperado) {
        fallos++; registrar(p, esperado, false, 0); Sonido.error();
        const t = q('#rt-texto'); t.classList.remove('temblor'); void t.offsetWidth; t.classList.add('temblor'); return;
      }
      registrar(p, esperado, true, 0); pos++; Sonido.tecla(pos); pintar();
      const sb = ap.querySelector('.sobre'); sb.classList.remove('tira'); void sb.offsetWidth; sb.classList.add('tira');
      if (pos < chars.length) return;
      clearInterval(reloj); Entrada.parar(); q('.reto').remove(); q('#ap-luego').parentNode.remove();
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
      const s = q('.sobre'); if (!vivo() || !s || s.classList.contains('abre')) return;
      s.classList.add('abre'); Sonido.tono(200, 0.6, 'sawtooth', 0.04); Sonido.tono(400, 0.6, 'sawtooth', 0.03, 0.2);
      setTimeout(() => {
        if (!vivo()) return;
        s.closest('.sobre-reto').remove(); ap.querySelectorAll('.nota').forEach((x, k) => { if (k) x.remove(); }); q('.nota').textContent = '';
        ap.insertAdjacentHTML('beforeend', `<div class="cartas">${cartas.map((c, i) => `<div class="hueco-carta"><div class="giro ${this.rareza(c)}" data-i="${i}">${this.cromo(c, true)}<div class="dorso">${Tema.id === 'musica' ? '♪' : 'TG'}</div></div></div>`).join('')}</div>`);
        // Cada carta se da la vuelta sola; tocarla la adelanta. Los botones salen tras la última, pase lo que pase
        let vueltas = 0; let botones = false;
        const ponerBotones = () => {
          if (botones || !vivo()) return; botones = true;
          ap.insertAdjacentHTML('beforeend', `<div class="botones centro" style="position:relative">${+p.sobres > 0 ? `<button class="prim ap-otro">Abrir otro (${+p.sobres})</button>` : ''}<button class="sec ap-album">Ver el álbum</button><button class="sec ap-cerrar">Seguir</button></div>`);
          const fuera = () => ap.cerrar();
          q('.ap-cerrar').onclick = () => { fuera(); if (this.pantalla === 'menu' || this.pantalla === 'album' || this.pantalla === 'tienda') this.ir(this.pantalla); };
          q('.ap-album').onclick = () => { fuera(); this.ir('album'); };
          if (q('.ap-otro')) q('.ap-otro').onclick = () => { fuera(); this.abrirSobre(); };
        };
        const girar = (i) => {
          const c = cartas[i]; const g = q(`.giro[data-i="${i}"]`); if (!vivo() || !g || g.classList.contains('vista')) return; g.classList.add('vista');
          const rz = this.rareza(c); if (rz === 'leyenda' || rz === 'epica') { Sonido.premio(); this.confeti(rz === 'leyenda' ? 80 : 35); } else Sonido.tono(700 + i * 120, 0.15, 'triangle', 0.07);
          q('.nota').textContent = `${c.nombre}${nuevas[i] ? ' · ¡nuevo!' : ' · repetido, +15 monedas'}`;
          if (++vueltas === cartas.length) setTimeout(ponerBotones, 700);
        };
        ap.querySelectorAll('.giro').forEach((g) => (g.onclick = () => girar(+g.dataset.i)));
        cartas.forEach((c, i) => setTimeout(() => girar(i), 500 + i * 900));
      }, 650);
    };
    setTimeout(abrir, 500);
    };
  },
  ver_trofeos() {
    const p = this.perfil; const musica = Tema.musical; const ganados = Object.keys(p.trofeos).filter((k) => TROFEOS.some((t) => t.id === k)).length;
    $('#tr-cuenta').textContent = `${ganados} de ${TROFEOS.length}`;
    const fecha = (f) => esc(String(f || '').split('-').reverse().join('/'));
    const ultimo = TROFEOS.filter((t) => p.trofeos[t.id]).sort((a, b) => String(p.trofeos[b.id]).localeCompare(String(p.trofeos[a.id])))[0];
    const pieza = (t, grande) => `<img class="vit-img" src="${this.imgTrofeo(t)}" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('i'),{className:'vit-emoji',textContent:'${t.ic}'}))">`;
    const balda = ([titulo, ids]) => {
      const ts = ids.map((id) => TROFEOS.find((t) => t.id === id)).filter(Boolean); const n = ts.filter((t) => p.trofeos[t.id]).length;
      return `<section class="vit-balda"><h3>${titulo}<small>${n} / ${ts.length}</small></h3><div class="vit-fila">${ts.map((t) => {
        const si = !!p.trofeos[t.id];
        return `<button class="vit-trofeo ${VITRINA_NIVEL[t.id] || 'plata'}${si ? '' : ' no'}" data-id="${t.id}"><span class="vit-luz"></span>${pieza(t)}${si ? '' : '<i class="vit-candado">🔒</i>'}<span class="vit-peana"></span>
          <span class="vit-placa"><b>${esc(t.n)}</b><small>${si ? '🏆 ' + fecha(p.trofeos[t.id]) : esc(t.d)}</small></span></button>`;
      }).join('')}</div><div class="vit-cristal"></div></section>`;
    };
    $('#trofeos').innerHTML = `<div class="vit-cab">${ultimo ? `<div class="vit-destacado"><div class="vit-rayos"></div>${pieza(ultimo, true)}<div><small>Último trofeo</small><b>${esc(ultimo.n)}</b><span>${esc(ultimo.d)} · ${fecha(p.trofeos[ultimo.id])}</span></div></div>` : `<div class="vit-destacado vacio"><div><small>Tu vitrina está vacía</small><b>${musica ? 'Supera tu primera misión de la gira' : 'Supera tu primera misión de la temporada'}</b><span>y aquí brillará tu primer trofeo</span></div></div>`}
      <div class="vit-progreso"><b>${ganados}<small> / ${TROFEOS.length}</small></b><div class="barra"><i style="width:${(ganados / TROFEOS.length) * 100}%"></i></div><small>trofeos conseguidos</small></div></div>
      <div class="vit-mueble">${(musica ? VITRINA_BALDAS_MUSICA : VITRINA_BALDAS).map(balda).join('')}</div>`;
    $('#trofeos').querySelectorAll('.vit-trofeo').forEach((b) => (b.onclick = () => {
      const t = TROFEOS.find((x) => x.id === b.dataset.id); const si = p.trofeos[t.id];
      this.modal(`<div class="vit-ficha ${VITRINA_NIVEL[t.id] || 'plata'}${si ? '' : ' no'}"><div class="vit-rayos"></div>${pieza(t, true)}</div><h2>${esc(t.n)}</h2><p>${esc(t.d)}</p>
        <p class="chip">${si ? '🏆 Conseguido el ' + fecha(si) : '🔒 Aún por conseguir'}</p><div class="botones centro"><button class="prim" data-enter onclick="App.cerrarModal()">Cerrar</button></div>`);
      if (si) Sonido.premio();
    }));
  },
  imgTrofeo(t) { return Tema.id === 'rock' ? `img/rock/trofeos/v-${t.id}.webp` : Tema.id === 'musica' ? `img/musica/trofeos/v-${t.id}.webp` : `img/trofeos/v-${t.id}.webp`; },
  ver_tienda() {
    const p = this.perfil; $('#ti-monedas').textContent = `💰 ${p.monedas}`;
    const dibujos = {
      camiseta: (x) => this.camiseta(x.id, p.dorsal), look: (x) => this.look(x.id), chupa: (x) => this.look(x.id, true),
      guitarra: (x) => `<img class="foto" src="img/rock/tienda/guitarra-${x.id}.webp" alt="" loading="lazy">`, sala: (x) => `<span class="estadio-foto" style="--img:url('img/fondos/rock-${x.id}.webp')"></span>`,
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
      `<h3>${Tema.t('sobresTit', 'Sobres de cromos')}</h3><div class="tienda"><button class="articulo${p.monedas < 120 ? ' falta' : ''}" id="ti-sobre"><img class="foto" src="${Tema.img('img/iconos/sobre.webp')}" alt=""><b>${Tema.t('sobreTienda', 'Sobre de 3 cromos')}</b><small>${p.monedas < 120 ? `💰 120 · te faltan ${120 - p.monedas}` : '💰 120'}</small></button></div>` +
      secs.slice(2).map(([t, n]) => `<h3>${n}</h3><div class="tienda">${fila(t)}</div>`).join('');
    $('#ti-sobre').onclick = () => {
      const yo = this.perfil; if (document.getElementById('apertura')) return;
      if (yo.monedas < 120) { this.modal(`<h2>Te faltan ${120 - yo.monedas} monedas</h2><p>Gánalas en las misiones, en el arcade o con el reto del día, y vuelve a por tu sobre.</p><div class="botones centro"><button class="prim" data-enter onclick="App.cerrarModal()">Vale</button></div>`); return; }
      yo.monedas -= 120; yo.sobres = (+yo.sobres || 0) + 1; Datos.guardar(); this.ver_tienda(); this.abrirSobre();
    };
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
    const musica = Tema.musical;
    const f = esc(String(p.diploma.fecha).split('-').reverse().join('/'));
    const ppm = +p.diploma.ppm || 0; const prec = +p.diploma.prec || 0;
    const estrellas = Object.values(p.misiones || {}).reduce((a, n) => a + (+n || 0), 0);
    const cromos = Object.keys(p.cromos || {}).filter((k) => CROMOS.some((c) => c.id === k)).length;
    // Rango según la velocidad del examen final
    const rangos = Tema.id === 'rock' ? ['Músico de garaje', 'Telonero revelación', 'Cabeza de cartel', 'Leyenda del rock'] : musica ? ['Nuevo talento', 'Artista revelación', 'Estrella del escenario', 'Leyenda del pop'] : ['Promesa del teclado', 'Titular indiscutible', 'Crack del teclado', 'Leyenda del teclado'];
    const rango = rangos[ppm >= 160 ? 3 : ppm >= 110 ? 2 : ppm >= 70 ? 1 : 0];
    const num = 'Nº ' + String(p.id || '').replace(/[^a-z0-9]/gi, '').slice(-6).toUpperCase().padStart(6, '0');
    // Sello: medalla dentada de oro dentro de una corona de laurel, con cintas
    const hojas = (lado) => Array.from({ length: 9 }, (_, i) => {
      const g = 105 + i * 17; const a = g * Math.PI / 180; const x = 100 + Math.cos(a) * 72; const y = 100 + Math.sin(a) * 72;
      const xx = lado > 0 ? 200 - x : x; const r = lado > 0 ? -g : g;
      return `<ellipse cx="${xx.toFixed(1)}" cy="${y.toFixed(1)}" rx="7" ry="15" transform="rotate(${r} ${xx.toFixed(1)} ${y.toFixed(1)})"/>`;
    }).join('');
    const dientes = Array.from({ length: 48 }, (_, i) => { const r = i % 2 ? 50 : 56; const a = i * Math.PI / 24; return `${(100 + Math.cos(a) * r).toFixed(1)},${(100 + Math.sin(a) * r).toFixed(1)}`; }).join(' ');
    const sello = `<svg class="dip-sello" viewBox="0 0 200 230" aria-hidden="true">
      <defs><linearGradient id="dip-oro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a6510"/><stop offset=".3" stop-color="#f8e38c"/><stop offset=".55" stop-color="#c99a1e"/><stop offset=".8" stop-color="#fff2b0"/><stop offset="1" stop-color="#94700f"/></linearGradient></defs>
      <path class="cinta" d="M70 140 L48 222 L68 208 L82 226 L96 150Z"/><path class="cinta" d="M130 140 L152 222 L132 208 L118 226 L104 150Z"/>
      <g class="laurel">${hojas(-1)}${hojas(1)}</g>
      <polygon points="${dientes}" fill="url(#dip-oro)" stroke="#7a5a0c" stroke-width="1.5"/>
      <circle cx="100" cy="100" r="42" fill="none" stroke="#7a5a0c" stroke-width="2" stroke-dasharray="2 4"/>
      <circle cx="100" cy="100" r="36" class="centro"/>
      <text x="100" y="114" text-anchor="middle" font-size="38">${Tema.t('sello', '⚽')}</text></svg>`;
    const esquina = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M6 94 V30 Q6 6 30 6 H94" /><path d="M16 94 V36 Q16 16 36 16 H94"/><circle cx="30" cy="30" r="7"/><path d="M30 46 Q46 46 46 30 M38 62 Q62 62 62 38"/></svg>';
    const cifra = (v, suf, txt, ic) => `<div class="dip-cifra"><i>${ic}</i><b data-hasta="${v}" data-suf="${suf}">0${suf}</b><small>${txt}</small></div>`;
    $('#diploma').innerHTML = `<div class="dip-escena"><div class="dip-rayos" aria-hidden="true"></div>
      <article class="dip">
        <div class="dip-fondo" aria-hidden="true"></div>${[0, 1, 2, 3].map((i) => `<span class="dip-esquina e${i}">${esquina}</span>`).join('')}
        <header><small class="dip-curso">${Tema.t('diplomaCurso', 'TECLAGOL · CURSO DE MECANOGRAFÍA')}</small>
          <h1 class="dip-titulo">Diploma</h1>
          <div class="dip-sub">${Tema.t('diplomaSub', 'Temporada completada · escritura al tacto')}</div></header>
        <p class="dip-concede">Se concede a</p>
        <h2 class="dip-nombre">${[...p.nombre].map((c, i) => `<span style="--i:${i}">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('')}</h2>
        <div class="dip-rango"><span>★ ${esc(rango)} ★</span></div>
        <p class="dip-texto">${Tema.t('diplomaTexto', 'por completar la temporada y escribir al tacto, con los diez dedos y sin mirar el teclado.')}</p>
        <div class="dip-cifras">${cifra(ppm, '', 'pulsaciones por minuto', '⚡')}${cifra(prec, '%', 'de acierto', '🎯')}${cifra(estrellas, '', 'estrellas ganadas', '⭐')}${cifra(cromos, '', Tema.id === 'musica' ? 'fotocartas' : 'cromos del álbum', '🎴')}</div>
        <footer class="dip-pie">
          <div class="dip-fecha"><b>${f}</b><small>${num}</small></div>
          ${sello}
          <div class="dip-firma"><img src="${Tema.img('img/mister.webp')}" alt="">
            <svg viewBox="0 0 160 50" aria-hidden="true"><path d="M6 36 C 20 6, 30 6, 30 30 S 44 44, 52 22 S 66 8, 70 30 C 74 44, 86 20, 96 26 S 120 40, 154 14"/></svg>
            <b>${Tema.t('firma', 'Míster Rayo')}</b><small>${Tema.t('firmaCargo', 'Entrenador')}</small></div>
        </footer>
      </article></div>`;
    // Al entrar: el nombre se escribe letra a letra, las cifras suben y el sello cae con fanfarria
    const fuera = () => this.pantalla !== 'diploma';
    this.confeti(50); Sonido.tono(523, 0.2, 'triangle', 0.06); Sonido.tono(659, 0.2, 'triangle', 0.06, 0.15); Sonido.tono(784, 0.35, 'triangle', 0.07, 0.3);
    [...p.nombre].forEach((c, i) => setTimeout(() => { if (!fuera()) Sonido.tecla(i + 1); }, 700 + i * 90));
    const t0 = performance.now() + 1100;
    const subir = (t) => {
      if (fuera()) return; const k = Math.max(0, Math.min(1, (t - t0) / 1400)); const e = 1 - Math.pow(1 - k, 3);
      document.querySelectorAll('.dip-cifra b').forEach((b) => (b.textContent = Math.round(+b.dataset.hasta * e) + b.dataset.suf));
      if (k < 1) requestAnimationFrame(subir);
    };
    requestAnimationFrame(subir);
    setTimeout(() => { if (fuera()) return; Sonido.tono(90, 0.25, 'sine', 0.12); Sonido.premio(); this.confeti(90); }, 2300);
  },

  // ---------- Ajustes ----------
  ver_ajustes() {
    const p = this.perfil; $('#a-nombre').value = p.nombre; $('#a-sonido').checked = p.sonido; $('#a-voz').checked = p.voz; $('#a-musica').checked = p.musica !== false;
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
