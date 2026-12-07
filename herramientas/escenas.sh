#!/usr/bin/env bash
# Ilustraciones de fondo de los vídeos del míster (una por charla), con el personaje de arte/mister-ref.png.
#   bash edades/mecanografia/herramientas/escenas.sh [id ...]     sin argumentos: las que falten
# OJO (2026-12-07): las arte/*.png actuales son FOTORREALISTAS (míster como img/mister.webp) y las de
# arte/musica/ (coach Estela) también; se hicieron en Gemini web con las mismas escenas, porque la API
# estaba en su tope de gasto. Este guion genera el estilo dibujo antiguo: no lo lances sin argumentos
# encima de las fotos.
set -uo pipefail
cd "$(dirname "$0")/.."
COMUN="Use the exact same character as in the reference image: the same football coach with spiky grey hair, short grey beard, round blue glasses, bright green tracksuit jacket with a big yellow lightning bolt, navy trousers and a whistle. Wide 16:9 children's book illustration in the same modern flat 2D vector cartoon style, bold clean outlines, vibrant colours. Place the coach on the left third of the image, shown from the knees up, looking at the viewer. Keep the right two thirds calmer and less detailed. No text, no letters, no numbers, no logos, no flags of real countries. Scene: "
declare -A E=(
  [bienvenida]="sunny morning at the gate of a small friendly football club with a green pitch behind; the coach waves hello with a big smile."
  [m1]="pre-season training pitch with orange cones and a few footballs on the grass, morning light; the coach gives a thumbs up."
  [m2]="a neighbourhood street football pitch between colourful apartment blocks with small goals and paper bunting; the coach holds a football under his arm."
  [m3]="a small local stadium with one modest stand and a wooden scoreboard without text; the coach points at a tactics whiteboard with circles and arrows."
  [m4]="a football pitch in a city park with a skyline of buildings at sunset behind; the coach points up enthusiastically."
  [m5]="a green team bus parked on a countryside road with hills, footballs strapped on the roof; the coach stands next to the bus pointing forward."
  [m6]="a modern train station platform with a sleek fast train, a sports bag and a football next to him; the coach checks his stopwatch, excited."
  [m7]="a big stadium full of cheering crowd with floodlights and confetti in the air; the coach opens his arms wide, proud."
  [m8]="a stadium at night under a starry sky with spotlights and a shiny silver cup on a pedestal on the right; the coach raises one finger, explaining a trick."
  [m9]="an enormous world championship stadium with a giant inflatable globe football in the centre and colourful plain banners; the coach cheers with both fists up."
  [m10]="the players tunnel of a stadium opening to a bright pitch with dramatic light rays; the coach looks determined with a clenched fist."
  [escuela]="a cosy classroom inside the football club with a green chalkboard showing simple football tactic doodles, and a big friendly desktop computer with a large keyboard on a desk on the right; the coach points at the keyboard with a pointer stick."
  [campeon]="celebration on the pitch at night with fireworks and golden confetti; the coach lifts a big golden trophy above his head, laughing."
)
[ $# -gt 0 ] && IDS="$*" || IDS="${!E[*]}"
n=0
for id in $IDS; do
  [ $# -eq 0 ] && [ -f "arte/$id.png" ] && continue
  python herramientas/imagen.py "arte/$id.png" "$COMUN${E[$id]}" --ref arte/mister-ref.png --formato 16:9 &
  n=$((n + 1)); [ $((n % 4)) -eq 0 ] && wait
done
wait
ls arte
