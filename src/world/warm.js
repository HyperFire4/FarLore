/* Before a place is shown, the graphics card has to turn every kind of drawing into a program of its own. All of them in the first frame
   can take so long that the browser believes the card hangs, and stops it. So they are prepared here one by one, while the loading screen
   still moves, and in the background where the browser can do that. Later visits find them ready */
import {R,S,cam} from './ink.js';
import {target} from './bloom.js';

/* one thing of every sort: the same material needs another program when it is instanced, batched or moved by bones */
const sort=o=>[o.material.uuid,o.isInstancedMesh,o.isBatchedMesh,o.isSkinnedMesh,!!o.instanceColor,!!o.morphTargetInfluences,...Object.keys(o.geometry?.attributes??{}).filter(k=>/color|uv|normal|tangent/.test(k))].join();
const breath=()=>new Promise(r=>setTimeout(r,8));
/* on: does this place draw with the glow. tell: gets 0 to 1 */
export const warm=async(on,tell)=>{const L=new Map;S.traverse(o=>{if(o.material&&!Array.isArray(o.material)&&(o.isMesh||o.isPoints||o.isLine)){const k=sort(o);if(!L.has(k))L.set(k,o)}});
 let i=0;for(const o of L.values()){if(R.getContext().isContextLost())return;const old=R.getRenderTarget(),kids=o.children;R.setRenderTarget(target(on));o.children=[];let done;try{done=R.compileAsync(o,cam,S)}finally{o.children=kids;R.setRenderTarget(old)}
  /* a card that never answers must not keep the door shut */await Promise.race([done,new Promise(r=>setTimeout(r,25000))]);tell?.(++i/L.size);await breath()}};
