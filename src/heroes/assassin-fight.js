/* How the assassin fights: Raven Blades, Chain Reaper, Shadow Step, Feather Storm, and the great one, Night of a Thousand Ravens.
   The first and the third special leave him to the ordinary walking code and only say where to go and how fast. While he is a cloud of feathers,
   flies along his hooks, or during the great attack, he is held: this file moves him (hold). F.on names what he is doing, F.t how long */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,V,calm} from '../world/palette.js';
import {S as SCENE,cam,mat,inkM,wear,kindsOf} from '../world/ink.js';
import {inkShell,put,flat} from '../world/kit.js';
import {A,keep} from '../world/region.js';
import {H,WATER} from '../world/land.js';
import {WHO,HS,bi,BP,BQ,rigG,hero} from '../world/hero.js';
import {MP,MQ,HEADI} from '../world/animation.js';
import {cast,push,crosses,lookRound,castFar} from '../world/collide.js';
import {floorY,setView,size} from '../world/walk.js';
import {FOES,LURE,hitFoe,aimAt} from '../world/yard.js';
import * as I from '../fight/ink.js';
import {FLOCK,moveRavens,mesh as flock} from '../fight/ravens.js';
import * as W from './swing.js';
import * as WINGS from './wings.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

/* the five, as the buttons show them */
export const DEEDS=[{id:'blades',name:'Blades',long:'Raven Blades',cool:0},{id:'chain',name:'Chain',long:'Chain Reaper',cool:6},{id:'step',name:'Shadow',long:'Shadow Step',cool:10},{id:'storm',name:'Feathers',long:'Feather Storm',cool:14},{id:'night',name:'Ravens',long:'Night of a Thousand Ravens',cool:0}];
export const cd=[0,0,0,0,0];
export const F={on:null,t:0,held:false,hide:false,power:1,down:false,next:0,k:0,air:0};
/* what the buttons need to know: seconds until each special is ready, how full the great one is, whether he can fight here at all */
export const state=()=>({cool:cd.slice(1,4),power:F.power,on:F.on,able:able()});
const able=()=>ST.mode==='play'&&!P.sea&&!P.ride&&!P.sit&&!P.edge&&!P.climb&&!(P.swim&&P.gr)&&!P.hide||F.on;
const charge=n=>{if(F.on!=='night')F.power=min(1,F.power+n)};
const rnd=(a,b)=>a+(b-a)*Math.random(),turn=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k,CHIP=[I.STRAW,I.WOOD];
const act=(n,o)=>{P.turn=P.roll=null;P.act={n,f:0,hl:.06,leg:P.gr?1:0,x:0,y:0,z:0,...o};return P.act};

/* ---- the blades on his wrists: a long feather of steel under each hand, pushed out when he fights ---- */
const EXT=[0,0],BLADE=(()=>{const o=ST.bin,b=ST.base;ST.bin=[];ST.base=new T.Matrix4();
  const p=[],q=(a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d),L=[[0,1.5],[12,2.5],[38,2.9],[58,2.1],[70,.1]],pt=([x,w],s,m)=>[x,m?0:s*w-(x>40?(x-40)**2*.004:0),m*.75];
  for(let i=0;i<L.length-1;i++)for(const s of[1,-1])for(const m of[1,-1]){const a=pt(L[i],s,0),b=pt(L[i+1],s,0),c=[L[i+1][0],-(L[i+1][0]>40?(L[i+1][0]-40)**2*.004:0),m*.75*(i===3?0:1)],d=[L[i][0],-(L[i][0]>40?(L[i][0]-40)**2*.004:0),m*.75];s*m>0?q(a,b,c,d):q(d,c,b,a)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.computeVertexNormals();put(g,'#dfe9f4',0);put(new T.BoxGeometry(11,5.4,3.4).translate(-3,0,0),'#93601f',0);
  const r=[mergeGeometries(ST.bin),inkShell(ST.bin)];ST.bin=o;ST.base=b;return r})();
const FORE=[bi('LeftForeArm'),bi('RightForeArm')],INV=FORE.map(i=>BQ[i].clone().invert()),M=new T.Matrix4(),M2=new T.Matrix4(),ROOT=new T.Matrix4(),q=new T.Quaternion(),v=V(0,0,0),w=V(0,0,0),c0=V(0,0,0),one=V(1,1,1);
/* turned over for his right arm, so that both cutting edges look down */
const SIDE=[new T.Matrix4().makeTranslation(64,136.6,-7),new T.Matrix4().makeRotationY(PI).setPosition(-64,136.6,-7)];
let blades=[],ghost=[],look=null;
const TIP=[V(0,0,0),V(0,0,0)],MIDB=[V(0,0,0),V(0,0,0)];
/* a place on his skeleton in the world */
const root=()=>ROOT.makeRotationY(P.a).setPosition(P.x,P.y,P.z).scale(v.setScalar(HS));
const moveBlades=dt=>{const out=F.on&&F.on!=='storm'&&!F.sheath?1:0;let any=false;root();
  for(const s of[0,1]){EXT[s]+=(out-EXT[s])*(1-Math.exp(-dt*(out?26:7)));if(EXT[s]>.02)any=true;const i=FORE[s];M.compose(MP[i],q.copy(MQ[i]).multiply(INV[s]),one).multiply(M2.makeTranslation(-BP[i].x,-BP[i].y,-BP[i].z)).premultiply(ROOT).multiply(SIDE[s]);
    TIP[s].set(74,0,0).applyMatrix4(M);MIDB[s].set(14,0,0).applyMatrix4(M);blades[0].setMatrixAt(s,M.multiply(M2.makeScale(max(.001,EXT[s]),1,1)))}
  const vis=any&&!P.hide;for(const m of blades){m.visible=vis}blades[0].instanceMatrix.needsUpdate=true};

/* ---- the shadow he leaves behind: his own body in one dark colour, frozen in the pose of that moment ---- */
const LEFT={t:9,d:3.2,p:V(0,0,0)};
const makeGhost=()=>{const m=new T.MeshBasicMaterial({color:'#0c0e1e',transparent:true,opacity:.8});ghost=[look.body[0],look.head[0]].map(o=>{const g=new T.SkinnedMesh(o.geometry,m),sk=o.skeleton,k=new T.Skeleton(sk.bones,sk.boneInverses);k.boneMatrices=new Float32Array(sk.boneMatrices.length);k.update=()=>{};g.bind(k,o.bindMatrix);g.frustumCulled=false;g.matrixAutoUpdate=g.matrixWorldAutoUpdate=false;g.visible=false;g.renderOrder=3;return g})};
const leaveGhost=()=>{rigG.updateWorldMatrix(true,true);const sk=look.body[0].skeleton;sk.update();for(const g of ghost){g.skeleton.boneMatrices.set(sk.boneMatrices);if(!g.skeleton.boneTexture)g.skeleton.computeBoneTexture();else{g.skeleton.boneTexture.image.data.set(g.skeleton.boneMatrices)}g.skeleton.boneTexture.needsUpdate=true;g.matrixWorld.copy(rigG.matrixWorld);g.bindMatrixInverse.copy(g.matrixWorld).invert();g.visible=true}
  LEFT.t=0;LEFT.p.set(P.x,P.y,P.z);LURE.on={x:P.x,y:P.y,z:P.z}};
const moveGhost=dt=>{if(LEFT.t>=LEFT.d)return;LEFT.t+=dt;const m=ghost[0].material;m.opacity=.82*min(1,LEFT.t*12)*(LEFT.t>LEFT.d-.12?0:1)*(.9+.1*sin(ST.time*9));if(LEFT.t>=LEFT.d){for(const g of ghost)g.visible=false;LURE.on=null;I.feathers(LEFT.p.x,LEFT.p.y+1,LEFT.p.z,18,.8)}};

/* ---- landing a blow ---- the strike of the hour: every opponent within reach R of (x,z) that lies within the angle cone of direction a */
let shake=0,hits=0;
const blow=(x,z,R,a,cone,dmg,f,o={})=>{let n=0;for(const e of FOES){const dx=e.x-x,dz=e.z-z,d=hypot(dx,dz)-e.r;if(e.down||d>R||abs(e.y-P.y)>e.h+1.2||d>.7&&abs(atan2(sin(atan2(dx,dz)-a),cos(atan2(dx,dz)-a)))>cone)continue;struck(e,dmg,o.out?atan2(dx,dz):a+(o.side||0),f,o);n++}
  if(n){ST.still=max(ST.still||0,calm?0:o.still??.055);shake=max(shake,.05+.05*f);ST.onHit?.(f)}return n};
const struck=(e,dmg,dir,f,o={})=>{const dx=sin(dir),dz=cos(dir);if(!hitFoe(e,dmg,dx,dz,f))return;charge(.035*dmg);const s=e.big?1.25:.38,tx=P.x-e.x,tz=P.z-e.z,l=hypot(tx,tz)||1;I.strikeAt(e.x+tx/l*s,o.y??e.y+min(e.mid+rnd(-.2,.3),max(.8,P.y-e.y+1.25)),e.z+tz/l*s,dx,dz,f,CHIP[e.chips]);if(e.down)for(let i=0;i<3;i++)I.strikeAt(e.x,e.y+.5+i*.5,e.z,dx*.4,dz*.4,1,CHIP[e.chips])};
/* a safe step: x and z change only as far as nothing is in the way */
const slide=(dx,dz)=>{const n=max(1,Math.ceil(hypot(dx,dz)/.2));for(let i=0;i<n;i++){const ox=P.x,oz=P.z;P.x+=dx/n;P.z+=dz/n;const g=floorY(P.x,P.z,P.y,.6);if(push(P)>.1||crosses(ox,P.y,oz,P.x,P.y,P.z)||g-P.y>.8){P.x=ox;P.z=oz;return false}}return true};
/* which way he means to strike: towards the stick, or where he looks */
const wish=(mx,mz,m)=>m>.2?atan2(mx,mz):ST.FPV?ST.yaw+PI:P.a;

/* =============== RAVEN BLADES =============== four hits. at: the frames in which a blade meets something, next: from here the next one can follow, on: the blades that draw ink, from and to which frame */
export const COMBO=[
 {n:'fcut1',f0:1,at:[6],next:11,ink:[[0,2,10]],end:25,rate:1.25,dmg:1,f:1,side:.9,step:.45,R:2.1,cone:1.1},
 {n:'fcut2',f0:1,at:[6],next:11,ink:[[1,2,10]],end:25,rate:1.25,dmg:1,f:1,side:-.9,step:.45,R:2.1,cone:1.1},
 {n:'fcut3',f0:1,at:[8],next:15,ink:[[0,5,13],[1,5,13]],end:27,rate:1.2,dmg:1.5,f:1.3,side:0,step:.6,R:2.3,cone:1.1},
 {n:'fcut4',f0:2,at:[8,13],next:27,ink:[[0,4,19],[1,4,19]],end:37,rate:1.25,dmg:1.5,f:1.9,side:0,step:.7,R:2.9,cone:PI,spin:1}];
let foe=null,dir=0,want=false,done=0,go0=0,reachK=1;
const cut=(k,mx,mz,m)=>{const c=COMBO[k];F.on='cut';F.k=k;F.t=0;want=false;done=0;dir=wish(mx,mz,m);foe=aimAt(P.x,P.y,P.z,4.2,dir,1.3);if(foe){dir=atan2(foe.x-P.x,foe.z-P.z)}act(c.n,{f:c.f0});go0=0;
  /* so far that the blades just meet it */reachK=foe?max(0,min(3.4,hypot(foe.x-P.x,foe.z-P.z)-foe.r-.85)):P.gr?c.step:.3;
  if(!P.gr&&F.air<4){F.air++;P.vy=max(P.vy,1.2)}if(c.spin)for(const t of I.TRAIL)t.life=.62;else for(const t of I.TRAIL)t.life=.27};
const cutting=(dt,mx,mz,m)=>{const c=COMBO[F.k],f0=P.act.f,f1=min(c.end-1.02,f0+dt*30*c.rate);P.act.f=f1;P.act.leg=P.gr?1:0;P.a=turn(P.a,dir,1-Math.exp(-dt*22));ST.mdir=dir;
  /* the leap towards it is over when the blade arrives */const g=1-(1-min(1,max(0,f1-c.f0)/(c.at[0]-c.f0)))**2;P.v=(g-go0)*reachK/max(dt,.001);go0=g;if(foe&&hypot(foe.x-P.x,foe.z-P.z)-foe.r<.75)P.v=0;P.v=min(P.v,26);if(!P.gr)P.vy=max(P.vy,-3.2);
  for(const s of[0,1])I.TRAIL[s].on=0;for(const[s,a,b]of c.ink)if(f1>=a&&f1<=b)I.TRAIL[s].on=1;
  while(done<c.at.length&&f1>=c.at[done]){blow(P.x,P.z,c.R,dir,c.cone,c.dmg,c.f*(done||!c.spin?1:.6),{side:c.side*.5,out:c.spin});if(c.spin&&!done)P.gr&&ringOf(P.x,P.y,P.z);done++}
  if(f1>=c.next){if((want||F.down)&&(P.gr||F.air<4)){cut((F.k+1)%4,mx,mz,m);return}if(m>.3&&f1>c.next+3||f1>=c.end-1.1)stop()}};
/* black ink thrown out along the ground by the spin */
const ringOf=(x,y,z)=>{for(let i=0;i<14;i++){const a=i/14*PI*2;I.bit(x+sin(a)*1.3,y+.25,z+cos(a)*1.3,sin(a)*6,rnd(.4,1.6),cos(a)*6,{k:6,s:rnd(.07,.16),l:1,d:rnd(.35,.6),g:6,r:3,c:I.INK})}};

/* =============== CHAIN REAPER =============== */
let prey=[],went=0;const HOOK=.13;
const aimHook=(r,x,y,z,hold)=>{r.a.set(x,y,z);if(!hold){r.st='fly';r.t=0;r.d=276*HOOK;r.aim=false}};
const chain=(mx,mz,m)=>{const a=wish(mx,mz,m),first=aimAt(P.x,P.y,P.z,17,a,1);F.on='chain';F.t=0;F.st='throw';prey=[];foe=null;done=0;dir=first?atan2(first.x-P.x,first.z-P.z):a;
  if(first?.big)foe=first;else if(first){prey.push(first);let b=null,s=1e9;for(const o of FOES){if(o===first||o.big||o.down)continue;const d=hypot(o.x-P.x,o.z-P.z),k=abs(atan2(sin(atan2(o.x-P.x,o.z-P.z)-dir),cos(atan2(o.x-P.x,o.z-P.z)-dir)));if(d<17&&k<1&&d+k*6<s){s=d+k*6;b=o}}if(b){prey.push(b);/* the one on his left goes to the left hook */
      const l=o=>sin(atan2(o.x-P.x,o.z-P.z)-dir);if(l(prey[0])<l(prey[1]))prey.reverse()}}
  act('fthrow',{});return true};
const chaining=(dt,m)=>{const t=F.t+=dt,A1=P.act;P.a=turn(P.a,dir,1-Math.exp(-dt*20));ST.mdir=P.a;P.v*=Math.exp(-dt*9);if(!P.gr)P.vy=max(P.vy,-1);P.act.leg=P.gr?1:0;for(const s of[0,1])I.TRAIL[s].on=0;const R=W.SW.ropes;for(const r of R)r.t+=dt;
  if(F.st==='throw'){A1.f=min(15,A1.f+dt*34);if(A1.f>=6.5&&!went){went=t;R.forEach((r,s)=>{const o=foe||prey[s]||prey[0];if(o)aimHook(r,o.x+(foe?cos(P.a)*(s?-.7:.7):0),o.y+(foe?min(3.6,o.h*.62):1.15),o.z-(foe?sin(P.a)*(s?-.7:.7):0));else{const b=P.a+(s?-.10:.10),L=min(13,cast(P.x,P.y+1.3,P.z,sin(b),0,cos(b),13));aimHook(r,P.x+sin(b)*L,P.y+1.2,P.z+cos(b)*L)}})}
    if(went&&t-went>HOOK){for(const r of R){r.st='hold';r.t=0}went=0;const got=foe?[foe]:prey;for(const o of new Set(got)){struck(o,.5,dir+PI,.5,{y:o.y+1.3})}if(got.length)shake=.1;
      if(foe){F.st='fly';F.held=true;F.t0=t;F.fx=P.x;F.fy=P.y;F.fz=P.z;act('ffly',{leg:0});const L=hypot(foe.x-P.x,foe.z-P.z)||1;F.len=max(.16,L/34);F.dx=(foe.x-P.x)/L;F.dz=(foe.z-P.z)/L}
      else{F.st='pull';F.t0=t;act('fpull',{});for(const o of prey){o.pull={x:o.x,z:o.z}}if(!prey.length)for(const r of R){r.st='back';r.t=0}}}
    return}
  if(F.st==='pull'){A1.f=min(14.5,A1.f+dt*(A1.f<8?30:17));const k=ss(.06,.36,t-F.t0),e=k*k;
    prey.forEach((o,s)=>{const side=prey.length>1?(s?-.62:.62):0,x=P.x+sin(P.a)*1.45+cos(P.a)*side,z=P.z+cos(P.a)*1.45-sin(P.a)*side;o.x=mix(o.pull.x,x,e);o.z=mix(o.pull.z,z,e);o.up=sin(e*PI)*.7;o.rest=0;o.lx=mix(o.lx,-sin(P.a)*-.5*(1-e),.4);o.lz=mix(o.lz,cos(P.a)*.5*(1-e),.4);
      if(Math.random()<dt*50)I.bit(o.x,o.y+.1,o.z,rnd(-1,1),rnd(.5,1.5),rnd(-1,1),{k:6,s:rnd(.05,.12),l:1,d:.4,g:3,c:I.INK})});
    R.forEach((r,s)=>{const o=prey[s]||prey[0];if(o)r.a.set(o.x,o.y+1.15,o.z)});
    if(t-F.t0>(prey.length?.37:.42)){for(const o of prey){o.pull=null;o.up=0;o.sx=o.sz=0}for(const r of R)if(r.st!=='idle'){r.st='back';r.t=0}if(!prey.length){F.st='end';return}F.st='reap';act('fcut3',{f:3.5});done=0;for(const q of I.TRAIL)q.life=.34}return}
  if(F.st==='reap'){A1.f=min(25.9,A1.f+dt*33);if(A1.f<13)for(const q of I.TRAIL)q.on=1;if(!done&&A1.f>=8){done=1;blow(P.x,P.z,2.4,P.a,1.2,2.5,2.1,{still:.09});cross(P.x+sin(P.a)*1.3,P.y+1.15,P.z+cos(P.a)*1.3,1.5)}if(A1.f>16&&(m>.3||F.down)||A1.f>25)stop();return}
  if(F.st==='end'){A1.f+=dt*30;if(A1.f>24||m>.3)stop()}};
/* two great strokes across each other, seen from the front */
const cross=(x,y,z,r,life=.42)=>{const right=V(cos(P.a),0,-sin(P.a)),up=V(0,1,0);for(const s of[1,-1]){const u=right.clone().multiplyScalar(s*.72).addScaledVector(up,.70).normalize(),n=right.clone().multiplyScalar(s*.70).addScaledVector(up,-.72).normalize(),o=V(x,y,z).addScaledVector(n,-r*1.5);I.arc({o,u:n,w:u,r:r*1.5,a0:-.85,a1:.85,wid:r*.42,d:life,t:s>0?0:-.03})}};
/* along the ropes to something huge, blades first */
const flying=dt=>{const t=F.t+=dt,k=min(1,(t-F.t0)/F.len),e=k*k*(3-2*k)*.35+k*k*.65,R=W.SW.ropes;for(const r of R)r.t+=dt;P.vy=P.v=0;P.gr=false;P.swim=false;P.act.f=(P.act.f+dt*30)%30;const ex=foe.x-F.dx*(foe.r+.62),ez=foe.z-F.dz*(foe.r+.62),ey=foe.y+min(2.5,foe.h*.42);
  P.x=mix(F.fx,ex,e);P.z=mix(F.fz,ez,e);P.y=mix(F.fy,ey,e)+sin(k*PI)*.6;P.a=atan2(F.dx,F.dz);if(!calm)for(let i=0;i<2;i++)I.bit(P.x+rnd(-.4,.4),P.y+rnd(.4,1.4),P.z+rnd(-.4,.4),-F.dx*4,rnd(-.5,.8),-F.dz*4,{d:rnd(.4,.8),s:rnd(.05,.09)});
  if(k<1)return;for(const r of R){r.st='back';r.t=0}struck(foe,5,P.a,2.6,{y:P.y+1.3});cross(ex+F.dx*.5,P.y+1.3,ez+F.dz*.5,2.1,.5);I.feathers(P.x,P.y+1.2,P.z,16,1);ST.still=calm?0:.12;shake=.22;ST.onHit?.(2);
  /* and off it again, backwards and up */F.held=false;F.on=null;P.act=null;P.vy=9.5;P.v=6;ST.mdir=P.a+PI;P.fling=1;P.airT=.05;P.flip=1;F.back=.5};

/* =============== SHADOW STEP =============== */
const step=(mx,mz,m)=>{const a=wish(mx,mz,m);foe=aimAt(P.x,P.y,P.z,15,a,1.5);let x,z,b;
  if(foe){/* behind it: on the far side from him. If that place is taken, beside it */
    const d=atan2(foe.x-P.x,foe.z-P.z),R=foe.r+1.0;let ok=false;for(const o of[0,.6,-.6,1.2,-1.2,PI]){x=foe.x+sin(d+o)*R;z=foe.z+cos(d+o)*R;const y=floorY(x,z,foe.y+.5,.8);if(abs(y-foe.y)<1.5&&push({x,z,y},.28)<.06){ok=true;break}}if(!ok)foe=null;else b=atan2(foe.x-x,foe.z-z)}
  if(!foe){/* nobody there: nine metres ahead, or as far as there is room */
    let L=0;b=a;const ox=P.x,oy=P.y,oz=P.z;for(let i=0;i<30;i++){if(!slide(sin(a)*.3,cos(a)*.3))break;const g=floorY(P.x,P.z,P.y,.6);if(g<P.y-2.5&&P.gr||WATER(P.x,P.z)>g+.6)break;if(P.gr)P.y=g;L+=.3;x=P.x;z=P.z}const y=P.y;P.x=ox;P.y=oy;P.z=oz;if(L<.6){x=ox;z=oz}F.ty=y}
  else F.ty=floorY(x,z,foe.y+.5,.8);
  F.on='step';F.held=true;F.t=0;F.st='gone';F.tx=x;F.tz=z;F.ta=b;F.fx=P.x;F.fy=P.y;F.fz=P.z;done=0;leaveGhost();F.hide=P.hide=true;act('fstab',{f:0,hl:.001});
  const L=hypot(x-P.x,z-P.z),n=calm?14:46;for(let i=0;i<n;i++){const u=Math.random(),k=rnd(3,6.5);I.bit(P.x+rnd(-.35,.35),P.y+rnd(.2,1.9),P.z+rnd(-.35,.35),(x-P.x)*k*.5+rnd(-3,3),(F.ty-P.y)*k*.5+rnd(-1,3),(z-P.z)*k*.5+rnd(-3,3),{d:rnd(.35,.8),s:rnd(.06,.13),l:rnd(2.2,3.2),r:3.4,g:1.5,wait:u*.07,c:i%4?I.INK:I.STEEL})}
  I.bit(P.x,P.y+1,P.z,0,.4,0,{k:6,s:1.0,l:1,d:.32,g:0,r:0,w:0,fade:1,a:.85});return true};
const stepping=dt=>{const t=F.t+=dt;P.vy=P.v=0;P.swim=false;
  if(F.st==='gone'){const k=ss(0,.24,t);P.x=mix(F.fx,F.tx,k);P.z=mix(F.fz,F.tz,k);P.y=mix(F.fy,F.ty,k);P.hide=true;P.gr=true;if(t<.27)return;P.x=F.tx;P.z=F.tz;P.y=F.ty;P.a=ST.mdir=F.ta;F.hide=P.hide=false;F.st='stab';F.t1=t;act('fstab',{f:2,hl:.001});I.bit(P.x,P.y+1,P.z,0,.3,0,{k:6,s:1.1,l:1,d:.28,g:0,r:0,w:0,fade:1,a:.9});I.feathers(P.x,P.y+1,P.z,26,1);for(const q of I.TRAIL)q.life=.34;if(foe)dir=F.ta}
  /* he comes out of the feathers a little above the ground */
  const f=P.act.f=min(30,P.act.f+dt*(P.act.f<7.5?30:P.act.f<16?26:34));P.y=F.ty+.55*(1-ss(4,8,f));P.gr=true;for(const q of I.TRAIL)q.on=f>4&&f<11?1:0;
  if(!done&&f>=7){done=1;if(foe){struck(foe,4,F.ta,2,{y:foe.y+min(foe.mid,1.5)});ST.still=calm?0:.11;shake=.16;ST.onHit?.(2)}cross(P.x+sin(P.a)*1.05,P.y+1.15,P.z+cos(P.a)*1.05,1.3)}
  if(f>13){F.held=false;F.st='out'}};

/* =============== FEATHER STORM =============== */
const DART=[];let fired=0;
const storm=(mx,mz,m)=>{F.on='storm';F.t=0;fired=0;dir=wish(mx,mz,m);F.high=!P.gr||P.gl;foe=aimAt(P.x,P.y,P.z,18,dir,1);if(foe)dir=atan2(foe.x-P.x,foe.z-P.z);if(P.gl)P.gl=false;if(F.high)P.vy=max(P.vy,2.5);act(F.high?'fstormA':'fstorm',{leg:F.high?0:1});return true};
const storming=(dt,m)=>{const t=F.t+=dt,f=P.act.f=min(47.9,P.act.f+dt*(P.act.f>11&&P.act.f<36?24:36));P.a=turn(P.a,dir,1-Math.exp(-dt*16));ST.mdir=P.a;P.v*=Math.exp(-dt*7);WINGS.W.show=f>8.5&&f<41;if(F.high&&f<38){P.vy+=((f<9?1:.15)-P.vy)*min(1,dt*9);P.v=min(P.v,3);if(P.gr)F.high=false}
  if(f>=10&&!F.burst){F.burst=true;shake=max(shake,.09);I.feathers(P.x,P.y+1.4,P.z,20,1.1);I.arc({o:V(P.x,P.y+1.3,P.z),u:V(sin(P.a),0,cos(P.a)),w:V(cos(P.a),0,-sin(P.a)),r:2.2,a0:-1.9,a1:1.9,wid:.5,d:.45})}
  const N=F.high?54:46,due=max(0,min(N,(f-11.5)/22*N|0));while(fired<due){const i=fired++;/* from both wings by turns, the middle first */const s=i%2?1:-1,u=((i*.618)%1),out=.5+2.1*u,ox=P.x+cos(P.a)*s*out-sin(P.a)*.2,oz=P.z-sin(P.a)*s*out-cos(P.a)*.2,oy=P.y+1.35+.35*sin(u*3);let tx,ty,tz;
    if(F.high){const q=dir+s*rnd(0,.75),d=rnd(2.5,11);tx=P.x+sin(q)*d;tz=P.z+cos(q)*d;ty=H(tx,tz);const g=floorY(tx,tz,P.y-1,.2);if(g>ty)ty=g;if(P.y-ty>45)ty=P.y-45}
    else{const q=dir+s*(.05+u*.62);const d=17;tx=P.x+sin(q)*d;tz=P.z+cos(q)*d;ty=P.y+rnd(.35,1.9);if(foe?.big)ty+=1.2}
    const dx=tx-ox,dy=ty-oy,dz=tz-oz,L=hypot(dx,dy,dz),sp=F.high?34:31;const wall=cast(ox,oy,oz,dx/L,dy/L,dz/L,L);const b=I.bit(ox,oy,oz,dx/L*sp,dy/L*sp,dz/L*sp,{dart:1,k:1,s:.12,l:3.6,g:F.high?0:3.5,r:.05,w:0,d:1.9,tail:1.1,c:I.STEEL,floor:F.high?ty+.12:-1e9});if(DART.length<120)DART.push({b,t:0,end:min(wall,L+(F.high?0:6))/sp,x:ox,y:oy,z:oz})}
  if(f>40&&m>.3||f>=47.5)stop()};
/* the thrown feathers: whom they meet */
const darts=dt=>{for(let i=DART.length-1;i>=0;i--){const o=DART[i],b=o.b;o.t+=dt;const p=b.p;let out=b.stuck||o.t>2;if(!out)for(const e of FOES){if(e.down)continue;/* the whole way since the last frame */const vx=p.x-o.x,vz=p.z-o.z,L=vx*vx+vz*vz,k=L?max(0,min(1,((e.x-o.x)*vx+(e.z-o.z)*vz)/L)):0,x=o.x+vx*k,z=o.z+vz*k,y=o.y+(p.y-o.y)*k;if(hypot(e.x-x,e.z-z)<e.r+.18&&y>e.y-.1&&y<e.y+e.h){const l=hypot(b.v.x,b.v.z)||1;hitFoe(e,.45,b.v.x/l,b.v.z/l,.34);charge(.012);b.t=b.d;I.strikeAt(x-b.v.x/l*e.r,max(y,e.y+.4),z-b.v.z/l*e.r,b.v.x/l,b.v.z/l,.12,i%2?CHIP[e.chips]:null);out=true;if(!(i%4))ST.onHit?.(.4);break}}
    if(!out&&o.t>=o.end){b.stuck=true;(b.old??=V(0,0,0)).copy(b.v).normalize();b.t=max(b.t,b.d-1);out=true}o.x=p.x;o.y=p.y;o.z=p.z;if(out)DART.splice(i,1)}};

/* =============== NIGHT OF A THOUSAND RAVENS ===============
   seconds: 0 he kneels and the ink runs over the sky, 1.15 only his eyes, 2.0 he rises and the ravens break out of him before the moon,
   3.5 he flashes from one to the next, 6.0 he waits, low and still, 6.85 the last cut opens the darkness, 8.3 it is day again */
const T_={eyes:1.15,rise:2.05,hunt:3.55,wait:5.95,cut:6.9,end:8.5},N={mid:V(0,0,0),list:[],n:0,from:V(0,0,0),look:V(0,0,0),fpv:false,cam:V(0,0,0),to:V(0,0,0),yaw:0};
const night=(mx,mz,m)=>{const a=wish(mx,mz,m);F.on='night';F.held=true;F.t=0;F.power=0;F.sheath=false;done=0;Object.assign(N,{n:0,x:P.x,y:P.y,z:P.z,a,fpv:ST.FPV,said:false,air:!P.gr});if(ST.FPV)setView(false);
  lookRound(P.x,P.y+2,P.z,75);/* everybody within reach, the near ones first. With nobody there he cuts the night itself */
  N.list=FOES.filter(o=>!o.down&&hypot(o.x-P.x,o.z-P.z)<15&&abs(o.y-P.y)<6).sort((p,q)=>hypot(p.x-P.x,p.z-P.z)-hypot(q.x-P.x,q.z-P.z));N.mid.set(0,0,0);if(N.list.length){for(const o of N.list)N.mid.add(v.set(o.x,o.y,o.z));N.mid.divideScalar(N.list.length).lerp(v.set(P.x,P.y,P.z),.35)}else N.mid.set(P.x+sin(a)*3,P.y,P.z+cos(a)*3);
  /* he turns his back on them, so that one sees him before all of them, and the moon behind. Of all directions the one that nothing stands in the way of */
  const back=N.list.length?atan2(P.x-N.mid.x,P.z-N.mid.z):a;let best=1e9;for(let i=0;i<24;i++){const q=back+i/24*PI*2;let c=abs(atan2(sin(q-back),cos(q-back)))*1.1;N.a=q;for(const[f,r,h,k]of[[3.4,1.6,1.1,3],[1.7,.16,.9,3],[5,-.8,.6,3],[8.6,-2.3,.75,2],[3.2,-2.4,1.4,2]]){shot(K,f,r,h);c+=(1-clear(N.x,N.y+1.1,N.z,K,.35))*k*2}
    shot(K,-60,4,17);c+=(1-clear(N.x,N.y+2.4,N.z,K,0,true))*2.2;if(c<best){best=c;N.b=q}}N.a=N.b;
  best=1e9;for(let i=0;i<20;i++){const q=i/20*PI*2;let c=0;for(let j=0;j<5;j++){orbit(K,q,j/4);c+=1-clear(N.mid.x,N.mid.y+1.6,N.mid.z,K,.5,true)}if(c<best){best=c;N.o=q}}
  act('fkneel',{leg:N.air?0:1,hl:.12});P.gl=false;for(const q of I.TRAIL)q.life=.4;ST.onFilm?.(true);ST.onNight?.(true);ST.cine=film;Object.assign(FLOCK,{k:0,out:0,tight:0,away:0,rim:1,fast:1,r:7,h:6});FLOCK.c.copy(N.mid);N.at=null;return true};
/* how much of the way from (x,y,z) to K is free, 0 to 1. Straw men count too, unless told otherwise */
const clear=(x,y,z,K,r,through)=>{const dx=K.x-x,dy=K.y-y,dz=K.z-z,D=hypot(dx,dy,dz);let c=min(D,castFar(x,y,z,dx/D,dy/D,dz/D,D));if(!through)for(const o of FOES){const t=((o.x-x)*dx+(o.z-z)*dz)/D;if(t<.1||t>D+1)continue;if(hypot(x+dx/D*t-o.x,z+dz/D*t-o.z)<(o.big?2.4:1)+r&&y+dy/D*t<o.y+o.h+.3)c=min(c,t)}return c/D};
const orbit=(K,q,k)=>{const a=q+k*(calm?.5:1.7),r=mix(12,9,k);return K.set(N.mid.x+sin(a)*r,N.mid.y+mix(5.6,3.2,k),N.mid.z+cos(a)*r)};
/* the ten or so cuts in the dark: he is gone and stands beside the next one */
const flash=i=>{const l=N.list,o=l.length?l[i%l.length]:null;let x,z,b;if(o){b=i*2.4+N.a;x=o.x+sin(b)*(o.r+.95);z=o.z+cos(b)*(o.r+.95);b+=PI}else{const q=N.a+i*2.4,r=2.6+1.6*(i%3);x=N.mid.x+sin(q)*r;z=N.mid.z+cos(q)*r;b=q+PI/2}
  v.set(P.x,P.y+1.1,P.z);const g=floorY(x,z,N.y+1,1);P.x=x;P.z=z;P.y=o?max(o.y+(o.big?[.4,2.2,1.2][i%3]:0),g):g;P.a=b;act(['fcut1','fcut2','fcut3'][i%3],{f:[5,5,7][i%3],hl:.001,leg:P.y>g+.2?0:1});
  /* the black way he came, and the cut */
  I.arc({o:V((v.x+x)/2,(v.y+P.y+1.1)/2,(v.z+z)/2),u:V(x-v.x,P.y+1.1-v.y,z-v.z).normalize(),w:V(0,1,0),r:max(.6,hypot(x-v.x,z-v.z)/2),a0:PI,a1:0,wid:.32,d:.42,c:I.TEAL,k:0});
  const cx=o?o.x:x+sin(b),cz=o?o.z:z+cos(b),cy=P.y+1.15,t=(i*1.9)%PI,fx=sin(b),fz=cos(b),rt=V(fz,0,-fx),u=rt.clone().multiplyScalar(cos(t)).add(v.set(0,sin(t),0)),n=rt.clone().multiplyScalar(-sin(t)).add(v.set(0,cos(t),0));I.arc({o:V(cx-fx*.5,cy,cz-fz*.5).addScaledVector(n,-3),u:n,w:u,r:3,a0:-.8,a1:.8,wid:o?.big?1.1:.62,d:.5,c:I.PALE});
  I.feathers(x,P.y+1.1,z,7,.7);if(o){struck(o,1.2,b,1.1,{y:cy});shake=max(shake,.08)}ST.onHit?.(1)};
const dreaming=dt=>{const t=F.t+=dt,D=I.DARK,G=I.GLOW;P.vy=P.v=0;P.swim=false;P.gr=!N.air;const A1=P.act;FLOCK.from.set(P.x,P.y,P.z);
  if(t<T_.hunt){P.x=N.x;P.y=N.y;P.z=N.z;P.a=turn(P.a,N.a,1-Math.exp(-dt*14))}
  D.f=ss(.15,1.25,t)*1.35;D.k=t<T_.rise?.985:mix(.985,.88,ss(T_.rise,T_.rise+.5,t));D.s=.42*ss(T_.rise+.1,T_.rise+.8,t);{const c=v.copy(t>T_.hunt&&t<T_.wait?N.mid:P);c.y+=1.4;c.project(cam);D.p.set(c.x*.5+.5,c.y*.5+.5)}
  if(t<T_.rise){if(A1.n==='fkneel')A1.f=min(29,A1.f+dt*24)}
  /* first shut, then two sparks that open */
  G.k=t<T_.eyes+.1?0:t<T_.cut?min(1,(t-T_.eyes-.1)*3.2)*(t<T_.eyes+.62&&t>T_.eyes+.52?.1:1):max(0,1-(t-T_.cut)*3);G.s=t<T_.rise?.036:.042;
  if(t>=T_.rise&&!N.said){N.said=true;act('frise',{f:4,hl:.1,leg:N.air?0:1});ST.onDeed?.('Night of a Thousand Ravens');ST.onHit?.(2);I.feathers(P.x,P.y+1,P.z,60,1.8)}
  if(A1.n==='frise'&&t<T_.hunt)A1.f=min(58,A1.f+dt*30);WINGS.W.show=t>T_.rise+.2&&t<T_.hunt;
  FLOCK.k=t<T_.rise?0:t<T_.cut+1.3?1:0;FLOCK.out=ss(T_.rise+.05,T_.rise+1.9,t)*1.02;FLOCK.tight=ss(T_.wait-.1,T_.cut-.1,t);FLOCK.fast=mix(1,1.7,ss(T_.hunt,T_.hunt+.6,t))*(calm?.35:1);FLOCK.away=ss(T_.cut+.02,T_.cut+1.25,t);
  if(t>=T_.hunt&&t<T_.wait){const n=(t-T_.hunt)/((T_.wait-T_.hunt)/(calm?6:11))|0;if(n>=N.n){N.n=n+1;flash(n)}P.act.f=min(P.act.f+dt*16,P.act.n==='fcut3'?14:11)}
  if(t>=T_.wait&&!N.at){N.at=true;I.feathers(P.x,P.y+1,P.z,12,1);const a=N.a+PI,r=N.list.length?0:0;P.x=N.x;P.z=N.z;P.y=N.y;P.a=N.a;act('ffinal',{f:0,hl:.001,leg:N.air?0:1});FLOCK.c.lerp(v.set(P.x-sin(P.a)*5,P.y,P.z-cos(P.a)*5),1)}
  if(t>=T_.wait&&t<T_.cut)P.act.f=min(18,(t-T_.wait)/(T_.cut-T_.wait-.02)*18);
  if(t>=T_.cut){P.act.f=min(74,P.act.f+dt*(P.act.f<24?34:P.act.f<50?24:32));
    if(!done){done=1;D.line=1;for(const o of N.list)if(!o.down)struck(o,8,atan2(o.x-P.x,o.z-P.z),2.4);for(let i=0;i<5;i++)I.arc({o:V(P.x,P.y+1.2,P.z),u:V(sin(P.a),.12,cos(P.a)),w:V(cos(P.a),0,-sin(P.a)),r:2.2+i*2.6,a0:-1.5,a1:1.5,wid:1.1+i*.3,d:.75,t:-i*.035});shake=calm?0:.3;ST.still=calm?0:.16;ST.onHit?.(3)}
    D.line=max(0,1-(t-T_.cut)*2.2);D.cut=ss(T_.cut+.1,T_.cut+.62,t)*1.05;G.mk=0;
    if(!calm&&t<T_.cut+1.2)for(let i=0;i<2;i++)I.bit(P.x+rnd(-7,7),P.y+rnd(3,8),P.z+rnd(-7,7),rnd(-1,1),rnd(-1,0),rnd(-1,1),{d:rnd(1.5,2.6),s:rnd(.07,.13),g:1.1,r:1.4})}
  else G.mk=t>T_.rise?ss(T_.rise,T_.rise+.7,t)*.97:0;
  if(t>=T_.end)wake()};
/* where the camera is, shot by shot. f ahead of him, r to his right, h above his feet */
const L=V(0,0,0),K=V(0,0,0);let fov=0;
const shot=(o,f,r,h)=>{const s=sin(N.a),c=cos(N.a);return o.set(N.x+s*f-c*r,N.y+h,N.z+c*f+s*r)};
const film=(cam,dt)=>{const t=F.t,E=(a,b)=>ss(a,b,t);let z=46;const back=K.copy(cam.position).clone(),bq=cam.quaternion.clone(),bf=cam.fov;
  if(t<T_.eyes){const k=E(0,T_.eyes);shot(K,mix(3.6,2.5,k),mix(1.7,.8,k),mix(1.1,.75,k));shot(L,0,0,mix(1.1,.78,k))}
  else if(t<T_.rise){const k=(t-T_.eyes)/(T_.rise-T_.eyes);z=mix(30,25,k);const h=MP[HEADI];shot(K,mix(1.9,1.65,k),.16,.86);v.set(P.x+(h.x*cos(P.a)+h.z*sin(P.a))*HS,P.y+h.y*HS,P.z+(h.z*cos(P.a)-h.x*sin(P.a))*HS);L.copy(v);L.y+=.09;K.y=L.y-.05}
  else if(t<T_.hunt){const k=E(T_.rise,T_.hunt+.3);shot(K,mix(3.2,9.5,k),mix(.4,-2.6,k),mix(.55,.75,k));shot(L,0,0,mix(1.3,2.7,k));z=50}
  else if(t<T_.wait){const k=(t-T_.hunt)/(T_.wait-T_.hunt);orbit(K,N.o,k);L.copy(N.mid);L.y+=1.5;z=52}
  else{const k=E(T_.wait,T_.cut),u=E(T_.cut,T_.end-.7);shot(K,mix(2.9,2.6,k)+u*2.4,mix(-1.5,-1.1,k)-u*2.6,mix(.95,.75,k)+u*1.0);shot(L,mix(0,.2,k)+u*1.2,0,mix(1.05,1,k)+u*.1);z=mix(42,37,k)+u*12}
  /* not through the ground, and not through walls */
  const o=t>=T_.hunt&&t<T_.wait?N.mid:v.set(N.x,N.y,N.z),ox=o.x,oy=o.y+1.3,oz=o.z,dx=K.x-ox,dy=K.y-oy,dz=K.z-oz,D=hypot(dx,dy,dz),c=castFar(ox,oy,oz,dx/D,dy/D,dz/D,D+.3);if(c<D+.3){const q=max(.8,c-.3)/D;K.set(ox+dx*q,oy+dy*q,oz+dz*q)}K.y=max(K.y,H(K.x,K.z)+.3,WATER(K.x,K.z)+.3);
  cam.position.copy(K);cam.lookAt(L);
  /* the moon stands behind him, seen from here, and hangs still once it is up */
  if(t<T_.rise+.02||!N.moon){N.moon=true;shot(I.GLOW.moon,-150,8,56);I.GLOW.ms=62}
  /* and back to where the game looks from */
  const e=E(T_.end-.7,T_.end);if(e>0){cam.position.lerp(back,e);cam.quaternion.slerp(bq,e);z=mix(z,fov||bf,e)}else if(t<.05)fov=bf;
  if(abs(cam.fov-z)>.01){cam.fov=z;cam.updateProjectionMatrix()}if(shake>.002&&!calm){cam.position.x+=(Math.random()-.5)*shake*.8;cam.position.y+=(Math.random()-.5)*shake*.8}};
const wake=()=>{F.on=null;F.held=false;F.hide=P.hide=false;P.act=null;N.moon=false;WINGS.W.show=false;ST.cine=null;Object.assign(I.DARK,{k:0,f:0,cut:0,line:0,s:0});I.GLOW.k=I.GLOW.mk=0;FLOCK.k=0;ST.onFilm?.(false);ST.onNight?.(false);if(N.fpv)setView(true);size();if(N.air)P.gr=false};

/* =============== WHAT THE REST OF THE GAME CALLS =============== */
const FN=[null,chain,step,storm,night];let last={mx:0,mz:0,m:0};
/* button i goes down. false when that is not possible now */
export const press=i=>{if(i===0){F.down=true;if(F.on){if(F.on==='cut'||F.on==='step'||F.on==='chain')want=true;return true}}else if(F.on==='night'){if(i===4)skip();return false}else if(F.held)return false;
  if(!able()||ST.open)return false;if(i&&(i===4?F.power<1:cd[i]>0)){ST.onNotYet?.(i);return false}if(P.gl&&i!==3&&i!==4)return false;
  if(W.SW.on)W.quit();if(F.on)stop();P.flip=0;P.charge=0;const{mx,mz,m}=last;went=0;F.burst=false;F.sheath=false;if(!i){cut(0,mx,mz,m);return true}FN[i](mx,mz,m);if(i<4)cd[i]=DEEDS[i].cool;return true};
/* the scene can be cut short once it has begun. What it does, it does */
const skip=()=>{if(F.t<1||F.t>T_.cut)return;for(const o of N.list)if(!o.down)struck(o,12,atan2(o.x-N.x,o.z-N.z),2.4);P.x=N.x;P.y=N.y;P.z=N.z;P.a=N.a;wake();I.feathers(P.x,P.y+1,P.z,30,1.3)};
export const release=i=>{if(i===0)F.down=false};
/* whatever he is doing ends, gently */
export const stop=()=>{if(!F.on)return;if(F.on==='night'){wake();return}if(P.act&&!P.turn&&!P.roll&&!P.sit&&!P.climb)P.act=null;F.on=null;F.held=false;if(F.hide)F.hide=P.hide=false;WINGS.W.show=false;for(const q of I.TRAIL)q.on=0;for(const o of prey)o.pull=null;for(const r of W.SW.ropes)if(!W.SW.on&&r.st!=='idle'&&r.st!=='back'){r.st='back';r.t=0}};
export const reset=()=>{stop();want=F.down=false;DART.length=0;LEFT.t=LEFT.d;for(const g of ghost)g.visible=false;LURE.on=null;I.clearInk();FLOCK.k=0;flock.visible=false;shake=0};
/* a jump breaks off the end of a blow, but not its beginning. true: the jump is swallowed */
export const hop=()=>{if(!F.on)return false;if(F.on==='night'){skip();return true}if(F.held)return true;if(F.on==='cut'&&P.act.f<COMBO[F.k].at[0])return true;if(F.on==='chain'&&F.st!=='end'&&F.st!=='reap')return true;stop();return false};
/* true while he moves by these rules but through the ordinary walking code */
export const steer=(dt,mx,mz,m)=>{last={mx,mz,m};if(P.gr)F.air=0;if(F.back>0){F.back-=dt;P.v=6;ST.mdir=P.a+PI;return true}if(!F.on||F.held)return false;if(P.roll||P.turn||!P.act){F.on=null;WINGS.W.show=false;for(const q of I.TRAIL)q.on=0;return false}
  if(F.on==='cut')cutting(dt,mx,mz,m);else if(F.on==='chain')chaining(dt,m);else if(F.on==='storm')storming(dt,m);else if(F.on==='step'){const f=P.act.f=min(30,P.act.f+dt*34);P.v=0;if(want||F.down&&f>16){stop();cut(0,mx,mz,m)}else if(f>=29.5||m>.3&&f>17)stop()}return true};
/* true while he is held. Something else that takes hold of him ends it (see quit) */
export const hold=dt=>{if(!F.held)return false;if(F.on==='night')dreaming(dt);else if(F.on==='step')stepping(dt);else if(F.on==='chain')flying(dt);return true};
const EYE=[V(-3.7,169.1,11.6),V(3.7,169.1,11.6)],HINV=BQ[HEADI].clone().invert();
export const after=dt=>{for(let i=1;i<4;i++)if(cd[i]>0&&(cd[i]=max(0,cd[i]-dt))===0)ST.onReady?.(i);if(ST.mode==='play'&&!ST.open)charge(dt/55);
  moveBlades(dt);for(const s of[0,1])I.draw(s,MIDB[s],TIP[s]);
  if(I.GLOW.k>0)for(const s of[0,1])I.GLOW.eyes[s].copy(EYE[s]).sub(BP[HEADI]).applyQuaternion(q.copy(MQ[HEADI]).multiply(HINV)).multiplyScalar(1.1).add(MP[HEADI]).applyMatrix4(root());
  darts(dt);moveGhost(dt);moveRavens(dt);I.moveInk(dt)};
export const view=cam=>{if(shake>.002){if(!calm&&!ST.cine&&!ST.FPV){cam.position.x+=(Math.random()-.5)*shake*.7;cam.position.y+=(Math.random()-.5)*shake*.7}shake*=.86}};
export const parts=()=>[...blades,...ghost,...I.inkParts,flock];
export const make=l=>{look=l;const paint=l.paint;const a=new T.InstancedMesh(BLADE[0],paint,2),b=new T.InstancedMesh(BLADE[1],inkM,2);b.instanceMatrix=a.instanceMatrix;a.castShadow=true;for(const m of[a,b]){m.frustumCulled=false;m.visible=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)}blades=[a,b];makeGhost();keep(...parts());I.warm(flock,...ghost)};
