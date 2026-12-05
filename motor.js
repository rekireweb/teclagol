// Teclagol · motor: guardado, estadística por tecla y generador de ejercicios adaptados.
'use strict';

const CLAVE = 'teclagol.v1';
const NOMBRES = ['Ana', 'Leo', 'Marta', 'Lucas', 'Sara', 'Pablo', 'Hugo', 'Lola', 'Dani', 'Eva', 'Carla', 'Nora', 'Rita', 'Santi', 'Vera', 'Zoe',
  'Lugo', 'Vigo', 'Madrid', 'Sevilla', 'Galicia', 'Bilbao', 'Valencia', 'Europa', 'Brasil', 'Italia', 'Francia', 'Portugal'];

const azar = (n) => Math.floor(Math.random() * n);
const elegir = (a) => a[azar(a.length)];
const limitar = (x, a, b) => Math.max(a, Math.min(b, x));
const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const ayer = () => { const d = new Date(Date.now() - 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// ---------- Guardado ----------
const Datos = {
  todo: { perfiles: [], actual: null },
  cargar() {
    try { const t = JSON.parse(localStorage.getItem(CLAVE)); if (t && Array.isArray(t.perfiles)) this.todo = t; } catch (e) { /* sin almacenamiento: se juega sin guardar */ }
  },
  guardarLocal() { try { localStorage.setItem(CLAVE, JSON.stringify(this.todo)); } catch (e) { /* idem */ } },
  guardar() {
    // Marca el jugador activo como modificado y lo manda al servidor si hay familia (nube.js)
    const p = this.perfil(); if (p) p.modificado = Date.now();
    this.guardarLocal(); if (p && typeof Nube !== 'undefined') Nube.programar(p.id);
  },
  perfil() { return this.todo.perfiles.find((p) => p.id === this.todo.actual) || null; },
  nuevo(nombre, modo, camiseta, dorsal, inicio) {
    const p = {
      id: 'p' + Date.now().toString(36), nombre, modo, camiseta, dorsal, inicio,
      balon: 'clasico', estadio: 'cesped', compras: [], xp: 0, monedas: 0, racha: 0, ultimoDia: '',
      teclas: {}, misiones: {}, derrotas: {}, cromos: {}, trofeos: {}, historial: [], vistos: [],
      ppm: modo === 'normal' ? 70 : 40, sonido: true, voz: true, diaria: null, diploma: null, creado: hoy(), dias: {}, academia: {},
    };
    this.todo.perfiles.push(p); this.todo.actual = p.id; this.guardar(); return p;
  },
};

// ---------- Progreso ----------
const claveMision = (m, i) => `${m.id}.${i}`;
const contarMisiones = (p) => Object.values(p.misiones).filter((e) => +e > 0).length;
const contarEstrellas = (p) => Object.values(p.misiones).concat(Object.values(p.academia || {})).reduce((a, b) => a + (+b || 0), 0);
const moduloHecho = (p, m) => m.n < p.inicio || m.misiones.every((_, i) => p.misiones[claveMision(m, i)] > 0);
function moduloActual(p) { const m = MODULOS.find((x) => !moduloHecho(p, x)); return m ? m.n : MODULOS.length; }
function misionAbierta(p, m, i) {
  if (m.n > moduloActual(p)) return false;
  return m.n < p.inicio || i === 0 || p.misiones[claveMision(m, i - 1)] > 0;
}
function siguienteMision(p) {
  const n = moduloActual(p); if (n >= MODULOS.length) return null;
  const m = MODULOS[n]; const i = m.misiones.findIndex((_, k) => !(p.misiones[claveMision(m, k)] > 0));
  return { m, i };
}
function categoria(p) {
  let i = 0; CATEGORIAS.forEach(([xp], k) => { if (p.xp >= xp) i = k; });
  const sig = CATEGORIAS[i + 1];
  return { nombre: CATEGORIAS[i][1], nivel: i + 1, pct: sig ? (p.xp - CATEGORIAS[i][0]) / (sig[0] - CATEGORIAS[i][0]) : 1, falta: sig ? sig[0] - p.xp : 0 };
}

// ---------- Estadística por tecla ----------
// p: acierto reciente (media móvil), t: milisegundos por pulsación (media móvil), n: veces tecleada
function tecla(p, k) { return p.teclas[k] || (p.teclas[k] = { p: 0.6, t: 900, n: 0 }); }
function partes(c) {
  // Las teclas reales que hacen falta para un carácter: «Á» = mayúsculas + tilde + a
  const r = []; let b = c;
  if (b !== b.toLowerCase()) { r.push('⇧'); b = b.toLowerCase(); }
  if (SIN_TILDE[b]) { r.push('´'); b = SIN_TILDE[b]; }
  r.push(b); return r;
}
function registrar(p, c, ok, ms) {
  if (c === ' ') return;
  partes(c).forEach((k) => {
    const s = tecla(p, k); s.n++;
    s.p = s.p * 0.9 + (ok ? 0.1 : 0);
    if (ok && ms > 0 && ms < 5000) s.t = s.t * 0.85 + ms * 0.15;
  });
}
function dominio(p, k) {
  const s = p.teclas[k]; if (!s) return 0;
  return limitar((s.p - 0.7) / 0.25, 0, 1) * Math.min(1, s.n / 20);
}
function peso(p, k, nuevas) {
  const s = p.teclas[k] || { p: 0.6, t: 900, n: 0 };
  const medio = mediaTiempo(p);
  return 1 + 4 * (1 - s.p) + limitar(s.t / medio - 1, 0, 1.5) + (nuevas.includes(k) ? 2.5 : 0) + (s.n < 15 ? 1 : 0);
}
function mediaTiempo(p) {
  const v = Object.values(p.teclas).filter((s) => s.n > 5).map((s) => s.t);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 800;
}
function teclasFlojas(p, permitidas, cuantas) {
  return [...permitidas].filter((k) => k !== ' ').sort((a, b) => peso(p, b, []) - peso(p, a, [])).slice(0, cuantas);
}

// ---------- Generador ----------
function permitidasHasta(n) {
  // n: índice del módulo. Devuelve {letras:Set, shift, tilde}
  const letras = new Set();
  MODULOS.slice(0, Math.min(n, 6) + 1).forEach((m) => [...m.teclas].forEach((k) => letras.add(k)));
  return { letras, shift: n >= 7, tilde: n >= 8 };
}
function seTeclea(texto, per) {
  for (const c of texto) {
    if (c === ' ') continue;
    const ps = partes(c);
    if (ps.includes('⇧') && !per.shift) return false;
    if (ps.includes('´') && !per.tilde) return false;
    if (!per.letras.has(ps[ps.length - 1])) return false;
  }
  return true;
}
function elegirPonderado(lista, pesos) {
  let total = 0; for (const w of pesos) total += w;
  let r = Math.random() * total;
  for (let i = 0; i < lista.length; i++) { r -= pesos[i]; if (r <= 0) return lista[i]; }
  return lista[lista.length - 1];
}
function inventada(letras, foco) {
  // Sílabas inventadas para cuando aún hay pocas letras: mezcla las de foco con el resto
  const todas = [...letras]; const n = 2 + azar(3); let s = '';
  for (let i = 0; i < n; i++) s += Math.random() < 0.65 && foco.length ? elegir(foco) : elegir(todas);
  return s;
}
function largoObjetivo(p, minutos) {
  const f = p.modo === 'normal' ? 1 : 0.75;
  return Math.round(limitar(p.ppm * minutos * f, 28, 240));
}
function bolsa(p, per, foco, exigir) {
  // Palabras posibles con su peso según las teclas flojas y las de foco.
  // exigir: quedarse solo con las que llevan alguna tecla de foco, si hay bastantes
  let pal = PALABRAS.filter((w) => w.length > 1 && seTeclea(w, per));
  if (exigir && foco.length) { const con = pal.filter((w) => foco.some((k) => w.includes(k))); if (con.length >= 12) pal = con; }
  const pesos = pal.map((w) => {
    let s = 0; for (const c of w) partes(c).forEach((k) => (s += peso(p, k, foco)));
    return Math.pow(s / w.length, 3);
  });
  return { pal, pesos };
}
function palabrasAdaptadas(p, per, foco, largo, exigir) {
  const { pal, pesos } = bolsa(p, per, foco, exigir);
  const out = []; let n = 0; let ultima = '';
  while (n < largo) {
    let w;
    if (!pal.length || (pal.length < 14 && Math.random() < (pal.length < 5 ? 0.8 : 0.4))) w = inventada(per.letras, foco);
    else w = elegirPonderado(pal, pesos);
    if (w === ultima) continue;
    if (per.shift && Math.random() < 0.18) w = w[0].toUpperCase() + w.slice(1);
    out.push(w); n += w.length + 1; ultima = w;
  }
  return out;
}
function calentamiento(p, m, per, largo) {
  // Series clásicas con las teclas nuevas: fff jjj fj jf fjfj...
  const nuevas = [...m.teclas].filter((k) => per.letras.has(k));
  if (m.teclas === '⇧') {
    const ns = NOMBRES.filter((w) => seTeclea(w, per)); const out = [];
    let n = 0; while (n < largo) { const w = elegir(ns); out.push(w); n += w.length + 1; }
    return out.join(' ');
  }
  if (m.teclas === '´') {
    const ns = PALABRAS.filter((w) => /[áéíóú]/.test(w) && seTeclea(w, per)); const out = [];
    let n = 0; while (n < largo) { const w = elegir(ns); out.push(w); n += w.length + 1; }
    return out.join(' ');
  }
  if (!nuevas.length) return palabrasAdaptadas(p, per, [], largo).join(' ');
  const out = []; let n = 0;
  nuevas.forEach((k) => out.push(k + k + k));
  for (let i = 0; i + 1 < nuevas.length; i += 2) out.push(nuevas[i] + nuevas[i + 1], nuevas[i + 1] + nuevas[i], nuevas[i] + nuevas[i + 1] + nuevas[i] + nuevas[i + 1]);
  n = out.join(' ').length;
  while (n < largo) { const w = inventada(new Set(nuevas), nuevas); out.push(w); n += w.length + 1; }
  return out.join(' ');
}
function frasesPosibles(per) { return FRASES.filter((f) => seTeclea(f, per)); }

const Generador = {
  entreno(p, m, sub) {
    const per = permitidasHasta(m.n);
    if (sub === 'nuevas') return calentamiento(p, m, per, largoObjetivo(p, 0.55));
    const nuevas = [...m.teclas].filter((k) => k !== '⇧');
    const foco = sub === 'palabras' ? nuevas : teclasFlojas(p, per.letras, 4);
    const fr = frasesPosibles(per);
    const largo = largoObjetivo(p, 0.8);
    if (fr.length >= 4 && m.n >= 7) {
      const out = []; let n = 0;
      while (n < largo) { const f = elegir(fr); if (out.includes(f)) continue; out.push(f); n += f.length + 1; if (out.length >= fr.length) break; }
      return out.join(' ');
    }
    return palabrasAdaptadas(p, per, foco, largo, sub === 'palabras').join(' ');
  },
  libre(p) {
    const n = Math.min(moduloActual(p), MODULOS.length - 1); const per = permitidasHasta(n);
    return { texto: palabrasAdaptadas(p, per, teclasFlojas(p, per.letras, 4), largoObjetivo(p, 0.8)).join(' '), foco: teclasFlojas(p, per.letras, 4) };
  },
  jugadas(p, m, cuantas) {
    const per = permitidasHasta(m.n); const fr = frasesPosibles(per);
    const largo = Math.round(limitar(p.ppm * 0.22, 14, 46));
    const out = [];
    for (let i = 0; i < cuantas; i++) {
      if (fr.length >= cuantas && m.n >= 7) { let f; do { f = elegir(fr); } while (out.includes(f)); out.push(f); }
      else out.push(palabrasAdaptadas(p, per, teclasFlojas(p, per.letras, 3), largo).join(' '));
    }
    return out;
  },
  examen(p) {
    const per = permitidasHasta(9); const fr = frasesPosibles(per).slice().sort(() => Math.random() - 0.5);
    const out = []; let n = 0; const largo = limitar(p.ppm * 1.5, 160, 420);
    for (const f of fr) { if (n >= largo) break; out.push(f); n += f.length + 1; }
    return out.join(' ');
  },
  // Para penaltis y portero: un objetivo corto (letra o palabra) cargado hacia lo que más cuesta
  objetivo(p, m, conPalabras) {
    const per = permitidasHasta(m.n); const nuevas = [...m.teclas];
    if (m.teclas === '⇧') { const l = elegir([...per.letras].filter((k) => /[a-zñ]/.test(k))); return conPalabras ? elegir(NOMBRES.filter((w) => seTeclea(w, per))) : l.toUpperCase(); }
    if (m.teclas === '´') { return conPalabras ? elegir(PALABRAS.filter((w) => /[áéíóú]/.test(w) && w.length < 8)) : elegir([...'áéíóú']); }
    if (conPalabras) {
      const { pal, pesos } = bolsa(p, per, nuevas); const cortas = pal.map((w, i) => [w, pesos[i]]).filter(([w]) => w.length <= 6);
      if (cortas.length >= 8) return elegirPonderado(cortas.map((x) => x[0]), cortas.map((x) => x[1]));
    }
    const ks = [...per.letras]; return elegirPonderado(ks, ks.map((k) => Math.pow(peso(p, k, nuevas), 2)));
  },
};
