#!/usr/bin/env bash
# Sube Teclagol a edades.rekire.com/mecanografia (hosting `ssh edades`). Añade y sustituye, no borra.
#   bash edades/mecanografia/herramientas/subir.sh
# Solo viajan los ficheros del juego: nada de herramientas/, capturas/, arte/ ni video-fuente/.
# Antes de tocar nada deja copia del código publicado en ~/copias-teclagol/ (sin vídeos, que se regeneran)
# y comprueba api.php con php -l en una carpeta temporal: si falla, no se publica nada.
set -euo pipefail
cd "$(dirname "$0")/.."
for f in *.js; do node --check "$f"; done
LISTA="index.html padres.html estilos.css palabras.js datos.js motor.js nube.js juegos.js academia.js arcade.js temas.js musica.js arcade-mas.js banda.js app.js padres.js api.php"
for d in video voz img audio; do [ -d "$d" ] && LISTA="$LISTA $d"; done
REMOTO='set -e
D=~/public_html/mecanografia; C=~/copias-teclagol; mkdir -p "$D" "$C"; chmod 700 "$C"
tar czf "$C/$(date +%Y%m%d-%H%M%S).tgz" -C ~/public_html --exclude=mecanografia/video mecanografia
ls -1t "$C"/*.tgz | tail -n +11 | xargs -r rm -f
T=$(mktemp -d); trap "rm -rf $T" EXIT
tar xzf - -C "$T"
php -l "$T/api.php" >/dev/null
find "$T" -type d -exec chmod 755 {} +; find "$T" -type f -exec chmod 644 {} +
cp -a "$T"/. "$D"/
echo "copia previa: $(ls -1t "$C"/*.tgz | head -1)"'
tar czf - --exclude='*.json' --exclude='*.py' --exclude='*.txt' $LISTA | ssh edades "$REMOTO" 2> >(grep -v 'post-quantum\|store now\|upgraded' >&2)
curl -s -o /dev/null -w 'https://edades.rekire.com/mecanografia/ -> %{http_code}\n' https://edades.rekire.com/mecanografia/
