// Teclagol · datos del curso: teclado, temporada, cromos, trofeos y tienda.
'use strict';

// Dedo de cada tecla (teclado español). mi = meñique izquierdo ... md = meñique derecho, pu = pulgar
const DEDO = {};
Object.entries({
  mi: 'qaz', ai: 'wsx', ci: 'edc', ii: 'rfvtgb',
  id: 'yhnujm', cd: 'ik,', ad: 'ol.', md: 'pñ-´', pu: ' ',
}).forEach(([d, ks]) => [...ks].forEach((k) => (DEDO[k] = d)));

const NOMBRE_DEDO = {
  mi: 'meñique izquierdo', ai: 'anular izquierdo', ci: 'corazón izquierdo', ii: 'índice izquierdo',
  id: 'índice derecho', cd: 'corazón derecho', ad: 'anular derecho', md: 'meñique derecho', pu: 'pulgar',
};
const FILAS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ñ', '´'],
  ['⇧i', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '-', '⇧d'],
];
const SIN_TILDE = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' };
const MANO_IZQ = new Set(['mi', 'ai', 'ci', 'ii']);

// La temporada: cada módulo es una competición que añade teclas.
const MODULOS = [
  { id: 'm1', nombre: 'Pretemporada', icono: '👟', teclas: 'fjdk', rival: 'Tortugas FC',
    charla: '¡Bienvenido al equipo! Soy el míster Rayo. Aquí no se chuta con los pies: se chuta con los dedos. Coloca los índices en la F y en la J, que tienen una rayita para encontrarlas sin mirar. Hoy entrenamos F, J, D y K.' },
  { id: 'm2', nombre: 'Torneo del barrio', icono: '🏘️', teclas: 'slañ', rival: 'Atlético Caracol',
    charla: 'Primer torneo. Entran al campo los anulares y los meñiques: S, L, A y Ñ. Con ellas ya dominas toda la fila central, que es tu campo base. Después de cada pase, los dedos vuelven a casa.' },
  { id: 'm3', nombre: 'Liga local', icono: '🏟️', teclas: 'ghei', rival: 'Real Perezoso',
    charla: 'Empieza la liga. Los índices se estiran al centro para la G y la H, y los dedos corazón suben a por la E y la I. Con vocales ya podemos jugar con palabras de verdad.' },
  { id: 'm4', nombre: 'Copa de la ciudad', icono: '🌆', teclas: 'ruot', rival: 'Deportivo Koala',
    charla: 'Copa de la ciudad. Jugamos por arriba: R y T con el índice izquierdo, U con el derecho y O con el anular. No mires al teclado: mira al balón, que es la pantalla.' },
  { id: 'm5', nombre: 'Liga regional', icono: '🚌', teclas: 'nmcp', rival: 'Sporting Canguro',
    charla: 'Nos vamos de viaje a la liga regional. Toca bajar a la fila de abajo: N y M con el índice derecho, C con el corazón izquierdo, y arriba la P con el meñique. El rival salta mucho, pero tú tecleas mejor.' },
  { id: 'm6', nombre: 'Copa nacional', icono: '🚄', teclas: 'yqw,.', rival: 'Racing Galgo',
    charla: 'Copa nacional. Aprendemos jugadas de estrategia: Y, Q y W, y dos señales del árbitro, la coma y el punto. El Racing Galgo corre muchísimo, así que la precisión es tu mejor arma.' },
  { id: 'm7', nombre: 'Primera división', icono: '⭐', teclas: 'vbxz', rival: 'Halcones United',
    charla: '¡Estás en primera! Solo faltan cuatro fichajes para completar el abecedario: V, B, X y Z. Cuando las domines, no habrá palabra que se te resista.' },
  { id: 'm8', nombre: 'Copa de campeones', icono: '🏆', teclas: '⇧', rival: 'Guepardos CF',
    charla: 'Copa de campeones. Hoy entrenamos las mayúsculas. El truco es de equipo: si la letra es de la mano derecha, el meñique izquierdo pulsa la tecla de mayúsculas, y al revés. Los nombres propios, siempre con mayúscula.' },
  { id: 'm9', nombre: 'Mundial', icono: '🌍', teclas: '´', rival: 'Rayo Relámpago',
    charla: '¡El Mundial! En español las tildes cuentan como goles. Primero pulsas la tecla de la tilde con el meñique derecho y después la vocal. Camión, balón, campeón. ¡Vamos a por ello!' },
  { id: 'm10', nombre: 'La gran final', icono: '🥇', teclas: '', rival: 'Los Invencibles',
    charla: 'Ha llegado el día. La gran final contra Los Invencibles. Ya conoces todo el teclado, así que ahora toca jugar con cabeza: ritmo constante y sin mirar. Si ganas y superas la prueba final, el diploma es tuyo.' },
];

const MISIONES_BASE = [
  { t: 'entreno', sub: 'nuevas', nombre: 'Calentamiento', icono: '👟', ayuda: 'Las teclas nuevas, despacio y con buena letra' },
  { t: 'penaltis', nombre: 'Tanda de penaltis', icono: '🥅', ayuda: 'Teclea antes de que el portero se lance' },
  { t: 'entreno', sub: 'palabras', nombre: 'Rondo de pases', icono: '🔁', ayuda: 'Cada palabra es un pase' },
  { t: 'portero', nombre: 'Hoy eres portero', icono: '🧤', ayuda: 'Para los balones tecleando su letra' },
  { t: 'entreno', sub: 'adaptado', nombre: 'Entreno a tu medida', icono: '🎯', ayuda: 'El míster elige tus teclas más flojas' },
  { t: 'partido', nombre: 'Partido', icono: '⚽', ayuda: 'Completa la jugada antes que el rival' },
];
const MISIONES_FINAL = [
  { t: 'entreno', sub: 'adaptado', nombre: 'Último entreno', icono: '🎯', ayuda: 'Repaso de tus teclas más flojas' },
  { t: 'portero', nombre: 'Hoy eres portero', icono: '🧤', ayuda: 'Para los balones tecleando su letra' },
  { t: 'partido', nombre: 'La final', icono: '⚽', ayuda: 'Completa la jugada antes que el rival' },
  { t: 'examen', nombre: 'Prueba del diploma', icono: '📜', ayuda: 'Un texto completo, sin prisa y sin fallos' },
];
MODULOS.forEach((m, i) => { m.n = i; m.misiones = m.id === 'm10' ? MISIONES_FINAL : MISIONES_BASE; });

// Frases para los módulos avanzados (el generador solo usa las que se pueden teclear ya).
const FRASES = [
  'La pelota rueda por el campo.', 'Marta pasa y Leo remata.', 'Hoy jugamos en casa.', 'El equipo sale al campo con ganas.',
  'Un buen pase vale tanto como un gol.', 'Lucas corre por la banda derecha.', 'El portero vuela y para el tiro.',
  'Gana quien juega en equipo.', 'Sara regatea a dos rivales y chuta.', 'El partido termina con empate a dos.',
  'Nuestra capitana levanta la copa.', 'Pablo saca de esquina con la zurda.', 'Los suplentes calientan en la banda.',
  'La grada canta y anima sin parar.', 'Vamos, equipo, que hoy se gana.', 'Entrenar con ganas te hace mejor.',
  'El míster prepara la táctica en la pizarra.', 'El balón entró por toda la escuadra.', 'El árbitro pitó el final del partido.',
  '¡Qué golazo marcó Inés desde fuera del área!', 'La afición celebró el título toda la noche.', 'El campeón no se rinde jamás.',
  'Rubén chutó con el pie izquierdo y marcó.', 'Mañana entrenamos a las cinco en el estadio.', 'Julián está feliz porque jugará la final.',
  'El último minuto fue el más emocionante.', 'Andrés recuperó el balón y salió rápido.', 'Ganó el equipo que más confió en sí mismo.',
  'Sofía es la máxima goleadora del torneo.', 'Con paciencia y práctica, todo llega.', 'El césped está perfecto para jugar.',
  'Escribir sin mirar es como pasar sin mirar: pura confianza.', 'Cada tecla tiene su dedo, igual que cada jugador tiene su puesto.',
];

// Álbum: un cromo por letra. Se vuelve dorado cuando dominas esa tecla.
const PUESTOS = ['Portero', 'Defensa', 'Lateral', 'Centrocampista', 'Extremo', 'Delantero'];
const CROMOS = Object.entries({
  a: 'Ana Acrobacia', b: 'Beto Balón', c: 'Carla Cañón', d: 'Dani Dribling', e: 'Eva Estrella', f: 'Fefo Flecha',
  g: 'Gala Golazo', h: 'Hugo Huracán', i: 'Iris Imán', j: 'Juanjo Jugón', k: 'Kiko Kilómetro', l: 'Lola Látigo',
  m: 'Maxi Muralla', n: 'Nora Ninja', ñ: 'Ñito Ñu', o: 'Olga Olé', p: 'Pipo Pulpo', q: 'Quique Quiebro',
  r: 'Rita Rayo', s: 'Santi Saltamontes', t: 'Tina Túnel', u: 'Unai Ultrasónico', v: 'Vera Volea', w: 'Willy Wifi',
  x: 'Xena Xilófono', y: 'Yago Yoyó', z: 'Zoe Zigzag',
}).map(([k, nombre], i) => ({ id: k, nombre, puesto: PUESTOS[i % PUESTOS.length], tono: (i * 47) % 360 }));

const CATEGORIAS = [
  [0, 'Prebenjamín'], [300, 'Benjamín'], [900, 'Alevín'], [2000, 'Infantil'], [4000, 'Cadete'],
  [7000, 'Juvenil'], [11000, 'Profesional'], [17000, 'Internacional'], [26000, 'Leyenda'],
];

const TROFEOS = [
  { id: 'debut', ic: '🎽', n: 'Debut', d: 'Completa tu primera misión', si: (p) => contarMisiones(p) >= 1 },
  { id: 'm10', ic: '🔟', n: 'Titular', d: 'Completa 10 misiones', si: (p) => contarMisiones(p) >= 10 },
  { id: 'm30', ic: '🧱', n: 'Pilar del equipo', d: 'Completa 30 misiones', si: (p) => contarMisiones(p) >= 30 },
  { id: 'est15', ic: '🌟', n: 'Balón de plata', d: 'Consigue 15 estrellas', si: (p) => contarEstrellas(p) >= 15 },
  { id: 'est60', ic: '💫', n: 'Balón de oro', d: 'Consigue 60 estrellas', si: (p) => contarEstrellas(p) >= 60 },
  { id: 'racha3', ic: '🔥', n: 'En racha', d: 'Entrena 3 días seguidos', si: (p) => p.racha >= 3 },
  { id: 'racha7', ic: '🌋', n: 'Imparable', d: 'Entrena 7 días seguidos', si: (p) => p.racha >= 7 },
  { id: 'limpio', ic: '🧼', n: 'Portería a cero', d: 'Termina un entreno sin un solo fallo', si: (p, r) => r && r.tipo === 'entreno' && r.errores === 0 },
  { id: 'combo40', ic: '⚡', n: 'Tiki-taka', d: 'Encadena 40 teclas sin fallar', si: (p, r) => r && r.combo >= 40 },
  { id: 'combo100', ic: '🌪️', n: 'Jugada maestra', d: 'Encadena 100 teclas sin fallar', si: (p, r) => r && r.combo >= 100 },
  { id: 'v60', ic: '🏃', n: 'Extremo rápido', d: 'Llega a 60 pulsaciones por minuto', si: (p, r) => r && r.ppm >= 60 },
  { id: 'v120', ic: '🚀', n: 'Contraataque', d: 'Llega a 120 pulsaciones por minuto', si: (p, r) => r && r.ppm >= 120 },
  { id: 'v200', ic: '☄️', n: 'Velocidad de crack', d: 'Llega a 200 pulsaciones por minuto', si: (p, r) => r && r.ppm >= 200 },
  { id: 'pen', ic: '🥅', n: 'Infalible', d: 'Marca todos los penaltis de una tanda', si: (p, r) => r && r.tipo === 'penaltis' && r.perfecto },
  { id: 'paradas', ic: '🧤', n: 'Manos de pegamento', d: 'Haz 30 paradas como portero', si: (p, r) => r && r.tipo === 'portero' && r.paradas >= 30 },
  { id: 'goleada', ic: '🎉', n: 'Goleada', d: 'Gana un partido 5 a 0', si: (p, r) => r && r.tipo === 'partido' && r.goles === 5 && r.contra === 0 },
  { id: 'base', ic: '🏠', n: 'Campo base', d: 'Domina toda la fila central', si: (p) => [...'asdfghjklñ'].every((k) => dominio(p, k) >= 0.8) },
  { id: 'abc', ic: '🔤', n: 'Plantilla completa', d: 'Desbloquea todas las letras', si: (p) => moduloActual(p) >= 7 },
  { id: 'album10', ic: '📒', n: 'Coleccionista', d: 'Consigue 10 cromos', si: (p) => Object.keys(p.cromos).length >= 10 },
  { id: 'album27', ic: '📚', n: 'Álbum completo', d: 'Consigue los 27 cromos', si: (p) => Object.keys(p.cromos).length >= 27 },
  { id: 'oro5', ic: '✨', n: 'Cromos dorados', d: 'Convierte 5 cromos en dorados', si: (p) => CROMOS.filter((c) => p.cromos[c.id] && dominio(p, c.id) >= 0.9).length >= 5 },
  { id: 'escuela1', ic: '🎓', n: 'Primer día de escuela', d: 'Completa una lección de la Escuela de teclado', si: (p) => Object.keys(p.academia || {}).length >= 1 },
  { id: 'escuela5', ic: '⌨️', n: 'Aprendiz de teclado', d: 'Completa 5 lecciones de la Escuela', si: (p) => Object.keys(p.academia || {}).length >= 5 },
  { id: 'escuela10', ic: '🧙', n: 'Maestro del teclado', d: 'Completa toda la Escuela de teclado', si: (p) => Object.keys(p.academia || {}).length >= 10 },
  { id: 'arcade1', ic: '🕹️', n: 'Jugón', d: 'Gana una medalla en la zona arcade', si: (p, r) => r && r.tipo === 'arcade' && r.estrellas >= 1 },
  { id: 'fiebre', ic: '🔥', n: 'Fiebre', d: 'Llega al multiplicador x4 en la zona arcade', si: (p, r) => r && r.tipo === 'arcade' && r.mult >= 4 },
  { id: 'regate30', ic: '🌀', n: 'Regateador', d: 'Encadena 30 regates en una carrera', si: (p, r) => r && r.juego === 'regate' && r.aciertos >= 30 },
  { id: 'oros', ic: '🥇', n: 'Triple oro', d: 'Consigue el oro en tres juegos arcade distintos', si: (p) => Arcade.lista(p).filter((id) => Arcade.medalla(id, Arcade.record(p, id)) >= 3).length >= 3 },
  { id: 'diploma', ic: '📜', n: 'Diploma', d: 'Supera la prueba final', si: (p) => !!p.diploma },
];

// Vitrina: baldas, nivel del premio (color de la placa) y qué trofeos tienen foto propia en la temática de música
const VITRINA_BALDAS = [
  ['Temporada', ['debut', 'm10', 'm30', 'est15', 'est60', 'abc', 'base', 'diploma']],
  ['Constancia y precisión', ['racha3', 'racha7', 'limpio', 'combo40', 'combo100']],
  ['Velocidad', ['v60', 'v120', 'v200']],
  ['Partidos y arcade', ['pen', 'paradas', 'goleada', 'arcade1', 'fiebre', 'regate30', 'oros']],
  ['Colección y escuela', ['album10', 'album27', 'oro5', 'escuela1', 'escuela5', 'escuela10']],
];
const VITRINA_BALDAS_MUSICA = VITRINA_BALDAS.map(([n, ids]) => [{ Temporada: 'La gira', 'Partidos y arcade': 'Escenario y arcade' }[n] || n, ids]);
const VITRINA_NIVEL = { debut: 'bronce', racha3: 'bronce', v60: 'bronce', album10: 'bronce', escuela1: 'bronce', arcade1: 'bronce',
  est60: 'oro', m30: 'oro', racha7: 'oro', combo100: 'oro', v200: 'oro', album27: 'oro', escuela10: 'oro', oros: 'oro', diploma: 'oro', goleada: 'oro', pen: 'oro', paradas: 'oro', oro5: 'oro' };
const VITRINA_MUSICA = new Set(['debut', 'm10', 'm30', 'est15', 'est60', 'limpio', 'combo40', 'combo100', 'v60', 'v120', 'v200', 'pen', 'paradas', 'goleada',
  'album27', 'oro5', 'regate30', 'diploma']);

const TIENDA = {
  camiseta: [
    { id: 'verde', n: 'Verde césped', c: ['#3fa34d', '#ffffff'], e: 'lisa', precio: 0 },
    { id: 'roja', n: 'Roja', c: ['#e03131', '#ffffff'], e: 'lisa', precio: 0 },
    { id: 'azul', n: 'Azul', c: ['#1c7ed6', '#ffffff'], e: 'lisa', precio: 0 },
    { id: 'amarilla', n: 'Amarilla', c: ['#fcc419', '#1d3557'], e: 'lisa', precio: 0 },
    { id: 'rayas', n: 'Rojiblanca', c: ['#e03131', '#ffffff'], e: 'rayas', precio: 80 },
    { id: 'blaugrana', n: 'Azul y grana', c: ['#1c4fa0', '#a61e4d'], e: 'rayas', precio: 80 },
    { id: 'blanquiazul', n: 'Blanquiazul', c: ['#ffffff', '#1c7ed6'], e: 'rayas', precio: 80 },
    { id: 'franja', n: 'Franja', c: ['#ffffff', '#e03131'], e: 'franja', precio: 120 },
    { id: 'noche', n: 'Noche', c: ['#212529', '#fcc419'], e: 'franja', precio: 150 },
    { id: 'aros', n: 'Verdiblanca', c: ['#2b8a3e', '#ffffff'], e: 'aros', precio: 150 },
    { id: 'oro', n: 'Edición dorada', c: ['#f5b301', '#212529'], e: 'lisa', precio: 400 },
    // Colores de la liga española, en diseños propios: sin escudos, nombres de club ni patrocinadores
    { id: 'blancoro', n: 'Blanca y oro', c: ['#ffffff', '#c9a227'], e: 'lisa', precio: 180 },
    { id: 'blancaroja', n: 'Blanca con rojo', c: ['#ffffff', '#d62828'], e: 'lisa', precio: 120 },
    { id: 'naranja', n: 'Blanca, negro y naranja', c: ['#ffffff', '#f77f00'], e: 'lisa', precio: 120 },
    { id: 'verdirayas', n: 'Verdiblanca a rayas', c: ['#1e8a3e', '#ffffff'], e: 'rayas', precio: 120 },
    { id: 'txuri', n: 'Azul y blanca a rayas', c: ['#1d4ed8', '#ffffff'], e: 'rayas', precio: 120 },
    { id: 'celeste', n: 'Celeste', c: ['#7cc4f2', '#ffffff'], e: 'lisa', precio: 100 },
    { id: 'rojamarino', n: 'Roja y azul marino', c: ['#b91c1c', '#1e3a8a'], e: 'lisa', precio: 100 },
    { id: 'marino', n: 'Azul marino', c: ['#1e2a5a', '#7cc4f2'], e: 'lisa', precio: 100 },
    { id: 'rojinegra', n: 'Roja y negra', c: ['#c1121f', '#111111'], e: 'lisa', precio: 140 },
    { id: 'violeta', n: 'Violeta y blanca', c: ['#6d28d9', '#ffffff'], e: 'rayas', precio: 140 },
    { id: 'bandaverde', n: 'Blanca con banda verde', c: ['#ffffff', '#15803d'], e: 'lisa', precio: 120 },
  ],
  balon: [
    { id: 'clasico', n: 'Clásico', ic: '⚽', precio: 0 },
    { id: 'voley', n: 'Playero', ic: '🏐', precio: 60 },
    { id: 'luna', n: 'Luna llena', ic: '🌕', precio: 100 },
    { id: 'sandia', n: 'Sandía', ic: '🍉', precio: 140 },
    { id: 'basket', n: 'De baloncesto', ic: '🏀', precio: 200 },
    { id: 'fuego', n: 'Bola de fuego', ic: '🔥', precio: 300 },
  ],
  estadio: [
    { id: 'cesped', n: 'Césped', muestra: '#3fa34d', precio: 0 },
    { id: 'playa', n: 'Playa', muestra: '#f4c66a', precio: 120 },
    { id: 'nieve', n: 'Nieve', muestra: '#a5d8ff', precio: 160 },
    { id: 'noche', n: 'Nocturno', muestra: '#1b2a4a', precio: 220 },
    { id: 'volcan', n: 'Volcán', muestra: '#c92a2a', precio: 300 },
  ],
};

const MODOS = [
  { id: 'nino', n: 'Peque', d: 'Letras grandes y más tiempo', tiempo: 1.5 },
  { id: 'normal', n: 'Normal', d: 'El ritmo de siempre', tiempo: 1 },
  { id: 'mayor', n: 'Tranquilo', d: 'Letras muy grandes y sin prisas', tiempo: 1.8 },
];

// Lo que dice el míster. Cada clave puede tener voz en voz/<clave>-<n>.mp3
const FRASES_MISTER = {
  hola: ['¡Qué alegría verte! ¿Saltamos al campo?', '¡Hoy toca entrenar! Los dedos, a la fila central.', 'Un ratito cada día vale más que una paliza un domingo.'],
  bien: ['¡Golazo!', '¡Así se juega!', '¡Qué jugada tan buena!'],
  perfecto: ['¡Partidazo! Ni un solo fallo.', '¡Eso es de crack mundial!'],
  animo: ['Casi. Respira, coloca los dedos y repetimos.', 'Los fallos también entrenan. ¡Otra vez!', 'Más despacio y sin mirar: primero precisión, luego velocidad.'],
  derrota: ['Hoy ganó el rival, pero ya le hemos visto el truco.', 'Se nos escapó por poco. En la revancha vamos más seguros.'],
  racha: ['¡Otro día entrenando! La racha sigue viva.'],
  nuevo: ['¡Fichaje nuevo en el álbum!'],
};
