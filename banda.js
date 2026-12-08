// Teclagol · banda sonora: música de fondo de cada temática y las canciones del karaoke (audio/<tema>/).
// Música creada con Suno (cuenta Pro de Rekire): letras escritas para el juego, sin ninguna canción ni grupo real.
'use strict';

const Banda = {
  // Canciones con voz que tiene cada temática (audio/<tema>/canciones/<id>.mp3); el resto del karaoke usa el sintetizador
  CANCIONES: {
    futbol: ['grada', 'remontada', 'campeones'],
    musica: ['neon', 'gira', 'ensayo', 'luces'],
    rock: ['trueno', 'carretera', 'garaje', 'luces'],
  },
  VOLUMEN: { menu: 0.3, juego: 0.18, cancion: 0.6 },
  activa: true, quiere: '', cancionId: '', el: null, actual: '', agachada: false, pendiente: false,

  // Qué toca según la pantalla: nada en los vídeos (ya tienen su sonido), la de partida en los juegos y la del menú en el resto
  pantalla(nombre) {
    if (nombre !== 'arcade') this.cancionId = '';
    if (this.cancionId) return this.aplicar();
    this.quiere = nombre === 'video' ? '' : /^(teclear|academia|penaltis|portero|arcade)$/.test(nombre) ? 'juego' : 'menu';
    this.aplicar();
  },
  // Pone la canción del karaoke si la temática la tiene; devuelve si suena
  cancion(id) {
    if (!(this.CANCIONES[Tema.id] || []).includes(id) || !this.activa || !Sonido.activo) return false;
    this.cancionId = id; this.aplicar(); return true;
  },
  // Para los juegos que llevan su propio ritmo sintetizado
  silencio() { this.cancionId = ''; this.quiere = ''; this.aplicar(); },
  get sonandoCancion() { return !!this.cancionId && !!this.el; },

  ruta() {
    if (!this.activa || !Sonido.activo) return '';
    if (this.cancionId) return `audio/${Tema.id}/canciones/${this.cancionId}.mp3?v=1`;
    return this.quiere ? `audio/${Tema.id}/${this.quiere}.mp3?v=1` : '';
  },
  objetivo() { return (this.cancionId ? this.VOLUMEN.cancion : this.VOLUMEN[this.quiere] || 0) * (this.agachada ? 0.3 : 1); },

  aplicar() {
    const ruta = this.ruta();
    if (ruta === this.actual) { this.fundir(this.el, this.objetivo()); return; }
    const viejo = this.el; this.actual = ruta; this.el = null;
    if (viejo) this.fundir(viejo, 0, () => viejo.pause());
    if (!ruta) return;
    const a = new Audio(ruta); a.loop = true; a.volume = 0; a.preload = 'auto'; this.el = a;
    a.addEventListener('error', () => { if (this.el === a) { this.el = null; this.cancionId = ''; } });
    this.tocar();
  },
  tocar() {
    const a = this.el; if (!a) return;
    a.play().then(() => { this.pendiente = false; this.fundir(a, this.objetivo()); }).catch(() => { this.pendiente = true; });
  },
  // Sube o baja el volumen poco a poco
  fundir(a, hasta, luego) {
    if (!a) return; clearInterval(a._fundido); const paso = 0.04;
    a._fundido = setInterval(() => {
      const v = a.volume; const n = v < hasta ? Math.min(hasta, v + paso) : Math.max(hasta, v - paso);
      a.volume = n; if (n === hasta) { clearInterval(a._fundido); if (luego) luego(); }
    }, 40);
  },
  // Mientras habla el entrenador, la música baja
  agachar(audio) {
    this.agachada = true; this.fundir(this.el, this.objetivo());
    const vuelve = () => { if (Sonido.audio && Sonido.audio !== audio) return; this.agachada = false; this.fundir(this.el, this.objetivo()); };
    audio.addEventListener('ended', vuelve); audio.addEventListener('pause', vuelve); audio.addEventListener('error', vuelve);
  },
};

// Los navegadores no dejan sonar nada hasta el primer toque o tecla: entonces arranca lo que estaba esperando
['pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, () => { if (Banda.pendiente) Banda.tocar(); }, true));
// Con la pestaña escondida, silencio
document.addEventListener('visibilitychange', () => { if (!Banda.el) return; if (document.hidden) Banda.el.pause(); else Banda.tocar(); });
