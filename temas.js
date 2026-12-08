// Teclagol · temáticas. El curso (teclas, misiones, motor adaptativo, progreso) es el mismo; la temática cambia
// nombres, textos, imágenes, tienda, juegos arcade y vídeos. Para añadir una temática nueva: otra entrada en TEMAS
// con lo que cambie respecto al fútbol (lo que no se diga, se queda como en el fútbol).
'use strict';

const TEMAS = {
  futbol: { id: 'futbol', n: 'Fútbol', marca: 'Teclagol', ic: '⚽', d: 'Una temporada entera: misiones, penaltis, partidos, cromos y la gran final',
    tienda: [['camiseta', 'Camisetas'], ['balon', 'Balones'], ['estadio', 'Estadios']],
    arcade: ['regate', 'escuadras', 'ritmo', 'canticos', 'autografos', 'memoria', 'minuto', 'contra', 'var'] },
  musica: { id: 'musica', n: 'Música', marca: 'Teclapop', ic: '🎤', d: 'Academia de ídolos pop: gira mundial, festivales, karaoke y escenarios',
    tienda: [['look', 'Vestuario'], ['micro', 'Micrófonos'], ['escenario', 'Escenarios']],
    arcade: ['karaoke', 'montaje', 'ritmo', 'autografos', 'memoria', 'minuto', 'contra', 'var'] },
};

// Tienda de la academia de ídolos (fotos en img/musica/tienda y img/fondos/escenario-*.webp)
TIENDA.look = [
  { id: 'chandal', n: 'Ropa de ensayo', precio: 0 }, { id: 'sudadera', n: 'Sudadera de la academia', precio: 0 },
  { id: 'oversize', n: 'Estilo urbano', precio: 0 }, { id: 'vaquera', n: 'Vaquera', precio: 0 },
  { id: 'pastel', n: 'Look pastel', precio: 100 }, { id: 'colegial', n: 'Uniforme pop', precio: 100 },
  { id: 'lentejuelas', n: 'Chaqueta de lentejuelas', precio: 120 }, { id: 'blanco', n: 'Traje blanco de escenario', precio: 120 },
  { id: 'neon', n: 'Look neón', precio: 150 }, { id: 'cuero', n: 'Cuero y tachuelas', precio: 150 },
  { id: 'estrella', n: 'Capa de estrellas', precio: 250 }, { id: 'dorado', n: 'Traje dorado de gala', precio: 400 },
];
TIENDA.micro = [
  { id: 'clasico', n: 'Micro clásico', precio: 0 }, { id: 'diadema', n: 'Micro de diadema', precio: 60 },
  { id: 'dorado', n: 'Micro dorado', precio: 100 }, { id: 'brillantes', n: 'Micro de brillantes', precio: 140 },
  { id: 'vintage', n: 'Micro de estudio', precio: 200 }, { id: 'neon', n: 'Micro de neón', precio: 300 },
];
TIENDA.escenario = [
  { id: 'sala', n: 'Sala de ensayo', precio: 0 }, { id: 'club', n: 'Club', precio: 120 },
  { id: 'festival', n: 'Festival al aire libre', precio: 160 }, { id: 'estadio', n: 'Estadio de noche', precio: 220 },
  { id: 'arena', n: 'Arena futurista', precio: 300 },
];

// ---------- Academia de ídolos ----------
const MUSICA = {
  modulos: [
    { nombre: 'Audición', icono: '🎤', rival: 'Las Novatas',
      charla: '¡Te damos la bienvenida a la academia! Soy Estela, tu coach. Aquí no se canta solo con la voz: se canta con los dedos. Coloca los índices en la F y en la J, que tienen una rayita para encontrarlas sin mirar. Hoy ensayamos F, J, D y K.' },
    { nombre: 'Primer showcase', icono: '🎶', rival: 'Neón Kids',
      charla: 'Tu primer showcase, en la sala del barrio. Entran en escena los anulares y los meñiques: S, L, A y Ñ. Con ellas dominas toda la fila central, que es tu marca en el escenario. Después de cada paso, los dedos vuelven a su marca.' },
    { nombre: 'Concierto en Madrid', icono: '🏙️', rival: 'Las Cometas',
      charla: 'Empieza la gira por España, y la primera parada es Madrid. Los índices se estiran al centro para la G y la H, y los dedos corazón suben a por la E y la I. Con vocales ya podemos cantar palabras de verdad.' },
    { nombre: 'Festival de verano', icono: '☀️', rival: 'Grupo Eclipse',
      charla: '¡Nuestro primer festival! Hoy subimos de fila: R y T con el índice izquierdo, U con el derecho y O con el anular. No mires al teclado: mira al público, que es la pantalla.' },
    { nombre: 'Gira europea', icono: '🚌', rival: 'Banda Aurora',
      charla: 'Nos vamos de gira por Europa: París, Berlín y Roma. Toca bajar a la fila de abajo: N y M con el índice derecho, C con el corazón izquierdo, y arriba la P con el meñique.' },
    { nombre: 'Gira por Asia', icono: '✈️', rival: 'Prisma',
      charla: 'Gira por Asia: Seúl y Tokio, la cuna de los grandes grupos de ídolos. Aprendemos Y, Q y W, y dos pausas de la partitura: la coma y el punto. Aquí el público se sabe cada coreografía, así que la precisión es tu mejor arma.' },
    { nombre: 'Gira por América', icono: '🌎', rival: 'Vértigo',
      charla: '¡Gira por América! Ciudad de México, Buenos Aires y Nueva York. Solo faltan cuatro letras para completar el abecedario: V, B, X y Z. Cuando las domines, no habrá letra de canción que se te resista.' },
    { nombre: 'Festival internacional', icono: '🎪', rival: 'Supernova',
      charla: 'El festival internacional, con grupos de todo el mundo. Hoy ensayamos las mayúsculas, y el truco es de equipo: si la letra es de la mano derecha, el meñique izquierdo pulsa la tecla de mayúsculas, y al revés. Los nombres de las ciudades, siempre con mayúscula.' },
    { nombre: 'Gira mundial de estadios', icono: '🌍', rival: 'Polaris',
      charla: '¡La gira mundial de estadios! En español las tildes son como las notas altas: sin ellas, la canción no suena bien. Primero pulsas la tecla de la tilde con el meñique derecho y después la vocal. Canción, corazón, emoción.' },
    { nombre: 'El gran concierto final', icono: '🌟', rival: 'Las Leyendas del Pop',
      charla: 'Ha llegado la noche del gran concierto final, frente a Las Leyendas del Pop. Ya conoces todo el teclado: ahora toca actuar con cabeza, ritmo constante y sin mirar. Si brillas y superas la prueba final, el diploma es tuyo.' },
  ],
  // Por tipo de misión (t o sub): nombre, icono y ayuda
  misiones: {
    nuevas: ['Calentar la voz', '🎶', 'Las teclas nuevas, despacio y con buena letra'],
    penaltis: ['Clava la nota', '🎤', 'Teclea antes de que el jurado pulse el botón'],
    palabras: ['Ensayo de coreo', '💃', 'Cada palabra es un paso de la coreografía'],
    portero: ['Lluvia de notas', '🎵', 'Atrapa las notas tecleando su letra'],
    adaptado: ['Clase a tu medida', '🎧', 'Estela elige tus teclas más flojas'],
    partido: ['Batalla de escenario', '✨', 'Termina el verso antes que el grupo rival'],
    examen: ['Concierto de graduación', '📜', 'Un texto completo, sin prisa y sin fallos'],
  },
  final: { adaptado: 'Último ensayo', partido: 'El gran concierto' },
  icono: { nuevas: 'voz', palabras: 'coreo', adaptado: 'clase', penaltis: 'nota', portero: 'lluvia', partido: 'batalla', examen: 'debut' },
  frases: [
    'La música suena en la academia.', 'Ensayamos la coreografía cada tarde.', 'El público canta con nosotros.', 'Hoy tenemos ensayo general.',
    'Cada paso cuenta en el escenario.', 'Lucía canta y Leo baila.', 'Las luces se encienden de golpe.', 'Un buen ensayo vale oro.',
    'El grupo sale al escenario con ganas.', 'Marta escribe la letra de la canción.', 'La batería marca el ritmo.', 'Mañana viajamos a otra ciudad.',
    'Los fans levantan sus luces de colores.', 'Pablo afina la guitarra antes del show.', 'El estribillo se queda en la cabeza.',
    'Ensayar con ganas te hace mejor.', 'La coach prepara la coreografía nueva.', 'Sara canta la nota más alta del concierto.',
    'El escenario brilla con mil luces.', 'Todo el estadio canta el estribillo.', '¡Qué concierto tan emocionante!', 'La gira empieza en Madrid.',
    'Después tocamos en Tokio y en Seúl.', 'El público pide otra canción.', 'Con paciencia y práctica, todo llega.', 'Julián está feliz porque canta en el festival.',
    'La última canción fue la más emocionante.', 'El grupo que más ensaya es el que mejor suena.', 'Andrés prepara las luces del escenario.',
    'Escribir sin mirar es como bailar sin mirar los pies: pura confianza.', 'Cada tecla tiene su dedo, igual que cada voz tiene su parte.',
    'Valeria baja del escenario con una sonrisa enorme.', 'El videoclip se graba en una azotea.', 'La canción nueva sale el viernes.',
  ],
  cromos: {
    a: 'Ari Armonía', b: 'Bruno Beat', c: 'Cora Coreo', d: 'Dani Dúo', e: 'Ema Eco', f: 'Fran Falsete', g: 'Gia Glitter', h: 'Hiro Hit',
    i: 'Isa Idol', j: 'Jun Jazz', k: 'Kai Karaoke', l: 'Luna Lírica', m: 'Mika Micro', n: 'Nami Neón', ñ: 'Ñara Ñu-pop', o: 'Oli Ópera',
    p: 'Pau Pop', q: 'Quim Quinteto', r: 'Rina Ritmo', s: 'Sora Swing', t: 'Teo Tempo', u: 'Uma Ukelele', v: 'Vic Vocal', w: 'Wen Wow',
    x: 'Xia Xilófono', y: 'Yuna Yeah', z: 'Zoe Zapateado',
  },
  puestos: ['Voz principal', 'Rap', 'Baile principal', 'Visual', 'Líder', 'La más joven'],
  categorias: ['Aprendiz', 'Trainee', 'Novato', 'Promesa', 'Revelación', 'Estrella', 'Superestrella', 'Icono mundial', 'Leyenda del pop'],
  trofeos: {
    debut: ['🎤', 'Primer escenario', 'Completa tu primera misión'], m10: ['🎶', 'Fija en el grupo', 'Completa 10 misiones'],
    m30: ['🏛️', 'Pilar del grupo', 'Completa 30 misiones'], est15: ['💿', 'Disco de plata', 'Consigue 15 estrellas'],
    est60: ['📀', 'Disco de oro', 'Consigue 60 estrellas'], limpio: ['🎯', 'Afinación perfecta', 'Termina un ensayo sin un solo fallo'],
    combo40: ['⚡', 'Coreo sincronizada', 'Encadena 40 teclas sin fallar'], combo100: ['🌪️', 'Actuación maestra', 'Encadena 100 teclas sin fallar'],
    v60: ['🎵', 'Ritmo rápido', 'Llega a 60 pulsaciones por minuto'], v120: ['🚀', 'Tempo allegro', 'Llega a 120 pulsaciones por minuto'],
    v200: ['☄️', 'Velocidad de superestrella', 'Llega a 200 pulsaciones por minuto'], pen: ['🎤', 'Todas las notas', 'Clava todas las notas de una tanda'],
    paradas: ['👂', 'Oído absoluto', 'Atrapa 30 notas en la lluvia de notas'], goleada: ['🎉', 'Ovación total', 'Gana una batalla de escenario 5 a 0'],
    abc: ['🔤', 'Grupo completo', 'Desbloquea todas las letras'], album10: ['📒', 'Coleccionista', 'Consigue 10 fotocartas'],
    album27: ['📚', 'Colección completa', 'Consigue las 27 fotocartas'], oro5: ['✨', 'Fotocartas doradas', 'Convierte 5 fotocartas en doradas'],
    arcade1: ['🕹️', 'Fan del arcade', 'Gana una medalla en la zona arcade'],
    regate30: ['🎙️', 'Voz incansable', 'Canta 30 versos en una partida de karaoke', (p, r) => r && r.juego === 'karaoke' && r.aciertos >= 30],
    oros: ['🥇', 'Triple oro', 'Consigue el oro en tres juegos arcade distintos'],
    diploma: ['📜', 'Graduación', 'Supera el concierto de graduación'],
  },
  mister: {
    hola: ['¡Qué alegría verte! ¿Calentamos la voz?', '¡Hoy toca ensayar! Los dedos, a su marca.', 'Un ratito cada día vale más que un ensayo eterno el domingo.'],
    bien: ['¡Ovación!', '¡Así se actúa!', '¡Qué actuación tan buena!'],
    perfecto: ['¡Actuación perfecta! Ni un solo fallo.', '¡Eso es de estrella mundial!'],
    animo: ['Casi. Respira, coloca los dedos y repetimos.', 'Los fallos también son ensayo. ¡Otra vez!', 'Más despacio y sin mirar: primero precisión, luego velocidad.'],
    derrota: ['Hoy el público eligió al grupo rival, pero ya le hemos visto el truco.', 'Se nos escapó por poco. En la revancha vamos más seguros.'],
    racha: ['¡Otro día ensayando! La racha sigue viva.'],
    nuevo: ['¡Fotocarta nueva en el álbum!'],
  },
  charlas: {
    bienvenida: '¡Hola! Soy Estela, la coach de la academia de ídolos. Aquí preparamos una gira mundial con los dedos: cada tecla tiene su dedo, igual que en un grupo cada miembro tiene su papel. Ensaya un ratito cada día y acabarás escribiendo sin mirar. ¿Empezamos?',
    escuela: 'Antes de la gira, pasa por la escuela de teclado. Aquí aprendes las teclas especiales: Intro para confirmar, la barra de espacio, las de borrar y las flechas para moverte. También los números, los signos y los atajos de los profesionales: copiar, pegar y deshacer.',
    campeon: '¡Lo has conseguido! Has completado la gira mundial y ya escribes con los diez dedos sin mirar el teclado. Estoy muy orgullosa de ti. El diploma es tuyo: te lo has ganado tecla a tecla.',
  },
  // Iconos de img/iconos que tienen su versión en img/musica/iconos
  iconos: { libre: 'libre', album: 'album', vitrina: 'vitrina', tienda: 'tienda', sobre: 'sobre', portero: 'jurado',
    calentamiento: 'voz', rondo: 'coreo', adaptado: 'clase', penaltis: 'nota', partido: 'batalla', examen: 'debut',
    var: 'mesa', contra: 'carrera' },
  // Textos de la interfaz (index.html, con data-t) y de los juegos (Tema.t)
  t: {
    portada: 'Aprende a escribir con los diez dedos: elige una temporada de fútbol o una gira mundial de música.',
    nuevoTitulo: 'Nuevo talento', tuCamiseta: 'Tu vestuario', fichar: '¡A la academia!', libre: 'Ensayo libre', album: 'Fotocartas',
    vitrina: 'Premios', arcadeSub: 'récords, medallas y combos', temporada: 'La gira mundial', alCampo: '¡Al escenario! ▶',
    tituloPenaltis: '🎤 Clava la nota', tituloPortero: '🎵 Lluvia de notas', paradas: 'notas', albumTitulo: 'Álbum de fotocartas',
    albumAyuda: 'Ganas fotocartas al superar misiones y abriendo sobres. La media de cada ídolo sube cuanto mejor dominas su tecla, y al dominarla del todo su carta brilla.',
    vitrinaTitulo: 'Vitrina de premios', tiendaTitulo: 'Tienda de la academia', sobresTit: 'Sobres de fotocartas',
    progresoAyuda: 'Verde: dominada · amarillo: casi · rojo: hay que ensayarla · gris: aún no ha salido. Estela te pone más de las rojas.',
    vozMister: 'Voz de la coach', cambiar: 'Cambiar de artista', ultimos: 'Últimos ensayos',
    // juegos
    porteria: '🎤', rivalFicha: '💃', avisoPartido: 'Termina el verso antes de que el grupo rival se lleve al público',
    gol: '¡OVACIÓN!', golRival: '{r} se lleva al público', jugada: 'Verso', golesNombre: 'notas', resultado: 'público',
    instrPenaltis: '<b>Teclea lo que pone en el micro</b><small>antes de que el jurado pulse el botón</small>', paradon: '¡Desafinado! El jurado pulsa el botón',
    golPenalti: '¡Nota perfecta!', instrPortero: '<b>¡Que no se escape ninguna!</b><small>Teclea la letra de cada nota para atraparla</small>', vida: '💜',
    vidaPortero: '💜', ganada: '🏆 Completada', rival: 'Rival', charlaMister: 'Ver la charla de la coach', libreTitulo: '🎧 Ensayo libre · hoy toca',
    tPerfecto: '¡Actuación de estrella!', tDerrota: 'Hoy ganó el grupo rival', tBien: '¡Muy bien actuado!', vestuario: 'Camerino',
    has: '¡Has superado: {m}!', completada: 'Gira mundial completada', nuevoCromo: '¡Fotocarta nueva!', sinConseguir: 'Sin conseguir',
    unSobre: 'Tienes un sobre', variosSobres: 'Tienes {n} sobres', sobreDesc: '3 fotocartas en cada uno. Las teclas difíciles son las cartas más raras.',
    sobreTienda: 'Sobre de 3 fotocartas', grito: 'El coro del público', gritoAyuda: 'Escribe lo que canta el público para abrir el sobre',
    reloj: 'Contrarreloj de la estilista', diplomaCurso: 'TECLAPOP · CURSO DE MECANOGRAFÍA', diplomaSub: 'Gira mundial completada · escritura al tacto', diplomaTexto: 'por completar la gira mundial y escribir al tacto, con los diez dedos y sin mirar el teclado.',
    firma: 'Estela', firmaCargo: 'Coach de la academia', sello: '🎤', medallaVacia: '🎤', saludoHoy: '¡Buen ensayo hoy! ¿Otra misión?',
    saludoRacha: 'Llevas {n} días seguidos. ¡Hoy no se rompe la racha!', inicio3: 'Empiezo en el Festival de verano', escuelaSub: 'Para quien empieza con el ordenador: Intro, borrar, flechas, números, signos y atajos',
    rojaVar: '¡Micro acoplado!', rev: '● MESA DE SONIDO', nuevaVar: 'Nuevo ajuste: ',
    otraBien: 'Otro ensayo ▶', celebracion: '🎉 Fin de gira', dorsal: '', sobre: '🎴 Abrir sobre',
  },
  // Lo que cambia en los juegos arcade compartidos con el fútbol
  arcadeTxt: {
    minuto: { n: 'Minuto de fama', ic: '⏱️', fondo: 'escenario-club', obj: 'fama', d: 'Cada palabra suma segundos a tu minuto de fama. Aguanta todo lo que puedas antes de que se apaguen los focos.' },
    contra: { n: 'Carrera al escenario', ic: '💨', fondo: 'escenario-estadio', obj: 'carrera', d: 'Carrera contra tu fantasma, tu mejor marca: escribe el verso antes de que él llegue al escenario.' },
    var: { n: 'Mesa de sonido', ic: '🎛️', fondo: 'escenario-club', obj: 'mesa', d: 'Eres técnico de sonido: pulsa la tecla o el atajo que pide la mesa. Intro, flechas, borrar, Ctrl+C… Tres fallos y se acopla el micro.' },
  },
};

// ---------- El motor de temáticas ----------
const Tema = {
  id: 'futbol', orig: null,
  // Copia de lo del fútbol para poder volver a él al cambiar de jugador
  guardarOriginal() {
    if (this.orig) return;
    this.orig = {
      modulos: MODULOS.map((m) => ({ nombre: m.nombre, icono: m.icono, rival: m.rival, charla: m.charla })),
      misiones: [...MISIONES_BASE, ...MISIONES_FINAL].map((x) => ({ x, nombre: x.nombre, icono: x.icono, ayuda: x.ayuda })),
      frases: FRASES.slice(), cromos: CROMOS.map((c) => ({ nombre: c.nombre, puesto: c.puesto })), categorias: CATEGORIAS.map((c) => c[1]),
      trofeos: TROFEOS.map((t) => ({ ic: t.ic, n: t.n, d: t.d, si: t.si })), mister: JSON.parse(JSON.stringify(FRASES_MISTER)),
      charlas: typeof CHARLAS_EXTRA !== 'undefined' ? { ...CHARLAS_EXTRA } : {},
    };
  },
  def() { return TEMAS[this.id] || TEMAS.futbol; },
  aplicar(id) {
    id = TEMAS[id] ? id : 'futbol'; this.guardarOriginal();
    if (id === this.id && this.hecho) return; this.id = id; this.hecho = true;
    const o = this.orig; const M = id === 'musica' ? MUSICA : null;
    MODULOS.forEach((m, i) => Object.assign(m, M ? M.modulos[i] : o.modulos[i]));
    o.misiones.forEach((g) => {
      Object.assign(g.x, { nombre: g.nombre, icono: g.icono, ayuda: g.ayuda });
      if (!M) return; const k = g.x.sub || g.x.t; const v = M.misiones[k]; if (!v) return;
      const enFinal = MISIONES_FINAL.includes(g.x);
      g.x.nombre = (enFinal && M.final[k]) || v[0]; g.x.icono = v[1]; g.x.ayuda = v[2];
    });
    FRASES.splice(0, FRASES.length, ...(M ? M.frases : o.frases));
    CROMOS.forEach((c, i) => { c.nombre = M ? M.cromos[c.id] : o.cromos[i].nombre; c.puesto = M ? M.puestos[i % M.puestos.length] : o.cromos[i].puesto; });
    CATEGORIAS.forEach((c, i) => (c[1] = M ? M.categorias[i] : o.categorias[i]));
    TROFEOS.forEach((t, i) => {
      Object.assign(t, o.trofeos[i]); const v = M && M.trofeos[t.id];
      if (v) { t.ic = v[0]; t.n = v[1]; t.d = v[2]; if (v[3]) t.si = v[3]; }
    });
    Object.keys(FRASES_MISTER).forEach((k) => (FRASES_MISTER[k] = (M ? M.mister : o.mister)[k]));
    if (typeof CHARLAS_EXTRA !== 'undefined') Object.assign(CHARLAS_EXTRA, M ? M.charlas : o.charlas);
    document.body.dataset.tema = id;
    this.textos();
  },
  // Texto de la interfaz: el de la temática o, si no lo tiene, el del fútbol (que se pasa como valor por defecto)
  t(clave, porDefecto, vars) {
    let s = this.id === 'musica' && MUSICA.t[clave] != null ? MUSICA.t[clave] : porDefecto;
    if (vars) Object.entries(vars).forEach(([k, v]) => (s = s.split('{' + k + '}').join(v)));
    return s;
  },
  // Ruta de una imagen en la temática actual
  img(ruta) {
    if (this.id !== 'musica') return ruta;
    if (ruta === 'img/mister.webp') return 'img/musica/coach.webp';
    let m = ruta.match(/^img\/iconos\/([a-z]+)\.webp$/);
    if (m && MUSICA.iconos[m[1]]) return `img/musica/iconos/${MUSICA.iconos[m[1]]}.webp`;
    m = ruta.match(/^img\/cromos\/(.+)$/); if (m) return 'img/musica/cromos/' + m[1];
    return ruta;
  },
  video(id) { return this.id === 'musica' ? `video/musica/${id}.mp4?v=1` : `video/${id}.mp4?v=2`; },
  // index.html: los elementos con data-t cambian de texto y las imágenes de ruta
  textos() {
    document.querySelectorAll('[data-t]').forEach((e) => {
      if (e.dataset.t0 == null) e.dataset.t0 = e.innerHTML;
      e.innerHTML = this.t(e.dataset.t, e.dataset.t0);
    });
    document.querySelectorAll('img[src^="img/"]').forEach((e) => {
      if (!e.dataset.src0) e.dataset.src0 = e.getAttribute('src');
      const n = this.img(e.dataset.src0); if (e.getAttribute('src') !== n) e.setAttribute('src', n);
    });
  },
};
