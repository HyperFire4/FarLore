/* The ground mesh and the forest gate */
import * as T from 'three';
import {PI,sin,cos,abs,min,ss,rr,pick,V} from './palette.js';
import {GR,H,paved} from './land.js';
import {OG,boxD,deep,trail} from './wild.js';
import {S,mat} from './ink.js';
import {C,M4,tag,put,box,cyl,lathe,tube,dome,lump,clump,greens,FOL} from './kit.js';
import {lamps,bodies,block,wall} from './solids.js';
import {chunk,chunks,tree,WD,rock,vine,fern} from './blocks.js';

/* =============== WORLD: ground =============== */
/* drawn in tiles, so the parts behind you cost nothing */
const ground=({x:X0,z:Z0,nx,nz,s,h},NX,NZ,skip)=>{const at=(i,j)=>h[Math.min(nz-1,Math.max(0,j))*nx+Math.min(nx-1,Math.max(0,i))],grass=C('#5fc63c'),moss=C('#1f8a55'),teal=C('#177567'),lawn=C('#6fd04a'),col=new T.Color();
 for(let J=0;J<nz-1;J+=NZ)for(let I=0;I<nx-1;I+=NX){const w=Math.min(NX,nx-1-I),d=Math.min(NZ,nz-1-J),p=[],n=[],u=[],c=[],ix=[];
  for(let j=0;j<=d;j++)for(let i=0;i<=w;i++){const a=I+i,b=J+j,x=X0+a*s,z=Z0+b*s,v=V(H(x-3,z)-H(x+3,z),6,H(x,z-3)-H(x,z+3)).normalize(),D=deep(x,z);p.push(x,at(a,b),z);n.push(v.x,v.y,v.z);u.push(min(paved(x,z),trail(x,z)),-D);
   col.copy(grass).lerp(lawn,boxD(x,z)>0?.6:0).lerp(moss,D).lerp(teal,D*ss(-.2,.8,sin(x*.017+z*.011)*cos(z*.021)));c.push(col.r,col.g,col.b);if(i<w&&j<d&&!skip?.(x+s/2,z+s/2)){const k=j*(w+1)+i,l=k+w+1;ix.push(k,l,k+1,l,l+1,k+1)}}
  if(!ix.length)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);tag(g,grass,4);g.setAttribute('color',new T.Float32BufferAttribute(c,3));const m=new T.Mesh(g,mat);m.receiveShadow=true;S.add(m)}};
ground(GR,76,80);ground(OG,50,50,(x,z)=>boxD(x,z)<0);
/* =============== WORLD: gate =============== */
chunk(()=>{for(const s of[-1,1]){const x=s*6.6;for(const[q,z,h,r]of[[x,0,11,.62],[x+s*1.9,.6,12.5,.72]]){cyl(WD,3,q,h/2-.5,z,r*.86,r,h,12);for(const e of[1.4,h*.55,h-1.6])put(new T.TorusGeometry(r*1.02,.14,6,16).rotateX(PI/2),'#ffbf2f',0,M4(q,e,z));block(q,z,r+.1)}
  for(const h of[1.3,2.5])box('#7a4120',3,x-s*1.4,h,-.3,2.9,.4,.34);cyl(WD,3,x-s*2.7,1.3,-.3,.3,.36,3.8,10);put(new T.SphereGeometry(.46,12,8),'#ffbf2f',0,M4(x-s*2.7,3.45,-.3));wall(x-s*1.4,-.3,0,1.7,.35,3.4);
  put(new T.TorusGeometry(1.05,.2,8,20,PI*1.35),WD,3,M4(x-s*.9,8.6,0,[1,1,1],[0,s>0?PI:0,-.6]));tube('#2a1c22',0,[V(x-s*1.9,8.2,0),V(x-s*1.9,7,0)],.06,.06,1,4);put(lathe([[0,.9],[.12,.8],[.6,.35],[.42,.25],[.38,-.6],[.2,-.75],[0,-.85]],8),'#ffc94a',5,M4(x-s*1.9,6.2,0));lamps.push(V(x-s*1.9,6,1));
  put(lump(2,.25),'#8c94a8',2,M4(s*15,2,2,[5,9.5,4]));wall(s*24,2,0,14.5,3.4,40);
  tube('#5f3a24',3,[V(s*12,-1,4),V(s*10.8,5,3.6),V(s*12,11,3),V(s*9,16.5,1)],1.9,.8,12,9,.12);block(s*11.6,4,2);tube('#5f3a24',3,[V(s*11,10,3),V(s*7.5,13,1),V(s*3.6,14.4,-1)],.6,.15,8,6,.1);
  for(let i=0;i<22;i++)clump(s*rr(5,13.4),rr(12.6,16.8),rr(-1,5),rr(1.4,2.7),pick(greens),.72);for(let i=0;i<5;i++)vine(s*rr(8.8,12),rr(12.6,13.4),rr(-1,1.4),rr(2,5));for(let i=0;i<9;i++)fern(s*rr(5.6,11),H(s*8,0)-.1,rr(-3,7),rr(1.1,2.2),pick(['#2f9a3e','#46b03a','#1f8a48']));for(let i=0;i<4;i++)rock(s*rr(7,12),0,rr(3,9),rr(.5,1.1),rr(.4,.8),rr(.5,1))}
 box(WD,3,0,12.1,.3,19.5,.95,.9);box('#a9632f',3,0,13.5,.3,15.8,.6,.7);for(let i=-3;i<=3;i++){box(WD,3,i*2.1,12.85,.3,.35,.9,.45);if(i)put(lathe([[0,.5],[.2,.2],[.42,-.05],[.3,-.3],[0,-.4]],8),'#ffbf2f',0,M4(i*2.1,14.12,.3))}dome('#ffbf2f',0,13.9,.3,.8)},400);
/* forest behind the gate */
for(let i=0;i<34;i++){const a=rr(-1.25,1.25),r=rr(24,52),x=sin(a)*r*1.2,z=6+cos(a)*r;if(abs(x)<9&&z<26||paved(x,z)<2.2)continue;const n=FOL.length;chunk(()=>tree(x,H(x,z),z,rr(1.2,1.9)),90);if(trail(x,z)<3||z>46){/* the road to the lake runs here */FOL.length=n;bodies.pop();const c=chunks.pop();S.remove(c.m,c.i);continue}block(x,z,1.1)}
