/* The assassin: quick, quiet, and carried by two grapple guns. This file is only downloaded when he is played */
import {ST,P} from '../world/state.js';
import {S as SCENE,cam} from '../world/ink.js';
import {WHO} from '../world/hero.js';
import {addClips,AS} from '../world/animation.js';
import {keep} from '../world/region.js';
import * as W from './swing.js';
import * as F from './wings.js';
import {airParts,moveAir,resetAir} from './airlines.js';
import {dress} from './assassin-body.js';
import * as X from './assassin-fight.js';
import {scarfParts,moveScarf,resetScarf,shadeScarf} from './scarf.js';

let look,wings=[],dark=0;const{min}=Math;
const kit={
  /* his own moves, and the common ones they stand in for */
  moves:{idle:'nidle',sprint:'nrun',leap:'njump',hurdle:'njump',land:'nland',sneak:'nsneak',crouch:'ncrouch',habits:['nfidget']},
  pace:1.28,                      /* how much faster than the others he runs */
  get reach(){return W.RANGE()+30},        /* how far ahead the shapes of the houses are made ready for his hooks */
  /* he sneaks when he is told to walk, or when the stick is only pushed a little */
  low:c=>P.gr&&!P.act&&!P.swim&&(ST.walkOn||c.move>.05&&c.move<2.4)?1:0,
  zoom:()=>P.swing?1.55:P.fling&&!P.gr?1.4:1,
  wall:W.WALL,wallPose:W.wallPose,view(cam){W.aimView(cam);X.view(cam)},move:(dt,mx,mz,m)=>X.steer(dt,mx,mz,m)||W.move(dt,mx,mz,m),hold:X.hold,
  /* his five abilities, see assassin-fight.js */
  fight:X,tilt:W.tilt,hand:W.hand,reset(){X.reset();W.reset();resetScarf();F.resetWings();resetAir()},press(){if(!X.F.on)W.press()},release:W.release,hop:()=>X.hop()||W.hop(),quit(){if(!X.F.held)X.stop();W.quit()},
  wings:F,
  after(dt,air){dark+=((AS.low>.5?1:0)-dark)*min(1,dt*4);look.shade(dark);shadeScarf(dark);moveScarf(dt);for(const m of scarfParts)m.visible=!ST.FPV&&!P.hide;look.eyes(ST.FPV?P.gr||P.gl?1:2:0);F.moveWings(wings,dt,air);if(P.hide)for(const m of wings)m.visible=false;moveAir(dt);X.after(dt);W.drawRopes(dt,cam);for(const s of[0,1])look.hook(s,W.gone(s))},
  on(){const l=[...W.ropeParts,...scarfParts,...wings,...airParts,...X.parts()];keep(...l);SCENE.add(...l)},off(){X.reset();W.reset();F.resetWings();resetAir();for(const m of[...W.ropeParts,...scarfParts,...wings,...airParts,...X.parts()])m.removeFromParent()},
};
export const make=async()=>{const get=n=>fetch(import.meta.env.BASE_URL+n).then(r=>r.json()),[a,b]=await Promise.all([get('assassin-anim.json'),get('assassin-fight.json')]);addClips(a.clips,['njump']);addClips(b.clips);look=dress();wings=F.makeWings(look.paint);X.make(look);return{...look,kit}};
