// Charlas del míster de Teclagol (curso de mecanografía de edades.rekire.com/mecanografia). 16:9, 1280x720.
// Una ilustración a sangre con zoom lento, el rótulo de la competición, las teclas nuevas que saltan
// cuando el míster las nombra y subtítulos karaoke. No usa la plantilla de Rekire.
//   build y render: edades/mecanografia/video-fuente/charlas.py
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as cargarLilita} from '@remotion/google-fonts/LilitaOne';
import {loadFont as cargarNunito} from '@remotion/google-fonts/Nunito';

const {fontFamily: TITULO} = cargarLilita('normal', {weights: ['400'], subsets: ['latin', 'latin-ext']});
const {fontFamily: TEXTO} = cargarNunito('normal', {weights: ['800', '900'], subsets: ['latin', 'latin-ext']});

const VERDE = '#2f9e44';
const VERDE_F = '#1b5e28';
const ORO = '#f5b301';
const TINTA = '#14261a';
// El color de cada tecla es el de su dedo, igual que en el juego
const DEDOS = {mi: '#ff8a8a', ai: '#ffb86b', ci: '#ffe066', ii: '#8be08b', id: '#6fd3e6', cd: '#8fa8ff', ad: '#c79bff', md: '#ff9bd2'};
const DEDO = {};
Object.entries({mi: 'qaz⇧', ai: 'wsx', ci: 'edc', ii: 'rfvtgb', id: 'yhnujm', cd: 'ik,', ad: 'ol.', md: 'pñ´'})
  .forEach(([d, ks]) => [...ks].forEach((k) => (DEDO[k] = d)));

const limpiar = (p) => p.toLowerCase().normalize('NFD').replace(/[^a-z0-9ñ]/g, '');
const entre = (s, a, b, x, y) => interpolate(s, [a, b], [x, y], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

// Parte la locución en renglones de subtítulo: corta en la puntuación o cada ~7 palabras
const renglones = (palabras) => {
  const out = []; let act = [];
  palabras.forEach((p) => {
    act.push(p);
    const fin = /[.!?:]$/.test(p.p) || (act.length >= 5 && /[,;]$/.test(p.p)) || act.length >= 8;
    if (fin) { out.push(act); act = []; }
  });
  if (act.length) out.push(act);
  return out;
};

const Subtitulos = ({palabras, retardo}) => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig(); const s = frame / fps - retardo;
  const filas = renglones(palabras);
  const fila = filas.find((f, i) => s < (filas[i + 1] ? filas[i + 1][0].t : f[f.length - 1].f + 0.6));
  if (!fila || s < fila[0].t - 0.15) return null;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: 44, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: 'rgba(12,24,16,.82)', borderRadius: 22, padding: '12px 26px', fontFamily: TEXTO, fontWeight: 900,
        fontSize: 40, lineHeight: 1.25, color: '#fff', textAlign: 'center', maxWidth: 1080}}>
        {fila.map((p, i) => (
          <span key={i} style={{color: s >= p.t ? ORO : '#fff', marginRight: 11, display: 'inline-block',
            transform: `scale(${s >= p.t && s < p.f ? 1.08 : 1})`}}>{p.p}</span>
        ))}
      </div>
    </div>
  );
};

const Tecla = ({k, desde}) => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig();
  const e = spring({frame: frame - desde * fps, fps, config: {damping: 9, stiffness: 170}});
  const ancha = k.length > 1;
  return (
    <div style={{transform: `scale(${e}) rotate(${(1 - e) * -25}deg)`, opacity: e > 0.01 ? 1 : 0, width: ancha ? 210 : 112, height: 112,
      borderRadius: 22, background: DEDOS[DEDO[k === 'Mayús' ? '⇧' : k === 'Tilde' ? '´' : k.toLowerCase()]] || '#fff',
      border: `5px solid ${TINTA}`, borderBottomWidth: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: TITULO, fontSize: ancha ? 46 : 70, color: TINTA, boxShadow: '0 10px 0 rgba(0,0,0,.25)'}}>{k}</div>
  );
};

export const Teclagol = ({escenas, titulo, antetitulo, rival, teclas = [], cierre}) => {
  const frame = useCurrentFrame(); const {fps, durationInFrames} = useVideoConfig();
  const e = escenas[0];
  if (!e) return <AbsoluteFill style={{background: VERDE}} />;
  const zoom = entre(frame, 0, durationInFrames, 1.02, 1.12);
  const placa = spring({frame: frame - 0.35 * fps, fps, config: {damping: 11, stiffness: 140}});
  const placaRival = spring({frame: frame - 1.1 * fps, fps, config: {damping: 12, stiffness: 140}});
  // Cada tecla salta cuando el míster dice su nombre; si no se encuentra, en fila desde el segundo 3
  const momento = (dice, i) => {
    const w = dice && [...e.palabras].reverse().find((p) => limpiar(p.p) === dice);  // la última vez que lo dice: la lista va al final
    return w ? w.t + e.retardoVoz : 3 + i * 0.5;
  };
  const fin = spring({frame: frame - (durationInFrames - 1.5 * fps), fps, config: {damping: 9, stiffness: 160}});
  return (
    <AbsoluteFill style={{background: TINTA, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${zoom}) translateX(${entre(frame, 0, durationInFrames, 0, -14)}px)`}}>
        <Img src={staticFile(e.imagen)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,.45) 100%)'}} />

      <div style={{position: 'absolute', top: 34, right: 40, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10}}>
        <div style={{transform: `translateY(${(1 - placa) * -140}px) rotate(${(1 - placa) * 6 - 2}deg)`, background: VERDE,
          border: `5px solid #fff`, borderRadius: 24, padding: '8px 30px 12px', boxShadow: `0 8px 0 ${VERDE_F}`, textAlign: 'right'}}>
          {antetitulo ? <div style={{fontFamily: TEXTO, fontWeight: 900, fontSize: 22, letterSpacing: 3, color: '#dcf1d8'}}>{antetitulo}</div> : null}
          <div style={{fontFamily: TITULO, fontSize: 62, lineHeight: 1.05, color: '#fff', textShadow: `0 4px 0 ${VERDE_F}`}}>{titulo}</div>
        </div>
        {rival ? (
          <div style={{transform: `translateX(${(1 - placaRival) * 500}px)`, background: TINTA, borderRadius: 16, padding: '6px 20px',
            fontFamily: TEXTO, fontWeight: 900, fontSize: 26, color: '#fff'}}>Rival: <span style={{color: ORO}}>{rival}</span></div>
        ) : null}
      </div>

      {teclas.length ? (
        <div style={{position: 'absolute', right: 60, top: 270, width: 680, display: 'flex', flexWrap: 'wrap', gap: 18, justifyContent: 'center'}}>
          {teclas.map((t, i) => <Tecla key={i} k={t.k} desde={momento(t.dice, i)} />)}
        </div>
      ) : null}

      {cierre && fin > 0.01 ? (
        <div style={{position: 'absolute', right: 110, top: 300, transform: `scale(${fin}) rotate(-6deg)`, background: ORO, color: TINTA,
          fontFamily: TITULO, fontSize: 76, padding: '10px 40px', borderRadius: 26, border: `6px solid ${TINTA}`, boxShadow: '0 10px 0 rgba(0,0,0,.3)'}}>{cierre}</div>
      ) : null}

      <Subtitulos palabras={e.palabras} retardo={e.retardoVoz} />
      {e.audio ? <Audio src={staticFile(e.audio)} startFrom={0} volume={1} delay={0} /> : null}
    </AbsoluteFill>
  );
};
