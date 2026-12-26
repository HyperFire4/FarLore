/* Root bridges between the trees */
import * as T from 'three';
import {sin,cos,max,hypot,floor,sqrt,atan2,mix,rnd,rr,pick,V} from './palette.js';
import {CZ,YC,TAU,BRG} from './land.js';
import {S,U} from './ink.js';
import {M4,put,box,cyl,flat,lathe,tube,at,clump,greens} from './kit.js';
import {lamps,block} from './solids.js';
import {chunk,pavilion,rock,vine} from './blocks.js';

/* =============== ROOT BRIDGES =============== */
for(const b of BRG){if(!b.root)continue;const K=max(3,Math.round(b.L/55));for(let k=0;k<K;k++)chunk(()=>{const t0=k/K,t1=(k+1)/K,n=Math.round(b.L/K/2.1),rt=['#8a5a38','#7a4d30','#9a6844'];
  for(let i=0;i<n;i++){const t=mix(t0,t1,(i+.5)/n),[x,y,z]=b.at(t),[x2,y2,z2]=b.at(t+.002),ry=atan2(x2-x,z2-z),sl=Math.atan((y2-y)/hypot(x2-x,z2-z));at(x,y,z,ry,()=>{box(i%3?'#c9824a':'#b06a34',3,0,-.16,0,5.1+(i%2)*.4,.32,b.L/K/n*1.04+.1,rnd()*.04-.02,-sl);if(i%3===0)for(const s of[-1,1])tube(rt[i%3],3,[V(s*1.6,-1.6,0),V(s*2.9,-.4,.2),V(s*2.85,1.2,0)],.24,.16,4,5);if(i%9===4){for(const s of[-1,1])box(rt[1],3,s*2.85,.75,0,.24,1.6,.24),put(lathe([[0,.5],[.3,.4],[.36,-.2],[0,-.4]],8),'#ffc94a',5,M4(s*2.85,1.75,0))}});if(i%9===4)lamps.push(V(x,y+2.2,z));if(i%4===1){const s=rnd()<.5?-1:1,[a,,c]=b.at(t,s*2.5);clump(a,y-2.1-rnd()*.6,c,rr(1.2,2),pick(greens));if(rnd()<.7)vine(a,y-2,c,rr(3,9))}}
  /* twisting roots under and beside the deck */
  const N=max(6,Math.round(b.L/K/5));for(const[ph,r,R]of[[0,1.05,1.7],[2.1,.9,1.8],[4.2,.95,1.6],[1,.6,2.4]]){const P=[];for(let i=0;i<=N;i++){const t=mix(t0,t1,i/N),a=t*b.L*.13+ph,[x,y,z]=b.at(t,cos(a)*R);P.push(V(x,y-2.2+sin(a)*R*.55,z))}tube(rt[floor(ph)%3],3,P,r,r,N*2,7,.1)}
  for(const s of[-1,1]){const P=[];for(let i=0;i<=N;i++){const t=mix(t0,t1,i/N),[x,y,z]=b.at(t,s*(2.85+.18*sin(t*b.L*.3+s)));P.push(V(x,y+1.15+.22*sin(t*b.L*.22+s*2),z))}tube(rt[1],3,P,.26,.26,N*2,6,.12)}},420);
 /* newel posts finish the rails at both ends */
 chunk(()=>{for(const e of[0,1])for(const s of[-1,1]){const[x,y,z]=b.at(e?.9985:.0015,s*2.85);cyl('#7a4d30',3,x,y+.5,z,.34,.42,2.9,8);put(new T.SphereGeometry(.42,9,7),'#ffbf2f',0,M4(x,y+2.2,z))}
  /* at both ends the roots grow on into the terrace, and spread over its edge */
  for(const e of[0,1])for(const[ph,r,R,out,dn]of[[0,1.05,1.7,1.2,3.6],[2.1,.9,1.8,-1.4,3.2],[4.2,.95,1.6,.3,5],[1,.6,2.4,2.4,2.2],[3.2,.6,2.4,-2.4,2.4]]){const g=m=>e?1+m/b.L:-m/b.L,P=[-5,-1.5,1.4,8.5].map((m,i)=>{const t=g(m),a=Math.max(0,Math.min(1,t))*b.L*.13+ph,k=[0,0,.55,1][i],[x,y,z]=b.at(t,cos(a)*R+out*k*1.3);return V(x,y-2.2+sin(a)*R*.55-dn*k*k*.9,z)});tube(['#8a5a38','#7a4d30','#9a6844'][floor(ph)%3],3,P,r,r*1.45,12,7,.1)}
  /* and a sill of planks lies over the seam */
  for(const e of[0,1]){const[x,y,z]=b.at(e?1+.3/b.L:-.3/b.L);at(x,y,z,atan2(b.dx,b.dz),()=>box('#8a5a34',3,0,.0,0,5.6,.2,2.2))}},300);
 if(b.L>300)chunk(()=>{const[x,y,z]=b.at(.5);for(const s of[-1,1]){const o=s*7.2;put(lathe([[3,-3],[4.2,-1],[4.6,0],[0,0]],14),'#7a4d30',3,M4(x,y,z+o));pavilion(x,y+.3,z+o,.8,b.f?'#e8436a':'#ffbf2f');block(x,z+o,3.4,y+9,y-4)}},600)}
/* petals drift from the blossom tree */
const petalM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:U.time,px:U.px,n:{value:0}},vertexShader:'attribute vec3 o;uniform float t,px;varying float r;void main(){vec3 p=position;float f=fract(o.x+t*.018*(.7+o.y));p.y+=150.*(1.-f);p.x+=sin(t*.6+o.z*9.)*4.+f*22.;p.z+=cos(t*.5+o.x*9.)*4.;r=t*2.+o.y*20.;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=min(26.,px*340./-m.z);gl_Position=projectionMatrix*m;}',fragmentShader:'varying float r;uniform float n;void main(){vec2 q=gl_PointCoord-.5;q=mat2(cos(r),-sin(r),sin(r),cos(r))*q;float d=length(q*vec2(1.,2.));if(d>.46)discard;vec3 c=d>.34?vec3(.45,.1,.22):vec3(1.,.62,.76);gl_FragColor=vec4(c*mix(1.,.55,n),1.);\n#include <colorspace_fragment>\n}'});
{const n=620,p=[],o=[];for(let i=0;i<n;i++){const a=rnd()*TAU,r=sqrt(rnd())*125;p.push(230+cos(a)*r,14,-250+sin(a)*r);o.push(rnd(),rnd(),rnd())}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('o',new T.Float32BufferAttribute(o,3));const m=new T.Points(g,petalM);m.frustumCulled=false;S.add(m)}

/* floating rocks, mountains */
const floats=[];for(const[a,r,h,q]of[[.5,120,96,9],[2.7,128,120,11],[2.2,150,74,7],[.95,155,142,8]]){const X=cos(a)*r*1.15,Z=CZ+sin(a)*r*.6-60,Y=YC+h+30;chunk(()=>{if(import.meta.env.DEV&&globalThis.AUD)AUD.sky=1;rock(X,Y-q*.9,Z,q,q*1.5,q);for(let i=0;i<5;i++)clump(X+rr(-.6,.6)*q,Y+.4*q,Z+rr(-.6,.6)*q,q*.5,pick(greens));if(q>8)pavilion(X,Y+q*.35,Z,1.4,'#ff6a1f');if(import.meta.env.DEV&&globalThis.AUD)AUD.sky=0},600)}
chunk(()=>{for(const[x,z,r,h]of[[-720,-1560,440,350],[-260,-1620,460,300],[330,-1600,430,330],[820,-1420,460,390],[-1420,-1080,430,330],[1180,-900,420,300],[-1400,-300,380,300],[1100,-200,360,300],[-520,1040,400,250],[480,1060,420,270]]){const g=new T.ConeGeometry(r,h,26,9,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=atan2(p.getZ(i),p.getX(i)),q=1+.16*sin(a*5+x)+.1*sin(a*11+z)+.05*sin(p.getY(i)*.06+a*17);p.setX(i,p.getX(i)*q);p.setZ(i,p.getZ(i)*q)}put(flat(g),'#5a9ac0',0,M4(x,h*.32,z))}},9999);

export {petalM};
