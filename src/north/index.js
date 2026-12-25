/* Snowhaven, the Viking city of the north. Built in steps so the loading screen can move */
/* first, so that the bundler keeps the first town's files in their proper order */
import '../world/index.js';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,reseed} from '../world/palette.js';
import * as T from 'three';
import {finishVars} from '../world/instancing.js';
import {finishBodies,finishLeaves,prebuild} from '../world/collide.js';
import {begin,finish} from '../world/region.js';
import {finishFlocks} from '../forest/flock.js';
import {NORTH as PLACES} from '../places.js';
import * as L from './land.js';
import * as G from './ground.js';
import * as HO from './houses.js';
import * as CI from './civic.js';
import * as WA from './wall.js';
import * as SM from './smith.js';
import * as CL from './cliff.js';
import * as ME from './mead.js';
import * as BA from './barrow.js';
import * as GO from './gods.js';
import * as HB from './harbour.js';
import * as HA from './hall.js';
import * as SI from './sites.js';
import * as AI from './air.js';
import * as WO from './woods.js';
import * as RI from './ride.js';
import {chunk} from '../world/blocks.js';
import {at} from '../world/kit.js';
import {portalShape,portalDisc} from '../world/portal.js';
import {gate} from './civic.js';
import {moveFire} from '../world/fire.js';

/* clear winter days, long blue evenings with the first lights, and nights under the northern lights */
const TIMES=[
 {sun:'#fff3dc',sunI:2.55,sky:'#bcd8f8',ground:'#9fb4d2',ambI:1.45,hatch:.30,ink:'#0c1220',top:'#2f7fd0',low:'#cfe6f8',near:260,far:2450,sunY:20,disc:'#fff6cc',night:0,gold:0,glow:.25,ca:'#ffffff',cb:'#a8c4e4'},
 {sun:'#e4e9ff',sunI:1.5,sky:'#7aa6ea',ground:'#4f70b4',ambI:1.45,hatch:.36,ink:'#0a1020',top:'#274a94',low:'#9fb9e2',near:220,far:2300,sunY:13,disc:'#ffe2c4',night:.55,gold:0,glow:1,ca:'#c6cfe6',cb:'#7684b4'},
 {sun:'#a9c8ff',sunI:1.15,sky:'#5f86cc',ground:'#33477e',ambI:1.3,hatch:.40,ink:'#040816',top:'#0b1a46',low:'#33609c',near:200,far:2200,sunY:24,disc:'#eef4ff',night:1,gold:0,glow:1.2,ca:'#7f98c8',cb:'#3a4f86'}];
const c=(r,g,b)=>new T.Color().setRGB(r,g,b);
const LOOK={pave1:c(.40,.31,.23),pave2:c(.30,.235,.18),rock1:c(.27,.31,.38),rock2:c(.19,.225,.29),ash:c(.1,.1,.1)};
/* the way home stands at the back of the headland, so that whoever arrives sees the whole city before him */
export const PORTAL={x:-62,y:16.9,z:218,ry:PI};
const near=(x,z,r)=>hypot(P.x-x,P.z-z)<r;
const name=()=>{const{x,y,z}=P;if(RI.riding())return'The long sledge run';if(abs(x-L.GODS.x)<27&&z<L.GODS.z-4&&z>L.GODS.z-118&&y<L.GODS.y+20)return'Hall of the Gods';if(near(L.GODS.x,L.GODS.z+10,34))return'The doors of the gods';if(near(L.BARROW.x,L.BARROW.z,34))return AI.indoors()>.5?'The chamber of the old king':"The Old King's Barrow";if(near(L.MEAD.x,L.MEAD.z,L.MEAD.r))return'Inside the Mead Hall';if(near(L.MEAD.x,L.MEAD.z,19))return'The Mead Hall';if(abs(x-L.FIELD.x)<L.FIELD.hx+4&&abs(z-L.FIELD.z)<L.FIELD.hz+5)return'The Games Field';if(near(L.FORGE.x+4,L.FORGE.z+8,24))return'The Great Forge';if(near(-164,46,22))return'The Dragon Gate';if(abs(x-L.CLIFF.x)<L.CLIFF.hx+4&&z<-250&&z>-292)return'The Cliff Quarter';if(near(L.HALL.x,L.HALL.z,48)&&y>L.HALL.y-1)return AI.indoors()>.5?'Inside the Great Hall':'The Great Hall';if(near(L.CRAG.x,L.CRAG.z,24)&&y>L.CRAG.y-2)return y>L.CRAG.y+19?'Star room':AI.indoors()>.5?'Inside the Rune Library':'The Rune Library';
 if(near(L.TEMPLE.x,L.TEMPLE.z,34))return'The stave temple';if(near(L.STONES.x,L.STONES.z,28))return'The standing stones';if(near(L.TOWER.x,L.TOWER.z,26))return'The beacon tower';if(near(L.SPIRES[1].x,L.SPIRES[1].z,20)&&y>180)return"The ravens' perch";if(y>160&&x<150&&z<-505&&x<126)return'Bridges of rope';if(near(L.SKALD.x,L.SKALD.z,21))return"The skalds' stage";
 if(L.POOLS.some(o=>near(o[0],o[1],o[2]+12))||near(-398,-110,16))return'The hot springs';if(L.lakeE(x,z)<1.12)return'The frozen lake';if(near(L.LIGHT.x,L.LIGHT.z,34))return'The lighthouse';if(near(L.YARD.x,L.YARD.z,24))return'The shipyard';if(near(L.ARRIVE.x,L.ARRIVE.z,30))return"Traveller's headland";if(near(L.SQ.x,L.SQ.z,30))return'Winter market';
 if(L.fjord(x,z)>2)return y<2?'The fjord':'Longship harbour';if(L.onQuay(x)&&L.fjord(x,z)>-16&&z<100)return'Longship harbour';if(L.runD(x,z)[0]<8)return'The long sledge run';if(z<-270||y>70)return y>70?'The high paths':'Pine woods';if(hypot((x-L.TERR.x)/L.TERR.rx,(z-L.TERR.z)/L.TERR.rz)<1.05&&y>15)return'The terrace';if(z<-186)return'Upper town';if(x<-104)return x<-330?'Western farms':'Across the river';if(x>300)return'Eastern farms';return x>120?'Eastern quarter':'Old town'};
const ready=GO.gods.load();ready.catch(()=>{});
export const STEPS=[
 ['Raising the peaks',()=>{reseed(91);begin({H:L.H,paved:L.paved,WATER:L.WATER});L.fill(0,140)}],['Raising the peaks',()=>L.fill(140,280)],['Digging the fjord',()=>L.fill(280,415)],
 ['Letting it snow',()=>{G.drawGround();G.drawRoofs();G.drawMountains()}],['Freezing the lake',G.drawWater],
 ['Drawing the houses',HO.designs],['Opening the market',()=>{CI.market();CI.forge(-24,17,PI);CI.flights();CI.bridges()}],['Building the longships',()=>{HB.quay();HB.shipyard();HB.lighthouse()}],['Building the longships',HB.boats],
 ['Raising the great hall',HA.greatHall],['Filling the library',HA.library],
 ['Lighting the beacon',()=>{chunk(()=>at(PORTAL.x,PORTAL.y,PORTAL.z,PORTAL.ry,()=>{portalShape('#8f98a6','#6b7382','#7fe6ff','#f0b53a');gate()}),900);portalDisc(PORTAL.x,PORTAL.y,PORTAL.z,PORTAL.ry,'#1c4f9a','#7fd8ff','#f2fcff');SI.temple();SI.stones();SI.watch()}],['Warming the springs',()=>{SI.springs();SI.lake();SI.skalds();SI.markers()}],
 ['Lighting the great forge',SM.greatForge],['Filling the horns',ME.meadHall],['Lighting the games',ME.games],['Hanging houses on the cliff',CL.quarter],['Building the wall',WA.wall],['Waking the old king',BA.barrow],['Carving the gods',()=>ready.catch(()=>GO.gods.load())],['Carving the gods',GO.hall],
 ['Raising the town',()=>{HO.town();CI.fences();HO.streetLamps()}],['Stacking the firewood',HO.yards],
 ['Planting the pines',()=>{WO.plants()}],['Calling the reindeer',WO.beasts],
 ['Opening the way',()=>{CI.lightFires();AI.makeAir();RI.makeSledge();finishFlocks();finishVars();finishBodies();finishLeaves()}],
 ['Opening the way',()=>finish({id:'north',title:'Snowhaven',land:{H:L.H,paved:L.paved,WATER:L.WATER},times:TIMES,look:LOOK,spots:PLACES,arrive:PLACES[0],
   /* where the giant letters stand when the home screen is opened from here */letters:{at:[36,196,0,46],far:150,foot:20,s:3.7,from:[-6,7.5,-14],look:[-5.5,4.4,20],tall:{s:2.55,foot:20,from:[-1.6,6,-16],look:[-1.6,3.4,20]}},ground:CL.floor,name,lampI:6,portals:[{...PORTAL,to:'town'}],
  sight:3000,reach:90,cast:160,
  bound:p=>{p.x=min(610,max(-610,p.x));p.z=min(410,max(-730,p.z))},
  carry:dt=>{RI.moveSledge(dt);RI.slide(dt)},update:(dt,cp)=>{moveFire();AI.moveAir(dt);WO.moveBeasts(dt);HA.turnGlobe(ST.time);SM.turnWheel(ST.time);CL.moveLift(ST.time)}})]];
