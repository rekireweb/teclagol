// Recorre las 10 lecciones de la Escuela de teclado con teclas simuladas y deja capturas.
//   node C:/IAS/edades/mecanografia/herramientas/probar-escuela.js [url] [ancho]
const path = require('path');
const RAIZ = 'C:/IAS';
process.env.PLAYWRIGHT_BROWSERS_PATH = path.join(RAIZ, 'shared', 'pw', 'browsers');
const { chromium } = require(path.join(RAIZ, 'shared', 'pw', 'node_modules', 'playwright'));
const url = process.argv[2] || 'http://127.0.0.1:8791/'; const ancho = +(process.argv[3] || 1440);
const dir = path.join(__dirname, '..', 'capturas'); const fallos = [];

(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: ancho, height: 900 } })).newPage();
  p.on('pageerror', (e) => fallos.push('EXCEPCION ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/mp4|mp3|404|ERR_/.test(m.text())) fallos.push(m.text()); });
  // Las teclas se mandan como eventos: así valen también ¡ ¿ @ €, que Playwright no sabe pulsar en un teclado inglés
  const tecla = (key, code, ctrl) => p.evaluate(([k, c, ct]) => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, code: c || '', ctrlKey: !!ct, bubbles: true, cancelable: true })), [key, code, ctrl]);
  const texto = async (t) => { for (const c of [...t]) await tecla(c, c === ' ' ? 'Space' : ''); };
  const estado = () => p.evaluate(() => (Academia.s ? { n: Academia.s.n, tipo: Academia.s.p.tipo, espera: !!Academia.s.espera, p: { ...Academia.s.p, meta: undefined }, e: Academia.s.e, i: Academia.s.i } : null));
  const guiones = {
    golx: [['Backspace']], xgol: [['Delete']], 'balxón': [['ArrowLeft'], ['ArrowLeft'], ['Backspace']], porteo: [['ArrowLeft'], ['r']],
    'omos campeone': [['Home'], ['S'], ['End'], ['s']], 'ola, equipo': [['Home'], ['H'], ['End'], ['.']],
    'gol ': [['a', 'KeyA', 1], ['c', 'KeyC', 1], ['End'], ['v', 'KeyV', 1], ['v', 'KeyV', 1]],
    equipo: [['a', 'KeyA', 1], ['Delete'], ['z', 'KeyZ', 1]], 'pase ': [['a', 'KeyA', 1], ['x', 'KeyX', 1], ['v', 'KeyV', 1], ['v', 'KeyV', 1]],
  };

  await p.goto(url); await p.click('.perfil.nuevo'); await p.fill('#n-nombre', 'Escuela'); await p.click('#n-crear'); await p.click('#v-saltar');
  await p.waitForTimeout(300); await p.screenshot({ path: path.join(dir, `esc-menu-${ancho}.png`), fullPage: true });
  const total = await p.evaluate(() => LECCIONES.length);
  for (let l = 0; l < total; l++) {
    await p.evaluate((n) => document.querySelector(`#escuela [data-l="${n}"]`).click(), l); if (l === 0) { await p.waitForTimeout(300); await p.click('#v-saltar'); }
    await p.waitForTimeout(250); let fotos = 0;
    for (let v = 0; v < 400; v++) {
      const s = await estado(); if (!s) break; if (s.espera) { await p.waitForTimeout(120); continue; }
      if (fotos === s.n && fotos < 8) { await p.screenshot({ path: path.join(dir, `esc-${l}-${s.n}-${ancho}.png`) }); fotos++; }
      const q = s.p;
      if (s.tipo === 'tecla') { for (let k = 0; k < q.veces; k++) await (q.tecla.ctrl ? tecla(q.tecla.letra, '', 1) : tecla(q.tecla.code === 'Space' ? ' ' : q.tecla.code, q.tecla.code)); }
      else if (s.tipo === 'escribir') await texto(q.texto);
      else if (s.tipo === 'editar') { for (const [k, c, ct] of guiones[q.inicial] || []) await tecla(k, c || k, ct); if (!guiones[q.inicial]) fallos.push('sin guion para ' + q.inicial); }
      else if (s.tipo === 'flechas') { const e = s.e; await tecla(e.x < e.bx ? 'ArrowRight' : e.x > e.bx ? 'ArrowLeft' : e.y < e.by ? 'ArrowDown' : 'ArrowUp'); }
      else if (s.tipo === 'campos') { for (const [, valor] of q.campos) { await texto(valor); await tecla('Tab', 'Tab'); } await tecla('Enter', 'Enter'); }
      await p.waitForTimeout(40);
    }
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({ pantalla: App.pantalla, hechas: Academia.hechas(App.perfil) }));
    console.log(`leccion ${l + 1}: ${r.pantalla === 'resultado' && r.hechas === l + 1 ? 'bien' : 'FALLO ' + JSON.stringify(r)}`);
    if (r.pantalla !== 'resultado' || r.hechas !== l + 1) fallos.push('leccion ' + (l + 1));
    if (l === 0) await p.screenshot({ path: path.join(dir, `esc-resultado-${ancho}.png`), fullPage: true });
    const d = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (d > 1) fallos.push('desborde ' + d);
    await p.evaluate(() => App.ir('menu')); await p.waitForTimeout(150);
  }
  // Teclas equivocadas no rompen nada y cuentan como fallo
  await p.evaluate(() => document.querySelector('#escuela [data-l="0"]').click()); await tecla('x', 'KeyX'); await tecla('Tab', 'Tab');
  const f = await p.evaluate(() => Academia.s.fallos); if (f !== 2) fallos.push('fallos contados: ' + f);
  console.log('trofeos de escuela:', await p.evaluate(() => Object.keys(App.perfil.trofeos).filter((k) => k.startsWith('escuela')).join(',')));
  console.log(fallos.length ? 'FALLOS:\n' + fallos.join('\n') : 'todo bien'); await b.close();
})();
