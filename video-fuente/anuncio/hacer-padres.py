"""Anuncio de Teclagol para padres: el niño tecleando el karaoke con la canción sonando y los ganchos que le hacen volver.
  python edades/mecanografia/video-fuente/anuncio/hacer-padres.py            (desde C:\\IAS; voz de ElevenLabs)
  BORRADOR=1 python .../hacer-padres.py                                       (voz gratuita, para ensayar)
Antes: node grabar-padres.js (deja clips/p-*.webm y sus marcas). Pasos: corta los clips, escribe anuncio-es-padres.json,
renderiza con shared/anuncios (solo voz) y después mezcla las canciones del juego, sincronizadas con el karaoke y
agachadas bajo la locución. Sale teclagol-padres-es.mp4."""
import json, os, subprocess, sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent; RAIZ = AQUI.parents[3]; CLIPS = AQUI / 'clips'
AUDIO = AQUI.parents[1] / 'audio'; FPS = 30; TRANSICION = 12
BORRADOR = os.environ.get('BORRADOR') == '1'
VF = 'crop=400:653:0:0,scale=600:980:flags=lanczos'


def marcas(n):
    return json.loads((CLIPS / f'{n}.json').read_text(encoding='utf-8'))


def cortar(origen, desde, dur, salida):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{desde:.3f}', '-t', f'{dur:.3f}', '-i', str(CLIPS / f'{origen}.webm'), '-an',
                    '-vf', VF, '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', '30', str(CLIPS / salida)], check=True)


# --- 1. Clips. En el karaoke se apunta por qué segundo va la canción en el primer fotograma del clip
cancion = {}
for tema, salto in (('rock', 6.0), ('musica', 7.0), ('futbol', 5.0)):
    m = marcas(f'p-{tema}'); k = m['karaoke']; desde = k['t'] + salto
    cortar(f'p-{tema}', desde, 13, f'p-{tema}-karaoke.mp4')
    cancion[tema] = (AUDIO / tema / 'canciones' / f"{k['id']}.mp3", k['seg'] + salto)
    cortar(f'p-{tema}', m['album']['t'] - 10.2, 10, f'p-{tema}-sobre.mp4')
m = marcas('p-rock-mision'); cortar('p-rock-mision', m['teclear']['t'] + 0.8, 12, 'p-rock-teclear.mp4')

# --- 2. El guion
VOZ = {'proveedor': 'elevenlabs', 'voz': 'voq0sKWDdgFI9KhF7xbO', 'modelo': 'eleven_v4', 'stability': 0.45, 'similarity': 0.8, 'speed': 1.02, 'idioma': 'es'}
movil = {'marco': 'movil', 'foco': [0.5, 0.5], 'zoom': [1, 1]}
escenas = [
    {'tipo': 'gancho', 'voz': '¿Y si fuera tu hijo quien te pide practicar mecanografía?', 'lineas': ['¿Y si te', '*pidiera él*', 'practicar?'],
     'imagen': 'clips/e-mundos.png', 'subtitulos': False},
    {'tipo': 'beneficio', 'voz': 'En Teclagol escribe la letra de las canciones mientras suenan.', 'titulo': 'Escribe lo|*que suena*',
     'video': 'clips/p-rock-karaoke.mp4', 'respiro': 3.2, **movil},
    {'tipo': 'beneficio', 'voz': 'Elige su mundo: rock, K-pop o fútbol. Cada uno con sus propias canciones.', 'titulo': 'Elige|*su mundo*',
     'video': 'clips/p-musica-karaoke.mp4', 'respiro': 2.6, **movil},
    {'tipo': 'beneficio', 'voz': 'Si no llega al final del verso, pierde una vida. Y querrá la revancha.', 'titulo': 'Querrá la|*revancha*',
     'video': 'clips/p-futbol-karaoke.mp4', 'respiro': 1.6, **movil},
    {'tipo': 'beneficio', 'voz': 'Empieza con cuatro teclas, y el teclado le marca qué dedo va en cada una.', 'titulo': 'Cada tecla,|*su dedo*',
     'video': 'clips/p-rock-teclear.mp4', **movil},
    {'tipo': 'beneficio', 'voz': 'Cada día le espera un reto nuevo, y una racha que no querrá romper.', 'titulo': 'Racha y|*reto diario*',
     'marco': 'movil', 'captura': 'clips/p-futbol-menu.png', 'foco': [0.5, 0.3], 'zoom': [1, 1.1]},
    {'tipo': 'beneficio', 'voz': 'Cada misión le da sobres de cromos. Y para abrirlos, también hay que teclear.', 'titulo': 'Sobres de|*cromos*',
     'video': 'clips/p-futbol-sobre.mp4', 'respiro': 1.0, **movil},
    {'tipo': 'beneficio', 'voz': 'Gana trofeos, sube de categoría y ahorra monedas para la tienda.', 'titulo': 'Trofeos y|*categorías*',
     'marco': 'movil', 'captura': 'clips/p-musica-trofeos.png', 'foco': [0.5, 0.4], 'zoom': [1, 1.08]},
    {'tipo': 'beneficio', 'voz': 'Y tú ves cómo mejora: su velocidad, su acierto y las teclas que más le cuestan.', 'titulo': 'Tú ves su|*progreso*',
     'marco': 'movil', 'captura': 'clips/p-rock-progreso.png', 'foco': [0.5, 0.4], 'zoom': [1, 1.08]},
    {'tipo': 'cierre', 'voz': 'Gratis y sin registro. Edades punto rekire punto com, barra mecanografía.', 'titulo': 'Gratis y|*sin registro*',
     'boton': 'edades.rekire.com/mecanografia', 'nota': 'Fútbol · K-pop · Rock · Hecho por rekire.com', 'subtitulos': False, 'respiro': 1.6},
]
guion = AQUI / 'anuncio-es-padres.json'
guion.write_text(json.dumps({'modulo': 'teclagol', 'idioma': 'es', 'sufijo': 'padres', 'formato': 'vertical', 'voz': VOZ, 'escenas': escenas},
                            ensure_ascii=False, indent=1), encoding='utf-8')

# --- 3. Render (solo voz)
if '--solo-mezcla' not in sys.argv:
    # «bash» a secas es el de WSL en este equipo: se llama al de Git
    subprocess.run(['C:/Program Files/Git/bin/bash.exe', 'shared/anuncios/hacer-anuncio.sh', str(guion).replace('\\', '/')], cwd=RAIZ, check=True)
suf = 'padres-borrador' if BORRADOR else 'padres'
mudo = AQUI / f'teclagol-anuncio-es-{suf}.mp4'
props = json.loads((AQUI / f'build-es-{suf}' / 'props.json').read_text(encoding='utf-8'))

# --- 4. La música: qué suena en cada escena y desde qué segundo
ini, t = [], 0
for i, e in enumerate(props['escenas']):
    ini.append(t / FPS); t += e['frames'] - (TRANSICION if i < len(props['escenas']) - 1 else 0)
total = t / FPS; ini.append(total)
rock, seg_rock = cancion['rock']
tramos = [  # (fichero, segundo de la canción, empieza, acaba, volumen)
    (rock, seg_rock - ini[1], 0, ini[2], 0.75),                       # gancho + karaoke de rock, seguido
    (cancion['musica'][0], cancion['musica'][1], ini[2], ini[3], 0.75),
    (cancion['futbol'][0], cancion['futbol'][1], ini[3], ini[4], 0.75),
    (AUDIO / 'rock' / 'juego.mp3', 12, ini[4], ini[5], 0.5),
    (AUDIO / 'futbol' / 'menu.mp3', 8, ini[5], ini[7], 0.5),
    (cancion['musica'][0], cancion['musica'][1] + 30, ini[7], total, 0.6),
]
assert tramos[0][1] >= 0, 'la canción de rock empezaría antes de su principio: sube el salto del karaoke de rock'
ent = ['-i', str(mudo)]; f = []
for i, (fich, seg, a, b, vol) in enumerate(tramos):
    ent += ['-i', str(fich)]; d = b - a + 0.35; ultimo = i == len(tramos) - 1
    f.append(f"[{i + 1}:a]atrim=start={seg:.3f}:duration={d:.3f},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,"
             f"afade=t=in:d=0.35,afade=t=out:st={d - (1.4 if ultimo else 0.35):.3f}:d={1.4 if ultimo else 0.35},volume={vol},"
             f"adelay={int(a * 1000)}:all=1[m{i}]")
f.append(''.join(f'[m{i}]' for i in range(len(tramos))) + f'amix=inputs={len(tramos)}:normalize=0[cama]')
f.append('[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=2[voz][llave]')
# La música se agacha sola cuando habla la locución y vuelve a subir en los respiros
f.append('[cama][llave]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=450[baja]')
f.append(f"[voz]volume={os.environ.get('VOL_VOZ', '1.5')}[v2]");  # VOL_VOZ=0 deja solo la música, para medirla
f.append(f'[baja][v2]amix=inputs=2:normalize=0,alimiter=limit=0.95,atrim=duration={total:.3f}[a]')
final = AQUI / ('teclagol-padres-es-borrador.mp4' if BORRADOR else 'teclagol-padres-es.mp4')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ent, '-filter_complex', ';'.join(f), '-map', '0:v', '-map', '[a]', '-c:v', 'copy',
                '-c:a', 'aac', '-b:a', '192k', str(final)], check=True)
print('Escenas (s):', [round(x, 2) for x in ini]); print('Hecho:', final)
