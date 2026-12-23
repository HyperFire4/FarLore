/* The moving scenes behind the home screen. Each shot puts the hero somewhere and drifts the camera from one point to another. */
import {Vector3} from 'three';
import {ST,P} from './world/state.js';
import {H,TREES} from './world/land.js';
import {TIMES,COL,NUM,now,calm} from './world/palette.js';
import {A} from './world/region.js';
import {SPOT,warp,size} from './world/walk.js';

const at=n=>SPOT.find(s=>s[0]===n);
/* from, to: camera offset from the hero. look: where it looks, also from the hero. [right, up, forward] as the hero sees it */
const dock=at('Sky harbour');
const SHOTS=[
 {spot:'Forest gate',tod:0,from:[-1.9,1.35,-6],to:[-1.2,1.9,-4.7],look:[-.6,3.6,14]},
 {spot:'Spirit overlook',tod:2,from:[-2.4,1.9,-6.2],to:[-1.2,2.7,-4.4],look:[-.6,1.6,14]},
 {at:['',dock[1]+67,dock[2]-24,Math.PI/2,dock[4]],tod:1,from:[-2.2,1.7,-6.4],to:[-1.4,2.3,-5.2],look:[-1.4,3.2,16]},
 {at:['',0,64,Math.PI],tod:0,from:[-2,2.2,-6.4],to:[-1.2,3.4,-5],look:[-1,1.2,16]},
 {spot:'High root bridge',tod:0,from:[-1.9,2.2,-6.4],to:[-1.1,3,-5.2],look:[-1.2,.6,16]},
 {spot:'Mushroom hollow',tod:2,from:[-2.2,1.3,-6],to:[-1.3,1.9,-4.8],look:[-1,3.4,14]},
 {at:['',0,-100,0],tod:2,from:[-2,1.4,-6.4],to:[-1.3,2,-5],look:[-1.4,3.8,16]},
];

const LEN=11;let i=0,t=0,timer=null;const L=new Vector3(),pos=new Vector3();
const world=(o,v)=>{const a=P.a,s=Math.sin(a),c=Math.cos(a);return v.set(P.x+s*o[2]-c*o[0],P.y+o[1],P.z+c*o[2]+s*o[0])};
let L0=SHOTS;const cut=n=>{L0=A.shots??SHOTS;i=n%L0.length;t=0;const k=L0[i],s=k.at??at(k.spot);warp(s[1],s[2],s[3],s[4]);ST.tod=k.tod;ST.auto=false;
  const w=TIMES[k.tod];for(const c of COL)now[c].set(w[c]);for(const q of NUM)now[q]=w[q]};
const cine=(cam,dt)=>{if(!calm)t+=dt;const k=L0[i],u=calm?.6:Math.min(1,t/LEN),e=u*u*(3-2*u);
  const portrait=innerWidth<innerHeight,f=k.from.map((v,j)=>v+(k.to[j]-v)*e),l=[...k.look];if(portrait){f[0]=0;l[0]=0;f[2]-=2}
  world(f,pos);pos.y=Math.max(pos.y,H(pos.x,pos.z)+.5);world(l,L);cam.position.copy(pos);cam.lookAt(L)};
export const startShots=()=>{ST.cine=cine;cut(0);clearInterval(timer);if(!calm)timer=setInterval(()=>{if(document.visibilityState==='visible')ST.onCut?ST.onCut(()=>{if(ST.cine)cut(i+1)}):cut(i+1)},LEN*1000)};
export const nextShot=()=>cut(i+1);
export const stopShots=()=>{ST.cine=null;clearInterval(timer);size()};
