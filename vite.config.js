import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' makes the built site work from any folder on your host
export default defineConfig({ plugins: [react()], base: './' });
