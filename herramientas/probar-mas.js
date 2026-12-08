// Prueba los juegos arcade de arcade-mas.js: un «bot» dentro de la página los juega, se hacen capturas a mitad
// de partida y se comprueba que cada uno termina en la pantalla de resultado sin errores.
//   node C:/IAS/edades/mecanografia/herramientas/probar-mas.js [url] [ancho] [alto] [tema]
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
  const p = await (await b.newContext({ viewport: { width: ancho, height: alto } })).newPage();
  p.on('console', (m) => { if (m.type() === 'error' && !/mp4|mp3|404/.test(m.text())) errores.push(m.text()); });
  p.on('pageerror', (e) => errores.push('EXCEPCION ' + e.message));
  const foto = (n) => p.screenshot({ path: path.join(dir, `mas-${n}-${tema}-${ancho}.png`) });
  await p.goto(url);
  await p.evaluate((t) => {
    localStorage.clear(); Datos.cargar(); const q = Datos.nuevo('Prueba', 'normal', 'azul', 9, 3); q.tema = t; q.vistos.push('bienvenida', 'postura');
    MODULOS.forEach((m, i) => m.misiones.forEach((x, j) => (q.misiones[i + '-' + j] = 2))); App.perfil = q; App.ir('menu');
    // El bot: pulsa teclas como lo haría un jugador, según el juego
    window.pulsar = (k) => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
    window.bot = { modo: 'bien', id: setInterval(() => {
      const s = Arcade.s; if (!s || !s.jugando || bot.modo === 'quieto') return;
      if (s.id === 'ritmo') { const o = s.obj.find((x) => Math.abs(x.t - s.viaje) < 50); if (o) pulsar(o.c); }
      else if (s.id === 'memoria') { if (s.fase === 'escribir' && Math.random() < 0.25) pulsar(bot.modo === 'mal' ? '#' : s.seq[s.pos]); }
      else if (s.id === 'canticos' || s.id === 'karaoke') { if (!s.pausa && Math.random() < 0.6) pulsar(s.letras[s.pos]); }
      else if (s.id === 'autografos' && Math.random() < 0.5) {
        const o = s.fijo || s.obj.slice().sort((a, b2) => (1 - b2.vida / b2.total) - (1 - a.vida / a.total))[0]; if (o) pulsar([...o.txt][o.pos || 0]);
      }
    }, 16) };
  }, tema);
  await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('#arcade').scrollIntoView()); await foto('00-menu');
  const n = await p.evaluate(() => document.querySelectorAll('#arcade .carta-arcade').length);
  const esperadas = tema === 'futbol' ? 9 : 8; if (n !== esperadas) errores.push(`el menú tiene ${n} juegos y debían ser ${esperadas}`);

  const juego = async (id, { antes, ms, final, max = 40000 }) => {
    await p.evaluate(([x, a]) => { bot.modo = 'bien'; if (a) eval(a); Arcade.empezar(x); }, [id, antes || '']);
    await p.waitForTimeout(ms); await foto(id);
    if (final) await p.evaluate((f) => eval(f), final);
    try { await p.waitForFunction(() => App.pantalla === 'resultado', null, { timeout: max }); }
    catch { errores.push(`${id}: no llegó a la pantalla de resultado`); await foto(id + '-atasco'); return; }
    const r = await p.evaluate(() => ({ pts: +document.querySelector('#p-resultado .cifra b')?.textContent.replace(/\D/g, '') || 0 }));
    if (!r.pts) errores.push(`${id}: 0 puntos con el bot jugando`);
    await foto(id + '-fin');
  };
  await juego('ritmo', { antes: 'Arcade.ritmo.DURACION = 16000', ms: 9000 });
  // Autógrafos: primero sin jugar (para ver la cola en la captura), luego jugando y al final se deja de jugar
  await juego('autografos', { antes: "setTimeout(() => (bot.modo = 'quieto'), 3600)", ms: 5200, final: "bot.modo = 'bien'; setTimeout(() => (bot.modo = 'quieto'), 5000)" });
  await juego('memoria', { ms: 9000, final: "bot.modo = 'mal'" });
  if (tema === 'futbol') await juego('canticos', { ms: 7000, max: 90000 });
  // Al salir a mitad de partida no debe quedar nada sonando ni el teclado capturado
  await p.evaluate(() => { Arcade.empezar('ritmo'); }); await p.waitForTimeout(4500);
  await p.evaluate(() => App.salir()); await p.waitForTimeout(300);
  if (await p.evaluate(() => !!(Arcade.s || Entrada.fn || Melodia.timer))) errores.push('al salir del ritmo queda la partida, el teclado o la música activos');
  const d = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (d > 1) errores.push(`desborde horizontal de ${d}px`);
  await b.close();
  console.log(errores.length ? 'ERRORES:\n' + errores.join('\n') : `OK juegos nuevos ${tema} ${ancho}x${alto}`);
  process.exit(errores.length ? 1 : 0);
})();
