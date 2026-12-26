/* Flying ships, sky, clouds and mountains */
import * as T from 'three';
import {ST,P} from './state.js';
import {PI,sin,cos,abs,max,hypot,floor,sqrt,atan2,mix,calm,rnd,rr,pick,V,now} from './palette.js';
import {TREES,TAU} from './land.js';
import {S,NOISE,mat,inkM} from './ink.js';
import {M4,put,box,cyl,lathe,tube,at,roof,dome,ns} from './kit.js';
import {chunk,win,WD,tower} from './blocks.js';
import {buildGeo,finishVars} from './instancing.js';
import {HB} from './landmarks.js';
import {HY,SMOKE} from './library.js';
import {merchant,taxi,flagship,wreck,coat,hinges} from './shipyard.js';
import {addMover,floorOf} from './collide.js';
import {berth,moveHarbour,showPlanks} from './harbour.js';

/* =============== FLYING SHIPS =============== */
const SHIPS=[];/* one coat a ship, for its wings beat at their own pace. body: what is solid, for those who stand on it */
const ship=(f,s,far,path)=>{let L;const[g,h]=buildGeo(()=>{f();L=ST.bin}),G=new T.Group(),c=coat();hinges(g,h,L);const m=new T.Mesh(g,c.a),i=new T.Mesh(h,c.b);G.add(m,i);G.scale.setScalar(s);S.add(G);const o={G,i,path,far,fly:c.fly,s,kind:f.kind,beat:rate[f.kind],aboard:false,body:null};
 const src=BODY[f.kind]??={g,soft:g.soft};g.computeBoundingSphere();o.body=addMover({src,x:0,y:-999,z:0,r:0,m:new T.Matrix4,inv:new T.Matrix4,s,at:g.boundingSphere});SHIPS.push(o);return o};
/* ships of a kind have the same shape, so they share one search tree */
const BODY={};
const rate={merchant:1.55,taxi:3.6,flagship:.62},made=(k,f)=>{f.kind=k;return f};
/* paths: position for a time value; heading follows the path */
const oval=(x,z,a,b,y,sp,ph,bob=2)=>t=>{const q=t*sp+ph;return[x+cos(q)*a,y+sin(q*3+ph)*bob,z+sin(q)*b]};
ship(made('flagship',flagship),1.15,1400,oval(0,-215,410,345,190,.017,1.15,4));
const MC=[['#ff3127','#ffbf2f'],['#2f6fe0','#fff0cc'],['#1fa7a8','#ffbf2f'],['#8a4fd0','#ffbf2f'],['#ff6a1f','#1fa7a8']];
ship(made('merchant',merchant(...MC[0])),1.25,800,oval(0,-128,120,78,84,.045,0));ship(made('merchant',merchant(...MC[1])),1.05,800,oval(0,-128,112,70,92,.045,PI));
ship(made('merchant',merchant(...MC[2])),1.5,900,oval(0,-250,350,300,150,-.028,2.2));ship(made('merchant',merchant(...MC[3])),1.4,900,oval(0,-250,358,306,170,-.028,4.6));ship(made('merchant',merchant(...MC[4])),1.3,900,oval(0,-60,150,70,120,.04,2));
TREES.forEach((t,i)=>{for(let k=0;k<3;k++)ship(made('taxi',taxi(pick(['#ff3127','#2f6fe0','#ffbf2f','#1fa7a8']))),1.25,320,oval(t.x,t.z,104+k*7,104+k*7,t.y+62+k*3,(k%2?-1:1)*.11,k*2.1+i,1.5))});
/* at the harbour: these four come and go, see harbour.js */
{const dock=(f,s,b)=>{const o=ship(f,s,700,null);o.berth=berth(o,b)},{x,z}=HB;
dock(made('merchant',merchant('#ff3127','#fff0cc')),1.25,{x:x+38,y:HY+.2,z:z-13,r:0,deck:.29,off:10,dock:84,go:34,gone:22,board:[5,3.1],gate:[x+44.3,HY,z-3,-1],len:5.9,rise:.09,wide:1.7,out:[[0,0,0],[0,7,0],[34,14,-3],[130,40,-30],[330,95,-150],[620,165,-420],[860,220,-760]],back:[[0,0,0],[0,7,2],[-4,14,34],[40,34,120],[190,80,260],[460,140,420],[820,200,560]]});
dock(made('merchant',merchant('#1fa7a8','#ffbf2f')),1.15,{x:x+37,y:HY,z:z+12,r:PI,deck:.29,off:97,dock:84,go:34,gone:22,board:[5,3.1],gate:[x+31.2,HY,z+3,1],len:5.6,rise:.08,wide:1.7,out:[[0,0,0],[0,7,0],[6,13,22],[60,34,90],[230,85,190],[520,150,330],[880,210,470]],back:[[0,0,0],[0,6,0],[26,12,0],[120,34,-14],[320,85,-90],[600,150,-260],[880,210,-520]]});
dock(made('taxi',taxi('#ffbf2f')),1.3,{x:x+30,y:HY-.1,z:z+29.9,r:0,deck:.14,off:4,dock:46,go:20,gone:12,board:[2,1.15],gate:[x+32.6,HY,z+27,1],len:1.7,rise:.02,wide:1,out:[[0,0,0],[0,4,1],[16,9,8],[60,22,50],[150,50,170],[300,90,340]],back:[[0,0,0],[0,5,2],[-14,10,10],[-30,24,60],[20,60,170],[120,100,330]]});
dock(made('taxi',taxi('#2f6fe0')),1.3,{x:x+44,y:HY-.1,z:z+29.9,r:0,deck:.14,off:56,dock:46,go:20,gone:12,board:[2,1.15],gate:[x+46.6,HY,z+27,1],len:1.7,rise:.02,wide:1,out:[[0,0,0],[0,4,1],[18,9,3],[70,24,-10],[180,60,-20],[360,110,0]],back:[[0,0,0],[0,5,2],[-10,10,14],[10,26,60],[90,60,150],[260,100,260]]})}
/* an old wreck, caught in the lantern tree */
chunk(()=>at(-230+58,16+126,-250+48,.8,()=>{at(0,0,0,0,()=>{const o=ST.base;ST.base=o.clone().multiply(M4(0,0,0,[1.5,1.5,1.5],[.5,0,-.35]));wreck();ST.base=o})}),900);
/* the wings beat slowly and wide in the air. At the pier they are folded up, and the turbine all but stands still */
const flutter=(o,dt)=>{const f=o.fly,b=o.berth,rest=!!b&&(b.phase==='unload'||b.phase==='board'||b.phase==='cast'),k=1-Math.exp(-dt*(rest?1.2:1.6));if(!calm)f.x=(f.x+dt*o.beat*(rest?.25:b&&b.phase==='leave'?1.5:1))%(TAU*170);f.y+=((rest?1.12:.16)-f.y)*k;f.z+=((rest?.02:calm?0:o.kind==='flagship'?.24:.44)-f.z)*k};
/* solid ships: only those near the hero, and none that melts into the haze. Whoever stands on one is taken along, also while he jumps */
const at0=V(),old=new T.Matrix4,NEAR=90;
const stands=o=>{const b=o.body;if(!b.r||P.ride||P.swim||P.gl||P.hide||ST.mode!=='play')return false;if(!P.gr)return o.aboard&&hypot(P.x-b.x,P.z-b.z)<b.r&&P.y>b.y-b.r;return abs(floorOf(b,P.x,P.y,P.z,.6,.6)-P.y)<.5};
const solid=o=>{const{G,body:b,berth:w}=o;G.updateMatrixWorld();const s=G.scale.x;if(!G.visible||s<o.s*.99||w&&w.gone01>.55||hypot(P.x-G.position.x,P.y-G.position.y,P.z-G.position.z)>NEAR){b.r=0;b.y=-999;return}b.m.copy(G.matrixWorld);b.inv.copy(b.m).invert();b.s=s;at0.copy(b.at.center).applyMatrix4(b.m);b.x=at0.x;b.y=at0.y;b.z=at0.z;b.r=b.at.radius*s};
const moveShips=(dt,cp)=>{const on=SHIPS.find(stands);for(const o of SHIPS)o.aboard=o===on;let yaw=0;if(on){old.copy(on.body.inv);yaw=on.G.rotation.y}
 sail(dt,cp);for(const o of SHIPS)solid(o);
 if(on&&on.body.r){at0.set(P.x,P.y,P.z).applyMatrix4(old).applyMatrix4(on.body.m);const d=on.G.rotation.y-yaw,a=atan2(sin(d),cos(d));P.x=at0.x;P.y=at0.y;P.z=at0.z;P.a+=a;ST.mdir+=a;ST.yaw+=a}};
const sail=(dt,cp)=>{moveHarbour(dt,ST.time);showPlanks(hypot(cp.x-HB.x-30,cp.z-HB.z));for(const o of SHIPS){const{G,path}=o;flutter(o,dt);if(path){const t=calm?0:ST.time,p=path(t),q=path(t+.4);G.position.set(...p);G.rotation.set(sin(ST.time*.5+p[0]*.01)*.03,atan2(-(q[2]-p[2]),q[0]-p[0]),sin(ST.time*.37)*.025)}o.i.visible=G.position.distanceTo(cp)<o.far}};
/* chimney smoke */
const PUFF=(()=>{const n=SMOKE.length*6,I=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:'#fff'}),n),J=new T.InstancedMesh(ns(new T.IcosahedronGeometry(1,1)),inkM,n);J.instanceMatrix=I.instanceMatrix;I.frustumCulled=J.frustumCulled=false;S.add(I,J);return I})();
const moveSmoke=()=>{SMOKE.forEach((p,i)=>{for(let k=0;k<6;k++){const f=((calm?0:ST.time*.13)+k/6+i*.17)%1,s=(.3+f*1.5)*(f>.75?(1-f)*4:1);PUFF.setMatrixAt(i*6+k,M4(p[0]+f*3+sin(f*5+i)*.5,p[1]+f*11,p[2]+f*1.4,[s,s,s]))}});PUFF.instanceMatrix.needsUpdate=true;PUFF.material.color.copy(now.ca)};
finishVars();
/* clouds: towering comic heaps */
const cloudM=new T.ShaderMaterial({uniforms:{a:{value:now.ca},b:{value:now.cb},h:{value:now.low}},vertexShader:'varying vec3 n,w;void main(){vec4 q=instanceMatrix*vec4(position,1.);w=q.xyz;n=normalize(mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:'uniform vec3 a,b,h;varying vec3 n,w;void main(){float d=dot(normalize(n),normalize(vec3(-.55,.68,.45)));vec3 c=d>-.02?a:b;c=mix(h,c,smoothstep(-20.,190.,w.y));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'});
let cloudI;{const it=[];for(const[x,y,z,s]of[[-560,60,-1500,330],[520,70,-1550,390],[-1050,40,-1300,300],[1120,30,-1250,310],[-130,10,-1800,220],[240,0,-1800,190],[-820,330,-1700,110],[850,420,-1700,120],[-1300,60,-300,280],[1300,60,-200,300],[-500,60,1100,300],[600,60,1100,320]])for(let i=0;i<46;i++){const t=rnd(),a=rnd()*6.28,r=(1-t)**.75*s*rr(.2,1.15);it.push(M4(x+cos(a)*r*1.5,y+t*s*1.05*rr(.7,1.1),z+sin(a)*r*.5,(q=>[q,q*.86,q])(s*mix(.32,.16,t)*rr(.7,1.3))))}const g=new T.IcosahedronGeometry(1,2),I=new T.InstancedMesh(g,cloudM,it.length);it.forEach((m,i)=>I.setMatrixAt(i,m));I.frustumCulled=false;S.add(I);cloudI=I}
const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:now.top},b:{value:now.low},d:{value:now.disc},night:{value:0},mys:{value:0}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NOISE+`uniform vec3 a,b,d;uniform float night,mys;varying vec3 p;
/* a small moon, lit from one side */
vec3 moon(vec3 c,vec3 v,vec3 m,float r,vec3 q){float k=dot(v,m);if(k<cos(r))return c;vec3 a=normalize(cross(m,vec3(0.,1.,0.))),b=cross(a,m);vec2 e=vec2(dot(v,a),dot(v,b))/sin(r);float z=sqrt(max(0.,1.-dot(e,e))),l=dot(vec3(e,z),normalize(vec3(-.75,.45,.35)));return l>.06?q*(.86+.14*step(.35,fract(sin(dot(floor(e*4.),vec2(12.9,78.2)))*437.))):mix(c,q,.10);}
void main(){vec3 v=normalize(p);float h=clamp(v.y*1.5,0.,1.);h=floor(h*7.+.5)/7.;vec3 c=mix(b,a,h);vec3 g=v*60.,i=floor(g);c=mix(c,vec3(1.),step(.965,h3(i))*step(length(fract(g)-.5),.13)*step(.08,v.y)*smoothstep(.5,1.,night));float k=dot(v,normalize(vec3(-.55,mix(.66,.42,1.-abs(night*2.-1.)),-.62)));c=mix(c,mix(c,d,.35),step(.986,k));c=mix(c,d,step(.9925,k));
 if(mys>.01){float n=mys*smoothstep(.55,1.,night);if(n>.01){vec3 w=normalize(vec3(.62,.30,-.72));float m=dot(v,w)+.09*sin(v.x*7.+v.y*4.)+.05*sin(v.z*17.+v.x*9.),e=exp(-m*m*26.)*smoothstep(.02,.25,v.y);vec3 q=v*170.,j=floor(q);float st=step(1.-.05*e,h3(j))*step(length(fract(q)-.5),.24);c=mix(c,mix(vec3(.10,.16,.42),vec3(.36,.24,.62),smoothstep(.45,1.,e+.18*sin(v.x*23.+v.y*31.))),n*e*.55);c=mix(c,vec3(.9,.95,1.),st*n);c=mix(c,moon(c,v,normalize(vec3(-.16,.46,-.87)),.040,vec3(.62,.72,.95)),n);c=mix(c,moon(c,v,normalize(vec3(-.92,.33,-.22)),.026,vec3(.75,.68,.95)),n);c=mix(c,moon(c,v,normalize(vec3(-.40,.27,-.87)),.013,vec3(.55,.92,.95)),n);}}gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`});
const sky=new T.Mesh(new T.SphereGeometry(2600,32,24),skyM);sky.renderOrder=-1;sky.frustumCulled=false;S.add(sky);
const PL=[0,1,2].map(()=>{const p=new T.PointLight('#ffb045',0,19,1.1);S.add(p);return p});

export {cloudI,moveShips,moveSmoke,skyM,sky,PL,SHIPS};
