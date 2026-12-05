// Teclagol · guardado en el servidor. El juego funciona igual sin él: si falla la red, sigue en local.
'use strict';

const Nube = {
  temporizador: null, pendiente: new Set(),
  async pedir(datos) {
    const r = await fetch('api.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) });
    const j = await r.json().catch(() => ({ ok: false, error: 'El servidor no responde' }));
    if (!j.ok) throw new Error(j.error || 'No se pudo conectar');
    return j;
  },
  familia() { return Datos.todo.familia || null; },
  // Junta lo del servidor con lo de este equipo: de cada jugador gana la versión más reciente
  mezclar(perfiles) {
    const locales = Datos.todo.perfiles;
    // Lo que llega del servidor se normaliza: números a número e identificadores solo con letras
    const id = (x, d) => (/^[a-z0-9]+$/.test(String(x)) ? String(x) : d);
    const fecha = (x) => String(x || '').replace(/[^0-9-]/g, '').slice(0, 10);
    // Un mapa nunca puede ser una lista: lo que se le añadiera a un [] se perdería al guardar
    const mapa = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
    perfiles = perfiles.filter((s) => s && /^p[a-z0-9]{4,16}$/.test(s.id) && s.teclas && s.misiones).map((s) => ({ ...s,
      nombre: String(s.nombre).slice(0, 18), xp: +s.xp || 0, monedas: +s.monedas || 0, racha: +s.racha || 0, ppm: +s.ppm || 40, dorsal: +s.dorsal || 10, inicio: +s.inicio || 0,
      modo: id(s.modo, 'normal'), camiseta: id(s.camiseta, 'verde'), balon: id(s.balon, 'clasico'), estadio: id(s.estadio, 'cesped'),
      teclas: mapa(s.teclas), cromos: mapa(s.cromos), trofeos: mapa(s.trofeos), derrotas: mapa(s.derrotas), dias: mapa(s.dias),
      compras: Array.isArray(s.compras) ? s.compras.map(String) : [], vistos: Array.isArray(s.vistos) ? s.vistos.map(String) : [],
      misiones: Object.fromEntries(Object.entries(mapa(s.misiones)).map(([k, v]) => [k, Math.max(0, Math.min(3, +v || 0))])),
      academia: Object.fromEntries(Object.entries(mapa(s.academia)).map(([k, v]) => [k, Math.max(0, Math.min(3, +v || 0))])),
      historial: (Array.isArray(s.historial) ? s.historial : []).filter(Boolean).map((x) => ({ f: fecha(x.f), ppm: +x.ppm || 0, prec: +x.prec || 0 })),
      diploma: s.diploma ? { fecha: fecha(s.diploma.fecha), ppm: +s.diploma.ppm || 0, prec: +s.diploma.prec || 0 } : null,
      diaria: null, ultimoDia: fecha(s.ultimoDia) }));
    perfiles.forEach((s) => {
      if (!s || !s.id) return;
      const i = locales.findIndex((p) => p.id === s.id);
      if (i < 0) locales.push(s);
      else if ((s.modificado || 0) > (locales[i].modificado || 0)) locales[i] = s;
    });
    const enServidor = new Map(perfiles.filter(Boolean).map((s) => [s.id, s.modificado || 0]));
    locales.forEach((p) => { if (!enServidor.has(p.id) || (p.modificado || 0) > enServidor.get(p.id)) this.pendiente.add(p.id); });
    Datos.guardarLocal(); this.enviar();
  },
  async crear(nombre, clave) {
    const j = await this.pedir({ accion: 'crear', nombre, clave });
    Datos.todo.familia = { codigo: j.codigo, nombre: j.nombre }; this.mezclar([]); return j;
  },
  async entrar(codigo) {
    const j = await this.pedir({ accion: 'entrar', codigo });
    Datos.todo.familia = { codigo: j.codigo, nombre: j.nombre }; this.mezclar(j.perfiles); return j;
  },
  async bajar() {
    const f = this.familia(); if (!f) return false;
    try { const j = await this.pedir({ accion: 'entrar', codigo: f.codigo }); this.mezclar(j.perfiles); return true; } catch (e) { return false; }
  },
  salir() { delete Datos.todo.familia; this.pendiente.clear(); Datos.guardarLocal(); },
  // Tras cada guardado local, sube el jugador al cabo de un momento (varios cambios seguidos, un solo envío)
  programar(id) {
    if (!this.familia() || !id) return;
    this.pendiente.add(id); clearTimeout(this.temporizador); this.temporizador = setTimeout(() => this.enviar(), 2500);
  },
  async enviar() {
    const f = this.familia(); if (!f) return;
    for (const id of [...this.pendiente]) {
      const p = Datos.todo.perfiles.find((x) => x.id === id); this.pendiente.delete(id); if (!p) continue;
      try { await this.pedir({ accion: 'guardar', codigo: f.codigo, perfil: p }); } catch (e) { this.pendiente.add(id); break; }
    }
  },
};
// Al cerrar o cambiar de pestaña, lo que quede por subir sale con sendBeacon
document.addEventListener('visibilitychange', () => {
  const f = Nube.familia(); if (document.visibilityState !== 'hidden' || !f || !navigator.sendBeacon) return;
  Nube.pendiente.forEach((id) => {
    const p = Datos.todo.perfiles.find((x) => x.id === id);
    if (p) navigator.sendBeacon('api.php', new Blob([JSON.stringify({ accion: 'guardar', codigo: f.codigo, perfil: p })], { type: 'application/json' }));
  });
  Nube.pendiente.clear();
});
