// Prueba la zona arcade con Playwright: juega los tres juegos, deja capturas y mira penaltis/portero con sus fondos.
//   node C:/IAS/edades/mecanografia/herramientas/probar-arcade.js [url] [ancho] [alto]
const path = require('path');
const RAIZ = 'C:/IAS';
process.env.PLAYWRIGHT_BROWSERS_PATH = path.join(RAIZ, 'shared', 'pw', 'browsers');
const { chromium } = require(path.join(RAIZ, 'shared', 'pw', 'node_modules', 'playwright'));

const url = process.argv[2] || 'http://127.0.0.1:8791/';
const ancho = +(process.argv[3] || 1440); const alto = +(process.argv[4] || 900);
const dir = path.join(__dirname, '..', 'capturas'); require('fs').mkdirSync(dir, { recursive: true });
const errores = [];

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: ancho, height: alto } });
  const p = await ctx.newPage();
  p.on('console', (m) => { if (m.type() === 'error' && !/mp4|mp3|mister\.png|404/.test(m.text())) errores.push(m.text()); });
  p.on('pageerror', (e) => errores.push('EXCEPCION ' + e.message));
  const foto = (n, completa) => p.screenshot({ path: path.join(dir, `ar-${n}-${ancho}.png`), fullPage: !!completa });
  const desborde = async (n) => { const d = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (d > 1) errores.push(`desborde horizontal de ${d}px en ${n}`); };

  await p.goto(url);
  await p.evaluate(() => { localStorage.clear(); Datos.cargar(); App.perfil = Datos.nuevo('Prueba', 'normal', 'azul', 9, 3); App.perfil.vistos.push('bienvenida'); App.ir('menu'); });
  await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector('#arcade').scrollIntoView());
  await foto('01-menu'); await desborde('menu'); await foto('01-menu-completo', true);

  // Juega lo que haya en pantalla; `fallar` mete un error de vez en cuando; `hasta` corta la partida
  const jugar = async (id, { ms, foto: n, parar }) => {
    await p.evaluate((x) => Arcade.empezar(x), id);
    await p.waitForTimeout(3600);
    const ini = Date.now(); let hecha = false;
    while (Date.now() - ini < ms) {
      const c = await p.evaluate(() => {
        const s = Arcade.s; if (!s || !s.jugando) return null;
        if (s.id === 'minuto') return [...s.actual][s.pos];
        if (s.fijo) return [...s.fijo.txt][s.fijo.pos];
        const j = Arcade[s.id]; const o = s.obj.filter((x) => !x.fuera).sort((a, b2) => j.urgencia(b2) - j.urgencia(a))[0];
        return o ? [...o.txt][0] : '';
      });
      if (c === null) break;
      const n2 = await p.evaluate(() => (Arcade.s ? Arcade.s.obj.length : 0));
      if (!hecha && (Date.now() - ini > 9000 || (n2 >= 2 && Date.now() - ini > 2500))) { await foto(n); await desborde(n); hecha = true; }
      if (c) await p.keyboard.type(c, { delay: 90 }); else await p.waitForTimeout(120);
    }
    if (parar) await p.evaluate(parar);
    await p.waitForFunction(() => !Arcade.s, null, { timeout: 90000 });
    await p.waitForTimeout(900); await foto(n + '-resultado'); await desborde(n + '-resultado');
  };
  await jugar('regate', { ms: 16000, foto: '02-regate', parar: () => { Arcade.s.vidas = 1; Arcade.s.obj.forEach((o) => (o.v *= 6)); } });
  await jugar('escuadras', { ms: 14000, foto: '03-escuadras', parar: () => { Arcade.s.restante = 300; } });
  await jugar('minuto', { ms: 14000, foto: '04-minuto', parar: () => { Arcade.s.restante = 300; } });
  // Segunda partida de regate para ver el récord batido
  await jugar('regate', { ms: 22000, foto: '05-regate2', parar: () => { Arcade.s.vidas = 1; Arcade.s.obj.forEach((o) => (o.v *= 6)); } });
  await p.evaluate(() => App.ir('menu')); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('#arcade').scrollIntoView()); await foto('06-menu-records');

  // Fondos de penaltis y portero con dos estadios
  for (const est of ['cesped', 'noche']) {
    await p.evaluate((e) => { App.perfil.estadio = e; App.ir('penaltis'); Penaltis.empezar(MODULOS[3]); }, est);
    await p.waitForTimeout(2300); await foto('07-penaltis-' + est);
    await p.evaluate(() => { App.ir('portero'); Portero.empezar(MODULOS[3]); }); await p.waitForTimeout(4500); await foto('08-portero-' + est);
  }
  await p.evaluate(() => App.ir('menu'));
  console.log(errores.length ? 'ERRORES:\n' + [...new Set(errores)].join('\n') : 'sin errores');
  await b.close();
})();
