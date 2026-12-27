/* Benches in the streets, on the terraces of the great trees and at the sky harbour. The townspeople sit there, and so can the player */
import {PI,sin,cos,max} from './palette.js';
import {PZ,H,TREES,SW,FH,CAN,adiff} from './land.js';
import {box} from './kit.js';
import {WD} from './blocks.js';
import {mkVar,place} from './instancing.js';
import {HB} from './landmarks.js';
import {HY} from './library.js';

/* two solid sides joined by a seat, an apron below it and a back: nothing to look through, and nobody sinks into it */
const SEAT=.5,V1=mkVar(()=>{for(let i=0;i<3;i++)box(i%2?'#b87238':'#c9824a',3,0,SEAT-.04,-.16+i*.185,1.86,.08,.18);box('#8a5a34',3,0,SEAT-.17,.02,1.8,.2,.46);
 for(const y of[.70,.93])box('#c9824a',3,0,y,-.30-(y-.7)*.14,1.86,.19,.07,0,-.12);box(WD,3,0,.17,-.02,1.8,.09,.12);
 for(const s of[-.93,.93]){box(WD,3,s,.23,.19,.11,.5,.12);box(WD,3,s,.52,-.29,.11,1.12,.12,0,-.10);box(WD,3,s,.40,-.04,.10,.14,.5);box(WD,3,s,.74,-.02,.13,.07,.60);box(WD,3,s,.61,.2,.09,.26,.09);box(WD,3,s,.04,-.02,.15,.08,.62)}},()=>{box('#c9824a',3,0,.32,.02,1.95,.44,.5);box('#c9824a',3,0,.82,-.31,1.95,.4,.1)},26,95);
/* x, z, height, which way it looks */
export const BENCH=[];const put=(x,z,a,y=H(x,z))=>{BENCH.push({x,z,y,a});place(V1,x,y,z,a,1)};
/* two places on each: s is -1 or 1. Gives x, z and the height at which somebody sits */
export const seatOf=(b,s)=>{const u=s*.46,v=.15;return[b.x+u*cos(b.a)+v*sin(b.a),b.z-u*sin(b.a)+v*cos(b.a),b.y+SEAT-.498]};
/* 0 to 7: Lantern street and the upper street */
for(const[z,s]of[[-21.5,1],[-43.5,-1],[-54.5,1],[-76.5,-1],[-164,1],[-197,-1],[-274,1],[-307,-1]])put(s*5.1,z,-s*PI/2);
/* 8 to 11: on the market square, in one ring with the stalls: each stands in the middle between two of them and looks at the fountain */
for(const a of[.8,PI-.79,-PI+.79,-.8])put(cos(a)*13.3,PZ+sin(a)*13.3,-PI/2-a);
/* 12 and 13: by the canal */
put(CAN.x+9.4,-104,-PI/2);put(CAN.x+9.4,-133,-PI/2);
/* 14 to 17: waiting for a ship */
put(HB.x-5.5,HB.z+3.9,PI,HY);put(HB.x-2.6,HB.z+3.9,PI,HY);put(HB.x-4,HB.z-4.1,0,HY);put(HB.x-1.2,HB.z-4.1,0,HY);
/* 18 on: four on each of the great trees, two a terrace, with a view */
const TAKEN=new Map;
/* a free stretch of railing on terrace k of a tree, as near to angle a as can be: clear of bridges, ramps and water channels and of whoever got a place before.
   lo, hi: how much room it needs to either side */
export const quiet=(t,k,a,lo=.045,hi=lo)=>{const key=t.k+k,d=t.dir,busy=TAKEN.get(key)??[...t.br[k].map(q=>[q,.125]),...(k?[[t.a1+d*(SW[1]+.075),.17]]:[[t.a0+d*(SW[0]+.075),.17],[t.a1-d*.075,.17],/* where the upper ramp still hides the view */[t.a1+d*.25,.25]]),...t.falls.filter(f=>max(f[2]-FH[k],FH[k]-f[2])<3).map(f=>[f[0],(f[1]/2+2.6)/44])];TAKEN.set(key,busy);
 for(let i=0;i<160;i++){const c=a+(i%2?1:-1)*Math.ceil(i/2)*.03;if(busy.every(([q,w])=>{const u=adiff(q,c);return u-w>hi||u+w<-lo})){busy.push([c+(hi-lo)/2,(hi+lo)/2]);return c}}return a};
export const VIEWS=[];for(const t of TREES)for(const k of[0,1])for(const d of k?[.9,3.9]:[2.2,5.4]){const a=quiet(t,k,t.ba+d,.05,.11);VIEWS.push({t,k,a,i:BENCH.length});put(t.x+cos(a)*43.7,t.z+sin(a)*43.7,PI/2-a,t.y+FH[k])}
