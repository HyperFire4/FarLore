/* The Flame Kingdom, built in steps so the loading screen can move */
/* first, so that the bundler keeps the first town's files in their proper order */
import '../world/index.js';
import {ST,P} from '../world/state.js';
import {PI,sin,abs,min,max,hypot,mix,reseed} from '../world/palette.js';
import * as T from 'three';
import {finishVars} from '../world/instancing.js';
import {finishBodies,finishLeaves,prebuild} from '../world/collide.js';
import {begin,finish} from '../world/region.js';
import * as L from './land.js';
import * as N from './nature.js';
import * as C from './city.js';
import {FLAME} from '../places.js';
import {makeBeasts,moveBeasts} from './beasts.js';
import {loadStatues,freeStatues} from './statues.js';
import {loadWorks,freeWorks} from './works.js';
import * as W from './colossal.js';
import {cityWall} from './walls.js';
import {onWall} from './ring.js';
import {observatory,moveSun} from './observatory.js';
const load=()=>Promise.all([loadStatues(),loadWorks()]),ready=load();ready.catch(()=>{});

/* golden days, burning dusks, nights lit by lava */
const TIMES=[
 {sun:'#fff3d0',sunI:2.55,sky:'#ffeccb',ground:'#d08a4c',ambI:1.3,hatch:.62,ink:'#120a0a',top:'#ffb02e',low:'#fff6cc',near:260,far:2300,sunY:25,disc:'#fff6b8',night:0,gold:0,glow:.35,ca:'#fffdf2',cb:'#ffc27a'},
 {sun:'#ffdca0',sunI:2.35,sky:'#ffa468',ground:'#94402a',ambI:1.35,hatch:.85,ink:'#140807',top:'#a3213a',low:'#ffa53d',near:210,far:1900,sunY:14,disc:'#fff0b0',night:.4,gold:.15,glow:1,ca:'#ffd9a0',cb:'#d9603a'},
 {sun:'#ffc0b0',sunI:1.45,sky:'#a878d8',ground:'#a03c30',ambI:1.5,hatch:.6,ink:'#0d0512',top:'#1c0f45',low:'#a8406a',near:190,far:1800,sunY:24,disc:'#fff0dc',night:1,gold:0,glow:1.15,ca:'#b0608a',cb:'#5a2a6a'}];
const c=(r,g,b)=>new T.Color().setRGB(r,g,b);
const LOOK={pave1:c(.86,.66,.40),pave2:c(.72,.50,.28),rock1:c(.60,.23,.09),rock2:c(.46,.15,.06),ash:c(.13,.075,.09)};
const near=(x,z,r)=>hypot(P.x-x,P.z-z)<r;
const name=()=>onWall(P.x,P.y,P.z)?'City wall':near(0,38,30)?'Portal terrace':P.z>76?'Dragon harbour':near(L.TEMPLE.x-40,L.TEMPLE.z,84)&&P.x>L.TEMPLE.x0?'Dragon dance temple':P.x>264&&near(L.SPIRE.x,L.SPIRE.z,92)?'Phoenix nest spire':near(L.SUN.x,L.SUN.z,46)?'Sun observatory':near(-264,-306,30)||near(L.GIANT.x,L.GIANT.z,56)?'Lava fall colossus':abs(P.x)<14&&P.z<-134&&P.z>-194?'Grand lava bridge':near(0,L.WALL.z,30)&&P.z<-184&&P.z>-210?'Sun gate':abs(P.z-L.WALL.z)<8&&abs(P.x)<252?'City wall':near(0,-256,60)?'Royal plaza':near(-158,-258,52)?'Flame cathedral':near(156,-264,48)?'Lava arena':abs(P.x)<50&&P.z<-308&&P.z>-374?'Goddess gate':near(-172,-431,46)?'Phoenix terrace':near(172,-424,48)?'Golden springs':P.z<-651&&P.z>-700&&abs(P.x)<7&&P.y>78?'Volcano gate':P.z<-486&&abs(P.x)<130&&P.z>-664?'Royal palace':near(L.VOL.x,L.VOL.z,300)?'The volcano':P.z<-344?'Upper city':P.z<-180?'Plaza quarter':abs(P.x)<34?'Avenue of fire kings':P.x<0?'Merchants quarter':'Gardens quarter';

/* each step: what to say, and the work */
export const STEPS=[
 ['Raising the island',()=>{reseed(77);begin({H:L.H,paved:L.paved,WATER:L.WATER});L.fillLand(0,190)}],['Raising the island',()=>L.fillLand(190,380)],['Waking the volcano',()=>L.fillLand(380,L.GR.nz)],
 ['Waking the volcano',()=>{N.drawGround();N.drawSea();N.drawLava()}],
 ['Carving the statues',()=>ready.catch(load)],['Cutting the stone',C.designs],['Paving the avenue',C.south],['Lighting the plaza',C.plaza],['Raising the goddess',C.cliff],['Gilding the palace',()=>{C.upper();freeStatues()}],['Waking the stone dragons',W.harbour],['Climbing to the temple',()=>{W.temple();W.spire()}],['Carving the giant',W.giant],['Crowning the fire kings',()=>{W.kings();observatory()}],
 ['Raising the city wall',cityWall],['Opening the houses',C.city],['Planting the gardens',C.green],['Calling the phoenixes',()=>{makeBeasts();freeWorks();N.cityFires();N.drawSplash();N.drawSmoke();N.drawEmbers();finishVars()}],
 ['Opening the gates',()=>{finishBodies();finishLeaves();
  const ground=(x,z)=>L.H(x,z);
  finish({id:'flame',title:'Flame Kingdom',land:{H:L.H,paved:L.paved,WATER:L.WATER},times:TIMES,look:LOOK,spots:FLAME,arrive:FLAME[0],ground,name,lava:L.lava,lampI:5,portals:[{...C.PORTAL,to:'town'}],
   bound:p=>{p.x=min(540,max(-540,p.x));p.z=min(236,max(-1220,p.z))},
   update:(dt,cp)=>{N.moveNature(dt,cp);moveBeasts(cp);moveSun(cp)},
   shots:[{at:['',0,30,0],tod:0,from:[-2.2,1.5,-6.6],to:[-1.4,2.4,-5],look:[-1.2,4.4,16]},{at:['',0,-128,0],tod:1,from:[-2.1,1.6,-6.4],to:[-1.3,2.5,-5],look:[-1.2,5,16]},{at:['',-6,-214,0],tod:2,from:[-2,1.4,-6.2],to:[-1.3,2.4,-5],look:[-1.2,5.4,16]}]})}],
 ['Opening the gates',()=>prebuild(9000)]];
