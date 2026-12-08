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
  await p.evaluate(() => { localStorage.clear(); Datos.cargar(); App.perfil = Datos.nuevo('Prueba', 'normal', 'azul', 9, 3); App.perfil.vistos.push('bienvenida', 'postura'); App.ir('menu'); });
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
        if (s.id === 'contra') return s.texto[s.pos];
        if (s.id === 'var') return s.accion && !s.libre ? 'VAR:' + s.accion.teclas.join('|') : '';
        if (s.fijo) return [...s.fijo.txt][s.fijo.pos];
        const j = Arcade[s.id]; const o = s.obj.filter((x) => !x.fuera).sort((a, b2) => j.urgencia(b2) - j.urgencia(a))[0];
        return o ? [...o.txt][0] : '';
      });
      if (c === null) break;
      const n2 = await p.evaluate(() => (Arcade.s ? Arcade.s.obj.length : 0));
      if (!hecha && (Date.now() - ini > (id === 'contra' || id === 'var' ? 3000 : 9000) || (n2 >= 2 && Date.now() - ini > 2500))) { await foto(n); await desborde(n); hecha = true; }
      if (c && c.startsWith('VAR:')) {
        const t = c.slice(4).split('|');
        const mapa = { 'Intro ⏎': 'Enter', Espacio: 'Space', '⌫ Retroceso': 'Backspace', '←': 'ArrowLeft', '→': 'ArrowRight', '↑': 'ArrowUp', '↓': 'ArrowDown', Supr: 'Delete', 'Tab ⇥': 'Tab', Inicio: 'Home', Fin: 'End' };
        if (t[0] === 'Ctrl') await p.keyboard.press('Control+' + t[1].toLowerCase());
        else if (t[1] === 'A') await p.keyboard.press('Shift+A');
        else if (t[1] === '¡ ¿') await p.keyboard.type('¿');
        else if (t[1] === '2') await p.keyboard.type('@');
        else await p.keyboard.press(mapa[t[0]]);
        await p.waitForTimeout(500);
      } else if (c) await p.keyboard.type(c, { delay: 90 }); else await p.waitForTimeout(120);
    }
    if (parar) await p.evaluate(parar);
    await p.waitForFunction(() => !Arcade.s, null, { timeout: 90000 });
    await p.waitForTimeout(900); await foto(n + '-resultado'); await desborde(n + '-resultado');
  };
  await jugar('regate', { ms: 16000, foto: '02-regate', parar: () => { Arcade.s.vidas = 1; Arcade.s.obj.forEach((o) => (o.v *= 6)); } });
  await jugar('escuadras', { ms: 14000, foto: '03-escuadras', parar: () => { Arcade.s.restante = 300; } });
  await jugar('minuto', { ms: 14000, foto: '04-minuto', parar: () => { Arcade.s.restante = 300; } });
  await jugar('contra', { ms: 30000, foto: '04b-contra', parar: () => { const s = Arcade.s; if (s && s.jugando) { s.pos = s.texto.length - 1; Arcade.contra.tecla(s, s.texto[s.pos]); } } });
  await jugar('var', { ms: 15000, foto: '04c-var', parar: () => { Arcade.s.vidas = 1; Arcade.var.fallar(Arcade.s, 'fin de la prueba'); } });
  // Segunda partida de regate para ver el récord batido
  await jugar('regate', { ms: 22000, foto: '05-regate2', parar: () => { Arcade.s.vidas = 1; Arcade.s.obj.forEach((o) => (o.v *= 6)); } });
  await p.evaluate(() => App.ir('menu')); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('#arcade').scrollIntoView()); await foto('06-menu-records');

  // Sobres: dar dos y abrir uno
  await p.evaluate(() => { App.perfil.sobres = 2; App.ir('menu'); }); await p.waitForTimeout(300); await foto('09-menu-sobres', true);
  await p.evaluate(() => App.abrirSobre()); await p.waitForTimeout(500); await foto('10-sobre');
  const reto = await p.evaluate(() => [...document.querySelectorAll('#rt-texto span')].map((x) => x.textContent.replace(/ /g, ' ')).join(''));
  await p.keyboard.type(reto.slice(0, 3), { delay: 120 }); await foto('10b-sobre-reto');
  for (const c of reto.slice(3)) await p.keyboard.type(c, { delay: 90 });
  await p.waitForTimeout(4600); await foto('11-sobre-abierto');
  // Segundo sobre, con un fallo a propósito
  await p.evaluate(() => { document.getElementById('apertura').remove(); App.perfil.sobres = 1; App.abrirSobre(); }); await p.waitForTimeout(400);
  const reto2 = await p.evaluate(() => [...document.querySelectorAll('#rt-texto span')].map((x) => x.textContent.replace(/ /g, ' ')).join(''));
  await p.keyboard.type('#'); for (const c of reto2) await p.keyboard.type(c, { delay: 60 });
  await p.waitForTimeout(4600); await foto('11b-sobre-con-fallo');
  await p.evaluate(() => { const a = document.getElementById('apertura'); if (a) a.remove(); });
  await p.evaluate(() => App.ir('album')); await p.waitForTimeout(300); await foto('12-album', true);
  await p.evaluate(() => { App.perfil.monedas = 900; App.ir('tienda'); }); await p.waitForTimeout(500); await foto('13-tienda', true);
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
