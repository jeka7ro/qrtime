import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { execSync } from 'child_process'

let commitCount = '1';
let commitHash = '';
try {
  commitCount = execSync('git rev-list --count HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() || '1';
  commitHash = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
} catch (e) {}

const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const formattedDate = `${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

export default defineConfig({
  define: {
    __APP_BUILD_INFO__: JSON.stringify({
      version: `v1.0.${commitCount}`,
      buildNumber: commitCount,
      commitHash: commitHash,
      buildDate: formattedDate,
      timestamp: now.toISOString()
    })
  },
  plugins: [
    react(),
    tailwindcss()
  ],
  server: {
    port: 5188,
    host: true, // Listen on all local IPs
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true
      },
      '/uploads': {
        target: 'http://localhost:5001',
        changeOrigin: true
      }
    }
  },
})
