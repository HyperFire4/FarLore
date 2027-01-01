/* The Clockwork City, the city that is one machine. Built in steps so the loading screen can move */
/* first, so that the bundler keeps the first town's files in their proper order */
import '../world/index.js';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,reseed} from '../world/palette.js';
import * as T from 'three';
import {finishVars} from '../world/instancing.js';
import {finishBodies,finishLeaves} from '../world/collide.js';
import {warp} from '../world/walk.js';
import {begin,finish} from '../world/region.js';
import {finishFlocks} from '../forest/flock.js';
import {CLOCK as PLACES} from '../places.js';
import * as L from './land.js';
import * as G from './ground.js';
import * as TO from './town.js';
import * as SK from './sky.js';
import * as TW from './tower.js';
import * as STA from './station.js';
import * as MV from './moving.js';
import * as RL from './rails.js';
import * as TI from './titan.js';
import * as W from './works.js';
import * as MA from './machine.js';
import {portalDisc} from '../world/portal.js';
import {drawLight} from './light.js';
import * as RO from './robots.js';
import {invite,moveFolk} from '../people/clock.js';

/* late sun through the smoke, a hazy forenoon, and the night with all lamps lit */
const TIMES=[
 {sun:'#ffd9a0',sunI:2.5,sky:'#e8b98a',ground:'#8a6450',ambI:1.45,hatch:.40,ink:'#140a06',top:'#8f7a78',low:'#dca873',near:50,far:1500,sunY:26,disc:'#ffe2a4',night:.12,gold:.5,glow:.62,ca:'#f6cf9c',cb:'#a87f6c'},
 {sun:'#fff0d4',sunI:2.7,sky:'#c4cfd2',ground:'#8d7f6c',ambI:1.5,hatch:.42,ink:'#120c08',top:'#6f93a4',low:'#d3cdb4',near:60,far:1800,sunY:44,disc:'#fff6dc',night:0,gold:0,glow:.35,ca:'#f6efdc',cb:'#a9b0ac'},
 {sun:'#a8b6e0',sunI:.95,sky:'#6a6c92',ground:'#4a3c3a',ambI:1.15,hatch:.36,ink:'#05040a',top:'#12162c',low:'#4a4250',near:40,far:1250,sunY:30,disc:'#f4ead4',night:1,gold:0,glow:1.25,ca:'#7c7488',cb:'#2c2a3e'}];
const c=(r,g,b)=>new T.Color().setRGB(r,g,b);
const LOOK={pave1:c(.30,.24,.18),pave2:c(.18,.14,.11),rock1:c(.20,.16,.13),rock2:c(.12,.10,.08),ash:c(.02,.02,.02)};
/* whoever falls into the steam is carried up again, to where he last stood firmly */
const safe={x:0,y:34,z:313,t:0};const rescue=()=>{if(P.y<L.GAL-55&&!P.gl||P.y<-175){P.x=safe.x;P.y=safe.y+.3;P.z=safe.z;P.vy=0;P.v=0;if(P.gl)P.gl=false;return}
 if(P.gr&&!P.ride&&!MV.ACT.some(o=>o.on)&&ST.time-safe.t>.6){const g=L.ground(P.x,P.z,P.y);if(abs(g-P.y)<.3&&[[2,0],[-2,0],[0,2],[0,-2]].every(([a,b])=>abs(L.ground(P.x+a,P.z+b,P.y)-P.y)<1)){safe.x=P.x;safe.y=P.y;safe.z=P.z;safe.t=ST.time}}};
const name=()=>{const{x,y,z}=P,t=RL.trainName();if(t)return t;if(MA.onShip())return'The round trip airship';const d=hypot(x-L.TOWER.x,z-L.TOWER.z);if(d<22&&y>L.TOWER.room-3)return'The clock chamber';if(d<L.HEART.r&&y<L.HEART.y+8)return'The heart engine';if(d<20&&y>10)return'The Great Clock';if(L.inHall(x,z)&&y<40)return x>400?'City line platform':'Grand Steam Station';if(hypot(x-L.TITAN.x,z-L.TITAN.z)<96)return y<L.GAL+6?'Gallery of the deep':'The sleeping titan';if(x<-444)return'Titan Halt';return L.plateAt(x,z,y)?.name??'Clockwork City'};
export const STEPS=[
 ['Winding the great spring',()=>{reseed(717);begin({H:L.H,paved:L.paved,WATER:L.WATER});MV.ACT.length=0;G.wheels()}],
 ['Drawing the houses',TO.designs],['Hammering the railings',()=>{G.rails();TO.reserve();G.edges();G.bridges();G.ringTop()}],['Raising the great clock',TW.tower],['Building the station',STA.station],
 ['Building the titan',()=>{TI.titan();TI.parts()}],['Laying the rails',()=>{RL.viaduct();RL.trains()}],['Planting brass flowers',()=>{W.market();W.garden();W.terrace();W.docks()}],['Heating the heart',()=>{W.quarter();W.heart();MA.airships();MA.lever(TW.leverArm)}],['Filling the streets',TO.rows],['Lighting the lamps',TO.streets],['Setting the hands',TW.parts],
 ['Stoking the boilers',()=>{MV.wheelsReady();drawLight();SK.makeSky();SK.makeSmoke([...TO.SMOKES.map(s=>[...s.slice(0,3),.9]),...TO.STEAM.map(s=>[...s,1])]);SK.makeShine(TO.LIGHTS.filter(l=>l[3]>6).map(l=>[l[0],l[1],l[2],l[3]*.26,.20*l[5],l[4]]));MA.flock();portalDisc(L.PORTAL.x,L.PORTAL.y,L.PORTAL.z,L.PORTAL.ry,'#7a3a10','#ffb44a','#fff0c8');finishFlocks();finishVars();TO.tighten();finishBodies();finishLeaves()}],
 ['Winding up the helpers',()=>RO.robots()],['Waking the citizens',invite],
 ['Opening the gate',()=>finish({id:'clock',title:'Clockwork City',land:{H:L.H,paved:L.paved,WATER:L.WATER},times:TIMES,look:LOOK,spots:PLACES,arrive:PLACES[0],
   letters:{at:[0,313,0,34],far:150,foot:20,s:3.7,from:[-6,7.5,-14],look:[-5.5,4.4,20],tall:{s:2.55,foot:20,from:[-1.6,6,-16],look:[-1.6,3.4,20]}},ground:L.ground,name,lampI:7,portals:[{...L.PORTAL,to:'town'}],
   sight:2600,reach:62,cast:160,vault:true,mist:[1,1,1],mistY:-34,mistK:[14,0,-24,.0042],
   bound:p=>{p.x=min(700,max(-700,p.x));p.z=min(500,max(-600,p.z))},
   carry:dt=>{MA.run(dt);rescue()},
   offer:()=>P.gl||P.ride?null:RL.trainOffer()??MA.liftOffer()??MA.leverOffer()??MA.shipOffer(),
   update:dt=>{SK.moveSky(dt,MA.M.burst);RO.moveRobots(dt,MA.M.speed);moveFolk(dt)}})]];
