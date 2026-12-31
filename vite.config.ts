import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/* The site is served from the apex of a custom domain (public/CNAME), so
   every asset path is root-relative. If this ever moves to a project page
   (user.github.io/repo), set BASE=/repo/ in the workflow. */
export default defineConfig({
  base: process.env.BASE ?? '/',
  plugins: [react()],
  build: {
    target: 'es2022',
    sourcemap: false,
    manifest: true, /* read and removed by scripts/postbuild.mjs */
    chunkSizeWarningLimit: 1200,
  },
});
