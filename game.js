/* The running game: builds the world, draws every frame, and offers simple actions to the menus and controllers */
import './world/index.js';
import {ST,P,intent} from './world/state.js';
import {R,S,cam,sun} from './world/ink.js';
import {leafFi} from './world/kit.js';
import {step,warp,jump as hop,setView,size,SPOT,ground} from './world/walk.js';
import {startShots,stopShots,nextShot} from './shots.js';
import {pollGamepad} from './input.js';

export {SPOT,setView,warp,ground};
export const TIMES_OF_DAY=['Day','Dusk','Night'];
const store={get(k){try{return JSON.parse(localStorage.getItem('farlore.'+k))}catch(e){return null}},set(k,v){try{localStorage.setItem('farlore.'+k,JSON.stringify(v))}catch(e){}}};
export {store};

export const jump=()=>{if(ST.mode==='play'&&!ST.open)hop()};
export const toggleView=()=>{if(ST.mode==='play'){setView(!ST.FPV);ST.onView?.()}};
export const setTime=t=>{ST.auto=t==='auto';ST.clock=0;if(!ST.auto)ST.tod=+t;ST.onTime?.()};
export const nextTime=()=>setTime((ST.tod+1)%3);

/* ---- drawing quality. Auto lowers detail step by step when frames are slow ---- */
const shadows=n=>{if(sun.shadow.mapSize.x===n)return;sun.shadow.mapSize.set(n,n);sun.shadow.map?.dispose();sun.shadow.map=null};
export const setQuality=q=>{ST.quality=q;ST.pr=q==='low'?.75:Math.min(devicePixelRatio,q==='high'?2:1.5);leafFi.visible=q!=='low';shadows(q==='low'?1024:2048);size()};
let slow=0,cnt=0;
const watch=ms=>{if(ST.quality!=='auto'||document.visibilityState!=='visible'||ms>=250)return;slow+=ms;if(++cnt<80)return;const a=slow/80;slow=cnt=0;if(a<=25)return;
  if(ST.pr>.75){ST.pr=Math.max(.75,ST.pr*.8);size()}else if(leafFi.visible)leafFi.visible=false;else shadows(1024)};

/* ---- home screen and play ---- */
export const goHome=()=>{save();ST.mode='home';ST.open=false;setView(false);ST.onView?.();startShots()};
export const saved=()=>{const s=store.get('place');return s&&[s.x,s.y,s.z,s.a].every(Number.isFinite)?s:null};
export const play=spot=>{
  if(ST.mode!=='play'){stopShots();const s=saved();setTime(s?.tod??0);if(!spot&&s){warp(s.x,s.z,s.a-Math.PI,s.y);ST.pitch=.06}else if(!spot)spot=SPOT[0]}
  if(spot){warp(spot[1],spot[2],spot[3],spot[4]);ST.pitch=spot===SPOT[0]?.06:-.03}
  ST.mode='play'};
const save=()=>{if(ST.mode==='play'&&P.gr)store.set('place',{x:P.x,y:P.y,z:P.z,a:P.a,tod:ST.auto?'auto':ST.tod})};
setInterval(save,3000);addEventListener('pagehide',save);

let last=0;
export const frame=ms=>{pollGamepad(Math.min(.05,ms/1000));step(Math.min(.05,ms/1000));ST.onFrame?.();R.render(S,cam)};
const loop=n=>{const ms=Math.max(0,n-last);last=n;frame(ms);watch(ms);requestAnimationFrame(loop)};
export const run=()=>{size();goHome();frame(16);if(!window.HOLD)requestAnimationFrame(n=>{last=n;loop(n)})};
if(window.HOLD!==undefined||import.meta.env.DEV)window.farlore={ST,P,cam,S,R,step,frame,warp,jump,play,goHome,SPOT,ground,intent,setView,setTime,nextShot};
