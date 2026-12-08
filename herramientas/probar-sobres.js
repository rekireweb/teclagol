// Prueba los sobres de cromos de principio a fin: comprar en la tienda, superar el reto, ver las tres cartas
// dadas la vuelta y salir con «Seguir»; luego encadena «Abrir otro» y abre uno desde el menú.
//   node C:/IAS/edades/mecanografia/herramientas/probar-sobres.js [url] [ancho] [alto] [tema]
const path = require('path');
const RAIZ = 'C:/IAS';
process.env.PLAYWRIGHT_BROWSERS_PATH = path.join(RAIZ, 'shared', 'pw', 'browsers');
const { chromium } = require(path.join(RAIZ, 'shared', 'pw', 'node_modules', 'playwright'));

const url = process.argv[2] || 'http://127.0.0.1:8791/';
const ancho = +(process.argv[3] || 1440); const alto = +(process.argv[4] || 900); const tema = process.argv[5] || 'futbol';
const dir = path.join(__dirname, '..', 'capturas'); require('fs').mkdirSync(dir, { recursive: true });
const errores = [];

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: ancho, height: alto }, hasTouch: ancho < 600, isMobile: ancho < 600 });
  const p = await ctx.newPage();
  p.on('console', (m) => { if (m.type() === 'error' && !/mp4|mp3|mister\.png|404/.test(m.text())) errores.push(m.text()); });
  p.on('pageerror', (e) => errores.push('EXCEPCION ' + e.message));
  const foto = (n) => p.screenshot({ path: path.join(dir, `so-${n}-${tema}-${ancho}.png`) });
  const pulsar = (sel) => (ancho < 600 ? p.tap(sel) : p.click(sel));

  await p.goto(url);
  await p.evaluate((t) => { localStorage.clear(); Datos.cargar(); App.perfil = Datos.nuevo('Prueba', 'normal', 'azul', 9, 3); App.perfil.tema = t; App.perfil.vistos.push('bienvenida', 'postura'); App.perfil.monedas = 500; App.ir('tienda'); }, tema);
  await p.waitForTimeout(500);

  // Teclea el reto que haya en pantalla y espera a que salgan los botones del final
  const superar = async (n) => {
    if (!(await p.$('#apertura'))) { errores.push(`${n}: no se abrió el sobre`); return false; }
    const reto = await p.evaluate(() => [...document.querySelectorAll('#apertura .reto-texto span')].map((x) => x.textContent.replace(/\u00a0/g, ' ')).join(''));
    for (const c of reto) { if (/^[ -~]$/.test(c)) await p.keyboard.type(c, { delay: 40 }); else await p.evaluate((k) => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })), c); }
    try { await p.waitForSelector('#apertura .ap-cerrar', { timeout: 8000 }); } catch { errores.push(`${n}: no salieron los botones finales`); await foto(n); return false; }
    await p.waitForTimeout(800);
    const vistas = await p.evaluate(() => document.querySelectorAll('#apertura .giro.vista').length);
    if (vistas !== 3) errores.push(`${n}: ${vistas} de 3 cartas dadas la vuelta`);
    await foto(n); return true;
  };

  // 1. Comprar en la tienda
  const antes = await p.evaluate(() => App.perfil.monedas);
  await p.locator('#ti-sobre').scrollIntoViewIfNeeded(); await pulsar('#ti-sobre'); await p.waitForTimeout(500);
  const despues = await p.evaluate(() => App.perfil.monedas);
  if (antes - despues !== 120) errores.push(`tienda: las monedas pasan de ${antes} a ${despues}`);
  if (await superar('1-tienda')) {
    if (await p.$('#apertura .ap-otro')) errores.push('tienda: sale «Abrir otro» sin sobres');
    await pulsar('#apertura .ap-cerrar'); await p.waitForTimeout(400);
    if (await p.$('#apertura')) errores.push('tienda: «Seguir» no cierra el sobre');
    if (await p.evaluate(() => App.pantalla) !== 'tienda') errores.push('tienda: «Seguir» no vuelve a la tienda');
    const cromos = await p.evaluate(() => Object.keys(App.perfil.cromos).length);
    if (!cromos) errores.push('tienda: el álbum sigue vacío');
  }

  // 2. Dos sobres seguidos con «Abrir otro», y la tecla Intro en el menú después
  await p.evaluate(() => { App.perfil.sobres = 2; App.ir('menu'); }); await p.waitForTimeout(300);
  await p.evaluate(() => App.abrirSobre()); await p.waitForTimeout(300);
  if (await superar('2-menu')) {
    await pulsar('#apertura .ap-otro'); await p.waitForTimeout(400);
    if ((await p.$$('.apertura')).length !== 1) errores.push('«Abrir otro»: hay más de una apertura a la vez');
    if (await superar('3-otro')) { await pulsar('#apertura .ap-album'); await p.waitForTimeout(400); if (await p.evaluate(() => App.pantalla) !== 'album') errores.push('«Ver el álbum» no lleva al álbum'); }
  }

  // 3. Salir a mitad del reto (Escape) no debe dejar el teclado capturado
  await p.evaluate(() => { App.perfil.sobres = 1; App.ir('menu'); App.abrirSobre(); }); await p.waitForTimeout(300);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  if (await p.$('#apertura')) errores.push('Escape no cierra el sobre');
  if (await p.evaluate(() => !!Entrada.fn)) errores.push('tras cerrar el sobre el teclado sigue capturado');

  // 3b. Lo que bloqueaba a los niños: abrir con el botón del menú y pulsar Intro/espacio (el botón seguía con el foco)
  await p.evaluate(() => { App.perfil.sobres = 1; App.ir('menu'); }); await p.waitForTimeout(300);
  await p.locator('.pantalla.activa button[onclick="App.abrirSobre()"]').first().click(); await p.waitForTimeout(300);
  await p.keyboard.press('Enter'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  if ((await p.$$('.apertura')).length !== 1) errores.push('Intro tras abrir desde el menú: más de una apertura');
  if (await superar('3b-intro')) {
    await p.keyboard.press('Enter'); await p.keyboard.press(' '); await p.waitForTimeout(300);
    if ((await p.$$('.apertura')).length !== 1) errores.push('Intro con las cartas abiertas: se montó otra apertura');
    await pulsar('#apertura .ap-cerrar'); await p.waitForTimeout(300);
    if (await p.$('.apertura')) errores.push('Intro: «Seguir» deja un sobre debajo');
  }

  // 3c. Sin monedas, la tienda explica lo que falta en vez de no hacer nada
  await p.evaluate(() => { App.perfil.monedas = 30; App.ir('tienda'); }); await p.waitForTimeout(300);
  await p.locator('#ti-sobre').scrollIntoViewIfNeeded(); await pulsar('#ti-sobre'); await p.waitForTimeout(300);
  if (!(await p.evaluate(() => /faltan/i.test(document.querySelector('#modal:not([hidden])')?.textContent || '')))) errores.push('tienda sin monedas: no avisa');
  await foto('3c-sin-monedas'); await p.evaluate(() => App.cerrarModal());

  // 4. Doble llamada (doble toque) no debe montar dos aperturas
  await p.evaluate(() => { App.perfil.sobres = 2; App.abrirSobre(); App.abrirSobre(); }); await p.waitForTimeout(300);
  if ((await p.$$('.apertura')).length !== 1) errores.push('doble toque: dos aperturas a la vez');
  await superar('4-doble');

  await b.close();
  console.log(errores.length ? 'ERRORES:\n' + errores.join('\n') : `OK sobres ${tema} ${ancho}x${alto}`);
  process.exit(errores.length ? 1 : 0);
})();
