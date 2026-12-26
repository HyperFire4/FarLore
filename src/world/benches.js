/* Benches in the streets, on the terraces of the great trees and at the sky harbour. The townspeople sit there, and so can the player */
import {PI,sin,cos,max} from './palette.js';
import {PZ,H,TREES,FH,CAN} from './land.js';
import {box} from './kit.js';
import {WD} from './blocks.js';
import {mkVar,place} from './instancing.js';
import {HB} from './landmarks.js';
import {HY} from './library.js';

const SEAT=.5,V1=mkVar(()=>{for(let i=0;i<3;i++)box(i%2?'#b87238':'#c9824a',3,0,SEAT-.04,-.17+i*.17,1.9,.08,.15);for(const y of[.72,.92])box('#c9824a',3,0,y,-.30,1.9,.14,.06,-.12);for(const s of[-.78,.78]){box(WD,3,s,.21,.12,.1,.46,.1);box(WD,3,s,.46,-.29,.1,1.0,.09,-.1);box(WD,3,s,.42,-.06,.08,.07,.44)}},()=>box('#c9824a',3,0,.42,0,1.9,.12,.5),26,95);
/* x, z, height, which way it looks */
export const BENCH=[];const put=(x,z,a,y=H(x,z))=>{BENCH.push({x,z,y,a});place(V1,x,y,z,a,1)};
/* two places on each: s is -1 or 1. Gives x, z and the height at which somebody sits */
export const seatOf=(b,s)=>{const u=s*.46,v=.09;return[b.x+u*cos(b.a)+v*sin(b.a),b.z-u*sin(b.a)+v*cos(b.a),b.y+SEAT-.498]};
/* 0 to 7: Lantern street and the upper street */
for(const[z,s]of[[-21.5,1],[-43.5,-1],[-54.5,1],[-76.5,-1],[-164,1],[-197,-1],[-274,1],[-307,-1]])put(s*5.1,z,-s*PI/2);
/* 8 to 11: round the market fountain */
for(const d of[45,135,-135,-45])put(sin(d*PI/180)*8.6,PZ+cos(d*PI/180)*8.6,(d+180)*PI/180);
/* 12 and 13: by the canal */
put(CAN.x+9.4,-104,-PI/2);put(CAN.x+9.4,-133,-PI/2);
/* 14 to 17: waiting for a ship */
put(HB.x-5.5,HB.z+3.9,PI,HY);put(HB.x-2.6,HB.z+3.9,PI,HY);put(HB.x-4,HB.z-4.1,0,HY);put(HB.x-1.2,HB.z-4.1,0,HY);
/* 18 on: four on each of the great trees, two a terrace, with a view */
export const VIEWS=[];for(const t of TREES)for(const k of[0,1])for(const d of k?[.9,3.9]:[2.2,5.4]){const a=t.ba+d;VIEWS.push({t,k,a,i:BENCH.length});put(t.x+cos(a)*43.7,t.z+sin(a)*43.7,PI/2-a,t.y+FH[k])}
