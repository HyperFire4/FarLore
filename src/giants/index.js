/* The Ruined City of the Giants, built in steps so the loading screen can move */
/* first, so that the bundler keeps the first town's files in their proper order */
import '../world/index.js';
import {ST,P} from '../world/state.js';
import {PI,abs,min,max,hypot,reseed} from '../world/palette.js';
import * as T from 'three';
import {finishVars} from '../world/instancing.js';
import {finishBodies,finishLeaves,prebuild} from '../world/collide.js';
import {begin,finish} from '../world/region.js';
import {finishFlocks} from '../forest/flock.js';
import {chunk} from '../world/blocks.js';
import {at} from '../world/kit.js';
import {portalShape,portalDisc} from '../world/portal.js';
import * as L from './land.js';
import * as N from './nature.js';
import * as K from './kit.js';
import * as W from './wall.js';
import * as D from './street.js';
import * as LK from './lake.js';
import {hall} from './hall.js';
import * as Q from './upper.js';
import * as F from './air.js';
import {makeWater,moveWater,lift} from './water.js';
import {makeMeadow,moveMeadow} from './meadow.js';
import {plantAll} from './life.js';
import {GIANTS} from '../places.js';
const ready=K.load();ready.catch(()=>{});

/* pale mornings, honey coloured evenings, and nights the colour of deep water */
const TIMES=[
 {sun:'#fff2cc',sunI:2.35,sky:'#d3dfd0',ground:'#66755a',ambI:1.35,hatch:.5,ink:'#0c1110',top:'#8fb0ae',low:'#dfe5cb',near:150,far:1750,sunY:23,disc:'#fffbe0',night:0,gold:0,glow:.35,ca:'#f4f4e2',cb:'#b9c8b4'},
 {sun:'#ffd99a',sunI:2.2,sky:'#c0a886',ground:'#5c5a48',ambI:1.2,hatch:.75,ink:'#100e0c',top:'#61777c',low:'#f0cf8e',near:120,far:1500,sunY:13,disc:'#fff0c0',night:.4,gold:.12,glow:1,ca:'#f3d8a4',cb:'#8d8a78'},
 {sun:'#a9d8dc',sunI:1.25,sky:'#5f93a4',ground:'#24423f',ambI:1.5,hatch:.5,ink:'#04090d',top:'#081a26',low:'#2a5a63',near:90,far:1350,sunY:22,disc:'#eef8f4',night:1,gold:0,glow:1.15,ca:'#4f7f8a',cb:'#1d3f4a'}];
const c=(r,g,b)=>new T.Color().setRGB(r,g,b);
const LOOK={pave1:c(.34,.36,.27),pave2:c(.27,.29,.22),rock1:c(.24,.27,.22),rock2:c(.17,.20,.17),ash:c(.1,.1,.1)};
const near=(x,z,r)=>hypot(P.x-x,P.z-z)<r;
const name=()=>{const o=L.out(P.x,P.z);return P.y>200&&abs(o)<40?'Giants wall walk':P.z>806?'Giants portal':P.z>626?'Bridge of the gorge':P.z>484&&abs(P.x)<130?'Endless gate':near(0,440,70)&&P.z>370?'Gate court':P.y<16&&abs(P.x)<80&&P.z>-126?'Drowned street':near(L.PIT.x,L.PIT.z,L.PIT.r+26)?P.y<18?'Down in the pit':'The pit':abs(P.x)<98&&P.z<-880?'Empty throne':abs(P.x)<110&&P.z<-556?'Throne hall':abs(P.x)<60&&P.z<-470?'Stair of the kings':P.y<120&&hypot(P.x/250,(P.z-L.LAKE.z)/205)<1?P.y>15?'Fallen king':'Lake of the fallen king':near(L.SLEEPER.x+60,L.SLEEPER.z,150)?'The sleeper':near(-400,-20,96)?'Western temple':near(L.TARN.x+20,L.TARN.z+10,96)?'Fallen bell':near(350,300,86)?'Bones of a giant':near(430,-330,80)?'Sword of the first king':near(390,-672,90)?'Watching stones':near(-320,300,96)?'Broken towers':P.x<0?'Western ruins':'Eastern ruins'};
export const STEPS=[
 ['Raising the valley',()=>{reseed(41);begin({H:L.H,paved:L.paved,WATER:L.WATER});L.fillLand(0,190)}],['Raising the valley',()=>L.fillLand(190,380)],['Digging the gorge',()=>L.fillLand(380,L.GR.nz)],
 ['Letting in the water',()=>{N.drawGround();N.drawWater();K.designs()}],
 ['Finding the statues',()=>ready.catch(K.load)],
 ['Raising the great wall',W.greatWall],['Hanging the endless doors',()=>{W.gate();W.guards()}],['Crossing the gorge',()=>{W.bridge();W.portalPlace();const o=L.PORTAL;chunk(()=>at(o.x,o.y,o.z,o.ry,()=>portalShape('#b9b9a2','#8d9179','#7fe0cf','#e9f2c0')),600);portalDisc(o.x,o.y,o.z,o.ry,'#1f5a55','#6fcfbd','#f4ffe0')}],
 ['Flooding the street',()=>{D.street();D.heads();D.makeBoat()}],['Laying the king to rest',()=>{LK.king();LK.causeway();LK.aqueducts()}],['Opening the throne hall',hall],['Raising the towers',Q.upper],['Digging the pit',()=>{Q.pit();Q.sleeper();Q.chains();Q.falls();K.free()}],['Letting the forest in',()=>plantAll(GIANTS)],['Calling the mist',()=>{F.makeAir();makeWater();makeMeadow()}],
 ['Opening the way',()=>{finishFlocks();finishVars();finishBodies();finishLeaves()}],
 ['Hanging the moss',K.root],
 ['Opening the way',()=>{
  finish({id:'giants',title:'City of the Giants',land:{H:L.H,paved:L.paved,WATER:L.WATER},times:TIMES,look:LOOK,spots:GIANTS,arrive:GIANTS[0],ground:(x,z,y)=>max(L.H(x,z),D.deck(x,z,y)),name,lampI:5,portals:[{...L.PORTAL,to:'town'}],
   shots:[{at:['',0,628,0],tod:0,from:[-2.2,1.1,-7],to:[-1.4,1.9,-5.4],look:[-1.2,7.5,16]},{at:['',0,372,0],tod:1,from:[-2.2,1.6,-6.6],to:[-1.3,2.6,-5],look:[-1.2,4,16]},{at:['',-268,-262,1.31],tod:2,from:[-2.2,1.4,-6.8],to:[-1.3,2.2,-5.2],look:[-1.2,11.5,16]},{at:['',0,-872,0,44.2],tod:0,from:[-2.1,1.4,-6.6],to:[-1.3,2.4,-5.2],look:[-1.2,5.4,16]}],
   mist:[.62,.75,.85],mistY:0,mistK:[90,1000,9,.16],reach:110,cast:240,
   bound:p=>{p.x=min(760,max(-760,p.x));p.z=min(960,max(-1130,p.z))},
   swim:lift,carry:dt=>{D.moveBoat(dt);F.lift(dt)},update:(dt,cp)=>{moveWater(dt,D.BOAT);Q.moveSleeper(dt,cp);moveMeadow()},
   /* whoever falls into the gorge is set back on safe ground */
   lava:(x,z)=>L.out(x,z)>60&&L.H(x,z)<-20?-70:null})}],
 ['Opening the way',()=>prebuild(9000)]];
