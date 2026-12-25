/* Leviathan Harbour: a white quay bent like a bay, piers with sweeping towers, ships in the shape of whales in their berths, a hall of glass and a lighthouse.
   All of it stands under water, one swims through it or walks on it. Built round its middle: +z is the open side, the quay lies round the back.
   One ship is always on its way: it leaves its berth, goes round the harbour, turns in the bay and backs in again */
import * as T from 'three';
import {ST} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,V} from '../world/palette.js';
import {glow} from './reactor.js';
import {chunk} from '../world/blocks.js';
import {at} from '../world/kit.js';
import {HARB} from './land.js';
import {TAKEN,LIT} from './taken.js';
import {rnd,rr,pick} from '../world/palette.js';
import {place} from '../world/instancing.js';
import {plant} from '../forest/flock.js';
import {H,domeAt} from './land.js';
import {CORALS,WEED} from './reef.js';
import {BIGLAMP} from './parts.js';
import {beast,bubbles} from './beast.js';
import {K,TAU,PEARL,PEARL2,GOLD,TEAL,SEAG,WARM,M4,put,box,cyl,lathe,loft,wire,bare,soft,cupola,finial,archPlate,archLine,archPane,oriel,rail,limb} from './kit.js';

const FL=HARB.floor-HARB.y-3,R0=100,R1=116,SPANB=1.65,PIER=[-1.4,-.84,-.28,.28,.84,1.4],BERTH=[-1.12,-.56,0,.56,1.12];
/* the builder at angle b of the bay, r from its middle. There z points to the middle and x along the quay */
const F=(b,r,y,f)=>at(sin(b)*r,y,-cos(b)*r,-b,f);
const P=(b,r,y)=>V(sin(b)*r,y,-cos(b)*r);
const bend=(b0,b1,n,sec)=>loft(Array.from({length:n+1},(_,i)=>{const b=mix(b0,b1,i/n);return sec.map(([r,y])=>[sin(b)*r,y,-cos(b)*r])}),{caps:true,hard:true});
const curve=(b0,b1,n,r,y)=>Array.from({length:n+1},(_,i)=>P(mix(b0,b1,i/n),r,y));

/* ---- the whale ship, 44 long, looking to +z ---- */
const HULL=[[0,.7,.7,.7,-.5],[.04,2.0,1.3,1.6,-.3],[.12,3.4,1.9,3.0,0],[.24,4.4,2.9,4.1,0],[.38,4.9,3.7,4.3,0],[.52,4.5,3.7,3.7,.1],[.66,3.4,3.0,2.7,.3],[.80,2.0,2.0,1.6,.7],[.92,.9,1.1,.8,1.0],[1,.45,.5,.4,1.1]];
const hcv=[1,2,3,4].map(k=>new T.CatmullRomCurve3(HULL.map(h=>V(h[0]*10,h[k],0))));
const hull=(t,a,o=0)=>{/* a: 0 is up, PI down */const at_=c=>{let u=0,v=1;for(let i=0;i<16;i++){const m=(u+v)/2;if(c.getPoint(m).x<t*10)u=m;else v=m}return c.getPoint(u).y},[w,up,dn,y]=hcv.map(at_),s=sin(a),c=cos(a);return[Math.sign(s)*Math.pow(abs(s),.86)*(w+o),y+c*((c>0?up:dn)+o),22-44*t]};
const HV=(t,a,o)=>V(...hull(t,a,o));
const DARK='#7795ad',DARK2='#55738c',BELLY='#d9e2e6';
const flat2=(Q,c,k=0)=>/* a fin: rows of [front point, back point, thickness] */put(loft(Q.map(([a,b,w])=>{const m=a.clone().lerp(b,.4),n=w;return[a,m.clone().add(n),b,m.clone().sub(n)]}),{caps:true}),c,k);
export const whaleShip=()=>{const N=24;put(loft(Array.from({length:23},(_,i)=>Array.from({length:N},(_,j)=>hull(i/22,j/N*TAU))),{caps:true}),DARK,0);
 /* the belly: pale, with deep grooves from chin to navel */const G=[];for(let i=0;i<=12;i++){const t=.012+i/12*.50,o=[],w=mix(1.12,.72,ss(.2,.52,t));for(let j=0;j<=22;j++){const a=PI+(j/22-.5)*2*w;o.push(hull(t,a,(j%2?.16:.02)*ss(.52,.40,t)*1+.05))}for(let j=22;j>=0;j-=2)o.push(hull(t,PI+(j/22-.5)*2*w,-.4));G.push(o)}put(loft(G),BELLY,0);
 for(const e of[-1,1]){/* mouth, eye, rivets of the brow */wire('#22323f',0,[.012,.05,.10,.16,.215,.235].map((t,i)=>HV(t,e*(PI/2+[.35,.22,.16,.20,.42,.7][i]),.03)),.13,16,5);const E=HV(.225,e*1.62,0);put(new T.TorusGeometry(.62,.16,5,14).rotateY(PI/2),GOLD,K.gold,M4(E.x,E.y,E.z));bare(()=>put(new T.SphereGeometry(.52,10,7),SEAG,K.glow,M4(E.x,E.y,E.z,[.45,1,1])));
  for(let i=0;i<5;i++){const q=HV(.045+i*.028,e*.95,.02);put(new T.SphereGeometry(.2,6,4),DARK2,0,M4(q.x,q.y,q.z))}
  /* windows in golden frames, long gold pods, seams of the plates */for(const[t,a,r,l]of[[.36,1.18,.95,1.7],[.435,1.18,.78,1],[.49,1.18,.6,1]]){const q=HV(t,e*a,-.02),n=HV(t,e*a,1).sub(q).normalize(),R=[0,atan2(n.x,n.z),0],m=new T.Matrix4().compose(q,new T.Quaternion().setFromUnitVectors(V(0,0,1),n),V(l,1,1));bare(()=>put(new T.SphereGeometry(r,12,8),SEAG,K.glow,m.clone().multiply(M4(0,0,0,[1,1,.3]))));put(new T.TorusGeometry(r*1.02,.16,5,20),GOLD,K.gold,m)}
  for(const[t0,t1,a]of[[.40,.49,1.78],[.62,.68,1.2]]){const a0=HV(t0,e*a,.25),b0=HV(t1,e*a,.25);wire(GOLD,K.gold,[a0,a0.clone().lerp(b0,.5),b0],.42,6,8,.3)}
  /* the arms: long fins with a knobbed edge */{const a=HV(.27,e*1.95,-.3),b=HV(.36,e*1.95,-.3),up=V(0,.34,0);flat2([[a,b,up.clone().multiplyScalar(1.3)],[V(e*7.2,-5.0,8.2),V(e*6.6,-5.2,4.7),up],[V(e*9.6,-7.6,5.6),V(e*8.9,-7.8,2.4),up.clone().multiplyScalar(.8)],[V(e*11.2,-10.2,2.0),V(e*10.8,-10.3,.4),up.clone().multiplyScalar(.4)]],DARK2)}
  /* half the tail fin */{const a=V(e*.2,1.1,-19.6),b=V(e*.2,1.1,-22.6);flat2([[a,b,V(0,.45,0)],[V(e*3.2,1.5,-21.2),V(e*2.8,1.4,-24.4),V(0,.32,0)],[V(e*6.4,2.0,-24.0),V(e*5.8,1.9,-25.8),V(0,.2,0)],[V(e*8.4,2.3,-26.4),V(e*8.2,2.3,-26.9),V(0,.06,0)]],DARK2)}
  /* the engine: a golden nozzle under the tail */{const q=HV(.70,e*2.0,.1);put(lathe([[.5,2.4],[.9,1.4],[.95,-.6],[1.15,-1.5],[.8,-1.5],[.6,-1.0]],12).rotateX(PI/2),GOLD,K.gold,M4(q.x,q.y,q.z));bare(()=>put(new T.SphereGeometry(.72,10,6),SEAG,K.glow,M4(q.x,q.y,q.z-1.2,[1,1,.5])))}}
 for(const t of[.30,.555,.66,.77])wire(t===.555?GOLD:DARK2,t===.555?K.gold:0,Array.from({length:15},(_,i)=>HV(t,(i/14-.5)*(t<.5?2.9:TAU*.97),.03)),t===.555?.16:.10,28,4);
 flat2([[HV(.70,0,-.3),HV(.80,0,-.3),V(.3,0,0)],[V(0,4.9,-11.6),V(0,4.6,-13.6),V(.2,0,0)],[V(0,5.9,-13.4),V(0,5.8,-14.2),V(.06,0,0)]],DARK2);
 /* the tower: a golden foot, a belt of windows, a cap with masts */const z=4.2,s=[.86,1,1.5];put(lathe([[3.9,2.4],[3.9,3.6],[3.5,3.9]],28),GOLD,K.gold,M4(0,0,z,s));put(lathe([[3.3,3.4],[2.9,4.6]],28),DARK,0,M4(0,0,z,s));bare(()=>put(lathe([[2.92,4.5],[2.6,6.0]],28),SEAG,K.glow,M4(0,0,z,s)));for(let i=0;i<10;i++){const a=i/10*TAU;wire(GOLD,K.gold,[V(sin(a)*2.96*s[0],4.5,z+cos(a)*2.96*s[2]),V(sin(a)*2.64*s[0],6.05,z+cos(a)*2.64*s[2])],.13,2,5)}
 put(lathe([[2.95,4.4],[3.1,4.55],[2.95,4.7]],28),GOLD,K.gold,M4(0,0,z,s));put(lathe([[2.9,5.9],[2.8,6.3],[2.1,7.0],[1.2,7.25],[0,7.3]],28),DARK,0,M4(0,0,z,s));put(lathe([[2.95,5.85],[3.0,6.05],[2.85,6.2]],28),GOLD,K.gold,M4(0,0,z,s));
 for(const[x,q,h]of[[0,.9,3.6],[.55,-.2,2.5],[-.55,-.2,2.9],[0,-1.4,2.1]]){cyl(DARK2,0,x,7,z+q,.16,.2,h,7);cyl(GOLD,K.gold,x,7+h/2,z+q,.24,.24,.3,7)}
 /* lamps on the brow */bare(()=>{for(const e of[-1,1]){const q=HV(.07,e*.6,.05);put(new T.SphereGeometry(.34,8,6),WARM,K.glow,M4(q.x,q.y,q.z))}})};

/* ---- the quay ---- */
const quay=()=>{const n=30,st=2*SPANB/n;for(let part=0;part<3;part++)chunk(()=>at(HARB.x,HARB.y,HARB.z,HARB.ry,()=>{const i0=part*10,i1=i0+10,b0=-SPANB+i0*st,b1=-SPANB+i1*st;
  /* the lower walk, and the gallery behind it with a second walk on its roof */put(bend(b0,b1,10,[[R0-1,-1.8],[R0-1,0],[R1+1,0],[R1+1,-1.8]]),PEARL,K.pearl);put(bend(b0,b1,10,[[R0+6.4,9.6],[R0+6.4,11],[R1+1,11],[R1+1,9.6]]),PEARL,K.pearl);
  for(const[r,y,w]of[[R0-1.05,-.35,.22],[R1+1.05,-.35,.22],[R0+6.3,10.7,.2],[R1+1.05,10.7,.2]])wire(GOLD,K.gold,curve(b0,b1,20,r,y),w,20,5);
  bare(()=>wire(SEAG,K.wire,curve(b0,b1,20,R0-1.1,-1.1),.11,20,4));
  for(let i=i0;i<i1;i++){const b=-SPANB+(i+.5)*st;for(const[r,y,h,o,k,t]of[[R0+.8,FL,-FL-1.7,.66,.84,3],[R1-.8,FL,-FL-1.7,.66,.84,3],[R0+8,-.1,9.8,.70,.76,1.6],[R1-.4,-.1,9.8,.70,.76,1.6]]){const w=2*r*Math.tan(st/2)+.12;F(b,r,0,()=>{archPlate(PEARL,K.pearl,0,y,0,w,h,w*o,h*k,t,0,6);const f=r<R0+9?1:-1;archLine(GOLD,0,y,f*(t/2+.08),w*o+.3,h*k+.2,.17,0)})}}
  rail(curve(b0,b1,10,R0+6.8,11),1.2,2.6);rail(curve(b0,b1,10,R1+.6,11),1.2,2.6);
  /* low rail on the edge of the water, open where the piers begin */for(let i=i0*2;i<i1*2;i++){const a=-SPANB+i*st/2,b=a+st/2,m=(a+b)/2;if(PIER.some(p=>abs(p-m)<.062))continue;rail([P(a,R0-.5,0),P(b,R0-.5,0)],1.1,2.8)}
  for(let i=i0;i<i1;i+=2){const b=-SPANB+(i+1)*st;if(PIER.some(p=>abs(p-b)<.06))continue;F(b,R0+6.6,0,()=>{cyl(GOLD,K.gold,0,8.6,.6,.08,.08,1.2,5);bare(()=>put(new T.OctahedronGeometry(.6),WARM,K.glow,M4(0,8.1,.6,[1,1.5,1])))});}
 }),2600);
 /* the end that has no viaduct is a round head with a stair of light down to the ground */chunk(()=>at(HARB.x,HARB.y,HARB.z,HARB.ry,()=>{const p=P(-SPANB-.055,(R0+R1)/2,0);put(lathe([[9.6,FL],[8.6,FL+4],[8.4,-3],[9.4,-1.8],[9.4,.02],[0,.02]],32),PEARL,K.pearl,M4(p.x,0,p.z));put(new T.TorusGeometry(9.45,.22,5,40).rotateX(PI/2),GOLD,K.gold,M4(p.x,-.35,p.z));rail(Array.from({length:15},(_,i)=>{const a=-SPANB+PI+1.0+(i/14)*2.9;return V(p.x+sin(a)*8.9,0,p.z-cos(a)*8.9)}),1.1,2.6);
  lathePost(p.x,0,p.z,6)}),2200)};
const lathePost=(x,y,z,h)=>{put(lathe([[.95,0],[.9,.35],[.45,.8],[.26,1.6],[.2,h-1.2],[.5,h-.8],[.3,h-.5]],10),GOLD,K.gold,M4(x,y,z));for(let i=0;i<4;i++){const a=i*PI/2;wire(GOLD,K.gold,[V(x+sin(a)*.35,y+h-.6,z+cos(a)*.35),V(x+sin(a)*.8,y+h+.2,z+cos(a)*.8),V(x,y+h+1.25,z)],.07,8,4)}bare(()=>put(new T.SphereGeometry(.62,10,8),WARM,K.glow,M4(x,y+h+.15,z)));cyl(GOLD,K.gold,x,y+h+1.7,z,.03,.16,1.1,6)};
/* ---- a pier with its sweeping tower. The builder stands at its root, z to the middle of the bay ---- */
const LEN=50;
const pier=(b,k)=>chunk(()=>at(HARB.x,HARB.y,HARB.z,HARB.ry,()=>F(b,R0,0,()=>{box(PEARL,K.pearl,0,-.9,LEN/2-1,9,1.8,LEN+2);
 for(const e of[-1,1]){box(GOLD,K.gold,e*4.52,-.35,LEN/2,.2,.4,LEN-1);for(let i=0;i<4;i++){archPlate(PEARL,K.pearl,e*3.5,FL,6+i*11.6,11.7,-FL-1.7,7.6,(-FL-1.7)*.84,1.8,PI/2,6);archLine(GOLD,e*4.5,FL,6+i*11.6,7.9,(-FL-1.7)*.84+.2,.17,PI/2)}rail([V(e*4.2,0,5),V(e*4.2,0,LEN-1.5)],1.1,3);
  /* bollards for the chains */for(const z of[14,30,42]){put(lathe([[.75,0],[.6,.3],[.42,.5],[.42,1.1],[.7,1.3],[.6,1.6],[0,1.7]],10),GOLD,K.gold,M4(e*3.3,0,z))}}
 put(lathe([[7.4,FL],[6.6,FL+4],[6.4,-3],[7.0,-1.8],[7.0,.03],[0,.03]],28),PEARL,K.pearl,M4(0,0,LEN+1));put(new T.TorusGeometry(7.05,.2,5,32).rotateX(PI/2),GOLD,K.gold,M4(0,-.35,LEN+1));rail(Array.from({length:13},(_,i)=>{const a=-2.2+i/12*4.4;return V(sin(a)*6.6,0,LEN+1+cos(a)*6.6)}),1.1,2.4);lathePost(0,0,LEN+2.5,7.4);bare(()=>put(new T.TorusGeometry(4.6,.1,4,36).rotateX(PI/2),SEAG,K.glow,M4(0,.08,LEN+1)));
 /* the tower: a tall head over the quay whose front sweeps down along the pier. Arches let the walks through */
 const TW=5.2,sh=new T.Shape(),OUT=[[-17,0],[-17.4,20],[-17.2,31],[-15.6,36],[-11.6,39],[-6.4,39.2],[-2.2,37],[.8,32.5],[3.2,26.5],[6.6,20.0],[11.6,13.6],[18,8.2],[26,4.2],[34,2.2],[40,1.5],[40,0]];
 const cv=new T.CatmullRomCurve3(OUT.slice(1,-1).map(([a,c])=>V(a,c,0)));const top=cv.getPoints(34);sh.moveTo(-17,0);for(const p of top)sh.lineTo(p.x,p.y);sh.lineTo(40,0);sh.lineTo(-17,0);
 const hole=(x0,x1,y0,h)=>{const w=(x1-x0)/2,m=(x0+x1)/2,q=new T.Path();q.moveTo(x0,y0);q.lineTo(x1,y0);q.lineTo(x1,y0+h-w*1.2);for(let i=1;i<=6;i++){const t=i/6*PI/2;q.lineTo(m+w*cos(t),y0+h-w*1.2+w*1.2*sin(t))}for(let i=5;i>=0;i--){const t=i/6*PI/2;q.lineTo(m-w*cos(t),y0+h-w*1.2+w*1.2*sin(t))}q.lineTo(x0,y0);sh.holes.push(q);for(const e of[-1,1]){const L=q.getPoints().map(p=>V(e*(TW/2+.06),p.y,p.x));wire(GOLD,K.gold,L.slice(1,-1),.16,24,4)}};
 hole(-15.2,-8.6,.05,8.6);hole(-15,-8.6,11.1,8.2);hole(-5.4,.4,.05,7.8);hole(3.4,7,.6,8);hole(9,12.4,.6,6.2);hole(14.4,17.4,.6,4.4);
 put(new T.ExtrudeGeometry(sh,{depth:TW,bevelEnabled:false}).translate(0,0,-TW/2).rotateY(-PI/2),PEARL,K.pearl);
 for(const e of[-1,1])wire(GOLD,K.gold,top.filter((_,i)=>i%2===0).map(p=>V(e*(TW/2+.05),p.y-.1,p.x)),.32,50,5);
 /* the golden cap that lies over its head */{const Q=top.filter(p=>p.y>27.5),c=V(-8,26,0);put(loft(Q.map(p=>{const n=p.clone().sub(c).setZ(0).normalize(),a=[p.x+n.x*1.0,p.y+n.y*1.0],b=[p.x-n.x*.5,p.y-n.y*.5];return[[-TW/2-.7,b[1],b[0]],[-TW/2-.7,(a[1]+b[1])/2,(a[0]+b[0])/2],[-TW/2+.5,a[1],a[0]],[TW/2-.5,a[1],a[0]],[TW/2+.7,(a[1]+b[1])/2,(a[0]+b[0])/2],[TW/2+.7,b[1],b[0]]]}),{caps:true}),GOLD,K.gold)}
 finial(0,39.9,-9,1.5);
 /* oval windows down the front, a great seal on each side */for(const[y,l]of[[30.5,1.5],[24.6,1.3],[19.2,1.1]]){const p=cv.getPoint((()=>{let u=.3,v=1;for(let i=0;i<18;i++){const m=(u+v)/2;if(cv.getPoint(m).y>y)u=m;else v=m}return u})()),a=atan2(1,2.4)+(30.5-y)*.02;bare(()=>put(new T.SphereGeometry(1,12,8),SEAG,K.glow,M4(0,p.y,p.x,[1.3,l*1.25,.42],[-a,0,0])));put(new T.TorusGeometry(1.06,.2,5,22),GOLD,K.gold,M4(0,p.y,p.x+.05,[1.3,l*1.25,1.2],[-a,0,0]))}
 for(const e of[-1,1]){const x=e*(TW/2),z=-6.6,y=27;put(lathe([[3.1,-.3],[3.1,.25],[2.6,.5],[2.3,.3],[1.5,.3],[1.3,.6],[0,.7]],28).rotateZ(-e*PI/2),GOLD,K.gold,M4(x,y,z));bare(()=>{put(new T.SphereGeometry(.8,10,6),SEAG,K.glow,M4(x+e*.55,y,z,[.5,1,1]));put(new T.TorusGeometry(1.95,.12,4,28).rotateY(PI/2),SEAG,K.glow,M4(x+e*.36,y,z))});for(let i=0;i<8;i++){const a=i/8*TAU;put(new T.SphereGeometry(.28,6,4),PEARL2,K.pearl,M4(x+e*.4,y+sin(a)*2.75,z+cos(a)*2.75))}
  bare(()=>put(new T.SphereGeometry(1,10,7),SEAG,K.glow,M4(x,33.4,-11.4,[.3,1.5,.85])));put(new T.TorusGeometry(1.05,.18,5,20).rotateY(PI/2),GOLD,K.gold,M4(x+e*.04,33.4,-11.4,[1,1.5,.85]));wire(GOLD,K.gold,[V(e*(TW/2+.05),23,-3.6),V(e*(TW/2+.05),17,2),V(e*(TW/2+.05),11.5,7.6),V(e*(TW/2+.05),6.6,14.6),V(e*(TW/2+.05),3,24)],.15,24,4)}
 })),2600);
/* chains from the bollards to the ship that lies in berth b */
const chain=(a,c,sag)=>{const Q=[];for(let i=0;i<=6;i++){const t=i/6;Q.push(a.clone().lerp(c,t).add(V(0,-sag*4*t*(1-t),0)))}const cv=new T.CatmullRomCurve3(Q),n=Math.round(cv.getLength()/.95);for(let i=0;i<=n;i++){const p=cv.getPointAt(i/n),d=cv.getTangentAt(i/n),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),i%2*PI/2));put(new T.TorusGeometry(.42,.13,4,7),'#8a6c3a',K.gold,new T.Matrix4().compose(p,q,V(1,1.45,1)))}};
const SHIPS=1.2,LIE=-3.2,DOCK=70;/* scale, height of the ship's middle in its berth, distance from the middle of the bay */
const moor=k=>chunk(()=>at(HARB.x,HARB.y,HARB.z,HARB.ry,()=>{const b=BERTH[k],o=P(b,DOCK,LIE);for(const e of[-1,1]){const B=PIER[k+(e>0?1:0)];for(const z of[14,30]){/* bollard z metres down the pier, on the side of the berth */const r=R0-z,q=P(B,r,1.0),t=V(cos(B),0,sin(B)).multiplyScalar(-e*3.3),a=q.add(t);const back=(r-DOCK)/SHIPS,zz=max(-14,min(13,-back+(z>20?3:-3)*.5)),h=HV((22-zz)/44,e*1.05,0).multiplyScalar(SHIPS);/* ship: its z to the middle, its x along the quay */const w=V(o.x+cos(b)*h.x-sin(b)*h.z,LIE+h.y,o.z+sin(b)*h.x+cos(b)*h.z);chain(a,w,2.2)}}}),700);
/* ---- the hall of glass behind the quay ---- */
const station=()=>chunk(()=>at(HARB.x,HARB.y,HARB.z,HARB.ry,()=>{const hall=(b,r,q,h,main)=>F(b,r,0,()=>{put(lathe([[q+2,FL-2],[q+1.6,-3],[q+2.6,-1.4],[q+2.6,.02],[q,.02],[q,h-.6],[q+1.2,h-.2],[q+1.6,h+.6],[q+.6,h+1.2],[0,h+1.2]],56),PEARL,K.pearl);for(const[a,y]of[[q+2.65,-.6],[q+1.65,h+.5]])put(new T.TorusGeometry(a,.24,5,60).rotateX(PI/2),GOLD,K.gold,M4(0,y,0));const n=main?18:10;for(let i=0;i<n;i++){const a=(i+.5)/n*TAU;if(main&&abs(a-0)<.45||main&&abs(a-TAU)<.45)continue;oriel(WARM,PEARL2,sin(a)*(q+.35),1.2,cos(a)*(q+.35),TAU*q/n*.56,h*.74,a,{dep:1.2,r:.2,cell:1.4})}
   cupola(TEAL,K.pane,0,h+1.1,0,q,.92,main?26:18,main?48:32);const m=main?16:10;for(let i=0;i<m;i++){const a=i/m*TAU,Q=[];for(let j=0;j<=8;j++){const t=j/8*1.5;Q.push(V(sin(a)*(q+.1)*cos(t),h+1.1+(q*.92+.1)*sin(t),cos(a)*(q+.1)*cos(t)))}wire(GOLD,K.gold,Q,main?.34:.24,16,5,.14)}for(const t of[.45,.95])put(new T.TorusGeometry((q+.1)*cos(t),main?.26:.2,5,60).rotateX(PI/2),GOLD,K.gold,M4(0,h+1.1+q*.92*sin(t),0));
   put(lathe([[q*.17,0],[q*.2,q*.05],[q*.12,q*.1],[q*.12,q*.2],[q*.17,q*.22],[0,q*.4]],16),GOLD,K.gold,M4(0,h+.7+q*.92*.985,0));finial(0,h+q*1.27,0,main?1.4:.8)});
  hall(0,154,24,15,true);hall(-.34,150,13,10);hall(.34,150,13,10);
  /* the way between: a barrel of glass on low walls, golden hoops, and the portal over the quay */F(0,133,0,()=>{box(PEARL,K.pearl,0,FL/2-.4,0,17,-FL+.8,24);for(const e of[-1,1])box(PEARL,K.pearl,e*7.6,2,0,1.4,4,24);const arc=(r,y)=>Array.from({length:13},(_,i)=>{const a=(i/12-.5)*PI;return[sin(a)*r,y+cos(a)*r*1.12]});const A=arc(8.1,4),B=arc(7.8,4).reverse();bare(()=>put(loft([-11.6,-4,4,11.6].map(z=>[...A,...B].map(([x,y])=>[x,y,z]))),'#7fe9e4',K.pane));for(let z=-10.5;z<=10.6;z+=5.25)wire(GOLD,K.gold,arc(8.25,4).map(([x,y])=>V(x,y,z)),.3,24,5);for(const i of[2,4,6,8,10])wire(GOLD,K.gold,[-11.6,0,11.6].map(z=>V(A[i][0]*1.01,A[i][1]*1.005,z)),.14,3,4)});
  F(0,R1+2.4,0,()=>{archPlate(PEARL,K.pearl,0,-.1,0,21,25,11,19,4,0,10);archLine(GOLD,0,-.1,2.1,11.4,19.4,.42,0);archLine(GOLD,0,-.1,2.1,14.2,22.2,.26,0);archPane('#6ff0e8',K.pane,0,0,-1.2,11.2,19.1,0,1.7);const Q=[];for(let i=0;i<=16;i++){const a=(i/16-.5)*PI;Q.push(V(sin(a)*10.9,24.5+cos(a)*8.6,0))}put(loft(Q.map((v,i)=>{const n=V(sin((i/16-.5)*PI),cos((i/16-.5)*PI),0);return[[v.x-n.x*1.2,v.y-n.y*1.2,2.4],[v.x+n.x,v.y+n.y,1.6],[v.x+n.x,v.y+n.y,-1.6],[v.x-n.x*1.2,v.y-n.y*1.2,-2.4]]}),{caps:true}),GOLD,K.gold);{const s=[];for(let i=0;i<=16;i++){const a=(i/16-.5)*PI;s.push([sin(a)*10.4,24.4+cos(a)*8.1])}s.push([10.4,24.2],[-10.4,24.2]);put(loft([-1.6,1.6].map(z=>s.map(([x,y])=>[x,y,z])),{caps:true,hard:true}),PEARL,K.pearl)}
   bare(()=>put(new T.SphereGeometry(2.3,16,10),SEAG,K.glow,M4(0,28,1.6,[1,1.3,.35])));put(new T.TorusGeometry(2.4,.32,6,28),GOLD,K.gold,M4(0,28,1.7,[1,1.3,1]));for(const e of[-1,1]){for(const[y,s]of[[7,1.5],[13,1.2],[18.4,1]]){bare(()=>put(new T.SphereGeometry(1,10,7),SEAG,K.glow,M4(e*8.4,y,2,[.8*s,1.3*s,.3])));put(new T.TorusGeometry(1.05,.16,5,20),GOLD,K.gold,M4(e*8.4,y,2.05,[.8*s,1.3*s,1]))}put(lathe([[1.9,FL],[1.7,-.2],[1.4,1],[1.3,23.4],[1.9,24.4],[1.9,25.4],[.9,27],[.2,32],[0,32.2]],12),PEARL,K.pearl,M4(e*11.4,0,1));for(const y of[1.2,23.6])put(new T.TorusGeometry(1.5,.22,5,18).rotateX(PI/2),GOLD,K.gold,M4(e*11.4,y,1));finial(e*11.4,31.4,1,.7)}finial(0,34,0,1.7)})}),2600);
/* ---- the viaduct, and the lighthouse at its end ---- */
const LB=2.42,LR=108,TOP=62;
const light=()=>{chunk(()=>at(HARB.x,HARB.y,HARB.z,HARB.ry,()=>{const n=9,b0=SPANB-.02,b1=LB-.09,st=(b1-b0)/n;put(bend(b0,b1,n,[[LR-4,-2],[LR-4,0],[LR+4,0],[LR+4,-2]]),PEARL,K.pearl);for(const e of[-4.05,4.05]){wire(GOLD,K.gold,curve(b0,b1,18,LR+e,-.4),.22,18,5);rail(curve(b0+.005,b1,n,LR+e*.9,0),1.1,2.8)}for(let i=0;i<n;i++)for(const e of[-1,1]){const r=LR+e*2.6,w=2*r*Math.tan(st/2)+.14;F(b0+(i+.5)*st,r,0,()=>{archPlate(PEARL,K.pearl,0,FL,0,w,-FL-1.8,w*.68,(-FL-1.8)*.84,2,0,6);archLine(GOLD,0,FL,-e*-1.1,w*.68+.3,(-FL-1.8)*.84+.2,.17,0)})}
  put(lathe([[R1-R0+.0,FL]].length?[[9.6,FL],[8.6,FL+4],[8.4,-3],[9.4,-1.9],[9.4,.015],[0,.015]]:[],28),PEARL,K.pearl,M4(P(SPANB+.01,LR,0).x,0,P(SPANB+.01,LR,0).z))}),2600);
 chunk(()=>at(HARB.x,HARB.y,HARB.z,HARB.ry,()=>F(LB,LR,0,()=>{/* the foot: eight sides, high windows, golden buttresses like roots */put(lathe([[17,FL-2],[14.6,FL+6],[14,-3],[15.4,-1.6],[15.4,.03],[13.4,.03],[13.4,.9],[0,.9]],40),PEARL,K.pearl);put(new T.TorusGeometry(15.45,.26,5,44).rotateX(PI/2),GOLD,K.gold,M4(0,-.4,0));rail(Array.from({length:21},(_,i)=>{const a=-PI/2+.5+i/20*(TAU-1.0);return V(sin(a)*14.9,0,cos(a)*14.9)}),1.1,2.6);
  const PR=[[8.2,.8],[7.9,8],[6.6,14],[5.4,20],[4.6,34],[4.2,47],[5.4,49.4],[7.2,50.4],[7.2,51.4],[0,51.4]];put(lathe(PR,32),PEARL,K.pearl);const PB=[[8.2,.8],[7.9,8],[6.6,14],[5.4,20],[4.6,34],[4.2,47]];const rad=y=>{for(let i=1;i<PB.length;i++)if(y<=PB[i][1])return mix(PB[i-1][0],PB[i][0],(y-PB[i-1][1])/(PB[i][1]-PB[i-1][1]));return 4.2};
  for(let i=0;i<8;i++){const a=(i+.5)/8*TAU,D=q=>V(sin(a)*q[0],q[1],cos(a)*q[0]);wire(GOLD,K.gold,[[12.4,.6],[11.6,4],[9.6,9],[8.2,14.4],[7.2,19.6],[5.6,21.6]].map(D),1.0,22,7,.42);put(lathe([[1.7,0],[1.5,1.2],[1,2.2],[.7,2.4]],10),PEARL,K.pearl,M4(sin(a)*12.4,.8,cos(a)*12.4));{const q=D([9.6,9]);finial(q.x,q.y+.4,q.z,.55)}wire(GOLD,K.gold,[[7.0,16],[6.2,18.4],[5.0,27]].map(D),.3,10,5,.12)}
  for(let i=0;i<8;i++){const a=i/8*TAU,door=i===4;oriel(WARM,PEARL2,sin(a)*(rad(4)+.75),door?.95:2.4,cos(a)*(rad(4)+.75),door?3:2.3,door?6.6:7,a,{dep:1.6,tilt:.05,r:.2,cell:.9});if(i%2)oriel(WARM,PEARL2,sin(a)*(rad(26)+.35),24.6,cos(a)*(rad(26)+.35),1.1,2.6,a,{dep:1,tilt:.05,r:.13,cell:.7});else oriel(WARM,PEARL2,sin(a)*(rad(38)+.35),36.4,cos(a)*(rad(38)+.35),1,2.4,a,{dep:1,tilt:.03,r:.13,cell:.7})}
  for(const[y,r]of[[20,.34],[33.4,.24],[46.6,.3]])put(new T.TorusGeometry(rad(y)+.1,r,6,36).rotateX(PI/2),GOLD,K.gold,M4(0,y,0));for(let i=0;i<12;i++){const a=i/12*TAU;wire(GOLD,K.gold,[V(sin(a)*4.4,45.6,cos(a)*4.4),V(sin(a)*5.4,47.6,cos(a)*5.4),V(sin(a)*7,50.3,cos(a)*7)],.2,8,5)}
  put(new T.TorusGeometry(7.25,.24,5,36).rotateX(PI/2),GOLD,K.gold,M4(0,51.2,0));rail(Array.from({length:25},(_,i)=>V(sin(i/24*TAU)*6.8,51.4,cos(i/24*TAU)*6.8)),1.2,2);
  /* the lamp house */put(lathe([[4,51.3],[4,53],[3.7,53.4],[0,53.4]],24),PEARL,K.pearl);for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;cyl(GOLD,K.gold,sin(a)*3.7,57,cos(a)*3.7,.24,.24,7.6,7)}bare(()=>{put(new T.SphereGeometry(2.2,18,12),'#fff3c4',K.glow,M4(0,57,0,[1,1.35,1]));put(new T.TorusGeometry(3.5,.16,5,28).rotateX(PI/2),WARM,K.glow,M4(0,57,0))});for(const y of[53.6,57,60.4])put(new T.TorusGeometry(3.75,.2,5,32).rotateX(PI/2),GOLD,K.gold,M4(0,y,0));cyl(GOLD,K.gold,0,57,0,.2,.2,7.4,6);
  put(lathe([[3.4,60.4],[4.6,60.6],[4.6,61.4],[4.2,62],[3.6,64.4],[2.2,66.6],[.7,67.8],[.5,69],[0,69.2]],28),GOLD,K.gold);finial(0,68.6,0,1.2)})),2600)};
/* two beams that sweep through the water */
let beams;const lampAt=new T.Vector3();
const beam=()=>{const g=new T.CylinderGeometry(15,1.6,170,24,10,true).translate(0,85,0).rotateX(PI/2),h=g.clone().rotateY(PI),p=[...g.attributes.position.array,...h.attributes.position.array],n=[...g.attributes.normal.array,...h.attributes.normal.array],o=g.attributes.position.count,ix=[...g.index.array,...Array.from(h.index.array,i=>i+o)],q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('normal',new T.Float32BufferAttribute(n,3));q.setIndex(ix);
 q.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.length/3*2),2));const m=glow(q,'beam',{order:6});m.position.copy(lampAt);return m};

/* ---- the ships that lie in their berths, and those under way ---- */
let W,BB;const BUB=[],G=new T.Matrix4(),M=new T.Matrix4(),Q4=new T.Quaternion(),E=new T.Euler(0,0,0,'YXZ'),v1=V(),v2=V(),sc=V();
const OUTW=[[0,LIE,-DOCK],[0,-2.4,-44],[-3,1,-8],[-16,8,60],[-26,18,140],[20,30,232],[120,38,268],[214,42,214],[258,44,90],[262,46,-60],[210,48,-190],[90,50,-262],[-60,50,-262],[-200,46,-196],[-250,40,-60],[-224,30,80],[-140,20,150],[-52,10,112],[-14,1,52],[0,LIE,4]];
const BACK=[[0,LIE,4],[0,LIE,-20],[0,LIE,-50],[0,LIE,-DOCK]];let RO,RL;
export const cyc={t:0};export const SHIP={x:0,y:0,z:0};
const local=(x,y,z,o)=>o.set(x,y,z).applyMatrix4(G);
export const port=()=>{TAKEN.push([HARB.x,HARB.z,196]);G.compose(V(HARB.x,HARB.y,HARB.z),Q4.setFromAxisAngle(V(0,1,0),HARB.ry),V(1,1,1));quay();PIER.forEach(pier);for(const k of[0,1,3,4])moor(k);station();light();
 {const p=P(LB,LR,57);local(p.x,p.y,p.z,lampAt);beams=beam()}
 for(const b of PIER)for(const[r,s]of[[46,1],[100,.7]]){const p=local(sin(b)*r,0,-cos(b)*r,v1);LIT.push([p.x,p.z,34,'#ffce86',s])}{const p=local(0,0,-140,v1);LIT.push([p.x,p.z,60,'#5fe8ff',.9]);LIT.push([lampAt.x,lampAt.z,60,'#ffd890',1])}
 /* two rows of lamps on the ground show the way out of the bay. Corals and weed grow round the feet of the piers */
 for(let i=0;i<9;i++)for(const e of[-1,1]){const p=local(e*(25+i*1.2)-i*2.2,0,10+i*21,v1),y=H(p.x,p.z);place(BIGLAMP,p.x,y,p.z,0,1.25)}
 for(let i=0;i<330;i++){const b=rr(-2.9,2.9),r=i%3?rr(40,190):PIER[i%6]!==undefined&&i%2?rr(44,58):rr(118,186),a=i%3===0&&r<60?PIER[i%6]+rr(-.13,.13):b,p=local(sin(a)*r+rr(-2,2),0,-cos(a)*r,v1);if(hypot(p.x-HARB.x,p.z-HARB.z)<36||domeAt(p.x,p.z,30))continue;if(abs(r-108)<14&&abs(a)<2.6||hypot(p.x-lampAt.x,p.z-lampAt.z)<20)continue;const y=H(p.x,p.z);if(abs(H(p.x+2,p.z)-y)>1.5)continue;if(i%5===0)for(let k=0;k<4;k++)plant(WEED,p.x+rr(-4,4),y-1,p.z+rr(-4,4),rnd()*6,rr(.25,.55),pick(['#2fd6a0','#2fb7a0','#8ae05a']));else plant(pick(CORALS),p.x,y-.4,p.z,rnd()*6,rr(1.2,4),pick(['#ff7ab0','#ff9a50','#a884ff','#7ad8ff','#ffd060','#6fe0a0']))}
 W=beast(whaleShip,8,'',{shadow:true});RO=new T.CatmullRomCurve3(OUTW.map(p=>V(...p)),false,'centripetal');RO.arcLengthDivisions=600;RL=RO.getLength();/* nothing tall may grow on its way */for(let i=0;i<=44;i++){RO.getPointAt(i/44,v1);if(hypot(v1.x,v1.z)>150){local(v1.x,v1.y,v1.z,v2);TAKEN.push([v2.x,v2.z,24])}}cyc.t=0;BUB.length=0;
 BB=bubbles(160)};
const REST=16,PACE=19,TURN=11,INN=17;let drop=0;
/* where the travelling ship is, t seconds into its round: [place, heading, pitch, speed] */
const where=t=>{const go=RL/PACE+8;if(t<REST)return[v1.set(0,LIE,-DOCK),0,0,0];t-=REST;if(t<go){/* slow out of the berth, slow into the bay */const u=t/go,e=u<.12?u*u/.24:u>.88?1-(1-u)**2/.24:u-.06,k=max(0,min(1,(e)/.94*1)),s=u<.12?u/.12:u>.88?(1-u)/.12:1,q=min(1,u<.12||u>.88?(u<.12?e/.88:1-(1-u)**2/.24/.88):(u-.06)/.88);RO.getPointAt(q,v1);RO.getTangentAt(q,v2);return[v1,atan2(v2.x,v2.z),-Math.asin(max(-1,min(1,v2.y))),s*PACE]}t-=go;
 const end=atan2(RO.getTangentAt(1,v2).x,v2.z);if(t<TURN){const k=ss(0,1,t/TURN);return[v1.set(0,LIE,4),mix(end<0?end+TAU:end,TAU,k),0,1.2]}t-=TURN;const k=ss(0,1,min(1,t/INN));return[v1.set(0,LIE,mix(4,-DOCK,k)),0,0,-2]};
export const TRIP=()=>REST+RL/PACE+8+TURN+INN;
export const movePort=(dt,cp)=>{const t=ST.time,far=hypot(cp.x-HARB.x,cp.z-HARB.z);if(beams){beams.rotation.y=t*.32;beams.visible=far<900}cyc.t=(cyc.t+dt)%TRIP();let n=0;
 const set=(x,y,z,h,p,r,s)=>{M.compose(v2.set(x,y,z),Q4.setFromEuler(E.set(p,h,r)),sc.set(s,s,s)).premultiply(G);W.set(n++,M)};
 if(far<1000){BERTH.forEach((b,k)=>{if(k===2)return;const p=P(b,DOCK,LIE+.16*sin(t*.6+k*2));set(p.x,p.y,p.z,-b,.008*sin(t*.5+k),.014*sin(t*.43+k*1.7),SHIPS)})}
 const[p,h,pi,v]=where(cyc.t);const x=p.x,y=p.y+.2*sin(t*.6),z=p.z;set(x,y,z,h,pi+.01*sin(t*.5),v>12?.03*sin(t*.3):.012*sin(t*.4),SHIPS);local(x,y,z,v1);SHIP.x=v1.x;SHIP.y=v1.y;SHIP.z=v1.z;
 /* bubbles stream out of its engines and climb */drop+=dt*(v>2?26:v>0?6:v<0?8:0);while(drop>1){drop--;const e=BUB.length%2?1:-1,c=cos(h),s=sin(h),ox=e*3.4*SHIPS+(Math.random()-.5)*1.6,oz=-11*SHIPS+(Math.random()-.5)*3;local(x+ox*c+oz*s,y+.2+(Math.random()-.5)*1.4,z-ox*s+oz*c,v2);const b=BUB.length<150?BUB[BUB.push({})-1]:BUB[(cyc.b=((cyc.b??0)+1)%150)];Object.assign(b,{x:v2.x,y:v2.y,z:v2.z,t:0,s:.14+Math.random()*.42,p:Math.random()*9,l:5+Math.random()*4})}
 let k=0;for(const b of BUB){b.t+=dt;if(b.t>b.l)continue;const u=b.t,o=min(1,u*3)*min(1,(b.l-u)*1.2)*b.s*(1+u*.12);M.compose(v2.set(b.x+.5*sin(u*1.7+b.p),b.y+u*1.7+.12*u*u,b.z+.5*cos(u*1.5+b.p)),Q4.identity(),sc.set(o,o,o));BB.set(k++,M)}BB.done(k);W.done(n)};
