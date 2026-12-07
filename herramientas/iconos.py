"""Genera con Gemini los objetos realistas de Teclagol y los recorta con el limpiador de fondos de Rekire.

Uso: python herramientas/iconos.py [grupo|nombre ...]   (sin argumentos: todo lo que falte)
Grupos: tienda, iconos, trofeos, cromos, mister.
Claves: Gemini en C:/IAS/shared/gemini-api-key.txt y la del limpiador en shared/credenciales-extra.tsv.
Nada de eso va al repositorio ni al hosting: solo las imágenes resultantes.
"""

import base64
import io
import json
import sys
import urllib.request
import uuid
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
BRUTO = RAIZ / "video-fuente" / "iconos-bruto"
IMG = RAIZ / "img"
SHARED = Path("C:/IAS/shared")

FOTO = ("Photorealistic studio product photograph, soft professional lighting, sharp focus, high detail, "
        "isolated on a plain pure white background, centred, whole object visible with margin around it. "
        "No text, no letters, no numbers, no logos, no brand marks, no watermark. ")
CAMISETA = (FOTO + "A fictional modern football jersey, front view, short sleeves, ghost mannequin style, "
            "premium performance fabric with subtle knit texture, V-neck collar. Design: ")
BALON = FOTO + "A single perfectly round ball (a soccer ball, never an American football), slight three-quarter view. "
OBJETO = FOTO + "A single realistic object, premium 3D look like a modern sports video game menu icon: "
TROFEO = FOTO + "A single sports award, realistic metal and materials, no engraving text: "

ENCARGOS = {}  # nombre -> (grupo, destino, aspecto, prompt, recortar)


def encargo(grupo, nombre, destino, aspecto, prompt, recortar=True):
    ENCARGOS[nombre] = (grupo, destino, aspecto, prompt, recortar)


for id_, d in {
    "verde": "solid grass green with thin white trim on collar and sleeves",
    "roja": "solid bright red with thin white trim on collar and sleeves",
    "azul": "solid royal blue with thin white trim on collar and sleeves",
    "amarilla": "solid sunflower yellow with navy blue trim on collar and sleeves",
    "rayas": "wide vertical red and white stripes, red sleeves",
    "blaugrana": "vertical dark navy blue and deep maroon stripes of equal width",
    "blanquiazul": "vertical white and sky blue stripes, white sleeves",
    "franja": "white with one wide red diagonal sash from right shoulder to left hip",
    "noche": "matte black with one wide yellow diagonal sash from right shoulder to left hip",
    "aros": "horizontal green and white hoops, green sleeves",
    "oro": "luxurious metallic gold fabric with black trim, special limited edition shine",
    # Inspiradas en los colores de equipos de la liga española: diseño original, sin escudo, nombre ni patrocinador
    "blancoro": "pure white with thin elegant gold trim on collar and sleeve cuffs, original generic design",
    "blancaroja": "white with a red collar and red sleeve cuffs and a thin red stripe down each side, original generic design",
    "naranja": "white with black collar and a thin orange and black band across the chest, original generic design",
    "verdirayas": "vertical green and white stripes of equal width, green collar, original generic design",
    "txuri": "wide vertical royal blue and white stripes, blue collar, original generic design",
    "celeste": "solid sky blue with thin white trim, original generic design",
    "rojamarino": "solid deep red with navy blue collar and navy sleeve cuffs, original generic design",
    "marino": "solid dark navy blue with thin light blue trim, original generic design",
    "rojinegra": "deep red top half fading into black lower half with a thin black collar, original generic design",
    "violeta": "vertical violet purple and white stripes, purple collar, original generic design",
    "bandaverde": "white with one wide horizontal green band across the chest, green collar, original generic design",
}.items():
    encargo("tienda", f"camiseta-{id_}", IMG / "tienda" / f"camiseta-{id_}.webp", "1:1", CAMISETA + d + ".")

for id_, d in {
    "clasico": "A modern official-style match soccer, white with dark grey and black curved panel graphics.",
    "voley": "A beach volleyball with white, yellow and blue curved panels, slightly sandy.",
    "luna": "A soccer whose surface is the realistic grey cratered surface of the full moon, faint silver glow.",
    "sandia": "A soccer made to look like a watermelon: glossy green rind with dark green stripes.",
    "basket": "An orange pebbled basketball with black seams.",
    "fuego": "A round soccer ball with classic panels wrapped in bright realistic flames and sparks, fiery orange glow.",
}.items():
    encargo("tienda", f"balon-{id_}", IMG / "tienda" / f"balon-{id_}.webp", "1:1", BALON + d)

for id_, d in {
    "libre": "an orange training cone with a soccer next to it on a small round patch of grass",
    "album": "an open soccer sticker album with colourful blank player cards, slightly angled",
    "vitrina": "a shiny golden soccer trophy cup with two handles on a black base",
    "tienda": "a premium shopping bag with a folded green football shirt peeking out",
    "progreso": "a modern tablet showing a glowing green rising line chart",
    "ajustes": "a brushed steel gear cog with a soft green glow accent",
    "arcade": "a modern game controller next to a soccer",
    "escuela": "a sleek modern computer keyboard with glowing green keys, three-quarter view",
    "calentamiento": "a pair of modern bright green soccer boots",
    "penaltis": "a soccer resting on a white penalty spot painted on a small patch of grass",
    "rondo": "three soccers arranged in a triangle on a small patch of grass with chalk arrows between them",
    "portero": "a pair of modern goalkeeper gloves, green and black",
    "adaptado": "an archery-style red and white target with a soccer in the bullseye",
    "partido": "a soccer and a referee whistle on a small patch of grass",
    "examen": "a rolled diploma scroll tied with a green ribbon and a gold seal",
    "sobre": "a sealed shiny foil card pack, emerald green and gold, glowing edges",
    "var": "a referee monitor screen on a stand showing a blurred replay, pitch side",
    "contra": "a soccer with speed motion streaks, dynamic",
}.items():
    encargo("iconos", f"icono-{id_}", IMG / "iconos" / f"{id_}.webp", "1:1", OBJETO + d + ".")

for n, d in enumerate([
    "a small bronze medal on a green ribbon",
    "a small silver medal on a white ribbon",
    "a small simple bronze trophy cup",
    "a silver trophy cup on a wooden base",
    "a gold medal on a red ribbon",
    "a tall silver cup with ornate handles",
    "a golden star-shaped trophy on a black marble base",
    "a large golden cup with big handles",
    "a golden globe trophy held by stylised figures",
    "a huge spectacular golden cup with emerald details, the ultimate final trophy",
], 1):
    encargo("trofeos", f"trofeo-m{n}", IMG / "trofeos" / f"m{n}.webp", "1:1", TROFEO + d + ".")

MUJERES = set("acegilnortvxz")
PUESTOS = ["goalkeeper wearing a long-sleeved goalkeeper jersey", "defender", "full-back", "midfielder",
           "winger", "striker"]
PIELES = ["light skin", "olive skin", "brown skin", "dark skin", "fair skin with freckles", "tan skin"]
for i, k in enumerate("abcdefghijklmnñopqrstuvwxyz"):
    quien = "young woman" if k in MUJERES else "young man"
    encargo("cromos", f"cromo-{k}", IMG / "cromos" / f"{'enye' if k == 'ñ' else k}.webp", "3:4",
            f"Photorealistic head-and-shoulders portrait of a fictional professional football player, a {quien} "
            f"aged about 22, {PIELES[i % 6]}, {PUESTOS[i % 6]}, confident friendly smile, wearing a plain "
            "emerald green football shirt without logos, dramatic studio rim lighting, dark teal stadium bokeh "
            "background, full-bleed photo with no border and no frame, no text, not a real person.", recortar=False)

encargo("mister", "mister", IMG / "mister.webp", "1:1",
        "Photorealistic portrait of a friendly fictional football coach in his sixties, short grey hair and grey "
        "beard, round glasses, warm big smile, dark green tracksuit jacket, blurred stadium at dusk behind, "
        "head and shoulders, cinematic light, not a real person, no text, no logos.", recortar=False)


def gemini(prompt, aspecto):
    k = next(l.strip() for l in (SHARED / "gemini-api-key.txt").read_text(encoding="utf-8").splitlines()
             if l.strip() and not l.startswith("#"))
    cuerpo = {"contents": [{"parts": [{"text": prompt}]}],
              "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": aspecto}}}
    pet = urllib.request.Request(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image:generateContent",
        json.dumps(cuerpo).encode(), {"Content-Type": "application/json", "x-goog-api-key": k})
    with urllib.request.urlopen(pet, timeout=300) as r:
        resp = json.load(r)
    for parte in resp["candidates"][0]["content"]["parts"]:
        datos = parte.get("inlineData") or parte.get("inline_data")
        if datos:
            return base64.b64decode(datos["data"])
    raise RuntimeError("la respuesta no trae imagen")


CERROJO = threading.Lock()  # el limpiador no aguanta varias peticiones a la vez


def limpiar(png):
    with CERROJO:
        for intento in range(4):
            try:
                return _limpiar(png)
            except Exception:  # noqa: BLE001
                if intento == 3:
                    raise
                time.sleep(20)


def _limpiar(png):
    clave = next(l.split("\t")[2].strip() for l in (SHARED / "credenciales-extra.tsv").read_text(encoding="utf-8").splitlines()
                 if l.startswith("Limpiador de fondos - clave API pruebas"))
    lim = uuid.uuid4().hex
    campos = {"fondo": "transparente", "margen": "4", "relacion": "1:1", "lado": "640", "formato": "png", "modo": "rapido"}
    cuerpo = b"".join(f"--{lim}\r\nContent-Disposition: form-data; name=\"{a}\"\r\n\r\n{b}\r\n".encode() for a, b in campos.items())
    cuerpo += f"--{lim}\r\nContent-Disposition: form-data; name=\"imagen\"; filename=\"a.png\"\r\nContent-Type: image/png\r\n\r\n".encode()
    cuerpo += png + f"\r\n--{lim}--\r\n".encode()
    pet = urllib.request.Request("https://limpiador.test.rekire.com/v1/limpiar", cuerpo,
                                 {"Content-Type": f"multipart/form-data; boundary={lim}", "X-Api-Key": clave})
    with urllib.request.urlopen(pet, timeout=300) as r:
        return r.read()


def hacer(nombre):
    grupo, destino, aspecto, prompt, recortar = ENCARGOS[nombre]
    crudo = BRUTO / f"{nombre}.png"
    try:
        if not crudo.exists():
            crudo.write_bytes(gemini(prompt, aspecto))
        img = Image.open(crudo)
        if recortar:
            img = Image.open(io.BytesIO(limpiar(crudo.read_bytes()))).convert("RGBA")
            lado = 384
        else:
            img = img.convert("RGB")
            lado = 480
        img.thumbnail((lado, lado * 2), Image.LANCZOS)
        destino.parent.mkdir(parents=True, exist_ok=True)
        img.save(destino, "WEBP", quality=82, method=6)
        return f"{nombre} ok {destino.stat().st_size // 1024} KB"
    except Exception as e:  # noqa: BLE001 — se informa y se sigue con el resto
        return f"{nombre} ERROR {e}"


if __name__ == "__main__":
    BRUTO.mkdir(parents=True, exist_ok=True)
    pedidos = sys.argv[1:]
    nombres = [n for n, e in ENCARGOS.items() if (not pedidos and not e[1].exists()) or n in pedidos or e[0] in pedidos]
    print(len(nombres), "encargos")
    with ThreadPoolExecutor(4) as pool:
        for linea in pool.map(hacer, nombres):
            print(linea, flush=True)
