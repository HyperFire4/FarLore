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
import {WATER as PLACES,REGIONS} from '../places.js';
import * as L from './land.js';
import * as B from './base.js';
import {gate} from './gate.js';
import {design} from './parts.js';
import * as CI from './city.js';
import {inTube,drawRails,moveTrains,leaveTrain,trainName,trainOffer,trainScene} from './rails.js';
import {moveShips,shipOffer,shipName,shipScene,leaveShip} from './tour.js';
import {follow} from './film.js';
import {reefDesign,grow} from './reef.js';
import {sights,moveSights} from './sights.js';
import {seabedDesign,seabed} from './seabed.js';
import {TAKEN,LIT} from './taken.js';
import {VENTS} from './fauna.js';
import {port,movePort} from './port.js';
import {reactor,moveReactor} from './reactor.js';
import {arena,moveArena} from './arena.js';
import {flow as current,drawWays} from './ways.js';
import {makeLife,moveLife} from './life.js';
import * as PA from './palace.js';
import {drawSea,moveSea} from './deep.js';
import {drawLight} from './light.js';

/* clear blue days with sun shafts, violet evenings, and nights full of lights */
const TIMES=[
 {sun:'#fff0d8',sunI:2.55,sky:'#8fd6ee',ground:'#6a86a0',ambI:1.05,hatch:.32,ink:'#06202e',top:'#2cc4dc',low:'#0f6f9e',near:100,far:1050,sunY:27,disc:'#e8fff4',night:0,gold:0,glow:.55,ca:'#bff6ff',cb:'#06304f'},
 {sun:'#ffb48c',sunI:1.95,sky:'#8d7ee0',ground:'#5a3f86',ambI:.92,hatch:.40,ink:'#0b1030',top:'#8a62e0',low:'#33348c',near:100,far:950,sunY:15,disc:'#ffb49c',night:.45,gold:0,glow:.98,ca:'#d8c0ff',cb:'#10153f'},
 {sun:'#86bcff',sunI:.62,sky:'#4478c0',ground:'#182a60',ambI:.74,hatch:.38,ink:'#01050f',top:'#0a3f7c',low:'#052247',near:100,far:950,sunY:26,disc:'#9fe0ff',night:1,gold:0,glow:1.25,ca:'#4fb0e0',cb:'#010714'}];
const c=(r,g,b)=>new T.Color().setRGB(r,g,b);
const LOOK={pave1:c(.62,.60,.52),pave2:c(.52,.52,.48),rock1:c(.13,.20,.30),rock2:c(.085,.135,.225),ash:c(.1,.1,.1)};
const near=(x,z,r)=>hypot(P.x-x,P.z-z)<r;
const name=()=>{const d=L.domeAt(P.x,P.z);if(d&&L.inside(d,P.x,P.y,P.z)>0){if(d.id==='crown'){const q=hypot(P.x,P.z);if(q<74&&P.y>19&&P.y<40)return'Heart of the palace';if(q<90&&P.y>24)return P.y>205?'Crown of the palace':'Shell gallery'}return d.name}if(L.inHall(P.x,P.y+1,P.z))return'Hall of the first light';if(near(0,L.TERR.z,L.TERR.r+10)&&P.y<80)return'Gate of the tides';if(near(L.HARB.x,L.HARB.z,195)&&P.y<60)return'Leviathan Harbour';if(near(L.REACT.x,L.REACT.z,120)&&P.y<90)return'Abyss Reactor';if(d)return'Above the '+(['arena','port'].includes(d.id)?d.name:d.name[0].toLowerCase()+d.name.slice(1));return P.y<-150?'In the dark clefts':P.y>430?'Under the waves':'Open sea'};
/* the streams of the arena lift him into the ball */
const lift={x:0,y:0,z:0},flow=(p,dt)=>{const k=L.inBall(p.x,p.y+1,p.z);if(k===1||k===2&&p.y<L.BALL.y-11&&hypot(p.x-L.BALL.x,p.z-L.BALL.z)<5){const f=p.y>L.BALL.y0+5?4.2:1.1;lift.x=(L.BALL.x-p.x)*f;lift.z=(L.BALL.z-p.z)*f;lift.y=16;return lift}/* near its skin the ball holds him back a little */if(k===2){const x=p.x-L.BALL.x,y=p.y+1-L.BALL.y,z=p.z-L.BALL.z,q=hypot(x,y,z);if(q<L.BALL.r-4)return null;const f=-7*min(1,(q-L.BALL.r+4)/3)/q;lift.x=x*f;lift.y=y*f;lift.z=z*f;return lift}return k?null:current(p,dt)};
const ready=PA.stone.load();ready.catch(()=>{});
export const STEPS=[
 ['Going down into the blue',()=>{reseed(61);begin({H:L.H,paved:L.paved,WATER:L.WATER});L.fill(0,260)}],['Going down into the blue',()=>L.fill(260,521)],
 ['Laying out the sea floor',()=>{B.drawFloor();B.drawPaving()}],
 ['Raising the domes of light',()=>{B.drawDomes();drawSea()}],
 ['Waking the statues',()=>ready.catch(()=>PA.stone.load())],['Planning the streets',()=>{reseed(64);design();reefDesign();seabedDesign()}],['Lighting the hall',()=>{reseed(63);gate()}],['Building the city',()=>{reseed(65);CI.crown()}],['Building the city',()=>{reseed(66);CI.quarters()}],['Building the city',()=>{reseed(68);sights()}],['Building the harbour',()=>{TAKEN.length=LIT.length=VENTS.length=0;reseed(72);port()}],['Waking the reactor',()=>{reseed(73);reactor()}],['Filling the arena',()=>{reseed(74);arena()}],['Sinking old ships',()=>{reseed(71);seabed()}],['Planting the reef',()=>{reseed(69);grow()}],['Laying the tunnels',()=>{reseed(67);drawRails()}],['Calling the whales',()=>{reseed(70);drawWays();makeLife();drawLight()}],['Winding up the palace',()=>{reseed(62);PA.palace();PA.statues()}],
 ['Opening the gate',()=>{finishFlocks();finishVars();finishBodies();finishLeaves()}],
 ['Opening the gate',()=>finish({id:'water',title:'Water Kingdom',land:{H:L.H,paved:L.paved,WATER:L.WATER},times:TIMES,look:LOOK,spots:PLACES,arrive:PLACES[0],ground:(x,z)=>L.H(x,z),name,lampI:0,portals:[{...L.PORTAL,to:'town'}],
  letters:{at:[0,590,0,88],swim:true,far:150,foot:62,s:3.7,from:[-6,7.5,-14],look:[-5.5,5.4,20],tall:{s:2.55,foot:62,from:[-1.6,6,-16],look:[-1.6,4.4,20]}},
  sight:3200,reach:100,cast:200,bloom:REGIONS.water.bloom,ceil:L.TOPY-24,sea:(x,y,z)=>L.sea(x,y,z)&&!inTube(x,y,z),onSkin:B.onSkin,
  bound:p=>{const q=hypot(p.x,p.z);if(q>1330){p.x*=1330/q;p.z*=1330/q}},
  flow,ride:()=>true,offer:()=>trainOffer()??shipOffer(),rideName:()=>shipName()??trainName(),leave:()=>leaveTrain()||leaveShip(),carry:(dt,cp)=>{moveTrains(dt,cp);moveShips(dt)},view:(cam,dt)=>follow(cam,dt,trainScene(dt)??shipScene(dt)),
  update:(dt,cp)=>{B.moveBase(cp);moveSea(dt,cp);PA.movePalace(dt);moveSights();movePort(dt,cp);moveReactor(dt,cp);moveArena(dt,cp);moveLife(dt,cp)}})],
 ['Opening the gate',()=>prebuild(9000,[PLACES[0][1],PLACES[0][2]],200)]];
