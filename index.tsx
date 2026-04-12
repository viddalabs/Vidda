import React from 'react';
console.log('[VIDDA] Iniciando carga de index.tsx...');
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

try {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
} catch (error) {
  console.error("[VIDDA] Critical Crash during mount:", error);
  // El error handler global en index.html se encargará de mostrar la UI de error
  throw error; 
}