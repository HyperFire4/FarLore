/* The Hanging City, home of Vayren. Built in steps so the loading screen can move */
/* first, so that the bundler keeps the first town's files in their proper order */
import '../world/index.js';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,reseed} from '../world/palette.js';
import * as T from 'three';
import {finishVars} from '../world/instancing.js';
import {finishBodies,finishLeaves} from '../world/collide.js';
import {begin,finish} from '../world/region.js';
import {finishFlocks} from '../forest/flock.js';
import {HANG as PLACES} from '../places.js';
import {moveFire} from '../world/fire.js';
import * as L from './land.js';
import * as RO from './rock.js';
import * as TO from './town.js';
import * as SK from './sky.js';
import * as MK from './market.js';
import * as CA from './cavern.js';
import * as DO from './docks.js';
import * as MO from './move.js';
import {LIGHTS} from './kit.js';
import {drawLight} from './light.js';
import {invite,moveFolk} from '../people/hang.js';

/* the storm never ends here. What changes is the light behind it: a dusk with a burning horizon, deep night, and a pale morning */
const TIMES=[
 {sun:'#ffc79a',sunI:1.5,sky:'#8a94b4',ground:'#5a4a5c',ambI:1.55,hatch:.40,ink:'#07070c',top:'#1d2636',low:'#566074',near:50,far:1500,sunY:16,disc:'#ff8a3c',night:1,gold:0,glow:1.1,ca:'#8089a0',cb:'#323b4e'},
 {sun:'#a9b8ee',sunI:1.1,sky:'#6674a4',ground:'#33304e',ambI:1.45,hatch:.42,ink:'#030409',top:'#0b1020',low:'#2c3650',near:40,far:1300,sunY:22,disc:'#5a4a86',night:1,gold:0,glow:1.25,ca:'#56618a',cb:'#1a2136'},
 {sun:'#e6eef8',sunI:1.9,sky:'#b0bccc',ground:'#6a6c74',ambI:1.65,hatch:.40,ink:'#0a0b10',top:'#4a586c',low:'#8c9aac',near:60,far:1700,sunY:24,disc:'#f4d8b0',night:.75,gold:0,glow:.9,ca:'#aab6c6',cb:'#5c697c'}];
const c=(r,g,b)=>new T.Color().setRGB(r,g,b);
const LOOK={pave1:c(.115,.120,.130),pave2:c(.075,.080,.092),rock1:c(.098,.104,.118),rock2:c(.058,.063,.076),ash:c(.02,.02,.02)};
const inCave=()=>P.y>L.HUB.floor-3&&P.y<L.HUB.floor+70&&hypot(P.x-L.HUB.x,P.z-L.HUB.z)<L.HUB.cave+6;
const name=()=>{const p=L.where(P.x,P.y,P.z);return p?.name??(inCave()?'The winch cavern':P.y>100?'Back of the mountain':P.y<-60?'Over the sea of storms':'The Hanging City')};
/* water that runs out of the rock and never reaches the ground: where the basins of the cavern empty, and over the edges */
const falls=()=>{for(const[x,z,w,a]of[[-66,-8,5,1],[30,-128,6,.4],[98,8,4,2.6],[-28,-150,8,.2],[150,-78,5,-1.2],[-150,92,7,2.2],[36,150,5,3.0],[-84,-206,9,.1],[120,120,6,3.9]]){const y=L.roofY(x,z);if(y!==null)SK.fall(x,y+5,z,a,w,-150,5)}for(const[z,w]of[[-66,2.6],[-26,2],[40,3]])SK.fall(-113.6,-3,z,1.57,w,-140,2.5)};
export const STEPS=[
 ['Waiting for thunder',()=>{reseed(808);begin({H:L.H,paved:L.paved,WATER:L.WATER});RO.mountain()}],['Waiting for thunder',()=>{RO.cavern();RO.crags()}],
 ['Driving rings into the rock',()=>{RO.green();RO.irons();RO.crystals()}],
 ['Drawing towers upside down',TO.designs],
 ['Hanging up the streets',()=>{TO.floors();TO.square();TO.railings()}],['Tying the bridges',()=>{TO.bridges();TO.towers()}],
 ['Opening the market',()=>{TO.houses();MK.market()}],['Winding up the winches',CA.cavern],['Mooring the airships',()=>{DO.docks();MK.arrival();MK.loft();MK.streets();MK.highDoors()}],
 ['Hanging up the houses',()=>{TO.crowd();TO.loose();RO.islands(TO.TOW)}],['Calling the gliders home',()=>{MO.makeLift();MO.makeFerry();MO.makeFlyers();MO.makeCloth();falls()}],
 ['Waking the citizens',invite],
 ['Letting the storm in',()=>{drawLight();SK.makeSky();SK.makeFires(TO.D.bowl.list.map(o=>({x:o.x,y:o.y-4*o.s-2.35*o.s,z:o.z,s:.9*o.s,h:1.25*o.s})));SK.makeShine(LIGHTS.filter(l=>l[3]>6).map(l=>[l[0],l[1],l[2],l[3]*.30,.20*l[5],l[4]]));finishFlocks();finishVars();finishBodies();finishLeaves()}],
 ['Opening the gate',()=>finish({id:'hang',title:'The Hanging City',land:{H:L.H,paved:L.paved,WATER:L.WATER},times:TIMES,look:LOOK,spots:PLACES,arrive:PLACES[0],
   letters:{at:[0,100,0,30],far:150,foot:20,s:3.7,from:[-6,7.5,-14],look:[-5.5,4.4,20],tall:{s:2.55,foot:20,from:[-1.6,6,-16],look:[-1.6,3.4,20]}},ground:()=>-420,name,lampI:7,portals:[{...L.PORTAL,to:'town'}],
   sight:2600,reach:62,cast:160,vault:true,mist:[1,1,1],mistY:-118,mistK:[20,0,-42,.0075],lava:()=>L.DROP,
   bound:p=>{p.x=min(620,max(-520,p.x));p.z=min(460,max(-620,p.z));p.y=min(360,p.y)},carry:dt=>{MO.carry(dt);SK.lift(dt)},offer:MO.offer,
   update:(dt,cp)=>{moveFire();MO.move(dt,cp);SK.moveSky(dt,inCave()?1:0);moveFolk(dt)}})]];
