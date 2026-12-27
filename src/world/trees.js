/* The three great trees */
import * as T from 'three';
import {PI,sin,cos,abs,max,hypot,rnd,rr,pick,V} from './palette.js';
import {ST} from './state.js';
import {TREES,SW,FH,TAU,H,mod,adiff} from './land.js';
import {S} from './ink.js';
import {FOL,rim,C,M4,put,box,cyl,lathe,tube,at,roof,dome,clump} from './kit.js';
import {lamps,block,wall} from './solids.js';
import {grip,chunk,win,RC,WD,house,tower,pavilion} from './blocks.js';

/* =============== THE THREE GREAT TREES =============== */
/* how far round the trunk that landing reaches */
const START=.172;
const rampGeo=(t,a0,sw,h0,dh,first,hold)=>{
 /* from the ramp's inner edge: a post down to the ground or terrace while it is low, a strut into the trunk once it is high */
 const prop=(a,y)=>{const X=t.x+cos(a)*46.2,Z=t.z+sin(a)*46.2,Y=t.y+y-.5,up=y-h0;if(up<(first?11:24)){if(up<2.6)return;const X2=t.x+cos(a)*(first?46.2:44.7),Z2=t.z+sin(a)*(first?46.2:44.7),b=first?H(X2,Z2)-.6:t.y+h0-.4;tube(WD,3,[V(X2-t.x,b-t.y,Z2-t.z),V(X2-t.x,(b+Y)/2-t.y,Z2-t.z),V(X-t.x,Y-t.y,Z-t.z)],.34,.3,3,7);return}
  for(const k of[.8,1.05,.55,1.4]){const q=hold(V(X,Y,Z),V(-cos(a),-k,-sin(a)),40);if(!q)continue;/* right into the heart of the trunk, whatever limb it passes on the way */const e=V(X-cos(a)*25,Y-k*25,Z-sin(a)*25),m=V((X+e.x)/2-t.x,(Y+e.y)/2-t.y-.9,(Z+e.z)/2-t.z);tube(WD,3,[V(X-t.x,Y-t.y,Z-t.z),m,V(e.x-t.x,e.y-t.y,e.z-t.z)],.34,.55,6,7);return}};
 const N=78,d=t.dir;for(let i=0;i<N;i++){const q=(i+.5)/N,a=a0+d*sw*q,y=h0+dh*q,sl=dh/(sw*48.2),L=sw*51/N+.12;at(cos(a)*48.2,y,sin(a)*48.2,-a,()=>{box(i%2?'#c9824a':'#b87238',3,0,-.2,0,5.8,.4,L,0,-sl*d);for(const s of[-1,1])if(s>0||q>.04&&q<.96){if(i%2===0)box(WD,3,s*2.75,.7,0,.22,1.5,.22);box(WD,3,s*2.75,1.35,0,.2,.2,L,0,-sl*d)}if(i%11===5){box(WD,3,2.75,1.5,0,.2,.5,.2);put(lathe([[0,.5],[.3,.4],[.36,-.2],[0,-.4]],8),'#ffc94a',5,M4(2.75,2.02,0))}});if(i%6===3)prop(a,y);if(i%11===5)lamps.push(V(t.x+cos(a)*50.4,t.y+y+2.4,t.z+sin(a)*50.4))}
 const e=a0+d*(sw+.075);at(cos(e)*48.2,h0+dh,sin(e)*48.2,-e,()=>{box('#c9824a',3,0,-.2,0,5.8,.4,8.2);box(WD,3,2.7,1.35,0,.2,.2,8.2);box(WD,3,0,1.35,3.7*d,5.6,.2,.2);for(const x of[-2.7,0,2.7])box(WD,3,x,.7,3.7*d,.24,1.6,.24);});prop(e,h0+dh);prop(e+d*.05,h0+dh);
 /* a broad threshold lies over the seam between a landing and the terrace */
 const sill=(a,y)=>at(cos(a)*45.35,y,sin(a)*45.35,-a,()=>{box('#8a5a34',3,0,-.13,0,2.3,.34,7.6);for(const z of[-3.95,3.95])box(WD,3,.1,-.25,z,2.5,.8,.4)});sill(e,h0+dh);
 /* the upper ramp begins on a landing of its own */
 if(!first){const f=a0-d*START/2;at(cos(f)*48.2,h0,sin(f)*48.2,-f,()=>{box('#c9824a',3,0,-.2,0,5.8,.4,8.3);box(WD,3,2.7,1.35,0,.2,.2,8.3);box(WD,3,0,1.35,-3.75*d,5.6,.2,.2);for(const x of[-2.7,0,2.7])box(WD,3,x,.7,-3.75*d,.24,1.6,.24)});sill(f+d*.01,h0);
  /* two brackets under it reach down into the bowl of the terrace */for(const z of[-.055,.055]){const g=f+z,c=cos(g),s=sin(g);tube(WD,3,[V(c*50.4,h0-.4,s*50.4),V(c*47.2,h0-2.6,s*47.2),V(c*37,h0-5.2,s*37)],.34,.5,8,7)}
  wall(t.x+cos(a0-d*.17)*48.4,t.z+sin(a0-d*.17)*48.4,-(a0-d*.17),3.1,.2,t.y+h0+2,t.y+h0-2)}
 const f=a0+d*(sw+.152);wall(t.x+cos(f)*48.4,t.z+sin(f)*48.4,-f,3.1,.2,t.y+h0+dh+2,t.y+h0+dh-2)};
for(const t of TREES){const d=t.dir;t.gaps=[[[t.a0+d*(SW[0]+.075),.12],[t.a1-d*.075,.12],...t.br[0].map(a=>[a,.085])],[[t.a1+d*(SW[1]+.075),.12],...t.br[1].map(a=>[a,.085])]];const inGap=(f,a)=>t.gaps[f].some(g=>abs(adiff(a,g[0]))<g[1]);t.inGap=inGap;
at(t.x,t.y,t.z,0,()=>{const wd=t.wd,limbs=[];
 chunk(()=>{put(lathe([[42,-6],[31,7],[25,30],[23,70],[27,112],[40,138]],22),wd,3);
  for(let i=0;i<13;i++){const a=i/13*TAU,rel=mod(d*(a-t.a0)+.35),front=abs(adiff(a,t.ba))<.5,short=rel<1.75||front;let P=[[78,-8],[46,3],[30,24],[27,56],[27,86],[36,116],[62,140],[80,146]];if(short)P=[[17,12],...P.slice(3)];P=P.map(([r,h])=>V(cos(a+d*1.5*h/140)*r,h,sin(a+d*1.5*h/140)*r));limbs.push(P);tube(C(wd,.05),3,P,short?6.6:8.4,2.2,28,8,.1);if(!short)for(const[r,q]of[[46,8],[54,7.4],[62,6.6],[69,5]])block(t.x+cos(a)*r,t.z+sin(a)*r,q,t.y+(r<50?11:r<60?7.5:4))}
  block(t.x,t.z,33.5)},2500);const hold=grip();
 for(const f of[0,1])chunk(()=>{const h=FH[f]-1,r=44,n=9-f;put(lathe([[24,h-13],[r-4,h-4],[r,h-2],[r+1.2,h],[r+1.2,h+1],[24,h+1]],40),t.k==='L'?'#cfc4e0':'#f2dcae',2);
  for(let i=0;i<n;i++){const a=i/n*TAU+(f?.3:.16),q=r-10,X=cos(a)*q,Z=sin(a)*q,c=pick([...t.roofs,...RC]);if(i%2)pavilion(X,h+1.4,Z,1.2,c,{walls:t.k==='B'?'#ffd9e2':'#f7d08c'});else house(X,h+1.2,Z,PI/2-a,1.35,{f:2,free:1,c});block(t.x+X,t.z+Z,5.2,t.y+h+14,t.y+h-3)}
  /* the railing runs from one opening to the next, and has a post at each end */
  const open=[...t.br[f].map(a=>[a,.076]),...(f?[[t.a1+d*(SW[1]+.075),.092]]:[[t.a0+d*(SW[0]+.075),.092],[t.a1-d*.082,.094]])].map(([a,w])=>[mod(a-w),w*2]).sort((a,b)=>a[0]-b[0]),R=r+.8;
  open.forEach(([a,w],i)=>{const from=a+w,L=mod(open[(i+1)%open.length][0]-from),n=max(1,Math.round(L/.0683));for(let k=0;k<=n;k++){const b=from+L*k/n;if(k%2===0||k===n)box('#fff0cc',0,cos(b)*R,h+1.7,sin(b)*R,.45,1.6,.45,-b);if(k<n){const c=b+L/n/2;box('#fff0cc',0,cos(c)*R,h+2.45,sin(c)*R,.3,.26,L/n*R+.06,-c)}}})
  let k=0,tuft=0;for(let i=0;i<24;i++){const a=rnd()*TAU;if(t.br[f].some(q=>abs(adiff(a,q))<.2))continue;/* leaves grow out over the edge in tufts, large in the middle and small to the sides */const j=k++%5;if(!j)tuft=a;const e=tuft+[0,-.042,.042,-.075,.075][j],u=rr(33,44.4)-33;clump(cos(e)*45.1,h-.5-[1,.6,.7,.1,.2][j]-u*.03,sin(e)*45.1,rr(1.8,3.2)*[.8,.62,.62,.42,.42][j],pick(t.leaf))}},800);
 chunk(()=>rampGeo(t,t.a0,SW[0],0,FH[0],1,hold),420);chunk(()=>rampGeo(t,t.a1,SW[1],FH[0],FH[1]-FH[0],0,hold),420);
 chunk(()=>{for(const r of[44.6,51.9]){const a=t.a0-d*.05,x=cos(a)*r,z=sin(a)*r;cyl(WD,3,x,2.6,z,.22,.3,5.6,8);put(new T.SphereGeometry(.36,10,7),'#ffbf2f',0,M4(x,5.6,z));box('#ff3127',0,x+.9,4.5,z,1.6,1.5,.06);box('#ffbf2f',0,x+.9,3.66,z,1.6,.2,.08);block(t.x+x,t.z+z,.3)}},300);
 /* door, windows */
 chunk(()=>{at(0,0,0,PI/2-t.ba,()=>{put(new T.TorusGeometry(8,1.8,8,22,PI),'#fff0cc',2,M4(0,13,31));for(const s of[-8,8])box('#fff0cc',2,s,6,31,3.6,15,4);const s=new T.Shape();s.moveTo(-7,-3);s.lineTo(7,-3);s.lineTo(7,13);s.absarc(0,13,7,0,PI);const g=new T.ShapeGeometry(s,10),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,-10,0);put(g,'#7a4120',3,M4(0,0,31.6));box('#ffbf2f',0,0,9,31.9,.4,24,.4);for(const x of[-1.5,1.5])put(new T.TorusGeometry(.8,.2,6,14),'#ffbf2f',0,M4(x,9.4,31.78))});wall(t.x+cos(t.ba)*31,t.z+sin(t.ba)*31,PI/2-t.ba,10.5,3,t.y+30);
  const seen=[];for(let i=0;i<120;i++){const a=rnd()*TAU,h=rr(20,112);if(abs(h-44)<9||abs(h-84)<9)continue;const c=sin(a),s=cos(a),R=[-2.3,0,2.3].map(e=>hold(V(t.x+c*75,t.y+h+e,t.z+s*75),V(-c,0,-s),60)?.d).map(e=>e&&75-e);if(R.some(e=>!e))continue;const hi=max(...R),lo=Math.min(...R);if(hi-lo>2.4||hi>37)continue;
   /* none across the flank of a limb, where a corner would stand clear of the bark */
   if([-1.3,1.3].some(e=>{const g=hold(V(t.x+c*75+s*e,t.y+h,t.z+s*75-c*e),V(-c,0,-s),60);return!g||abs(75-g.d-R[1])>.75}))continue;
   /* nor one across another */
   if(seen.some(w=>hypot(w[0]-c*R[1],w[2]-s*R[1])<3.6&&abs(w[1]-h)<5.8))continue;seen.push([c*R[1],h,s*R[1]]);
   /* the bark leans, so the frame leans with it and lies close all round */
   const lean=Math.atan2(R[2]-R[0],4.6),o=ST.base,mid=(R[0]+R[2])/2+max(0,R[1]-(R[0]+R[2])/2)+.1;ST.base=o.clone().multiply(M4(c*mid,h,s*mid,[1,1,1],[0,a,0])).multiply(M4(0,0,0,[1,1,1],[lean,0,0]));box('#5a3218',0,0,0,-.55,2.7,4.9,1.3);win(0,0,.1,2.2,4.4);ST.base=o}},700);
 /* crowns: palace, giant lantern, blossom shrine */
 chunk(()=>{/* a floor closes the hollow top of the trunk round whatever stands on it */put(lathe([[20,135.5],[40.6,136.6],[40.8,137.8],[20,139.2]],22),wd,3);const w=t.k==='L'?'#cfc4e0':t.k==='B'?'#ffe6ec':'#f2dcae';
  if(t.k==='C'){put(lathe([[30,126],[34,138],[35,142],[21,142],[19,146],[17,176],[21,178],[21,181],[14,181],[13,200],[16,202],[16,204],[0,204]],24),w,2);for(const[h,r,n]of[[160,18.2,14],[190,13.4,10]])for(let i=0;i<n;i++){const a=i/n*TAU;win(sin(a)*r,h,cos(a)*r,2.4,9,a)}dome(t.dome,0,204,0,14.5,1.05);for(let i=0;i<7;i++){const a=i/7*TAU+.2;tower(cos(a)*27,140,sin(a)*27,2.1,t.roofs[i%2],15)}}
  if(t.k==='L'){put(lathe([[30,126],[34,138],[34,142],[16,142],[13,152],[15,154],[0,154]],12,1),w,2);for(let i=0;i<8;i++){const a=i/8*TAU;tube('#ffbf2f',0,[V(cos(a)*13,154,sin(a)*13),V(cos(a)*17.5,170,sin(a)*17.5),V(cos(a)*12,186,sin(a)*12),V(0,192,0)],.9,.6,12,6)}put(lathe([[0,153],[9,156],[15.5,170],[11,185],[0,190]],16),'#ffd55a',5);roof('#8a4fd0',0,188,0,15,18,8);for(let i=0;i<6;i++){const a=i/6*TAU+.2;tower(cos(a)*26,140,sin(a)*26,1.7,t.roofs[i%2],12)}}
  if(t.k==='B'){put(lathe([[30,126],[33,138],[33,142],[0,142]],16),w,2);let y=142;for(let i=0;i<5;i++){const r=17-i*2.9;put(new T.CylinderGeometry(r*.72,r*.76,12,8),w,2,M4(0,y+3,0));for(let j=0;j<8;j++){const a=(j+.5)/8*TAU;win(sin(a)*r*.68,y+4.4,cos(a)*r*.68,1.8,4.6,a)}y+=9;if(i<4){put(lathe([[r*1.22,1.6],[r*1.12,.2],[r*.9,1.2],[(r-2.9)*.68,3.2]],8,1),t.roofs[0],1,M4(0,y-1,0));rim(8,r*1.12,.2,r*1.22,1.6,M4(0,y-1,0));y+=1.4}}roof(t.roofs[0],0,y-.6,0,7,17,8)}},2500);
 /* canopy */
 const n0=FOL.length,top=[];for(let k=0;k<4;k++)for(let i=0;i<[36,30,22,12][k];i++){const a=rnd()*TAU,r=[86,70,50,36][k]*rr(.72,1.04),y=[141,150,157,121][k]+rr(-4,5),q=rr(13,20);/* the lowest ones sit on a limb, where it leaves the trunk */if(k===3){const l=(i+.5)/13*TAU,b=Math.round(l/TAU*13)/13*TAU+d*1.5*(y+4)/140;clump(cos(b)*47,y+7,sin(b)*47,q*.8,pick(t.leaf),.52)}else clump(cos(a)*r,y,sin(a)*r,q,pick(t.leaf),.52);if(k<2)top.push([cos(a)*r,y,sin(a)*r,q])}
 /* every limb ends in leaves, and all leaves hang on a limb: where the crown leaves a gap, a bough bridges it */
 chunk(()=>{const L=FOL.slice(n0).map(o=>({p:V(o.x-t.x,o.y-t.y,o.z-t.z),s:o.s})),far=(a,b)=>hypot(a.x-b.x,(a.y-b.y)*1.5,a.z-b.z),pts=limbs.flatMap(P=>{const c=new T.CatmullRomCurve3(P);return Array.from({length:14},(_,i)=>c.getPoint(.62+.38*i/13))}),bough=(a,b,r)=>tube(wd,3,[a,a.clone().lerp(b,.5).add(V(0,-a.distanceTo(b)*.1,0)),b],r,r*.6,6,7);
  for(const P of limbs){const e=P[P.length-1];let b=L[0],m=1e9;for(const o of L){const q=far(o.p,e)/o.s;if(q<m){m=q;b=o}}if(m>.7)bough(e.clone().lerp(P[P.length-2],.04),b.p,2.2)}
  const todo=new Set(L);let grow=true;const take=o=>{todo.delete(o);grow=true};for(const o of L)if(pts.some(q=>far(q,o.p)<o.s*.85))take(o);
  while(todo.size){while(grow){grow=false;for(const o of todo)if(L.some(q=>!todo.has(q)&&far(q.p,o.p)<(q.s+o.s)*.75))take(o)}if(!todo.size)break;let b=null,m=1e9,c=null;for(const o of todo)for(const q of pts){const e=q.distanceTo(o.p);if(e<m){m=e;b=o;c=q}}bough(c,b.p,1.7);take(b)}},2500);
 chunk(()=>{for(let i=0;i<30;i++){const[X,Y,Z,q]=pick(top),x=X+rr(-.3,.3)*q,z=Z+rr(-.3,.3)*q,l=rr(16,34);tube(t.k==='B'?'#d96a92':'#2f7a34',0,[V(x,Y+q*.05,z),V(x+1,Y-q*.2-l*.5,z),V(x,Y-q*.2-l,z)],.55,.15,5,4)}
  if(t.k==='L')for(let i=0;i<120;i++){const[X,Y,Z,q]=pick(top),x=X+rr(-.3,.3)*q,z=Z+rr(-.3,.3)*q,y=Y-q*.4-rr(7,34),c=pick(['#ffc94a','#ffdf7a','#7ff0e0','#ff9a4a']),s=rr(1.1,2.3);tube('#3a2a44',0,[V(x,Y+q*.05,z),V(x,y+s,z)],.12,.12,1,4);put(lathe([[0,-1.5],[.6,-1.1],[1,0],[.7,1],[.25,1.3],[0,1.35]],8),c,5,M4(x,y,z,[s,s,s]))}},900);
 /* waterfalls */
 chunk(()=>{for(const[a,w,h]of t.falls){const r=62,X=cos(a),Z=sin(a);at(X*52.5,h-.6,Z*52.5,PI/2-a,()=>{box('#f2dcae',2,0,-.6,-6,w+1.4,1.2,32);for(const s of[-1,1])box('#fff0cc',0,s*(w/2+.5),.5,-6,.5,1.2,32);
   /* where the channel comes out of the terrace: a gate of stone round it, and three corbels that bear its weight. A lip at the far end */
   for(const s of[-1,1]){box('#f2dcae',2,s*(w/2+1.5),-.3,-7.2,1.7,5.4,3.4);box('#fff0cc',0,s*(w/2+1.5),2.5,-7.2,2.1,.4,3.8)}box('#fff0cc',0,0,1.75,-7.6,w+2,1.3,2.6);box('#3a4a5a',0,0,.7,-7.45,w+.4,.9,2.4);
   for(const x of[-w/2+.7,0,w/2-.7])put(lathe([[0,-7.4],[.55,-6.6],[.9,-3.4],[1.35,-1]],8),'#f2dcae',2,M4(x,0,-6.6,[1,1,2.4]));box('#fff0cc',0,0,-.6,9.6,w+2,1.6,.9);put(new T.PlaneGeometry(w,32).rotateX(-PI/2),'#fff',6,M4(0,.35,-6));});for(const s of[-1,1]){const o=V(t.x+X*57-Z*s*(w/2-.6),t.y+h-1.5,t.z+Z*57+X*s*(w/2-.6)),u=V(-X,-.75,-Z),q=hold(o,u,60);if(q){const e=V(o.x-X*36,o.y-27,o.z-Z*36);tube(WD,3,[V(o.x-t.x,o.y-t.y,o.z-t.z),V((o.x+e.x)/2-t.x,(o.y+e.y)/2-t.y-1.2,(o.z+e.z)/2-t.z),V(e.x-t.x,e.y-t.y,e.z-t.z)],.7,1,6,7)}}put(new T.PlaneGeometry(w,h+2,5,8),'#fff',6,M4(X*62.7,h/2-1.6,Z*62.7,[1,1,1],[0,PI/2-a,0]));for(let i=0;i<9;i++)put(new T.SphereGeometry(rr(.8,1.7),9,6),'#ffffff',0,M4(X*63+rr(-w/2,w/2)*Z+rr(-1,1),-1.5,Z*63-rr(-w/2,w/2)*X+rr(-1,1)))}},900);
 /* moat, curb, bridge */
 chunk(()=>{put(lathe([[58.4,-5],[58.4,.3],[55.4,.3],[55.4,-.9]],72),'#f2dcae',2);at(0,0,0,PI/2-t.ba,()=>{const L=20,n=16;for(let i=0;i<n;i++){const q=(i+.5)/n,z=54+L*q,y=.1+1.7*sin(q*PI);box(i%2?'#fff0cc':'#f2dcae',2,0,y-.45,z,10,.9,L/n+.08,0,.26*cos(q*PI));for(const s of[-4.8,4.8]){box('#f2dcae',0,s,y+.6,z,.5,1.4,.5);box('#fff0cc',0,s,y+1.3,z,.7,.26,L/n+.1,0,.26*cos(q*PI))}}for(const s of[-5.2,5.2])for(const z of[53.5,74.5]){put(lathe([[.9,0],[.7,.4],[.7,2.6],[1,2.9],[0,3]],8),'#f2dcae',2,M4(s,0,z));dome(t.dome,s,3,z,.75)}})},260);
 const c=cos(t.ba),s=sin(t.ba);for(const o of[-5,5])wall(t.x+c*64-s*o,t.z+s*64+c*o,PI/2-t.ba,.35,9.6,t.y+3.4,t.y-1);for(const o of[-5.2,5.2])for(const q of[53.5,74.5])block(t.x+c*q-s*o,t.z+s*q+c*o,.8);
 {const m=new T.Mesh(new T.RingGeometry(56.5,69,72).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#2fbdf0'}));m.position.set(t.x,t.y-1.6,t.z);const f=new T.Mesh(new T.RingGeometry(57.6,58.2,72).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#fff'}));f.position.set(t.x,t.y-1.56,t.z);S.add(m,f)}
})}
