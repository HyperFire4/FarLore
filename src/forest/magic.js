/* Things that answer to the traveller: the flower meadow, bouncing mushrooms, streams of wind to glide on, and the lantern river */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,sqrt,floor,atan2,mix,ss,rnd,rr,pick,V,calm} from '../world/palette.js';
import {H} from '../world/land.js';
import {MEADOW,HOLLOW,LEDGE,LAKE,ISLE,RIVER,trail,deep} from '../world/wild.js';
import {S,U,cam,mat} from '../world/ink.js';
import {C,M4,put,lathe,cyl,tube,at,soft} from '../world/kit.js';
import {chunk,chunks} from '../world/blocks.js';
import {buildGeo} from '../world/instancing.js';
import {flock,plant} from './flock.js';
import {limb,stream,glow} from './shapes.js';
import {TAU,reserve,tuft,shroom,CAPS} from './flora.js';
import {L,lights,seen} from './spirits.js';

const turn=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k;
/* =============== FLOWER MEADOW: flowers light up where you walk, and butterflies of light rise from them =============== */
reserve(MEADOW.x,MEADOW.z,74);
const bloom=[0,1].map(k=>flock(()=>{for(let i=0;i<4;i++){const a=i*1.7+k,q=i?.42:0,x=cos(a)*q,z=sin(a)*q,h=[.95,.7,.8,.55][i]*(k?1:.85),R=k?.21:.27;soft(()=>tube('#2f8a4a',0,[V(x*.6,-.1,z*.6),V(x,h,z)],.028,.022,1,3));for(let j=0;j<(k?4:5);j++){const b=j/(k?4:5)*TAU,g=new T.BufferGeometry(),c=cos(b),s=sin(b),up=k?.24:.09;g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,c*R*.6-s*R*.42,up*.8,s*R*.6+c*R*.42,c*R,up,s*R,0,0,0,c*R,up,s*R,c*R*.6+s*R*.42,up*.8,s*R*.6-c*R*.42],3));g.setAttribute('normal',new T.Float32BufferAttribute(Array(6).fill([0,1,0]).flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(12).fill(0),2));put(g,'#ffffff',32,M4(x,h,z))}put(new T.OctahedronGeometry(.07,0),'#ffe9a0',32,M4(x,h+.05,z))}},null,105,105,{r:1.2,ink:0,col:false,shade:0}));
const PETAL=['#58c8ff','#9a7cff','#ff8ad8','#ffd86a','#6dffc8','#ffffff'],BED=[],cells=new Map,key=(x,z)=>floor(x/3)*4096+floor(z/3);
for(let i=0;i<1500;i++){const a=i*2.39996,r=sqrt((i+.5)/1500)*47*rr(.95,1.05),x=MEADOW.x+cos(a)*r,z=MEADOW.z+sin(a)*r;if(trail(x,z)<-.4)continue;/* colours grow in drifts */const c=C(PETAL[floor((sin(x*.13)+cos(z*.11+x*.04)+2)*1.4+rnd()*1.3)%6]),o=plant(bloom[i%2],x,H(x,z),z,rnd()*6,rr(.75,1.35),c.clone());BED.push(Object.assign(o,{base:c,heat:0,gy:H(x,z)}));const k=key(x,z);(cells.get(k)??cells.set(k,[]).get(k)).push(o)}
for(let i=0;i<420;i++){const a=rnd()*TAU,r=sqrt(rnd())*47,x=MEADOW.x+cos(a)*r,z=MEADOW.z+sin(a)*r;if(trail(x,z)>.2)plant(tuft,x,H(x,z),z,a,rr(1,1.9),'#38a858')}
for(let i=0;i<9;i++){const a=i/9*TAU,r=30;glow(MEADOW.x+cos(a)*r*(i%2?1:.5),MEADOW.y+1.5,MEADOW.z+sin(a)*r*(i%2?1:.5),15,PETAL[i%5],.16)}
const warm=new Set;let dimmed=-1;
const wake=(x,z,r,k)=>{for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(const o of cells.get(key(x+i*3,z+j*3))??[]){const d=hypot(o.x-x,o.z-z);if(d<r){const h=k*(1-ss(r*.45,r,d));if(h>o.heat){if(o.heat<.5&&h>=.5&&rnd()<(P.v>3?.42:.12))rise(o);o.heat=h;warm.add(o)}}}};
/* ---- butterflies ---- */
const NB=72,BF=Array.from({length:NB},(_,i)=>({home:i<18,t:0,on:0,x:MEADOW.x,y:0,z:MEADOW.z,ph:rnd()*20,a:rnd()*6,s:rr(.45,.8),c:C('#fff')}));let nextB=18;
const bug=(()=>{const g=new T.BufferGeometry(),p=[];for(const s of[-1,1]){const w=[[0,.18],[.42,.42],[.52,.16],[.1,0],[.40,-.10],[.30,-.36],[0,-.2]].map(([a,b])=>[a*s,0,b]);for(const[a,b,c]of[[0,1,2],[0,2,3],[3,4,5],[3,5,6]])p.push(...w[a],...w[b],...w[c])}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('q',new T.InstancedBufferAttribute(new Float32Array(NB*4),4));
 const m=new T.InstancedMesh(g,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:L.t},vertexShader:'attribute vec4 q;uniform float t;varying vec3 c;varying float x;void main(){vec3 p=position;float f=sin(t*14.+q.w)*.75+.25,r=abs(p.x);x=r;p.x=sign(p.x)*r*cos(f);p.y+=r*sin(f);c=q.xyz;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);}',fragmentShader:'varying vec3 c;varying float x;void main(){gl_FragColor=vec4(c*(.55+1.1*step(.30,x)+.8*step(x,.05)),1.);\n#include <colorspace_fragment>\n}'}),NB);m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0;m.renderOrder=6;S.add(m);return m})();
function rise(o){if(U.spi.value<.4)return;const b=BF[nextB];nextB=nextB>=NB-1?18:nextB+1;Object.assign(b,{t:0,on:1,x:o.x,y:o.gy+.8,z:o.z,a:rnd()*6,vx:sin(P.a)*P.v*.8,vz:cos(P.a)*P.v*.8});b.c.copy(o.base)}
const moveBugs=(dt,sp)=>{let n=0;const t=ST.time,q=bug.geometry.attributes.q;for(const b of BF){let k=1;if(b.home){const u=t*.10+b.ph;b.x=MEADOW.x+cos(u*1.3+b.ph)*(14+16*sin(u*.7));b.z=MEADOW.z+sin(u+b.ph*2)*(14+16*cos(u*.9));b.y=H(b.x,b.z)+1.6+.7*sin(t*1.3+b.ph);b.a=u*3;if(!b.set){b.c.set(PETAL[b.ph*7%5|0]);b.set=1}}else{if(!b.on)continue;b.t+=dt;if(b.t>6.5){b.on=0;continue}const r=(.6+b.t*.5)*dt*1.8;b.a+=dt*(1.5+sin(b.ph+t));{const e=Math.exp(-b.t*.55);b.x+=sin(b.a)*r+b.vx*e*dt;b.z+=cos(b.a)*r+b.vz*e*dt}b.y+=dt*(1.15+.5*sin(t*5+b.ph));k=ss(0,.5,b.t)*(1-ss(4.6,6.5,b.t))}
  k*=sp;if(!seen(b.x,b.y,b.z,95,1))continue;bug.setMatrixAt(n,M4(b.x,b.y,b.z,[b.s,b.s,b.s],[-.35,b.a,0]));q.setXYZW(n++,b.c.r*k,b.c.g*k,b.c.b*k,b.ph)}bug.count=n;bug.visible=n>0;bug.instanceMatrix.needsUpdate=q.needsUpdate=true};
const moveMeadow=(dt,c,sp)=>{const d=hypot(c.x-MEADOW.x,c.z-MEADOW.z);if(d>170){bug.visible=false;return}if(sp>.05&&P.y-H(P.x,P.z)<2.5&&hypot(P.x-MEADOW.x,P.z-MEADOW.z)<54)wake(P.x,P.z,3.6,1);
 /* flowers wait half dark. The glow stays for a few seconds behind you */
 for(const o of warm){o.heat-=dt*.14;if(o.heat<=0){o.heat=0;warm.delete(o)}o.c.copy(o.base).multiplyScalar(mix(1,.34+1.7*o.heat**1.5,sp))}
 if(abs(sp-dimmed)>.02){dimmed=sp;for(const o of BED)if(!warm.has(o))o.c.copy(o.base).multiplyScalar(mix(1,.34,sp))}
 if(sp>.05)moveBugs(dt,sp);else bug.visible=false};

/* =============== STREAMS OF WIND =============== */
/* each one goes from a mushroom to a landing place. Together they make a round trip about the town */
const WAYS=[[[-409,-15],[-470,-62],[-542,-150],[-522,-262],[-556,-380],[-538,-470],[-508,-527]],
 [[-484,-566],[-456,-618],[-392,-652],[-270,-628],[-130,-612],[-14,-650]],
 [[27,-656],[120,-656],[236,-624],[344,-556],[394,-450],[428,-350]],
 [[430,-268],[452,-214],[446,-150],[410,-84]],
 [[392,-26],[422,40],[372,96],[270,122],[182,137]],
 [[92,130],[0,122],[-120,124],[-236,128],[-330,98],[-388,48],[-413,14]]];
const HI=[30,30,30,20,24,26],STREAMS=WAYS.map((W,k)=>{const cv=new T.CatmullRomCurve3(W.map(([x,z])=>V(x,0,z)),false,'centripetal');cv.arcLengthDivisions=400;const len=cv.getLength(),n=Math.round(len/4),pt=cv.getSpacedPoints(n),h=pt.map(p=>max(H(p.x,p.z),H(p.x+8,p.z),H(p.x-8,p.z),LAKE.y)),y=h.map((_,i)=>{let s=0,c=0;for(let j=-9;j<=9;j++){const m=h[min(n,max(0,i+j))];s+=m;c++}return max(s/c,h[i]-4)+mix(12,HI[k],ss(0,.13,i/n)*(1-ss(.82,.985,i/n)*.93))});
 const y2=y.map((_,i)=>{let s=0,c=0;for(let j=-6;j<=6;j++){s+=y[min(n,max(0,i+j))];c++}return s/c});pt.forEach((p,i)=>p.y=y2[i]);for(let i=0;i<=n;i+=5)if(i/n>.06&&i/n<.95)reserve(pt[i].x,pt[i].z,13);
 /* four threads of light twisting round the way, thin at first */
 chunk(()=>soft(()=>{for(let j=0;j<4;j++){const Q=[];for(let i=0;i<=n;i+=2){const a=i*.19+j*TAU/4,r=4.3+.8*sin(i*.31+j),p=pt[i],q=pt[min(n,i+1)],o=pt[max(0,i-1)],dx=q.x-o.x,dz=q.z-o.z,l=hypot(dx,dz)||1;Q.push(V(p.x-dz/l*cos(a)*r,p.y+sin(a)*r-.4,p.z+dx/l*cos(a)*r))}stream(['#6ff4ff','#a8fff0','#58c8ff','#d0c0ff'][j],Q,.085,n>>1,1)}}),700);chunks.at(-1).spi=1;
 for(let i=4;i<n;i+=9)glow(pt[i].x,pt[i].y,pt[i].z,9,i%2?'#58e6ff':'#8fb8ff',.24,1);return{pt,n,step:len/n}});
let cool=0;
const FLY=25;
/* carried along: the wind has him, only the camera is free */
export const ride=dt=>{const r=P.ride;if(!r)return false;const w=STREAMS[r.k];if(U.spi.value<.2){leave();return false}r.v+=((r.s>w.n-14?9:FLY)-r.v)*min(1,dt*1.4);r.s+=r.v*dt/w.step;if(r.s>=w.n-1){leave();P.v=6;return false}
 const i=floor(r.s),f=r.s-i,a=w.pt[i],b=w.pt[i+1],e=w.pt[min(w.n,i+4)],x=mix(a.x,b.x,f),y=mix(a.y,b.y,f),z=mix(a.z,b.z,f);r.o.multiplyScalar(Math.exp(-dt*1.5));const oy=P.y,h=atan2(e.x-x,e.z-z),da=atan2(sin(h-P.a),cos(h-P.a));P.x=x+r.o.x;P.y=y+r.o.y-1+(calm?0:.5*sin(ST.time*1.7));P.z=z+r.o.z;P.vy=(P.y-oy)/max(dt,1e-3)*.3;P.a=turn(P.a,h,min(1,dt*4));ST.mdir=P.a;P.v=r.v;P.gl=true;P.gr=false;P.swim=false;if(!ST.drag&&ST.lookT>1)ST.yaw=turn(ST.yaw,P.a+PI,min(1,dt*1.5));return true};
export const leave=()=>{P.ride=null;cool=2.2;P.gl=true;P.v=min(P.v,17);P.vy=-1;ST.pitch=max(-.1,min(.2,ST.pitch))};
const board=()=>{if(P.gr||P.ride||P.dive||cool>0||U.spi.value<.4||P.swim||P.vy>13)return;for(const[k,w]of STREAMS.entries()){for(let i=0;i<w.n*.86;i+=2){const p=w.pt[i],dx=P.x-p.x,dz=P.z-p.z;if(abs(dx)>7||abs(dz)>7)continue;const dy=P.y+1-p.y;if(dx*dx+dy*dy+dz*dz<49){P.ride={k,s:i,v:max(8,P.v),o:V(dx,dy,dz)};P.turn=P.roll=P.act=null;ST.lookT=9;return}}}};

/* =============== BOUNCING MUSHROOMS =============== */
const cap=flock(()=>{limb('#9adfe8',29,[V(0,-.6,0),V(0,.5,0)],[.95,.75],3,10,.05);put(lathe([[.01,.42],[1.5,.44],[2.5,.62],[2.72,.86],[2.5,1.14],[1.7,1.42],[.8,1.54],[.01,1.57]],22),'#ff6ab0',28);put(lathe([[1.0,.40],[2.4,.56],[2.66,.72]],22),'#ffd0ea',29);for(let i=0;i<9;i++){const a=i*2.4,r=i?1+.55*(i%3):0;put(new T.SphereGeometry(.24+.08*(i%3),8,4),'#fff4fb',29,M4(cos(a)*r,1.55-r*r*.095,sin(a)*r,[1,.42,1]))}},null,220,220,{r:2.8,ink:130,col:false});
const PADS=[];const bouncer=(x,z,s=1,v=22)=>{const y=H(x,z)-.05,o=plant(cap,x,y,z,rnd()*6,s,C('#fff'));PADS.push({o,x,y,z,s,v,t:9,ry:rnd()*6});reserve(x,z,9);glow(x,y+1.6*s,z,7*s,'#ff7ac0',.65);for(let i=0;i<5;i++){const a=i*1.26+x,r=3.7*s,X=x+cos(a)*r,Z=z+sin(a)*r;if(trail(X,Z)>.4)plant(shroom,X,H(X,Z),Z,a,rr(.5,.9),CAPS[i%4])}};
for(const w of STREAMS)bouncer(w.pt[0].x,w.pt[0].z,1.05,26);
for(const[x,z,s]of[[HOLLOW.x+13,HOLLOW.z+15,1],[HOLLOW.x-16,HOLLOW.z+4,.9],[HOLLOW.x+6,HOLLOW.z-20,1.2],[HOLLOW.x+27,HOLLOW.z+4,1],[MEADOW.x+34,MEADOW.z+6,1],[MEADOW.x-20,MEADOW.z-12,1.1],[-450,-205,1],[-420,-660,1.1],[-60,-630,1],[332,-626,1],[-398,82,.9]])bouncer(x,z,s,21);
const moveCaps=(dt)=>{const busy=P.sit||P.climb||P.edge||P.ride;for(const p of PADS){const dx=P.x-p.x,dz=P.z-p.z;if(p.t<1.4){p.t+=dt;const k=p.t<1.4?Math.exp(-p.t*3.4)*sin(p.t*19)*.42:0,q=p.s*(1-k),w=p.s*(1+k*.45);p.o.m.copy(M4(p.x,p.y,p.z,[w,q,w],[0,p.ry,0]))}
  if(busy||P.vy>1||abs(dx)>3||abs(dz)>3)continue;const d=hypot(dx,dz),h=P.y-p.y;if(d<2.35*p.s&&h<1.5*p.s+max(0,-P.vy)*dt&&h>-1.5){P.vy=p.v;P.gr=false;P.gl=false;P.wind=0;P.turn=P.roll=P.act=null;P.y=max(P.y,p.y+1.2*p.s);p.t=0;ST.onLand?.(16);if(P.v<2)P.v=0}}};

/* =============== LANTERN RIVER =============== */
const paper=buildGeo(()=>{put(new T.CylinderGeometry(.46,.36,.86,6,1,true),'#ffae3c',22,M4(0,.52,0));put(new T.CylinderGeometry(.47,.47,.08,6),'#a8562a',0,M4(0,.97,0));put(new T.CylinderGeometry(.6,.52,.13,8),'#a8562a',0,M4(0,.05,0));put(new T.OctahedronGeometry(.2,0),'#fff2b0',22,M4(0,.5,0))})[0];
const NL=250,NS=64,ALL=NL+NS,lan=new T.InstancedMesh(paper,mat,ALL),lit=lights(ALL);lan.frustumCulled=false;lan.instanceMatrix.setUsage(T.DynamicDrawUsage);lan.instanceColor=new T.InstancedBufferAttribute(new Float32Array(ALL*3).fill(1),3);S.add(lan);let litP=null;
/* the river as a line with its length, and then out over the lake */
const LINE=(()=>{const o=[];let s=0,a=null;for(const p of RIVER.slice(6)){if(a)s+=max(hypot(p[0]-a[0],p[1]-a[1]),abs(p[2]-a[2])*.35);o.push({x:p[0],z:p[1],y:p[2],w:p[3],s});a=p}const e=RIVER.at(-1),f=RIVER.at(-4),l=hypot(e[0]-f[0],e[1]-f[1]),dx=(e[0]-f[0])/l,dz=(e[1]-f[1])/l;s+=24;o.push({x:e[0]+dx*22,z:e[1]+dz*22,y:e[2],w:9,s});s+=8;o.push({x:e[0]+dx*30,z:e[1]+dz*30,y:LAKE.y,w:12,s});for(let i=1;i<=8;i++){s+=24;const t=i/8,q=1-t;o.push({x:q*q*(e[0]+dx*30)+2*q*t*-190+t*t*-86,z:q*q*(e[1]+dz*30)+2*q*t*352+t*t*276,y:LAKE.y,w:12+t*34,s})}return o})(),TOT=LINE.at(-1).s;
const where=(s,u,o)=>{let a=0,b=LINE.length-1;while(b-a>1){const m=(a+b)>>1;LINE[m].s>s?b=m:a=m}const p=LINE[a],q=LINE[b],f=(s-p.s)/(q.s-p.s||1),dx=q.x-p.x,dz=q.z-p.z,l=hypot(dx,dz)||1,w=mix(p.w,q.w,f)*u;o.x=mix(p.x,q.x,f)-dz/l*w;o.z=mix(p.z,q.z,f)+dx/l*w;o.y=mix(p.y,q.y,f);return o};
const TINT=['#ffffff','#ffd0a0','#ffb8c8','#fff0b0'].map(c=>C(c)),LN=Array.from({length:ALL},(_,i)=>({s:(i+rnd()*.8)/NL,u:rr(-.72,.72),ph:rnd()*20,k:rr(.85,1.35),sky:i>=NL,a:rnd()*TAU,r:rr(50,150),x:0,y:0,z:0,c:TINT[i%4]}));
LN.forEach((o,i)=>{const c=C(i%4===2?'#ff8a70':'#ffa83c');lit.c.setXYZ(i,c.r,c.g,c.b);lit.q.setXYZ(i,o.sky?6:4.6,.85,.35)});
const moveLanterns=(dt,c,sp)=>{const on=sp>.25&&c.x<360&&(c.x<-240||c.z>-60);lan.visible=on;if(!litP)litP=lit.add();litP.visible=on&&!ST.dim;if(!on)return;const t=calm?40:ST.time,k=ss(.25,.7,sp),far=ST.dim?260:150;let n=0;
 LN.forEach((o,i)=>{let s=o.k;if(o.sky){/* some leave the lake and climb into the night */const f=(o.s*3.9+t*.0125)%1,a=o.a+t*.006;o.x=ISLE.x+cos(a)*o.r*1.2+9*sin(t*.1+o.ph);o.z=ISLE.z+sin(a)*o.r*.8+9*cos(t*.08+o.ph);o.y=LAKE.y+.2+155*f*f*(.4+.6*f);s*=1.5*ss(0,.04,f)*(1-ss(.86,1,f))}
  else{const f=(o.s+t*1.7/TOT)%1;where(f*TOT,o.u+.12*sin(t*.12+o.ph),o);o.y+=.1+.07*sin(t*1.3+o.ph);s*=ss(0,.015,f)*(1-ss(.96,1,f))}
  s*=k;lit.p.setXYZ(i,o.x,s<.03?-999:o.y+.6,o.z);if(s>.03&&seen(o.x,o.y,o.z,far,2)){lan.setMatrixAt(n,M4(o.x,o.y,o.z,[s,s,s],[.06*sin(t+o.ph),o.ph+t*.1,.06*cos(t*1.2+o.ph)]));lan.setColorAt(n++,o.c)}});
 lan.count=n;lan.instanceMatrix.needsUpdate=lan.instanceColor.needsUpdate=lit.p.needsUpdate=true};

export const moveMagic=(dt,c)=>{const sp=U.spi.value;cool-=dt;if(ST.mode==='play'){moveCaps(dt);board()}moveMeadow(dt,c,sp);moveLanterns(dt,c,sp)};
export {STREAMS,PADS,BF,bug};
