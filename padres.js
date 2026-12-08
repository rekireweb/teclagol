// Teclagol · panel para padres: lee los jugadores de la familia (api.php, con contraseña) y los resume.
'use strict';

const Padres = {
  codigo: '', clave: '', perfiles: [],
  async pedir(datos) {
    const r = await fetch('api.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) });
    const j = await r.json().catch(() => ({ ok: false, error: 'El servidor no responde' }));
    if (!j.ok) throw new Error(j.error || 'No se pudo conectar');
    return j;
  },
  iniciar() {
    Datos.cargar(); if (Datos.todo.familia) $('#pa-codigo').value = Datos.todo.familia.codigo;
    $('#pa-form').onsubmit = async (e) => {
      e.preventDefault(); $('#pa-error').textContent = ''; $('#pa-ok').disabled = true;
      try {
        const j = await this.pedir({ accion: 'padres', codigo: $('#pa-codigo').value, clave: $('#pa-clave').value });
        this.codigo = j.codigo; this.clave = $('#pa-clave').value; this.perfiles = j.perfiles;
        $('#pa-familia').textContent = `Familia ${j.nombre} · ${j.codigo}`; $('#pa-familia').hidden = false;
        $('#pa-entrada').hidden = true; $('#pa-panel').hidden = false; this.pintar();
      } catch (x) { $('#pa-error').textContent = x.message; }
      $('#pa-ok').disabled = false;
    };
  },
  dia(n) { const d = new Date(Date.now() - n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; },
  fecha(f) { return f ? f.split('-').reverse().join('/') : 'nunca'; },
  pintar() {
    if (!this.perfiles.length) { $('#pa-panel').innerHTML = '<div class="tarjeta"><p>Todavía no hay jugadores guardados en esta familia. Aparecerán en cuanto jueguen desde un equipo conectado con el código.</p></div>'; return; }
    $('#pa-panel').innerHTML = this.perfiles.map((p) => this.jugador(p)).join('');
    this.perfiles.forEach((p) => {
      const raiz = document.getElementById('pt-' + p.id); if (!raiz) return;
      raiz.querySelectorAll('.tecla').forEach((t) => {
        const k = t.dataset.k[0] === '⇧' ? '⇧' : t.dataset.k; const s = p.teclas[k]; let n = 0;
        if (s && s.n >= 5) { const d = dominio(p, k); n = d >= 0.8 ? 3 : d >= 0.35 ? 2 : 1; }
        t.classList.add('n' + n); if (s) t.title = `${Math.round(s.p * 100)}% de acierto · ${s.n} veces`;
      });
    });
    document.querySelectorAll('[data-borrar]').forEach((b) => (b.onclick = () => this.borrar(b.dataset.borrar)));
  },
  jugador(p) {
    const mapa = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
    p.dias = mapa(p.dias); p.teclas = mapa(p.teclas); p.misiones = mapa(p.misiones); p.academia = mapa(p.academia); p.inicio = +p.inicio || 0;
    // Lo que llega del servidor lo pudo escribir cualquiera con el código: números a número antes de pintarlo
    const num = (x) => +x || 0;
    const h = (Array.isArray(p.historial) ? p.historial : []).map((x) => ({ f: String(x.f).replace(/[^0-9-]/g, ''), ppm: num(x.ppm), prec: num(x.prec) }));
    Object.values(p.dias).forEach((d) => { d.s = num(d.s); });
    p.ppm = num(p.ppm); p.racha = num(p.racha); p.xp = num(p.xp); p.ultimoDia = String(p.ultimoDia || '').replace(/[^0-9-]/g, '');
    Tema.aplicar(p.tema); const mus = Tema.musical; const rock = Tema.id === 'rock';
    const act = moduloActual(p); const cat = categoria(p);
    const semana = [0, 1, 2, 3, 4, 5, 6].map((n) => p.dias[this.dia(n)]).filter(Boolean);
    const min7 = Math.round(semana.reduce((a, d) => a + d.s, 0) / 60);
    const mejor = h.reduce((a, x) => Math.max(a, x.ppm), 0);
    const prec = h.length ? Math.round(h.slice(-10).reduce((a, x) => a + x.prec, 0) / Math.min(10, h.length)) : 0;
    const cam = TIENDA.camiseta.find((c) => c.id === p.camiseta) || TIENDA.camiseta[0];
    const dias14 = Array.from({ length: 14 }, (_, i) => { const f = this.dia(13 - i); return { f, min: p.dias[f] ? Math.max(0.5, Math.round(p.dias[f].s / 60 * 10) / 10) : 0 }; });
    const maxMin = Math.max(10, ...dias14.map((d) => d.min));
    const flojas = Object.keys(p.teclas).filter((k) => p.teclas[k].n >= 8).sort((a, b) => p.teclas[a].p - p.teclas[b].p).slice(0, 5).filter((k) => p.teclas[k].p < 0.9);
    const maxPpm = Math.max(60, ...h.map((x) => x.ppm));
    const donde = act >= MODULOS.length ? (rock ? 'Gira de estadios completada' : mus ? 'Gira mundial completada' : 'Temporada completada') : `${mus ? 'Gira: parada' : 'Competición'} ${act + 1} de 10: ${MODULOS[act].nombre}`;
    const seg7 = semana.reduce((a, d) => a + d.s, 0); const tiempo7 = seg7 && seg7 < 60 ? '<1 min' : min7 + ' min';
    let consejo = 'Va a buen ritmo. Lo ideal son 10 o 15 minutos al día.';
    if (!semana.length) consejo = 'No ha entrenado en los últimos 7 días. Un ratito diario funciona mucho mejor que una sesión larga.';
    else if (semana.length <= 2) consejo = `Ha entrenado ${semana.length} día${semana.length > 1 ? 's' : ''} esta semana. La constancia es lo que más ayuda: mejor poco cada día.`;
    else if (prec && prec < 88) consejo = 'Va rápido pero falla bastante. Anímale a ir más despacio y sin mirar el teclado: primero precisión, luego velocidad.';
    return `<article class="tarjeta padre">
      <header>${mus ? `<span class="dorsal" style="background:${rock ? '#b91c1c' : '#7c3aed'};color:#fff">${rock ? '🎸' : '🎤'}</span>` : `<span class="dorsal" style="background:${cam.c[0]};color:${cam.c[1]}">${esc(p.dorsal)}</span>`}
        <div><h3>${esc(p.nombre)}</h3><small><b>${esc(donde)}</b> · ${cat.nombre} · modo ${esc((MODOS.find((m) => m.id === p.modo) || MODOS[1]).n)} · último entreno: ${this.fecha(p.ultimoDia)}</small></div>
        ${p.diploma ? `<span class="chip">📜 Diploma: ${esc(p.diploma.ppm)} puls/min</span>` : ''}</header>
      <p class="consejo">💡 ${consejo}</p>
      <div class="cifras">${[[tiempo7, 'últimos 7 días'], [semana.length + ' de 7', 'días entrenados'], [p.racha || 0, 'racha de días'],
        [p.ppm, 'pulsaciones/min'], [mejor, 'récord'], [prec ? prec + '%' : '–', 'acierto medio'], [contarMisiones(p), 'misiones'], [contarEstrellas(p), 'estrellas'], [Object.keys(p.academia).length + ' de 10', 'escuela de teclado']]
        .map(([v, t]) => `<div class="cifra"><b>${esc(v)}</b><small>${t}</small></div>`).join('')}</div>
      <div class="dos">
        <div><h4>Minutos por día (dos semanas)</h4><div class="grafica">${dias14.map((d) => `<div class="col" title="${this.fecha(d.f)}: ${d.min} min"><small>${d.min ? (d.min < 1 ? '<1' : Math.round(d.min)) : ''}</small><i style="height:${(d.min / maxMin) * 100}%"></i><small>${d.f.slice(8)}</small></div>`).join('')}</div></div>
        <div><h4>Velocidad en los últimos entrenos</h4><div class="grafica">${h.length ? h.slice(-20).map((x) => `<div class="col" title="${this.fecha(x.f)}: ${x.ppm} puls/min, ${x.prec}%"><small>${x.ppm}</small><i style="height:${(x.ppm / maxPpm) * 100}%"></i></div>`).join('') : '<p class="vacio">Aún sin datos</p>'}</div></div>
      </div>
      <h4>Teclas</h4>
      <p class="ayuda">${flojas.length ? 'Las que más le cuestan: ' + flojas.map((k) => `<kbd>${esc(k === '⇧' ? 'Mayús' : k === '´' ? 'tilde' : k)}</kbd> ${Math.round(p.teclas[k].p * 100)}%`).join(' · ') + '. El juego ya se las pone más a menudo.' : 'Ninguna tecla le cuesta especialmente ahora mismo.'}</p>
      <div id="pt-${esc(p.id)}" class="teclado calor">${Teclado.html(null)}</div>
      <div class="botones"><button class="peligro mini" data-borrar="${esc(p.id)}">Borrar a ${esc(p.nombre)}</button></div>
    </article>`;
  },
  borrar(id) {
    const p = this.perfiles.find((x) => x.id === id); if (!p) return;
    const m = $('#modal');
    m.innerHTML = `<div class="tarjeta"><h2>¿Borrar a ${esc(p.nombre)}?</h2><p>Se borra del servidor todo su progreso y no se puede deshacer. Si sigue en algún equipo, quítalo también allí o volverá a subirse.</p>
      <div class="botones centro"><button class="sec" id="b-no">No</button><button class="peligro" id="b-si">Sí, borrar</button></div></div>`;
    m.hidden = false; $('#b-no').onclick = () => (m.hidden = true);
    $('#b-si').onclick = async () => {
      try {
        await this.pedir({ accion: 'borrar', codigo: this.codigo, clave: this.clave, id });
        this.perfiles = this.perfiles.filter((x) => x.id !== id);
        Datos.cargar(); if (Datos.todo.perfiles.some((x) => x.id === id)) { Datos.todo.perfiles = Datos.todo.perfiles.filter((x) => x.id !== id); if (Datos.todo.actual === id) Datos.todo.actual = null; Datos.guardarLocal(); }
        m.hidden = true; this.pintar();
      } catch (x) { m.querySelector('p').textContent = x.message; }
    };
  },
};
document.addEventListener('DOMContentLoaded', () => Padres.iniciar());
