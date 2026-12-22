/* Houses along every street */
import * as T from 'three';
import {sin,cos,abs,hypot,atan2,rnd,rr,pick,V} from './palette.js';
import {PZ,TREES,TAU,adiff,STREETS,canalD,LB,H,paved} from './land.js';
import {S,mat} from './ink.js';
import {C,M4,tag,put,box,cyl,lathe,tube,clump,greens} from './kit.js';
import {solid,obbs,lamps,block,wall} from './solids.js';
import {chunks,chunk,WD,flowers} from './blocks.js';
import {place,HV,TV,putTree,putLamp,free} from './instancing.js';
import {TOWN,CROOK,ROUND,HAV} from './houses.js';

/* =============== STREET HOUSES: each district has its own family =============== */
const HOMES=[];{const lines=[[0,-26,0,-352,4.6],...STREETS.slice(1,9)];
 const dist=(x,z)=>z<-212?'V':x<-86?'K':x>100?'R':z<-94?'T':'H',SPEC={H:{L:HV,g:10.6,step:11.6,off:6.3,pv:4.1,rows:3},T:{L:TOWN,g:4.95,step:4.96,off:6.7,pv:3.9,rows:2},K:{L:CROOK,g:9.4,step:9.6,off:6.6,pv:4.1,rows:3},R:{L:ROUND,g:9.8,step:10.2,off:6.9,pv:4.8,rows:3},V:{L:HAV,g:12,step:12.4,off:7.7,pv:5.3,rows:3}};
 const lastV={};const tryH=(x,z,ry,k)=>{const q=SPEC[k];if(z>-22||abs(x)>286||z<-352||!free(x,z,k==='T'?3.6:5.2)||HOMES.some(h=>hypot(h[0]-x,h[1]-z)<(h[2]+q.g)/2*(h[2]!==q.g?1.06:.985)))return;if(paved(x,z)<q.pv||canalD(x,z)<7)return;
  const n=HOMES.length,y=H(x,z)+.8;HOMES.push([x,z,q.g]);if(k!=='T'&&n%23===7){const s=rr(.95,1.15);place(pick(TV),x,y,z,ry,s);block(x,z,3.6*s);return}
  let v;do v=pick(q.L);while(v===lastV[k]);lastV[k]=v;const s=k==='T'?1:rr(.95,1.12);place(v,x,y-(k==='T'?.2:0),z,ry,s);
  if(k==='H')wall(x,z,ry,(v.L.w/2+.5)*s,(v.L.d/2+.5)*s,y+(v.L.f*3.4+4)*s,y-9);else if(v.D.r)block(x,z,v.D.r*s,y+v.D.h);else wall(x,z,ry,v.D.hx*s,v.D.hz*s,y+v.D.h*s,y-9);
  if(k!=='T'&&rnd()<.5){const a=ry+.8,o=q.g*.46*s;clump(x+sin(a)*o,H(x+sin(a)*o,z+cos(a)*o)+.5,z+cos(a)*o,rr(1,1.7),pick(greens))}};
 for(const row of[0,1,2])for(const[a,b,c,d,w]of lines){const L=hypot(c-a,d-b),ux=(c-a)/L,uz=(d-b)/L;for(const s of[-1,1]){let t=4+row*2;while(t<L){const k=dist(a+ux*t-uz*s*9,b+uz*t+ux*s*9),q=SPEC[k];if(row<q.rows){const o=s*(w+(row?q.off+(k==='T'?14.4:row*(q.g+2)):q.off)+(k==='T'?0:rr(0,row?1.6:.5))),x=a+ux*t-uz*o,z=b+uz*t+ux*o;tryH(x,z,atan2(uz*s,-ux*s)+(row&&k!=='T'?rr(-.25,.25):0),k)}t+=q.step*(row&&k!=='T'?1.08:1)}}}}
/* street lamps */
for(const[a,b,c,d,w]of STREETS.slice(1)){const L=hypot(c-a,d-b),ux=(c-a)/L,uz=(d-b)/L;for(let t=8;t<L-4;t+=17)for(const s of[-1,1]){const o=s*(w+1),x=a+ux*t-uz*o,z=b+uz*t+ux*o;if(paved(x,z)>.6&&canalD(x,z)>6.8&&solid.every(q=>hypot(q.x-x,q.z-z)>q.r+.8)&&obbs.every(q=>hypot(q.x-x,q.z-z)>q.R*.9))putLamp(x,z)}}
for(let z=-16;z>-346;z-=11)for(const s of[-1,1]){const x=s*5.9;if(abs(z-PZ)<19||paved(x,z)<.4||!free(x,z,0)||abs(z-LB.z)<(s>0?20:7))continue;putLamp(x,z)}
chunk(()=>{for(let z=-15;z>-54;z-=9)for(const s of[-1,1])for(let j=0;j<4;j++){const X=s*6.2,Z=z-1-j*2,Y=H(X,Z);cyl(WD,3,X,Y+.55,Z,.14,.17,1.5,6);if(j<3){box('#a9632f',3,X,Y+.9,Z-1,.12,.18,2.1);box('#a9632f',3,X,Y+.42,Z-1,.12,.16,2.1)}}},90);
for(const z of[-42,-76,-101,-156,-178,-205])chunk(()=>{const y=H(0,z),P=[];for(let i=0;i<=8;i++){const x=-9+i*2.25;P.push(V(x,y+8.4-2.3*(1-(x/9)**2),z))}tube('#1a1218',0,P,.05,.05,14,4);P.slice(1,-1).forEach(p=>put(lathe([[0,.45],[.25,.38],[.42,0],[.25,-.38],[0,-.45]],8),pick(['#ff8a2a','#ffc94a','#ff5a3a','#4fd0c8']),5,M4(p.x,p.y-.55,p.z)));lamps.push(V(0,y+5.6,z))},200);
/* town trees, flowers, grass */
const near2=(x,z,r)=>obbs.some(o=>hypot(o.x-x,o.z-z)<o.R+r)||solid.some(o=>hypot(o.x-x,o.z-z)<o.r+r);
for(let i=0,n=0;i<5000&&n<430;i++){const x=rr(-290,290),z=rr(-20,-372);if(paved(x,z)<2.2||canalD(x,z)<7||!free(x,z,2)||near2(x,z,1.8))continue;n++;putTree(x,z,rr(.6,1.1),x>120&&rnd()<.35?['#ff8fb8','#ffb3cf','#f56a9c']:greens)}
chunk(()=>flowers(190,()=>[(rnd()<.5?-1:1)*rr(5.4,15),rr(12,-95)],['#ff3f5f','#ffd23f','#ffffff','#ff8ac2']),55);
{const g=new T.BufferGeometry(),p=[],q=[];for(let i=0;i<4;i++){const a=i*1.6,x=cos(a)*.13,z=sin(a)*.13,l=.4+.14*(i%3);p.push(x-.055,0,z,x+.055,0,z,x*2.4,l,z*2.4);for(let j=0;j<3;j++)q.push(0,1,0)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(q,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(24).fill(0),2));tag(g,C('#fff'),0);for(let a=-5;a<5;a++)for(let k=0;k<7;k++){const I=new T.InstancedMesh(g,mat,520);let c=0,t=0;while(c<520&&t++<900){const x=a*58+rr(0,58),z=14-k*56-rr(0,56);if(paved(x,z)<.5||canalD(x,z)<3)continue;const s=rr(.8,1.7);I.setMatrixAt(c,M4(x,H(x,z)-.04,z,[s,s,s],[0,rnd()*6,0]));I.setColorAt(c++,C('#2fa33a',.1))}if(!c)continue;I.count=c;I.receiveShadow=true;I.computeBoundingSphere();S.add(I);chunks.push({g:I,c:I.boundingSphere,far:75})}}
/* forested hills all around */
for(let i=0;i<2300;i++){const x=rr(-440,440),z=rr(60,-740);if(TREES.some(t=>hypot(x-t.x,z-t.z)<112)||abs(x)<302&&z>-400&&z<-14||abs(x)<16&&z>-20||abs(x)<30&&z>10)continue;const s=rr(6,12);clump(x,H(x,z)+2,z,s,pick(['#2f9a3e','#46b03a','#1f8a48','#5fb83a']),.8)}
for(const t of TREES)for(let i=0;i<110;i++){const a=rnd()*TAU,r=rr(84,110),x=t.x+cos(a)*r,z=t.z+sin(a)*r;if(abs(adiff(a,t.ba))<.32||paved(x,z)<5||near2(x,z,2.4))continue;clump(x,H(x,z)+1,z,rr(2.6,5),pick(t.k==='B'&&rnd()<.5?t.leaf:greens),.8);block(x,z,2.4)}
