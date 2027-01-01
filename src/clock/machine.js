/* The heart of the matter: the city is one machine, and every three minutes the great clock strikes. Then the bells swing, steam bursts from every valve,
   all wheels race, one quarter turns with its houses, golden birds fly out of the tower, and the titan opens its eyes.
   Whoever finds the lever in the chamber behind the dials can make it happen */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {S,U,mat,inkM,cam} from '../world/ink.js';
import {buildGeo} from '../world/instancing.js';
import {coarse,farInk} from '../world/far.js';
import {imesh} from '../world/kit.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,rnd,rr,V,now} from '../world/palette.js';
import {LIFT,TOWER,WELL,TITAN,P_,TURN,HEART} from './land.js';
import * as TW from './tower.js';
import * as TI from './titan.js';
import * as RL from './rails.js';
import * as W from './works.js';
import * as MV from './moving.js';
import {A} from './sky.js';
import {OXB,NAVY,TEAL} from './kit.js';
const TAU=PI*2;export const PERIOD=180,LONG=26;
/* since: seconds since the last stroke. hour: what the clock shows */
export const M={since:40,hour:5,awake:0,speed:1,ring:0,burst:0,turned:0,from:0,hooks:[]};
let ra=0;export const strikeNow=()=>{if(M.since<LONG)return;M.since=0;M.hour=(M.hour+1)%12;M.from=M.turned;for(const f of M.hooks)f()};
/* ---- airships ---- one lies at the docks and makes its round, the others are always under way */
let liner,props=[],FL=[];const L0=W.MOOR,DECKY=L0.y+.02;
const ROUND=(()=>{const c=new T.CatmullRomCurve3([[0,0,-377.6],[60,4,-385],[150,18,-370],[280,30,-250],[330,40,-60],[300,44,110],[190,46,240],[40,44,268],[-90,46,220],[-200,40,130],[-215,34,-40],[-170,44,-190],[-250,40,-300],[-190,26,-400],[-80,6,-388]].map(([x,y,z])=>V(x,DECKY+y,z)),true,'centripetal');c.arcLengthDivisions=600;return c})(),RL_=ROUND.getLength();
export const ship={s:0,v:0,wait:16};
export const airships=()=>{MVreset();liner=MV.actor(W.airship('#efe6d0',OXB),{swap:150,low:1,far:2200,near:60});props=[-1,1].map(s=>{const p=MV.actor(W.screw,{solid:false,far:500});liner.G.add(p.G);p.G.position.set(s*4.7,-1.2,-6.5);return p});ship.s=0;ship.wait=16;
 const mk=(c,k,n)=>{const[g,h]=buildGeo(W.airship(c,k));g.computeBoundingSphere();const q=coarse(g,h,.34);const pair=(a,b,m)=>{const x=imesh(a,mat,n),y=imesh(b,m,n);y.instanceMatrix=x.instanceMatrix;x.frustumCulled=y.frustumCulled=false;return[x,y]};return{hi:pair(g,h,inkM),lo:q?.[1]?pair(q[0],q[1],farInk):null,n}};
 FL=[{...mk('#d9c9a6',NAVY,4),P:[[190,118,-60,-120,1,.3],[330,150,0,-20,-1,2],[150,172,120,120,1,4],[420,96,40,-40,1,5.2]]}]};
const MVreset=()=>{props.length=0};const m=new T.Matrix4,e=new T.Euler,q=new T.Quaternion,p=V(),one=V(1.15,1.15,1.15),a0=V(),b0=V();
const fly=dt=>{const o=ship;if(o.wait>0){o.wait-=dt;o.v=0;if(o.wait<=0)o.s=.01}else{const left=RL_-o.s;o.v=min(15,o.v+1.6*dt,Math.sqrt(max(0,left)*2*1.1)+.15);o.s+=o.v*dt;if(o.s>=RL_-.05){o.s=0;o.wait=26}}
 const u=o.s/RL_;ROUND.getPointAt(u,a0);ROUND.getPointAt((u+.012)%1,b0);ROUND.getPointAt((u+.988)%1,p);/* moored it lies along x, its opening to the gangway */const k=ss(0,30,min(o.s,RL_-o.s)),d=atan2(b0.x-p.x,b0.z-p.z),y0=PI/2;liner.G.position.copy(a0);liner.G.position.y+=.10*sin(ST.time*.8)*k;liner.G.rotation.set(0,y0+atan2(sin(d-y0),cos(d-y0))*k,0);
 props.forEach((r,i)=>r.G.rotation.z+=dt*(o.wait>0?1.2:9)*(i?1:-1));
 for(const f of FL){let n=[0,0];for(const[r,y,x,z,s,t]of f.P){const a=t+ST.time*9/r*s;p.set(x+sin(a)*r,y+3*sin(ST.time*.2+t),z+cos(a)*r);e.set(0,a+(s>0?PI/2:-PI/2),0);m.compose(p,q.setFromEuler(e),one);const l=f.lo&&p.distanceTo(cam.position)>150?1:0;f[l?'lo':'hi'][0].setMatrixAt(n[l]++,m)}[f.hi,f.lo].forEach((g,l)=>{if(!g)return;for(const x of g){x.count=n[l];x.visible=n[l]>0}g[0].instanceMatrix.needsUpdate=true})}};
/* ---- golden birds ---- they always circle over the gardens; when the clock strikes a whole flock bursts out of the tower */
let birds;export const flock=()=>{const p=[],w=[],tri=(...v)=>{for(const[x,y,z,k]of v){p.push(x,y,z);w.push(k)}};const B=[[0,.02,.66],[.11,.06,.30],[0,.15,.30],[-.11,.06,.30],[.12,.03,-.15],[0,.13,-.15],[-.12,.03,-.15],[.18,.02,-.66],[-.18,.02,-.66]].map(a=>[...a,0]);tri(B[0],B[1],B[2],B[0],B[2],B[3],B[1],B[4],B[5],B[1],B[5],B[2],B[2],B[5],B[6],B[2],B[6],B[3],B[4],B[7],B[5],B[5],B[8],B[6],B[5],B[7],B[8]);for(const s of[-1,1]){const Q=[[s*.07,.07,.24,0],[s*.07,.07,-.18,0],[s*.62,.07,.32,.5],[s*.60,.07,-.24,.5],[s*1.28,.07,.12,1],[s*1.05,.07,-.20,1]];tri(Q[0],Q[2],Q[1],Q[1],Q[2],Q[3],Q[2],Q[4],Q[3],Q[3],Q[4],Q[5])}
 const L=[];for(let i=0;i<22;i++)L.push([P_.garden.x,P_.garden.y+rr(12,30),P_.garden.z,rr(12,34),rnd()*TAU,0,rr(.8,1.2)]);for(let i=0;i<150;i++){const h=i/150;L.push([TOWER.x,mix(60,210,h)+rr(-6,6),TOWER.z,rr(26,64),rnd()*TAU,1,rr(.9,1.4)])}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('w',new T.Float32BufferAttribute(w,1));g.setAttribute('o',new T.InstancedBufferAttribute(new Float32Array(L.flatMap(e=>e.slice(0,4))),4));g.setAttribute('e',new T.InstancedBufferAttribute(new Float32Array(L.flatMap(e=>e.slice(4))),3));g.instanceCount=L.length;
 birds=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...A,since:{value:99}},vertexShader:`uniform float t,since;attribute float w;attribute vec4 o;attribute vec3 e;varying float d,s;void main(){float k=e.y>.5?smoothstep(0.,7.,since-e.z)*smoothstep(25.,19.,since+e.z*2.):1.,a=e.x+t*e.z*9./o.w,g=smoothstep(-.3,.4,sin(t*.45*e.z+e.x*5.));vec3 p=position*1.5*step(.01,k);p.y+=w*(.10+.7*g*sin(t*9.*e.z+e.x*9.)+.1*(1.-g))*abs(position.x);s=w;float r=o.w*(.15+.85*k);vec3 f=vec3(cos(a),0.,-sin(a)),rt=vec3(f.z,0.,-f.x);vec3 c=vec3(o.x+sin(a)*r,mix(e.y>.5?${(TOWER.dial+28).toFixed(1)}:o.y,o.y,k)+2.*sin(t*.3*e.z+e.x*3.),o.z+cos(a)*r);vec4 m=viewMatrix*vec4(c+rt*p.x+normalize(vec3(0.,1.,0.)-.3*rt)*p.y+f*p.z,1.);d=-m.z;gl_Position=projectionMatrix*m;}`,
 fragmentShader:`uniform vec3 fog;varying float d,s;void main(){vec3 c=gl_FrontFacing?vec3(.95,.60,.16):vec3(.50,.27,.07);gl_FragColor=vec4(mix(mix(c,vec3(1.,.82,.42),s*.5),fog,smoothstep(150.,1100.,d)*.7),1.);\n#include <colorspace_fragment>\n}`}));birds.frustumCulled=false;S.add(birds)};
/* ---- the lift ---- */
const STOPS=[{y:HEART.y,name:'the heart engine'},{y:TOWER.y,name:'the square'},{y:TOWER.room,name:'the clock chamber'}];let goal=TOWER.y;
const onLift=()=>hypot(P.x-TOWER.x,P.z-TOWER.z)<WELL&&abs(P.y-LIFT.y)<1.4&&!P.gl;
export const moveLift=dt=>{const d=goal-LIFT.y,v=min(13,1.2+abs(d)*.9,1.2+abs(LIFT.y-M.l0)*1.3);/* the lift is solid, so whoever stands on it is carried by moving.js */LIFT.y+=Math.sign(d)*min(abs(d),v*dt)};
const call=y=>{goal=y;M.l0=LIFT.y};M.l0=12;
export const liftOffer=()=>{if(abs(goal-LIFT.y)>.01)return null;if(onLift()){const i=STOPS.findIndex(s=>abs(s.y-LIFT.y)<.1);/* facing north he goes up, facing south down: offered in turn */const t=i===0?STOPS[1]:i===2?STOPS[1]:(Math.cos(P.a)<0?STOPS[2]:STOPS[0]);return{text:(t.y>LIFT.y?'Ride up to ':'Ride down to ')+t.name,go:()=>call(t.y)}}
 if(hypot(P.x-TOWER.x,P.z-TOWER.z)<WELL+3.2){const s=STOPS.find(s=>abs(s.y-P.y)<2);if(s&&abs(s.y-LIFT.y)>1)return{text:'Call the lift',go:()=>call(s.y)}}return null};
export const LEVER={x:TOWER.x-9.6,z:TOWER.z-5,y:TOWER.room};
export const leverOffer=()=>abs(P.y-LEVER.y)<2&&hypot(P.x-LEVER.x,P.z-LEVER.z)<3.4&&M.since>LONG?{text:'Pull the great lever',go:strikeNow}:null;
export const shipOffer=()=>{if(liner?.on&&ship.wait<=0&&ship.s>40)return null;if(!liner?.on&&ship.wait>2&&hypot(P.x-L0.x,P.z-L0.z-7)<9&&abs(P.y-L0.y)<2)return{text:'Board the airship',go:()=>{P.x=L0.x;P.z=L0.z;P.y=DECKY+.1;P.vy=0;P.v=0;ship.wait=max(3,min(ship.wait,6))}};return null};
export const onShip=()=>!!liner?.on;
let arm;export const lever=(build)=>{arm=MV.actor(build,{solid:false,far:90});arm.G.position.set(LEVER.x,LEVER.y+.5,LEVER.z)};
/* ---- everything that moves, once a frame, before he is drawn ---- */
/* whoever asked their computer for little movement gets a calmer strike: the wheels keep their pace */const calm=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
export const run=dt=>{M.since+=dt;if(M.since>=PERIOD)strikeNow();const s=M.since,on=s<LONG;
 M.speed=1+(on?(calm?.5:6)*ss(0,2.5,s)*(1-ss(LONG-9,LONG,s)):0);M.ring=ss(.3,2,s)*(1-ss(13,20,s));M.burst=ss(0,.7,s)*(1-ss(6,11,s));M.awake=ss(3,7.5,s)*(1-ss(34,42,s));ra+=dt*.12*(1+(M.speed-1)*1.6);
 /* one quarter of a turn, slowly begun and slowly ended */M.turned=M.from+PI/2*ss(3,19,s);if(s>20)M.turned=(M.from+PI/2)%TAU;
 MV.carryAll(()=>{moveLift(dt);/* three minutes are an hour to this clock; the hands sweep to twelve with the last stroke */const mi=min(60,s/PERIOD*60);TW.moveTower(ST.time,M.hour+mi/60,mi,ra,M.ring,LIFT.y);MV.turnWheels(dt,M.speed);RL.moveTrains(dt);TI.moveTitan(ST.time,M.awake);if(W.QUARTER)W.QUARTER.G.rotation.y=M.turned;W.moveHeart(ST.time*(1+.0*M.speed));fly(dt);if(arm)arm.G.rotation.x=mix(-.6,.6,ss(0,.5,s)*(1-ss(3,6,s)))});
 if(birds)birds.material.uniforms.since.value=s};
