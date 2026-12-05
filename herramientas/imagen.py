"""Genera una ilustración con Gemini para los vídeos y el juego de Teclagol.

    python edades/mecanografia/herramientas/imagen.py <salida.png> "<prompt>" [--ref imagen.png ...] [--formato 16:9]

La clave se lee de shared/gemini-api-key.txt en el momento; no se copia a ningún sitio ni sube al hosting.
"""
import base64
import json
import sys
import urllib.error
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[3]
MODELO = 'gemini-3-pro-image'


def main():
    args = sys.argv[1:]
    refs, formato = [], '16:9'
    while '--ref' in args:
        i = args.index('--ref'); refs.append(args[i + 1]); del args[i:i + 2]
    if '--formato' in args:
        i = args.index('--formato'); formato = args[i + 1]; del args[i:i + 2]
    salida, prompt = Path(args[0]), args[1]
    partes = [{'inlineData': {'mimeType': 'image/png', 'data': base64.b64encode(Path(r).read_bytes()).decode()}} for r in refs]
    partes.append({'text': prompt})
    cuerpo = {'contents': [{'parts': partes}],
              'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': formato}}}
    # El fichero lleva comentarios: la clave es la última línea que no empieza por #
    clave = [l.strip() for l in (RAIZ / 'shared' / 'gemini-api-key.txt').read_text(encoding='utf-8').splitlines()
             if l.strip() and not l.startswith('#')][-1]
    pet = urllib.request.Request(
        f'https://generativelanguage.googleapis.com/v1beta/models/{MODELO}:generateContent',
        data=json.dumps(cuerpo).encode(), headers={'x-goog-api-key': clave, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(pet, timeout=300) as r:
            resp = json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f'Gemini {e.code}: ' + e.read().decode('utf-8', 'replace')[:300])
    for parte in resp['candidates'][0]['content']['parts']:
        datos = parte.get('inlineData') or parte.get('inline_data')
        if datos:
            salida.parent.mkdir(parents=True, exist_ok=True)
            salida.write_bytes(base64.b64decode(datos['data']))
            print('hecho', salida)
            return
    sys.exit('Gemini no devolvió imagen: ' + json.dumps(resp)[:400])


if __name__ == '__main__':
    main()
