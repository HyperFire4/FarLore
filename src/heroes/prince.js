/* The Flame Prince: an archer with a bow of living fire, whose cape turns into burning wings when he flies. This file is only downloaded when he is played */
import {ST,P} from '../world/state.js';
import {S as SCENE} from '../world/ink.js';
import {now,max,min,calm,sin,cos,V} from '../world/palette.js';
import {keep} from '../world/region.js';
import {HS,bi,BP,BQ} from '../world/hero.js';
import {MP,MQ,addClips} from '../world/animation.js';
import {dress,CROWN} from './prince-body.js';
import {capeParts,makeCape,moveCape,resetCape,hem,FIRE} from './cape.js';
import * as J from './firewings.js';
import * as X from './bow.js';
import * as FT from './prince-fight.js';
import {spark,last,tuft,spot,dark,WARM,HOT} from './flame.js';

let look,heat=0;const h=V(0,0,0),d=V(0,1,0),e=V(0,1,0),HEAD=bi('Head'),q=MQ[HEAD].clone(),things=()=>[...capeParts,...X.parts(),...J.parts(),...FT.parts()];
/* fire burns on the points of his crown. It leans back when he runs */
const crown=()=>{if(ST.FPV||P.hide)return;q.copy(BQ[HEAD]).invert().premultiply(MQ[HEAD]);const b=.035*min(12,P.v);d.set(-sin(P.a)*b,1,-cos(P.a)*b).normalize();CROWN.forEach(({p,s},i)=>{/* his head is drawn a tenth larger than its bones */h.copy(p).sub(BP[HEAD]).multiplyScalar(1.1).applyQuaternion(q).add(MP[HEAD]);X.toWorld(h,h);const k=s*(1+.75*X.BOW.heat)*(calm?1:.86+.2*sin(ST.time*(6+i*.7)+i*2.4))*(1+.35*heat),w=.045*sin(ST.time*5+i*3);e.set(h.x-P.x+w,0,h.z-P.z-w).multiplyScalar(2.2).add(d).normalize();h.addScaledVector(e,.062*k);tuft(h,.034*k,.090*k,1,i,e)});
 X.toWorld(h,h.copy(MP[HEAD]).setY(MP[HEAD].y+24));spot(h,.34,WARM,0,.16+.14*now.night)};
const kit={
  /* taller than the others */size:1.07,
  moves:{},low:()=>0,zoom:()=>X.zoom()*FT.zoom(),get reach(){return 110},
  fight:FT,get strafe(){return X.strafe()},view:(c,dt)=>{FT.view(c);X.view(c,dt)},move:FT.move,hold:FT.hold,pose:dt=>{J.pose(dt);X.pose(dt);FT.pose()},
  /* the button that sits down puts the bow away first */stow:X.stow,armed:X.armed,
  /* the right mouse button, F and RB draw the bow too: with the left button one only looks round */press:()=>FT.press(0),release:()=>FT.release(0),hop:FT.hop,quit(){},reset(){FT.reset();resetCape();J.resetWings()},
  wings:J,
  after(dt,air){
    J.move(dt,air);moveCape(dt,J.W);dark.value=now.night;X.after(dt);FT.after(dt);J.draw(dt);crown();
    /* sparks come off the hem of the cape */
    if(!calm&&!P.hide&&!ST.FPV&&Math.random()<dt*(3+26*FIRE.value)){hem(Math.random(),h);spark(h.x,h.y,h.z,(Math.random()-.5)*2,.8+Math.random()*2,(Math.random()-.5)*2,{d:.5+Math.random()*.5,c:Math.random()<.4?HOT:WARM})}
    last(dt);heat+=(max(X.glow(),.75*min(1,J.W.o),.8*X.BOW.palm,FT.blaze())-heat)*(1-Math.exp(-dt*9));look.light(min(1,heat),now.night,max(X.charged(),FT.blaze()));look.eyes(ST.FPV)},
  on(){const l=things();keep(...l);SCENE.add(...l);resetCape();J.resetWings()},off(){FT.reset();J.resetWings();for(const m of things())m.removeFromParent()},
};
export const make=async()=>{addClips((await(await fetch(import.meta.env.BASE_URL+'archer-anim.json')).json()).clips);look=dress();makeCape();J.make();X.make();FT.make();FT.F.face=look.rage;return{...look,kit}};
