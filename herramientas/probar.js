// Recorre Teclagol con Playwright: crea un jugador, juega cada tipo de misión y deja capturas.
//   node C:/IAS/edades/mecanografia/herramientas/probar.js [url] [ancho] [alto]
const path = require('path');
const RAIZ = 'C:/IAS';
process.env.PLAYWRIGHT_BROWSERS_PATH = path.join(RAIZ, 'shared', 'pw', 'browsers');
const { chromium } = require(path.join(RAIZ, 'shared', 'pw', 'node_modules', 'playwright'));

const url = process.argv[2] || 'http://127.0.0.1:8765/';
const ancho = +(process.argv[3] || 1440); const alto = +(process.argv[4] || 900);
const dir = path.join(__dirname, '..', 'capturas'); require('fs').mkdirSync(dir, { recursive: true });
const errores = [];

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: ancho, height: alto }, ignoreHTTPSErrors: true });
  const p = await ctx.newPage();
  p.on('console', (m) => { if (m.type() === 'error' && !/mp4|mp3|mister\.png|ERR_FILE|404/.test(m.text())) errores.push(m.text()); });
  p.on('pageerror', (e) => errores.push('EXCEPCION ' + e.message));
  const foto = (n) => p.screenshot({ path: path.join(dir, `${n}-${ancho}.png`), fullPage: true });
  const desborde = async (n) => { const d = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (d > 1) errores.push(`desborde horizontal de ${d}px en ${n}`); };

  await p.goto(url); await foto('01-perfiles');
  await p.click('.perfil.nuevo'); await p.fill('#n-nombre', 'Álvaro'); await foto('02-nuevo'); await desborde('nuevo');
  await p.click('#n-crear'); await p.waitForTimeout(600); await foto('03-video');
  await p.click('#v-saltar'); await p.waitForTimeout(300); await foto('04-menu'); await desborde('menu');
  await p.waitForSelector('#modal .postura', { timeout: 3000 }); await p.waitForTimeout(500); await p.screenshot({ path: path.join(dir, `04b-postura-${ancho}.png`) });
  await p.click('#modal .postura .prim'); await p.waitForTimeout(200);

  // Teclea lo que pida la pantalla de teclear, con algún fallo
  const teclear = async (fallos) => {
    for (let i = 0; i < 2000; i++) {
      const c = await p.evaluate(() => (Teclear.s && !Teclear.s.pausa ? Teclear.s.chars[Teclear.s.pos] : null));
      const dentro = await p.evaluate(() => !!Teclear.s);
      if (!dentro) break;
      if (c == null) { await p.waitForTimeout(200); continue; }
      if (fallos && i % 17 === 5) await p.keyboard.press('q');
      await p.keyboard.type(c, { delay: 25 });
    }
  };
  // Misión 1: calentamiento (con vídeo delante)
  await p.click('#continuar'); await p.waitForTimeout(300); await p.click('#v-saltar'); await p.waitForTimeout(300);
  await foto('05-entreno'); await desborde('entreno'); await teclear(true); await p.waitForTimeout(900); await foto('06-resultado'); await desborde('resultado');
  // Misión 2: penaltis
  await p.keyboard.press('Enter'); await p.waitForTimeout(2200); await foto('07-penaltis'); await desborde('penaltis');
  for (let i = 0; i < 400; i++) {
    const c = await p.evaluate(() => (Penaltis.s ? (Penaltis.s.espera ? '' : [...Penaltis.s.obj][Penaltis.s.pos]) : null));
    if (c === null) break; if (!c) { await p.waitForTimeout(150); continue; }
    await p.keyboard.type(c, { delay: 20 });
  }
  await p.waitForTimeout(600); await foto('08-resultado-penaltis');
  // Misión 3: rondo
  await p.keyboard.press('Enter'); await p.waitForTimeout(300); await teclear(false); await p.waitForTimeout(600);
  // Misión 4: portero (para 14 y deja pasar el resto)
  await p.keyboard.press('Enter'); await p.waitForTimeout(2600);
  for (let i = 0; i < 600; i++) {
    const e = await p.evaluate(() => (Portero.s ? { c: Portero.s.balones.length ? Portero.s.balones[0].c : '', n: Portero.s.paradas } : null));
    if (!e) break; if (i === 8) await foto('09-portero');
    if (e.c && e.n < 14) await p.keyboard.type(e.c); await p.waitForTimeout(e.n < 14 ? 120 : 400);
  }
  await p.waitForTimeout(600); await foto('10-resultado-portero');
  // Misión 5: a medida, y 6: partido
  await p.keyboard.press('Enter'); await p.waitForTimeout(300); await teclear(false); await p.waitForTimeout(600);
  await p.keyboard.press('Enter'); await p.waitForTimeout(400); await p.keyboard.type('x'); await foto('11-partido'); await desborde('partido');
  await teclear(false); await p.waitForTimeout(1200); await foto('12-resultado-partido');
  console.log('modulo actual:', await p.evaluate(() => moduloActual(App.perfil)), 'estrellas:', await p.evaluate(() => contarEstrellas(App.perfil)));

  for (const s of ['menu', 'album', 'trofeos', 'tienda', 'progreso', 'ajustes']) { await p.evaluate((x) => App.ir(x), s); await p.waitForTimeout(250); await foto('2-' + s); await desborde(s); }
  // Módulos avanzados: textos generados para cada uno
  const muestras = await p.evaluate(() => MODULOS.map((m) => `${m.id} nuevas: ${Generador.entreno(App.perfil, m, 'nuevas').slice(0, 70)} | palabras: ${Generador.entreno(App.perfil, m, 'palabras').slice(0, 90)}`));
  console.log(muestras.join('\n')); console.log('examen:', await p.evaluate(() => Generador.examen(App.perfil)));
  // Tilde con tecla muerta y diploma
  await p.evaluate(() => { App.perfil.diploma = { fecha: hoy(), ppm: 132, prec: 96 }; App.ir('diploma'); }); await p.waitForTimeout(300); await foto('3-diploma');
  console.log(errores.length ? 'ERRORES:\n' + errores.join('\n') : 'sin errores');
  await b.close();
})();
