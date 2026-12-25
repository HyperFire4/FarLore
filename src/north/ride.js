/* Two ways to be carried: the long sledge run from the watchtower down to the upper town, and the ice of the lake, on which every step slides */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,rnd,V,calm} from '../world/palette.js';
import {S,mat,inkM} from '../world/ink.js';
import {M4} from '../world/kit.js';
import {buildGeo} from '../world/instancing.js';
import {hero} from '../world/hero.js';
import {RUNP,H,LAKE,lakeE,onIce} from './land.js';
import {sledge} from './houses.js';
import {RINK} from './sites.js';

let sl,spray,sm=[];const G={s:0,v:0,on:false,a:0,p:0,h:0,x:0,y:0,z:0,left:0,off:0},END=RUNP.length-1;
/* where the snow really lies under the line, smoothed along the way */
const YS=()=>{const y=RUNP.map(([x,z])=>H(x,z));return y.map((_,i)=>{let s=0,n=0;for(let k=-4;k<=4;k++){const v=y[i+k];if(v!==undefined){s+=v*(5-abs(k));n+=5-abs(k)}}return max(s/n,y[i]-.05)})};let Y=[];
const pt=s=>{const i=min(END-1,Math.floor(s)),t=min(1,s-i),a=RUNP[i],b=RUNP[i+1];return[mix(a[0],b[0],t),mix(Y[i],Y[i+1],t),mix(a[1],b[1],t)]},dir=s=>{const a=pt(max(0,s-1.4)),b=pt(min(END,s+1.4));return[b[0]-a[0],b[1]-a[1],b[2]-a[2]]};
const N=34;export const makeSledge=()=>{Y=YS();const[g,h]=buildGeo(()=>sledge(2.3));sl=new T.Group();const m=new T.Mesh(g,mat);m.castShadow=true;sl.add(m,new T.Mesh(h,inkM));S.add(sl);spray=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:'#eef6ff'}),N);spray.frustumCulled=false;spray.visible=false;S.add(spray);sm=Array.from({length:N},()=>({t:9,x:0,y:0,z:0,a:0,b:0,c:0,s:1}));home()};
const pose=()=>{const p=pt(G.s),d=dir(G.s);G.x=p[0];G.y=p[1]+.02;G.z=p[2];const a=atan2(d[0],d[2]);G.p=-atan2(d[1],hypot(d[0],d[2]));G.a=a;sl.position.set(G.x,G.y,G.z);sl.rotation.set(G.p,a,G.h,'YXZ')};
const home=()=>{Object.assign(G,{s:3,v:0,on:false,h:0,left:0});pose()};
/* he sits in the middle of it, with his face down the hill */
const seat=()=>{const c=cos(G.a),s=sin(G.a),w=v=>[G.x+v*s*cos(G.p),G.y-v*sin(G.p),G.z+v*c*cos(G.p)],[x,y,z]=w(-.35),[fx,,fz]=w(.13);return{x,z,y:y+.47-.498,fx,fz,fy:y+.05,a:G.a}};
const board=()=>{const o=seat();P.act=P.turn=P.roll=null;P.v=0;P.vy=0;P.gl=false;P.sit={sled:true,wait:true,...o,seat:o.y+.498,step:'go',t:0,x0:P.x,y0:P.y,z0:P.z,a0:P.a,len:max(.25,hypot(o.fx-P.x,o.fz-P.z)/1.9)};G.on=true;G.left=0;ST.pitch=max(ST.pitch,.12)};
export const riding=()=>G.on&&P.sit?.sled&&G.v>.5;
const ZZ=new T.Matrix4,qq=new T.Quaternion,pp=V(),s3=V();
const moveSpray=dt=>{let any=false;for(const o of sm){o.t+=dt;if(o.t>.75&&G.on&&G.v>7&&rnd()<dt*G.v*2.2){const s=rnd()<.5?-1:1,c=cos(G.a),n=sin(G.a);Object.assign(o,{t:0,x:G.x+c*s*.42-n*.9,y:G.y+.05,z:G.z-n*s*.42-c*.9,a:c*s*(1.2+rnd()*2)+n*G.v*.35,b:1.5+rnd()*2.4,c:-n*s*(1.2+rnd()*2)+c*G.v*.35,s:.08+rnd()*.13})}if(o.t<.75)any=true}spray.visible=any;if(!any)return;sm.forEach((o,i)=>{const k=o.t<.75?o.s*(1+o.t*1.6)*(1-o.t/.75):0;spray.setMatrixAt(i,ZZ.compose(pp.set(o.x+o.a*o.t,o.y+o.b*o.t-5*o.t*o.t,o.z+o.c*o.t),qq,s3.setScalar(k)))});spray.instanceMatrix.needsUpdate=true};
export const moveSledge=dt=>{if(!sl)return;const near=hypot(P.x-G.x,P.z-G.z),mine=P.sit?.sled?P.sit:null;if(!G.on){/* it waits at the top, and finds its way back there by itself */
  if(G.s>4){G.left+=dt;if(G.left>6&&near>14||G.left>30)home()}else if(ST.mode==='play'&&near<1.35&&abs(P.y-G.y)<1&&P.gr&&!P.sit&&!P.act&&!P.ride&&P.vy===0&&G.off<0)board();G.off=near>2.4?-1:G.off-dt;moveSpray(dt);return}
 if(!mine){G.on=false;G.off=3;G.left=0;moveSpray(dt);return}
 if(mine.step==='up'&&G.v>2){/* he jumps off while it is moving */const v=G.v;P.sit=P.act=null;P.gr=false;P.vy=6.5;P.v=min(9,v*.6);P.a=G.a;G.on=false;G.off=3;moveSpray(dt);return}
 if(mine.step==='on'){const d=dir(G.s),L=hypot(...d)||1,sl0=-d[1]/L,left=(END-G.s)*1.5;let f=24*sl0-.035*G.v*G.v*.35-1.0;if(G.v<5)f=max(f,3.2);if(left<34)f=min(f,-(G.v*G.v)/(2*max(1.5,left-3)));G.v=max(0,min(25,G.v+f*dt));if(left<4||G.s>=END-2.5){G.v=0;mine.wait=false;G.done=true}else mine.wait=true;
  const p=pt(G.s),q=pt(min(END,G.s+1)),m=max(.5,hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]));G.s=min(END-2.4,G.s+G.v*dt/m)}
 const a0=G.a;const d1=dir(max(0,G.s-3)),d2=dir(min(END,G.s+3)),cv=atan2(d2[0],d2[2])-atan2(d1[0],d1[2]),tl=max(-.34,min(.34,-atan2(sin(cv),cos(cv))*G.v*.05));G.h+=(tl-G.h)*min(1,dt*5);pose();const da=atan2(sin(G.a-a0),cos(G.a-a0));
 const o=seat();mine.fx=o.fx;mine.fz=o.fz;mine.fy=o.fy;mine.y=o.y;mine.a=o.a;if(mine.step==='on'){const z=mine.z*.0083;P.x=o.x;P.z=o.z;P.y=o.y;P.a=o.a}if(ST.lookT>1.2&&!ST.drag){const w=G.a-PI;ST.yaw+=atan2(sin(w-ST.yaw),cos(w-ST.yaw))*min(1,dt*2.6)}else ST.yaw+=da;
 hero.position.set(P.x,P.y,P.z);hero.rotation.y=P.a;moveSpray(dt)};

/* ---- on the ice ---- what he does with his feet is followed late, so he glides on when he stops and swings wide in a turn */
const I={x:0,z:0,px:0,pz:0,on:false};const THINGS=[];for(let i=0;i<12;i++){const a=(i+.5)*PI/6;THINGS.push([RINK[0]+sin(a)*RINK[2],RINK[1]+cos(a)*RINK[2],2.2])}for(const[x,z]of[[-318,-392],[-306,-418],[-338,-424],[-210,-432],[-196,-412],[-292,-440],[-232,-404],[-246,-430],[-330,-372],[-182,-392]])THINGS.push([x,z,3]);
export const slide=dt=>{const ok=onIce(P.x,P.y,P.z)&&P.gr&&!P.swim&&!P.sit&&!P.act&&!P.ride&&!P.swing&&lakeE(P.x,P.z)<.955&&dt>0&&!(abs(P.x+246)<5&&P.z>-349);const jump=hypot(P.x-I.px,P.z-I.pz)>3;
 if(!ok||jump||!I.on){I.on=ok&&!jump;I.x=I.z=0;I.px=P.x;I.pz=P.z;if(!I.on)return;I.x=sin(P.a)*P.v;I.z=cos(P.a)*P.v;return}
 const ux=(P.x-I.px)/dt,uz=(P.z-I.pz)/dt,go=P.v>.4,k=1-Math.exp(-dt*(go?1.5:.75));I.x+=(ux*1.45-I.x)*k;I.z+=(uz*1.45-I.z)*k;const x=P.x+(I.x-ux)*dt,z=P.z+(I.z-uz)*dt;if(lakeE(x,z)>.95||THINGS.some(o=>hypot(o[0]-x,o[1]-z)<o[2])){I.x=ux;I.z=uz}else{P.x=x;P.z=z}I.px=P.x;I.pz=P.z;hero.position.set(P.x,P.y,P.z)};
