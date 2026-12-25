/* The Water Kingdom, a city under domes of light on the floor of the sea. Built in steps so the loading screen can move */
/* first, so that the bundler keeps the first town's files in their proper order */
import '../world/index.js';
import {ST,P} from '../world/state.js';
import {PI,abs,min,max,hypot,reseed} from '../world/palette.js';
import * as T from 'three';
import {finishVars} from '../world/instancing.js';
import {finishBodies,finishLeaves,prebuild} from '../world/collide.js';
import {begin,finish} from '../world/region.js';
import {finishFlocks} from '../forest/flock.js';
import {U} from '../world/ink.js';
import {WATER as PLACES} from '../places.js';
import * as L from './land.js';
import * as B from './base.js';
import {gate} from './gate.js';
import {design} from './parts.js';
import * as CI from './city.js';
import {drawRails,moveTrains,leaveTrain,stepOut,trainName} from './rails.js';
import {reefDesign,grow} from './reef.js';
import {sights,moveSights} from './sights.js';
import {flow,drawWays} from './ways.js';
import {makeLife,moveLife} from './life.js';
import * as PA from './palace.js';
import {drawSea,moveSea} from './deep.js';

/* clear blue days with sun shafts, violet evenings, and nights full of lights */
const TIMES=[
 {sun:'#fff4e6',sunI:2.5,sky:'#a9e6f4',ground:'#5f8fa6',ambI:1.35,hatch:.35,ink:'#06202e',top:'#2cc4dc',low:'#0f6f9e',near:100,far:1050,sunY:30,disc:'#e8fff4',night:0,gold:0,glow:.55,ca:'#bff6ff',cb:'#06304f'},
 {sun:'#ffd9c8',sunI:1.75,sky:'#a79be6',ground:'#4a5a92',ambI:1.25,hatch:.45,ink:'#0b1030',top:'#7a6ae0',low:'#2b3f94',near:100,far:950,sunY:20,disc:'#ffc4b8',night:.45,gold:0,glow:.95,ca:'#d8c0ff',cb:'#10153f'},
 {sun:'#9fd4ff',sunI:.95,sky:'#5f9fd0',ground:'#1f3f6a',ambI:1.4,hatch:.45,ink:'#020814',top:'#0d5a94',low:'#07305f',near:100,far:950,sunY:26,disc:'#9fe0ff',night:1,gold:0,glow:1.25,ca:'#4fb0e0',cb:'#020a1e'}];
const c=(r,g,b)=>new T.Color().setRGB(r,g,b);
const LOOK={pave1:c(.62,.60,.52),pave2:c(.52,.52,.48),rock1:c(.13,.20,.30),rock2:c(.085,.135,.225),ash:c(.1,.1,.1)};
const near=(x,z,r)=>hypot(P.x-x,P.z-z)<r;
const name=()=>{const d=L.domeAt(P.x,P.z);if(d&&L.inside(d,P.x,P.y,P.z)>0){if(d.id==='crown'){const q=hypot(P.x,P.z);if(q<74&&P.y>19&&P.y<40)return'Heart of the palace';if(q<90&&P.y>24)return P.y>205?'Crown of the palace':'Shell gallery'}return d.name}if(L.inHall(P.x,P.y+1,P.z))return'Hall of the first light';if(near(0,L.TERR.z,L.TERR.r+10)&&P.y<80)return'Gate of the tides';if(d)return'Above the '+d.name[0].toLowerCase()+d.name.slice(1);return P.y<-150?'In the dark clefts':P.y>430?'Under the waves':'Open sea'};
const ready=PA.stone.load();ready.catch(()=>{});
export const STEPS=[
 ['Going down into the blue',()=>{reseed(61);begin({H:L.H,paved:L.paved,WATER:L.WATER});L.fill(0,260)}],['Going down into the blue',()=>L.fill(260,521)],
 ['Laying out the sea floor',()=>{B.drawFloor();B.drawPaving()}],
 ['Raising the domes of light',()=>{B.drawDomes();drawSea()}],
 ['Waking the statues',()=>ready.catch(()=>PA.stone.load())],['Planning the streets',()=>{reseed(64);design();reefDesign()}],['Lighting the hall',()=>{reseed(63);gate()}],['Building the city',()=>{reseed(65);CI.crown()}],['Building the city',()=>{reseed(66);CI.quarters()}],['Building the city',()=>{reseed(68);sights()}],['Planting the reef',()=>{reseed(69);grow()}],['Laying the tunnels',()=>{reseed(67);drawRails()}],['Calling the whales',()=>{reseed(70);drawWays();makeLife()}],['Winding up the palace',()=>{reseed(62);PA.palace();PA.statues()}],
 ['Opening the gate',()=>{finishFlocks();finishVars();finishBodies();finishLeaves()}],
 ['Opening the gate',()=>finish({id:'water',title:'Water Kingdom',land:{H:L.H,paved:L.paved,WATER:L.WATER},times:TIMES,look:LOOK,spots:PLACES,arrive:PLACES[0],ground:(x,z)=>L.H(x,z),name,lampI:0,portals:[{...L.PORTAL,to:'town'}],
  letters:{at:[0,590,0,88],swim:true,far:150,foot:62,s:3.7,from:[-6,7.5,-14],look:[-5.5,5.4,20],tall:{s:2.55,foot:62,from:[-1.6,6,-16],look:[-1.6,4.4,20]}},
  sight:3200,reach:100,cast:200,bloom:1,ceil:L.TOPY-24,sea:L.sea,onSkin:B.onSkin,
  bound:p=>{const q=hypot(p.x,p.z);if(q>1330){p.x*=1330/q;p.z*=1330/q}},
  flow,ride:(dt,m)=>{stepOut(m);return true},rideName:trainName,leave:leaveTrain,carry:(dt,cp)=>moveTrains(dt,cp),
  update:(dt,cp)=>{B.moveBase(cp);moveSea(dt,cp);PA.movePalace(dt);moveSights();moveLife(dt,cp)}})],
 ['Opening the gate',()=>prebuild(9000)]];
