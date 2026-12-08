// Prueba la temática de música: crea un perfil, recorre menú, karaoke, monta el escenario, los juegos del curso,
// tienda, álbum y ajustes, y vuelve al fútbol para ver que no se queda nada cambiado.
//   node C:/IAS/edades/mecanografia/herramientas/probar-musica.js [url] [ancho] [alto]
const path = require('path');
const RAIZ = 'C:/IAS';
process.env.PLAYWRIGHT_BROWSERS_PATH = path.join(RAIZ, 'shared', 'pw', 'browsers');
const { chromium } = require(path.join(RAIZ, 'shared', 'pw', 'node_modules', 'playwright'));

const url = process.argv[2] || 'http://127.0.0.1:8791/';
const ancho = +(process.argv[3] || 1440); const alto = +(process.argv[4] || 900);
const dir = path.join(__dirname, '..', 'capturas'); require('fs').mkdirSync(dir, { recursive: true });
const errores = []; const faltan = new Set();

(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: ancho, height: alto } })).newPage();
  p.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errores.push(m.text()); });
  p.on('pageerror', (e) => errores.push('EXCEPCION ' + e.message));
  p.on('response', (r) => { if (r.status() === 404) faltan.add(r.url().replace(/^.*?\/(img|video|voz)\//, '$1/')); });
  const foto = (n, completa) => p.screenshot({ path: path.join(dir, `mu-${n}-${ancho}.png`), fullPage: !!completa });
  const desborde = async (n) => { const d = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (d > 1) errores.push(`desborde horizontal de ${d}px en ${n}`); };

  await p.goto(url);
  await p.evaluate(() => { localStorage.clear(); Datos.cargar(); App.ir('nuevo'); });
  await p.click('#n-tema button[data-v="musica"]'); await p.fill('#n-nombre', 'Prueba');
  await foto('00-nuevo', true); await desborde('nuevo');
  const t = await p.evaluate(() => ({ titulo: document.querySelector('#p-nuevo h2').textContent, dorsal: document.querySelector('#n-dorsal-caja').hidden }));
  if (t.titulo !== 'Nuevo talento' || !t.dorsal) errores.push('el formulario no cambia a música: ' + JSON.stringify(t));
  await p.evaluate(() => { App.borrador.inicio = 3; App.crear(); });
  await p.waitForTimeout(400);
  await p.evaluate(() => { App.perfil.vistos.push('bienvenida', 'm4', 'postura'); App.perfil.monedas = 900; App.perfil.misiones['m4.0'] = 3; App.ir('menu'); });
  await p.waitForTimeout(500); await foto('01-menu'); await desborde('menu'); await foto('01-menu-completo', true);
  const menu = await p.evaluate(() => ({ tema: document.body.dataset.tema, gira: document.querySelector('[data-t="temporada"]').textContent,
    m1: MODULOS[0].nombre, arcade: [...document.querySelectorAll('#arcade .carta-arcade b')].map((x) => x.textContent) }));
  if (menu.tema !== 'musica' || menu.m1 !== 'Audición' || !menu.arcade.includes('Karaoke')) errores.push('menú sin temática de música: ' + JSON.stringify(menu));

  // Karaoke: escribe la canción entera
  await p.evaluate(() => Arcade.empezar('karaoke')); await p.waitForTimeout(3600);
  for (let n = 0; n < 400; n++) {
    const c = await p.evaluate(() => { const s = Arcade.s; if (!s || !s.jugando) return null; if (s.pausa) return ''; return s.letras[s.pos]; });
    if (c === null) break; if (n === 25) await foto('02-karaoke');
    if (c) await p.keyboard.type(c, { delay: 70 }); else await p.waitForTimeout(150);
  }
  await p.waitForFunction(() => !Arcade.s, null, { timeout: 60000 }); await p.waitForTimeout(800); await foto('03-karaoke-resultado'); await desborde('karaoke');

  // Monta el escenario: monta piezas durante unos segundos
  await p.evaluate(() => Arcade.empezar('montaje')); await p.waitForTimeout(3600);
  const ini = Date.now();
  while (Date.now() - ini < 15000) {
    const c = await p.evaluate(() => { const s = Arcade.s; if (!s || !s.jugando) return null; if (s.fijo) return [...s.fijo.txt][s.fijo.pos]; const o = s.obj[0]; return o ? [...o.txt][0] : ''; });
    if (c === null) break; if (c) await p.keyboard.type(c, { delay: 70 }); else await p.waitForTimeout(100);
  }
  await foto('04-montaje'); await desborde('montaje');
  await p.evaluate(() => { Arcade.s.restante = 200; }); await p.waitForFunction(() => !Arcade.s, null, { timeout: 30000 });
  await p.waitForTimeout(800); await foto('05-montaje-resultado');

  // Juegos del curso con la piel de música
  await p.evaluate(() => { App.ir('penaltis'); Penaltis.empezar(MODULOS[3]); }); await p.waitForTimeout(2300); await foto('06-nota');
  await p.evaluate(() => { App.ir('portero'); Portero.empezar(MODULOS[3]); }); await p.waitForTimeout(4500); await foto('07-lluvia');
  await p.evaluate(() => App.empezar(MODULOS[4], 5)); await p.waitForTimeout(800); await p.keyboard.type('a'); await p.waitForTimeout(600); await foto('08-batalla');
  await p.evaluate(() => App.ir('tienda')); await p.waitForTimeout(500); await foto('09-tienda', true); await desborde('tienda');
  await p.click('#p-tienda .articulo[data-t="look"][data-id="lentejuelas"]'); await p.waitForTimeout(300);
  if (!(await p.evaluate(() => App.perfil.look === 'lentejuelas'))) errores.push('no se pudo comprar un vestuario');
  await p.evaluate(() => { App.perfil.sobres = 1; App.ir('album'); }); await p.waitForTimeout(300); await foto('10-album', true);
  await p.evaluate(() => App.abrirSobre()); await p.waitForTimeout(500); await foto('11-sobre');
  await p.evaluate(() => { const a = document.getElementById('apertura'); if (a) a.remove(); App.ir('trofeos'); }); await p.waitForTimeout(300); await foto('12-premios', true);
  await p.evaluate(() => App.ir('ajustes')); await p.waitForTimeout(300); await foto('13-ajustes', true);
  // Volver al fútbol desde ajustes: todo vuelve a su sitio
  await p.click('#a-temas button[data-v="futbol"]'); await p.evaluate(() => App.ir('menu')); await p.waitForTimeout(400);
  const vuelta = await p.evaluate(() => ({ tema: document.body.dataset.tema, m1: MODULOS[0].nombre, a: CROMOS[0].nombre, gira: document.querySelector('[data-t="temporada"]').textContent }));
  if (vuelta.tema !== 'futbol' || vuelta.m1 !== 'Pretemporada' || vuelta.a !== 'Ana Acrobacia' || vuelta.gira !== 'La temporada') errores.push('no vuelve al fútbol: ' + JSON.stringify(vuelta));
  await foto('14-futbol');
  console.log(faltan.size ? 'IMÁGENES QUE FALTAN (' + faltan.size + '): ' + [...faltan].sort().join(' ') : 'sin imágenes que falten');
  console.log(errores.length ? 'ERRORES:\n' + [...new Set(errores)].join('\n') : 'sin errores');
  await b.close();
})();
