/* The three great trees */
import * as T from 'three';
import {PI,sin,cos,abs,max,rnd,rr,pick,V} from './palette.js';
import {TREES,SW,FH,TAU,mod,adiff} from './land.js';
import {S} from './ink.js';
import {C,M4,put,box,cyl,lathe,tube,at,roof,dome,clump} from './kit.js';
import {lamps,block,wall} from './solids.js';
import {chunk,win,RC,WD,house,tower,pavilion} from './blocks.js';

/* =============== THE THREE GREAT TREES =============== */
const rampGeo=(t,a0,sw,h0,dh,first)=>{const N=78,d=t.dir;for(let i=0;i<N;i++){const q=(i+.5)/N,a=a0+d*sw*q,y=h0+dh*q,sl=dh/(sw*48.2),L=sw*51/N+.12;at(cos(a)*48.2,y,sin(a)*48.2,-a,()=>{box(i%2?'#c9824a':'#b87238',3,0,-.2,0,5.8,.4,L,0,-sl*d);for(const s of[-1,1])if(s>0||q>.04&&q<.96){if(i%2===0)box(WD,3,s*2.75,.7,0,.22,1.5,.22);box(WD,3,s*2.75,1.35,0,.2,.2,L,0,-sl*d)}if(i%4===0&&(first||q>.3))tube(WD,3,[V(2.4,-.4,0),V(-1,-2.6,0),V(-8,-7,0)],.4,.5,4,5);if(i%11===5)put(lathe([[0,.5],[.3,.4],[.36,-.2],[0,-.4]],8),'#ffc94a',5,M4(2.7,1.95,0))});if(i%11===5)lamps.push(V(t.x+cos(a)*50.4,t.y+y+2.4,t.z+sin(a)*50.4))}
 const e=a0+d*(sw+.075);at(cos(e)*48.2,h0+dh,sin(e)*48.2,-e,()=>{box('#c9824a',3,0,-.2,0,5.8,.4,8.2);box(WD,3,2.7,1.35,0,.2,.2,8.2);box(WD,3,0,1.35,3.7*d,5.6,.2,.2);for(const x of[-2.7,0,2.7])box(WD,3,x,.7,3.7*d,.24,1.6,.24);tube(WD,3,[V(2,-.4,0),V(-3,-3,0),V(-9,-8,0)],.45,.5,4,5)});const f=a0+d*(sw+.152);wall(t.x+cos(f)*48.4,t.z+sin(f)*48.4,-f,3.1,.2,t.y+h0+dh+2,t.y+h0+dh-2)};
for(const t of TREES){const d=t.dir;t.gaps=[[[t.a0+d*(SW[0]+.075),.12],[t.a1+d*.06,.12],...t.br[0].map(a=>[a,.085])],[[t.a1+d*(SW[1]+.075),.12],...t.br[1].map(a=>[a,.085])]];const inGap=(f,a)=>t.gaps[f].some(g=>abs(adiff(a,g[0]))<g[1]);t.inGap=inGap;
at(t.x,t.y,t.z,0,()=>{const wd=t.wd;
 chunk(()=>{put(lathe([[42,-6],[31,7],[25,30],[23,70],[27,112],[40,138]],22),wd,3);
  for(let i=0;i<13;i++){const a=i/13*TAU,rel=mod(d*(a-t.a0)+.35),front=abs(adiff(a,t.ba))<.5,short=rel<1.75||front;let P=[[78,-8],[46,3],[30,24],[27,56],[27,86],[36,116],[62,140],[80,146]];if(short)P=[[17,12],...P.slice(3)];P=P.map(([r,h])=>V(cos(a+d*1.5*h/140)*r,h,sin(a+d*1.5*h/140)*r));tube(C(wd,.05),3,P,short?6.6:8.4,2.2,28,8,.1);if(!short)for(const[r,q]of[[46,8],[54,7.4],[62,6.6],[69,5]])block(t.x+cos(a)*r,t.z+sin(a)*r,q,t.y+(r<50?11:r<60?7.5:4))}
  block(t.x,t.z,33.5)},2500);
 for(const f of[0,1])chunk(()=>{const h=FH[f]-1,r=44,n=9-f;put(lathe([[24,h-13],[r-4,h-4],[r,h-2],[r+1.2,h],[r+1.2,h+1],[24,h+1]],40),t.k==='L'?'#cfc4e0':'#f2dcae',2);
  for(let i=0;i<n;i++){const a=i/n*TAU+(f?.3:.16),q=r-10,X=cos(a)*q,Z=sin(a)*q,c=pick([...t.roofs,...RC]);if(i%2)pavilion(X,h+1.4,Z,1.2,c,{walls:t.k==='B'?'#ffd9e2':'#f7d08c'});else house(X,h+1.2,Z,PI/2-a,1.35,{f:2,free:1,c});block(t.x+X,t.z+Z,5.2,t.y+h+14,t.y+h-3)}
  for(let i=0;i<92;i++){const b=i/92*TAU;if(inGap(f,b))continue;if(i%2===0)box('#fff0cc',0,cos(b)*(r+.8),h+1.7,sin(b)*(r+.8),.45,1.6,.45,-b);box('#fff0cc',0,cos(b)*(r+.8),h+2.45,sin(b)*(r+.8),.3,.26,3.2,-b)}
  for(let i=0;i<24;i++){const a=rnd()*TAU;if(t.br[f].some(q=>abs(adiff(a,q))<.2))continue;clump(cos(a)*(r-.5),h-3-rnd()*4,sin(a)*(r-.5),rr(2,3.6),pick(t.leaf))}},800);
 chunk(()=>rampGeo(t,t.a0,SW[0],0,FH[0],1),420);chunk(()=>rampGeo(t,t.a1,SW[1],FH[0],FH[1]-FH[0],0),420);
 chunk(()=>{for(const r of[44.6,51.9]){const a=t.a0-d*.05,x=cos(a)*r,z=sin(a)*r;cyl(WD,3,x,2.6,z,.22,.3,5.6,8);put(new T.SphereGeometry(.36,10,7),'#ffbf2f',0,M4(x,5.6,z));box('#ff3127',0,x+.9,4.5,z,1.6,1.5,.06);box('#ffbf2f',0,x+.9,3.66,z,1.6,.2,.08);block(t.x+x,t.z+z,.3)}},300);
 /* door, windows */
 chunk(()=>{at(0,0,0,PI/2-t.ba,()=>{put(new T.TorusGeometry(8,1.8,8,22,PI),'#fff0cc',2,M4(0,13,31));for(const s of[-8,8])box('#fff0cc',2,s,6,31,3.6,15,4);const s=new T.Shape();s.moveTo(-7,-3);s.lineTo(7,-3);s.lineTo(7,13);s.absarc(0,13,7,0,PI);const g=new T.ShapeGeometry(s,10),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,-10,0);put(g,'#7a4120',3,M4(0,0,31.6));box('#ffbf2f',0,0,9,31.9,.4,24,.4);for(const x of[-1.5,1.5])put(new T.TorusGeometry(.8,.2,6,14),'#ffbf2f',0,M4(x,6,32))});wall(t.x+cos(t.ba)*31,t.z+sin(t.ba)*31,PI/2-t.ba,10.5,3,t.y+30);
  for(let i=0;i<120;i++){const a=rnd()*TAU,h=rr(20,112);if(abs(h-44)<9||abs(h-84)<9)continue;const r=33+max(0,h-86)*.16+max(0,34-h)*.25;win(sin(a)*r,h,cos(a)*r,2.2,4.4,a)}},700);
 /* crowns: palace, giant lantern, blossom shrine */
 chunk(()=>{const w=t.k==='L'?'#cfc4e0':t.k==='B'?'#ffe6ec':'#f2dcae';
  if(t.k==='C'){put(lathe([[30,126],[34,138],[35,142],[21,142],[19,146],[17,176],[21,178],[21,181],[14,181],[13,200],[16,202],[16,204],[0,204]],24),w,2);for(const[h,r,n]of[[160,18.4,14],[190,13.8,10]])for(let i=0;i<n;i++){const a=i/n*TAU;win(sin(a)*r,h,cos(a)*r,2.4,9,a)}dome(t.dome,0,204,0,14.5,1.05);for(let i=0;i<7;i++){const a=i/7*TAU+.2;tower(cos(a)*27,140,sin(a)*27,2.1,t.roofs[i%2],15)}}
  if(t.k==='L'){put(lathe([[30,126],[34,138],[34,142],[16,142],[13,152],[15,154],[0,154]],12,1),w,2);for(let i=0;i<8;i++){const a=i/8*TAU;tube('#ffbf2f',0,[V(cos(a)*13,154,sin(a)*13),V(cos(a)*17.5,170,sin(a)*17.5),V(cos(a)*12,186,sin(a)*12),V(0,192,0)],.9,.6,12,6)}put(lathe([[0,153],[9,156],[15.5,170],[11,185],[0,190]],16),'#ffd55a',5);roof('#8a4fd0',0,188,0,15,18,8);for(let i=0;i<6;i++){const a=i/6*TAU+.2;tower(cos(a)*26,140,sin(a)*26,1.7,t.roofs[i%2],12)}}
  if(t.k==='B'){put(lathe([[30,126],[33,138],[33,142],[0,142]],16),w,2);let y=142;for(let i=0;i<5;i++){const r=17-i*2.9;put(new T.CylinderGeometry(r*.72,r*.76,9,8),w,2,M4(0,y+4.5,0));for(let j=0;j<8;j++){const a=(j+.5)/8*TAU;win(sin(a)*r*.71,y+4.4,cos(a)*r*.71,1.8,4.6,a)}y+=9;if(i<4){put(lathe([[r*1.22,1.6],[r*1.12,.2],[r*.9,1.2],[r*.62,3.2]],8,1),t.roofs[0],1,M4(0,y-1,0));y+=1.4}}roof(t.roofs[0],0,y-.6,0,7,17,8)}},2500);
 /* canopy */
 for(let k=0;k<4;k++)for(let i=0;i<[36,30,22,12][k];i++){const a=rnd()*TAU,r=[92,72,50,42][k]*rr(.72,1.06);clump(cos(a)*r,[140,150,157,120][k]+rr(-5,6),sin(a)*r,rr(13,20),pick(t.leaf),.52)}
 chunk(()=>{for(let i=0;i<30;i++){const a=rnd()*TAU,r=rr(40,90);tube(t.k==='B'?'#d96a92':'#2f7a34',0,[V(cos(a)*r,138,sin(a)*r),V(cos(a)*r+1,122,sin(a)*r),V(cos(a)*r,rr(98,118),sin(a)*r)],.55,.15,5,4)}
  if(t.k==='L')for(let i=0;i<120;i++){const a=rnd()*TAU,r=rr(34,96),y=rr(100,128),c=pick(['#ffc94a','#ffdf7a','#7ff0e0','#ff9a4a']),s=rr(1.1,2.3);tube('#3a2a44',0,[V(cos(a)*r,142,sin(a)*r),V(cos(a)*r,y+s,sin(a)*r)],.12,.12,1,4);put(lathe([[0,-1.5],[.6,-1.1],[1,0],[.7,1],[.25,1.3],[0,1.35]],8),c,5,M4(cos(a)*r,y,sin(a)*r,[s,s,s]))}},900);
 /* waterfalls */
 chunk(()=>{for(const[a,w,h]of t.falls){const r=62,X=cos(a),Z=sin(a);at(X*52.5,h-.6,Z*52.5,PI/2-a,()=>{box('#f2dcae',2,0,-.6,0,w+1.4,1.2,20);for(const s of[-1,1])box('#fff0cc',0,s*(w/2+.5),.5,0,.5,1.2,20);put(new T.PlaneGeometry(w,20).rotateX(-PI/2),'#fff',6,M4(0,.35,0));tube(WD,3,[V(0,-1,7),V(0,-6,0),V(0,-12,-9)],.9,1.2,5,6)});put(new T.PlaneGeometry(w,h+2,5,8),'#fff',6,M4(X*62.7,h/2-1.6,Z*62.7,[1,1,1],[0,PI/2-a,0]));for(let i=0;i<9;i++)put(new T.SphereGeometry(rr(.8,1.7),9,6),'#ffffff',0,M4(X*63+rr(-w/2,w/2)*Z+rr(-1,1),-1.5,Z*63-rr(-w/2,w/2)*X+rr(-1,1)))}},900);
 /* moat, curb, bridge */
 chunk(()=>{put(lathe([[57.7,-5],[57.7,.3],[56.2,.3],[56.2,-.3]],64),'#f2dcae',2);at(0,0,0,PI/2-t.ba,()=>{const L=20,n=16;for(let i=0;i<n;i++){const q=(i+.5)/n,z=54+L*q,y=.1+1.7*sin(q*PI);box(i%2?'#fff0cc':'#f2dcae',2,0,y-.45,z,10,.9,L/n+.08,0,.26*cos(q*PI));for(const s of[-4.8,4.8]){box('#f2dcae',0,s,y+.6,z,.5,1.4,.5);box('#fff0cc',0,s,y+1.3,z,.7,.26,L/n+.1,0,.26*cos(q*PI))}}for(const s of[-5.2,5.2])for(const z of[53.5,74.5]){put(lathe([[.9,0],[.7,.4],[.7,2.6],[1,2.9],[0,3]],8),'#f2dcae',2,M4(s,0,z));dome(t.dome,s,3,z,.75)}})},260);
 const c=cos(t.ba),s=sin(t.ba);for(const o of[-5,5])wall(t.x+c*64-s*o,t.z+s*64+c*o,PI/2-t.ba,.35,9.6,t.y+3.4,t.y-1);for(const o of[-5.2,5.2])for(const q of[53.5,74.5])block(t.x+c*q-s*o,t.z+s*q+c*o,.8);
 {const m=new T.Mesh(new T.RingGeometry(56.5,69,72).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#2fbdf0'}));m.position.set(t.x,t.y-1.6,t.z);const f=new T.Mesh(new T.RingGeometry(57.6,58.2,72).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#fff'}));f.position.set(t.x,t.y-1.56,t.z);S.add(m,f)}
})}
