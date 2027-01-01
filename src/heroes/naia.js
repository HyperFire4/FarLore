/* Naia, princess of the Water Kingdom, and her trident. This file only brings her parts together, and is only downloaded when she is played */
import {ST,P} from '../world/state.js';
import {S as SCENE} from '../world/ink.js';
import {now,V} from '../world/palette.js';
import {keep} from '../world/region.js';
import {addClips} from '../world/animation.js';
import {dress} from './naia-body.js';
import {hairParts,moveHair,resetHair} from './naia-hair.js';
import {makeTrident} from './trident.js';
import {TRI,poseTrident,placeTrident,resetTrident} from './naia-hold.js';
import * as L from './naia-leap.js';
import * as G from './naia-glider.js';
import * as W from './naia-water.js';
import * as X from './naia-fight.js';
import * as I from '../fight/ink.js';
let look,tri;const things=()=>[...hairParts,...tri,...G.parts(),...X.parts(),...I.inkParts];
/* the trident turns into water, or comes out of it */
TRI.onForm=k=>{const t=TRI;for(let i=0;i<W.few(18);i++){const u=Math.random();W.drop(t.butt.x+(t.tip.x-t.butt.x)*u,t.butt.y+(t.tip.y-t.butt.y)*u,t.butt.z+(t.tip.z-t.butt.z)*u,W.rnd(-1,1),W.rnd(-.5,1.5),W.rnd(-1,1),W.rnd(.03,.07),.45)}};
const kit={size:.98,moves:{},low:()=>0,zoom:()=>X.F.on?X.zoom():L.zoom(),reach:110,fight:X,get strafe(){return L.aiming()},
 view:c=>{L.view(c);X.view(c)},move:(dt,x,z,m)=>X.steer(dt,x,z,m)||L.steer(dt,x,z,m),hold:dt=>X.hold(dt)||L.hold(dt),pose(dt){L.pose(dt);poseTrident(dt);G.pose(dt)},wings:G,
 press:L.press,release:L.release,hop:()=>X.hop()||L.hop(),stow:L.stow,armed:L.armed,quit(){if(!X.F.held)X.stop();L.quit()},
 reset(){X.reset();L.reset();G.reset();resetHair();resetTrident();I.clearInk();W.clearWater()},
 after(dt,air){L.throwing(dt);X.after(dt);G.move(dt,air);placeTrident(tri,dt);moveHair(dt);const on=!P.hide&&!ST.FPV;for(const m of hairParts)m.visible=on;L.after(dt);X.water(dt);I.moveInk(dt);look.light(1,now.night);look.eyes(ST.FPV)},
 on(){const l=things();keep(...l);SCENE.add(...l);resetHair();resetTrident();X.wet(true)},off(){X.wet(false);kit.reset();for(const m of things())m.removeFromParent()}};
export const make=async()=>{addClips((await(await fetch(import.meta.env.BASE_URL+'naia-anim.json')).json()).clips);look=dress();tri=makeTrident();I.MORE.push(dt=>{if(tri[0].parent){W.drawWater(dt);L.draw();G.draw();X.draw(dt)}});G.make();I.warm(...tri,...G.parts(),...X.parts(),...hairParts);return{...look,kit}};
