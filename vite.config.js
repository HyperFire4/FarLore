import {defineConfig} from 'vite';
export default defineConfig({
  base:'./',
  build:{target:'es2022',chunkSizeWarningLimit:1400,rollupOptions:{input:{main:'index.html',controller:'controller.html'}}},
});
