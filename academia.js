// Teclagol · Escuela de teclado: las teclas que no son letras, para quien empieza a usar un ordenador.
// Cada lección es una lista de pasos. Tipos de paso:
//   tecla    pulsar una tecla o un atajo N veces            {tecla:{code|letra, ctrl}, veces, nombre}
//   escribir teclear un texto corto (números, signos...)    {texto}
//   editar   dejar un texto como el objetivo, con cursor    {inicial, cursor, objetivo | meta(s)}
//   flechas  llevar al jugador hasta el balón               {balones}
//   campos   rellenar una ficha saltando con Tab            {campos:[[etiqueta, valor]]}
'use strict';

const LECCIONES = [
  { id: 'espacio', nombre: 'Espacio e Intro', icono: '🚀', pasos: [
    { tipo: 'tecla', tecla: { code: 'Space' }, nombre: 'Espacio', veces: 5, dice: 'La tecla más grande es la <b>barra de espacio</b>. Separa las palabras. Púlsala con el pulgar para dar toques al balón.' },
    { tipo: 'tecla', tecla: { code: 'Enter' }, nombre: 'Intro', veces: 3, dice: 'La tecla <b>Intro</b> sirve para decir «¡hecho!»: confirma, envía y baja de línea. Púlsala para sacar de centro.' },
    { tipo: 'escribir', texto: 'a la de tres', dice: 'Ahora las dos juntas con letras. Escribe esto, con sus espacios.' },
    { tipo: 'tecla', tecla: { code: 'Enter' }, nombre: 'Intro', veces: 1, dice: '¡Y para terminar, <b>Intro</b>!' },
  ] },
  { id: 'flechas', nombre: 'Las flechas', icono: '🧭', pasos: [
    { tipo: 'flechas', balones: 6, dice: 'Las cuatro <b>flechas</b> mueven las cosas por la pantalla. Lleva al jugador hasta el balón.' },
  ] },
  { id: 'borrar', nombre: 'Borrar: Retroceso y Supr', icono: '🧽', pasos: [
    { tipo: 'editar', inicial: 'golx', cursor: 4, luces: ['Backspace'], objetivo: 'gol', dice: 'La raya que parpadea es el <b>cursor</b>. <b>Retroceso</b> (la flecha larga de arriba a la derecha) borra lo que hay <b>a su izquierda</b>. Quita la x.' },
    { tipo: 'editar', inicial: 'xgol', cursor: 0, luces: ['Delete'], objetivo: 'gol', dice: '<b>Supr</b> borra lo que hay <b>a la derecha</b> del cursor. Quita la x.' },
    { tipo: 'editar', inicial: 'balxón', cursor: 6, luces: ['ArrowLeft', 'Backspace'], objetivo: 'balón', dice: 'Ahora la x está en medio. Acércate con la flecha <b>←</b> y bórrala.' },
    { tipo: 'editar', inicial: 'porteo', cursor: 6, luces: ['ArrowLeft', 'KeyR'], objetivo: 'portero', dice: 'Falta una letra. Coloca el cursor con las flechas y escribe la <b>r</b> que falta.' },
  ] },
  { id: 'mayus', nombre: 'Mayúsculas y Bloq Mayús', icono: '🔠', pasos: [
    { tipo: 'escribir', texto: 'Ana', dice: 'Para una sola mayúscula, mantén pulsada <b>⇧ Mayús</b> mientras pulsas la letra.' },
    { tipo: 'escribir', texto: 'Leo y Sara', dice: 'Los nombres empiezan con mayúscula.' },
    { tipo: 'tecla', tecla: { code: 'CapsLock' }, nombre: 'Bloq Mayús', veces: 1, dice: '<b>Bloq Mayús</b> deja las mayúsculas encendidas (se enciende una lucecita). Púlsala una vez.' },
    { tipo: 'escribir', texto: 'GOOOL', sinMayus: true, dice: 'Con Bloq Mayús encendido, todo sale en mayúsculas sin mantener nada.', aviso: '¿Está encendida la luz de Bloq Mayús?' },
    { tipo: 'tecla', tecla: { code: 'CapsLock' }, nombre: 'Bloq Mayús', veces: 1, dice: 'Apágalo pulsando <b>Bloq Mayús</b> otra vez. ¡Que no se quede encendido!' },
    { tipo: 'escribir', texto: 'gol', dice: 'Comprueba que ya escribe en minúsculas.', aviso: 'Parece que Bloq Mayús sigue encendido: púlsalo otra vez.' },
  ] },
  { id: 'numeros', nombre: 'Los números', icono: '🔢', pasos: [
    { tipo: 'escribir', texto: '10', dice: 'Los números están en la fila de arriba. Escribe el dorsal del capitán.' },
    { tipo: 'escribir', texto: '7 9 11', dice: 'Tres dorsales más, separados con espacio.' },
    { tipo: 'escribir', texto: '4-3-3', dice: 'La táctica del equipo. El guion está abajo a la derecha, junto a Mayús.' },
    { tipo: 'escribir', texto: '2 a 1', dice: 'El resultado del partido.' },
    { tipo: 'escribir', texto: '2026', dice: 'Y el año de la temporada.' },
  ] },
  { id: 'signos', nombre: 'Signos: ¿? ¡! @', icono: '❓', pasos: [
    { tipo: 'escribir', texto: '¡Gol!', dice: 'Muchas teclas tienen <b>dos signos</b>. El de arriba sale manteniendo <b>⇧ Mayús</b>. Fíjate en las teclas iluminadas.' },
    { tipo: 'escribir', texto: '¿Listo?', dice: 'En español las preguntas llevan dos signos: uno al abrir y otro al cerrar.' },
    { tipo: 'escribir', texto: 'Rayo: 2', dice: 'Los dos puntos salen con Mayús y la tecla del punto.' },
    { tipo: 'escribir', texto: '(penalti)', dice: 'Los paréntesis están en el 8 y el 9.' },
    { tipo: 'escribir', texto: '@', dice: 'Algunas teclas tienen un <b>tercer signo</b>. Sale manteniendo <b>Alt Gr</b>, a la derecha del espacio. La arroba está en el 2.' },
    { tipo: 'escribir', texto: 'leo@rayo.es', dice: 'La arroba se usa en las direcciones de correo.' },
    { tipo: 'escribir', texto: '5 €', dice: 'El euro: <b>Alt Gr</b> y la letra E.' },
  ] },
  { id: 'tab', nombre: 'Tab y Esc', icono: '📋', pasos: [
    { tipo: 'campos', campos: [['Nombre', 'Leo'], ['Dorsal', '10'], ['Equipo', 'Rayo']], dice: 'En un formulario, <b>Tab</b> salta a la casilla siguiente sin usar el ratón. Rellena la ficha y, al final, <b>Intro</b> para enviarla.' },
    { tipo: 'tecla', tecla: { code: 'Escape' }, nombre: 'Esc', veces: 1, aviso: 'Ficha enviada. ¡Bienvenido al equipo!', dice: '<b>Esc</b>, arriba a la izquierda, sirve para cerrar o cancelar. Cierra este aviso.' },
  ] },
  { id: 'inicio', nombre: 'Inicio y Fin', icono: '↔️', pasos: [
    { tipo: 'editar', inicial: 'omos campeone', cursor: 6, luces: ['Home', 'End'], objetivo: 'Somos campeones', dice: '<b>Inicio</b> lleva el cursor al principio de la línea y <b>Fin</b> al final, de un salto. Añade la S que falta delante y la s de detrás.' },
    { tipo: 'editar', inicial: 'ola, equipo', cursor: 11, luces: ['Home', 'End'], objetivo: 'Hola, equipo.', dice: 'Otra vez: una H al principio y un punto al final.' },
  ] },
  { id: 'copiar', nombre: 'Copiar y pegar', icono: '📎', pasos: [
    { tipo: 'tecla', tecla: { letra: 'a', ctrl: true }, nombre: 'Ctrl + A', veces: 1, dice: 'Los <b>atajos</b> son dos teclas a la vez: mantén <b>Ctrl</b> y pulsa la letra. <b>Ctrl + A</b> selecciona todo.' },
    { tipo: 'tecla', tecla: { letra: 'c', ctrl: true }, nombre: 'Ctrl + C', veces: 1, dice: '<b>Ctrl + C</b> copia lo seleccionado. No se ve nada, pero queda guardado.' },
    { tipo: 'tecla', tecla: { letra: 'v', ctrl: true }, nombre: 'Ctrl + V', veces: 1, dice: '<b>Ctrl + V</b> pega lo copiado.' },
    { tipo: 'editar', inicial: 'gol ', cursor: 4, luces: ['ControlLeft', 'KeyA', 'KeyC', 'KeyV', 'End'], objetivo: 'gol gol gol ', dice: 'Ahora de verdad. 1) <b>Ctrl + A</b> selecciona todo. 2) <b>Ctrl + C</b> lo copia. 3) <b>Fin</b> quita la selección. 4) <b>Ctrl + V</b> dos veces.' },
  ] },
  { id: 'deshacer', nombre: 'Cortar, deshacer y guardar', icono: '↩️', pasos: [
    { tipo: 'editar', inicial: 'equipo', cursor: 6, luces: ['ControlLeft', 'KeyA', 'Delete', 'KeyZ'], meta: (s) => s.deshizo && s.t.join('') === 'equipo', verObjetivo: 'equipo', dice: 'Bórralo todo (<b>Ctrl + A</b> y <b>Supr</b>)… ¡ups! Tranquilo: <b>Ctrl + Z</b> deshace lo último que hiciste.' },
    { tipo: 'editar', inicial: 'pase ', cursor: 5, luces: ['ControlLeft', 'KeyA', 'KeyX', 'KeyV'], objetivo: 'pase pase ', dice: '<b>Ctrl + X</b> corta: lo quita de aquí y se lo lleva. Selecciona todo, córtalo y pégalo dos veces con <b>Ctrl + V</b>.' },
    { tipo: 'tecla', tecla: { letra: 's', ctrl: true }, nombre: 'Ctrl + S', veces: 1, dice: 'Y el más importante: <b>Ctrl + S</b> guarda el trabajo. Úsalo a menudo.' },
  ] },
];

// Teclado completo (distribución española). [código, texto, signo con Mayús, signo con Alt Gr, anchura]
const TECLADO_COMPLETO = [
  [['Escape', 'Esc', '', '', 1.3], ['', '', '', '', 9.6], ['Delete', 'Supr', '', '', 1.3], ['Home', 'Inicio', '', '', 1.3], ['End', 'Fin', '', '', 1.3]],
  [['Backquote', 'º'], ['Digit1', '1', '!'], ['Digit2', '2', '"', '@'], ['Digit3', '3', '·', '#'], ['Digit4', '4', '$'], ['Digit5', '5', '%'], ['Digit6', '6', '&'], ['Digit7', '7', '/'], ['Digit8', '8', '('], ['Digit9', '9', ')'], ['Digit0', '0', '='], ['Minus', "'", '?'], ['Equal', '¡', '¿'], ['Backspace', '⟵ Retroceso', '', '', 2.2]],
  [['Tab', 'Tab ⇥', '', '', 1.6], ['KeyQ', 'q'], ['KeyW', 'w'], ['KeyE', 'e', '', '€'], ['KeyR', 'r'], ['KeyT', 't'], ['KeyY', 'y'], ['KeyU', 'u'], ['KeyI', 'i'], ['KeyO', 'o'], ['KeyP', 'p'], ['BracketLeft', '`'], ['BracketRight', '+'], ['Enter', 'Intro ↵', '', '', 1.6]],
  [['CapsLock', 'Bloq Mayús', '', '', 1.9], ['KeyA', 'a'], ['KeyS', 's'], ['KeyD', 'd'], ['KeyF', 'f'], ['KeyG', 'g'], ['KeyH', 'h'], ['KeyJ', 'j'], ['KeyK', 'k'], ['KeyL', 'l'], ['Semicolon', 'ñ'], ['Quote', '´'], ['Backslash', 'ç'], ['Enter2', '', '', '', 1.3]],
  [['ShiftLeft', '⇧ Mayús', '', '', 1.5], ['IntlBackslash', '<'], ['KeyZ', 'z'], ['KeyX', 'x'], ['KeyC', 'c'], ['KeyV', 'v'], ['KeyB', 'b'], ['KeyN', 'n'], ['KeyM', 'm'], ['Comma', ',', ';'], ['Period', '.', ':'], ['Slash', '-', '_'], ['ShiftRight', '⇧ Mayús', '', '', 1.7], ['ArrowUp', '↑']],
  [['ControlLeft', 'Ctrl', '', '', 1.5], ['', '', '', '', 1], ['AltLeft', 'Alt', '', '', 1.3], ['Space', '', '', '', 6.2], ['AltRight', 'Alt Gr', '', '', 1.3], ['ControlRight', 'Ctrl', '', '', 1.3], ['ArrowLeft', '←'], ['ArrowDown', '↓'], ['ArrowRight', '→']],
];
// Qué teclas hacen falta para cada carácter que no es una letra suelta
const COMO = {};
TECLADO_COMPLETO.flat().forEach(([code, base, mayus, altgr]) => {
  if (!code || base.length !== 1) return;
  COMO[base] = [code]; if (/[a-zñç]/.test(base)) COMO[base.toUpperCase()] = ['ShiftLeft', code];
  if (mayus) COMO[mayus] = ['ShiftLeft', code]; if (altgr) COMO[altgr] = ['AltRight', code];
});
COMO[' '] = ['Space'];
Object.entries({ á: 'KeyA', é: 'KeyE', í: 'KeyI', ó: 'KeyO', ú: 'KeyU' }).forEach(([c, k]) => (COMO[c] = ['Quote', k]));

const Academia = {
  s: null,
  hechas(p) { return Object.keys(p.academia || {}).filter((k) => LECCIONES.some((l) => l.id === k)).length; },
  abierta(p, i) { return i === 0 || (p.academia || {})[LECCIONES[i - 1].id] > 0; },
  siguiente(p) { return LECCIONES.find((l) => !((p.academia || {})[l.id] > 0)) || null; },

  tecladoHtml() {
    return TECLADO_COMPLETO.map((fila) => '<div class="fila">' + fila.map(([code, base, mayus, altgr, w]) => {
      if (!code) return `<div class="hueco" style="flex:${w || 1}"></div>`;
      const letra = base.length === 1 && /[a-zñç]/.test(base);
      return `<div class="tk${base.length > 1 ? ' larga' : ''}${code === 'Enter2' ? ' intro2' : ''}" data-c="${code === 'Enter2' ? 'Enter' : code}" style="flex:${w || 1}">` +
        (mayus ? `<sup>${esc(mayus)}</sup>` : '') + `<span>${esc(letra ? base.toUpperCase() : base)}</span>` + (altgr ? `<sub>${esc(altgr)}</sub>` : '') + '</div>';
    }).join('') + '</div>').join('');
  },
  iluminar(codes) {
    document.querySelectorAll('#ac-teclado .tk.ilumina').forEach((e) => e.classList.remove('ilumina'));
    (codes || []).forEach((c) => document.querySelectorAll(`#ac-teclado [data-c="${c}"]`).forEach((e) => e.classList.add('ilumina')));
  },

  empezar(i) {
    const l = LECCIONES[i];
    this.s = { l, i, n: 0, fallos: 0, teclas: 0, ini: Date.now() };
    $('#ac-titulo').textContent = `${l.icono} ${l.nombre}`;
    $('#ac-teclado').innerHTML = this.tecladoHtml();
    this.paso();
  },
  parar() { this.s = null; },
  paso() {
    const s = this.s; const p = s.l.pasos[s.n]; s.p = p; s.e = null; s.muerta = false;
    $('#ac-progreso').innerHTML = s.l.pasos.map((_, k) => `<i class="${k < s.n ? 'si' : k === s.n ? 'ahora' : ''}"></i>`).join('');
    $('#ac-dice').innerHTML = p.dice;
    const z = $('#ac-zona'); z.className = 'ac-zona ' + p.tipo;
    if (p.tipo === 'tecla') {
      s.e = { hechas: 0 };
      z.innerHTML = (p.aviso ? `<div class="ac-aviso"><b>Aviso</b><p>${esc(p.aviso)}</p><small>Pulsa Esc para cerrar</small></div>` : '') +
        `<div class="ac-tecla">${p.nombre.split(' + ').map((t) => `<kbd>${esc(t)}</kbd>`).join('<span>+</span>')}</div><div id="ac-cuenta" class="ac-cuenta"></div>`;
      this.iluminar(p.tecla.ctrl ? ['ControlLeft', 'Key' + p.tecla.letra.toUpperCase()] : [p.tecla.code]);
      this.cuenta();
    } else if (p.tipo === 'escribir') {
      s.e = { pos: 0, chars: [...p.texto] }; z.innerHTML = '<div id="ac-texto" class="ac-texto"></div><p id="ac-pista" class="ac-pista"></p>'; this.pintarEscribir();
    } else if (p.tipo === 'editar') {
      s.e = { t: [...p.inicial], c: p.cursor, sel: false, clip: '', hist: [], deshizo: false };
      z.innerHTML = `<div class="ac-objetivo">Tiene que quedar: <b>${esc(p.objetivo || p.verObjetivo).replace(/ /g, '␣')}</b></div><div id="ac-editor" class="ac-editor"></div><div id="ac-clip" class="ac-clip"></div>`;
      this.iluminar(p.luces || []); this.pintarEditor();
    } else if (p.tipo === 'flechas') {
      s.e = { x: 4, y: 2, bx: 7, by: 0, cogidos: 0 };
      z.innerHTML = '<div id="ac-rejilla" class="ac-rejilla"></div><div id="ac-cuenta" class="ac-cuenta"></div>';
      this.iluminar(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']); this.pintarRejilla();
    } else if (p.tipo === 'campos') {
      s.e = { foco: 0, v: p.campos.map(() => '') };
      z.innerHTML = '<div id="ac-ficha" class="ac-ficha"></div>'; this.pintarCampos();
    }
  },
  cuenta() {
    const s = this.s; const p = s.p; const e = s.e;
    const hechas = p.tipo === 'flechas' ? e.cogidos : e.hechas; const total = p.tipo === 'flechas' ? p.balones : p.veces;
    const b = (TIENDA.balon.find((x) => x.id === App.perfil.balon) || TIENDA.balon[0]).ic;
    $('#ac-cuenta').innerHTML = total > 1 ? Array.from({ length: total }, (_, k) => `<i class="${k < hechas ? 'si' : ''}">${b}</i>`).join('') : '';
  },
  bien() { Sonido.tecla(this.s.teclas++ % 20); },
  mal() {
    this.s.fallos++; Sonido.error(); const z = $('#ac-zona'); z.classList.remove('temblor'); void z.offsetWidth; z.classList.add('temblor');
  },
  avanzar() {
    const s = this.s; Sonido.premio(); s.n++;
    if (s.n < s.l.pasos.length) { s.espera = true; setTimeout(() => { if (this.s === s) { s.espera = false; this.paso(); } }, 650); return; }
    this.s = null;
    App.fin({ tipo: 'escuela', id: s.l.id, indice: s.i, fallos: s.fallos, pasos: s.l.pasos.length, chars: Math.min(s.teclas, 200), errores: s.fallos,
      estrellas: s.fallos <= 2 ? 3 : s.fallos <= 7 ? 2 : 1 });
  },

  // ---------- Entrada ----------
  tecla(ev) {
    const s = this.s; if (!s) return;
    if (/^F\d+$/.test(ev.key)) return;                       // F5, F11, F12: del navegador
    ev.preventDefault(); ev.stopPropagation();
    if (s.espera || ev.repeat && s.p.tipo === 'tecla') return;
    const k = ev.key; const ctrl = ev.ctrlKey && !ev.altKey;
    document.querySelectorAll(`#ac-teclado [data-c="${ev.code === 'NumpadEnter' ? 'Enter' : ev.code}"]`).forEach((t) => { t.classList.add('pulsada'); setTimeout(() => t.classList.remove('pulsada'), 150); });
    if (['Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'OS', 'ContextMenu', 'NumLock', 'ScrollLock'].includes(k)) return;
    this['en_' + s.p.tipo](ev, k, ctrl);
  },
  letra(ev, k) {
    // Devuelve el carácter tecleado, juntando la tilde con su vocal; null si no es un carácter
    const s = this.s;
    if (k === 'Dead') { s.muerta = true; return null; }
    if (k.length !== 1) return null;
    if (s.muerta) { s.muerta = false; return { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ú' }[k] || k; }
    return k;
  },
  en_tecla(ev, k, ctrl) {
    const s = this.s; const t = s.p.tecla;
    const ok = t.ctrl ? ctrl && k.toLowerCase() === t.letra : !ctrl && (ev.code === t.code || (t.code === 'Enter' && ev.code === 'NumpadEnter'));
    if (!ok) return this.mal();
    s.e.hechas++; this.bien(); this.cuenta();
    const c = document.querySelector('.ac-tecla'); if (c) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
    if (s.e.hechas >= s.p.veces) this.avanzar();
  },
  pintarEscribir() {
    const s = this.s; const e = s.e;
    $('#ac-texto').innerHTML = e.chars.map((c, i) => `<span class="${i < e.pos ? 'hecho' : i === e.pos ? 'actual' : ''}">${c === ' ' ? '␣' : esc(c)}</span>`).join('');
    const c = e.chars[e.pos]; const como = (COMO[c] || []).filter((x) => !(s.p.sinMayus && x === 'ShiftLeft'));
    this.iluminar(como);
    const nombres = { ShiftLeft: '⇧ Mayús', AltRight: 'Alt Gr', Quote: 'la tilde ´', Space: 'la barra de espacio' };
    $('#ac-pista').innerHTML = como.length > 1 ? `Mantén <b>${nombres[como[0]] || como[0]}</b> y pulsa la tecla iluminada` : '';
    if (como[0] === 'Quote') $('#ac-pista').innerHTML = 'Primero la tilde <b>´</b> y después la vocal';
  },
  en_escribir(ev, k) {
    const s = this.s; const e = s.e; const c = this.letra(ev, k);
    if (c === null) { if (k !== 'Dead' && k !== 'CapsLock') this.mal(); return; }
    if (c === e.chars[e.pos]) { e.pos++; this.bien(); if (e.pos >= e.chars.length) return this.avanzar(); this.pintarEscribir(); return; }
    this.mal();
    if (s.p.aviso && c.toLowerCase() === e.chars[e.pos].toLowerCase()) $('#ac-pista').innerHTML = `<b>${esc(s.p.aviso)}</b>`;
  },
  pintarEditor() {
    const e = this.s.e; const car = (c) => (c === ' ' ? '&nbsp;' : esc(c));
    const todo = e.t.map(car).join('');
    $('#ac-editor').innerHTML = e.sel ? `<span class="sel">${todo}</span><i class="cursor"></i>`
      : `<span>${e.t.slice(0, e.c).map(car).join('')}</span><i class="cursor"></i><span>${e.t.slice(e.c).map(car).join('')}</span>`;
    $('#ac-clip').innerHTML = e.clip ? `📋 Copiado: <b>${esc(e.clip).replace(/ /g, '␣')}</b>` : '';
  },
  en_editar(ev, k, ctrl) {
    const s = this.s; const e = s.e; const guardar = () => { e.hist.push({ t: [...e.t], c: e.c }); if (e.hist.length > 50) e.hist.shift(); };
    const quitarSel = () => { if (e.sel) { e.t = []; e.c = 0; e.sel = false; return true; } return false; };
    if (ctrl) {
      const l = k.toLowerCase();
      if (l === 'a') e.sel = e.t.length > 0;
      else if (l === 'c') { if (e.sel) e.clip = e.t.join(''); }
      else if (l === 'x') { if (e.sel) { guardar(); e.clip = e.t.join(''); quitarSel(); } }
      else if (l === 'v') { if (e.clip) { guardar(); quitarSel(); e.t.splice(e.c, 0, ...e.clip); e.c += [...e.clip].length; } }
      else if (l === 'z') { const h = e.hist.pop(); if (h) { if (!e.t.length) e.deshizo = true; e.t = h.t; e.c = h.c; e.sel = false; } }
      else return this.mal();
    } else if (k === 'ArrowLeft') { e.c = e.sel ? 0 : Math.max(0, e.c - 1); e.sel = false; }
    else if (k === 'ArrowRight') { e.c = e.sel ? e.t.length : Math.min(e.t.length, e.c + 1); e.sel = false; }
    else if (k === 'Home' || k === 'ArrowUp') { e.c = 0; e.sel = false; }
    else if (k === 'End' || k === 'ArrowDown') { e.c = e.t.length; e.sel = false; }
    else if (k === 'Backspace') { guardar(); if (!quitarSel() && e.c > 0) { e.t.splice(e.c - 1, 1); e.c--; } }
    else if (k === 'Delete') { guardar(); if (!quitarSel() && e.c < e.t.length) e.t.splice(e.c, 1); }
    else {
      const c = this.letra(ev, k); if (c === null) return;
      if (e.t.length >= 40 && !e.sel) return this.mal();
      guardar(); quitarSel(); e.t.splice(e.c, 0, c); e.c++;
    }
    this.bien(); this.pintarEditor();
    if (s.p.meta ? s.p.meta(e) : e.t.join('') === s.p.objetivo) this.avanzar();
  },
  pintarRejilla() {
    const e = this.s.e; const b = (TIENDA.balon.find((x) => x.id === App.perfil.balon) || TIENDA.balon[0]).ic; let h = '';
    for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) h += `<div class="${(x + y) % 2 ? 'par' : ''}">${x === e.x && y === e.y ? '🏃' : x === e.bx && y === e.by ? b : ''}</div>`;
    $('#ac-rejilla').innerHTML = h; this.cuenta();
  },
  en_flechas(ev, k) {
    const s = this.s; const e = s.e; const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k];
    if (!d) return this.mal();
    e.x = limitar(e.x + d[0], 0, 8); e.y = limitar(e.y + d[1], 0, 4); this.bien();
    if (e.x === e.bx && e.y === e.by) {
      e.cogidos++; Sonido.premio();
      if (e.cogidos >= s.p.balones) { this.pintarRejilla(); return this.avanzar(); }
      do { e.bx = azar(9); e.by = azar(5); } while (Math.abs(e.bx - e.x) + Math.abs(e.by - e.y) < 3);
    }
    this.pintarRejilla();
  },
  pintarCampos() {
    const s = this.s; const e = s.e; const cs = s.p.campos;
    $('#ac-ficha').innerHTML = '<h3>Ficha del jugador</h3>' + cs.map(([et, valor], i) => `<label class="${i === e.foco ? 'foco' : ''}${e.v[i] === valor ? ' ok' : ''}"><span>${esc(et)}</span>
      <div class="casilla">${esc(e.v[i])}${i === e.foco ? '<i class="cursor"></i>' : ''}</div><small>Escribe: <b>${esc(valor)}</b></small></label>`).join('') +
      `<div class="enviar${e.foco === cs.length ? ' foco' : ''}">Enviar ↵</div>`;
    const listo = e.foco < cs.length && e.v[e.foco] === cs[e.foco][1];
    if (e.foco === cs.length) this.iluminar(['Enter']);
    else if (listo) this.iluminar(['Tab']);
    else this.iluminar(COMO[[...cs[e.foco][1]][[...e.v[e.foco]].length]] || []);
  },
  en_campos(ev, k) {
    const s = this.s; const e = s.e; const cs = s.p.campos;
    if (k === 'Tab') { e.foco = ev.shiftKey ? Math.max(0, e.foco - 1) : Math.min(cs.length, e.foco + 1); this.bien(); }
    else if (k === 'Enter') {
      if (e.foco === cs.length && e.v.every((v, i) => v === cs[i][1])) return this.avanzar();
      return this.mal();
    } else if (e.foco < cs.length) {
      if (k === 'Backspace') e.v[e.foco] = [...e.v[e.foco]].slice(0, -1).join('');
      else { const c = this.letra(ev, k); if (c === null) return; if ([...e.v[e.foco]].length >= 12) return this.mal(); e.v[e.foco] += c; }
      this.bien();
    } else return this.mal();
    this.pintarCampos();
  },
};
document.addEventListener('keydown', (ev) => Academia.tecla(ev), true);
