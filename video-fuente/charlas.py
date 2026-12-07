"""Vídeos del míster Rayo (una charla por competición) y sus frases sueltas dentro del juego.

    python edades/mecanografia/video-fuente/charlas.py                 todos los vídeos que falten + las voces
    python edades/mecanografia/video-fuente/charlas.py m1 m2           solo esos (los rehace)
    python edades/mecanografia/video-fuente/charlas.py --voces         solo las frases del juego
    FOTOGRAMA=200 python ... m1                                         un PNG de prueba en vez del vídeo
    BORRADOR=1 python ... m1                                            voz de Edge (gratis) para ensayar

Imagen: edades/mecanografia/arte/<id>.png (herramientas/escenas.sh, Gemini).
Voz: ElevenLabs con el locutor de shared/anuncios/preparar.py (caché en video-fuente/cache-voz).
Montaje: Remotion, composición propia shared/anuncios/src/Teclagol.jsx.
Salida: edades/mecanografia/video/<id>.mp4 (1280x720) y edades/mecanografia/voz/<clave>-<n>.mp3.
"""
import json
import os
import subprocess
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
JUEGO = AQUI.parent
RAIZ = JUEGO.parents[1]
ANUNCIOS = RAIZ / 'shared' / 'anuncios'
VOZ = {'proveedor': 'elevenlabs', 'voz': 'voq0sKWDdgFI9KhF7xbO', 'modelo': 'eleven_v4',
       'stability': 0.42, 'similarity': 0.8, 'speed': 1.0, 'idioma': 'es'}

T = lambda k, dice: {'k': k, 'dice': dice}
# El texto de la voz deletrea los nombres de las letras («efe», «jota») para que se pronuncien bien.
CHARLAS = {
    'bienvenida': dict(titulo='Teclagol', antetitulo='CURSO DE MECANOGRAFÍA', cierre='¿Empezamos?',
        voz='¡Hola! Soy el míster Rayo, entrenador del Teclagol. Aquí jugamos la temporada con los dedos. Cada tecla tiene su dedo, igual que cada jugador tiene su puesto. Entrena un ratito cada día y acabarás escribiendo sin mirar. ¿Empezamos?'),
    'm1': dict(titulo='Pretemporada', antetitulo='COMPETICIÓN 1', rival='Tortugas FC', teclas=[T('F', 'efe'), T('J', 'jota'), T('D', 'de'), T('K', 'ka')],
        voz='¡Bienvenido a la pretemporada! Aquí no se chuta con los pies: se chuta con los dedos. Coloca los índices en la efe y en la jota, que tienen una rayita para encontrarlas sin mirar. Hoy entrenamos cuatro teclas: efe, jota, de y ka.'),
    'm2': dict(titulo='Torneo del barrio', antetitulo='COMPETICIÓN 2', rival='Atlético Caracol', teclas=[T('S', 'ese'), T('L', 'ele'), T('A', 'a'), T('Ñ', 'eñe')],
        voz='Primer torneo: el del barrio. Entran al campo los anulares y los meñiques. Con ellos ya dominas toda la fila central, que es tu campo base. Después de cada pase, los dedos vuelven a casa. Teclas nuevas: ese, ele, a y eñe.'),
    'm3': dict(titulo='Liga local', antetitulo='COMPETICIÓN 3', rival='Real Perezoso', teclas=[T('G', 'ge'), T('H', 'hache'), T('E', 'e'), T('I', 'i')],
        voz='Empieza la liga local. Los índices se estiran hacia el centro, y los dedos corazón suben a la fila de arriba. Con dos vocales más, ya podemos jugar con palabras de verdad. Teclas nuevas: ge, hache, e, i.'),
    'm4': dict(titulo='Copa de la ciudad', antetitulo='COMPETICIÓN 4', rival='Deportivo Koala', teclas=[T('R', 'erre'), T('U', 'u'), T('O', 'o'), T('T', 'te')],
        voz='Copa de la ciudad. Hoy jugamos por arriba. Y recuerda: no mires al teclado, mira al balón, que es la pantalla. Teclas nuevas: erre, u, o y te.'),
    'm5': dict(titulo='Liga regional', antetitulo='COMPETICIÓN 5', rival='Sporting Canguro', teclas=[T('N', 'ene'), T('M', 'eme'), T('C', 'ce'), T('P', 'pe')],
        voz='Nos vamos de viaje a la liga regional. Toca bajar a la fila de abajo, y el meñique derecho se estira hacia arriba. El rival salta mucho, pero tú tecleas mejor. Teclas nuevas: ene, eme, ce y pe.'),
    'm6': dict(titulo='Copa nacional', antetitulo='COMPETICIÓN 6', rival='Racing Galgo', teclas=[T('Y', 'griega'), T('Q', 'cu'), T('W', 'doble'), T(',', 'coma'), T('.', 'punto')],
        voz='Copa nacional. El Racing Galgo corre muchísimo, así que tu mejor arma es la precisión. Aprendemos tres letras y dos señales del árbitro. Teclas nuevas: i griega, cu, uve doble, coma y punto.'),
    'm7': dict(titulo='Primera división', antetitulo='COMPETICIÓN 7', rival='Halcones United', teclas=[T('V', 'uve'), T('B', 'be'), T('X', 'equis'), T('Z', 'zeta')],
        voz='¡Estás en primera división! Solo faltan cuatro fichajes para completar el abecedario. Cuando los domines, no habrá palabra que se te resista. Teclas nuevas: uve, be, equis y zeta.'),
    'm8': dict(titulo='Copa de campeones', antetitulo='COMPETICIÓN 8', rival='Guepardos CF', teclas=[T('Mayús', 'mayusculas')],
        voz='Copa de campeones. Hoy entrenamos las mayúsculas, y el truco es de equipo. Si la letra es de la mano derecha, el meñique izquierdo mantiene pulsada la tecla de mayúsculas. Y al revés. Los nombres propios, siempre con mayúscula.'),
    'm9': dict(titulo='Mundial', antetitulo='COMPETICIÓN 9', rival='Rayo Relámpago', teclas=[T('Tilde', 'tilde')],
        voz='¡El Mundial! En español, las tildes cuentan como goles. Primero pulsas la tecla de la tilde con el meñique derecho, y después la vocal. Camión, balón, campeón. ¡Vamos a por ello!'),
    'm10': dict(titulo='La gran final', antetitulo='COMPETICIÓN 10', rival='Los Invencibles', cierre='¡A por la copa!',
        voz='Ha llegado el día: la gran final contra Los Invencibles. Ya conoces todo el teclado, así que ahora toca jugar con cabeza: ritmo constante y sin mirar. Si ganas y superas la prueba final, el diploma es tuyo.'),
    'escuela': dict(titulo='Escuela de teclado', antetitulo='LAS TECLAS ESPECIALES', teclas=[T('Intro', 'intro'), T('Espacio', 'espacio'), T('Borrar', 'borrar'), T('Flechas', 'flechas')],
        voz='Antes de la temporada, pasa por la escuela de teclado. Aquí aprendes las teclas especiales: la de intro, para confirmar; la barra de espacio; las de borrar; y las flechas, para moverte. También los números, los signos y los atajos de los cracks: copiar, pegar y deshacer. ¡Vamos allá!'),
    'campeon': dict(titulo='¡Campeones!', antetitulo='FIN DE TEMPORADA', cierre='¡Enhorabuena!',
        voz='¡Campeones! Has ganado la temporada entera, y ya escribes con los diez dedos sin mirar el teclado. Estoy muy orgulloso de ti. El diploma es tuyo: te lo has ganado tecla a tecla.'),
}
# Las mismas frases que FRASES_MISTER en datos.js, en el mismo orden: voz/<clave>-<n>.mp3
FRASES = {
    'bien': ['¡Golazo!', '¡Así se juega!', '¡Qué jugada tan buena!'],
    'perfecto': ['¡Partidazo! Ni un solo fallo.', '¡Eso es de crack mundial!'],
    'animo': ['Casi. Respira, coloca los dedos y repetimos.', 'Los fallos también entrenan. ¡Otra vez!', 'Más despacio y sin mirar: primero precisión, luego velocidad.'],
    'derrota': ['Hoy ganó el rival, pero ya le hemos visto el truco.', 'Se nos escapó por poco. En la revancha vamos más seguros.'],
}


# Temática de música: coach Estela, su voz y sus frases. Mismo montaje, otros colores (prop «tema»).
VOZ_MUSICA = dict(VOZ, voz='SDVJaMLoJa7wc3s2sn7d')
CHARLAS_MUSICA = {
    'bienvenida': dict(titulo='Academia de ídolos', antetitulo='CURSO DE MECANOGRAFÍA', cierre='¿Empezamos?',
        voz='¡Hola! Soy Estela, la coach de la academia de ídolos. Aquí preparamos una gira mundial con los dedos: cada tecla tiene su dedo, igual que en un grupo cada miembro tiene su papel. Ensaya un ratito cada día y acabarás escribiendo sin mirar. ¿Empezamos?'),
    'm1': dict(titulo='Audición', antetitulo='PARADA 1 DE LA GIRA', rival='Las Novatas', teclas=[T('F', 'efe'), T('J', 'jota'), T('D', 'de'), T('K', 'ka')],
        voz='¡Te damos la bienvenida a la academia! Aquí no se canta solo con la voz: se canta con los dedos. Coloca los índices en la efe y en la jota, que tienen una rayita para encontrarlas sin mirar. Hoy ensayamos cuatro teclas: efe, jota, de y ka.'),
    'm2': dict(titulo='Primer showcase', antetitulo='PARADA 2 DE LA GIRA', rival='Neón Kids', teclas=[T('S', 'ese'), T('L', 'ele'), T('A', 'a'), T('Ñ', 'eñe')],
        voz='Tu primer showcase, en la sala del barrio. Entran en escena los anulares y los meñiques. Con ellos dominas toda la fila central, que es tu marca en el escenario. Después de cada paso, los dedos vuelven a su marca. Teclas nuevas: ese, ele, a y eñe.'),
    'm3': dict(titulo='Concierto en Madrid', antetitulo='PARADA 3 DE LA GIRA', rival='Las Cometas', teclas=[T('G', 'ge'), T('H', 'hache'), T('E', 'e'), T('I', 'i')],
        voz='Empieza la gira por España, y la primera parada es Madrid. Los índices se estiran hacia el centro y los dedos corazón suben a la fila de arriba. Con dos vocales más, ya podemos cantar palabras de verdad. Teclas nuevas: ge, hache, e, i.'),
    'm4': dict(titulo='Festival de verano', antetitulo='PARADA 4 DE LA GIRA', rival='Grupo Eclipse', teclas=[T('R', 'erre'), T('U', 'u'), T('O', 'o'), T('T', 'te')],
        voz='¡Nuestro primer festival! Hoy subimos de fila. Y recuerda: no mires al teclado, mira al público, que es la pantalla. Teclas nuevas: erre, u, o y te.'),
    'm5': dict(titulo='Gira europea', antetitulo='PARADA 5 DE LA GIRA', rival='Banda Aurora', teclas=[T('N', 'ene'), T('M', 'eme'), T('C', 'ce'), T('P', 'pe')],
        voz='Nos vamos de gira por Europa: París, Berlín y Roma. Toca bajar a la fila de abajo, y el meñique derecho se estira hacia arriba. Teclas nuevas: ene, eme, ce y pe.'),
    'm6': dict(titulo='Gira por Asia', antetitulo='PARADA 6 DE LA GIRA', rival='Prisma', teclas=[T('Y', 'griega'), T('Q', 'cu'), T('W', 'doble'), T(',', 'coma'), T('.', 'punto')],
        voz='Gira por Asia, la cuna de los grandes grupos de ídolos. Aquí el público se sabe cada coreografía, así que la precisión es tu mejor arma. Aprendemos tres letras y dos pausas de la partitura. Teclas nuevas: i griega, cu, uve doble, coma y punto.'),
    'm7': dict(titulo='Gira por América', antetitulo='PARADA 7 DE LA GIRA', rival='Vértigo', teclas=[T('V', 'uve'), T('B', 'be'), T('X', 'equis'), T('Z', 'zeta')],
        voz='¡Gira por América! Solo faltan cuatro letras para completar el abecedario. Cuando las domines, no habrá letra de canción que se te resista. Teclas nuevas: uve, be, equis y zeta.'),
    'm8': dict(titulo='Festival internacional', antetitulo='PARADA 8 DE LA GIRA', rival='Supernova', teclas=[T('Mayús', 'mayusculas')],
        voz='El festival internacional, con grupos de todo el mundo. Hoy ensayamos las mayúsculas, y el truco es de equipo. Si la letra es de la mano derecha, el meñique izquierdo mantiene pulsada la tecla de mayúsculas. Y al revés. Los nombres de las ciudades, siempre con mayúscula.'),
    'm9': dict(titulo='Gira mundial de estadios', antetitulo='PARADA 9 DE LA GIRA', rival='Polaris', teclas=[T('Tilde', 'tilde')],
        voz='¡La gira mundial de estadios! En español, las tildes son como las notas altas: sin ellas, la canción no suena bien. Primero pulsas la tecla de la tilde con el meñique derecho, y después la vocal. Canción, corazón, emoción.'),
    'm10': dict(titulo='El gran concierto final', antetitulo='PARADA 10 DE LA GIRA', rival='Las Leyendas del Pop', cierre='¡A brillar!',
        voz='Ha llegado la noche del gran concierto final, frente a Las Leyendas del Pop. Ya conoces todo el teclado, así que ahora toca actuar con cabeza: ritmo constante y sin mirar. Si brillas y superas la prueba final, el diploma es tuyo.'),
    'escuela': dict(titulo='Escuela de teclado', antetitulo='LAS TECLAS ESPECIALES', teclas=[T('Intro', 'intro'), T('Espacio', 'espacio'), T('Borrar', 'borrar'), T('Flechas', 'flechas')],
        voz='Antes de la gira, pasa por la escuela de teclado. Aquí aprendes las teclas especiales: la de intro, para confirmar; la barra de espacio; las de borrar; y las flechas, para moverte. También los números, los signos y los atajos de los profesionales: copiar, pegar y deshacer. ¡Vamos allá!'),
    'campeon': dict(titulo='¡Gira completada!', antetitulo='FIN DE LA GIRA', cierre='¡Enhorabuena!',
        voz='¡Lo has conseguido! Has completado la gira mundial, y ya escribes con los diez dedos sin mirar el teclado. Estoy muy orgullosa de ti. El diploma es tuyo: te lo has ganado tecla a tecla.'),
}
# Las mismas frases que MUSICA.mister en temas.js, en el mismo orden: voz/musica/<clave>-<n>.mp3
FRASES_MUSICA = {
    'bien': ['¡Ovación!', '¡Así se actúa!', '¡Qué actuación tan buena!'],
    'perfecto': ['¡Actuación perfecta! Ni un solo fallo.', '¡Eso es de estrella mundial!'],
    'animo': ['Casi. Respira, coloca los dedos y repetimos.', 'Los fallos también son ensayo. ¡Otra vez!', 'Más despacio y sin mirar: primero precisión, luego velocidad.'],
    'derrota': ['Hoy el público eligió al grupo rival, pero ya le hemos visto el truco.', 'Se nos escapó por poco. En la revancha vamos más seguros.'],
}
MUSICA = '--musica' in sys.argv
if MUSICA:
    VOZ, CHARLAS, FRASES = VOZ_MUSICA, CHARLAS_MUSICA, FRASES_MUSICA
SUB = 'musica/' if MUSICA else ''
TEMA = 'musica' if MUSICA else 'futbol'


def correr(*cmd, **kw):
    subprocess.run([str(c) for c in cmd], check=True, **kw)


def video(ident):
    c = CHARLAS[ident]
    datos = {'modulo': 'teclagol', 'idioma': 'es', 'sufijo': f'{TEMA}-{ident}' if MUSICA else ident, 'voz': VOZ, 'tema': TEMA,
             'titulo': c['titulo'], 'antetitulo': c.get('antetitulo', ''), 'rival': c.get('rival', ''),
             'teclas': c.get('teclas', []), 'cierre': c.get('cierre', ''),
             'escenas': [{'tipo': 'charla', 'imagen': f'edades/mecanografia/arte/{SUB}{ident}.png', 'voz': c['voz'],
                          'retardoVoz': 0.9, 'respiro': 1.6}]}
    js = AQUI / f'{SUB.replace("/", "-")}{ident}.json'
    js.write_text(json.dumps(datos, ensure_ascii=False, indent=1), encoding='utf-8')
    correr(sys.executable, ANUNCIOS / 'preparar.py', js)
    borrador = '-borrador' if os.environ.get('BORRADOR') == '1' else ''
    build = AQUI / f'build-es-{datos["sufijo"]}{borrador}'
    comun = ['--props=' + str(build / 'props.json'), '--public-dir=' + str(build), '--log=warn']
    if os.environ.get('FOTOGRAMA'):
        for f in os.environ['FOTOGRAMA'].split():
            correr('npx', 'remotion', 'still', 'src/entrada-teclagol.js', 'Teclagol', AQUI / f'prueba-{ident}-{f}.png', f'--frame={f}', *comun,
                   cwd=ANUNCIOS, shell=os.name == 'nt')
        return
    bruto = AQUI / f'{datos["sufijo"]}-bruto.mp4'
    # concurrency 2: la RAM del anfitrión es el recurso escaso (infra.md)
    correr('npx', 'remotion', 'render', 'src/entrada-teclagol.js', 'Teclagol', bruto, '--concurrency=2', '--crf=25', *comun,
           cwd=ANUNCIOS, shell=os.name == 'nt')
    destino = JUEGO / 'video' / f'{SUB}{ident}{borrador}.mp4'
    destino.parent.mkdir(parents=True, exist_ok=True)
    # Volumen parejo entre vídeos (-16 LUFS), sin metadatos y con el índice delante para que empiece sin descargar entero
    correr('ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', bruto, '-c:v', 'copy', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
           '-c:a', 'aac', '-b:a', '128k', '-map_metadata', '-1', '-movflags', '+faststart', destino)
    bruto.unlink()
    print('Hecho:', destino, f'{destino.stat().st_size / 1e6:.1f} MB')


def voces():
    sys.path.insert(0, str(ANUNCIOS))
    import preparar
    salida = JUEGO / 'voz' / SUB
    salida.mkdir(parents=True, exist_ok=True)
    for clave, frases in FRASES.items():
        for n, texto in enumerate(frases, 1):
            mp3 = salida / f'{clave}-{n}.mp3'
            if mp3.exists():
                continue
            bruto = AQUI / 'cache-voz' / f'frase-{TEMA}-{clave}-{n}.mp3' if MUSICA else AQUI / 'cache-voz' / f'frase-{clave}-{n}.mp3'
            bruto.parent.mkdir(exist_ok=True)
            print('Locutando', clave, n, texto)
            preparar.locutar_elevenlabs(texto, VOZ, bruto)
            correr('ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', bruto, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
                   '-b:a', '96k', '-map_metadata', '-1', mp3)


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if '--voces' in sys.argv:
        voces()
    else:
        for ident in (args or [i for i in CHARLAS if not (JUEGO / 'video' / f'{SUB}{i}.mp4').exists()]):
            video(ident)
        if not args and not os.environ.get('BORRADOR') and not os.environ.get('FOTOGRAMA'):
            voces()
