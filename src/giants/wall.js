/* The gigantic wall round the city, the Endless Gate in its south side, and the bridge over the gorge */
import {ST} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,floor,atan2,mix,ss,rnd,rr,pick} from '../world/palette.js';
import {chunk,chunks} from '../world/blocks.js';
import {RING,ring,GATE,BRIDGE,SHELF,COURT,H,PORTAL} from './land.js';
import {T,V,C,M4,put,box,cyl,lathe,at,W1,W2,W3,CV,DK,FL,BLOCK,CARVE,COLUMN,RUNE,CLIFF,jag,arch,cut,ruin,voussoir,shaft,column,steps,drapes,drape,creeper,rubble,heap,carve,raise,bush,pine} from './kit.js';

/* equal steps along the wall. a: angle, h: how much of the wall still stands there */
const N=352,A=[];{const M=6000,L=[0];let p=ring(0);for(let i=1;i<=M;i++){const q=ring(i/M*2*PI);L.push(L[i-1]+hypot(q.x-p.x,q.z-p.z));p=q}let j=0;for(let i=0;i<=N;i++){const t=L[M]*i/N;while(j<M&&L[j]<t)j++;A.push(j/M*2*PI)}}
/* where it has come down: angle, how wide, how low */
const GAPS=[[.62,.10,120],[1.42,.13,96],[2.45,.10,150],[-.78,.12,140],[-1.75,.09,110],[-2.62,.14,84]];
const wrap=a=>atan2(sin(a),cos(a));
const TOP=[];const heights=()=>{TOP.length=0;for(let i=0;i<N;i++){const a=(A[i]+A[i+1])/2;let h=RING.h;for(const[g,w,l]of GAPS){const d=abs(wrap(a-g))/w;if(d<1.5)h=min(h,mix(l,RING.h+30,ss(.25,1.5,d)))}if(h<RING.h-6)h+=rr(-16,12);TOP.push(Math.round(h/2.6)*2.6)}};
/* half thickness at a height: the wall leans back */
export const half=y=>RING.t/2+8-10*y/RING.h;
export const wallTop=(x,z)=>{const a=atan2((x-RING.x)/RING.rx,(z-RING.z)/RING.rz),t=(a+2*PI)%(2*PI);let i=0;while(i<N-1&&A[i+1]<t)i++;return TOP[i]};
const quad=(o,a,b,c,d)=>o.push(...a,...b,...c,...a,...c,...d);
const sheet=(o,c,k)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(o.length/3*2).fill(0),2));g.computeVertexNormals();put(g,c,k)};
const pt=(a,o,y)=>{const p=ring(a,o);return[p.x,y,p.z]};
const inGate=a=>{const p=ring(a);return p.z>300&&abs(p.x)<118};

/* one stretch of wall from slice i0 to i1, its tower at i0 */
const stretch=(i0,i1,no)=>{const o=[],B=-14,bands=[];
 for(let i=i0;i<i1;i++){const a=A[i],b=A[i+1];if(inGate((a+b)/2))continue;const h=TOP[i],q=TOP[(i+1)%N],r=TOP[(i+N-1)%N],f=half(B),t=half(h);
  quad(o,pt(a,f,B),pt(b,f,B),pt(b,t,h),pt(a,t,h));quad(o,pt(b,-f,B),pt(a,-f,B),pt(a,-t,h),pt(b,-t,h));quad(o,pt(a,t,h),pt(b,t,h),pt(b,-t,h),pt(a,-t,h));
  if(h>q){const u=half(q);quad(o,pt(b,t,h),pt(b,u,q),pt(b,-u,q),pt(b,-t,h))}if(h>r){const u=half(r);quad(o,pt(a,-t,h),pt(a,-u,r),pt(a,u,r),pt(a,t,h))}
  for(const y of[44,128,212])if(h>y+6)for(const s of[1,-1]){const e=half(y),O=e+3.2;const W=(x0,y0,x1,y1)=>s>0?quad(bands,pt(a,s*x0,y0),pt(b,s*x0,y0),pt(b,s*x1,y1),pt(a,s*x1,y1)):quad(bands,pt(b,s*x0,y0),pt(a,s*x0,y0),pt(a,s*x1,y1),pt(b,s*x1,y1));W(e-1,y-3,O,y);W(O,y,O,y+4);W(O,y+4,e-1.5,y+4)}
  /* teeth on the outer edge, low broken stones on the inner one */
  const p=ring((a+b)/2),L=hypot(pt(b,0,0)[0]-pt(a,0,0)[0],pt(b,0,0)[2]-pt(a,0,0)[2]);at(p.x,h,p.z,p.ry,()=>{if(h>=RING.h-2){box(W1,BLOCK,0,7,t-5,L*.62,14,8);box(W3,CARVE,0,14.6,t-5,L*.68,1.6,9.4)}if(rnd()<.55)box(W2,BLOCK,rr(-3,3),1.6,-t+2.5,rr(4,9),rr(3,5.4),3.4);if(rnd()<.5)rubble(rr(-6,6),1,rr(-14,14),rr(.5,1.3));if(rnd()<.6)drapes(-6,6,.4,-t-.4,2,1.6,PI);if(rnd()<.35)drapes(-6,6,.4,t+.4,1,1.8)})}
 sheet(o,W1,BLOCK);sheet(bands,W3,CARVE);
 /* tall blind arches between the towers, on both faces */
 const n=i1-i0;for(const f of[.26,.5,.74]){const i=i0+Math.round(n*f),h=min(...[-1,0,1].map(k=>TOP[(i+k+N)%N]));if(inGate(A[i])||h<100)continue;const p=ring(A[i]);for(const s of[1,-1])at(p.x+p.nx*0,0,p.z,p.ry+(s>0?0:PI),()=>{const y0=52,hh=h>200?52:26,w=20,tilt=-10/RING.h;const m=(x,y,z)=>M4(x,y,z,[1,1,1],[tilt,0,0]);cut(arch(0,-6,w,hh,.35),[],1.2,DK,BLOCK,m(0,y0+6,half(y0+6)));const o=arch(0,-6,w,hh,.35),O=arch(0,-6,w+5,hh,.35).reverse();cut([...o,...O],[],4,W3,CARVE,m(0,y0+6,half(y0+6)+.8));box(W3,CARVE,0,y0-1,half(y0)+1,w+9,3,6);if(rnd()<.8)drapes(-w/2,w/2,y0-1,half(y0)+4.2,3,1.7)})}
 /* the tower */
 const a=A[i0],p=ring(a);if(!inGate(a)&&abs(p.x)>150|p.z<300){const h=TOP[i0%N]>RING.h-8?RING.h+34:max(70,TOP[i0%N]+rr(-10,24)),whole=h>RING.h;
  at(p.x,0,p.z,p.ry,()=>{const d=half(0)+13;const g=new T.CylinderGeometry(.5,.5,1,4,1).rotateY(PI/4);const pr=(y0,y1,w0,w1,d0,d1,c=W1,k=BLOCK)=>{const q=[[-1,-1],[1,-1],[1,1],[-1,1]],o=[];for(let i=0;i<4;i++){const[a,b]=q[i],[e,f]=q[(i+1)%4];quad(o,[e*w0,y0,f*d0],[a*w0,y0,b*d0],[a*w1,y1,b*d1],[e*w1,y1,f*d1])}quad(o,[-w1,y1,d1],[w1,y1,d1],[w1,y1,-d1],[-w1,y1,-d1]);sheet(o,c,k)};
   if(whole){pr(-14,150,20,17.5,d,d-6);pr(150,154,19.5,19.5,d-4,d-4,W3,CARVE);pr(154,RING.h,16,15,d-9,d-10);for(const s of[1,-1])for(const u of[1,-1])box(W1,BLOCK,u*11.6,RING.h+5,s*(d-15),7,h-24-RING.h+.4,10);pr(h-24,h-18,18,20,d-8,d-6,W3,CARVE);pr(h-18,h,20,20,d-6,d-6);for(const s of[1,-1]){cut(arch(0,166,9,44,.6),[],1.4,DK,BLOCK,M4(0,0,s*(d-9)));cut([...arch(0,166,9,44,.6),...arch(0,166,13,44,.6).reverse()],[],3,W3,CARVE,M4(0,0,s*(d-9)));for(const x of[-14,0,14])box(W1,BLOCK,x,h+6,s*(d-10),8,12,8);box(CV,CARVE,0,78,s*(d-3.6),16,1.6,3);put(new T.TorusGeometry(9,1.5,6,22),W3,CARVE,M4(0,104,s*(d-4),[1,1,1],[0,0,0]));put(new T.CylinderGeometry(4,4,2,16).rotateX(PI/2),W3,CARVE,M4(0,104,s*(d-4)));for(let i=0;i<12;i++)box(W3,CARVE,sin(i*.5236)*6.4,104+cos(i*.5236)*6.4,s*(d-4),1.1,5,1.4,0,0,-i*.5236);drapes(-16,16,h-18,s*(d-5.6),4,2.2,s>0?0:PI);drapes(-15,15,152,s*(d-3.6),3,1.8,s>0?0:PI)}}
   else{pr(-14,h-14,20,18,d,d-5);for(let i=0;i<4;i++)for(let j=0;j<3;j++){const y=rr(2,26);box(W1,BLOCK,-13.5+i*9,h-14+y/2,(j-1)*(d-6)*.66,9,y,(d-6)*.66)}drapes(-16,16,h-15,-d+4,4,2,PI)}})}};
/* rubble where the wall has come down, spilling inwards */
const spill=()=>{for(const[g,w]of GAPS)for(const s of[-1,1]){const p=ring(g,s*46);heap(H,p.x,p.z,52,26,3.2,s<0?16:6);const q=ring(g,-84);heap(H,q.x,q.z,50,14,2)}};
/* kings who guard the wall from inside. angle, height factor */
const GUARDS=[[.34,5.6],[-.34,5.6],[2.0,6],[-1.32,6],[2.86,6.4],[-2.86,6.4]];
export const greatWall=()=>{heights();const S=11;for(let i=0;i<N;i+=S)chunk(()=>stretch(i,min(N,i+S),i/S),900);spill()};
export const guards=()=>{GUARDS.forEach(([a,s],i)=>{const p=ring(a,-half(0)-24),y=H(p.x,p.z);raise('sentinel',p.x,y+20,p.z,s,p.ry+PI,300,i%2>0);chunk(()=>at(p.x,y,p.z,p.ry+PI,()=>{box(W2,BLOCK,0,6,0,46,30,44);box(W3,CARVE,0,20.6,0,50,3,48);drapes(-22,22,21,24.6,5,1.4)}),600)})};

/* ---------------- the Endless Gate ---------------- */
const TH=.30,DOOR=196;
/* a sun wheel: ring, spokes, rays */
const wheel=(x,y,z,r,c=W3)=>{for(const[q,t]of[[r,.10],[r*.62,.07]])put(new T.TorusGeometry(q,r*t,6,30),c,CARVE,M4(x,y,z,[1,1,.8]));put(new T.SphereGeometry(r*.24,14,8),c,CARVE,M4(x,y,z,[1,1,.6]));for(let i=0;i<12;i++){const a=i*PI/6;box(c,CARVE,x+sin(a)*r*.81,y+cos(a)*r*.81,z,r*.09,r*.36,r*.12,0,0,-a);if(i%2)put(new T.ConeGeometry(r*.09,r*.26,4),c,CARVE,M4(x+sin(a)*r*1.2,y+cos(a)*r*1.2,z,[1,1,.6],[0,0,-a]))}};
const runes=(x,y,z,w,h,cell=3.2,ry=0)=>{const g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*Math.round(w/cell)+floor(x*3)+7,u.getY(i)*Math.round(h/cell)+floor(abs(z)));put(g,'#8e927d',RUNE,M4(x,y,z,[1,1,1],[0,ry,0]))};
/* s: 1 the right leaf, -1 the left one. lo: the light copy */
const leaf=(s,lo)=>at(s*61,COURT,GATE.z,-s*TH,()=>{const D=GATE.door,X=u=>-s*u,c1='#9a997f',c2='#aeac91',F=5.4;
 box(c1,CARVE,X(D/2),DOOR/2,0,D,DOOR,9);for(const[u,w]of[[1.8,3.6],[D-1.8,3.6]])box(c2,CARVE,X(u),DOOR/2,F-.4,w,DOOR,2.6);for(const y of[1.8,66,170,DOOR-1.8])box(c2,CARVE,X(D/2),y,F-.4,D-4,3.6,2.6);for(const y of[71,166])box(c2,CARVE,X(D/2),y,F-.2,D-10,1.2,1.6);
 runes(X(8),118,F-.4,5,92,3);runes(X(D-8),118,F-.4,5,92,3);runes(X(D/2),183,F-.4,42,20,5);
 wheel(X(33),25,F-.2,15.5);
 carve(lo?'carveP~':'carveP',X(14),3.6,F-.6,3.5,0,s>0);
 carve(lo?'carveS~':'carveS',X(D/2),71.4,F-.8,4.25,0,s<0);
 for(const[x,y]of[[13,86],[39,86],[13,156],[39,156]])put(new T.TorusGeometry(3.2,.7,5,16),c2,CARVE,M4(X(x),y,F-.4));
 if(!lo){for(let i=0;i<7;i++)for(const u of[1.8,D-1.8])put(new T.SphereGeometry(.9,8,6),'#7f8674',CARVE,M4(X(u),14+i*28,F+1));
  drapes(X(4),X(17),66,F+1.4,2,1.3);drapes(X(D-14),X(D-4),66,F+1.4,2,.9);drapes(X(4),X(16),170,F+1.4,2,1.6);drapes(X(D-13),X(D-3),170,F+1.4,2,1.3);drapes(X(6),X(D-6),DOOR-1,F+1.2,6,1.5);for(let i=0;i<4;i++)creeper(X(rr(1,7)),rr(24,130),F+rr(1.4,3),rr(1.2,2))}
 /* the back of the leaf */
 box(c2,CARVE,X(D/2),60,-F+.4,D-4,5,2);box(c2,CARVE,X(D/2),140,-F+.4,D-4,5,2)});
export const gate=()=>{
 for(const s of[-1,1]){chunk(()=>leaf(s,false),2600);chunk(()=>leaf(s,true),9001);pair()}
 /* the gate towers */
 for(const s of[-1,1])chunk(()=>at(s*97,0,GATE.z,0,()=>{const tier=(y0,y1,w,d,c=W1,k=BLOCK)=>box(c,k,0,(y0+y1)/2,0,w,y1-y0,d);tier(-14,70,72,96);tier(70,76,76,100,W3,CARVE);tier(76,196,66,88);tier(196,203,72,94,W3,CARVE);tier(203,262,62,84);tier(262,268,70,92,W3,CARVE);tier(268,286,66,88);
  for(const x of[-26,-9,9,26])for(const z of[-38,38])box(W1,BLOCK,x,293,z,11,14,10);
  for(const z of[1,-1]){const f=z*44;for(const x of[-22,22]){box(W3,CARVE,x,136,f,7,120,5);put(new T.TorusGeometry(3.4,.9,5,14),W3,CARVE,M4(x,184,f+z*2.6))}const b=arch(0,90,20,70,.4);cut(b,[],1.4,DK,BLOCK,M4(0,0,f));cut([...b,...arch(0,90,26,70,.4).reverse()],[],5,W3,CARVE,M4(0,0,f));wheel(0,226,z*42.4,15);drapes(-30,30,203,z*47.6,6,2.4,z>0?0:PI);drapes(-32,32,76,z*50.6,6,2,z>0?0:PI);drapes(-30,30,262,z*46.4,5,2.4,z>0?0:PI)}
  for(let i=0;i<9;i++)creeper(rr(-30,30),rr(80,190),45,rr(1.6,2.8))}),900);
 for(const s of[-1,1])raise('sentinel',s*97,92,GATE.z+42,3.3,0,420,s<0);
 /* the beam over the doors, with a king's face looking down */
 chunk(()=>{box(W1,BLOCK,0,238,GATE.z,134,38,62);box(W3,CARVE,0,221.5,GATE.z,134,4,68);box(W3,CARVE,0,258,GATE.z,134,5,70);for(const z of[1,-1]){runes(0,239,GATE.z+z*31.3,124,26,8.6,z>0?0:PI)}for(let i=0;i<9;i++)box(W1,BLOCK,-56+i*14,267,GATE.z+27,9,13,9);drapes(-60,60,220,GATE.z+34.6,13,2.4);drapes(-60,60,256,GATE.z+35.6,9,2);drapes(-60,60,220,GATE.z-34.6,9,2.6,PI)},900);
 raise('headA',0,248,GATE.z+30,9.5,0,420);
 /* threshold and stairs. The giants' own steps stand at both sides */
 chunk(()=>{at(0,SHELF,589.4,0,()=>steps(120,30,.4,.8,W2));for(const s of[-1,1]){for(let i=0;i<4;i++)box(i%2?W1:W3,BLOCK,s*73,SHELF+i*3-4,583-i*7.6-3,26,14,8+(3-i)*0);box(W2,BLOCK,s*102,SHELF+6,592,30,34,30);box(W3,CARVE,s*102,SHELF+24,592,33,3,33);box(W2,BLOCK,s*72,SHELF+5,604,16,18,16);box(W3,CARVE,s*72,SHELF+15,604,18,2,18);at(s*72,SHELF+16,604,0,()=>put(lathe([[2,0],[3,1],[1.6,3],[1.6,6],[6,9],[7.4,12],[6.8,12],[4,10],[0,10]],14),'#7f8674',CARVE));at(s*102,SHELF+25.5,592,0,()=>{cut([[-6,0],[-4.4,52],[0,60],[4.4,52],[6,0]],[],9,W1,CARVE);runes(0,26,4.6,5.4,44,2.7)});drapes(s*102-14,s*102+14,SHELF+25,608.8,4,1)}box(FL,CARVE,0,COURT-3.9,GATE.z+2,124,8,66)},700);
 heap(H,-52,606,26,16,1.5);heap(H,58,612,24,14,1.3);heap(H,-34,560,12,6,.8);heap(H,44,556,16,9,1);
 for(let i=0;i<16;i++){const s=pick([-1,1]);bush(s*rr(24,64),H(40,600)+rr(-.2,.2)*0,rr(590,626),rr(.8,1.9))}};
/* the last chunk becomes the light copy of the one before */
const pair=()=>{const lo=chunks.pop();Object.assign(chunks.at(-1),{lo,swap:420})};

/* ---------------- the bridge ---------------- */
export const bridge=()=>{const{z0,z1,y,w}=BRIDGE,L=z1-z0,mid=(z0+z1)/2;
 for(const part of[0,1])chunk(()=>at(0,y,mid,PI/2,()=>{/* x runs along the bridge here: local +x is south to north */
  const a=part?0:-L/2-8,b=part?L/2+8:0,sp=L/3;
  cut([[a,-17],[a,0],[b,0],[b,-17]],[],w*2,W1,BLOCK);
  /* piers and the arch rings that carry the deck */
  for(const c of part?[sp/2]:[-sp/2]){box(W1,BLOCK,c,-85,0,17,150,w*2+4);box(W2,BLOCK,c,-130,0,26,80,w*2+14);box(W3,CARVE,c,-24,0,22,4,w*2+8);for(const z of[-1,1])cut([[c-8,-92],[c-5,-26],[c+5,-26],[c+8,-92]],[],6,W2,BLOCK,M4(0,0,z*(w+4)))}
  const ends=part?[[sp/2+8.5,L/2+2],[0,sp/2-8.5]]:[[-L/2-2,-sp/2-8.5],[-sp/2+8.5,0]];
  for(const[e,f]of ends){const full=f-e>40,c=full?(e+f)/2:0,r=full?(f-e)/2:sp/2-8.5,n=12,q=[];const from=full?PI:part?PI/2:PI,to=full?0:part?0:PI/2;for(let i=0;i<=n;i++){const t=mix(from,to,i/n);q.push([c+cos(t)*r,-17-52+sin(t)*46])}const hi=full?[[f,-17],[e,-17]]:part?[[f,-17],[0,-17]]:[[0,-17],[e,-17]];cut([...q,...hi],[],w*2-3,W1,BLOCK);const ring=[...q,...q.slice().reverse().map(([x,y])=>[x,y+3.4])];cut(ring,[],w*2+1,W3,CARVE)}
  for(const z of[-1,1]){box(W3,CARVE,(a+b)/2,-.6,z*(w-.4),b-a,3,3.4);for(let x=a+6;x<b-3;x+=11){if(rnd()<.18)continue;const h=rnd()<.25?rr(1.5,3):5.2;box(W1,BLOCK,x,h/2+.8,z*(w-1.2),7.4,h,2.6);if(h>5)box(W3,CARVE,x,h+1.2,z*(w-1.2),8,.9,3.4)}
   drapes(a+4,b-4,-1.6,z*(w+1.6),11,1.7,z>0?0:PI);drapes(a+4,b-4,-17,z*(w+.6),5,2.2,z>0?0:PI)}}),900);
 chunk(()=>{for(const z of[z0+4,z1-4])for(const s of[-1,1])at(s*(w+3),y,z,0,()=>{box(W2,BLOCK,0,-14,0,11,44,13);box(W3,CARVE,0,8.6,0,13,2,15);cut([[-3.6,9],[-2.6,34],[0,39],[2.6,34],[3.6,9]],[],6,W1,CARVE);for(const f of[1,-1])runes(0,22,f*3.1,3.2,20,1.6,f>0?0:PI);drapes(-5,5,9,7.8,2,.9)})},600);
 for(let i=0;i<14;i++)rubble(pick([-1,1])*rr(8,w-3),y+.5,rr(z0,z1),rr(.25,.6))};
/* the portal on its cliff */
export const portalPlace=()=>{const{x,z,y,ry}=PORTAL;for(const s of[-1,1]){chunk(()=>at(x+s*30,H(x+s*30,z-6),z-6,0,()=>column(4.6,58,s>0?0:34)),700)}
 chunk(()=>{at(x,y,z+15,0,()=>{ruin(-34,34,-3,u=>30-abs(u)*.35+(u>8?-12:0),5,[arch(0,-2.9,15,14,.2)],5,W1);voussoir(0,-3,15,14,6.4,0);drapes(-30,30,u=>20-abs(u)*.3,-3,5,1.1,PI);drapes(-8,8,20,2.8,3,.9)})},600);
 heap(H,x-24,z+8,12,8,.8);heap(H,x+26,z-2,14,9,.9)};
