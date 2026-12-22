/* Building blocks: houses, lamps, trees */
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {MeshBVH} from 'three-mesh-bvh';
import {ST} from './state.js';
import {PI,sin,cos,min,rnd,rr,pick,V} from './palette.js';
import {H,paved} from './land.js';
import {S,mat,inkM} from './ink.js';
import {inkShell,rim,soft,softMap,C,M4,put,box,cyl,lathe,tube,at,roof,dome,lump,clump,greens} from './kit.js';
import {lamps,bodies,block,wall} from './solids.js';

/* =============== BUILDING BLOCKS =============== */
const chunks=[];const chunk=(f,far=150)=>{const o=ST.bin;ST.bin=[];f();if(ST.bin.length){const g=mergeGeometries(ST.bin),m=new T.Mesh(g,mat),open=softMap(ST.bin);m.castShadow=m.receiveShadow=true;const h=inkShell(ST.bin);const i=new T.Mesh(h,inkM);g.computeBoundingSphere();S.add(m,i);chunks.push({i,c:g.boundingSphere,far,m});if(far<9000)bodies.push({g,soft:open})}ST.bin=o};
const tree=(x,y,z,s,cs=greens)=>at(x,y,z,rnd()*6,()=>{tube('#7a4a2c',3,[V(0,-1,0),V(.3,2,.2),V(-.2,4,.1),V(.2,6,0)],.7,.35,5,6);for(let i=0;i<4;i++){const a=i*1.6;tube('#7a4a2c',3,[V(0,3.6,0),V(cos(a)*1.5,5,sin(a)*1.5),V(cos(a)*3,6.2,sin(a)*3)],.3,.12,3,4);clump(cos(a)*3,6.8+rnd(),sin(a)*3,rr(2.2,2.9)*s,pick(cs))}clump(0,8.2,0,3.1*s,pick(cs));clump(.6,9.6,-.4,2*s,pick(cs))},s);
const win=(x,y,z,w,h,ry=0)=>{box('#5a3218',0,x,y,z,w+.32,h+.32,.18,ry);const s=new T.Shape();s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h*.2);s.quadraticCurveTo(w/2,h*.42,0,h/2);s.quadraticCurveTo(-w/2,h*.42,-w/2,h*.2);put(new T.ShapeGeometry(s,3),'#ffc94a',5,M4(x+sin(ry)*.12,y,z+cos(ry)*.12,[1,1,1],[0,ry,0]))};
const RO=['#ff6a1f','#f2541b','#ff8427','#e8431f'],RC=['#1fa7a8','#2f6fe0','#8a4fd0'],WA=['#ffe2a8','#f7d08c','#fff0cc'],WD='#8a4d26';
let LD;const house=(x,y,z,ry,s=1,o={})=>at(x,y,z,ry,()=>{const w=rr(4.4,6.4),d=rr(4.4,5.6),f=o.f||pick([1,2,2,3]),ro=o.c||(rnd()<.2?pick(RC):pick(RO)),wa=pick(WA);LD={w,d,f,ro,wa};if(!o.free)wall(x,z,ry,(w/2+.5)*s,(d/2+.5)*s,y+(f*3.4+4)*s,y-9);box('#a99f92',2,0,-1.6,0,w+1,4.4,d+1);let Y=.6;
 for(let i=0;i<f;i++){const k=1-i*.13,W=w*k,D=d*k,h=3.1;box(wa,0,0,Y+h/2,0,W,h,D);for(const a of[-1,1])for(const b of[-1,1])box(WD,3,a*W/2,Y+h/2,b*D/2,.36,h,.36);for(const e of[Y+.12,Y+h-.12])box(WD,3,0,e,0,W+.22,.3,D+.22);
  if(!i){box('#5a3218',3,0,Y+1.05,D/2+.08,1.35,2.2,.16);box(WD,3,0,Y+2.25,D/2+.12,1.8,.28,.3);put(new T.SphereGeometry(.1,6,5),'#ffc94a',0,M4(.42,Y+1,D/2+.2))}
  for(const a of i?[-.26,.26]:[-.34,.34]){win(a*W,Y+h*.55,D/2+.04,.95,1.5);win(W/2+.04,Y+h*.55,a*D,.95,1.5,PI/2);win(-W/2-.04,Y+h*.55,a*D,.95,1.5,-PI/2)}
  if(i&&rnd()<.6){box(WD,3,0,Y+.25,D/2+.55,W*.8,.22,1.1);box(WD,3,0,Y+1.1,D/2+1.05,W*.8,.12,.12);for(let j=-2;j<=2;j++)box(WD,0,j*W*.19,Y+.7,D/2+1.05,.1,.8,.1)}
  Y+=h;if(i<f-1){const r=W*.92;put(lathe([[r*1.07,.36],[r,.02],[r*.82,.34],[r*.62,.95]],4,1),ro,1,M4(0,Y-.35,0,[1,1,D/W]));rim(4,r,.02,r*1.07,.36,M4(0,Y-.35,0,[1,1,D/W]));Y+=.35}else roof(ro,0,Y-.1,0,W*.98,rr(3.8,6),4,1,D/W)}
 if(rnd()<.5){box('#b98a6a',2,w*.24,Y+1.9,-d*.18,.8,3.4,.8);box('#5a4a46',0,w*.24,Y+3.6,-d*.18,1,.3,1)}
 if(rnd()<.55)clump(w*.62,.6,d*.62,rr(1,1.6)*s,pick(greens));if(rnd()<.4)clump(-w*.58,.9,d*.64,rr(.9,1.4)*s,pick(greens));if(rnd()<.4){for(let j=0;j<2;j++)put(lathe([[.42,0],[.52,.35],[.52,.65],[.42,1],[0,1]],9),WD,3,M4(-w*.5-.7,.4,d*.3-j*1.1))}},s);
const tower=(x,y,z,s,c,h=16)=>at(x,y,z,rnd()*2,()=>{put(lathe([[3.4,-4],[3,0],[2.5,h*.5],[2.7,h*.52],[2.3,h*.55],[2.2,h]],10),'#cdb48a',2);for(const q of[.2,.42,.72])for(let i=0;i<5;i++){const a=i*1.2566;const r=(q<.5?3-q:2.31-q*.1)*.955;win(sin(a)*r,h*q,cos(a)*r,.7,1.5,a)}put(lathe([[2.1,h-1.1],[3.4,h],[3.4,h+.5],[2.4,h+.5]],10,1),'#8a6b45',3);for(let i=0;i<8;i++){const a=i/8*6.283;cyl('#e4cda0',0,cos(a)*2.7,h+1.7,sin(a)*2.7,.2,.24,2.6,7)}roof(c,0,h+2.9,0,3.8,8,8)},s);
const pavilion=(x,y,z,s,c,o={})=>at(x,y,z,o.r||0,()=>{const n=8,r=3.4;cyl('#b9ad97',2,0,-.6,0,r+1.1,r+1.5,1.8,16);cyl('#d6c8aa',2,0,.45,0,r+.6,r+.7,.35,16);if(o.walls){cyl(o.walls,0,0,3.4,0,r*.88,r*.92,5.8,8);for(let i=0;i<8;i++){const a=(i+.5)/8*6.283;win(sin(a)*r*.84,3.2,cos(a)*r*.84,1.15,3.3,a)}}for(let i=0;i<n;i++){const a=i/n*6.283;put(lathe([[.34,0],[.36,.3],[.24,.45],[.21,5],[.34,5.3],[.4,5.7]],9),'#efe2c4',0,M4(cos(a)*r,.6,sin(a)*r))}
 put(new T.TorusGeometry(r+.05,.36,8,32).rotateX(PI/2),'#d9b25f',0,M4(0,6.45,0));put(lathe([[r+1.15,6.5],[r+.8,6.62],[r*.95,7.1],[r*.8,7.3]],16),c,1);cyl('#efe2c4',0,0,7.6,0,r*.8,r*.82,.8,16);dome(c,0,7.9,0,r*.84,1.1)},s);
const lantern=(x,y,z,h=3.6)=>{tube('#4a3426',3,[V(x,y-.5,z),V(x,y+h*.7,z),V(x+.1,y+h,z),V(x+.7,y+h+.25,z)],.1,.06,8,6);put(lathe([[0,.35],[.12,.3],[.3,.12],[.2,.06],[.2,-.38],[.12,-.46],[0,-.5]],8),'#ffbf57',5,M4(x+.7,y+h-.14,z,[1.1,1.1,1.1]))};
/* where a line from o along d first meets the last thing built, with the surface direction there */
const grip=()=>{const t=new MeshBVH(chunks.at(-1).m.geometry,{indirect:true}),r=new T.Ray;return(o,d,len=99)=>{r.origin.copy(o);r.direction.copy(d).normalize();const h=t.raycastFirst(r,T.DoubleSide);return h&&h.distance<len?{p:h.point.clone(),n:h.face.normal.clone(),d:h.distance}:null}};

const rock=(x,y,z,a,b,c,col='#8c94a8')=>{const g=lump(2,.3).toNonIndexed();g.computeVertexNormals();put(g,col,0,M4(x,y,z,[a,b,c],[0,rnd()*6,0]))};
const vine=(x,y,z,l)=>{soft(()=>tube('#2f7a34',0,[V(x,y,z),V(x+rr(-.3,.3),y-l*.5,z+.2),V(x+rr(-.4,.4),y-l,z)],.09,.03,4,4));for(let i=0;i<l;i+=1)clump(x+rr(-.12,.12),y-i,z+.1,rr(.38,.62),'#46b03a')};
const fern=(x,y,z,s,c='#2f9a3e')=>soft(()=>{for(let i=0;i<9;i++){const a=i/9*6.283+rnd()*.4,L=s*rr(.8,1.2),g=new T.PlaneGeometry(.26*s,L,2,5).translate(0,L/2,0),p=g.attributes.position;for(let j=0;j<p.count;j++){const t=p.getY(j)/L;p.setX(j,p.getX(j)*sin(min(1,t*1.02)*PI*.94+.18)*1.3);p.setZ(j,t*t*L*.65);p.setY(j,L*(t-.42*t*t))}g.computeVertexNormals();put(g,C(c,.08),0,M4(x,y,z,[1,1,1],[0,a,0]))}});
const lampAt=(x,z,h=3.6)=>{const y=H(x,z);lantern(x,y,z,h);lamps.push(V(x+.7,y+h-.2,z));block(x,z,.2)};
const flowers=(n,fx,cs)=>soft(()=>{for(let i=0;i<n;i++){const[x,z]=fx(),y=H(x,z),c=pick(cs),h=rr(.35,.7);if(paved(x,z)<.7)continue;tube('#2f7a34',0,[V(x,y,z),V(x,y+h,z)],.03,.03,1,4);for(let j=0;j<5;j++){const a=j*1.257;put(new T.SphereGeometry(.13,5,3),c,0,M4(x+cos(a)*.15,y+h,z+sin(a)*.15,[1,.4,.8],[.2,-a,0]))}put(new T.SphereGeometry(.08,5,4),'#ffd93b',0,M4(x,y+h+.05,z))}});

export {grip,chunks,chunk,tree,win,RO,RC,WD,LD,house,tower,pavilion,lantern,rock,vine,fern,lampAt,flowers};
