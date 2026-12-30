/* The raven towers: six of them stand in the basin west of the cathedral, their feet far below in the fog. Rope bridges join their walks,
   nests hang from them on chains, and round the highest one the ravens of the whole city turn */
import {K,LO,low,fine,S0,S1,S2,S3,S4,SL,W0,W1,W2,W3,IRON,AMBER,AMB2,BLUE,DARK,VIO,GOLD,PURP,RED,slab,rings,spire,pinnacle,plate,pane,arch,lancet,win,door,bracket,lantern,arcade,ribs,balus,banner,crow,candle,limb,glowAt,chain,rope,stairs,TAU,
 V,T,C,M4,put,box,cyl,lathe,tube,at,soft,flat,PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,rnd,rr,pick} from './kit.js';
import {chunk} from '../world/blocks.js';
import {RAVENS,RTER,BASIN,H} from './land.js';
import {design,set,shine,lampAt} from './town.js';
import {both,paveQ,brazier,flame,PERCH,fireBowl} from './bridges.js';
import {figs} from './figs.js';
import {beast} from './beasts.js';

const OUT=3.0,NS=16;/* how far a walk reaches out from its tower, and its number of sides */
const JOIN=[[-1,1],[1,2],[2,0],[0,3],[3,4],[4,5],[5,1]];
const R=t=>t.r+OUT;
/* where the bridge between two walks begins and ends */
const ends=(a,b)=>{const A=a<0?{x:RTER.x,z:RTER.z,y:RTER.y,q:RTER.r-1.2}:{...RAVENS[a],q:R(RAVENS[a])-.35},B={...RAVENS[b],q:R(RAVENS[b])-.35},d=hypot(B.x-A.x,B.z-A.z),dx=(B.x-A.x)/d,dz=(B.z-A.z)/d;return[V(A.x+dx*A.q,A.y,A.z+dz*A.q),V(B.x-dx*B.q,B.y,B.z-dz*B.q),atan2(dx,dz)]};
let BAL;
const nest=(x,y,z,s)=>at(x,y,z,0,()=>{for(let i=0;i<(LO.on?5:26);i++){const a=i*2.4,q=.75+.35*((i*7)%5)/5;put(new T.CylinderGeometry(.05,.06,LO.on?2.4:1.5,4).rotateZ(PI/2),['#2e2530','#3a2e30','#241d28'][i%3],0,M4(sin(a)*q,-.1+.45*((i*3)%7)/7,cos(a)*q,[1,1,1],[.2*sin(i),a+.3,.25*cos(i*2)]))}put(lathe([[0,-.35],[.7,-.3],[1.1,.05],[1.15,.35],[.85,.35],[.6,.05],[0,-.02]],LO.on?7:12),'#2a222c',0);fine(()=>{for(let i=0;i<3;i++)put(new T.SphereGeometry(.17,7,5).scale(1,1.25,1),'#8fa0b4',0,M4(sin(i*2.1)*.26,.16,cos(i*2.1)*.26))})},s);
const tower=(t,i)=>{const r=t.r,h=t.y-BASIN.y+6,b=-h,a0=t.x*.013;both(()=>at(t.x,t.y,t.z,0,()=>{
   /* shaft of eight sides, thicker in its lower storeys */const N=8,st=(r0,r1,y0,y1,c)=>put(flat(new T.CylinderGeometry(r1,r0,y1-y0,N,1,true,PI/8)),c,K.stone,M4(0,(y0+y1)/2,0));const q=[[1.42,1.36,b,b*.62],[1.24,1.18,b*.62,b*.34],[1.08,1.0,b*.34,-1.2]];for(const[p,u,y0,y1]of q){st(r*p,r*u,y0,y1,S1);put(flat(new T.CylinderGeometry(r*u*.98,r*u*1.07,.9,N,1,false,PI/8)),S3,K.stone,M4(0,y1,0))}
   for(let k=0;k<8;k++){const a=k*PI/4;fine(()=>{const A=a+PI/8;for(const[p,u,y0,y1]of q)rings([[.55,.55,y0],[.42,.42,y1]],S2,K.stone,sin(A)*r*(p+u)/2*1.0,cos(A)*r*(p+u)/2*1.0)});
    for(let j=0;j<5;j++){const y=b*(.11+j*.115)+(k%2)*3;if((k+j*3+i)%4===0)continue;const w=r*(y>b*.34?1.03:1.2)*cos(PI/8);lancet(sin(a)*w,y,cos(a)*w,1.0,3.4,a,(k*5+j*3+i)%3?AMBER:null,{n:1})}}
   /* great pointed arches carry the walk */const o=R(t);for(let k=0;k<8;k++){const a=k*PI/4+PI/8;at(0,0,0,a,()=>{plate([[r*.92,-.6],[o-.1,-.6],[o-.1,-1.3],[r+1.2,-2.6],[r*1.02,-6.2],[r*.92,-6.2]],.7,S2,K.stone,M4(0,0,0,[1,1,1],[0,-PI/2,0]))})}
   put(flat(new T.CylinderGeometry(o,o-.5,.9,NS,1,false,PI/NS)),S2,K.stone,M4(0,-.46,0));const g=new T.CircleGeometry(o-.15,NS).rotateX(-PI/2),u=g.attributes.uv;for(let j=0;j<u.count;j++)u.setXY(j,-3,1);put(g,'#3a4048',K.ground,M4(0,.03,0));
   /* the open belfry: eight piers, pointed arches, a bell */const w=r*.70,bh=7.4*t.top;for(let k=0;k<8;k++){const A=k*PI/4+PI/8,a=k*PI/4;rings([[.62,.62,0],[.5,.5,.5],[.46,.46,bh]],S2,K.stone,sin(A)*w,cos(A)*w);const s=2*w*sin(PI/8);at(sin(a)*w*cos(PI/8),0,cos(a)*w*cos(PI/8),a,()=>{plate([[-s/2,bh+.6],[-s/2,bh*.62],...arch(s-.7,bh*.94,LO.on?3:6).slice(1,-1).filter(p=>p[1]>bh*.60),[s/2,bh*.62],[s/2,bh+.6]],.6,S2,K.stone);fine(()=>ribs(arch(s-.7,bh*.94,6).filter(p=>p[1]>bh*.55).map(([a,b])=>V(a,b,.34)),.16,S3));plate([[-s*.52,bh+.5],[s*.52,bh+.5],[0,bh+.5+s*.95]],.35,S2,K.stone,M4(0,0,.35));lancet(0,bh+.9,.56,s*.24,s*.40,0,AMB2)});pinnacle(sin(A)*w*1.06,bh+.4,cos(A)*w*1.06,.75,4.4*t.top)}
   put(flat(new T.CylinderGeometry(w*1.12,w*1.16,.7,8,1,false,PI/8)),S3,K.stone,M4(0,bh+.75,0));spire(0,bh+1,0,w*1.10,21*t.top,8,SL[i%4],{cs:1.8});
   fine(()=>{box(W1,K.wood,0,bh-.35,0,w*1.7,.34,.34);put(lathe([[0,0],[.15,0],[.35,-.25],[.48,-.9],[.62,-1.4],[.85,-1.75],[.80,-1.78],[0,-1.5]],14),'#6a5a3a',10,M4(0,bh-.5,0,[t.top,t.top,t.top]));for(let k=0;k<3;k++)candle(sin(k*2.1)*(w-.5),.05,cos(k*2.1)*(w-.5),.4,.06)});
   /* beasts hold lanterns out over the depth, and nests hang under the walk */for(let k=0;k<4;k++){const a=k*PI/2+PI/8+a0%1*0;at(sin(a)*o,-1.0,cos(a)*o,a,()=>{beast(0,-1.35,.05,.15*t.top,0);if(k%2){fine(()=>{limb(IRON,0,[V(0,.1,-.4),V(0,.45,1.3),V(0,.1,2.6)],[.12,.1,.07],8,5,0);chain(V(0,.1,2.5),V(0,-1.75,2.5),0,.2)});lantern(0,-2.2,2.5,2.0)}else{fine(()=>{limb(IRON,0,[V(0,.1,-.4),V(0,.4,1.6),V(0,.1,2.9)],[.12,.1,.07],8,5,0);for(let c=0;c<3;c++){const e=c*2.09;chain(V(0,.1,2.8),V(sin(e)*1.2,-2.9,2.8+cos(e)*1.2),.05,.26)}});nest(0,-3.0,2.8,1.35)}})}
  }),190);
 /* a balustrade round the walk, open where a bridge begins */const o=R(t)-.35,gaps=[];for(const[a,b]of JOIN){if(a!==i&&b!==i)continue;const[p,q]=ends(a,b),e=a===i?p:q;gaps.push(atan2(e.x-t.x,e.z-t.z))}
 const n=Math.round(TAU*o/3.0);for(let k=0;k<n;k++){const a=(k+.5)/n*TAU;if(gaps.some(g=>abs(Math.atan2(sin(a-g),cos(a-g)))*o<2.25))continue;const s=2*o*Math.tan(PI/n)/3.0;set(BAL,t.x+sin(a)*o,t.y,t.z+cos(a)*o,a,1);if(rnd()<.6)PERCH.push([t.x+sin(a)*o,t.y+1.12,t.z+cos(a)*o,a+(rnd()<.6?0:PI)+rr(-.5,.5)])}
 for(const g of gaps)for(const s of[-1,1]){const a=g+s*1.75/o;set(POST,t.x+sin(a)*o,t.y,t.z+cos(a)*o,a)}
 shine(t.x,t.y+3,t.z,13,'#ffb85a',1.1);for(const a of[PI/8+PI/2,PI/8+PI*1.5])shine(t.x+sin(a)*(o+2.6),t.y-4,t.z+cos(a)*(o+2.6),7,AMBER,1,false)};
let POST;
const ropeway=(a,b)=>{const[p,q,ry]=ends(a,b),L=p.distanceTo(q),sag=min(5,L*.055),n=LO.on?14:Math.round(L/.62),f=t=>p.clone().lerp(q,t).add(V(0,-4*sag*t*(1-t),0)),X=V(cos(ry),0,-sin(ry)),w=1.15;return()=>{const m=LO.on?14:n;
  /* the way itself: one band without steps, planks on it */{const P=[],ix=[],N=LO.on?10:Math.round(L/2);for(let i=0;i<=N;i++){const c=f(i/N);for(const s of[-1,1]){const v=c.clone().addScaledVector(X,s*w);P.push(v.x,v.y+.02,v.z)}if(i<N){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){const i=g.index.array;for(let j=0;j<i.length;j+=3){const e=i[j];i[j]=i[j+1];i[j+1]=e}g.computeVertexNormals()}g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));put(g,W1,K.wood)}
  if(!LO.on)for(let i=0;i<n;i++){const t=(i+.5)/n,c=f(t),d=f(t+.004).sub(f(t-.004)).normalize();const M=new T.Matrix4().makeBasis(X,d.clone().cross(X).normalize().multiplyScalar(1),d);const g=new T.BoxGeometry(w*2+.12*((i*7)%3),.07,.50);put(g,[W1,W2,W0][i%3],K.wood,M.setPosition(c.x,c.y+.0,c.z))}
  for(const s of[-1,1]){const r=(h,k)=>{const P=[];for(let i=0;i<=12;i++){const t=i/12;P.push(f(t).addScaledVector(X,s*(w+.06)).add(V(0,h+.25*(2*t-1)**2*k,0)))}tube('#4a3c34',0,P,.05,.05,LO.on?12:30,4)};r(1.15,1);r(-.04,0);if(!LO.on)for(let i=1;i<n/3;i++){const t=i/(n/3),c=f(t).addScaledVector(X,s*(w+.06));put(new T.CylinderGeometry(.022,.022,1.15,3),'#4a3c34',0,M4(c.x,c.y+.57+.12*(2*t-1)**2,c.z))}}}};
export const towers=()=>{BAL=design(()=>balus(3.02,1.1,4),70,700);POST=design(()=>{slab(S2,K.stone,0,.85,0,.7,1.7,.7);slab(S3,K.stone,0,1.75,0,.9,.18,.9);pinnacle(0,1.8,0,.5,1.8)},70,700);
 RAVENS.forEach(tower);JOIN.forEach(j=>both(ropeway(...j),110));
 /* the terrace of the great raven, where the rope bridges begin */const{x,z,y,r}=RTER;both(()=>at(x,y,z,0,()=>{rings([[3.8,3.4,-3],[3.8,3.4,.8],[3.1,2.7,1.3],[2.9,2.5,4.2],[3.5,3.1,4.6],[3.5,3.1,5.2]],S1,K.stone,4.4,0);fine(()=>{for(let a=0;a<4;a++)at(4.4,0,0,a*PI/2,()=>ribs(arch(3,2.4,4).map(([p,q])=>V(p,1.5+q,a%2?2.98:2.58)),.13,S3))})}),130);figs.raise('raven',x+4.4,y+5.2,z,.56,PI/2,170);
 const g=ends(-1,1)[0],ga=atan2(g.x-x,g.z-z),o=r-1.2,n=Math.round(TAU*o/3.02);for(let k=0;k<n;k++){const a=(k+.5)/n*TAU,X=x+sin(a)*o,Z=z+cos(a)*o;if(abs(Math.atan2(sin(a-ga),cos(a-ga)))*o<2.3||X>x+5)continue;set(BAL,X,y,Z,a);if(rnd()<.5)PERCH.push([X,y+1.12,Z,a+PI+rr(-.6,.6)])}for(const s of[-1,1])set(POST,x+sin(ga+s*1.75/o)*o,y,z+cos(ga+s*1.75/o)*o,ga);
 for(const[a,b]of[[4.4,6.2],[4.4,-6.2]]){fireBowl(x+a,y,z+b,1.2);flame(x+a,y,z+b,1.2,true)}for(const s of[-1,1])lampAt(x+s*5-3,y,z+10,0)};
