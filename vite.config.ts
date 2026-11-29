import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves this project from /The-Fire-Rises/ rather than the domain root.
export default defineConfig({
  base: '/The-Fire-Rises/',
  plugins: [react()],
});
