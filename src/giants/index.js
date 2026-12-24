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
import {clearTrees} from './clear.js';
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
import * as O from './outer.js';
import * as KG from './kings.js';
import * as SP from './spire.js';
import * as UN from './under.js';
import * as FA from './falls.js';
import {makeClouds} from './clouds.js';
import {makeStreams,onStream} from './streams.js';
import {makeWater,moveWater,lift} from './water.js';
import {makeMeadow,moveMeadow} from './meadow.js';
import {plantAll} from './life.js';
import {GIANTS} from '../places.js';
const ready=Promise.all([K.load(),KG.stone.load()]);ready.catch(()=>{});

/* pale mornings, honey coloured evenings, and nights the colour of deep water */
const TIMES=[
 {sun:'#fff2cc',sunI:2.35,sky:'#d3dfd0',ground:'#66755a',ambI:1.35,hatch:.5,ink:'#0c1110',top:'#8fb0ae',low:'#dfe5cb',near:150,far:7600,sunY:23,disc:'#fffbe0',night:0,gold:0,glow:.35,ca:'#f4f4e2',cb:'#b9c8b4'},
 {sun:'#ffd99a',sunI:2.2,sky:'#c0a886',ground:'#5c5a48',ambI:1.2,hatch:.75,ink:'#100e0c',top:'#61777c',low:'#f0cf8e',near:120,far:6800,sunY:13,disc:'#fff0c0',night:.4,gold:.12,glow:1,ca:'#f3d8a4',cb:'#8d8a78'},
 {sun:'#a9d8dc',sunI:1.25,sky:'#5f93a4',ground:'#24423f',ambI:1.5,hatch:.5,ink:'#04090d',top:'#081a26',low:'#2a5a63',near:90,far:6000,sunY:22,disc:'#eef8f4',night:1,gold:0,glow:1.15,ca:'#4f7f8a',cb:'#1d3f4a'}];
const c=(r,g,b)=>new T.Color().setRGB(r,g,b);
const LOOK={pave1:c(.34,.36,.27),pave2:c(.27,.29,.22),rock1:c(.24,.27,.22),rock2:c(.17,.20,.17),ash:c(.1,.1,.1)};
const near=(x,z,r)=>hypot(P.x-x,P.z-z)<r;
/* the wide new city round the old one */
const wide=()=>{const{x,z,y}=P,d=L.away(x,z),t=hypot(x-L.TOWER.x,z-L.TOWER.z);if(L.beyond(x,z)>-60)return abs(x)<120&&z>0&&y>490?'The breach':y>480?'Second wall walk':'Foot of the second wall';
 if(L.beyond(x,z)>-190&&y>45&&x<0&&x>-1200&&z>1500)return'The long way down';
 if(t<340)return y>1900?'Palace above the clouds':y>240?'Great tower, floor '+Math.min(8,Math.round((y-20)/210)):t<250?'Inside the great tower':'Yard of the great tower';if(t<600)return'Yard of the great tower';
 const u=L.across(x,z,d);if(u>-14&&u<L.WIDE+4){if(y>4)return'Edge of the gorge';return y>-250?'First street of the deep':y>-500?'Second street of the deep':y>-840?'Third street of the deep':'River in the dark'}
 if(u<0)return'Ledge of the old wall';if(abs(x)<330&&z>930)return y>230?'Among the kings':'Road of the seated kings';if(z>780&&abs(x)<200)return'Old gateway';for(const[a,b,r]of L.HILLS)if(hypot(x-a,z-b)<r+60)return a<0&&b<0?'Western temple hill':b<0?'Eastern temple hill':'Temple hill';if(L.canal(x,z)<34)return'Canal of the outer city';const a=Math.atan2(x,z+300);return abs(a)<.8?'Outer city, south':abs(a)>2.3?'Outer city, north':a<0?'Outer city, west':'Outer city, east'};
const name=()=>{if(onStream())return'Riding the wind road';const o=L.out(P.x,P.z);if(o>44&&!(P.z>484&&P.z<806&&abs(P.x)<60&&P.y>0))return wide();return P.y>200&&abs(o)<40?'Giants wall walk':P.z>626?'Bridge of the gorge':P.z>484&&abs(P.x)<130?'Endless gate':near(0,440,70)&&P.z>370?'Gate court':P.y<16&&abs(P.x)<80&&P.z>-126?'Drowned street':near(L.PIT.x,L.PIT.z,L.PIT.r+26)?P.y<18?'Down in the pit':'The pit':abs(P.x)<98&&P.z<-880?'Empty throne':abs(P.x)<110&&P.z<-556?'Throne hall':abs(P.x)<60&&P.z<-470?'Stair of the kings':P.y<120&&hypot(P.x/250,(P.z-L.LAKE.z)/205)<1?P.y>15?'Fallen king':'Lake of the fallen king':near(L.SLEEPER.x+60,L.SLEEPER.z,150)?'The sleeper':near(-400,-20,96)?'Western temple':near(L.TARN.x+20,L.TARN.z+10,96)?'Fallen bell':near(350,300,86)?'Bones of a giant':near(430,-330,80)?'Sword of the first king':near(390,-672,90)?'Watching stones':near(-320,300,96)?'Broken towers':P.x<0?'Western ruins':'Eastern ruins'};
export const STEPS=[
 ['Raising the valley',()=>{reseed(41);begin({H:L.H,paved:L.paved,WATER:L.WATER});L.fillLand(0,360)}],['Raising the valley',()=>L.fillLand(360,721)],['Digging the gorge',()=>L.fillWide(0,430)],['Digging the gorge',()=>L.fillWide(430,859)],
 ['Letting in the water',()=>{N.drawGround();N.drawMountains();N.drawWater();K.designs()}],
 ['Finding the statues',()=>ready.catch(()=>Promise.all([K.load(),KG.stone.load()]))],
 ['Raising the great wall',W.greatWall],['Hanging the endless doors',()=>{W.gate();W.guards()}],['Crossing the gorge',()=>{W.bridge();W.portalPlace();const o=L.PORTAL;chunk(()=>at(o.x,o.y,o.z,o.ry,()=>portalShape('#b9b9a2','#8d9179','#7fe0cf','#e9f2c0')),600);portalDisc(o.x,o.y,o.z,o.ry,'#1f5a55','#6fcfbd','#f4ffe0')}],
 ['Flooding the street',()=>{D.street();D.heads();D.makeBoat()}],['Laying the king to rest',()=>{LK.king();LK.causeway();LK.aqueducts()}],['Opening the throne hall',hall],['Raising the towers',Q.upper],['Digging the pit',()=>{Q.pit();Q.sleeper();Q.chains();Q.falls()}],['Letting the forest in',()=>plantAll(GIANTS)],['Raising the second wall',()=>{reseed(77);O.boulders();O.outerWall();O.breach()}],['Building the outer city',()=>{reseed(78);O.town()}],['Building the outer city',()=>{reseed(79);O.townLife()}],['Seating the kings',()=>{reseed(81);KG.kings()}],['Raising the great tower',()=>{reseed(82);SP.spire()}],['Raising the great tower',()=>{reseed(83);SP.spireYard();SP.spirePalace();KG.stone.free()}],['Going down into the dark',()=>{reseed(84);UN.underCity();K.free()}],['Going down into the dark',()=>{reseed(85);UN.underBridges();FA.waterways();FA.makeSpray();UN.underLights()}],['Calling the mist',()=>{reseed(80);makeClouds();makeStreams();F.makeAir();makeWater();makeMeadow()}],
 ['Opening the way',()=>{FA.tidy(F.WINDS);clearTrees();finishFlocks();finishVars();finishBodies();finishLeaves()}],
 ['Hanging the moss',K.root],
 ['Opening the way',()=>{
  finish({id:'giants',title:'City of the Giants',land:{H:L.H,paved:L.paved,WATER:L.WATER},times:TIMES,look:LOOK,spots:GIANTS,arrive:GIANTS[0],ground:(x,z,y)=>max(L.H(x,z),D.deck(x,z,y)),name,lampI:5,portals:[{...L.PORTAL,to:'town'}],
   shots:[{at:['',0,628,0],tod:0,from:[-2.2,1.1,-7],to:[-1.4,1.9,-5.4],look:[-1.2,7.5,16]},{at:['',0,372,0],tod:1,from:[-2.2,1.6,-6.6],to:[-1.3,2.6,-5],look:[-1.2,4,16]},{at:['',-268,-262,1.31],tod:2,from:[-2.2,1.4,-6.8],to:[-1.3,2.2,-5.2],look:[-1.2,11.5,16]},{at:['',0,-872,0,44.2],tod:0,from:[-2.1,1.4,-6.6],to:[-1.3,2.4,-5.2],look:[-1.2,5.4,16]}],
   mist:[.46,.62,.8],mistY:0,mistK:[140,3000,9,.05],reach:110,cast:240,
   bound:p=>{for(let i=0;i<4;i++){const o=L.beyond(p.x,p.z)-(Math.abs(p.x)<80&&p.z>0&&p.y>490?50:34);if(o<=0)break;const e=L.oring(Math.atan2(p.x/L.OUTER.rx,(p.z-L.OUTER.z)/L.OUTER.rz));p.x-=e.nx*o;p.z-=e.nz*o}},sight:11000,deep:1,
   swim:lift,carry:dt=>{D.moveBoat(dt);F.lift(dt)},update:(dt,cp)=>{N.moveGround(cp);UN.moveUnder();moveWater(dt,D.BOAT);Q.moveSleeper(dt,cp);moveMeadow()},})}],
 ['Opening the way',()=>prebuild(9000)]];
