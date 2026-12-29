/* Vayren, the Wind Rider, with the sword drawn. He himself is built in world/hero.js. This file only brings what he can do in a fight, and comes after the game has started */
import {S as SCENE} from '../world/ink.js';
import {WHO} from '../world/hero.js';
import {addClips} from '../world/animation.js';
import {keep} from '../world/region.js';
import * as X from './rider-fight.js';
const kit={moves:{},low:()=>0,zoom:X.zoom,fight:X,view:X.view,move:X.steer,hold:X.hold,hop:X.hop,pose:X.pose,after:X.after,reset:X.reset,quit(){if(!X.F.held&&X.F.on!=='draw')X.stop()},
  /* the right mouse button, F and RB: straight to the great draw */press:X.gatherOn,release:()=>X.release(0),
  on(){const l=X.parts();keep(...l);SCENE.add(...l);X.wind(true)},off(){X.wind(false);X.reset();for(const m of X.parts())m.removeFromParent()}};
export const make=async()=>{addClips((await(await fetch(import.meta.env.BASE_URL+'rider-fight.json')).json()).clips);X.make();return{body:WHO.own.body,head:WHO.own.head,faceM:WHO.own.faceM,FT:WHO.own.FT,leap:true,kit}};
