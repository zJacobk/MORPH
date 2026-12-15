import { useEffect, useState } from 'react';
import { getBackendStatus } from '../lib/backend.js';

export function App() {
  const [status, setStatus] = useState('Comprobando comunicación con Go…');
  useEffect(() => {
    let active = true;
    getBackendStatus()
      .then(() => {
        if (active) setStatus('Go conectado');
      })
      .catch(() => {
        if (active) setStatus('No se pudo contactar el backend');
      });
    return () => {
      active = false;
    };
  }, []);
  return (
    <main>
      <p className="eyebrow">BASE DEL PROYECTO</p>
      <h1>MORPH</h1>
      <p>Go + React + TypeScript + Wails</p>
      <p role="status">{status}</p>
      <p>Arquitectura compartida para Windows, Linux y web.</p>
      <a href="https://github.com/zJacobk/MORPH/tree/main/docs">
        Documentación del proyecto
      </a>
    </main>
  );
}
