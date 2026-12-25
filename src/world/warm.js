/* Before a place is shown, the graphics card has to turn every kind of drawing into a program of its own. All of them in the first frame
   can take so long that the browser believes the card hangs, and stops it. So they are prepared here in the background, a few at a time,
   while the place is still being built. Later visits find them ready */
import * as T from 'three';
import {R,S,cam,mat,inkM} from './ink.js';
import {target} from './bloom.js';

/* browsers that can prepare in the background may do a few at the same time, the others one by one */
const BACK=R.extensions.has('KHR_parallel_shader_compile'),SIDE=BACK?Math.max(2,Math.min(4,(navigator.hardwareConcurrency||4)>>1)):1;
const pause=ms=>new Promise(r=>setTimeout(r,ms));
/* one thing of every sort: the same material needs another program when it is instanced, batched or moved by bones */
const sort=o=>[o.material.uuid,o.isInstancedMesh,o.isBatchedMesh,o.isSkinnedMesh,!!o.instanceColor,!!o.morphTargetInfluences,...Object.keys(o.geometry?.attributes??{}).filter(k=>/color|uv|normal|tangent/.test(k))].join();
/* the sorts that every place has. They are the largest, so they start first, before there is anything to see */
const common=()=>{const g=new T.BufferGeometry();for(const[k,n]of[['position',3],['normal',3],['color',3],['uv',2],['kind',1]])g.setAttribute(k,new T.BufferAttribute(new Float32Array(3*n),n));
 const h=new T.BufferGeometry();for(const k of['position','normal'])h.setAttribute(k,g.attributes[k]);const tint=new T.InstancedMesh(g,mat,1);tint.setColorAt(0,new T.Color());
 return[new T.Mesh(g,mat),new T.InstancedMesh(g,mat,1),tint,new T.BatchedMesh(1,3,0,mat),new T.InstancedMesh(h,inkM,1),new T.Mesh(h,inkM),new T.BatchedMesh(1,3,0,inkM)].map((o,i)=>{if(o.isBatchedMesh)o.addGeometry(i>4?h:g);return o})};
/* on: does this place draw with the glow. Gives: more() looks for new things in the scene, done(tell) waits for all of them, tell gets 0 to 1 */
export const warmer=on=>{const seen=new Set,Q=[];let ready=0,busy=0;
 const add=o=>{const k=sort(o);if(!seen.has(k)){seen.add(k);Q.push(o)}};
 const one=async o=>{const m=o.material,old=R.getRenderTarget(),kids=o.children;let p;R.setRenderTarget(target(on));o.children=[];try{R.compile(o,cam,S);p=R.properties.get(m).currentProgram}finally{o.children=kids;R.setRenderTarget(old)}const gl=R.getContext();gl.flush();if(!BACK&&p){/* ask, which waits until this one is ready, so that they never pile up */gl.getProgramParameter(p.program,gl.LINK_STATUS);return pause(4)}
  /* a card that never answers must not keep the door shut */const end=performance.now()+25000;while(p&&!p.isReady()&&performance.now()<end&&!gl.isContextLost())await pause(6)};
 const next=()=>{while(busy<SIDE&&Q.length&&!R.getContext().isContextLost()){busy++;one(Q.shift()).catch(e=>console.error(e)).then(()=>{busy--;ready++;next()})}};
 const more=()=>{S.traverse(o=>{if(o.material&&!Array.isArray(o.material)&&(o.isMesh||o.isPoints||o.isLine))add(o)});next()};
 common().forEach(add);next();
 return{more,done:async tell=>{more();const from=ready,all=Math.max(1,seen.size-from);while(ready<seen.size&&!R.getContext().isContextLost()){tell?.((ready-from)/all);await pause(12)}}}};
