/* The Flame Prince: an archer with a bow of living fire, who glides on the wings of a phoenix. This file is only downloaded when he is played */
import {ST,P} from '../world/state.js';
import {S as SCENE} from '../world/ink.js';
import {ss,now,min,max,calm,V} from '../world/palette.js';
import {keep} from '../world/region.js';
import {dress} from './prince-body.js';
import {capeParts,makeCape,moveCape,resetCape,hem,FIRE} from './cape.js';
import * as F from './wings.js';
import * as X from './bow.js';
import {flameM,shape,lick,spark,last,spot,WARM,HOT} from './flame.js';

let look,wings=[],heat=0;
/* the wings are moved by the same bones and rows of feathers as the raven wings, but every feather is a flame */
const makeWings=()=>{const l=F.makeWings(look.paint),g=shape([[lick([V(0,0,0),V(.33,0,-.03),V(.66,0,-.05),V(1.08,0,.02)],.82,V(0,0,1),9),0,0]]),m=flameM({wave:'.05'});l[0].geometry=g;l[0].material=m;l[0].castShadow=false;return[l[0]]};
const gone={visible:false,setMatrixAt(){},instanceMatrix:{}};let fan;
const h=V(0,0,0);
const kit={
  /* taller than the others */size:1.07,
  moves:{},low:()=>0,zoom:X.zoom,get reach(){return 110},
  fight:X,get strafe(){return X.strafe()},view:X.view,move:X.steer,pose:X.pose,
  /* the right mouse button, F and RB draw the bow too: with the left button one only looks round */press:()=>X.press(0),release:()=>X.release(0),hop:()=>false,quit(){},reset(){X.reset();resetCape();F.resetWings()},
  wings:F,
  after(dt,air){
    F.moveWings(fan,dt,air);const f=wings[0],o=max(F.W.o[0],F.W.o[2]);f.count=34*2;f.visible=o>.04&&!P.hide;f.material.uniforms.uHeat.value=.25+.5*F.W.dive;
    moveCape(dt,P.gl);X.after(dt);
    /* sparks run up the hem while it burns, and trail from the wings */
    if(!calm&&!P.hide){if(!ST.FPV&&Math.random()<dt*(3+26*FIRE.value)){hem(Math.random(),h);spark(h.x,h.y,h.z,(Math.random()-.5)*2,.8+Math.random()*2,(Math.random()-.5)*2,{d:.5+Math.random()*.5})}
      if(P.gl&&o>.6)for(const t of F.TIP)if(Math.random()<dt*34)spark(t.x,t.y,t.z,(Math.random()-.5)*1.4,(Math.random()-.5)*1.4,(Math.random()-.5)*1.4,{d:.7+Math.random()*.7,s:.02,c:Math.random()<.4?HOT:WARM})}
    if(o>.3&&!ST.FPV&&!P.hide)spot(h.set(P.x,P.y+1.2,P.z),2.6,WARM,0,.16*min(1,o));
    last(dt);heat+=(max(X.glow(),.75*min(1,o))-heat)*(1-Math.exp(-dt*9));look.light(min(1,heat),now.night);look.eyes(ST.FPV)},
  on(){const l=[...capeParts,...wings,...X.parts()];keep(...l);SCENE.add(...l);resetCape()},off(){X.reset();F.resetWings();for(const m of[...capeParts,...wings,...X.parts()])m.removeFromParent()},
};
export const make=async()=>{look=dress();makeCape();wings=makeWings();/* beams and outlines of the raven wings are not drawn */fan=[wings[0],{visible:false},{...gone},{visible:false}];X.make();return{...look,kit}};
