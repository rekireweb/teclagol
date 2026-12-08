// Graba las tres temáticas (fútbol, K-pop y rock) en vertical (600x980) para el anuncio «estilos».
//   node C:/IAS/edades/mecanografia/video-fuente/anuncio/grabar-estilos.js [url]
// Deja clips/e-<tema>.webm, clips/e-<tema>.json (segundo en que empieza cada tramo) y capturas e-<tema>-*.png.
const path = require('path'); const fs = require('fs');
const RAIZ = 'C:/IAS';
process.env.PLAYWRIGHT_BROWSERS_PATH = path.join(RAIZ, 'shared', 'pw', 'browsers');
const { chromium } = require(path.join(RAIZ, 'shared', 'pw', 'node_modules', 'playwright'));
const url = process.argv[2] || 'http://127.0.0.1:8791/';
const dir = path.join(__dirname, 'clips'); const T = { width: 600, height: 980 }; const V = { width: 400, height: 653 }; // pantalla pequeña ampliada: el juego llena el móvil

const grabar = async (b, tema) => {
  const ctx = await b.newContext({ viewport: V, recordVideo: { dir, size: T }, deviceScaleFactor: 1.5 });
  const p = await ctx.newPage(); const t0 = Date.now(); const marcas = {};
  const marca = (n) => { marcas[n] = (Date.now() - t0) / 1000; console.log(tema, n, marcas[n]); };
  const foto = (n) => p.screenshot({ path: path.join(dir, `e-${tema}-${n}.png`) });
  await p.goto(url);
  await p.evaluate((t) => {
    localStorage.clear(); Datos.cargar(); const q = Datos.nuevo('Lucía', 'normal', 'azul', 9, 3); q.tema = t; q.vistos.push('bienvenida', 'postura');
    CROMOS.slice(0, 14).forEach((c) => (q.cromos[c.id] = 1)); q.monedas = 240;
    App.perfil = q; App.ir('menu'); window.scrollTo(0, 0);
    window.pulsar = (k) => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
  }, tema);
  await p.waitForTimeout(700); marca('menu'); await foto('menu'); await p.waitForTimeout(3200);
  // Primera misión, a ritmo de persona y con algún fallo
  await p.click('#continuar'); await p.waitForTimeout(400);
  if (await p.isVisible('#v-saltar')) await p.click('#v-saltar');
  await p.waitForTimeout(500); marca('teclear'); const fin = Date.now() + 11000;
  for (let i = 0; i < 2000 && Date.now() < fin; i++) {
    const e = await p.evaluate(() => (Teclear.s ? { c: Teclear.s.pausa ? null : Teclear.s.chars[Teclear.s.pos] } : null));
    if (!e) break; if (e.c == null) { await p.waitForTimeout(150); continue; }
    if (i % 23 === 11) { await p.keyboard.press('q'); await p.waitForTimeout(170); }
    await p.keyboard.type(e.c); await p.waitForTimeout(170 * (0.7 + Math.random() * 0.6));
  }
  await foto('teclear'); await p.evaluate(() => App.salir()); await p.waitForTimeout(500);
  // Juego de ritmo, con un bot que acierta casi todas
  await p.evaluate(() => {
    Arcade.empezar('ritmo');
    window.bot = setInterval(() => { const s = Arcade.s; if (!s || !s.jugando || s.id !== 'ritmo') return; const o = s.obj.find((x) => Math.abs(x.t - s.viaje) < 50); if (o && Math.random() < 0.93) pulsar(o.c); }, 16);
  });
  await p.waitForTimeout(600); marca('ritmo'); await p.waitForTimeout(6000); await foto('ritmo'); await p.waitForTimeout(6000);
  await p.evaluate(() => { clearInterval(bot); App.salir(); }); await p.waitForTimeout(400);
  await p.evaluate(() => App.ir('album')); await p.waitForTimeout(500); marca('album'); await foto('album'); await p.waitForTimeout(3000);
  marca('fin');
  const v = p.video(); await ctx.close(); fs.renameSync(await v.path(), path.join(dir, `e-${tema}.webm`));
  fs.writeFileSync(path.join(dir, `e-${tema}.json`), JSON.stringify(marcas, null, 1));
};

(async () => {
  const b = await chromium.launch();
  for (const t of ['futbol', 'musica', 'rock']) await grabar(b, t);
  await b.close();
})();
