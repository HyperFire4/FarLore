/* The Old King's Barrow: a hill with a ship of standing stones round it. A low stone passage leads to the room in its middle, where his longship
   lies among gold, shields and rune stones, and the roots of the hill hang through the ceiling */
import {dry,K,TAU,W0,W1,W2,W3,W4,ST1,ST2,ST3,SNOW,GOLD,RED,BLUE,CREAM,slab,band,carved,extrude,cap,drift,prow,crate,shield,lantern,limb,V,T,M4,put,box,cyl,lathe,at,soft,PI,sin,cos,abs,min,max,hypot,atan2,mix,rnd} from './kit.js';
import {chunk} from '../world/blocks.js';
import {mkVar,place} from '../world/instancing.js';
import {BARROW,H} from './land.js';
import {claim} from './houses.js';
import {runeStone} from './hall.js';
import {fire,lampHere} from './civic.js';
import {ship} from './harbour.js';
import {sheet} from './beams.js';

const EARTH='#4b3a30',ROOT='#6d5138';
/* the inside of the vault, from the foot of the wall to the ridge */
const ARCH=[[8.7,-.4],[8.6,4.6],[7.9,6.5],[6.3,8.1],[3.6,9.0],[0,9.35]];
const wideAt=y=>{for(let i=1;i<ARCH.length;i++)if(y<=ARCH[i][1])return mix(ARCH[i-1][0],ARCH[i][0],(y-ARCH[i-1][1])/(ARCH[i][1]-ARCH[i-1][1]));return 0};
const sword=(x,y,z,s,ry,rx,rz)=>{const m=M4(x,y,z,[s,s,s],[rx,ry,rz]),p=(g,c,k,q)=>put(g,c,k,m.clone().multiply(q));p(new T.BoxGeometry(.13,1.25,.04),'#b8c3d2',K.plain,M4(0,.62,0));p(new T.ConeGeometry(.075,.22,4),'#b8c3d2',K.plain,M4(0,1.35,0,[1,1,.3],[0,PI/4,0]));p(new T.BoxGeometry(.46,.09,.12),GOLD,K.gold,M4(0,0,0));p(new T.CylinderGeometry(.045,.045,.30,6),W1,K.plain,M4(0,-.18,0));p(new T.SphereGeometry(.09,7,5),GOLD,K.gold,M4(0,-.36,0))};
const cup=(x,y,z,s,a=0)=>put(lathe([[.20,0],[.18,.05],[.05,.10],[.05,.26],[.20,.36],[.26,.56],[.27,.66],[.22,.62],[0,.40]],11),GOLD,K.gold,M4(x,y,z,[s,s,s],[a,0,a*.6]));
/* a heap of gold with coins, cups, swords and shields in it */
const hoard=(x,z,r,h,k)=>at(x,.05,z,k*1.7,()=>{const g=new T.SphereGeometry(1,16,7,0,TAU,0,PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=atan2(p.getX(i),p.getZ(i)),w=1+.12*sin(a*3+k)+.08*sin(a*7+k*2);p.setXYZ(i,p.getX(i)*w,p.getY(i)**1.25,p.getZ(i)*w)}g.computeVertexNormals();put(g,'#e0a02c',K.gold,M4(0,-.02,0,[r,h,r*.86]));
 for(let i=0;i<34;i++){const a=i*2.4,q=Math.sqrt((i+.5)/34)*1.1,y=q<1?h*(1-q*q)**.62:0;put(new T.CylinderGeometry(.17,.17,.045,9),i%3?GOLD:'#ffd977',K.gold,M4(sin(a)*q*r,y-.01,cos(a)*q*r*.86,[1,1,1],[.5*sin(i*3.1)*(q<1?1:.1),i,.5*cos(i*2.3)*(q<1?1:.1)]))}
 cup(r*.45,h*.72,r*.2,1.1,.35);cup(-r*.5,h*.62,-r*.1,.9,-.4);cup(r*1.05,0,r*.35,1);sword(-r*.12,h*1.12,-r*.1,1.25,k,PI-.18,.12);sword(r*.3,h*1.02,-r*.35,1.05,k+2,PI+.22,-.2);shield(-r*.55,h*.55,r*.52,.62,[RED,BLUE][k%2],CREAM,-.5,-.75);
 at(r*.15,h*.62,r*.55,.4,()=>{box(W2,K.wood,0,.02,0,1.0,.55,.6);box(W1,K.wood,0,.42,-.24,1.0,.5,.16,0,-.5);box(GOLD,K.gold,0,.28,.04,.86,.10,.46);for(const s of[-1,1])box('#3a3a44',K.plain,s*.34,.02,0,.09,.58,.64)})});
const root=(P,r0,r1,n=14)=>limb(ROOT,K.wood,P,[r0,mix(r0,r1,.5),r1],n,7,.12);

export const barrow=()=>{const{x,y,z}=BARROW,HERE=(f,d=700)=>chunk(()=>at(x,y,z,PI/2,f),d);/* here z points out of the door */claim(x+3,z,0,48,30);
 /* ---- the front: dry stone, a door of three huge stones, two dragons ---- */
 HERE(()=>{for(const s of[-1,1]){[[3.0,2.3,7.3],[5.4,2.6,5.9],[8.0,2.7,4.3],[10.6,2.6,2.6]].forEach(([X,w,h],i)=>{box(i%2?ST1:ST2,K.stone,s*X,h/2-1,28.3-i*.12,w+.06,h+2,3.0-i*.1);cap(s*X,h-.02,28.3,w,2.8,.34)});
   box(ST3,K.stone,s*2.45,2.0,29.95,1.25,5.2,.9);at(s*4.7,3.2,29.95,0,()=>{});at(s*5.0,5.9,29.3,-PI/2-s*.5,()=>prow(3.3,1.0,'#8a5a38',K.wood,GOLD));runeStone(s*5.2,-.3,31.6,1.8,4.6,.8,-s*.2);drift(s*5.3,0,31.9,1.7,.4,1.1);drift(s*9,0,30.2,2.6,.7,1.3)}
  box(ST3,K.stone,0,5.35,29.7,7.2,1.7,1.7);band('#97a0b0',0,5.35,30.58,6.6,1.05,.12);cap(0,6.18,29.7,7.0,1.7,.36);box(ST2,K.stone,0,6.3,28.2,4.0,2.0,2.6);cap(0,7.28,28.2,3.8,2.5,.4);
  box(ST3,K.stone,0,-.42,30.2,5.4,.9,3.0);for(const s of[-1,1])at(s*3.7,0,33.2,0,()=>{put(lathe([[.9,-.3],[.75,.7],[.55,.8],[.8,1.5],[.95,1.75],[.7,1.7],[0,1.4]],9,1),ST3,K.stone);fire(0,1.55,0,.85,1.6)})},1700);
 /* ---- the passage ---- */
 HERE(dry(()=>{for(const s of[-1,1]){box(ST3,K.stone,s*2.55,2,21.2,1.0,5.4,17);for(let i=0;i<6;i++){const Z=14.6+i*2.7,h=3.9+.3*abs(sin(i*2+s));at(s*2.02,-.2,Z,s*-PI/2,()=>extrude([[-.62,0],[-.66,h*.6],[-.45,h],[.35,h-.05],[.62,h*.7],[.60,0]],.42,i%2?ST1:ST2,K.stone,M4(0,0,0),.07))}}
  for(let i=0;i<6;i++)box(i%2?ST2:ST1,K.stone,0,4.55+.05*(i%3),14.3+i*2.75,6.0,.8,2.72);for(let i=0;i<6;i++)box(i%2?ST3:'#5b6270',K.stone,0,-.17,14.4+i*2.6,4.6,.5,2.58);
  for(const Z of[17.4,24.8]){lantern(1.55,2.9,Z,.8);box('#2b2a31',K.plain,1.75,3.4,Z,.5,.08,.08);lampHere(1.5,2.8,Z)}}),420);
 /* ---- the room ---- */
 HERE(dry(()=>{box(ST3,K.stone,0,-.45,-1.8,18.4,1.0,31.6);for(let i=0;i<5;i++)for(let k=0;k<8;k++)if((i*3+k*5)%4)box((i+k)%2?'#5b6270':'#707888',K.stone,-7.2+i*3.6,.045,-15.6+k*3.9,3.5-.05,.06,3.8);
  for(let i=1;i<ARCH.length;i++){const a=ARCH[i-1],b=ARCH[i],L=hypot(b[0]-a[0],b[1]-a[1]),t=atan2(b[1]-a[1],a[0]-b[0]);for(const s of[-1,1])for(let k=0;k<7;k++){const d=.30+.07*((i*3+k*5+(s>0?2:0))%3);/* plates of stone that overlap like scales */box([EARTH,ST3,'#5b6270'][i>3?(k%2?0:1):(k+i)%2+1],K.stone,s*((a[0]+b[0])/2+sin(t)*d),(a[1]+b[1])/2+cos(t)*d,-15.0+k*4.55,L+.5,.9,4.5,0,0,s*-t)}}
  /* the two ends */box(ST3,K.stone,0,4.6,-17.6,18.6,10.2,1.2);for(const s of[-1,1])box(ST3,K.stone,s*5.65,4.6,13.9,7.5,10.2,1.2);box(ST3,K.stone,0,6.95,13.9,4.2,5.4,1.2);for(const s of[-1,1])box(ST2,K.stone,s*2.25,2.1,13.1,.75,4.6,.8);box(ST2,K.stone,0,4.55,13.1,6.0,.9,.9);
  for(const Z of[-12.4,-3.4,5.6]){const Q=ARCH.map(([a,b])=>V(a-.15,b-.15,Z));for(const s of[-1,1])limb(W1,K.wood,Q.map(q=>V(q.x*s,q.y,Z)),[.34,.30,.26],18,7,.04)}}),420);
 /* the longship on its bed of stone, with the shield, helmet and sword of the king amidships */
 HERE(dry(()=>{for(const Z of[-8.5,-4.5,-.5,3.5]){box(ST2,K.stone,0,.5,Z,3.6,1.1,1.1);for(const s of[-1,1])box(ST1,K.stone,s*2.0,.95,Z,.9,2.0,1.0)}at(0,2.0,-2.2,0,()=>{ship([BLUE,GOLD],false,true);
   box(W1,K.wood,0,.95,.6,1.7,1.0,3.6);slab(W3,K.board,0,1.5,.6,1.9,.12,3.8);box(RED,K.plain,0,1.58,.6,1.5,.06,3.5);for(const s of[-1,1])box(GOLD,K.gold,s*.72,1.60,.6,.10,.07,3.5);shield(0,1.86,.9,.72,RED,GOLD,0,-PI/2+.12);sword(0,1.72,-.9,1.3,0,PI/2,0);at(0,1.62,2.0,0,()=>{put(new T.SphereGeometry(.34,14,8,0,TAU,0,PI*.55),'#8f9bab',K.plain,M4(0,.20,0));put(new T.TorusGeometry(.34,.05,6,18).rotateX(PI/2),GOLD,K.gold,M4(0,.20,0));box(GOLD,K.gold,0,.14,.33,.08,.34,.07);put(new T.TorusGeometry(.33,.04,5,14,PI).rotateY(PI/2),GOLD,K.gold,M4(0,.22,0))});cup(.6,1.6,-1.0,.7);cup(-.6,1.6,-.6,.7)})}),420);
 /* gold, rune stones that shine, roots */
 HERE(dry(()=>{hoard(-5.7,6.2,1.7,1.15,1);hoard(5.9,4.6,1.5,1.0,2);hoard(-5.9,-6.6,1.6,1.25,3);hoard(5.7,-9.2,1.9,1.35,4);hoard(0,-14.9,1.7,1.1,5);for(const[a,b,r]of[[-7.4,1.0,PI/2],[7.4,-1.6,-PI/2],[-7.3,-11.4,PI/2],[7.3,9.4,-PI/2-.3],[-6.6,11.4,PI-.6],[4.2,-16.0,0],[-4.2,-16.0,0]]){runeStone(a,-.1,b,2.0,4.6+.5*sin(a+b),.75,r)}
  for(let i=0;i<6;i++){const s=i%2?1:-1,Z=-13+i*4.6;at(s*8.52,3.4+.3*(i%3),Z,-s*PI/2,()=>{box(W1,K.wood,0,0,-.2,.2,.2,.72);shield(0,0,.16,.78,[RED,BLUE,GOLD][i%3],i%3===2?RED:CREAM)})}}),420);
 HERE(dry(()=>{for(let i=0;i<12;i++){const s=i%2?1:-1,Z=-14.5+i*2.35,X=s*(.8+2.2*abs(sin(i*2.1))),e=2.2+1.8*abs(sin(i*1.3)),dz=1.6*sin(i*2.7),at_=(h,o)=>s*(wideAt(h)-o);root([V(X,9.7,Z),V(X+s*.7,8.55,Z+dz*.3),V(at_(7.0,.35),7.0,Z+dz*.6),V(at_(e+1.6,.25),e+1.6,Z+dz),V(at_(e-.8,.12),e-.8,Z+dz*1.3)],.40,.07,18);
   root([V(X,9.6,Z+.3),V(X-s*.4,8.2,Z+.5),V(X-s*.1,7.3-.6*abs(sin(i)),Z+.25),V(X-s*.35,6.5-.9*abs(sin(i*3)),Z+.45)],.17,.03,9);root([V(at_(6.6,.3),6.6,Z+dz*.7),V(at_(5.6,.45),5.6,Z+dz*.7+.9),V(at_(3.9,.2),3.9,Z+dz*.7+1.5)],.16,.04,9)}}),420);
 /* the light from the door */
 at(x,y,z,PI/2,()=>{for(let a=.2;a<3.1;a+=PI/7){const d=V(cos(a),sin(a),0),A=V(0,2.4,15),B=V(0,1.6,-15);sheet(A.clone().addScaledVector(d,-1.7),B.clone().addScaledVector(d,-3.6),A.clone().addScaledVector(d,1.7),B.clone().addScaledVector(d,3.6),'#2c4d70')}});
 /* ---- the ship of stones round the hill ---- */
 const st=(k)=>()=>{const g=[[-.27,-.35],[-.31,.40],[-.22,.84],[.0+.09*k,1],[.18,.90],[.29,.50],[.27,-.35]];extrude(g,.30,k?'#858c99':'#757c8a',K.plain,M4(0,0,0),.07);cap(.0+.06*k,.955,0,.36,.26,.07)},SV=[0,1].map(k=>mkVar(st(k),()=>box('#7d8491',K.plain,0,.3,0,.54,1.3,.3),70,700));
 for(let i=0;i<44;i++){const t=(i%22+.5)/22*2-1,s=i<22?1:-1,X=x+2+t*43,Z=z+s*27*(1-abs(t)**2.6);if(abs(Z-z)<4.4&&t>0)continue;const h=1.7+3.6*abs(t)**3+.3*sin(i*2.7),a=atan2(-s*27*2.6*abs(t)**1.6*Math.sign(t),43);place(SV[i%2],X,min(H(X-.7,Z),H(X+.7,Z)),Z,-a,h)}
 for(const s of[-1,1])place(SV[0],x+45,H(x+45,z+s*4.4),z+s*4.4,PI/2,5.6)};
