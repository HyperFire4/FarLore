/* The Grove of Portals: a quiet clearing between ancient trees, west of the road to the lake. Every road to another land begins here.
   Each portal is held by living roots and wears the look of the land behind it. An arch in SLEEP is walled up */
import * as T from 'three';
import {PI,sin,cos,abs,min,max,hypot,mix,rnd,rr,pick,V,reseed} from '../world/palette.js';
import {S,U} from '../world/ink.js';
import {H} from '../world/land.js';
import {GROVE,trail} from '../world/wild.js';
import {C,M4,put,box,cyl,lathe,tube,at,soft} from '../world/kit.js';
import {chunk} from '../world/blocks.js';
import {wall,block,cover,lamps} from '../world/solids.js';
import {portalDisc} from '../world/portal.js';
import {flock,plant,FLOCKS} from './flock.js';
import {giants,shroom,fiddle,bells,tuft,fernG,CAPS,SHINE} from './flora.js';
import {limb,puff,glow,stone,GLOWS} from './shapes.js';

const old=reseed(4242),TAU=PI*2,{x:X,z:Z}=GROVE,Y=GROVE.y;
/* angle of each arch round the clearing: 0 is south, 90 east. The road comes in from the east */
const spot=(deg,to)=>{const a=deg*PI/180,r=25;return{x:X+sin(a)*r,z:Z+cos(a)*r,y:Y+.62,ry:a+PI,to,a}};
export const GATES=[spot(196,'giants'),spot(270,'water'),spot(344,'flame'),spot(37,'north'),spot(143,'night')];/* an arch without a land behind it would stand here */const SLEEP=[];
const LOOKS={night:['#8a7bff','#ffb347','#1c1140','#6a5af0','#e6ddff'],flame:['#ff8a1c','#ffd23a','#c92a14','#ff8a1c','#fff0a0'],giants:['#6fcfbd','#e9f2c0','#1f5a55','#6fcfbd','#f4ffe0'],north:['#9fd0ff','#f0b53a','#1c4f9a','#7fd8ff','#f2fcff'],water:['#2fd8ff','#c8fbff','#0a4f9a','#22b8e8','#e8ffff'],sleep:['#8f9a94','#aab4a8']};
/* what belongs to the grove is kept when the wild plants are cleared out of it */
const MINE=new Set,mine=o=>{MINE.add(o);return o},shine=(...a)=>{glow(...a);MINE.add(GLOWS.at(-1))};
const ground=(x,z)=>H(x,z);

/* the arch: roots wound round each other, thick at the foot, with leaves where they meet */
const arch=(p,look,kind)=>{const[c1,c2]=look;chunk(()=>at(p.x,p.y,p.z,p.ry,()=>{
  for(const s of[-1,1])for(let k=0;k<3;k++){const P=[],R=[];for(let i=0;i<=14;i++){const t=i/14,a=mix(PI*.86,-.10,t)*s,w=t*7+k*TAU/3,r=5.35+.55*cos(w)+(1-t)**3*2.2;P.push(V(sin(a)*r,6.1+cos(a)*r*1.02-(i?0:1.4),.62*sin(w)-(1-t)**2*1.2*(k-1)));R.push(mix(.95,.34,t**.7))}limb(['#6b4a44','#5a4048','#775448'][k],25,P,R,30,7,.16)}
  /* roots run back to the great tree, and out over the ground */
  for(let k=0;k<7;k++){const s=k%2?1:-1,b=s*(3.6+k*.5);limb('#5a4048',25,[V(b*1.35,.6,.2),V(b*1.7+s*.6,3.4-k*.2,-3.4),V(b*1.5,4.8,-8),V(b*.9,3.6,-14)],[.75,.9,1.1,1.5],12,6,.18)}
  for(const s of[-1,1])for(let k=0;k<3;k++)limb('#6b4a44',25,[V(s*6.4,.8,0),V(s*(8.2+k),.5,1+k*1.7),V(s*(9.4+k*1.6),-.1,2.4+k*2.6),V(s*(10+k*1.8),-1.1,3+k*3.4)],[.8,.55,.36,.12],9,6,.15);
  for(let i=0;i<9;i++){const a=(i/8-.5)*2.5,q=6.4;puff(sin(a)*q,6.1+cos(a)*q,rr(-.5,.3),rr(1.1,1.8),.7,['#2a8a5a','#237a72','#2f9560'][i%3],1,18)}
  /* a stair of three rounded stones */for(let i=0;i<3;i++)put(lathe([[0,-.6-i*.21],[4.9+i*.9,-.6-i*.21],[5.1+i*.9,-.12-i*.2],[4.9+i*.9,-i*.2],[0,-i*.2]].map(q=>[q[0],q[1]]).reverse(),26),i%2?'#8f9a94':'#a3ada4',2,M4(0,0,1.2+i*.45,[1,1,.62]));
  if(kind==='flame'){for(let i=0;i<11;i++){const a=(i/10-.5)*4.3;put(new T.ConeGeometry(.34,rr(1.3,2.1),5).translate(0,.8,0),i%2?'#ff8a1c':'#ff3f1a',10,M4(sin(a)*5.1,6.1+cos(a)*5.1,.75,[1,1,1],[0,0,-a]))}for(const s of[-1,1]){put(lathe([[.4,0],[.5,.4],[.22,.8],[.2,2.4],[.75,3],[.85,3.5],[.5,3.2]],10),'#c98a2a',10,M4(s*6.4,0,3.4));put(new T.ConeGeometry(.5,1.8,7),'#ffb52e',5,M4(s*6.4,4.1,3.4))}put(new T.TorusGeometry(4.25,.13,6,50),'#ffb52e',5,M4(0,6.1,.25))}
  else if(kind==='giants'){for(let i=0;i<13;i++){const a=(i/12-.5)*4.6;put(new T.BoxGeometry(1.15,1.0,1.5),i%2?'#a9ad9c':'#7f8a7c',2,M4(sin(a)*5.0,6.1+cos(a)*5.0,.35,[1,1,1],[0,0,-a]))}for(const[a,b,c,w,h,d,r]of[[-9.6,.6,3.4,3.0,2.5,2.4,.3],[9.8,.9,3.0,2.8,3.0,2.5,-.4],[11.4,.1,5.6,2.0,1.4,1.7,.8]])box('#959b8b',2,a,b,c,w,h,d,r,.06,.08);put(new T.TorusGeometry(4.25,.13,6,50),'#7fe0cf',10,M4(0,6.1,.25))}
  else if(kind==='water'){/* shells, corals and pearls */for(let i=0;i<9;i++){const a=(i/8-.5)*3.9,m=M4(sin(a)*5.2,6.1+cos(a)*5.2,.8,[1,1,1],[0,0,-a]);const g=new T.SphereGeometry(.85,9,5,0,PI).scale(1,1,.45);put(g,i%2?'#fff0e2':'#ffd9cf',0,m);for(const e of[-.5,0,.5])put(new T.CylinderGeometry(.045,.07,1.2,4).translate(0,.1,.40),'#ecb845',10,m.clone().multiply(new T.Matrix4().makeRotationZ(e)))}
   for(const s of[-1,1])for(let k=0;k<6;k++){const a=k*1.1,h=rr(1.4,3.0);limb(['#ff7d92','#ff9448','#9a6bff'][k%3],30,[V(s*6.6,-.1,2.6),V(s*6.6+sin(a)*h*.35,h*.5,2.6+cos(a)*h*.35),V(s*6.6+sin(a+.4)*h*.55,h,2.6+cos(a+.4)*h*.5)],[.30,.22,.14],6,6,.1)}put(new T.TorusGeometry(4.25,.13,6,50),'#5ff2ff',5,M4(0,6.1,.25));for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;put(new T.SphereGeometry(.24,8,6),'#eaffff',29,M4(sin(a)*4.3,6.1+cos(a)*4.3,.5))}}
  else if(kind==='north'){/* carved wood, two dragons, icicles and snow on the roots */for(let i=0;i<13;i++){const a=(i/12-.5)*4.4;put(new T.BoxGeometry(1.2,.85,1.3),i%2?'#7a4d32':'#a06c42',3,M4(sin(a)*5.0,6.1+cos(a)*5.0,.4,[1,1,1],[0,0,-a]));if(abs(a)<1.7){put(new T.BoxGeometry(1.25,.34,1.5),'#f4f9ff',0,M4(sin(a)*5.6,6.1+cos(a)*5.6,.4,[1,1,1],[0,0,-a]));for(const e of[-.32,.1,.38])put(new T.ConeGeometry(.10,rr(.5,1.1),5).rotateX(PI).translate(0,-.4,0),'#cfeaff',0,M4(sin(a+e*.2)*4.5,6.1+cos(a+e*.2)*4.5,1.0))}}
   for(const s of[-1,1]){const c='#c98a35',P=[V(s*6.6,-.4,3.0),V(s*6.9,2.2,3.0),V(s*6.5,4.0,3.1),V(s*6.3,5.0,3.6),V(s*6.3,5.5,4.4)];limb(c,3,P,[.55,.48,.38,.36,.30],14,8,0);const m=M4(s*6.3,5.5,4.7,[1,1,1],[0,0,0]);const q=(x,y,z,a,b,d,k='#c98a35')=>put(new T.SphereGeometry(1,10,7),k,3,m.clone().multiply(M4(x,y,z,[a,b,d])));q(0,.05,0,.38,.36,.48);q(0,.02,.55,.26,.20,.5);q(0,-.24,.45,.20,.10,.42);for(const e of[-1,1]){q(e*.24,.18,.18,.08,.09,.08,'#ffd23a');limb('#f0b53a',10,[V(s*6.3+e*.2,5.75,4.6),V(s*6.3+e*.32,6.1,4.2),V(s*6.3+e*.36,6.2,3.8)],[.10,.07,.02],6,5,0)}for(let i=0;i<5;i++)put(new T.ConeGeometry(.13,.5,4),'#f0b53a',10,M4(s*(6.95-i*.12),1.6+i*.8,2.55+(i>3?.4:0),[1,1,1],[-.9,0,0]))}
   put(new T.TorusGeometry(4.25,.13,6,50),'#9fe0ff',5,M4(0,6.1,.25))}
  else if(kind==='night'){/* black stone with spires, a crescent moon, two lanterns and two ravens */for(let i=0;i<15;i++){const a=(i/14-.5)*4.5,m=M4(sin(a)*5.0,6.1+cos(a)*5.0,.4,[1,1,1],[0,0,-a]);put(new T.BoxGeometry(1.08,.95,1.4),i%2?'#3a3750':'#4a4664',2,m);if(i%2&&abs(a)<2){const h=2.6-abs(a)*.7;put(new T.ConeGeometry(.42,h,4).rotateY(PI/4),'#2a2740',10,m.clone().multiply(M4(0,.4+h/2,.1)));put(new T.OctahedronGeometry(.17),'#ffcf5a',10,m.clone().multiply(M4(0,.45+h,.1)))}}
   {const q=new T.Shape();q.absarc(0,0,1.35,PI*.62,PI*2.02,false);q.absarc(.62,.38,1.12,PI*1.93,PI*.72,true);put(new T.ExtrudeGeometry(q,{depth:.24,bevelEnabled:false,curveSegments:16}),'#f4eedc',30,M4(0,12.9,.9))}
   for(const s of[-1,1]){const X=s*6.7,Z=3.2;put(lathe([[.9,-.6],[.9,.3],[.6,.5],[.42,.8],[.36,3.4],[.62,3.7],[.62,4.0],[0,4.0]],8),'#3a3750',2,M4(X,0,Z));
    const k='#17152a',r=(x,y,z,S,R=[0,0,0],c=k,g=new T.SphereGeometry(1,10,7))=>put(g,c,0,M4(X,4,Z,[1,1,1],[0,-s*.5,0]).multiply(M4(x,y,z,S,R)));r(0,.62,0,[.34,.42,.66],[-.5,0,0]);r(0,1.12,.48,[.27,.26,.31]);r(0,1.08,.86,[1,1,1],[PI/2+.15,0,0],'#4a4a58',new T.ConeGeometry(.11,.48,6));r(0,.26,-.82,[.2,.07,.55],[-.55,0,0]);for(const e of[-1,1]){r(e*.29,.68,-.14,[.11,.31,.68],[-.55,0,0],'#2c2946');r(e*.19,1.18,.62,[.05,.05,.05],[0,0,0],'#ffcf5a');r(e*.13,.12,.08,[.05,.2,.05],[0,0,0],'#4a4a58')}
    /* a lantern on an arm of iron */tube('#1d1b2c',10,[V(X,3.1,Z),V(X-s*.9,3.5,Z+.5),V(X-s*1.4,3.1,Z+.8)],.07,.05,6,5);put(new T.CylinderGeometry(.26,.2,.62,6),'#ffb347',5,M4(X-s*1.4,2.5,Z+.8));put(new T.ConeGeometry(.38,.36,6),'#1d1b2c',10,M4(X-s*1.4,2.98,Z+.8));put(new T.CylinderGeometry(.27,.2,.12,6),'#1d1b2c',10,M4(X-s*1.4,2.14,Z+.8))}
   put(new T.TorusGeometry(4.25,.13,6,50),'#a898ff',5,M4(0,6.1,.25))}
  else{/* asleep: the ring is walled up with old stone, a rune in the middle */for(let j=-4;j<=4;j++)for(let i=-3;i<=3;i++){const u=i*1.35+(j%2?.6:0),v=j*.98;if(hypot(u,v)>4.6)continue;box((i+j)%2?'#7d8780':'#8f9a94',2,u,6.1+v,-.2,1.3,.94,.8+.1*((i*j)%3),0)}put(new T.TorusGeometry(1.5,.14,5,28),'#aab4a8',30,M4(0,6.1,.36));for(let i=0;i<3;i++)put(new T.BoxGeometry(.16,1.7,.1),'#aab4a8',30,M4(0,6.1,.38,[1,1,1],[0,0,i*PI/3]));for(let i=0;i<7;i++)soft(()=>tube('#2f7a4a',0,[V(-4+i*1.3,10.4-abs(i-3)*.6,.6),V(-4+i*1.3+.2,8.2-(i%3),.7),V(-4+i*1.3,6-(i*2%5),.6)],.10,.03,5,4))}
 }),900);
 wall(p.x-sin(p.ry)*2.6,p.z-cos(p.ry)*2.6,p.ry,7.4,1.5,p.y+13,-99);cover(p.x,p.z,p.ry,8,6)};
for(const p of GATES){arch(p,LOOKS[p.to],p.to);const c=LOOKS[p.to];portalDisc(p.x,p.y,p.z,p.ry,c[2],c[3],c[4]);shine(p.x,p.y+6,p.z,15,c[0],.75);lamps.push(Object.assign(V(p.x+sin(p.ry)*3,p.y+5,p.z+cos(p.ry)*3),{c:c[0]}));shine(p.x+sin(p.ry)*6,p.y+1,p.z+cos(p.ry)*6,9,c[0],.4)}
for(const p of SLEEP){arch(p,LOOKS.sleep,'sleep');shine(p.x,p.y+6,p.z+.5,7,'#8fe0c8',.3,1)}

/* seven ancient trees shut the clearing in, one behind each arch and two at the road */
{const A=[196,270,344,143,37,107,73];A.forEach((d,i)=>{const a=d*PI/180,r=i>4?47:45,x=X+sin(a)*r,z=Z+cos(a)*r,s=i>4?.62:.80+.05*(i%3);const y=min(ground(x+6,z),ground(x-6,z),ground(x,z+6),ground(x,z-6))+.6;mine(plant(giants[i%3],x,y,z,rnd()*6,s,C('#fff',.04)));shine(x,y+34*s,z,24*s,['#8f6bff','#b48aff','#7dffc4'][i%3],.34)})}

/* in the middle a pool with a compass of stone. A crystal turns above it, and three lines of light point the way */
chunk(()=>at(X,Y,Z,0,()=>{put(lathe([[7.4,-1],[7.4,.35],[7.0,.6],[5.9,.6],[5.6,.35],[5.6,-.6]],44),'#a3ada4',2);put(lathe([[8.8,-1],[8.8,.12],[7.3,.14]],44),'#8f9a94',2);
 for(let i=0;i<16;i++){const a=i/16*TAU,b=i%4===0;put(new T.ConeGeometry(b?.5:.28,b?2.2:1.2,4).rotateX(PI/2),b?'#ffd56a':'#6a7570',b?10:2,M4(sin(a)*(b?9.8:9.2),.18,cos(a)*(b?9.8:9.2),[1,.3,1],[0,a,0]))}
 for(let i=0;i<5;i++){const a=i/5*TAU;limb('#5a4048',25,[V(sin(a)*5.5,.3,cos(a)*5.5),V(sin(a+.5)*4.4,2.3,cos(a+.5)*4.4),V(sin(a+1.1)*2.4,3.5,cos(a+1.1)*2.4),V(sin(a+1.7)*1.1,4.6,cos(a+1.7)*1.1)],[.42,.34,.26,.10],12,6,.14)}
 for(const p of GATES){const a=p.a,c=LOOKS[p.to][0];for(let i=0;i<8;i++){const r=9.4+i*1.35;put(new T.BoxGeometry(.5,.12,.8),c,i%2?5:30,M4(sin(a)*r,.10,cos(a)*r,[1,1,1],[0,a,0]))}}}),600);
{const w=new T.Mesh(new T.CircleGeometry(5.7,40).rotateX(-PI/2),new T.ShaderMaterial({uniforms:{t:U.time,n:U.spi},vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float t,n;varying vec2 p;void main(){float r=length(p),a=atan(p.y,p.x),k=sin(r*3.2-t*1.6+sin(a*3.+t*.4)*.8),q=sin(a*5.+r*1.7-t*.7);vec3 c=mix(vec3(.05,.42,.50),vec3(.16,.70,.72),smoothstep(-.2,.6,k));c=mix(c,vec3(.80,1.,.96),step(.93,k*.6+q*.45));c*=1.+.35*n;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}));w.position.set(X,Y+.32,Z);S.add(w);
 for(const p of GATES)shine(X+sin(p.a)*12,Y+.8,Z+cos(p.a)*12,5,LOOKS[p.to][0],.5);shine(X,Y+6,Z,13,'#9ff4e4',.7)}
const gem=new T.Group();{const m=c=>new T.MeshBasicMaterial({color:c});const a=new T.Mesh(new T.OctahedronGeometry(1.15),m('#c8fff2'));a.scale.set(.8,1.7,.8);const b=new T.Mesh(new T.OctahedronGeometry(1.3),new T.MeshBasicMaterial({color:'#07131a',side:T.BackSide}));b.scale.set(.8,1.65,.8);gem.add(a,b);for(let i=0;i<5;i++){const g=new T.Mesh(new T.TorusGeometry(2+i*.34,.07,5,50),m(['#ff9a2a','#7fe0cf','#38c8ff','#e6f2ff','#9a8aff'][i]));g.userData.i=i;gem.add(g)}gem.position.set(X,Y+7,Z);S.add(gem)}

/* petals of light sink through the clearing */
const dustM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:U.time,px:U.px,n:U.spi},vertexShader:'attribute vec3 o;uniform float t,px;varying float a,h;void main(){vec3 p=position;float f=fract(o.x+t*.022*(.6+o.y));p.y+=30.*(1.-f);p.x+=sin(t*.5+o.z*9.)*2.6;p.z+=cos(t*.4+o.z*7.)*2.6;h=o.z;a=smoothstep(0.,.1,f)*smoothstep(1.,.85,f);vec4 m=viewMatrix*vec4(p,1.);a*=1.-smoothstep(60.,130.,-m.z);gl_PointSize=px*min(14.,130./max(1.,-m.z))*(.7+.6*o.y);gl_Position=projectionMatrix*m;}',fragmentShader:'uniform float n;varying float a,h;void main(){vec2 q=gl_PointCoord-.5;if(length(q*vec2(1.,1.7))>.42||a<.02)discard;vec3 c=h<.34?vec3(1.,.80,.42):h<.67?vec3(.62,1.,.80):vec3(.70,.86,1.);gl_FragColor=vec4(c,a*(.55+.45*n));\n#include <colorspace_fragment>\n}'});
{const n=210,p=[],o=[];for(let i=0;i<n;i++){const a=rnd()*TAU,r=Math.sqrt(rnd())*34;p.push(X+sin(a)*r,Y+.3,Z+cos(a)*r);o.push(rnd(),rnd(),rnd())}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('o',new T.Float32BufferAttribute(o,3));g.computeBoundingSphere();g.boundingSphere.radius=60;const m=new T.Points(g,dustM);m.renderOrder=6;S.add(m)}

/* mushrooms, curled ferns, bells and grass, thick at the edges and open in the middle */
const bare=(x,z)=>{const q=hypot(x-X,z-Z);if(q<11.5||trail(x,z)<.5)return true;for(const p of[...GATES,...SLEEP]){const u=x-p.x,v=z-p.z,c=cos(p.ry),s=sin(p.ry),a=u*c-v*s,b=u*s+v*c;if(abs(a)<3.4&&b>-5&&b<16||abs(a)<7&&abs(b)<4)return true}return false};
const sow=(v,n,cs,s0,s1,f)=>{for(let i=0;i<n;i++){const a=rnd()*TAU,q=12+24*Math.pow(rnd(),.6),x=X+sin(a)*q,z=Z+cos(a)*q;if(bare(x,z))continue;const c=pick(cs),s=rr(s0,s1);mine(plant(v,x,ground(x,z)-.05,z,rnd()*6,s,C(c,.06)));f?.(x,ground(x,z),z,s,c)}};
sow(shroom,70,CAPS,.7,1.7,(x,y,z,s,c)=>shine(x,y+1.2*s,z,3.4*s,c,.6));sow(fiddle,60,['#3fe8f0','#58f0e0','#ff7ad8','#7ab0ff'],.8,1.6);sow(bells,170,['#7fe8ff','#d8a8ff','#fff0a8','#ff9ad8'],.8,1.7);sow(fernG,60,['#38d8e0','#58f0c8'],.9,1.8);sow(tuft,520,['#2a9a5a','#1f8a60','#38a858'],.9,2);

/* the wild plants that would stand in the clearing or on its road are taken out, after everything has found its place */
export const clearGrove=()=>{const near=(x,z,r)=>hypot(x-X,z-Z)<GROVE.r+r||trail(x,z)<r*.35&&x>X&&x<-6&&z>66&&z<112;for(const v of FLOCKS){const r=v.r>30?30:v.r>7?6:1;const L=v.list.filter(o=>MINE.has(o)||!near(o.x,o.z,r));v.list.length=0;v.list.push(...L)}const G=GLOWS.filter(g=>MINE.has(g)||!near(g[0],g[2],g[3]>14?26:1));GLOWS.length=0;GLOWS.push(...G)};
export const moveGrove=t=>{gem.rotation.y=t*.35;gem.position.y=Y+7+.35*sin(t*.8);for(const o of gem.children)if(o.userData.i!==undefined){const i=o.userData.i;o.rotation.set(t*(.5+.2*i)+i,t*(.35-.15*i),0)}};
reseed(old);
