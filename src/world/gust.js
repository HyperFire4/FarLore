/* The wind one can see around the Wind Rider: it winds itself around him while he gathers it, bursts out under his feet when he leaps,
   and twists along behind him on his way up. Loose leaves, snow or sparks fly with it.
   All of it is one mesh, laid out anew every frame, and it is not drawn at all when there is no wind */
import * as T from 'three';
import {P} from './state.js';
import {PI,sin,cos,max,min,hypot,mix,ss,V,calm} from './palette.js';
import {S as SCENE,cam} from './ink.js';
import {A,keep} from './region.js';

const TAU=PI*2,COILS=11,CN=9,RINGS=3,RN=36,PILLAR=9,PN=10,TAILS=3,TN=30,BITS=34,QUADS=2*(COILS*(CN-1)+2*RINGS*RN+2*PILLAR*(PN-1)+TAILS*(TN-1))+BITS;
const pos=new Float32Array(QUADS*12),col=new Float32Array(QUADS*16),g=new T.BufferGeometry();
{const ix=[];for(let i=0;i<QUADS;i++){const a=i*4;ix.push(a,a+1,a+2,a+2,a+1,a+3)}g.setIndex(ix)}
const pa=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage),ca=new T.BufferAttribute(col,4).setUsage(T.DynamicDrawUsage);g.setAttribute('position',pa);g.setAttribute('color',ca);
const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false}));mesh.frustumCulled=false;mesh.renderOrder=6;mesh.visible=false;keep(mesh);SCENE.add(mesh);

const C=s=>{const c=new T.Color(s);return[c.r,c.g,c.b]},WIND=[C('#ffffff'),C('#d4fbff'),C('#a6f1ff')];
/* what lies about and is lifted by the wind, place by place */
const LOOSE={hang:['#8a3a1c','#a8905e','#5f6a74','#b8c4cc'],town:['#7bd84f','#3fae52','#ffb0d0','#ffe06a'],flame:['#ffb23e','#ff7430','#6b5650','#ffdf8a'],giants:['#9cc060','#6f9a4e','#d8d6bc','#c7b377'],water:['#8ff6ff','#dcffff','#5fd0ff','#ffffff'],north:['#ffffff','#e2f3ff','#cfe6fa','#ffffff'],/* brass dust, soot and old tickets */clock:['#c08a38','#8a6a4a','#e8d8b4','#6a5a50'],/* black feathers and old leaves */night:['#23203a','#3a3348','#5c3a44','#8f8aa8']};
for(const k in LOOSE)LOOSE[k]=LOOSE[k].map(C);const DROPS=['#ffffff','#c8f4ff','#8fdcff','#ffffff'].map(C);

let n=0;const e=V(0,0,0),v=V(0,0,0),a=V(0,0,0),b=V(0,0,0);
/* a flat strip from a to b that faces the eye, wa and wb wide, with strength ka and kb. Each has a thin line of ink round it, like everything here */
const INK=C('#1f6f8c'),strip=(a,b,wa,wb,ka,kb,c)=>{lay(a,b,wa+.018*min(1,wa*40),wb+.018*min(1,wb*40),ka*.62,kb*.62,INK);lay(a,b,wa,wb,ka,kb,c)},lay=(a,b,wa,wb,ka,kb,c)=>{e.copy(b).sub(a).cross(v.copy(cam.position).sub(a)).normalize();const i=n*12,j=n*16;
  pos[i]=a.x+e.x*wa;pos[i+1]=a.y+e.y*wa;pos[i+2]=a.z+e.z*wa;pos[i+3]=a.x-e.x*wa;pos[i+4]=a.y-e.y*wa;pos[i+5]=a.z-e.z*wa;pos[i+6]=b.x+e.x*wb;pos[i+7]=b.y+e.y*wb;pos[i+8]=b.z+e.z*wb;pos[i+9]=b.x-e.x*wb;pos[i+10]=b.y-e.y*wb;pos[i+11]=b.z-e.z*wb;
  for(let q=0;q<4;q++){col[j+q*4]=c[0];col[j+q*4+1]=c[1];col[j+q*4+2]=c[2];col[j+q*4+3]=q<2?ka:kb}n++};
const COIL=Array.from({length:COILS},(_,i)=>({a:i*2.399,h:(i*.618)%1,k:.75+(i*5%7)*.09,w:.7+(i*3%5)*.16,c:WIND[i%3]}));
const TAIL=Array.from({length:TAILS},()=>Array.from({length:TN},()=>({p:V(0,0,0),s:0})));
const BIT=Array.from({length:BITS},(_,i)=>({p:V(0,0,0),v:V(0,0,0),t:9,d:1,a:i*2.399,h:(i*.618)%1,r:.8+(i*7%11)*.13,s:.055+(i*3%5)*.013,q:i*1.7,c:WIND[0]}));
/* the last bursts: under a leap, and the soft one of a landing */
const BURST=[0,1].map(()=>({t:9,k:0,x:0,y:0,z:0,up:0,h:new Float32Array(RN)}));let nb=0,floor=null,tail=false,acc=0,turn=0,seen=0;
export const useFloor=f=>{floor=f};
export const stopGust=()=>{for(const o of BURST)o.t=9;for(const o of BIT)o.t=9;for(const t of TAIL)for(const o of t)o.s=0;tail=false;seen=0;mesh.visible=false};
/* k: how strong. up: 1 when he leaps, 0 when he comes down on a cushion of air */
export const burst=(k,up,wet)=>{if(calm)return;const o=BURST[nb++%2],R=1.2+k*2.4;Object.assign(o,{t:0,k,up,x:P.x,y:P.y+(wet?1.1:0),z:P.z});for(let i=0;i<RN;i++){const q=i/RN*TAU,h=wet?0:floor(P.x+cos(q)*R,P.z+sin(q)*R,P.y+.5,.6)-P.y;o.h[i]=max(-.8,min(.9,h))}
  const L=wet?DROPS:LOOSE[A.id]||LOOSE.town;BIT.forEach((o,i)=>{if(!up&&i%2)return;const live=o.t<o.d&&up;if(!live){const r=.4+(i%5)*.2;o.p.set(P.x+cos(o.a)*r,P.y+(wet?1.1:.1),P.z+sin(o.a)*r)}const c=cos(o.a),s=sin(o.a),w=up?1.6+k*3.4*(.4+o.h):2.2+k*3;o.v.set(c*w-s*w*.7,up?(4+k*15)*(.35+.65*((i*5%9)/9)):1.2+o.h*1.4,s*w+c*w*.7);o.t=0;o.d=(up?1.5+k*1.1:.8)*(.7+.5*o.h);o.c=L[i%4];o.free=true})};
/* gather: how much wind he has gathered, 0 to 1. rise: how strongly it carries him upwards, 0 to 1. wet: he is in the water */
export const moveGust=(dt,gather,rise,wet)=>{
  if(calm)return;const on=gather>.01||rise>.02;seen=on?1:max(0,seen-dt*.35);if(!on&&seen<=0){mesh.visible=false;return}n=0;
  const base=P.y+(wet?1.1:0);
  /* gathering: ribbons of air run round him, drawn inwards and upwards */
  turn+=dt*(4+7*gather);if(gather>.01)for(const o of COIL){o.h+=dt*(.45+.55*gather)*o.k;if(o.h>1){o.h-=1;o.a+=2.1}const h=o.h,K=min(1,gather*1.15)*min(1,sin(h*PI)*1.6);if(K<.02)continue;const len=1.1+1.5*gather;
    for(let i=0;i<CN;i++){const u=i/(CN-1),q=o.a+turn*o.k-u*len,H=max(0,h-u*.13),r=mix(2.3,.7,ss(0,1,H))*mix(.8,1,gather);b.set(P.x+cos(q)*r,base+.08+H*H*1.7+.9*H,P.z+sin(q)*r);if(i){const u0=(i-1)/(CN-1),w=(.05+.035*gather)*o.w;strip(a,b,w*sin((u0*.92+.06)*PI),w*sin((u*.92+.06)*PI),K*.92,K*.92,o.c)}a.copy(b)}}
  /* the burst: rings along the ground, and a twisting pillar that shoots up after him */
  for(const o of BURST){if(o.t>1.1)continue;o.t+=dt;const T0=o.t;
    for(let j=0;j<(o.up?RINGS:1);j++){const t=(T0-j*.09)/(.42+.2*o.k);if(t<=0||t>=1)continue;const E=1-(1-t)**2.6,r=.4+E*(1.6+4.6*o.k)*(1-j*.2),w=(.05+.13*o.k)*(1-t)*(1-j*.25),K=(1-t*t)*.9,c=WIND[j%3];
      /* first the ink all the way round, then the white on top of it */for(const ink of[1,0])for(let i=0;i<=RN;i++){const q=i/RN*TAU+j,m=i%RN;b.set(o.x+cos(q)*r,o.y+.09+o.h[(m+Math.round(j/TAU*RN))%RN]*min(1.3,r/(1.2+o.k*2.4))+E*.2,o.z+sin(q)*r);if(i)ink?lay(a,b,w+.018,w+.018,K*.62,K*.62,INK):lay(a,b,w,w,K,K,c);a.copy(b)}}
    if(o.up){const t=T0/(.5+.35*o.k);if(t<1)for(let j=0;j<PILLAR;j++){const q0=j/PILLAR*TAU,top=(3+11*o.k)*(1-(1-t)**2)*(.65+.35*(j*5%9)/9),K=(1-t)*.95;for(let i=0;i<PN;i++){const u=i/(PN-1),y=top*(1-u*.62*(1-t*.5)),q=q0+y*.42-T0*5,r=(.55+.5*o.k)*(.6+.5*min(1,y/5))+t*.5;b.set(o.x+cos(q)*r,o.y+y,o.z+sin(q)*r);if(i){const w=.05+.05*o.k;strip(a,b,w*sin(((i-1)/(PN-1)*.94+.04)*PI),w*sin((u*.94+.04)*PI),K,K,WIND[j%3])}a.copy(b)}}}}
  /* on his way up: threads of wind twist along behind him. A new point every sixtieth of a second, whatever the frame rate */
  acc+=dt;const add=acc>=1/75;if(add)acc=0;if(rise>.02||tail){let any=false;TAIL.forEach((t,j)=>{const q=j/TAILS*TAU+P.y*.5;b.set(P.x+cos(q)*.62,P.y+.35,P.z+sin(q)*.62);if(!tail)for(const o of t){o.p.copy(b);o.s=0}if(add)t.unshift(t.pop());t[0].p.copy(b);t[0].s=rise;for(const o of t){o.s=max(0,o.s-dt*1.5);if(o.s>.02)any=true}
    for(let i=0;i<TN-1;i++){const u=i/(TN-1),w=(i+1)/(TN-1);strip(t[i].p,t[i+1].p,.07*(1-u)*min(1,i/4),.07*(1-w)*min(1,(i+1)/4),t[i].s*(1-u)*.9,t[i+1].s*(1-w)*.9,WIND[j])}});tail=any||rise>.02}
  /* leaves, or whatever lies about */
  const L=wet?DROPS:LOOSE[A.id]||LOOSE.town;BIT.forEach((o,i)=>{
    if(gather>.25&&o.t>=o.d&&i/BITS<gather){o.t=0;o.d=1e9;o.free=false;o.h=0;o.c=L[i%4];o.p.set(P.x+cos(o.a+turn)*2.3,base+.05,P.z+sin(o.a+turn)*2.3)}if(o.t>=o.d)return;
    if(!o.free&&gather<=.01){o.free=true;o.t=0;o.d=.7}o.t+=dt;let K=1;
    if(!o.free){o.h+=dt*(.35+.5*gather);if(o.h>1)o.h-=1;const q=o.a+turn*.9,r=mix(2.3,.8,o.h)*o.r;v.set(P.x+cos(q)*r,base+.1+o.h*2.3,P.z+sin(q)*r);if(o.h<.03)o.p.copy(v);else o.p.lerp(v,1-Math.exp(-dt*14));K=sin(max(.02,o.h)*PI)}
    else{const E=Math.exp(-dt*1.7);o.v.multiplyScalar(E);o.v.y-=dt*(wet?11:3.4);o.p.addScaledVector(o.v,dt);o.p.x+=sin(o.t*5+o.q)*dt*.9;o.p.z+=cos(o.t*4.3+o.q)*dt*.9;K=min(1,(o.d-o.t)*2.5)}
    /* a small pointed leaf that tumbles */
    const q=o.q+o.t*7,s=o.s*(wet?.7:1),i4=n*12,j4=n*16,cx=cos(q),sx=sin(q),cy=cos(q*.7+i),sy=sin(q*.7+i);e.set(cx*cy,sy,sx*cy).multiplyScalar(s*1.9);v.set(-sx,cx*.4,cx).normalize().multiplyScalar(s);const p=o.p;
    pos[i4]=p.x+e.x;pos[i4+1]=p.y+e.y;pos[i4+2]=p.z+e.z;pos[i4+3]=p.x+v.x;pos[i4+4]=p.y+v.y;pos[i4+5]=p.z+v.z;pos[i4+6]=p.x-v.x;pos[i4+7]=p.y-v.y;pos[i4+8]=p.z-v.z;pos[i4+9]=p.x-e.x;pos[i4+10]=p.y-e.y;pos[i4+11]=p.z-e.z;
    for(let q=0;q<4;q++){col[j4+q*4]=o.c[0];col[j4+q*4+1]=o.c[1];col[j4+q*4+2]=o.c[2];col[j4+q*4+3]=K}n++;seen=max(seen,.05)});
  g.setDrawRange(0,n*6);pa.needsUpdate=ca.needsUpdate=true;mesh.visible=n>0};
