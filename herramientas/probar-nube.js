// Prueba de extremo a extremo del guardado en servidor y del panel para padres, contra la web publicada.
//   node C:/IAS/edades/mecanografia/herramientas/probar-nube.js [url]
// Crea una familia «PRUEBA-AUTOMATICA» (imprime su código para poder borrarla después).
const path = require('path');
const RAIZ = 'C:/IAS';
process.env.PLAYWRIGHT_BROWSERS_PATH = path.join(RAIZ, 'shared', 'pw', 'browsers');
const { chromium } = require(path.join(RAIZ, 'shared', 'pw', 'node_modules', 'playwright'));
const url = process.argv[2] || 'https://edades.rekire.com/mecanografia/';
const dir = path.join(__dirname, '..', 'capturas');
const CLAVE = 'prueba-' + Math.random().toString(36).slice(2, 10);
const fallos = []; const ok = (c, t) => { console.log((c ? 'bien  ' : 'FALLO ') + t); if (!c) fallos.push(t); };

(async () => {
  const b = await chromium.launch();
  const nuevo = async (ancho) => { const c = await b.newContext({ viewport: { width: ancho, height: 900 } }); const p = await c.newPage(); p.on('pageerror', (e) => fallos.push('EXCEPCION ' + e.message)); return p; };
  const api = (p, datos) => p.evaluate((d) => fetch('api.php', { method: 'POST', body: JSON.stringify(d) }).then((r) => r.json()), datos);

  // Equipo A: jugador nuevo, familia nueva, una misión
  const a = await nuevo(1440); await a.goto(url);
  await a.click('.perfil.nuevo'); await a.fill('#n-nombre', 'Prueba'); await a.click('#n-crear'); await a.click('#v-saltar');
  await a.evaluate(() => App.ir('perfiles'));
  await a.click('#nube-crear'); await a.fill('#f-nombre', 'PRUEBA-AUTOMATICA'); await a.fill('#f-clave', CLAVE); await a.click('#f-ok');
  await a.waitForSelector('.codigo'); const codigo = (await a.textContent('.codigo')).trim(); console.log('codigo de la familia de prueba:', codigo);
  ok(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(codigo), 'se crea la familia y da un código');
  await a.click('#modal [data-enter]'); await a.screenshot({ path: path.join(dir, 'nube-perfiles-1440.png'), fullPage: true });
  await a.click('.perfil[data-p]'); await a.click('#continuar'); await a.click('#v-saltar');
  for (let i = 0; i < 600; i++) { const c = await a.evaluate(() => (Teclear.s ? Teclear.s.chars[Teclear.s.pos] : null)); if (c == null) break; await a.keyboard.type(c, { delay: 15 }); }
  await a.waitForTimeout(4500);   // el envío sale a los 2,5 s
  const enA = await a.evaluate(() => ({ est: contarEstrellas(App.perfil), teclas: Object.keys(App.perfil.teclas).length, cromos: Object.keys(App.perfil.cromos).length, id: App.perfil.id }));
  ok(enA.est > 0 && enA.teclas >= 4, `equipo A: misión superada (${enA.est} estrellas, ${enA.teclas} teclas, ${enA.cromos} cromos)`);

  // Equipo B: entra con el código y debe ver lo mismo
  const c = await nuevo(390); await c.goto(url);
  await c.click('#nube-entrar'); await c.fill('#f-codigo', codigo.toLowerCase().replace('-', '')); await c.click('#f-ok');
  await c.waitForSelector('.perfil[data-p]');
  const enB = await c.evaluate(() => { const p = Datos.todo.perfiles[0]; return { est: contarEstrellas(p), teclas: Object.keys(p.teclas).length, cromos: Object.keys(p.cromos).length, mapas: ['teclas', 'cromos', 'trofeos', 'derrotas', 'dias', 'misiones'].every((k) => !Array.isArray(p[k])) }; });
  ok(enB.est === enA.est && enB.teclas === enA.teclas && enB.cromos === enA.cromos, 'equipo B: el jugador llega igual por el código');
  ok(enB.mapas, 'equipo B: los mapas vacíos llegan como objetos, no como listas');
  await c.screenshot({ path: path.join(dir, 'nube-perfiles-390.png'), fullPage: true });
  // B gana algo y A lo recibe al recargar
  await c.click('.perfil[data-p]');
  await c.evaluate(() => { App.perfil.trofeos.prueba = hoy(); App.perfil.cromos.z = 1; App.perfil.monedas += 77; Datos.guardar(); });
  await c.waitForTimeout(4500); await a.reload(); await a.waitForTimeout(2500);
  const deVuelta = await a.evaluate(() => { const p = Datos.todo.perfiles[0]; return !!p.trofeos.prueba && p.cromos.z === 1; });
  ok(deVuelta, 'equipo A: recibe lo ganado en el equipo B (trofeo y cromo)');

  // Seguridad
  const mal = await api(a, { accion: 'padres', codigo, clave: 'no-es-esta' }); ok(mal.ok === false, 'panel: contraseña incorrecta rechazada');
  const otro = await api(a, { accion: 'entrar', codigo: 'ZZZZ-9999' }); ok(otro.ok === false, 'código inexistente rechazado');
  const sucio = { id: 'pxss12345', nombre: '<img src=x onerror=alert(1)>', teclas: { '<b>': { p: '<i>', t: 1, n: 1 }, a: { p: 0.9, t: 300, n: 30 } }, misiones: { 'm1.0': '<script>alert(1)</script>', '<x>': 3 },
    historial: [{ f: '"><img src=x onerror=alert(1)>', ppm: '<b>9</b>', prec: 50 }], diploma: { fecha: '<svg onload=alert(1)>', ppm: '<u>1</u>', prec: 1 }, diaria: { texto: '<img src=x onerror=alert(1)>', tipo: 'x', meta: 1 },
    dorsal: '<b>', camiseta: '"><script>', modificado: 9e15, vistos: ['<x>'], compras: ['<y>'] };
  await api(a, { accion: 'guardar', codigo, perfil: sucio });
  const leido = await api(a, { accion: 'padres', codigo, clave: CLAVE }); const x = leido.perfiles.find((p) => p.id === 'pxss12345');
  ok(x && !/[<>"]/.test(JSON.stringify(x).replace(/"/g, '')) && x.modificado < Date.now() + 6e5, 'un jugador con HTML se guarda ya limpio y con la fecha acotada');
  ok(leido.perfiles.length === 2, 'panel: con la contraseña buena devuelve los jugadores');

  // Panel para padres
  const d = await nuevo(1440); let dialogo = false; d.on('dialog', (g) => { dialogo = true; g.dismiss(); });
  await d.goto(url + 'padres.html'); await d.fill('#pa-codigo', codigo); await d.fill('#pa-clave', CLAVE); await d.click('#pa-ok');
  await d.waitForSelector('.padre'); await d.waitForTimeout(500);
  ok((await d.locator('.padre').count()) === 2 && !dialogo, 'panel: pinta los dos jugadores sin ejecutar nada');
  ok((await d.locator('.padre img, .padre script, .padre svg').count()) === 0, 'panel: no hay etiquetas inyectadas');
  await d.screenshot({ path: path.join(dir, 'padres-1440.png'), fullPage: true });
  await d.setViewportSize({ width: 390, height: 800 }); await d.waitForTimeout(300); await d.screenshot({ path: path.join(dir, 'padres-390.png'), fullPage: true });
  ok((await d.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 1, 'panel: sin desborde horizontal en móvil');
  // El juego tampoco ejecuta el jugador sucio
  await c.reload(); await c.waitForTimeout(2500); let dial2 = false; c.on('dialog', (g) => { dial2 = true; g.dismiss(); });
  await c.evaluate(() => { App.ir('perfiles'); }); await c.waitForTimeout(300);
  ok((await c.locator('#lista-perfiles img, #lista-perfiles script').count()) === 0 && !dial2, 'juego: el jugador sucio no inyecta nada');
  // Borrado desde el panel (deja la familia vacía)
  for (const id of ['pxss12345', enA.id]) await api(a, { accion: 'borrar', codigo, clave: CLAVE, id });
  const vacio = await api(a, { accion: 'entrar', codigo }); ok(vacio.perfiles.length === 0, 'borrar: la familia queda sin jugadores');
  console.log(fallos.length ? 'FALLOS:\n' + fallos.join('\n') : 'todo bien'); await b.close();
})();
