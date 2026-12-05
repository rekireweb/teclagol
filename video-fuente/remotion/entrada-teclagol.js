// Entrada propia de las charlas del míster de Teclagol (no toca Root.jsx ni la plantilla).
//   python edades/mecanografia/video-fuente/charlas.py
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Teclagol} from './Teclagol';

const Raiz = () => (
  <Composition id="Teclagol" component={Teclagol} fps={30} width={1280} height={720} durationInFrames={300}
    defaultProps={{escenas: [], titulo: '', antetitulo: '', rival: '', teclas: [], cierre: ''}}
    calculateMetadata={({props}) => ({durationInFrames: props.escenas.reduce((a, e) => a + e.frames, 0) || 300})} />
);

registerRoot(Raiz);
