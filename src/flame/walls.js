/* The city wall: pale stone and gold along the far bank of the great lava river, from one side stream to the other.
   The river is its moat. The Sun Gate stands at the end of the great bridge, a smaller gate at the end of each side bridge.
   Bays and towers are a few designs set down many times, with a light copy for far away. A walk runs along the top, through every tower. */
import * as T from 'three';
import {PI,sin,cos,abs,V} from '../world/palette.js';
import {M4,put,box,lathe,tube,at,soft} from '../world/kit.js';
import {chunk,chunks} from '../world/blocks.js';
import {mkVar,place} from '../world/instancing.js';
import {obbs} from '../world/solids.js';
import {L1,WALL,RZ} from './land.js';
import {TAU,ST1,ST2,ST3,GOLD,GOLD2,COP,RED,CLAY,archG,archP,arcade,awin,tongue,steps,hanging} from './kit.js';
import {flame,lavaFall} from './nature.js';
import {rails} from './city.js';
import {longWall} from './ring.js';

const W=WALL.walk,GW='#f7b544',BRZ='#f3ab35';              /* height of the walk; golden water; bronze */
const leaf=(x,y,z,w,l,a,c=GOLD,d=.16)=>put(new T.OctahedronGeometry(1),c,10,M4(x-sin(a)*l/2,y+cos(a)*l/2,z,[w/2,l/2,d],[0,0,a]));
/* a golden sun with rays */
const sunE=(x,y,z,r,n=12)=>{for(let i=0;i<n;i++){const a=i/n*TAU;leaf(x-sin(a)*r*.5,y+cos(a)*r*.5,z,r*.3,r*(i%2?.75:1.05),a,i%2?GOLD2:GOLD,.1)}put(new T.CylinderGeometry(r*.62,r*.7,.3,16).rotateX(PI/2),GOLD,10,M4(x,y,z+.05));put(new T.CylinderGeometry(r*.4,r*.46,.2,14).rotateX(PI/2),GOLD2,10,M4(x,y,z+.25))};
/* a phoenix in relief: wings raised, long neck, trailing tail. About 5 wide and 7 high at s 1 */
const bird=(x,y,z,s)=>at(x,y,z,0,()=>{for(const e of[-1,1]){for(let i=0;i<9;i++){const t=i/8;leaf(e*(.22+1.2*t),.3+1.25*t*t+.15*t,.02*i,.42,1.15+1.25*sin(t*2.2),-e*(2.35-2.15*t),i%2?GOLD2:GOLD,.12)}for(let i=0;i<6;i++){const t=i/5;leaf(e*(.18+.95*t),.5+1.0*t*t+.1*t,.16,.34,.85,-e*(2.2-1.8*t),i%2?GOLD:GOLD2,.12)}tube(GOLD,10,[V(0,.35,.2),V(e*.6,.62,.22),V(e*1.15,1.15,.2),V(e*1.45,1.95,.1)],.17,.06,6,5)}
 for(let i=0;i<7;i++){const q=i-3;leaf(q*.05,-.55,.03*(i%2),.34,3.1-abs(q)*.42,PI-q*.2,i%2?GOLD2:GOLD,.12)}for(const q of[-1,0,1])leaf(q*.95,-3.05+abs(q)*.45,.1,.34,.5,PI-q*.3,COP,.12);
 put(new T.SphereGeometry(1,9,7),GOLD,10,M4(0,.05,.12,[.3,.75,.24]));tube(GOLD,10,[V(0,.5,.2),V(-.12,.95,.24),V(.02,1.35,.26),V(.12,1.55,.26)],.2,.12,6,6);put(new T.SphereGeometry(.2,7,6),GOLD,10,M4(.13,1.62,.26));put(new T.ConeGeometry(.09,.4,5).rotateZ(-PI/2-.25),COP,10,M4(.42,1.56,.28));for(const a of[.15,.55,.95])leaf(.08,1.72,.22,.13,.62,a,GOLD2,.08)},s);
const obelisk=(x,y,z,w,h)=>{box(ST2,0,x,y+w*.4,z,w*1.25,w*.8,w*1.25);put(new T.ConeGeometry(w*.62,h,4).rotateY(PI/4),ST1,0,M4(x,y+w*.8+h/2,z));put(new T.SphereGeometry(w*.2,6,5),GOLD,10,M4(x,y+w*.8+h,z))};
const goldWater=(x,y,z,r,n=18)=>soft(()=>put(new T.CylinderGeometry(r,r,.05,n),GW,14,M4(x,y,z)));
/* rounded merlons along x */
const merlons=(x,y,z,len,n,d=.55)=>{for(let i=0;i<n;i++)put(archG(len/n*.62,1.25,d,0,3),ST1,0,M4(x-len/2+(i+.5)*len/n,y,z-d/2))};

/* ---- one stretch of wall, 8 long. f 1: with a fountain, a banner and a parapet on the city side. 2: without the fountain. 3: the parapets only ---- */
const bay=f=>()=>{box(ST2,2,0,W/2-4,0,8,W+8,4.7);box(ST2,2,0,-3.6,0,8,9,6.9);
 for(const s of[0,PI])at(0,0,0,s,()=>arcade(ST1,0,.8,2.68,8,9.7,1,.7,{w:.64,h:8.1,pt:1,plain:1,seg:5}));
 box(ST3,0,0,W-.25,0,8,.5,7);put(new T.BoxGeometry(8,.12,6),ST1,11,M4(0,W+.03,0));
 box(GOLD,10,0,11.25,3.12,8,1.1,.2);for(let i=0;i<8;i++)leaf(-3.5+i,10.8,3.26,.62,.9,0,i%2?COP:GOLD2,.1);box(ST3,0,0,11.98,3.1,8,.26,.5);
 for(let i=0;i<8;i++)box(ST3,0,-3.5+i,10.35,3.12,.34,.6,.4);
 box(ST1,2,-4,5,3.05,1.2,10,.9);box(GOLD,10,-4,9.7,3.1,1.4,.35,1);
 box(ST1,2,0,W+.45,3.15,8,.9,.55);merlons(0,W+.88,3.15,8,5);if(f)box(ST1,2,0,W+.5,-3.2,8,1,.45);
 sunE(0,f?6.4:5.4,2.45,f?1.05:1.35);if(f&&f<3)hanging(-4,9.3,3.55,1.15,4.6);
 if(f===1){put(lathe([[2.5,-5],[2.5,.75],[2.3,.95],[2.02,.95],[1.95,.4],[0,.4]],16),ST1,2,M4(0,0,3.3));goldWater(0,.72,3.3,1.97,16);put(lathe([[.5,.3],[.34,.9],[.34,2],[1,2.35],[1.25,2.8],[1.1,2.8],[0,2.5]],12),ST2,0,M4(0,0,3.3));soft(()=>put(new T.CylinderGeometry(1.2,1.42,2,14,2,true),GW,6,M4(0,1.75,3.3)));put(lathe([[.2,2.5],[.16,3.6],[.55,3.8],[.62,4.05],[0,3.95]],9),ST1,0,M4(0,0,3.3));soft(()=>put(new T.CylinderGeometry(.6,.72,1.2,10,1,true),GW,6,M4(0,3.42,3.3)));tongue(0,3.95,3.2,.6,.9,.16,GOLD)}};
const bayLow=f=>()=>{box(ST1,2,0,W/2-4,0,8,W+8,6);for(const e of[-1,1])box(ST2,0,0,4,e*3.02,5,7.4,.1);box(GOLD,10,0,11.25,3.05,8,1.2,.3);box(ST1,0,0,W+.4,f?0:3.1,8,.9,f?6.8:.6);for(let i=0;i<4;i++)box(ST1,0,-3+i*2,W+1.3,3.1,1.2,1.1,.6);box(ST1,0,-4,5,3.1,1.2,10,.9);put(new T.CylinderGeometry(1.2,1.2,.2,8).rotateX(PI/2),GOLD,10,M4(0,f?6.4:5.4,3.1));if(f&&f<3)box(RED,0,-4,7,3.6,1.15,4.4,.1);if(f===1)box(GW,0,0,.6,4,4,1.2,3)};

/* ---- a tower with a room on the walk, a gallery, an open belfry and a great bowl of fire. w: width, m: room height, b: belfry height ---- */
const TOP=(m,b)=>W+m+1.1+b+1;
const bowl=(y,r,n)=>{put(lathe([[r*.55,0],[r*.35,r*.12],[r*.3,r*.3],[r*.8,r*.45],[r*1.25,r*.95],[r*1.3,r*1.1],[r*1.12,r*1.05],[0,r*.75]],n),BRZ,10,M4(0,y,0))};
const tower=(w,m,b,cross)=>()=>{/* cross: open to all four sides, for a corner */const a=w/2,top=W+m,o=TOP(m,b);box(ST1,2,0,W/2-4,0,w,W+8,w);box(ST2,2,0,-3.4,0,w+1.2,9.4,w+1.2);box(ST3,0,0,1.35,0,w+.7,.3,w+.7);box(ST3,0,0,W-.32,0,w+.6,.5,w+.6);put(new T.BoxGeometry(w-1.4,.12,w-1.4),ST1,11,M4(0,W-.02,0));
 for(const s of[-1,1])for(const q of[-1,1])box(ST2,2,s*(a-.35),W/2+.2,q*(a-.35),1.1,W-1.2,1.1);
 for(const s of cross?[]:[0,PI])at(0,0,0,s,()=>{arcade(ST1,0,W,a-.45,w,m,1,.9,{w:.36,h:m*.78,pt:1,plain:1});const g=w*.36;put(new T.ShapeGeometry(archP(new T.Shape(),0,g,m*.78,1),5),'#ffb13a',12,M4(0,W,a-.35));box(ST3,0,0,W+m*.36,a-.3,.16,m*.72,.2);box(ST3,0,0,W+m*.44,a-.3,g,.16,.2);
  const h={holes:archP(new T.Path(),0,g,m*.78,1)},S=archP(new T.Shape(),0,g+1,m*.78+.7,1);S.holes.push(h.holes);put(new T.ExtrudeGeometry(S,{depth:.3,bevelEnabled:false,curveSegments:5}),GOLD,10,M4(0,W,a));
  box(ST3,0,0,W+.1,a+.75,g+2.2,.35,1.5);box(ST1,0,0,W+1.1,a+1.35,g+2.2,.18,.24);for(let i=0;i<6;i++)box(ST1,0,(i-2.5)*(g+1.8)/5,W+.65,a+1.35,.2,.9,.2)});
 for(const s of cross?[-1,1,0,2]:[-1,1])at(0,0,0,s*PI/2,()=>arcade(ST1,0,W,a-.45,w,m,1,.9,{w:3/w,h:3.7,plain:1}));
 at(0,0,0,0,()=>bird(0,W*.42,a+.1,w*.17));
 box(ST3,0,0,top+.1,0,w+1,.5,w+1);box(ST1,2,0,top+.7,0,w+2,.8,w+2);for(let i=0;i<5;i++)for(const s of[-1,1]){box(ST3,0,(i-2)*w*.24,top-.35,s*(a+.35),.4,.8,.7);box(ST3,0,s*(a+.35),top-.35,(i-2)*w*.24,.7,.8,.4)}
 for(const r of[0,1,2,3])at(0,0,0,r*PI/2,()=>{box(ST1,0,0,top+2.05,a+.75,w+1.7,.2,.3);for(let i=0;i<8;i++)box(ST2,0,(i-3.5)*w*.14,top+1.55,a+.75,.24,.9,.24);const q=w*.76;arcade(ST1,0,top+1.1,q/2-.4,q,b,1,.8,{w:.52,h:b*.82,plain:1,seg:5});box(GOLD,10,0,top+1.1+b*.9,q/2+.05,q,.4,.2);obelisk(a*.76,o-.1,a*.76,.9,2.6)});
 box(ST3,0,0,o-.5,0,w*.9,.8,w*.9);box(ST1,2,0,o,0,w*.8,.4,w*.8);bowl(o+.2,w*.27,16)};
const towerLow=(w,m,b)=>()=>{const a=w/2,top=W+m,o=TOP(m,b);box(ST1,2,0,top/2-4,0,w,top+8,w);box(ST1,0,0,top+.8,0,w+2,1.5,w+2);for(const s of[1,-1]){box('#ffb13a',5,0,W+m*.38,s*a,w*.34,m*.7,.2);for(const q of[-1,1])box(ST1,0,s*w*.31,top+1.1+b/2,q*w*.31,w*.17,b,w*.17)}box(GOLD,10,0,W*.44,a,w*.55,w*.6,.2);box(ST3,0,0,o-.6,0,w*.86,1.4,w*.86);bowl(o+.2,w*.27,8);for(const s of[1,-1])for(const q of[-1,1])put(new T.ConeGeometry(.5,3,4),ST1,0,M4(s*a*.76,o+1.4,q*a*.76))};

/* ---- the gates at the side bridges, 16 long ---- */
const sideGate=()=>{box(ST3,0,0,W-.25,0,16,.5,7);put(new T.BoxGeometry(16,.12,6),ST1,11,M4(0,W+.03,0));for(const s of[-1,1])box(ST2,2,s*6.05,-3.6,0,3.9,9,6.9);
 arcade(ST1,0,0,0,16,W-.5,1,6,{w:.51,h:9.2,plain:1,seg:8});box(ST1,2,0,W+.45,3.15,16,.9,.55);box(ST1,2,0,W+.5,-3.2,16,1,.45);merlons(0,W+.88,3.15,16,10);
 for(const e of[0,PI])at(0,0,0,e,()=>{const S=archP(new T.Shape(),0,9.4,10,0);S.holes.push(archP(new T.Path(),0,8.16,9.2,0));put(new T.ExtrudeGeometry(S,{depth:.5,bevelEnabled:false,curveSegments:7}),GOLD,10,M4(0,0,2.9));box(GOLD,10,0,11.25,3.12,16,1.1,.2);for(let i=0;i<16;i++)leaf(-7.5+i,10.8,3.26,.62,.9,0,i%2?COP:GOLD2,.1);for(const s of[-1,1]){box(ST1,2,s*7.4,5,3.05,1.2,10,.9);sunE(s*6,8.2,3.1,.8);hanging(s*6,6.8,3.2,1.3,4.6)}});tongue(0,W+.9,3.3,2.6,3.8,.4,GOLD)};
const sideLow=()=>{arcade(ST1,0,0,0,16,W,1,6,{w:.51,h:9.2,plain:1,seg:3});for(const s of[-1,1])box(ST1,0,s*6.05,-3.6,0,3.9,9,6.6);box(GOLD,10,0,11.25,0,16,1.2,6.5);box(ST1,0,0,W+.6,0,16,1.2,6.8);tongue(0,W+.9,3.3,2.6,3.8,.4,GOLD);for(const s of[-1,1])box(RED,0,s*6,4.6,3.1,1.3,4.6,.2)};

/* ---- the Sun Gate, 34 long with its links; its two towers stand outside that ---- */
const gate=hi=>()=>{const D=6;                               /* half its depth */
 /* piers, passage and vault */
 for(const s of[-1,1]){box(ST1,2,s*6.8,W/2-4,0,4.4,W+8,D*2-1.6);box(ST2,2,s*6.8,-3.4,0,5.4,9.6,D*2+.8)}box(ST1,2,0,W-.5,0,9.4,1,D*2-1.6);
 for(const e of[0,PI])at(0,0,0,e,()=>{arcade(ST1,0,0,D-.5,18,W,1,1,{w:9.2/18,h:11,plain:1,seg:hi?10:4});
  if(hi){for(const[o,i,z,c,k]of[[11.6,9.9,.1,GOLD,10],[12.6,11.4,.02,ST3,0]]){const S=archP(new T.Shape(),0,o,o/2+6.4,0);S.holes.push(archP(new T.Path(),0,i,i/2+6.4,0));put(new T.ExtrudeGeometry(S,{depth:.45,bevelEnabled:false,curveSegments:9}),c,k,M4(0,0,D+z))}
   for(const s of[-1,1]){box(ST1,2,s*7.9,W/2,D+.35,2,W,1.1);box(GOLD,10,s*7.9,W*.52,D+.92,1.1,W*.72,.1);for(let i=0;i<7;i++)leaf(s*7.9,2.4+i*1.25,D+1,.75,1.15,0,i%2?COP:GOLD2,.12);box(GOLD,10,s*7.9,W-.7,D+.4,2.5,.8,1.4);box(GOLD,10,s*7.9,1.1,D+.4,2.5,.5,1.4);for(let i=0;i<3;i++)leaf(s*(5.2+i*.35),10+i*.6,D+.2,.5,1.5,s*(.9-i*.35),GOLD2,.12)}
   box(ST2,0,0,11.6,D+.5,1.5,2,1.2);leaf(0,10.9,D+1.15,.8,1.6,0,GOLD,.16)}
  else for(const s of[-1,1]){box(ST1,0,s*7.9,W/2,D+.35,2,W,1.1);box(GOLD,10,s*7.9,W*.52,D+.92,1.1,W*.72,.1)}
  /* the room above, open to both sides, and the gable with its sun */
  box(ST3,0,0,W-.1,D+.2,19.4,.55,1.2);if(hi){arcade(ST1,0,W,D-.55,18,5.4,5,.9,{w:.6,h:4.3,plain:1,seg:5});box(ST1,2,0,W+.55,D-.4,18,1,.4)}else{box(ST1,0,0,W+2.7,D-.55,18,5.4,.9);for(let i=0;i<5;i++)box('#ffb13a',5,(i-2)*3.6,W+2.3,D-.08,2,3.4,.1)}
  box(GOLD,10,0,W+5.9,D-.1,18.4,.9,.8);if(hi)for(let i=0;i<14;i++)leaf(-8.45+i*1.3,W+5.5,D+.34,.7,.8,0,i%2?COP:GOLD2,.1);
  const G=new T.Shape();G.moveTo(-9.6,0);G.lineTo(9.6,0);G.lineTo(0,5.6);put(new T.ExtrudeGeometry(G,{depth:.9,bevelEnabled:false}),ST1,0,M4(0,W+6.9,D-1.2));const g=new T.Shape();g.moveTo(-7,0);g.lineTo(7,0);g.lineTo(0,4.1);put(new T.ShapeGeometry(g),GOLD2,10,M4(0,W+7.4,D-.24));hi?sunE(0,W+8.95,D-.1,1.7,16):put(new T.CylinderGeometry(1.3,1.3,.4,10).rotateX(PI/2),GOLD,10,M4(0,W+8.95,D-.1));
  for(const s of[-1,1])put(new T.BoxGeometry(11.5,.5,1.7),ST3,0,M4(s*5,W+9.75,D-.6,[1,1,1],[0,0,-s*.528]));
  if(hi){box(ST3,0,0,W+6.75,D-.3,20.4,.45,2);for(const s of[-1,1])obelisk(s*9.3,W+7,D-.9,1.3,4.6)}
  /* links to the towers, with a golden phoenix panel */
  for(const s of[-1,1]){box(ST2,2,s*13,-3.6,1.3,8,9,4.6);box(ST1,2,s*13,W/2-4,0,8,W+8,6);if(hi){box(ST3,0,s*13,5.2,3.1,6.6,9,.3);box('#c9701c',10,s*13,5.2,3.2,5.8,8.2,.3);if(!e||1)bird(s*13,5.1,3.45,1.18);for(let i=0;i<3;i++)awin(s*(13+(i-1)*2.1),10,3.05,1.2,1.7,0,12,0,GOLD)}else box(GOLD,10,s*13,5.2,3.1,5.8,8.2,.3);box(ST3,0,s*13,W-.3,3.1,8,.5,.7);box(ST1,2,s*13,W+(e?.5:.45),3.15,8,e?1:.9,.5);if(hi&&!e)merlons(s*13,W+.88,3.15,8,5)}});
 put(new T.BoxGeometry(34,.12,6),ST1,11,M4(0,W+.03,0));box(ST1,2,0,W+5.75,0,18,.7,D*2-1);for(const s of[-1,1])at(0,0,0,s*PI/2,()=>arcade(ST1,0,W,8.6,D*2-.8,5.4,1,.8,{w:3/11.2,h:3.7,plain:1}));
 for(const s of[-1,1])put(new T.BoxGeometry(11.4,.35,D*2-2.6),CLAY[1],1,M4(s*4.95,W+9.75,0,[1,1,1],[0,0,-s*.528]));
 for(let i=0;i<(hi?5:1);i++)tongue(hi?(i-2)*1.1:0,W+12-abs(hi?i-2:0)*.55,D-.9,hi?1.5:3.4,hi?4.2-abs(i-2)*.9:4.4,.4,i%2?GOLD2:GOLD);
 /* golden doors, standing open */
 for(const s of[-1,1])at(s*4.5,0,2.4,s*1.22,()=>{const S=new T.Shape(),w=4.2;S.moveTo(0,0);S.lineTo(-s*w,0);S.lineTo(-s*w,10.4);S.quadraticCurveTo(-s*.4,10,0,6.2);put(new T.ExtrudeGeometry(S,{depth:.36,bevelEnabled:false,curveSegments:5}),GOLD2,10);if(hi)for(const f of[-.06,.42]){for(let i=0;i<7;i++){const a=(i-3)/3*1.35;leaf(-s*w+s*.1,5.4,f,.45,i%2?2.2:2.9,-s*(PI/2)+a*1,GOLD,.1)}for(const y of[1,3,8.4])box('#c4702c',10,-s*w/2,y,f,w*.96,.22,.12)}});
};

let BF,BP,TW,SG;const DIM=[9,8,5.4],BIG=[11,9.4,7];
export const cityWall=()=>{const z=WALL.z,y=L1;
 BF=mkVar(bay(1),bayLow(1),66,2600);BP=mkVar(bay(0),bayLow(0),66,2600);TW=mkVar(tower(...DIM),towerLow(...DIM),80,2600);SG=mkVar(sideGate,sideLow,80,2600);
 const TC=mkVar(tower(...DIM,1),towerLow(...DIM),80,2600),B2=mkVar(bay(2),bayLow(2),66,2600),B3=mkVar(bay(3),bayLow(3),66,2600);
 /* gate with its own towers */
 const both=hi=>()=>at(0,y,z,0,()=>{gate(hi)();for(const s of[-1,1])at(s*22.5,0,0,0,(hi?tower:towerLow)(...BIG))});chunk(both(true),2600);chunk(both(false),9001);const lo=chunks.pop();Object.assign(chunks.at(-1),{lo,swap:70});
 const fire=(x,d,s)=>{const[w,m,b]=d;flame(x,y+TOP(m,b)+w*.24,z,s)};
 for(const s of[-1,1]){fire(s*22.5,BIG,7);
  for(const t of WALL.towers){place(t>240?TC:TW,s*t,y,z,0,1);fire(s*t,DIM,4.6)}place(SG,s*118,y,z,0,1);
  let k=0;for(const[a,n]of WALL.runs)for(let i=0;i<n;i++,k++){const x=a+4+i*8,st=WALL.stairs.some(q=>abs(x-q)<1);const F=k%2===0&&!st;place(F?BF:BP,s*x,y,z,0,1);if(!F&&!st)rails(s*x-4,y+W+.08,z-3.1,s*x+4,y+W+.08,z-3.1)}
  /* stairs on the city side */
  for(const q of WALL.stairs){const x0=s*(q+23.4),x1=s*(q+3.4),zz=z-4.6;chunk(()=>{at(x0,y,zz,s*PI/2,()=>steps(0,0,0,2.5,40,{rise:W/40,run:.5,deep:1.4}));box(ST1,2,s*q,y+W/2-2,zz,6.8,W+4,2.5);put(new T.BoxGeometry(6.8,.1,2.6),ST1,11,M4(s*q,y+W+.04,zz))},420);
   rails(x0,y+.2,zz-1.2,x1,y+W,zz-1.2);rails(x1,y+W,zz-1.2,s*(q-3.4),y+W,zz-1.2);rails(s*(q-3.4),y+W,zz-1.2,s*(q-3.4),y+W,zz+1.2)}
  /* forecourt over the river, with falls of golden water into a basin */
  const f=RZ(s*28)-15.8,dp=f-z-4.6;chunk(()=>{const x=s*28;box(ST2,2,x,y-6,f-dp/2,21,12.1,dp);put(new T.BoxGeometry(21,.1,dp+.4),ST1,11,M4(x,y+.09,f-dp/2));for(let i=0;i<4;i++){const X=x+(i-1.5)*6.4;box(ST1,2,X,y-5.3,f+.4,1.8,12.8,1.8);box(ST3,0,X,y+1.2,f+.4,2.2,.4,2.2);tongue(X,y+1.4,f+.3,.9,1.5,.2,GOLD)}
   for(let i=0;i<3;i++){const X=x+(i-1)*6.4;box(ST3,0,X,y-.6,f+.5,3.8,.5,1.3);lavaFall(X,y-.3,f+.55,3.3,8.9,0,6,1.5)}
   box(ST2,2,x,-1.2,f+4,21.6,8,8.4);soft(()=>put(new T.BoxGeometry(20,.1,6.8),GW,14,M4(x,2.95,f+4)));for(const[a,b,c,d]of[[0,8,21.6,.8],[-10.4,4,.8,8.4],[10.4,4,.8,8.4]])box(ST1,0,x+a,3.1,f+b,c,1.1,d)},900);
  rails(s*18.2,y+.14,f-.8,s*38,y+.14,f-.8);rails(s*38,y+.14,f-.8,s*42,y,RZ(s*42)-20.6);
 }
 /* no homes or trees here. The street side stays free for the stairs */
 for(const s of[-1,1])obbs.push({x:s*126,z:z+2.6,c:1,s:0,hx:127,hz:9.4,top:60,bot:-99,R:128,hard:0});obbs.push({x:0,z,c:1,s:0,hx:34,hz:19,top:60,bot:-99,R:40,hard:0});
 longWall({TW,SG,BP,B2,B3},(x,Y,Z,k)=>{const[w,m,b]=DIM;flame(x,Y+(TOP(m,b)+w*.24)*k,Z,4.6*k)})};
