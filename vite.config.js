import { spawn } from 'node:child_process';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const API_PORT = 8787;

function isPortInUse(port) {
  return new Promise(resolve => {
    const socket = net.connect(port, '127.0.0.1');
    socket.once('connect', () => { socket.destroy(); resolve(true); });
    socket.once('error', () => resolve(false));
  });
}

// Em dev, sobe o servidor Express junto com o Vite (se ainda não estiver
// rodando), para que /api/* nunca fique sem backend e a IA funcione com um
// único `npm run dev`.
function corvinumApiServer() {
  return {
    name: 'corvinum-api-server',
    apply: 'serve',
    async configureServer() {
      if (await isPortInUse(API_PORT)) return;
      const child = spawn(process.execPath, ['--watch', fileURLToPath(new URL('./server/index.js', import.meta.url))], {
        stdio: 'inherit'
      });
      const stop = () => { if (!child.killed) child.kill(); };
      process.once('exit', stop);
      process.once('SIGINT', () => { stop(); process.exit(); });
      process.once('SIGTERM', () => { stop(); process.exit(); });
    }
  };
}

export default defineConfig({
  plugins: [react(), corvinumApiServer()],
  server: {
    port: 5173,
    // Em dev, chamadas do navegador para /api/* vão para o servidor Express,
    // que é quem de fato fala com a Claude API.
    proxy: {
      '/api': {
        target: `http://localhost:${API_PORT}`,
        changeOrigin: true
      }
    }
  }
});
