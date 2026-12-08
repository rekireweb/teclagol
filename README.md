# Teclagol · curso de mecanografía con hilo de fútbol

Curso de mecanografía gratuito y en español para aprender a escribir con los diez dedos sin mirar el teclado.
El alumno es el fichaje nuevo y el míster Rayo le guía por una temporada de 10 competiciones, con vídeos,
entrenos, partidos contra un rival, penaltis, cromos, trofeos, tienda y diploma final. Incluye una **Escuela de
teclado** para quien empieza a usar un ordenador (Intro, flechas, borrar, mayúsculas, copiar y pegar…).
Vale para niños, adultos y mayores: tres modos de juego y ejercicios que se adaptan a cada alumno.

Al crear el perfil se elige la **temática**: fútbol (la temporada del míster Rayo) o **música** (una academia de
ídolos pop con la coach Estela: audición, showcase, gira por España, Europa, Asia y América, festivales y estadios).

**Pruébalo:** https://edades.rekire.com/mecanografia/

Hecho por [Rekire](https://rekire.com). El formato (aventura por misiones con vídeos, juegos, algoritmo
adaptativo, examen y diploma) está inspirado en cursos como TypeTopia; el código, el personaje, los textos y las
ilustraciones son propios.

| | |
|---|---|
| ![Vestuario](docs/vestuario.png) | ![Entreno](docs/entreno.png) |
| ![Penaltis](docs/penaltis.png) | ![Escuela de teclado](docs/escuela.png) |

## Ponerlo en tu web

HTML + CSS + JS sin compilar y sin dependencias: no hay nada que instalar ni que construir.

1. Copia a una carpeta de tu web `index.html`, `padres.html`, `estilos.css`, los `.js`, `api.php` y las carpetas
   `video/`, `voz/` e `img/`.
2. Ábrela en el navegador. Ya funciona: el progreso se guarda en el navegador (`localStorage`, clave `teclagol.v1`),
   con varios jugadores por equipo.
3. Opcional, con PHP 7.4 o superior y SQLite: `api.php` guarda el progreso en el servidor por familias y activa el
   panel para padres. La base se crea sola en una carpeta `teclagol-datos` **dos niveles por encima** de la del juego
   (con la web en `public_html/mecanografia`, queda en `~/teclagol-datos`, fuera de lo que se sirve). Si tu
   alojamiento es distinto, cambia esa ruta en `base()` y comprueba que no sea accesible por web.

Sin PHP el juego funciona igual, solo en local. Para probarlo en tu equipo: `python -m http.server` en la carpeta.

## Créditos y licencia

- Código: licencia **MIT** (fichero `LICENSE`). Puedes usarlo, modificarlo y publicarlo, también en un colegio,
  una academia o un proyecto comercial, conservando el aviso de copyright.
- Ilustraciones, vídeos y voces (`arte/`, `img/`, `video/`, `voz/`): **CC BY 4.0** (`LICENSE-MEDIA.md`), citando
  «Teclagol, de Rekire (https://rekire.com)».
- Si lo publicas, agradecemos que mantengas la línea «Hecho por rekire.com» de la pantalla de jugadores.
- Las voces están generadas con ElevenLabs, las ilustraciones, las fotos de fondo (`img/fondos/`) y los objetos, camisetas, balones, trofeos, cromos y el míster (`img/tienda`, `img/iconos`, `img/trofeos`, `img/cromos`) con Gemini y los vídeos con Remotion.

Las carpetas `herramientas/` y `video-fuente/` son los guiones con los que se prueba, se publica y se generan los
vídeos en el entorno de Rekire: usan rutas (`C:/IAS/...`), un alias de SSH y claves que no están en este
repositorio. Sirven de referencia; para usar el curso no hacen falta.

## Ficheros

| Fichero | Qué lleva |
|---|---|
| `datos.js` | teclado y dedos, las 10 competiciones (`MODULOS`), misiones, frases, cromos, trofeos, tienda, modos |
| `motor.js` | guardado, estadística por tecla y **generador adaptativo** de ejercicios |
| `juegos.js` | sonido, entrada de teclado, teclado/manos en pantalla y los juegos: teclear (entreno, partido, examen), penaltis, portero |
| `arcade.js` | **Zona arcade**: Regate infinito, A la escuadra, Minuto 90, Contraataque (contra tu fantasma) y Sala VAR (teclas especiales y atajos), con récord, medallas y multiplicador de combo |
| `academia.js` | **Escuela de teclado**: 10 lecciones de teclas que no son letras (`LECCIONES`), teclado completo en pantalla y mini editor con cursor |
| `app.js` | pantallas, vídeos, estrellas, premios, álbum, vitrina, tienda, progreso, diploma |
| `temas.js` | **temáticas**: registro `TEMAS` (fútbol y música), los textos e imágenes de la de música (`MUSICA`) y `Tema.aplicar()`, que cambia competiciones, misiones, frases, cromos, trofeos y tienda sin tocar el resto del código |
| `musica.js` | canciones originales (`CANCIONES`), sintetizador `Melodia` y los dos arcade de la música: **Karaoke** y **Monta el escenario** |
| `arcade-mas.js` | juegos arcade de las dos temáticas: **ritmo**, **autógrafos**, **memoria** y los **cánticos de la grada** (fútbol) |
| `palabras.js` | ~600 palabras frecuentes; el generador solo usa las que se pueden teclear con lo ya aprendido |
| `video/`, `voz/`, `img/` | lo generado: charlas del míster (mp4; las de la coach en `video/musica/`), sus frases (mp3, `voz/musica/`), su avatar y los fondos fotográficos (`img/fondos/`, uno por estadio de la tienda) |
| `arte/` | ilustraciones fuente (Gemini). No se suben |
| `video-fuente/` | `charlas.py`: textos de voz, locución ElevenLabs y render con Remotion. No se sube |
| `herramientas/` | `subir.sh`, `probar.js` y `probar-arcade.js` (Playwright), `imagen.py`, `escenas.sh`, `fondos.py` e `iconos.py` (Gemini + limpiador de fondos). No se suben |

## Cómo se adapta al alumno

- Cada tecla guarda acierto reciente, tiempo medio y veces tecleada (`registrar`, `dominio` en `motor.js`).
- Los textos se generan dando más peso a las teclas flojas, lentas y nuevas (`peso`, `bolsa`).
- La longitud del ejercicio sale de la velocidad real del alumno (`largoObjetivo`).
- En el partido, el rival corre al 85 % de la velocidad del alumno y afloja un 10 % tras cada derrota.
- El tiempo de cada penalti y la caída de los balones del portero salen del tiempo medio por tecla.
- Tres modos (Peque, Normal, Tranquilo): tamaño de letra, tiempos y umbrales de estrellas.

## Zona arcade

Tres juegos cortos para volver cada día, abiertos tras la primera misión de la temporada. Las palabras salen del
mismo generador adaptativo (`Generador.objetivo`), así que también entrenan las teclas flojas, y el tiempo de cada
objetivo se calcula con la velocidad real por tecla del jugador (`mediaTiempo`) y el modo (peque, normal, tranquilo).

- **Regate infinito**: defensas que bajan por tres carriles; teclear su palabra los regatea. Tres vidas, cada 10
  regates un gol (+500) y sube la velocidad.
- **A la escuadra**: 60 s de dianas dentro de la portería; las de las esquinas valen el doble y las doradas dan +5 s.
- **Minuto 90**: una palabra tras otra; cada una suma segundos (cada vez menos) hasta el pitido final.

Comunes: con varios objetivos en pantalla, la primera letra fija el más urgente que empiece por ella; el combo da
multiplicador x2 (5), x3 (12) y x4 «fiebre» (25); récord por juego (`p.arcade`), medallas de bronce, plata y oro
(umbral dividido por el factor de tiempo del modo) y monedas con tope de 120 al día (`p.arcadeHoy`) para que no
sustituya a la temporada. Cuatro trofeos propios. Prueba: `node herramientas/probar-arcade.js <url> <ancho> <alto>`.

- **Contraataque**: carrera contra tu fantasma, que corre a la velocidad de tu récord (la primera vez, al 85 % de tu
  velocidad). El récord se mide en pulsaciones por minuto.
- **Sala VAR**: el monitor pide una acción («Copiar», «Borrar la letra de después», «Ir al final de la línea»…) y hay
  que pulsar su tecla o atajo; las dos primeras veces se ve la tecla, luego se destapa a mitad de tiempo. Empieza con
  6 acciones y abre una nueva cada 4 aciertos (`Arcade.ACCIONES`). Tres fallos, tarjeta roja. Escucha `keydown` en
  fase de captura para recibir Intro, flechas o Ctrl+letra; solo con teclado físico.

**Vitrina (2026-12-08).** Mueble con baldas (`VITRINA_BALDAS` en `datos.js`), foto de premio por trofeo en
`img/trofeos/v-<id>.webp` y, en música, `img/musica/trofeos/v-<id>.webp` para los de `VITRINA_MUSICA` (el resto usa la
de fútbol). Los bloqueados se ven en silueta. Las fotos se hicieron en Gemini web en hojas de 4×4 (la API estaba en su
tope de gasto), troceadas y recortadas con el limpiador; los encargos equivalentes por API están en
`herramientas/iconos.py` (grupos `vitrina` y `vitrina-musica`) por si hay que rehacer alguna.

**Más juegos (`arcade-mas.js`, 2026-12-08)**, compartidos por las dos temáticas con su propio texto y fondo
(`MUSICA.arcadeTxt`). Prueba con un bot que los juega: `node herramientas/probar-mas.js <url> <ancho> <alto> <tema>`.

- **Toques de balón / Pista de baile** (`ritmo`): las letras corren por una pista al compás de un cántico o una
  canción y se pulsan al pasar por el círculo (perfecto ±40 % de la ventana, bien dentro de ella). 60 s. Entrena
  la precisión y el ritmo; no registra tiempos entre teclas para no falsear la velocidad del jugador.
- **Firma autógrafos / Firma de discos** (`autografos`): fans en cola con su nombre (con mayúscula y tilde cuando
  ya se han aprendido; si no, se adaptan). Paciencia por fan, tres fans tristes y se acaba; los superfans dan
  doble y devuelven una vida.
- **Pizarra táctica / Copia la coreografía** (`memoria`): se ve una secuencia de letras (flojas, sobre todo) que
  aparece casilla a casilla, se borra y se escribe de memoria. Cada ronda, una letra más; un fallo cuesta una vida
  y repite la ronda.
- **Cánticos de la grada** (`canticos`, solo fútbol): el karaoke de `musica.js` con `CANTICOS`, tres cánticos con
  letra y melodía escritas para el juego (*La grada canta*, *Remontada*, *Noche de campeones*), no de aficiones reales.

## Cromos y sobres

Cada letra es un jugador ficticio (`CROMOS`) con carta de foto. La **media** de la carta es `48 + dominio × 51`: sube
según domines su tecla, y al dominarla (≥ 90 %) la carta brilla. Rareza por dificultad de la tecla: leyenda (ñ w x k),
épica (z q y j h), rara (v b g f p) y común. **Sobres** de 3 cartas (`p.sobres`): uno al día al terminar la primera
partida (`p.sobreDia`), otro por el reto del día, por cada oro arcade y por las primeras 3 estrellas de una misión;
también se compran en la tienda por 120 monedas. Las repetidas dan 15 monedas.

**Reto para abrir el sobre** (`retoSobre()` en `app.js`): antes de ver las cartas hay que escribir algo, y el sobre se
va rasgando con cada letra. Según el nivel toca «Rasga el sobre» (palabras de lo ya aprendido), «Contrarreloj del
utillero» (con tiempo), «Sobre con candado» (un código con números, si ya pasó la lección de números) o «El grito de
la grada» (una frase, desde el módulo 7). Sin fallos (y a tiempo, si hay reloj), la carta más floja del sobre sube a
rara como mínimo. «Abrir más tarde» cancela sin gastar el sobre.

## Equipaciones

Las camisetas de la tienda (`TIENDA.camiseta` en `datos.js`) son fotos generadas con `herramientas/iconos.py`. Hay un
bloque inspirado en los colores de equipos de la liga española, con diseños propios: **sin escudos, nombres de club ni
patrocinadores**, y con nombres genéricos («Verdiblanca a rayas», «Roja y negra»…).

## Temáticas

`temas.js` guarda cada temática en `TEMAS` con sus secciones de tienda y su lista de arcade. `Tema.aplicar(id)`
guarda una copia de los datos del fútbol y los sustituye en su sitio, así que el resto del juego no sabe qué
temática está activa: solo pide textos con `Tema.t()` e imágenes con `Tema.img()` (que lleva a `img/musica/…`).
Para añadir otra temática basta con un objeto como `MUSICA`, sus imágenes y sus vídeos en `video/<tema>/`.
El perfil guarda `tema`, y en la música también `look`, `micro` y `escenario` (lo que se compra en el camerino).

**La música.** 10 paradas de gira con su grupo rival, 27 fotocartas de ídolos inventados, vestuario, micrófonos y
escenarios en la tienda, y la voz de la coach Estela. Dos juegos propios:

- **Karaoke**: cada letra que tecleas toca la siguiente nota de la melodía sobre una base rítmica.
- **Monta el escenario**: escribe el nombre de cada pieza (focos, pantalla, altavoces…) para colocarla; al
  completar un escenario hay tiempo extra y bonus.

**Canciones originales.** Las cuatro canciones (*Brillo de neón*, *Gira mundial*, *Ensayo infinito* y *Luces en el
estadio*) tienen letra y melodía escritas para el juego, en español. No se usan letras ni melodías de canciones
reales porque tienen derechos de autor; tampoco nombres de artistas, grupos ni marcas. Los ídolos y la coach son
personas inventadas (fotos generadas).

### Rock en español («Teclarock»)

Tercera temática (`ROCK` en `temas.js`, `body[data-tema="rock"]`): el profe Toni Trueno, una gira del local de ensayo a los
estadios pasando por México y Sudamérica, 27 músicos inventados, chupas, guitarras y salas en la tienda. Lo que el rock
no define lo hereda de la academia de ídolos (`Tema.musical`, `body[data-musical]`, iconos de `img/musica/iconos`).
Imágenes en `img/rock/` y `img/fondos/rock-*.webp`. **Pendiente:** vídeos y voz de Toni (`video/rock/`, `voz/rock/`): sin
ellos la charla sale en texto. `video-fuente/rock-provisionales.txt` lista las imágenes provisionales (copias teñidas
de las de música) que hay que regenerar con `iconos.py cromos-rock coach-rock` y `fondos.py rock-…`.

El estilo se cambia desde el propio menú (barra «Estilo»): solo cambia `perfil.tema`; teclas, estrellas, monedas, trofeos
y lo comprado en cada tienda se conservan.

### Las pruebas de cada parada

`PLAN` (`temas.js`) dice qué pruebas tiene cada competición: siempre empieza por las teclas nuevas y acaba en el partido,
pero entre medias cada parada mezcla pruebas clásicas y **retos arcade** (`reto:<juego>`: memoria, ritmo, minuto,
contrarreloj, autógrafos, y `A`/`B`, que cambian de juego según la temática). Un reto da 1 estrella con el 40 % del
bronce, 2 con el bronce y 3 con la plata. `VARIANTES` rota nombres e iconos de las pruebas clásicas. Las claves de
progreso (`m3.2`) no cambian, así que nadie pierde estrellas.

### Música (`banda.js`, `audio/`)

`audio/<tema>/menu.mp3` suena en los menús, `juego.mp3` en las partidas y `canciones/<id>.mp3` en el karaoke y los
cánticos (si la canción no tiene mp3, suena el sintetizador de siempre). Baja cuando habla el entrenador, calla en los
vídeos y se apaga en Ajustes («Música de fondo», `perfil.musica`). **Música creada con Suno** (plan Pro) a partir de
letras escritas para el juego.

### Postura y humor

`App.postura()` (botón «Postura» del menú; sale sola la primera vez): cómo sentarse, pantalla, codos, muñecas, dedos y
descansos, con un dibujo. Tras cada partida sale un consejo distinto y, a los 20 minutos seguidos, el aviso de descanso.
`CHISTES`, `FRASES_HUMOR` y las frases extra del entrenador (`temas.js`) ponen el humor: chiste en el menú y al fallar.

## Escuela de teclado

Para quien empieza a usar un ordenador. Va aparte de la temporada (sección propia en el vestuario) y no bloquea nada.
Lecciones: Espacio e Intro · flechas · Retroceso y Supr · Mayús y Bloq Mayús · números · signos (¿? ¡! @ €) ·
Tab y Esc · Inicio y Fin · copiar y pegar · cortar, deshacer y guardar. Nunca se suspende: 3 estrellas con 2 fallos
o menos, 2 con hasta 7, 1 en adelante. Se guarda en `p.academia` (`{id: estrellas}`).

- Una lección es una lista de pasos de tipo `tecla`, `escribir`, `editar`, `flechas` o `campos` (cabecera de `academia.js`).
- Las pistas de qué tecla pulsar (`COMO`) salen de `TECLADO_COMPLETO`, que es la distribución **española**; lo que se
  comprueba es el carácter que llega, así que con otra distribución funciona pero las luces no coinciden.
- Los atajos se simulan dentro del mini editor (no tocan el portapapeles real). No se enseñan los que el navegador
  no deja interceptar (Ctrl+W, Ctrl+T, Ctrl+N, Alt+Tab, tecla Windows).
- Necesita teclado físico: en móvil se avisa y no se puede hacer.
- Prueba: `node C:/IAS/edades/mecanografia/herramientas/probar-escuela.js <url>`.

## Operaciones

```bash
bash edades/mecanografia/herramientas/subir.sh                       # subir (añade y sustituye, no borra)
node C:/IAS/edades/mecanografia/herramientas/probar.js <url> 390 800 # recorrido de prueba con capturas
python edades/mecanografia/video-fuente/charlas.py m3                # rehacer un vídeo (ElevenLabs + Remotion)
BORRADOR=1 FOTOGRAMA=300 python edades/mecanografia/video-fuente/charlas.py m3   # ensayo gratis, un PNG
python edades/mecanografia/video-fuente/charlas.py --musica m3       # lo mismo con la coach Estela (video/musica/, voz/musica/)
bash edades/mecanografia/herramientas/escenas.sh m3                  # rehacer una ilustración
```

## Servidor: familias, guardado y panel para padres

- `api.php` (único PHP): acciones `crear`, `entrar`, `guardar`, `padres`, `borrar`, todas POST con JSON.
- Una **familia** tiene un código de 8 caracteres (lo usan los niños en cada equipo para cargar y guardar) y una
  contraseña (solo panel de padres y borrar). Se crea desde la pantalla de jugadores.
- Datos: SQLite en `~/teclagol-datos/teclagol.sqlite`, **fuera del docroot**. Solo nombre de pila y estadística.
- `limpiar_perfil()` reconstruye cada jugador campo a campo antes de guardarlo: el servidor no almacena nada
  que no encaje en el esquema (el juego y el panel pintan esos datos). **Campo nuevo en el perfil = añadirlo ahí**,
  o se pierde al sincronizar.
- `nube.js` sincroniza: al abrir baja y mezcla (gana la versión más reciente de cada jugador); tras cada guardado
  sube a los 2,5 s; al ocultar la pestaña, `sendBeacon`. Sin red el juego sigue en local.
- `padres.html` + `padres.js`: minutos por día, días entrenados, velocidad, teclas que más cuestan, borrar jugador.

## Despliegue y vuelta atrás

`subir.sh` deja antes una copia del código publicado en `~/copias-teclagol/AAAAMMDD-HHMMSS.tgz` (las 10 últimas, sin
vídeos) y pasa `php -l` a `api.php` en una carpeta temporal: si falla, no publica nada.

```bash
ssh edades 'ls -1t ~/copias-teclagol'                                                  # copias que hay
ssh edades 'tar xzf ~/copias-teclagol/<copia>.tgz -C ~/public_html'                    # volver a esa versión
```

Las familias y su progreso están en `~/teclagol-datos`: no se tocan al subir ni al volver atrás. Quitarlo todo:
`rm -rf ~/public_html/mecanografia ~/teclagol-datos ~/copias-teclagol`.

## A tener en cuenta

- Al cambiar un `.js` o el CSS, subir el `?v=` de `index.html`: el hosting los cachea.
- Las frases de `FRASES_MISTER` (`datos.js`) con voz están duplicadas en `charlas.py` (`FRASES`), en el mismo orden; las de la coach (`MUSICA.mister` en `temas.js`), en `FRASES_MUSICA`.
- El texto de voz de las charlas deletrea las letras («efe», «jota»); las teclas saltan en el vídeo cuando
  el míster dice esa palabra por última vez, así que la lista de teclas va al final del texto.
- La composición de Remotion vive en `shared/anuncios/src/Teclagol.jsx` (+ `entrada-teclagol.js`); en `video-fuente/remotion/` hay una copia.
- Sin emojis recientes (🪙, 🪩): Windows 10 no los pinta.
