/* Beasts of fire in the sky: two dancing dragons, the giant phoenix, hawks of fire. Also balloons and sky lanterns */
import * as T from 'three';
import {ST} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,calm,rnd,rr,pick,V} from '../world/palette.js';
import {S,cam,mat,inkM} from '../world/ink.js';
import {M4,put,box,cyl,lathe,tube} from '../world/kit.js';
import {buildGeo} from '../world/instancing.js';
import {TAU,GOLD,DARK} from './kit.js';
import {fires,along} from './nature.js';
import {TEMPLE,SPIRE} from './land.js';
import {creature} from './works.js';
import {dragonMesh,birdMesh,phoenixMesh,NS,DLEN} from './living.js';
import {SPIRE_H} from './colossal.js';

const mesh=f=>{const[g,h]=buildGeo(f),m=new T.Mesh(g,mat);m.add(new T.Mesh(h,inkM));return m};
const oval=(x,z,a,b,y,sp,ph,bob)=>{const f=t=>{const q=t*sp+ph;return V(x+cos(q)*a,y+sin(q*2.3+ph)*bob,z+sin(q)*b)};f.turn=-Math.sign(sp);return f};
const MOVE=[];const p=V(),q=V(),o=V();
/* what the camera sees, so that a creature behind you costs nothing */
const VF=new T.Frustum,vm=new T.Matrix4,ball=new T.Sphere;const looks=()=>{cam.updateMatrixWorld();VF.setFromProjectionMatrix(vm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))},seen=(x,y,z,r)=>{ball.center.set(x,y,z);ball.radius=r;return VF.intersectsSphere(ball)};
const mm=new T.Matrix4,X=V(),Y=V(),Z=V(),UP=V(0,1,0),sc=V();
/* stand something at p, facing along Z with a roll, scaled by s */
const pose=(p,yaw,pitch,roll,s)=>mm.compose(p,qt.setFromEuler(eu.set(-pitch,yaw,roll,'YXZ')),sc.set(s,s,s)),qt=new T.Quaternion,eu=new T.Euler;

/* ---- the two dragons ----
   They dance in a ring over their temple, winding round each other like the strands of a rope: whatever their timing, the strands never touch.
   At times they fly side by side, at times they part and chase each other round the whole ring */
export const DANCE={x:TEMPLE.x,y:TEMPLE.y+76,z:TEMPLE.z};
const RING=74,TWINE=17,TURNS=3,DK=4.3;
const strand=(u,side,t,o)=>{const f=u*TURNS+side*PI,r=RING+TWINE*cos(f),x=cos(u)*r,z=sin(u)*r,y=TWINE*sin(f),k=.20*sin(t*.045),c=cos(t*.03),s=sin(t*.03);/* the whole ring tips slowly */
 const X1=x*c-z*s,Z1=x*s+z*c;return o.set(DANCE.x+X1,DANCE.y+y+X1*k+7*sin(t*.11),DANCE.z+Z1)};
const dragons=()=>{const near=creature('dragon'),lo=creature('dragon~'),gold={'#d42a1c':'#f08a18','#c4241a':'#e07412','#c8261a':'#ea8216','#b81f1a':'#c8481a','#e9ae34':'#fff0c0','#f0c050':'#fff0c0'},near2=creature('dragon',gold),lo2=creature('dragon~',gold);
 for(const side of[0,1]){const D=dragonMesh(side?near2:near,side?lo2:lo,DK,side*2.1);S.add(D.G);const FG=new T.Group;D.G.add(FG);const F=fires(Array.from({length:6},()=>({x:0,y:0,z:0,s:1,h:1})),FG);const pts=D.u.uC.value,ups=D.u.uN.value,a=V(),b=V(),seg=DLEN/(NS-3)*DK;
  MOVE.push((t,cp)=>{const u0=t*.155+side*(PI*.5*(1-cos(t*.05+.6))),T0=t;
   /* walk back along the path and set a point at every equal step of length */
   strand(u0,side,T0,a);b.copy(strand(u0+.02,side,T0,p)).sub(a).setLength(seg);pts[0].copy(a).add(b);pts[1].copy(a);let n=2,u=u0,left=seg;q.copy(a);
   while(n<NS){u-=.012;strand(u,side,T0,p);let d=p.distanceTo(q);while(d>=left&&n<NS){q.lerp(p,left/d);pts[n++].copy(q);d=p.distanceTo(q);left=seg}left-=d;q.copy(p)}
   for(let i=0;i<NS;i++){X.set(DANCE.x-pts[i].x,0,DANCE.z-pts[i].z).normalize();ups[i].set(X.x*.35,1,X.z*.35)}
   const d=min(cp.distanceTo(pts[1]),cp.distanceTo(pts[16]),cp.distanceTo(pts[32])),vis=seen(DANCE.x,DANCE.y,DANCE.z,RING+TWINE+34),fa=d>210;D.G.visible=vis;if(!vis)return;for(const m of D.near)m.visible=!fa;for(const m of D.far)m.visible=fa;
   /* breath of fire, taking turns */
   const br=(t+side*9)%18,f=br<3.4?sin(br/3.4*PI)**.5:0;D.u.uJaw.value=f*.22+.05*sin(t*1.3+side);FG.visible=f>.02;if(f>.02){Z.subVectors(pts[0],pts[2]).normalize();Y.copy(Z).addScaledVector(UP,-.32).normalize();for(let i=0;i<6;i++){const g=min(1,max(0,f*7-i));o.copy(pts[1]).addScaledVector(Z,DK*3.7).addScaledVector(Y,DK*i*1.5);F.setMatrixAt(i,along(o,Y,DK*(.55+i*.30)*g+.01,DK*(2.6+i*.55)*g+.01))}F.instanceMatrix.needsUpdate=true}})}};

/* ---- the giant phoenix: circles its spire, then comes down on the burning nest, looks about, spreads its wings and leaps off again ----
   One round lasts LAP seconds. c, the second of the round: 56 comes in, 69.6 touches down, 78 shows its wings, 87 crouches, 88 leaps */
const PK=1.25,NEST=V(SPIRE.x,SPIRE.y+SPIRE_H+9.6*PK,SPIRE.z),LAP=96;
/* leg from hip to hock to foot, seen from the side as [height, forward], when it stands */
const HIP=[-2,-1],HOCK=[-5.5,-1.8],FOOT=[-8.1,-1.2],back=(a,b)=>atan2(a[1]-b[1],a[0]-b[0]),L1=hypot(HOCK[0]-HIP[0],HOCK[1]-HIP[1]),L2=hypot(FOOT[0]-HOCK[0],FOOT[1]-HOCK[1]),B1=back(HIP,HOCK),B2=back(HOCK,FOOT);
/* bends a leg so that its foot stands at y, z. Gives the turn of hip and hock */
const stand=(y,z)=>{const h=HIP[0]-y,f=HIP[1]-z,d=min(L1+L2-.01,hypot(h,f)),a=atan2(f,h)+Math.acos(min(1,(L1*L1+d*d-L2*L2)/(2*L1*d))),k=[HIP[0]-cos(a)*L1,HIP[1]-sin(a)*L1],hip=a-B1;return[hip,back(k,[y,z])-B2-hip]};
/* a bird looks at one thing, then quickly at the next */
const chance=i=>{const q=sin(i*127.1)*43758.5;return(q-Math.floor(q))*2-1},glance=(t,s,o)=>{const i=Math.floor(t/s),f=t/s-i;return mix(chance(i-1+o),chance(i+o),ss(0,.13,f))};
const turnTo=x=>atan2(sin(x),cos(x));
const phoenix=()=>{const B=phoenixMesh(creature('phoenix')),{uWi:{value:W},uLe:{value:L},uAb:{value:AB},uNe:{value:NE},uNf:{value:NF},uTa:{value:TA},uDr:{value:DR}}=B.u,G=B.G;S.add(G);G.scale.setScalar(PK);G.rotation.order='YXZ';
 const pt=(t,v)=>{const c=t%LAP,k=ss(56,70,c)*(1-ss(88,96,c)),a=t*.125,r=mix(104,74,.5+.5*sin(t*.05));v.set(SPIRE.x+cos(a)*r,NEST.y+20+13*sin(t*.21),SPIRE.z+sin(a)*r);v.lerp(NEST,k);v.y+=10*k*(1-k);return k};
 let last=0,beat=0,dh=0;
 MOVE.push(t=>{const dt=min(.1,max(0,t-last)),c=t%LAP;last=t;const k=pt(t,p),leap=ss(87.9,88.4,c)*(1-ss(92,95,c)),air=max(ss(.02,.5,k)*(1-ss(.93,1,k)),leap);
  /* on the nest the wings wait at the top of the beat, so that the leap begins with a stroke down */
  if(c>71.5&&c<88)beat=PI*.36;else beat+=dt*mix(1.95,3.7,air);
  if(!(G.visible=seen(p.x,p.y,p.z,62)))return;
  pt(t+.25,q);pt(t+1,o);const v=p.distanceTo(q)*4,go=ss(1,7,v),h=atan2(q.x-p.x,q.z-p.z),rest=-PI/2,yaw=rest+turnTo(h-rest)*go,climb=max(-.5,min(.5,atan2(q.y-p.y,hypot(q.x-p.x,q.z-p.z))))*go;
  /* how fast it turns. It leans into a turn little by little */
  dh+=(max(-.3,min(.3,turnTo(atan2(o.x-q.x,o.z-q.z)-h)/.625))-dh)*(1-Math.exp(-dt*1.6));
  /* sit: feet on the nest. reach: legs held out to land. perch: wings at rest. show: wings spread */
  const sit=ss(68.8,69.8,c)*(1-ss(88.1,88.5,c)),reach=ss(61.5,67.5,c)*(1-ss(88.6,91.6,c)),perch=ss(69.6,72.4,c)*(1-ss(86.6,87.8,c)),show=ss(77.4,79.4,c)*(1-ss(82.4,84.4,c)),flare=ss(62,67,c)*(1-ss(68.6,70.6,c));
  /* the beat: quick stroke down, slower and half folded up. Now and then a long glide */
  const f=beat+.3*sin(beat),up=cos(f),g=mix(mix(.12,1,max(air,ss(-.15,.45,sin(t*.31)+.7*climb))),0,ss(69.4,71.4,c)*(1-ss(87.4,88,c))),heave=g*up,near=max(ss(65,67.5,c)*(1-ss(70,72,c)),ss(87,88,c)*(1-ss(90,91.5,c)));
  const fold=max(0,up)*g*.34+.05,shiver=show*sin(t*9)*ss(.4,.9,sin(t*1.7))*.035,breath=sin(t*1.5);
  for(const i of[0,1]){const s=i?-1:1,lag=i*.07,F=f-lag;W[i].set(
    mix(.13+(mix(.50,.68,air)-.16*near)*g*sin(F)+.16*air+.20*near-s*dh*.35*go,mix(.34+.03*breath,.66+.05*sin(t*1.1)+shiver,show),max(perch,0)),
    mix(.10*(1-g)-.05+.46*g*sin(F-1.15),mix(-.62,.40+.05*sin(t*1.1-1)+shiver*2,show),perch),
    mix(fold+.10*flare,mix(.88+.02*breath,.04,show),perch),mix(.13*g*cos(F-.35)+.03*sin(t*2.3+i),.02*breath,perch))}
  /* the body rises on the stroke down. On the nest it breathes, shifts its weight, sinks into the landing and crouches before the leap */
  const T0=c-69.6,sink=T0>0?2.3*Math.exp(-T0*1.5)*sin(min(PI*.5,T0*3.2)):0,crouch=2.7*ss(86.4,87.7,c)*(1-ss(87.95,88.35,c)),shift=sit*(.55*sin(t*.47)+.25*sin(t*1.13)),low=sit*(.75+.14*breath+sink+crouch-.45*show),lean=sit*(-.05*crouch-.04*sink+.05*show+.03*sin(t*.6));
  const pitch=climb*.7*(1-flare)+.52*flare*(1-sit*.7)+.22*leap*(1-ss(89,92,c))+.05*g*cos(f+.6)*(1-sit)+.08*sit+lean,roll=(-dh*2.1*go+.05*sin(t*.7)*go)*(1-k)+shift*.05;
  /* over the thorns, coming and going */p.y+=1.15*heave*(1-sit)-low*PK+9*ss(61,65.5,c)*(1-ss(66.4,69.6,c))+9*ss(88.1,90,c)*(1-ss(91.5,95.5,c));p.z+=shift*PK;
  G.position.copy(p);G.rotation.set(-pitch,yaw,roll);
  /* legs. In the air they trail under the tail and swing with the beat, each in its own time. Then they reach out with open talons */
  for(const i of[0,1]){const s=i?-1:1,w=f-1.1-i*.6;let hip=.98+.11*g*cos(w)+.05*sin(t*.8+i*2),hock=.52+.17*g*cos(w-.9)+.06*sin(t*1.1+i*1.4),toe=.45+.16*g*cos(w-1.7),grip=.34+.12*sin(t*.9+i*2);
   const e=reach;hip=mix(hip,-.42+.10*cos(w)+.10*i,e);hock=mix(hock,.10+.12*cos(w-.9),e);toe=mix(toe,-.25,e);grip=mix(grip,-.22,e);
   if(sit>0){const y=FOOT[0]+low-s*1.8*sin(roll),z=FOOT[1],C=cos(pitch),N=sin(pitch),[a,b]=stand(y*C+z*N,z*C-y*N);hip=mix(hip,a,sit);hock=mix(hock,b,sit);toe=mix(toe,pitch-a-b,sit);grip=mix(grip,.10+.06*breath,sit)}
   L[i].set(hip,hock,toe,grip)}
  AB.set(-shift/6.1,-shift/6.1);
  /* neck stretched out in flight, drawn back to land, upright on the nest. The head stays level whatever the body does, and looks about */
  const N0=mix(.52,.02,max(flare*.8,sit)),N1=mix(.30,.04,max(flare,sit)),sway=.05*sin(t*.9),calls=sit*show*ss(79.4,80,c)*(1-ss(81.6,82.4,c)),base=N0-.07*heave+.10*sit*sin(t*.55)-.16*low*.3*sit,mid=N1+.06*heave+sway,look=glance(t,2.6,0),nod=glance(t,3.7,9);
  NE.set(base-.12*calls,mid-.10*calls,pitch*.85-base-mid+(.10+.16*nod)*mix(.4,1,sit)-.35*calls,mix(.22,.62,sit)*look*(1-calls)+dh*.8*go);NF.set(mix(.08,.42,sit)*glance(t-.12,2.6,0)*(1-calls)+dh*.5*go,.22*sit*glance(t,4.3,21)*(1-calls));
  /* the train follows the turn, dips against the beat, fans out to brake and hangs over the edge of the nest */
  TA.set(-.07*g*cos(f-1)*(1-sit)+.30*flare*(1-sit)-.10*climb-pitch*.75*sit,max(-.03,min(.03,dh*go*PK/max(4,v)))*(1-k)+.005*sin(t*.43),.45*flare*(1-sit)+.12*show*sit);DR.x=.95*ss(66,72,c)*(1-ss(87.8,91,c))+.05*sin(t*.7)*sit;
 })};

/* ---- hawks of fire: single hunters and flocks. All share two drawings, a fine one for the few that are close ---- */
const hawks=()=>{const L=[];
 for(const[sc,path,fr]of[[2.5,oval(0,-250,150,120,84,.075,0,9),2.6],[2.1,oval(-60,-330,210,170,118,-.06,2,12),3],[1.8,oval(90,-140,120,85,62,.09,4,7),3.4],[3,oval(0,-600,190,130,180,-.05,1,14),2.3],[1.6,oval(-120,-90,80,60,46,-.12,3,5),3.8]])L.push({sc,path,fr,lag:0,sx:0,i:L.length});
 const C=[oval(-60,-240,130,90,58,.13,0,5),oval(80,-390,110,70,96,-.11,2,6),oval(0,-60,150,60,46,.12,4,4)];for(let i=0;i<42;i++){const k=i/3|0;L.push({sc:.62+.10*((i*7)%5)/4,path:C[i%3],fr:6.4,lag:k*.34,sx:(k%2*2-1)*k*.85,i:i+5})}
 const HI=6,W=[.42,2.4,.24,5],A=birdMesh(creature('hawk'),HI,W),B=birdMesh(creature('hawk~'),L.length,W);S.add(A.A,A.B,B.A,B.B);
 MOVE.push((t,cp)=>{let a=0,b=0;for(const h of L){p.copy(h.path(t-h.lag));q.copy(h.path(t-h.lag+.4));const y=atan2(q.x-p.x,q.z-p.z);p.x+=cos(y)*h.sx;p.z-=sin(y)*h.sx;p.y+=sin(t*1.1+h.i)*.7;if(!seen(p.x,p.y,p.z,h.sc*8))continue;
   const hi=a<HI&&p.distanceTo(cp)<h.sc*62,M=hi?A:B,n=hi?a++:b++,g=.18+.82*ss(-.35,.25,sin(t*.42+h.i*1.9)),f=t*h.fr+h.i*1.7;M.wg.array.set([.14+.62*g*sin(f),.02+.5*g*sin(f-1.05),h.i],n*3);M.A.setMatrixAt(n,pose(p,y,atan2(q.y-p.y,hypot(q.x-p.x,q.z-p.z))*.8,h.path.turn*.32,h.sc))}
  for(const[M,n]of[[A,a],[B,b]]){M.A.count=M.B.count=n;M.A.visible=M.B.visible=n>0;M.A.instanceMatrix.needsUpdate=M.wg.needsUpdate=true}})};
/* balloons and paper lanterns */
const balloons=()=>{const bal=(c,c2)=>mesh(()=>{const P=[];for(let i=0;i<=14;i++){const t=i/14;P.push([5*Math.pow(max(0,sin(min(1,t*1.04)*PI*.94+.08)),.8)*(t<.35?mix(.32,1,t/.35):1),t*12])}P[14][0]=0;const n=16;for(let k=0;k<n;k++)put(new T.LatheGeometry(P.map(a=>new T.Vector2(...a)),1,k/n*TAU,TAU/n),k%2?c:c2,0);put(new T.TorusGeometry(4.95,.22,6,24).rotateX(PI/2),GOLD,10,M4(0,6.4,0));put(lathe([[0,0],[1,.1],[1.3,1.5],[1.1,1.5],[0,.5]],9),'#a0562c',3,M4(0,-4,0));for(let i=0;i<4;i++){const a=i*PI/2+.7;tube(DARK,0,[V(sin(a)*1.1,-2.5,cos(a)*1.1),V(sin(a)*1.6,.5,cos(a)*1.6)],.05,.05,1,4)}});
 for(const[c,c2,x,z,y,r,s]of[['#e8321c','#ffd98a',-120,-180,96,40,1.5],['#ff9d1e','#fff1d2',140,-120,78,34,1.3],['#dc2419','#ffbe2e',210,-330,120,46,1.7],['#ffbe2e','#e8641c',-230,-420,140,40,1.6],['#fff1d2','#ff7a1c',112,-430,150,60,1.4],['#ff7a1c','#ffd98a',-60,-40,64,26,1.1]]){const m=bal(c,c2);m.scale.setScalar(s);m.traverse(e=>e.frustumCulled=true);S.add(m);const pa=oval(x,z,r,r*.7,y,.02,x,4);MOVE.push(t=>{m.position.copy(pa(t));m.rotation.y=t*.05})}
 const n=150,[g,h]=buildGeo(()=>{put(lathe([[.26,0],[.4,.12],[.5,.55],[.36,.95],[0,1.02]],8),'#ffb544',5);put(new T.CylinderGeometry(.27,.27,.08,8),'#b8441a',0)}),a=new T.InstancedMesh(g,mat,n),b=new T.InstancedMesh(h,inkM,n);b.instanceMatrix=a.instanceMatrix;a.frustumCulled=b.frustumCulled=false;S.add(a,b);const D=Array.from({length:n},()=>[rr(-250,250),rr(-520,20),rnd()*110,rr(.5,1.1),rnd()*6]);MOVE.push(t=>{if(ST.frame%2)return;for(let i=0;i<n;i++){const d=D[i],y=22+(d[2]+t*d[3])%118;a.setMatrixAt(i,M4(d[0]+sin(t*.2+d[4])*4,y+(d[1]<-345?22:0),d[1]+cos(t*.16+d[4])*4,[1.5,1.5,1.5]))}a.instanceMatrix.needsUpdate=true})};
export const makeBeasts=()=>{MOVE.length=0;dragons();phoenix();hawks();balloons()};
export const moveBeasts=c=>{const t=calm?20:ST.time;looks();for(const f of MOVE)f(t,c)};
