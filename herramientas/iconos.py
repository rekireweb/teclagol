"""Genera con Gemini los objetos realistas de Teclagol y los recorta con el limpiador de fondos de Rekire.

Uso: python herramientas/iconos.py [grupo|nombre ...]   (sin argumentos: todo lo que falte)
Grupos: tienda, iconos, trofeos, vitrina, vitrina-musica, cromos, mister, musica, cromos-musica, coach,
        rock, vitrina-rock, cromos-rock, coach-rock.
Otra clave: GEMINI_CREDENCIAL=<inicio de su línea en shared/credenciales-extra.tsv>.
Claves: Gemini en C:/IAS/shared/gemini-api-key.txt y la del limpiador en shared/credenciales-extra.tsv.
Nada de eso va al repositorio ni al hosting: solo las imágenes resultantes.
"""

import base64
import io
import json
import sys
import urllib.error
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

# Vitrina (grupo vitrina / vitrina-musica): un premio distinto por trofeo; img/trofeos/v-<id>.webp y img/musica/trofeos/v-<id>.webp
PREMIO = TROFEO + "museum-quality collectible award, rich materials, dramatic studio rim light, slight three-quarter view: "
for id_, d in {
    "debut": "a small bronze medal with a green ribbon, a tiny football jersey in relief on the medal",
    "m10": "a polished silver star-shaped medal hanging from a green and white striped ribbon",
    "m30": "a golden shield-shaped trophy with a brick wall pattern in relief, standing on a dark wooden base",
    "est15": "a silver soccer ball trophy on a black glossy base",
    "est60": "a shining golden soccer ball trophy on a white marble base with gold trim",
    "racha3": "a bronze cup trophy with a small sculpted flame on top",
    "racha7": "a golden torch trophy with an orange and red glass flame, on a black base",
    "limpio": "a clear crystal glass trophy shaped like a football goal frame with a net, on a silver base",
    "combo40": "a silver lightning bolt trophy on a black base",
    "combo100": "a golden trophy shaped like a swirling tornado spiral, on a black marble base",
    "v60": "a bronze trophy of a football boot with small wings",
    "v120": "a silver rocket-shaped trophy taking off from a round base",
    "v200": "a golden comet trophy with a long flowing golden tail, on a dark base",
    "pen": "a golden miniature football goal with a fine net and a tiny ball inside, on a wooden base",
    "paradas": "a pair of golden goalkeeper gloves on a black pedestal",
    "goleada": "a tall silver cup with five small golden soccer balls around its base",
    "base": "a golden trophy shaped like a row of blank computer keyboard keys on a wooden base",
    "abc": "a golden tower of stacked blank keyboard keys, trophy on a black base",
    "album10": "a bronze trophy shaped like an open sticker album",
    "album27": "a thick closed collector album with gold leaf corners on a small display stand",
    "oro5": "five shining gold trading cards fanned out on a black acrylic stand, blank faces",
    "escuela1": "a bronze graduation cap trophy on a small base",
    "escuela5": "a single big silver blank keyboard key trophy on a base",
    "escuela10": "a golden computer keyboard trophy with a golden graduation cap on top",
    "arcade1": "a bronze retro arcade joystick trophy on a base",
    "fiebre": "a red and gold cup trophy wrapped in sculpted metal flames",
    "regate30": "a silver trophy of a ball curving around a training cone, on a base",
    "oros": "three golden medals with ribbons hanging from a small black display stand",
    "diploma": "a rolled parchment diploma tied with a gold ribbon and a red wax seal, on a wooden stand",
}.items():
    encargo("vitrina", f"vitrina-{id_}", IMG / "trofeos" / f"v-{id_}.webp", "1:1", PREMIO + d + ".")
for id_, d in {
    "debut": "a small bronze medal with a purple ribbon, a tiny microphone in relief on the medal",
    "m10": "a polished silver star-shaped medal hanging from a purple and pink striped ribbon",
    "m30": "a golden trophy shaped like a classical column holding a microphone, on a dark base",
    "est15": "a framed silver vinyl record award, blank label, purple velvet background inside the frame",
    "est60": "a framed shining gold vinyl record award, blank label, black velvet background inside the frame",
    "limpio": "a clear crystal tuning fork trophy on a silver base",
    "combo40": "a silver lightning bolt trophy with pink neon accents on a black base",
    "combo100": "a golden trophy of a dancer silhouette spinning inside a spiral, on a black marble base",
    "v60": "a bronze trophy of a musical note with small wings",
    "v120": "a silver metronome trophy on a black base",
    "v200": "a golden comet trophy with a long tail of golden music notes, on a dark base",
    "pen": "a golden vintage stage microphone trophy on a black base",
    "paradas": "a golden ear-shaped trophy with small golden music notes around it, on a base",
    "goleada": "a tall silver cup with five small golden stars around its base and pink confetti details",
    "abc": "a golden tower of stacked blank keyboard keys with a tiny microphone on top",
    "album10": "a bronze trophy shaped like an open photo card binder",
    "album27": "a thick closed purple velvet photo card album with gold corners on a display stand",
    "oro5": "five shining gold photo cards fanned out on a black acrylic stand, blank faces",
    "arcade1": "a bronze retro arcade joystick trophy with pink neon buttons",
    "regate30": "a silver karaoke microphone trophy with a swirl of sound waves, on a base",
    "diploma": "a rolled parchment diploma tied with a purple ribbon and a gold wax seal, on a wooden stand",
}.items():
    encargo("vitrina-musica", f"vitrina-musica-{id_}", IMG / "musica" / "trofeos" / f"v-{id_}.webp", "1:1", PREMIO + d + ".")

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

# ---------- Temática de música: academia de ídolos (todo ficticio: ni artistas, ni grupos, ni marcas reales) ----------
MUSICA = IMG / "musica"
LOOK = (FOTO + "A single fictional pop idol stage outfit on an invisible ghost mannequin, front view, full upper body "
        "and trousers or skirt visible, fashion catalogue style, no face, no person. Outfit: ")
MICRO = FOTO + "A single microphone, slight three-quarter view, premium product shot: "
for id_, d in {
    "chandal": "a comfy dance practice outfit: plain black oversized hoodie and black joggers",
    "sudadera": "a pastel lilac academy hoodie and white joggers, sporty and cute",
    "oversize": "an oversized white t-shirt with a plain red overshirt and loose jeans, streetwear",
    "vaquera": "a denim jacket over a white top with light blue jeans, casual pop style",
    "lentejuelas": "a sparkling silver sequin jacket over a black top and black trousers, stage glam",
    "blanco": "an elegant all-white stage suit with subtle silver embroidery",
    "neon": "a futuristic outfit with glowing neon pink and cyan piping, black base, techno pop",
    "colegial": "a pop school-uniform style stage outfit: navy blazer, plaid pleated skirt, white shirt, tie",
    "cuero": "a black leather jacket with silver studs, black jeans and chain belt, rock pop",
    "pastel": "a soft pastel outfit: mint cropped jacket, pink pleated trousers, dreamy pop",
    "estrella": "a dramatic midnight blue stage cape with tiny embroidered stars over a shimmering bodysuit",
    "dorado": "a luxurious golden gala stage suit with metallic shine, special limited edition",
}.items():
    encargo("musica", f"look-{id_}", MUSICA / "tienda" / f"look-{id_}.webp", "1:1", LOOK + d + ".")
for id_, d in {
    "clasico": "a classic black handheld vocal microphone with silver mesh grille",
    "diadema": "a slim headset microphone for dancers, skin-tone thin boom, displayed on a small stand",
    "dorado": "a shiny polished gold handheld microphone",
    "brillantes": "a handheld microphone completely covered in sparkling rhinestones",
    "vintage": "a chrome vintage studio microphone with retro grille on a small stand",
    "neon": "a futuristic translucent microphone glowing with neon pink and cyan light",
}.items():
    encargo("musica", f"micro-{id_}", MUSICA / "tienda" / f"micro-{id_}.webp", "1:1", MICRO + d + ".")
for id_, d in {
    "voz": "a pair of modern studio headphones next to a glass of water with lemon",
    "nota": "a golden handheld microphone with a sparkle of light",
    "coreo": "a pair of white dance sneakers with pink laces, dynamic",
    "lluvia": "three shiny 3D musical notes floating, glossy violet and pink",
    "clase": "a small in-ear stage monitor earpiece with a coiled cable on a black case",
    "batalla": "two microphones crossed like swords with sparks between them",
    "debut": "a golden concert VIP ticket with a star, glossy",
    "libre": "a portable speaker with glowing sound waves",
    "album": "an open photocard binder album with colourful blank glossy cards in sleeves",
    "vitrina": "a shiny golden music award statuette shaped like a star on a black base",
    "tienda": "a premium shopping bag with a sparkly sequin jacket peeking out",
    "sobre": "a sealed holographic foil photocard pack, violet and pink, glowing edges",
    "karaoke": "a retro karaoke microphone with a small glowing screen showing colourful bars",
    "escenario": "a miniature concert stage model with tiny spotlights and an LED screen",
    "mesa": "a compact professional audio mixing desk with glowing faders",
    "fama": "a golden stopwatch with a star on it",
    "carrera": "a lightstick glowing pink with motion streaks",
    "jurado": "a big shiny round red talent show buzzer button",
    "focos": "a stage moving-head spotlight fixture with a bright beam",
    "pantalla": "a big LED video wall panel glowing with abstract colour",
    "altavoz": "a large black concert loudspeaker stack",
    "humo": "a stage fog machine puffing white smoke",
    "confeti": "a stage confetti cannon shooting colourful confetti",
    "bateria": "a shiny modern drum kit",
    "teclado": "a modern stage synthesizer keyboard on a stand",
    "laser": "a stage laser projector emitting green and violet laser beams",
    "espejos": "a sparkling disco mirror ball",
    "fuego": "a stage flame effect machine shooting a tall flame",
    "pasarela": "a short glossy illuminated stage catwalk platform with light strips",
    "pie": "a microphone on a chrome stand, centre stage",
}.items():
    encargo("musica", f"im-{id_}", MUSICA / "iconos" / f"{id_}.webp", "1:1", OBJETO + d + ".")

IDOLAS = set("acegilmnñoruwxyz")
PAPELES = ["lead vocalist", "rapper", "main dancer", "visual", "leader", "youngest member"]
ESTILOS = ["sparkly silver stage jacket", "pastel streetwear outfit", "black and neon stage outfit", "white elegant stage outfit",
           "colourful oversized jacket", "denim and glitter outfit"]
PELO = ["black hair", "pink dyed hair", "brown wavy hair", "platinum blonde hair", "blue dyed hair", "curly dark hair",
        "red dyed hair", "silver hair", "long straight black hair"]
for i, k in enumerate("abcdefghijklmnñopqrstuvwxyz"):
    quien = "young woman" if k in IDOLAS else "young man"
    encargo("cromos-musica", f"idolo-{k}", MUSICA / "cromos" / f"{'enye' if k == 'ñ' else k}.webp", "3:4",
            f"Photorealistic head-and-shoulders portrait of a fictional pop idol singer, a {quien} aged about 21, "
            f"{PIELES[i % 6]}, {PELO[i % 9]}, {PAPELES[i % 6]}, bright confident smile, wearing a {ESTILOS[i % 6]}, "
            "glossy concert lighting with pink and violet stage bokeh behind, photocard style, full-bleed photo with no "
            "border and no frame, no text, no logos, not a real person, not a real celebrity.", recortar=False)

encargo("coach", "coach", MUSICA / "coach.webp", "1:1",
        "Photorealistic portrait of a friendly fictional vocal and dance coach, a Spanish woman in her forties, dark hair "
        "in a stylish bun, warm big smile, small hoop earrings, black stage jacket with a headset microphone, blurred "
        "concert stage with violet lights behind, head and shoulders, cinematic light, not a real person, no text, no logos.",
        recortar=False)

encargo("mister", "mister", IMG / "mister.webp", "1:1",
        "Photorealistic portrait of a friendly fictional football coach in his sixties, short grey hair and grey "
        "beard, round glasses, warm big smile, dark green tracksuit jacket, blurred stadium at dusk behind, "
        "head and shoulders, cinematic light, not a real person, no text, no logos.", recortar=False)


# Los premios de música que faltaban (antes caían en los del fútbol)
for id_, d in {
    "base": "a golden trophy shaped like a row of blank piano-style keyboard keys with a small music note on top, wooden base",
    "racha3": "a bronze cup trophy with a small sculpted flame shaped like a music note on top",
    "racha7": "a golden torch trophy with a pink and violet glass flame, on a black base",
    "fiebre": "a pink and gold cup trophy wrapped in sculpted metal flames and tiny stars",
    "oros": "three golden medals with purple ribbons hanging from a small black display stand",
    "escuela1": "a bronze graduation cap trophy with a tiny microphone, on a small base",
    "escuela5": "a single big silver blank keyboard key trophy with a pink glow, on a base",
    "escuela10": "a golden computer keyboard trophy with a golden graduation cap and a music note on top",
}.items():
    encargo("vitrina-musica", f"vitrina-musica-{id_}", IMG / "musica" / "trofeos" / f"v-{id_}.webp", "1:1", PREMIO + d + ".")

# ---------- Temática de rock en español (banda, gira y local de ensayo; todo ficticio: ni grupos, ni músicos, ni marcas) ----------
ROCK = IMG / "rock"
LOOK_ROCK = (FOTO + "A single fictional rock musician stage outfit on an invisible ghost mannequin, front view, full upper body "
             "and trousers visible, fashion catalogue style, no face, no person, no band names, no printed text. Outfit: ")
GUITARRA = (FOTO + "A single fictional electric or acoustic guitar standing upright, whole instrument visible, front view, "
            "premium product shot, no brand name on the headstock, no logo: ")
for id_, d in {
    "basica": "a plain black t-shirt with dark blue jeans and a studded belt",
    "cuadros": "a red and black plaid flannel shirt open over a grey t-shirt, ripped jeans",
    "chaleco": "a sleeveless faded denim vest with blank round patches (no text) over a white t-shirt, black jeans",
    "sudadera": "a black hoodie with a blank red lightning bolt print and black cargo trousers",
    "cuero": "a classic black leather biker jacket with silver zips over a white t-shirt and black jeans",
    "tachuelas": "a black denim vest covered in silver studs and spikes over a black shirt, leather trousers",
    "militar": "a red military marching band style jacket with golden buttons and braid, black trousers",
    "terciopelo": "a deep burgundy velvet blazer over a black shirt with a loose scarf, slim black trousers",
    "flecos": "a brown suede jacket with long fringes, white shirt and flared jeans, seventies rock",
    "serpiente": "a shiny silver snakeskin pattern shirt with black leather trousers, glam rock",
    "llamas": "a black leather jacket with bright embroidered orange and red flames on the sleeves and back",
    "dorado": "a luxurious metallic gold leather jacket with black trim and gold trousers, special limited edition",
}.items():
    encargo("rock", f"rock-look-{id_}", ROCK / "tienda" / f"look-{id_}.webp", "1:1", LOOK_ROCK + d + ".")
for id_, d in {
    "acustica": "a natural wood acoustic guitar with a round sound hole",
    "roja": "a glossy cherry red solid-body electric guitar with a white pickguard",
    "bajo": "a four-string electric bass guitar with a metallic blue finish and long neck",
    "doble": "a dramatic double-neck electric guitar with a black finish and chrome hardware",
    "llamas": "a black electric guitar with bright hand-painted orange and yellow flames on the body",
    "dorada": "a shining polished gold electric guitar with black details, special limited edition",
}.items():
    encargo("rock", f"rock-guitarra-{id_}", ROCK / "tienda" / f"guitarra-{id_}.webp", "1:1", GUITARRA + d + ".")
for id_, d in {
    "voz": "a vintage chrome rock microphone on a stand with a coiled black cable",
    "nota": "a big shiny golden guitar pick with a sparkle of light",
    "riff": "a red electric guitar lying at an angle with a small spark of electricity on the strings",
    "lluvia": "five colourful glossy guitar picks floating in the air",
    "clase": "a small vintage guitar practice amplifier with a cream grille and black knobs",
    "batalla": "two electric guitars crossed like swords with electric sparks between them",
    "debut": "a golden rock concert VIP ticket with a lightning bolt, glossy, blank of text",
    "libre": "a guitar amplifier with glowing sound waves coming out of the speaker",
    "album": "an open black trading card binder with colourful blank glossy cards in sleeves and a guitar pick",
    "vitrina": "a shiny golden guitar award statuette on a black base",
    "tienda": "a black premium shopping bag with a leather jacket sleeve peeking out",
    "sobre": "a sealed holographic foil trading card pack, black and fiery red, with a lightning bolt, glowing edges",
    "karaoke": "a classic rock vocal microphone with a long black cable and tiny electric sparks",
    "fama": "a golden stopwatch with a lightning bolt on it",
    "carrera": "a guitar pick with orange fire motion streaks, dynamic",
    "escenario": "a miniature rock concert stage model with a wall of tiny amplifiers, a drum kit and red spotlights",
}.items():
    encargo("rock", f"rock-im-{id_}", ROCK / "iconos" / f"{id_}.webp", "1:1", OBJETO + d + ".")
for id_, d in {
    "debut": "a small bronze medal with a black ribbon, a tiny electric guitar in relief on the medal",
    "m10": "a polished silver star-shaped medal hanging from a black and red striped ribbon",
    "m30": "a golden trophy shaped like a stack of guitar amplifiers, on a dark base",
    "est15": "a framed silver vinyl record award, blank label, black velvet background inside the frame",
    "est60": "a framed shining gold vinyl record award, blank label, red velvet background inside the frame",
    "racha3": "a bronze cup trophy with a small sculpted flame on top",
    "racha7": "a golden torch trophy with a red and orange glass flame, on a black base",
    "limpio": "a clear crystal guitar pick trophy on a silver base",
    "combo40": "a silver lightning bolt trophy with red accents on a black base",
    "combo100": "a golden trophy of a guitar neck rising out of a spiral of flames, on a black marble base",
    "v60": "a bronze trophy of a guitar pick with small wings",
    "v120": "a silver metronome trophy with a lightning bolt pendulum, on a black base",
    "v200": "a golden comet trophy with a long tail of tiny golden guitar picks, on a dark base",
    "pen": "a golden vintage rock microphone trophy on a black base",
    "paradas": "a golden ear-shaped trophy with small golden guitar picks around it, on a base",
    "goleada": "a tall silver cup with five small golden lightning bolts around its base",
    "base": "a golden trophy shaped like a row of blank keyboard keys with a tiny electric guitar on top, wooden base",
    "abc": "a golden tower of stacked blank keyboard keys with a tiny guitar on top",
    "album10": "a bronze trophy shaped like an open trading card binder",
    "album27": "a thick closed black leather card album with silver studs and corners on a display stand",
    "oro5": "five shining gold trading cards fanned out on a black acrylic stand, blank faces",
    "escuela1": "a bronze graduation cap trophy with a tiny guitar pick, on a small base",
    "escuela5": "a single big silver blank keyboard key trophy with a red glow, on a base",
    "escuela10": "a golden computer keyboard trophy with a golden graduation cap and a lightning bolt on top",
    "arcade1": "a bronze retro arcade joystick trophy with red buttons",
    "fiebre": "a red and gold cup trophy wrapped in sculpted metal flames",
    "regate30": "a silver rock microphone trophy with a swirl of sound waves, on a base",
    "oros": "three golden medals with black ribbons hanging from a small black display stand",
    "diploma": "a rolled parchment diploma tied with a red ribbon and a black wax seal with a lightning bolt, on a wooden stand",
}.items():
    encargo("vitrina-rock", f"vitrina-rock-{id_}", ROCK / "trofeos" / f"v-{id_}.webp", "1:1", PREMIO + d + ".")

ROQUERAS = set("begilnortuvxz")
PAPELES_ROCK = ["lead singer", "lead guitarist", "bass player", "drummer holding drumsticks", "keyboard player", "rhythm guitarist"]
ESTILOS_ROCK = ["black leather jacket", "plaid flannel shirt", "denim vest over a black t-shirt", "plain band-style black t-shirt without print",
                "burgundy velvet jacket", "studded black vest"]
PELO_ROCK = ["long black hair", "messy brown hair", "red dyed hair", "short blond hair", "long curly dark hair", "shaved sides with a dark quiff",
             "purple dyed hair", "long wavy blond hair", "black hair with a fringe"]
for i, k in enumerate("abcdefghijklmnñopqrstuvwxyz"):
    quien = "young woman" if k in ROQUERAS else "young man"
    encargo("cromos-rock", f"roquero-{k}", ROCK / "cromos" / f"{'enye' if k == 'ñ' else k}.webp", "3:4",
            f"Photorealistic head-and-shoulders portrait of a fictional rock musician, a {quien} aged about 23, "
            f"{PIELES[i % 6]}, {PELO_ROCK[i % 9]}, {PAPELES_ROCK[i % 6]}, cheerful confident smile, wearing a {ESTILOS_ROCK[i % 6]}, "
            "warm red and amber concert lighting with smoky stage bokeh behind, trading card style, full-bleed photo with no "
            "border and no frame, no text, no logos, not a real person, not a real celebrity.", recortar=False)

encargo("coach-rock", "coach-rock", ROCK / "coach.webp", "1:1",
        "Photorealistic portrait of a friendly fictional veteran rock guitarist and music teacher, a Spanish man in his fifties, "
        "long grey hair tied back, short grey stubble, warm big smile, black leather jacket over a plain dark t-shirt, guitar "
        "strap over his shoulder, strongly blurred rehearsal room with plain unbranded amplifiers (no logos, no lettering anywhere) and warm red lights behind, head and shoulders, "
        "cinematic light, not a real person, no text, no logos.", recortar=False)


def clave_gemini():
    """La de shared/gemini-api-key.txt o, con GEMINI_CREDENCIAL=<inicio de la línea>, otra de credenciales-extra.tsv."""
    nombre = __import__("os").environ.get("GEMINI_CREDENCIAL")
    if nombre:
        return next(l.split("\t")[2].strip() for l in (SHARED / "credenciales-extra.tsv").read_text(encoding="utf-8").splitlines()
                    if l.startswith(nombre))
    return next(l.strip() for l in (SHARED / "gemini-api-key.txt").read_text(encoding="utf-8").splitlines()
                if l.strip() and not l.startswith("#"))


def gemini(prompt, aspecto):
    k = clave_gemini()
    cuerpo = {"contents": [{"parts": [{"text": prompt}]}],
              "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": aspecto}}}
    pet = urllib.request.Request(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image:generateContent",
        json.dumps(cuerpo).encode(), {"Content-Type": "application/json", "x-goog-api-key": k})
    for intento in range(8):
        try:
            with urllib.request.urlopen(pet, timeout=300) as r:
                resp = json.load(r)
            break
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 503) or intento == 7:
                raise
            time.sleep(45 + intento * 15)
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
    with ThreadPoolExecutor(3) as pool:
        for linea in pool.map(hacer, nombres):
            print(linea, flush=True)
