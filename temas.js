// Teclagol · temáticas. El curso (teclas, misiones, motor adaptativo, progreso) es el mismo; la temática cambia
// nombres, textos, imágenes, tienda, juegos arcade y vídeos. Para añadir una temática nueva: otra entrada en TEMAS
// con lo que cambie respecto al fútbol (lo que no se diga, se queda como en el fútbol).
'use strict';

const TEMAS = {
  futbol: { id: 'futbol', n: 'Fútbol', marca: 'Teclagol', ic: '⚽', d: 'Una temporada entera: misiones, penaltis, partidos, cromos y la gran final',
    tienda: [['camiseta', 'Camisetas'], ['balon', 'Balones'], ['estadio', 'Estadios']],
    arcade: ['regate', 'escuadras', 'ritmo', 'canticos', 'autografos', 'memoria', 'minuto', 'contra', 'var'] },
  musica: { id: 'musica', n: 'K-pop', marca: 'Teclapop', ic: '🎤', d: 'Academia de ídolos pop: gira mundial, festivales, karaoke y escenarios',
    tienda: [['look', 'Vestuario'], ['micro', 'Micrófonos'], ['escenario', 'Escenarios']],
    arcade: ['karaoke', 'montaje', 'ritmo', 'autografos', 'memoria', 'minuto', 'contra', 'var'] },
  rock: { id: 'rock', n: 'Rock', marca: 'Teclarock', ic: '🎸', d: 'Tu banda de rock en español: del local de ensayo a la gira de estadios',
    tienda: [['chupa', 'Vestuario'], ['guitarra', 'Guitarras'], ['sala', 'Escenarios']],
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

// ---------- Banda de rock en español (todo ficticio: ni grupos, ni músicos, ni marcas reales) ----------
TIENDA.chupa = [
  { id: 'basica', n: 'Camiseta negra y vaqueros', precio: 0 }, { id: 'cuadros', n: 'Camisa de cuadros', precio: 0 },
  { id: 'chaleco', n: 'Chaleco vaquero', precio: 0 }, { id: 'sudadera', n: 'Sudadera del rayo', precio: 0 },
  { id: 'cuero', n: 'Chupa de cuero', precio: 100 }, { id: 'tachuelas', n: 'Chaleco de tachuelas', precio: 100 },
  { id: 'militar', n: 'Chaqueta de banda', precio: 120 }, { id: 'terciopelo', n: 'Americana de terciopelo', precio: 120 },
  { id: 'flecos', n: 'Chaqueta de flecos', precio: 150 }, { id: 'serpiente', n: 'Camisa de serpiente', precio: 150 },
  { id: 'llamas', n: 'Chupa de llamas', precio: 250 }, { id: 'dorado', n: 'Chupa dorada de gala', precio: 400 },
];
TIENDA.guitarra = [
  { id: 'acustica', n: 'Guitarra acústica', precio: 0 }, { id: 'roja', n: 'Eléctrica roja', precio: 60 },
  { id: 'bajo', n: 'Bajo azul', precio: 100 }, { id: 'doble', n: 'Guitarra de dos mástiles', precio: 140 },
  { id: 'llamas', n: 'Guitarra de llamas', precio: 200 }, { id: 'dorada', n: 'Guitarra dorada', precio: 300 },
];
TIENDA.sala = [
  { id: 'local', n: 'Local de ensayo', precio: 0 }, { id: 'garito', n: 'Sala pequeña', precio: 120 },
  { id: 'sala', n: 'Sala de conciertos', precio: 160 }, { id: 'festival', n: 'Festival de rock', precio: 220 },
  { id: 'estadio', n: 'Estadio en llamas', precio: 300 },
];

const ROCK = {
  carpeta: 'rock',
  modulos: [
    { nombre: 'El local de ensayo', icono: '🎸', rival: 'Los Novatos del Garaje',
      charla: '¡Bienvenida, bienvenido a la banda! Soy Toni Trueno y llevo treinta años encima de un escenario. En el rock los dedos mandan: coloca los índices en la F y en la J, que tienen una rayita para encontrarlas sin mirar. Hoy ensayamos F, J, D y K.' },
    { nombre: 'Primer bolo en el barrio', icono: '🔌', rival: 'Cables Cruzados',
      charla: 'Nuestro primer bolo, en la sala del barrio. Entran los anulares y los meñiques: S, L, A y Ñ. Con ellas dominas la fila central, que es tu sitio en el escenario. Después de cada nota, los dedos vuelven a casa.' },
    { nombre: 'Concierto en Madrid', icono: '🏙️', rival: 'La Tormenta',
      charla: 'Empieza la gira por España, y la primera parada es Madrid. Los índices se estiran al centro para la G y la H, y los dedos corazón suben a por la E y la I. Con vocales ya podemos cantar letras de verdad.' },
    { nombre: 'Festival de verano', icono: '☀️', rival: 'Volcán Eléctrico',
      charla: '¡Nuestro primer festival! Hoy subimos de fila: R y T con el índice izquierdo, U con el derecho y O con el anular. No mires el teclado: mira al público, que es la pantalla.' },
    { nombre: 'Gira por España', icono: '🚐', rival: 'Pólvora Azul',
      charla: 'Cargamos la furgoneta: Barcelona, Bilbao, Valencia y Sevilla. Toca bajar a la fila de abajo: N y M con el índice derecho, C con el corazón izquierdo, y arriba la P con el meñique.' },
    { nombre: 'Gira por México', icono: '🌵', rival: 'Cometa Salvaje',
      charla: 'Cruzamos el charco: Ciudad de México, Guadalajara y Monterrey, donde el rock en español se canta a pleno pulmón. Aprendemos Y, Q y W, y dos pausas de la partitura: la coma y el punto.' },
    { nombre: 'Gira por Sudamérica', icono: '🌎', rival: 'Sombra Eléctrica',
      charla: '¡Gira por Sudamérica! Buenos Aires, Santiago y Bogotá. Solo faltan cuatro letras para completar el abecedario: V, B, X y Z. Cuando las domines, no habrá estrofa que se te resista.' },
    { nombre: 'Festival internacional de rock', icono: '🎪', rival: 'Rayo Negro',
      charla: 'El gran festival internacional, con bandas de todo el mundo. Hoy ensayamos las mayúsculas, y el truco es de banda: si la letra es de la mano derecha, el meñique izquierdo pulsa la tecla de mayúsculas, y al revés. Los nombres de las ciudades, siempre con mayúscula.' },
    { nombre: 'Gira de estadios', icono: '🏟️', rival: 'Los Imparables',
      charla: '¡La gira de estadios! En español las tildes son como los acentos de la batería: sin ellas, la canción cojea. Primero pulsas la tecla de la tilde con el meñique derecho y después la vocal. Canción, corazón, guitarra eléctrica.' },
    { nombre: 'El gran concierto final', icono: '🌟', rival: 'Las Leyendas del Rock',
      charla: 'Ha llegado la noche del gran concierto final, frente a Las Leyendas del Rock. Ya conoces todo el teclado: ahora toca tocar con cabeza, ritmo constante y sin mirar. Si lo bordas y superas la prueba final, el diploma es tuyo.' },
  ],
  misiones: {
    nuevas: ['Afinar la guitarra', '🎸', 'Las teclas nuevas, despacio y con buena letra'],
    penaltis: ['Clava el riff', '⚡', 'Teclea antes de que se acabe el compás'],
    palabras: ['Ensayo de canción', '🎶', 'Cada palabra es un acorde de la canción'],
    portero: ['Lluvia de púas', '🎵', 'Atrapa las púas tecleando su letra'],
    adaptado: ['Clase a tu medida', '🎧', 'Toni elige tus teclas más flojas'],
    partido: ['Batalla de bandas', '🔥', 'Termina la estrofa antes que la banda rival'],
    examen: ['Concierto de graduación', '📜', 'Un texto completo, sin prisa y sin fallos'],
  },
  final: { adaptado: 'Prueba de sonido', partido: 'El gran concierto' },
  frases: [
    'La guitarra suena en el local de ensayo.', 'Ensayamos la canción cada tarde.', 'El público canta con la banda.', 'Hoy tenemos prueba de sonido.',
    'La batería marca el ritmo de la canción.', 'Lucía canta y Leo toca el bajo.', 'Las luces se encienden de golpe.', 'Un buen ensayo vale oro.',
    'La banda sale al escenario con ganas.', 'Marta escribe la letra de la canción.', 'El amplificador está al máximo.', 'Mañana viajamos a otra ciudad.',
    'El público levanta las manos.', 'Pablo afina la guitarra antes del concierto.', 'El estribillo se queda en la cabeza.',
    'Ensayar con ganas te hace mejor.', 'Toni enseña un riff nuevo a la banda.', 'Sara canta la nota más alta del concierto.',
    'La furgoneta va llena de guitarras.', 'Todo el estadio canta el estribillo.', '¡Qué concierto tan emocionante!', 'La gira empieza en Madrid.',
    'Después tocamos en México y en Buenos Aires.', 'El público pide otra canción.', 'Con paciencia y práctica, todo llega.', 'Julián está feliz porque toca en el festival.',
    'La última canción fue la más emocionante.', 'La banda que más ensaya es la que mejor suena.', 'Andrés prepara las luces del escenario.',
    'Escribir sin mirar es como tocar sin mirar el mástil: pura confianza.', 'Cada tecla tiene su dedo, igual que cada instrumento tiene su parte.',
    'Valeria baja del escenario con una sonrisa enorme.', 'El disco nuevo se graba en el estudio.', 'La canción nueva sale el viernes.',
  ],
  cromos: {
    a: 'Álex Acorde', b: 'Berta Batería', c: 'Coque Cuerdas', d: 'Dani Distorsión', e: 'Elena Eléctrica', f: 'Fede Fuzz', g: 'Gloria Guitarra', h: 'Hugo Heavy',
    i: 'Irene Indie', j: 'Jorge Jam', k: 'Kike Kaos', l: 'Lucía Leyenda', m: 'Marcos Mástil', n: 'Nora Nervio', ñ: 'Ñaco Ñu-rock', o: 'Olga Overdrive',
    p: 'Paco Púa', q: 'Quique Quinta', r: 'Rocío Riff', s: 'Sergio Solo', t: 'Tere Trémolo', u: 'Úrsula Unplugged', v: 'Vera Voltio', w: 'Wally Wah-wah',
    x: 'Ximena Xaleo', y: 'Yago Yeah', z: 'Zuri Zumbido',
  },
  puestos: ['Voz', 'Guitarra solista', 'Bajo', 'Batería', 'Teclados', 'Guitarra rítmica'],
  categorias: ['Aprendiz', 'Grupo de garaje', 'Telonero', 'Promesa', 'Revelación', 'Cabeza de cartel', 'Estrella del rock', 'Icono mundial', 'Leyenda del rock'],
  trofeos: {
    debut: ['🎸', 'Primer bolo', 'Completa tu primera misión'], m10: ['🎶', 'Fijo en la banda', 'Completa 10 misiones'],
    m30: ['🔊', 'Muro de amplis', 'Completa 30 misiones'], est15: ['💿', 'Disco de plata', 'Consigue 15 estrellas'],
    est60: ['📀', 'Disco de oro', 'Consigue 60 estrellas'], limpio: ['🎯', 'Afinación perfecta', 'Termina un ensayo sin un solo fallo'],
    combo40: ['⚡', 'Riff sin fallos', 'Encadena 40 teclas sin fallar'], combo100: ['🔥', 'Solo legendario', 'Encadena 100 teclas sin fallar'],
    v60: ['🎵', 'Ritmo rápido', 'Llega a 60 pulsaciones por minuto'], v120: ['🚀', 'A todo volumen', 'Llega a 120 pulsaciones por minuto'],
    v200: ['☄️', 'Velocidad de leyenda', 'Llega a 200 pulsaciones por minuto'], pen: ['⚡', 'Todos los riffs', 'Clava todos los riffs de una tanda'],
    paradas: ['👂', 'Oído de oro', 'Atrapa 30 púas en la lluvia de púas'], goleada: ['🎉', 'Ovación total', 'Gana una batalla de bandas 5 a 0'],
    abc: ['🔤', 'Banda completa', 'Desbloquea todas las letras'], album10: ['📒', 'Coleccionista', 'Consigue 10 cromos de la banda'],
    album27: ['📚', 'Colección completa', 'Consigue los 27 cromos'], oro5: ['✨', 'Cromos dorados', 'Convierte 5 cromos en dorados'],
    arcade1: ['🕹️', 'Fan del arcade', 'Gana una medalla en la zona arcade'],
    regate30: ['🎙️', 'Garganta de acero', 'Canta 30 versos en una partida de karaoke', (p, r) => r && r.juego === 'karaoke' && r.aciertos >= 30],
    oros: ['🥇', 'Triple oro', 'Consigue el oro en tres juegos arcade distintos'],
    diploma: ['📜', 'Graduación', 'Supera el concierto de graduación'],
  },
  mister: {
    hola: ['¡Hombre, qué alegría verte! ¿Enchufamos?', '¡Hoy toca ensayo! Los dedos, a su sitio.', 'Un ratito cada día vale más que un ensayo eterno el domingo.'],
    bien: ['¡Eso es rock!', '¡Así se toca!', '¡Qué bien ha sonado!'],
    perfecto: ['¡Concierto perfecto! Ni una nota fuera de sitio.', '¡Eso es de leyenda del rock!'],
    animo: ['Casi. Respira, coloca los dedos y otra vez desde el principio.', 'Los fallos también son ensayo. ¡Otra vez!', 'Más despacio y sin mirar: primero precisión, luego velocidad.'],
    derrota: ['Hoy el público se fue con la otra banda, pero ya les hemos pillado el truco.', 'Se nos escapó por poco. En la revancha sonamos mejor.'],
    racha: ['¡Otro día ensayando! La racha sigue viva.'],
    nuevo: ['¡Cromo nuevo para la colección!'],
  },
  charlas: {
    bienvenida: '¡Hola! Soy Toni Trueno, y desde hoy soy el profe de tu banda de rock. Vamos a hacer una gira con los dedos: cada tecla tiene su dedo, igual que en una banda cada músico tiene su instrumento. Ensaya un ratito cada día y acabarás escribiendo sin mirar. ¿Enchufamos?',
    escuela: 'Antes de salir de gira, pasa por la escuela de teclado. Aquí aprendes las teclas especiales: Intro para confirmar, la barra de espacio, las de borrar y las flechas para moverte. También los números, los signos y los atajos de los profesionales: copiar, pegar y deshacer.',
    campeon: '¡Lo has conseguido! Has terminado la gira de estadios y ya escribes con los diez dedos sin mirar el teclado. Estoy muy orgulloso de ti. El diploma es tuyo: te lo has ganado tecla a tecla.',
  },
  // Iconos propios en img/rock/iconos; los que no estén aquí se toman de la academia de ídolos (img/musica/iconos)
  iconos: { libre: 'libre', album: 'album', vitrina: 'vitrina', tienda: 'tienda', sobre: 'sobre', calentamiento: 'voz', rondo: 'riff',
    adaptado: 'clase', penaltis: 'nota', partido: 'batalla', examen: 'debut', contra: 'carrera', portero: 'lluvia' },
  t: {
    portada: 'Aprende a escribir con los diez dedos: elige una temporada de fútbol, una gira de pop o tu banda de rock.',
    nuevoTitulo: 'Nuevo músico', fichar: '¡A la banda!', libre: 'Ensayo libre', album: 'Cromos', vitrina: 'Premios', temporada: 'La gira',
    tituloPenaltis: '⚡ Clava el riff', tituloPortero: '🎵 Lluvia de púas', paradas: 'púas', albumTitulo: 'Álbum de la banda',
    albumAyuda: 'Ganas cromos al superar misiones y abriendo sobres. La media de cada músico sube cuanto mejor dominas su tecla, y al dominarla del todo su cromo brilla.',
    tiendaTitulo: 'Tienda de la banda', sobresTit: 'Sobres de cromos',
    progresoAyuda: 'Verde: dominada · amarillo: casi · rojo: hay que ensayarla · gris: aún no ha salido. Toni te pone más de las rojas.',
    vozMister: 'Voz del profe', cambiar: 'Cambiar de músico',
    porteria: '🎸', rivalFicha: '🤘', avisoPartido: 'Termina la estrofa antes de que la banda rival se lleve al público',
    gol: '¡OVACIÓN!', golRival: '{r} se lleva al público', jugada: 'Estrofa', golesNombre: 'canciones',
    instrPenaltis: '<b>Teclea el riff que pone en el ampli</b><small>antes de que se acabe el compás</small>', paradon: '¡Desafinado! Se acabó el compás',
    golPenalti: '¡Riff perfecto!', instrPortero: '<b>¡Que no se escape ninguna!</b><small>Teclea la letra de cada púa para atraparla</small>', vida: '🤘',
    vidaPortero: '🤘', rival: 'Banda rival', charlaMister: 'Ver la charla del profe', libreTitulo: '🎧 Ensayo libre · hoy toca',
    tPerfecto: '¡Concierto de leyenda!', tDerrota: 'Hoy ganó la banda rival', tBien: '¡Muy bien tocado!', vestuario: 'Camerino',
    completada: 'Gira de estadios completada', nuevoCromo: '¡Cromo nuevo!',
    sobreDesc: '3 cromos en cada uno. Las teclas difíciles son los cromos más raros.', sobreTienda: 'Sobre de 3 cromos',
    grito: 'El grito del público', gritoAyuda: 'Escribe lo que corea el público para abrir el sobre',
    reloj: 'Contrarreloj del técnico', diplomaCurso: 'TECLAROCK · CURSO DE MECANOGRAFÍA', diplomaSub: 'Gira de estadios completada · escritura al tacto',
    diplomaTexto: 'por completar la gira de estadios y escribir al tacto, con los diez dedos y sin mirar el teclado.',
    firma: 'Toni Trueno', firmaCargo: 'Profe de la banda', sello: '🎸', medallaVacia: '🎸', saludoHoy: '¡Buen ensayo hoy! ¿Otra misión?',
    rojaVar: '¡Acople!', celebracion: '🤘 Fin de gira',
  },
  arcadeTxt: {
    karaoke: { n: 'Karaoke rock', ic: '🎙️', fondo: 'rock-garito',
      d: 'Canta escribiendo con la banda de fondo: termina cada verso antes de que la barra llegue al final.' },
    montaje: { n: 'Monta el escenario', ic: '🏗️', d: 'Un minuto para montar el concierto: escribe la palabra de cada caja y su pieza aparece en el escenario.' },
    minuto: { n: 'Minuto de gloria', ic: '⏱️', fondo: 'rock-sala', obj: 'fama', d: 'Cada palabra suma segundos a tu minuto de gloria. Aguanta todo lo que puedas antes de que se apaguen los focos.' },
    contra: { n: 'Carrera al escenario', ic: '💨', fondo: 'rock-estadio', obj: 'carrera', d: 'Carrera contra tu fantasma, tu mejor marca: escribe la estrofa antes de que él llegue al escenario.' },
    var: { n: 'Mesa de sonido', ic: '🎛️', fondo: 'rock-sala', obj: 'mesa', d: 'Eres técnico de sonido: pulsa la tecla o el atajo que pide la mesa. Intro, flechas, borrar, Ctrl+C… Tres fallos y se acopla el ampli.' },
    ritmo: { n: 'Riff al compás', ic: '🎸', fondo: 'rock-local', obj: 'riff', fin: '¡Qué riff!',
      d: 'Las letras llegan al compás de la canción: pulsa cada una justo cuando pase por el círculo. Cuanto más clavado, más puntos.' },
    autografos: { n: 'Firma de discos', ic: '✍️', fondo: 'backstage-rock', obj: 'album', fin: '¡Firma cerrada!',
      d: 'Tus fans hacen cola con su disco: escribe su nombre, con mayúscula, antes de que se cansen de esperar. Tres fans tristes y se acaba.' },
    memoria: { n: 'Aprende el riff', ic: '🎼', fondo: 'rock-local', obj: 'riff', fin: '¡Fin del ensayo!',
      d: 'Toni toca el riff letra a letra. Cuando se apague, repítelo de memoria. Cada ronda, una nota más.' },
  },
};
const ICONOS_ROCK = new Set(['voz', 'nota', 'riff', 'lluvia', 'clase', 'batalla', 'debut', 'libre', 'album', 'vitrina', 'tienda', 'sobre', 'karaoke', 'fama', 'carrera', 'escenario']);
// Lo que el rock no dice lo toma de la academia de ídolos
ROCK.t = Object.assign({}, MUSICA.t, ROCK.t);

// ---------- Humor: chistes del entrenador, frases con guasa para escribir y comentarios (todo propio) ----------
const CHISTES = {
  futbol: [
    '¿Qué le dice un balón a otro? «Nos vemos en el área, que hoy vengo rodado».',
    '¿Por qué el portero llevó una escalera al partido? Porque le dijeron que el rival jugaba por alto.',
    'Mi teclado y yo somos un equipo: él pone las teclas y yo pongo los fallos.',
    '¿Cuál es el colmo de un delantero? Tener un gato y que no le deje marcar el territorio.',
    '¿Por qué el césped nunca cuenta secretos? Porque siempre lo acaban pisando.',
    'El árbitro me sacó tarjeta por escribir con un solo dedo. Era la amarilla… de la vergüenza.',
    '¿Qué hace un balón en el gimnasio? Abdominales: por eso está tan redondo.',
    '¿Por qué la tecla Ñ nunca juega fuera de casa? Porque en otros teclados no la convocan.',
    'Ayer entrené tanto la barra de espacio que ahora dejo huecos hasta al hablar.',
    '¿Cómo se despide un portero? «Paro aquí, que tengo que irme».',
  ],
  musica: [
    '¿Qué le dice un micrófono a otro? «Contigo siempre hay buen feedback».',
    '¿Por qué la coreografía fue al médico? Porque tenía un paso mal dado.',
    'Mi teclado y yo somos un dúo: él pone las teclas y yo pongo los fallos.',
    '¿Cuál es el colmo de una cantante? Quedarse en blanco… y negra, y corchea.',
    '¿Por qué la nota no entró al concierto? Porque estaba fuera de tono y de la lista.',
    'Ensayé tanto la tecla de mayúsculas que ahora HABLO ASÍ sin querer.',
    '¿Qué hace una fotocarta en el gimnasio? Brillar: lo suyo es el cartón pluma.',
    '¿Por qué la tecla Ñ es la más famosa del grupo? Porque nadie más sabe hacer su papel.',
    'La coach dice que tengo mucho ritmo. Sobre todo para equivocarme a tiempo.',
    '¿Cómo se despide un metrónomo? «Tic, tac, hasta el próximo compás».',
  ],
  rock: [
    '¿Qué le dice una guitarra a otra? «No me toques las cuerdas, que hoy estoy muy tensa».',
    '¿Por qué el batería llegó tarde? Porque perdió el compás… y el autobús.',
    'Mi teclado y yo somos una banda: él pone las teclas y yo pongo el ruido.',
    '¿Cuál es el colmo de un bajista? Que le digan que suba el volumen y se suba a una silla.',
    '¿Por qué el amplificador nunca guarda secretos? Porque todo lo cuenta a gritos.',
    'Ensayé tanto la tecla de borrar que ya no me acuerdo de lo que había escrito.',
    '¿Qué hace una púa en el gimnasio? Nada: ya está en plena forma… de triángulo.',
    '¿Por qué la tecla Ñ es la más roquera? Porque lleva cresta.',
    'Toni dice que toco a la velocidad de la luz. De la luz del local, que tarda en encenderse.',
    '¿Cómo se despide un cable? «Me enrollo y me voy».',
  ],
};
// Frases con humor para los entrenos de frases (se mezclan con las de cada temática)
const FRASES_HUMOR = {
  futbol: ['El portero paró el balón con la cara y sonrió.', 'Mi abuela regatea mejor que el rival.', 'El balón se fue tan lejos que pidió pasaporte.',
    'El césped pidió vacaciones tras el partido.', 'Marqué un gol y lo celebré con el perro.', 'El árbitro pitó tan fuerte que despertó al utillero.',
    'Hoy el míster trajo bocadillos para todos.', 'El delantero corría tanto que adelantó a su sombra.'],
  musica: ['Ensayé tanto que mi sombra se sabe la coreografía.', 'El micrófono se quedó sin voz antes que yo.', 'Mi gato baila mejor que el grupo rival.',
    'El altavoz estornudó y saltó todo el público.', 'Canté en la ducha y me aplaudió el champú.', 'La coach trajo galletas para el ensayo.',
    'El foco me siguió hasta la cocina.', 'Bailé tan rápido que adelanté a la música.'],
  rock: ['Toqué tan fuerte que el gato pidió tapones.', 'Mi abuela hace mejores solos que la banda rival.', 'El amplificador estornudó y tembló el garaje.',
    'La furgoneta pidió vacaciones tras la gira.', 'El batería perdió una baqueta y siguió con una cuchara.', 'Toni trajo bocadillos para toda la banda.',
    'Afiné la guitarra y se desafinó el vecino.', 'Tocamos tan rápido que adelantamos a la canción.'],
};
FRASES.push(...FRASES_HUMOR.futbol); MUSICA.frases.push(...FRASES_HUMOR.musica); ROCK.frases.push(...FRASES_HUMOR.rock);
// Comentarios con guasa del entrenador (sin voz grabada: salen solo escritos)
FRASES_MISTER.animo.push('Tranquilidad: hasta los cracks han mandado un balón al aparcamiento.', 'Ese fallo no cuenta, estaba mirando una mosca. ¡Otra vez!');
FRASES_MISTER.bien.push('¡Golazo! El teclado todavía está temblando.', '¡Así, así! Que el rival ya está pidiendo el cambio.');
FRASES_MISTER.derrota.push('Nos han ganado, pero el bocadillo de después no nos lo quita nadie.');
MUSICA.mister.animo.push('Tranquilidad: hasta las estrellas han cantado alguna vez con el micro apagado.', 'Ese fallo era parte de la coreografía, ¿verdad? ¡Otra vez!');
MUSICA.mister.bien.push('¡Bravo! El teclado te está pidiendo un autógrafo.', '¡Así, así! Que el grupo rival ya está tomando apuntes.');
MUSICA.mister.derrota.push('Hoy han ganado ellas, pero la merienda de después no nos la quita nadie.');
ROCK.mister.animo.push('Tranquilidad: hasta las leyendas han empezado una canción en otra canción.', 'Ese fallo era un solo improvisado, ¿verdad? ¡Otra vez!');
ROCK.mister.bien.push('¡Brutal! El teclado todavía está echando humo.', '¡Así, así! Que la banda rival ya está recogiendo los cables.');
ROCK.mister.derrota.push('Hoy han ganado ellos, pero el bocadillo de después no nos lo quita nadie.');

// ---------- Las pruebas de cada parada ----------
// Cada competición (o parada de la gira) tiene su propia mezcla de pruebas: las clásicas del curso y retos de la zona
// arcade. Siempre empieza por las teclas nuevas y acaba en el partido. Las claves de progreso (módulo-posición) no cambian.
const PLAN = [
  ['nuevas', 'penaltis', 'palabras', 'portero', 'adaptado', 'partido'],
  ['nuevas', 'reto:memoria', 'palabras', 'penaltis', 'reto:ritmo', 'partido'],
  ['nuevas', 'portero', 'reto:A', 'palabras', 'adaptado', 'partido'],
  ['nuevas', 'reto:minuto', 'penaltis', 'palabras', 'reto:B', 'partido'],
  ['nuevas', 'portero', 'reto:contra', 'adaptado', 'reto:memoria', 'partido'],
  ['nuevas', 'reto:ritmo', 'palabras', 'penaltis', 'reto:A', 'partido'],
  ['nuevas', 'reto:B', 'portero', 'reto:minuto', 'adaptado', 'partido'],
  ['nuevas', 'reto:autografos', 'palabras', 'penaltis', 'reto:contra', 'partido'],
  ['nuevas', 'portero', 'reto:autografos', 'adaptado', 'reto:B', 'partido'],
  ['adaptado!', 'portero', 'partido!', 'examen'],
];
// Retos que cambian de juego según la temática: [fútbol, música y rock]
const RETOS = { A: ['regate', 'montaje'], B: ['canticos', 'karaoke'] };
const TIPOS = {
  nuevas: { t: 'entreno', sub: 'nuevas' }, palabras: { t: 'entreno', sub: 'palabras' }, adaptado: { t: 'entreno', sub: 'adaptado' },
  penaltis: { t: 'penaltis' }, portero: { t: 'portero' }, partido: { t: 'partido' }, examen: { t: 'examen' },
};
// Nombres e iconos de cada prueba, que van rotando de una parada a otra: [nombre, emoji, ayuda, imagen]
const VARIANTES = {
  futbol: {
    nuevas: [['Calentamiento', '👟', 'Las teclas nuevas, despacio y con buena letra', 'calentamiento'], ['Toque de balón', '⚽', 'Las teclas nuevas, despacio y con buena letra', 'libre'], ['Control y pase', '👟', 'Las teclas nuevas, despacio y con buena letra', 'contra']],
    penaltis: [['Tanda de penaltis', '🥅', 'Teclea antes de que el portero se lance', 'penaltis'], ['Faltas directas', '🎯', 'Teclea antes de que el portero se lance', 'adaptado'], ['Penaltis decisivos', '🥅', 'Teclea antes de que el portero se lance', 'penaltis']],
    palabras: [['Rondo de pases', '🔁', 'Cada palabra es un pase', 'rondo'], ['Juego en corto', '🔁', 'Cada palabra es un pase', 'libre'], ['Triangulación', '🔺', 'Cada palabra es un pase', 'rondo']],
    portero: [['Hoy eres portero', '🧤', 'Para los balones tecleando su letra', 'portero'], ['Paradas bajo palos', '🧤', 'Para los balones tecleando su letra', 'portero'], ['Muro en la portería', '🧱', 'Para los balones tecleando su letra', 'portero']],
    adaptado: [['Entreno a tu medida', '🎯', 'El míster elige tus teclas más flojas', 'adaptado'], ['Sesión con el míster', '📋', 'El míster elige tus teclas más flojas', 'var'], ['Repaso táctico', '📋', 'El míster elige tus teclas más flojas', 'arcade']],
    partido: [['Partido', '⚽', 'Completa la jugada antes que el rival', 'partido']],
    examen: [['Prueba del diploma', '📜', 'Un texto completo, sin prisa y sin fallos', 'examen']],
    final: { adaptado: 'Último entreno', partido: 'La final' },
  },
  musica: {
    nuevas: [['Calentar la voz', '🎶', 'Las teclas nuevas, despacio y con buena letra', 'voz'], ['Prueba de sonido', '🎚️', 'Las teclas nuevas, despacio y con buena letra', 'pie'], ['Vocalización', '🎤', 'Las teclas nuevas, despacio y con buena letra', 'karaoke']],
    penaltis: [['Clava la nota', '🎤', 'Teclea antes de que el jurado pulse el botón', 'nota'], ['Casting exprés', '⭐', 'Teclea antes de que el jurado pulse el botón', 'jurado'], ['Notas altas', '🎵', 'Teclea antes de que el jurado pulse el botón', 'fama']],
    palabras: [['Ensayo de coreo', '💃', 'Cada palabra es un paso de la coreografía', 'coreo'], ['Pasos nuevos', '🕺', 'Cada palabra es un paso de la coreografía', 'pasarela'], ['Ensayo general', '🪩', 'Cada palabra es un paso de la coreografía', 'espejos']],
    portero: [['Lluvia de notas', '🎵', 'Atrapa las notas tecleando su letra', 'lluvia'], ['Lluvia de confeti', '🎉', 'Atrapa las notas tecleando su letra', 'confeti'], ['Luces láser', '✨', 'Atrapa las notas tecleando su letra', 'laser']],
    adaptado: [['Clase a tu medida', '🎧', 'Estela elige tus teclas más flojas', 'clase'], ['Clase particular', '🎹', 'Estela elige tus teclas más flojas', 'teclado'], ['Repaso con Estela', '🔊', 'Estela elige tus teclas más flojas', 'altavoz']],
    partido: [['Batalla de escenario', '✨', 'Termina el verso antes que el grupo rival', 'batalla'], ['Duelo de grupos', '🔥', 'Termina el verso antes que el grupo rival', 'fuego'], ['Noche de focos', '💡', 'Termina el verso antes que el grupo rival', 'focos']],
    examen: [['Concierto de graduación', '📜', 'Un texto completo, sin prisa y sin fallos', 'debut']],
    final: { adaptado: 'Último ensayo', partido: 'El gran concierto' },
  },
  rock: {
    nuevas: [['Afinar la guitarra', '🎸', 'Las teclas nuevas, despacio y con buena letra', 'voz'], ['Prueba de sonido', '🎚️', 'Las teclas nuevas, despacio y con buena letra', 'pie'], ['Calentar los dedos', '🤘', 'Las teclas nuevas, despacio y con buena letra', 'riff']],
    penaltis: [['Clava el riff', '⚡', 'Teclea antes de que se acabe el compás', 'nota'], ['Solo de guitarra', '🎸', 'Teclea antes de que se acabe el compás', 'fama'], ['Punteo rápido', '⚡', 'Teclea antes de que se acabe el compás', 'carrera']],
    palabras: [['Ensayo de canción', '🎶', 'Cada palabra es un acorde de la canción', 'riff'], ['Acordes nuevos', '🎼', 'Cada palabra es un acorde de la canción', 'teclado'], ['Ensayo general', '🥁', 'Cada palabra es un acorde de la canción', 'bateria']],
    portero: [['Lluvia de púas', '🎵', 'Atrapa las púas tecleando su letra', 'lluvia'], ['Tormenta de púas', '⛈️', 'Atrapa las púas tecleando su letra', 'humo'], ['Fuego en el escenario', '🔥', 'Atrapa las púas tecleando su letra', 'fuego']],
    adaptado: [['Clase a tu medida', '🎧', 'Toni elige tus teclas más flojas', 'clase'], ['Clase con Toni', '🔊', 'Toni elige tus teclas más flojas', 'altavoz'], ['Repaso de escalas', '🎛️', 'Toni elige tus teclas más flojas', 'mesa']],
    partido: [['Batalla de bandas', '🔥', 'Termina la estrofa antes que la banda rival', 'batalla'], ['Duelo de guitarras', '⚡', 'Termina la estrofa antes que la banda rival', 'escenario'], ['Noche de focos', '💡', 'Termina la estrofa antes que la banda rival', 'focos']],
    examen: [['Concierto de graduación', '📜', 'Un texto completo, sin prisa y sin fallos', 'debut']],
    final: { adaptado: 'Prueba de sonido', partido: 'El gran concierto' },
  },
};

// ---------- El motor de temáticas ----------
const Tema = {
  id: 'futbol', orig: null,
  // Datos de la temática actual (null en el fútbol), si es musical y su carpeta de imágenes
  get datos() { return this.id === 'musica' ? MUSICA : this.id === 'rock' ? ROCK : null; },
  get musical() { return this.id !== 'futbol'; },
  get dir() { return 'img/' + (this.id === 'rock' ? 'rock' : 'musica'); },
  // Prenda, objeto y escenario de la tienda según la temática
  get tienda() { return this.id === 'rock' ? { look: 'chupa', obj: 'guitarra', fondo: 'sala' } : this.id === 'musica' ? { look: 'look', obj: 'micro', fondo: 'escenario' } : { look: 'camiseta', obj: 'balon', fondo: 'estadio' }; },
  // Copia de lo del fútbol para poder volver a él al cambiar de jugador
  guardarOriginal() {
    if (this.orig) return;
    this.orig = {
      modulos: MODULOS.map((m) => ({ nombre: m.nombre, icono: m.icono, rival: m.rival, charla: m.charla })),
      frases: FRASES.slice(), cromos: CROMOS.map((c) => ({ nombre: c.nombre, puesto: c.puesto })), categorias: CATEGORIAS.map((c) => c[1]),
      trofeos: TROFEOS.map((t) => ({ ic: t.ic, n: t.n, d: t.d, si: t.si })), mister: JSON.parse(JSON.stringify(FRASES_MISTER)),
      charlas: typeof CHARLAS_EXTRA !== 'undefined' ? { ...CHARLAS_EXTRA } : {},
    };
  },
  def() { return TEMAS[this.id] || TEMAS.futbol; },
  aplicar(id) {
    id = TEMAS[id] ? id : 'futbol'; this.guardarOriginal();
    if (id === this.id && this.hecho) return; this.id = id; this.hecho = true;
    const o = this.orig; const M = this.datos;
    MODULOS.forEach((m, i) => Object.assign(m, M ? M.modulos[i] : o.modulos[i]));
    this.misiones();
    FRASES.splice(0, FRASES.length, ...(M ? M.frases : o.frases));
    CROMOS.forEach((c, i) => { c.nombre = M ? M.cromos[c.id] : o.cromos[i].nombre; c.puesto = M ? M.puestos[i % M.puestos.length] : o.cromos[i].puesto; });
    CATEGORIAS.forEach((c, i) => (c[1] = M ? M.categorias[i] : o.categorias[i]));
    TROFEOS.forEach((t, i) => {
      Object.assign(t, o.trofeos[i]); const v = M && M.trofeos[t.id];
      if (v) { t.ic = v[0]; t.n = v[1]; t.d = v[2]; if (v[3]) t.si = v[3]; }
    });
    Object.keys(FRASES_MISTER).forEach((k) => (FRASES_MISTER[k] = (M ? M.mister : o.mister)[k]));
    if (typeof CHARLAS_EXTRA !== 'undefined') Object.assign(CHARLAS_EXTRA, M ? M.charlas : o.charlas);
    document.body.dataset.tema = id; document.body.toggleAttribute('data-musical', this.musical);
    this.textos();
  },
  // Texto de la interfaz: el de la temática o, si no lo tiene, el del fútbol (que se pasa como valor por defecto)
  t(clave, porDefecto, vars) {
    const M = this.datos; let s = M && M.t[clave] != null ? M.t[clave] : porDefecto;
    if (vars) Object.entries(vars).forEach(([k, v]) => (s = s.split('{' + k + '}').join(v)));
    return s;
  },
  // Ruta de una imagen en la temática actual
  img(ruta) {
    if (!this.musical) return ruta;
    const d = this.dir; const M = this.datos;
    if (ruta === 'img/mister.webp') return d + '/coach.webp';
    let m = ruta.match(/^img\/iconos\/([a-z]+)\.webp$/);
    if (m && M.iconos[m[1]]) return `${d}/iconos/${M.iconos[m[1]]}.webp`;
    if (m && MUSICA.iconos[m[1]]) return `img/musica/iconos/${MUSICA.iconos[m[1]]}.webp`;
    m = ruta.match(/^img\/cromos\/(.+)$/); if (m) return d + '/cromos/' + m[1];
    return ruta;
  },
  // Un chiste de la temática, distinto cada vez
  chiste() { const l = CHISTES[this.id] || CHISTES.futbol; this.nChiste = ((this.nChiste == null ? azar(l.length) : this.nChiste) + 1) % l.length; return l[this.nChiste]; },
  // Las pruebas de cada parada con los nombres e iconos de la temática (ver PLAN)
  misiones() {
    const V = VARIANTES[this.id] || VARIANTES.futbol; const veces = {};
    const foto = (n) => (this.musical ? this.icono(n) : `img/iconos/${n}.webp`);
    MODULOS.forEach((m, n) => {
      m.misiones = PLAN[n].map((clave) => {
        if (clave.startsWith('reto:')) {
          let id = clave.slice(5); if (RETOS[id]) id = RETOS[id][this.musical ? 1 : 0];
          const hay = typeof Arcade !== 'undefined'; const j = hay ? Arcade.juego(id) : { n: 'Reto arcade', ic: '🕹️' };
          return { t: 'reto', juego: id, nombre: j.n, icono: j.ic, ayuda: 'Reto arcade: cuantos más puntos, más estrellas', img: hay ? this.iconoJuego(id, j) : '' };
        }
        const fin = clave.endsWith('!'); const k = fin ? clave.slice(0, -1) : clave; const lista = V[k];
        const v = lista[(veces[k] || 0) % lista.length]; veces[k] = (veces[k] || 0) + 1;
        return { ...TIPOS[k], nombre: (fin && V.final[k]) || v[0], icono: v[1], ayuda: v[2], img: foto(v[3]) };
      });
    });
  },
  // Imagen de un juego arcade en la temática actual
  iconoJuego(id, j) {
    if (!j.obj) return '';
    const propio = this.musical && ((this.datos.arcadeTxt[id] && this.datos.arcadeTxt[id].obj) || (MUSICA.arcadeTxt[id] && MUSICA.arcadeTxt[id].obj) || ['karaoke', 'montaje'].includes(id));
    return propio ? this.icono(j.obj) : `img/iconos/${j.obj}.webp`;
  },
  // Icono de un objeto de la temática musical (img/rock/iconos si el rock lo tiene, si no img/musica/iconos)
  icono(nombre) { return this.id === 'rock' && ICONOS_ROCK.has(nombre) ? `img/rock/iconos/${nombre}.webp` : `img/musica/iconos/${nombre}.webp`; },
  video(id) { return this.id === 'futbol' ? `video/${id}.mp4?v=2` : `video/${this.id}/${id}.mp4?v=1`; },
  // Carpeta de las frases con voz del entrenador (voz/, voz/musica/, voz/rock/)
  get voz() { return this.id === 'futbol' ? '' : this.id + '/'; },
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
