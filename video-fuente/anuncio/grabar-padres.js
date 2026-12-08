// Graba el material del anuncio para padres: el niño tecleando el karaoke con la canción sonando, la primera misión,
// la racha, el sobre de cromos, los trofeos y el progreso. Una grabación por temática (fútbol, K-pop y rock).
//   node C:/IAS/edades/mecanografia/video-fuente/anuncio/grabar-padres.js [url]
// Deja clips/p-<tema>.webm y p-<tema>-mision.webm con su .json: el segundo en que empieza cada tramo y, en el karaoke,
// qué canción suena y por dónde va (para ponerle el sonido después: el vídeo de Playwright es mudo).
const path = require('path'); const fs = require('fs');
const RAIZ = 'C:/IAS';
process.env.PLAYWRIGHT_BROWSERS_PATH = path.join(RAIZ, 'shared', 'pw', 'browsers');
const { chromium } = require(path.join(RAIZ, 'shared', 'pw', 'node_modules', 'playwright'));
const url = process.argv[2] || 'http://127.0.0.1:8791/';
const dir = path.join(__dirname, 'clips'); const T = { width: 600, height: 980 }; const V = { width: 400, height: 653 };

const sesion = async (b, nombre, fn) => {
  const ctx = await b.newContext({ viewport: V, recordVideo: { dir, size: T }, deviceScaleFactor: 1.5 });
  const p = await ctx.newPage(); const t0 = Date.now(); const marcas = {};
  const marca = (n, extra) => { marcas[n] = { t: (Date.now() - t0) / 1000, ...extra }; console.log(nombre, n, JSON.stringify(marcas[n])); };
  const foto = (n) => p.screenshot({ path: path.join(dir, `${nombre}-${n}.png`) });
  await p.goto(url); await fn(p, marca, foto);
  const v = p.video(); await ctx.close(); fs.renameSync(await v.path(), path.join(dir, nombre + '.webm'));
  fs.writeFileSync(path.join(dir, nombre + '.json'), JSON.stringify(marcas, null, 1));
};
const humano = (ms) => ms * (0.65 + Math.random() * 0.7);

// Perfil con el curso avanzado: karaoke con la letra completa, racha de seis días, un sobre por abrir
const avanzado = (tema) => async (p, marca, foto) => {
  await p.evaluate((t) => {
    localStorage.clear(); Datos.cargar(); const q = Datos.nuevo('Lucía', 'normal', 'azul', 9, 3); q.tema = t; q.vistos.push('bienvenida', 'postura');
    MODULOS.forEach((m, i) => m.misiones.forEach((x, j) => { if (i < MODULOS.length - 1 || j < 2) q.misiones[claveMision(m, j)] = i < 6 ? 3 : 2; }));
    CROMOS.slice(0, 19).forEach((c) => (q.cromos[c.id] = 1)); q.monedas = 380; q.racha = 6; q.ultimoDia = ayer(); q.sobres = 1; q.xp = 4200;
    [...'abcdefghijklmnñopqrstuvwxyz'].forEach((k, i) => (q.teclas[k] = { p: i % 9 === 4 ? 0.78 : 0.95, t: 320, n: 80 }));
    for (let i = 0; i < 14; i++) q.historial.push({ f: hoy(), ppm: 62 + i * 7 + (i % 3) * 4, prec: 88 + Math.round(i / 2) });
    q.ppm = 158; TROFEOS.forEach((t) => { try { if (t.si(q, {})) q.trofeos[t.id] = hoy(); } catch (e) { /* necesita datos de una partida */ } });
    App.perfil = q; App.ir('menu'); window.scrollTo(0, 0);
  }, tema);
  await p.waitForTimeout(800); marca('menu'); await foto('menu'); await p.waitForTimeout(3500);
  // Karaoke (en fútbol, los cánticos de la grada)
  await p.evaluate((id) => Arcade.empezar(id), tema === 'futbol' ? 'canticos' : 'karaoke'); await p.waitForTimeout(300);
  marca('cuenta'); let sonando = false; const fin = Date.now() + 26000;
  while (Date.now() < fin) {
    const e = await p.evaluate(() => { const s = Arcade.s; return s ? { c: s.jugando && !s.pausa && s.letras ? s.letras[s.pos] : null } : null; });
    if (!e) break; if (e.c == null) { await p.waitForTimeout(60); continue; }
    await p.keyboard.type(e.c);
    if (!sonando) {
      await p.waitForTimeout(400);
      const a = await p.evaluate(() => ({ id: Arcade.s.cancion.id, seg: Banda.el ? Banda.el.currentTime : -1, pausado: Banda.el ? Banda.el.paused : true }));
      marca('karaoke', a); sonando = true;
    }
    await p.waitForTimeout(humano(e.c === ' ' ? 210 : 150));
  }
  await foto('karaoke'); await p.evaluate(() => App.salir()); await p.waitForTimeout(500);
  // El sobre de cromos: hay que teclear el reto para abrirlo
  await p.evaluate(() => { App.ir('menu'); window.scrollTo(0, 0); App.abrirSobre(); }); await p.waitForTimeout(900); marca('sobre');
  const reto = await p.evaluate(() => [...document.querySelectorAll('#apertura .reto-texto span')].map((x) => x.textContent.replace(/\u00a0/g, ' ')).join(''));
  await p.waitForTimeout(900);
  for (const c of reto) {
    if (/^[ -~]$/.test(c)) await p.keyboard.type(c); else await p.evaluate((k) => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })), c);
    await p.waitForTimeout(humano(120));
  }
  try { await p.waitForSelector('#apertura .ap-cerrar', { timeout: 9000 }); } catch { console.log(nombreTema(tema), 'el sobre no terminó'); }
  await p.waitForTimeout(1500); await foto('sobre'); await p.waitForTimeout(2000);
  if (await p.$('#apertura .ap-album')) await p.click('#apertura .ap-album'); else await p.evaluate(() => App.ir('album'));
  await p.waitForTimeout(600); marca('album'); await foto('album'); await p.waitForTimeout(2500);
  for (const s of ['trofeos', 'progreso']) { await p.evaluate((x) => App.ir(x), s); await p.waitForTimeout(600); marca(s); await foto(s); await p.waitForTimeout(3000); }
  marca('fin');
};
const nombreTema = (t) => t;

// Perfil recién creado: la primera misión entera, con algún fallo, hasta la pantalla de resultado
const mision = (tema) => async (p, marca, foto) => {
  await p.evaluate((t) => {
    localStorage.clear(); Datos.cargar(); const q = Datos.nuevo('Lucía', 'normal', 'azul', 9, 3); q.tema = t; q.vistos.push('bienvenida', 'postura');
    App.perfil = q; App.ir('menu'); window.scrollTo(0, 0);
  }, tema);
  await p.waitForTimeout(600); await p.click('#continuar'); await p.waitForTimeout(400);
  if (await p.isVisible('#v-saltar')) await p.click('#v-saltar');
  await p.waitForTimeout(600); marca('teclear');
  for (let i = 0; i < 2000; i++) {
    const e = await p.evaluate(() => (Teclear.s ? { c: Teclear.s.pausa ? null : Teclear.s.chars[Teclear.s.pos] } : null));
    if (!e) break; if (e.c == null) { await p.waitForTimeout(150); continue; }
    if (i % 19 === 9) { await p.keyboard.press('q'); await p.waitForTimeout(260); }
    await p.keyboard.type(e.c); await p.waitForTimeout(humano(210));
  }
  await p.waitForTimeout(700); marca('resultado'); await p.waitForTimeout(1500); await foto('resultado'); await p.waitForTimeout(3000); marca('fin');
};

(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const t of ['futbol', 'musica', 'rock']) { await sesion(b, 'p-' + t, avanzado(t)); await sesion(b, 'p-' + t + '-mision', mision(t)); }
  await b.close();
})();
