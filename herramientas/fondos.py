"""Genera con Gemini los fondos fotográficos de Teclagol (img/fondos/*.webp).

Uso: python herramientas/fondos.py [nombre ...]   (sin nombres: todos los que falten)
La clave se lee de C:/IAS/shared/gemini-api-key.txt: es del entorno de Rekire, no va en el repositorio.
"""

import base64
import io
import json
import sys
import urllib.request
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
BRUTO = RAIZ / "video-fuente" / "fondos-bruto"
SALIDA = RAIZ / "img" / "fondos"
ESTILO = ("Photorealistic, cinematic, modern sports photography, high dynamic range, crisp detail, "
          "no text, no logos, no watermarks, no recognizable real people or real clubs. ")
ESTADIO = ("Wide shot from the middle of the pitch looking at the stands of a modern football stadium. "
           "Upper half: stands, roof and floodlights, crowd as soft out-of-focus colour. Lower 45 percent: "
           "lush green grass with mowing stripes filling the frame. No goalposts, no players, empty grass. ")
FONDOS = {
    "estadio-cesped": ("16:9", ESTADIO + "Sunny afternoon, blue sky with a few clouds, warm light."),
    "estadio-noche": ("16:9", ESTADIO + "Night match, bright floodlights with gentle lens flare, dark blue sky, "
                                        "glowing atmosphere."),
    "estadio-playa": ("16:9", "Absolutely no goal, no goalposts, no nets anywhere in the image. Beach football arena on golden sand at sunset, low wooden stands with blurred spectators, "
                              "palm trees and the sea behind, orange and pink sky. Lower 45 percent: smooth flat sand, "
                              "empty. No goalposts, no players."),
    "estadio-nieve": ("16:9", ESTADIO + "Alpine stadium in winter, snow on the roof and stands, snowy mountain peaks "
                                        "behind, light snowfall, cold blue light, the grass is green and cleared."),
    "estadio-volcan": ("16:9", ESTADIO + "Epic fantasy stadium at the foot of a smoking volcano, warm orange lava glow "
                                         "in the distance, dramatic red sky, friendly adventure mood for children."),
    "tirolibre": ("16:9", "Football free kick point of view, standing on the grass about 22 metres straight in front "
                          "of an empty goal. The goal is perfectly centred and frontal, its white frame spans the middle "
                          "60 percent of the image width, crossbar at about 30 percent from the top, posts reach the "
                          "grass at about 75 percent from the top. White net, modern stadium with blurred crowd behind, "
                          "evening floodlights. No players, no goalkeeper, no ball."),
    "cesped-cenital": ("9:16", "Top-down drone photograph of a football pitch grass, perfectly overhead, uniform lush "
                               "grass with wide horizontal mowing stripes alternating light and dark green across the "
                               "whole frame. No lines, no players, no ball, even lighting."),
    "vestuario": ("16:9", "Modern football club dressing room, wooden benches, colourful generic football shirts "
                          "hanging in lockers, warm spotlights, tactics board on the wall without text, shallow depth "
                          "of field, inviting atmosphere."),
}


def clave():
    f = Path("C:/IAS/shared/gemini-api-key.txt").read_text(encoding="utf-8")
    return next(l.strip() for l in f.splitlines() if l.strip() and not l.startswith("#"))


def generar(nombre, aspecto, texto, k):
    cuerpo = {"contents": [{"parts": [{"text": ESTILO + texto}]}],
              "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": aspecto}}}
    pet = urllib.request.Request(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image:generateContent",
        json.dumps(cuerpo).encode(), {"Content-Type": "application/json", "x-goog-api-key": k})
    with urllib.request.urlopen(pet, timeout=240) as r:
        resp = json.load(r)
    for parte in resp["candidates"][0]["content"]["parts"]:
        datos = parte.get("inlineData") or parte.get("inline_data")
        if datos:
            bruto = base64.b64decode(datos["data"])
            (BRUTO / f"{nombre}.png").write_bytes(bruto)
            return Image.open(io.BytesIO(bruto)).convert("RGB")
    raise RuntimeError(f"{nombre}: la respuesta no trae imagen")


def guardar(nombre, img):
    ancho = 1080 if img.height > img.width else 1600
    img = img.resize((ancho, round(img.height * ancho / img.width)), Image.LANCZOS)
    if nombre == "cesped-cenital":  # mosaico sin costura: la imagen y su reflejo vertical, una encima de otra
        alto = img.height
        tira = Image.new("RGB", (ancho, alto * 2))
        tira.paste(img, (0, 0))
        tira.paste(img.transpose(Image.FLIP_TOP_BOTTOM), (0, alto))
        img = tira.resize((720, round(tira.height * 720 / ancho)), Image.LANCZOS)
    img.save(SALIDA / f"{nombre}.webp", "WEBP", quality=74, method=6)
    print(nombre, img.size, (SALIDA / f"{nombre}.webp").stat().st_size // 1024, "KB")


if __name__ == "__main__":
    BRUTO.mkdir(parents=True, exist_ok=True)
    SALIDA.mkdir(parents=True, exist_ok=True)
    k = clave()
    for nombre in sys.argv[1:] or [n for n in FONDOS if not (SALIDA / f"{n}.webp").exists()]:
        aspecto, texto = FONDOS[nombre]
        crudo = BRUTO / f"{nombre}.png"
        img = Image.open(crudo).convert("RGB") if crudo.exists() and len(sys.argv) == 1 else generar(nombre, aspecto, texto, k)
        guardar(nombre, img)
