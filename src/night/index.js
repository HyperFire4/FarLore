/* The City of Endless Night, home of the assassin. Built in steps so the loading screen can move */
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
import {NIGHT as PLACES} from '../places.js';
import {moveFire} from '../world/fire.js';
import * as L from './land.js';
import * as G from './ground.js';
import * as TO from './town.js';
import * as SK from './sky.js';
import * as BR from './bridges.js';
import * as CA from './cathedral.js';
import * as CI from './city.js';
import * as RA from './ravens.js';
import * as GU from './guild.js';
import * as PE from './perched.js';
import {invite,moveFolk} from '../people/night.js';
import {drawLight} from './light.js';
import {figs} from './figs.js';

/* it is never day here: moonrise, the deep of night, and the blue hour that never becomes morning */
const TIMES=[
 {sun:'#c3d3ff',sunI:1.55,sky:'#8296cc',ground:'#3a4468',ambI:1.5,hatch:.34,ink:'#04060d',top:'#131d3c',low:'#465777',near:30,far:1050,sunY:22,disc:'#f3f6ff',night:1,gold:0,glow:1.1,ca:'#8fa4cc',cb:'#2e3c60'},
 {sun:'#a9bff8',sunI:1.25,sky:'#6a7fbc',ground:'#2c3558',ambI:1.45,hatch:.38,ink:'#020409',top:'#0a1128',low:'#2f3e60',near:26,far:960,sunY:24,disc:'#eef3ff',night:1,gold:0,glow:1.2,ca:'#6f86b4',cb:'#1e2a49'},
 {sun:'#d6c6f2',sunI:1.5,sky:'#9484cc',ground:'#443a68',ambI:1.5,hatch:.34,ink:'#06050f',top:'#1c1a48',low:'#5a5684',near:30,far:1050,sunY:18,disc:'#fff0e2',night:1,gold:0,glow:1.05,ca:'#a898cc',cb:'#3a3466'}];
const c=(r,g,b)=>new T.Color().setRGB(r,g,b);
const LOOK={pave1:c(.070,.078,.096),pave2:c(.040,.046,.060),rock1:c(.070,.080,.100),rock2:c(.040,.047,.062),ash:c(.02,.02,.02)};
const near=(x,z,r)=>hypot(P.x-x,P.z-z)<r;
const inNave=()=>P.y>42.5&&P.y<60&&P.z<-223&&P.z>-316&&abs(P.x)<21;
const on=(x,z,hx,hz=hx)=>abs(P.x-x)<hx&&abs(P.z-z)<hz;
const name=()=>{const{x,y,z}=P;if(GU.inHall(P))return z<L.GUILD.z-11?'The black canal':"Assassins' guild";if(on(L.CRYPT.x,-128,4,20)&&y<21.5)return'The hidden stairs';if(inNave())return'Nave of the Black Cathedral';if(sunk())return y<-60?'The river under the fog':'Under the fog';
 if(near(L.GRAVE.x,L.GRAVE.z,L.GRAVE.r+4))return'The raven graveyard';if(near(L.GUILD.x,-160,40)&&y>18)return'Field of the unnamed';for(const t of L.RAVENS)if(near(t.x,t.z,t.r+4)&&y>t.y-3)return t.y>60?'The highest raven tower':'The raven towers';if(near(L.RTER.x,L.RTER.z,L.RTER.r+3))return'The raven terrace';if(L.inBasin(x,z)<0)return'Bridges of rope';
 if(on(0,L.PLAZA.z,46,30))return'Cathedral square';if(on(0,L.HILL.z,76,68))return'The Black Cathedral';if(on(L.COURT.x,L.COURT.z,24,19))return'The masquerade court';if(near(L.SQ.x,L.SQ.z,L.SQ.r+4))return near(L.CLOCK.x,L.CLOCK.z,14)?'The clock that stopped at twelve':'Moon Square';if(on(0,-78,7,44))return'The grand stairs';
 if(near(L.CHURCH.x,L.CHURCH.z,48))return'Church of the Last Candle';if(near(L.OBS.x,L.OBS.z,32))return'Observatory of the moon';if(on(220,-256,146,12)&&y>40)return'The viaduct';if(z>296)return z>318?'The southern road':'The bridge of ravens';if(on(0,240,9,56))return'The bridge of ravens';if(near(0,L.GATE.z,24))return'The iron gate';if(on(254,10,52,7)&&y>2)return'The eastern bridge';
 if(z>18&&z<172&&abs(x+4)<17)return'Lane of lanterns';if(x>300)return'The eastern bank';return z<-300?'The northern quarter':x<-90?'The western quarter':x>90?'The eastern quarter':'The crooked streets'};
/* who has fallen into the gorge or between the raven towers need not climb out: the ravens lift him to the nearest edge */
const sunk=()=>L.gorge(P.x,P.z)[0]<4&&P.y<-14||L.inBasin(P.x,P.z)<4&&P.y<14&&!GU.inHall(P);
const EDGES=[[0,314,0],[0,182,0],[196,10,-PI/2],[312,10,PI/2],[-229,-316,PI/2],[-236,172,0],[402,-200,0],[162,118,PI/2]];
const lift=()=>{let b=null,d=1e9;for(const e of EDGES){const q=hypot(e[0]-P.x,e[1]-P.z);if(q<d){d=q;b=e}}warp(b[0],b[1],b[2])};
const raise={text:'Let the ravens carry you up',go:lift};
const ready=figs.load();ready.catch(()=>{});
export const STEPS=[
 ['Waiting for the moon',()=>ready.catch(()=>figs.load())],
 ['Opening the gorge',()=>{reseed(666);begin({H:L.H,paved:L.paved,WATER:L.WATER});L.fill(0,180)}],['Opening the gorge',()=>L.fill(180,361)],
 ['Wetting the cobbles',()=>{G.drawGround();G.drawRoofs();G.drawBeyond();G.drawRiver()}],
 ['Drawing crooked houses',TO.designs],['Raising the spires',()=>{TO.reserve();TO.towers()}],['Leaning the houses together',TO.rows],['Leaning the houses together',()=>TO.fillIn(9000)],['A city without end',TO.beyond],
 ['Building the bridges',()=>{BR.rails();BR.bridges();BR.wall()}],['Forging the gate',BR.gate],['Raising the Black Cathedral',CA.cathedral],
 ['Laying the grand stairs',()=>{CI.small();CI.grand();CI.square()}],['Digging what nobody may know',()=>{GU.graveyard();GU.crypt();GU.hall()}],['Hanging the rope bridges',RA.towers],
 ['Opening the masquerade',()=>{CI.court();CI.church();CI.observatory();CI.portal()}],
 ['Lighting the lanterns',()=>{TO.streetLamps();CI.lane();TO.yards();CI.freeIs((x,z)=>L.paved(x,z)>2.2&&L.paved(x,z)<14&&L.gorge(x,z)[0]>5&&L.inBasin(x,z)>6&&TO.clearAt(x,z,2.6));CI.trees();CI.statues();TO.unleash()}],
 ['Waking the citizens',invite],
 ['Calling the ravens',()=>{PE.make();drawLight();SK.makeSky();SK.makeSmoke(TO.SMOKES);SK.makeFlames(BR.BLUES,BR.FIRES);SK.makeShine([...TO.LIGHTS.filter(l=>l[3]>6).map(l=>[l[0],l[1],l[2],l[3]*.30,.20*l[5],l[4]]),...CA.CANDLES.map(l=>[l[0],l[1],l[2],l[3]??1.6,.3,'#ffa040'])]);finishFlocks();finishVars();finishBodies();finishLeaves()}],
 ['Opening the gate',()=>finish({id:'night',title:'City of Endless Night',land:{H:L.H,paved:L.paved,WATER:L.WATER},times:TIMES,look:LOOK,spots:PLACES,arrive:PLACES[0],
   letters:{at:[0,300,0,30],far:150,foot:20,s:3.7,from:[-6,7.5,-14],look:[-5.5,4.4,20],tall:{s:2.55,foot:20,from:[-1.6,6,-16],look:[-1.6,3.4,20]}},ground:L.ground,name,lampI:7,portals:[{...L.PORTAL,to:'town'}],
   sight:2600,reach:62,cast:160,vault:true,mist:[1,1,1],mistY:0,mistK:[14,0,-20,.0052],
   bound:p=>{p.x=min(600,max(-600,p.x));p.z=min(395,max(-615,p.z))},carry:()=>{},offer:()=>P.gl||P.ride||!sunk()?null:raise,
   update:(dt,cp)=>{const room=GU.inHall(P)?1:inNave()?.6:0;moveFire();SK.moveSky(dt,room);GU.moveGuild(SK.indoors());CI.moveCity(ST.time);PE.move(dt,abs(P.v));moveFolk(dt)}})]];
