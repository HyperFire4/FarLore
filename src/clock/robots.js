/* The helpers of the city: machines that carry, sweep and stroll. Porters roll on two wheels, tall walkers swing their legs, sweepers turn their brushes.
   Each part is one shape for all of them, so the whole crowd costs a handful of draw calls */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {S,mat,inkM,cam} from '../world/ink.js';
import {buildGeo} from '../world/instancing.js';
import {imesh,fwd} from '../world/kit.js';
import {tell} from '../people/life.js';
import {HELLO} from '../people/clocklines.js';
import {K,turn,gear,hose,bar,crate,limb,COPP,VERD,BRASS,BRASS2,BRASS3,IRON,IRON2,OXB,V,M4,put,box,cyl,PI,sin,cos,abs,min,max,hypot,atan2,rnd,rr,TAU} from './kit.js';
import {P_,ground,HALL,BRIDGES,TITAN,GAL} from './land.js';
import {arc,line} from '../people/clock.js';

const eye=(x,y,z,r=.07)=>{put(new T.CylinderGeometry(r*1.5,r*1.5,.07,12).rotateX(PI/2),BRASS3,K.brass,M4(x,y,z));put(new T.SphereGeometry(r,10,7),'#ffc860',K.glow,M4(x,y,z+.03))};
const SHAPES={
 porter:()=>{turn([[0,.5],[.30,.52],[.42,.66],[.46,1.0],[.42,1.36],[.30,1.48],[.16,1.52],[0,1.53]],16,COPP[0],K.brass);for(const y of[.70,1.30])put(new T.TorusGeometry(y<1?.435:.43,.028,5,22).rotateX(PI/2),BRASS3,K.brass,M4(0,y,0));cyl(IRON2,K.iron,0,1.58,0,.10,.12,.14,10);put(new T.SphereGeometry(.25,16,10),BRASS,K.brass,M4(0,1.82,0,[1.1,.92,1]));for(const s of[-1,1]){eye(s*.11,1.86,.22);hose(BRASS2,K.brass,[V(s*.44,1.24,0),V(s*.60,1.06,.10),V(s*.50,.94,.42),V(s*.34,.95,.58)],.055,9,7);put(new T.SphereGeometry(.10,9,7),IRON2,K.iron,M4(s*.45,1.25,0))}bar(V(-.13,1.70,.235),V(.13,1.70,.235),.035,IRON);cyl(IRON2,K.iron,-.16,2.08,-.06,.05,.04,.26,8);put(new T.CylinderGeometry(.13,.13,.05,14).rotateX(PI/2),'#f4ead0',0,M4(0,1.12,.45));bar(V(0,1.12,.49),V(.07,1.18,.49),.02,IRON);crate(0,.86,.62,.72,0);/* what it stands on */bar(V(-.5,.42,0),V(.5,.42,0),.12,IRON2);for(const s of[-1,1])bar(V(s*.2,.42,0),V(s*.2,.62,0),.1,IRON2);hose(IRON2,K.iron,[V(0,.5,-.3),V(0,.3,-.5),V(0,.16,-.52)],.04,6,6);put(new T.SphereGeometry(.12,9,7),IRON,K.iron,M4(0,.12,-.52))},
 walker:()=>{turn([[0,1.02],[.24,1.03],[.30,1.12],[.26,1.3],[.38,1.62],[.42,1.84],[.34,1.98],[.14,2.04],[0,2.05]],16,VERD[0],K.copper);put(new T.TorusGeometry(.275,.035,5,20).rotateX(PI/2),BRASS3,K.brass,M4(0,1.28,0));for(const x of[-.5,.5])put(new T.SphereGeometry(.14,11,8),BRASS2,K.brass,M4(x,1.86,0));put(new T.CylinderGeometry(.16,.16,.06,16).rotateX(PI/2),BRASS3,K.brass,M4(0,1.66,.37,[1,1,1],[-.12,0,0]));gear(.11,10,.04,IRON2,{m:M4(0,1.66,.42),sp:3});cyl(IRON2,K.iron,0,2.1,0,.08,.10,.14,9);turn([[0,2.14],[.19,2.15],[.24,2.26],[.23,2.44],[.15,2.56],[0,2.6]],14,BRASS,K.brass);for(const s of[-1,1])eye(s*.09,2.36,.215,.055);for(let i=-2;i<=2;i++)bar(V(i*.045,2.2,.215),V(i*.045,2.26,.225),.018,IRON);turn([[.30,2.52],[.31,2.55],[.19,2.57],[.18,2.82],[0,2.83]],14,'#33241b',K.plain)},
 sweeper:()=>{turn([[.5,.14],[.56,.2],[.55,.34],[.44,.52],[.22,.64],[0,.67]],18,COPP[1],K.brass);put(new T.TorusGeometry(.55,.04,5,24).rotateX(PI/2),BRASS3,K.brass,M4(0,.27,0));turn([[.1,.64],[.1,.74],[.15,.76],[.13,.88],[0,.92]],12,BRASS,K.brass);eye(0,.82,.12,.05);for(const s of[-1,1]){bar(V(s*.3,.3,.3),V(s*.42,.2,.56),.06,IRON2);cyl(IRON,K.iron,s*.3,.1,-.2,.1,.1,.12,10)}cyl(IRON2,K.iron,.2,.78,-.24,.035,.03,.4,7)},
 wheel:()=>{gear(.42,18,.10,IRON2,{sp:6,d:.03,rim:.07,k:K.iron,c2:BRASS3,m:M4(0,0,0,[1,1,1],[0,PI/2,0])})},
 leg:()=>{put(new T.SphereGeometry(.10,9,7),BRASS3,K.brass,M4(0,0,0));cyl(IRON2,K.iron,0,-.24,0,.055,.07,.46,8);put(new T.SphereGeometry(.085,9,7),BRASS3,K.brass,M4(0,-.48,.0));cyl(VERD[2],K.copper,0,-.72,0,.10,.07,.44,9);box(BRASS2,K.brass,0,-.985,.07,.19,.09,.38)},
 arm:()=>{cyl(IRON2,K.iron,0,-.22,0,.05,.06,.40,8);put(new T.SphereGeometry(.07,8,6),BRASS3,K.brass,M4(0,-.43,0));cyl(VERD[2],K.copper,0,-.63,.03,.08,.055,.36,8);for(const s of[-1,1])box(BRASS2,K.brass,s*.05,-.87,.05,.03,.14,.08)},
 /* on the back of everybody who wants to go on tomorrow */
 key:()=>{put(new T.CylinderGeometry(.035,.035,.3,8).rotateX(PI/2),BRASS2,K.brass,M4(0,0,-.13));for(const s of[-1,1])put(new T.TorusGeometry(.13,.035,6,16),BRASS3,K.brass,M4(s*.14,0,-.28))},
 brush:()=>{for(let i=0;i<8;i++){const a=i/8*TAU;bar(V(0,.10,0),V(sin(a)*.26,.02,cos(a)*.26),.045,i%2?'#c9a25a':'#a87f3c',0)}cyl(IRON2,K.iron,0,.12,0,.07,.07,.08,8)},
};
let SH={};const BOTS=[],FAR=120;
export const robots=()=>{BOTS.length=0;
 const add=(k,way,v,y)=>BOTS.push({k,way,i:rnd()*way.length|0,x:0,y:0,z:0,a:0,v:0,pace:v,ph:rnd()*9,roll:0,fix:y,size:k==='walker'?1.25:1,rest:0,talk:rr(0,20),set:{}});
 const{south:A,clock:C,station:G,ring:R,garden:E,boiler:B,foundry:F,turning:Q}=P_;
 for(const[p,r,w,l]of[[A,45,3.4,'pwsp'],[C,47,5,'wpspw'],[R,113,4.6,'pwsw'],[E,26,1.8,'sw'],[B,26,3,'pwp'],[F,27,3.2,'pwp'],[Q,50,4,'wsp']])[...l].forEach((k,i)=>{const n=k==='p'?'porter':k==='w'?'walker':'sweeper',o=(w-1.5)*(.3+.6*rnd()),a=i/l.length*TAU+rnd();add(n,n==='sweeper'?arc(p,a,a+1.6,r+w-1.5,r-w+1.5,0):i%2?arc(p,a,a+TAU*.94,r+o,r-o,0):arc(p,a+TAU*.94,a,r+o,r-o,0),n==='porter'?1.9:n==='walker'?1.25:.8)});
 add('porter',line(G.x-74,G.z,G.x+14,G.z,4.6),2);add('walker',line(G.x-74,G.z,G.x+14,G.z,3.7),1.25);add('sweeper',line(G.x-60,G.z,G.x-10,G.z,5.4),.8);
 for(let i=0;i<4;i++)add(i%2?'walker':'porter',line(HALL.x0+10+i*20,HALL.z+(i<2?11.6:-11.6),HALL.x0+100+i*17,HALL.z+(i<2?11.6:-11.6),.75),i%2?1.2:2);add('sweeper',line(HALL.x0+20,HALL.z+12.9,HALL.x0+150,HALL.z+12.9,.1),.8);
 for(const b of BRIDGES)if(b.w>5&&b.kind!=='stairs')add('porter',line(b.x0,b.z0,b.x1,b.z1,b.w-1.9),1.9);
 for(let i=0;i<3;i++)add(i===1?'walker':'porter',arc(R,i*2+.4,i*2+1.8,R.hole-4.8,R.hole-4.1,0),1.5,GAL);
 for(const b of BOTS){[b.x,b.z]=b.way[b.i];b.y=ground(b.x,b.z,b.fix??1e9);b.i=(b.i+1)%b.way.length;b.a=atan2(b.way[b.i][0]-b.x,b.way[b.i][1]-b.z)}
 const N=k=>BOTS.filter(b=>b.k===k).length,n={porter:N('porter'),walker:N('walker'),sweeper:N('sweeper')};Object.assign(n,{wheel:n.porter*2,leg:n.walker*2,arm:n.walker*2,key:n.porter+n.walker,brush:n.sweeper*2});
 SH={};for(const k in SHAPES){const[g,h]=buildGeo(SHAPES[k]),a=imesh(g,mat,n[k]),b=imesh(h,inkM,n[k]);b.instanceMatrix=a.instanceMatrix;a.frustumCulled=b.frustumCulled=false;a.castShadow=k.length>5;a.receiveShadow=true;SH[k]={a,b,n:0}}};
const m=new T.Matrix4,r=new T.Matrix4,e=new T.Euler,q=new T.Quaternion,one=V(1,1,1),p=V();
const lay=(k,base,x,y,z,rx,ry,rz)=>{const s=SH[k];r.compose(p.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),one).premultiply(base);r.toArray(s.a.instanceMatrix.array,16*s.n++)};
/* k: how fast the machine runs. At the strike they all raise their heads and hurry a little */
export const moveRobots=(dt,k=1)=>{for(const s in SH)SH[s].n=0;let near=1e9,who=null;const play=ST.mode==='play';
 for(const b of BOTS){const d=hypot(b.x-cam.position.x,b.z-cam.position.z,(b.y-cam.position.y)*1.5);if(d>FAR*1.6)continue;
  /* rolling along, slower in bends. They stop before whoever stands in their way */
  const w=b.way[b.i],dx=w[0]-b.x,dz=w[1]-b.z,l=hypot(dx,dz)||1,px=P.x-b.x,pz=P.z-b.z,pd=abs(P.y-b.y)<2.4?hypot(px,pz):99,ahead=px*sin(b.a)+pz*cos(b.a);if(l<.5)b.i=(b.i+1)%b.way.length;
  const to=atan2(dx,dz),o=atan2(sin(to-b.a),cos(to-b.a));b.a+=max(-2.2*dt,min(2.2*dt,o*min(1,dt*4)));const stop=pd<2.1&&ahead>.1,go=stop||abs(o)>1.1?0:b.pace*(1+.12*(k-1))*(1-.5*min(1,abs(o)));b.v+=(go-b.v)*min(1,dt*3.5);if(abs(o)>1.1)b.a+=Math.sign(o)*dt*.9;
  const s=b.v*dt;b.x+=sin(b.a)*s;b.z+=cos(b.a)*s;const g=ground(b.x,b.z,b.y+.6);if(g>b.y-3)b.y+=(g-b.y)*min(1,dt*12);b.ph+=s*(b.k==='walker'?3.1:1);b.roll+=s/.42;
  /* nobody walks through them */const R=b.k==='sweeper'?.75:.72;if(pd<R&&pd>.01&&!P.ride&&!P.gl){P.x+=px/pd*(R-pd);P.z+=pz/pd*(R-pd)}
  if(play&&pd<3.2&&pd<near){near=pd;who=b}
  if(d>FAR||(b.x-cam.position.x)*fwd.x+(b.z-cam.position.z)*fwd.z<-4)continue;
  const A=min(1,b.v/1),bob=b.k==='walker'?.035*abs(cos(b.ph))*A:b.k==='porter'?.012*sin(ST.time*23+b.ph):.008*sin(ST.time*31+b.ph);m.makeRotationFromEuler(e.set(b.k==='porter'?b.v*.045:0,b.a,b.k==='walker'?.035*sin(b.ph)*A:0,'YXZ'));e.order='XYZ';m.setPosition(b.x,b.y+.03+bob,b.z);lay(b.k,m,0,0,0,0,0,0);
  if(b.k==='porter'){for(const s of[-1,1])lay('wheel',m,s*.52,.42,0,b.roll,0,0);lay('key',m,0,1.05,-.44,0,0,ST.time*1.3+b.ph*.2)}
  else if(b.k==='walker'){for(const s of[-1,1]){const c=sin(b.ph+(s>0?0:PI));lay('leg',m,s*.17,1.03,0,-.46*c*A,0,0);lay('arm',m,s*.50,1.84,0,.36*c*A-.08,0,s*.07)}lay('key',m,0,1.62,-.36,0,0,ST.time*1.1+b.ph*.2)}
  else for(const s of[-1,1])lay('brush',m,s*.42,0,.56,0,ST.time*7*s*(.25+.75*A),0)}
 for(const k in SH){const{a,b,n}=SH[k];a.count=b.count=n;a.visible=n>0;/* lines only where one can see them */b.visible=n>0;a.instanceMatrix.needsUpdate=true}
 if(who&&(who.talk-=dt)<0){who.talk=22+rnd()*20;const l=HELLO.robot;tell.say?.(who,l[rnd()*l.length|0],3.4)}};
export const debugBots=()=>BOTS;
