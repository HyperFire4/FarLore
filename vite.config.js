import {defineConfig} from 'vite';
/* The world is built by its files running in order, so all of src/world must stay together in one bundle.
   The Flame Kingdom (src/flame) becomes a separate download that is only fetched when you go there. */
const world=id=>/node_modules\/three|\/src\/world\/(?!state\.js)/.test(id);
export default defineConfig({
  base:'./',
  build:{target:'es2022',chunkSizeWarningLimit:1400,rollupOptions:{input:{main:'index.html',controller:'controller.html'},output:{codeSplitting:{groups:[{name:'world',test:world}]}}}},
});
