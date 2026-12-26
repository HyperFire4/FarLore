/* The wind leap of the Wind Rider. He gathers the wind for as long as the jump button is held, and lets it throw him up into the sky.
   A short press is an ordinary jump. walk.js moves him, this file only says when and how hard */
import {ST,P,key,rises} from './state.js';
import {min,max,mix,ss,sin,cos} from './palette.js';
import {A} from './region.js';
import {WHO} from './hero.js';
import {burst,moveGust,stopGust,useFloor as useAir} from './gust.js';
import {WATER} from './land.js';

/* a press shorter than TAP seconds is a jump. After FULL more seconds he can gather no more */
const TAP=.2,FULL=.95,big=()=>A.id==='giants';
/* how high he is thrown, in metres: in the city of the giants everything is taller */
const height=k=>big()?mix(16,120,k):mix(10,52,k);
export const heldJump=()=>!!key.Space||rises.size>0;
export const gathered=()=>P.charge>TAP?min(1,(P.charge-TAP)/FULL):0;
let shown=0,full=false,off=0;
export const begin=()=>{if(!WHO.leap||!heldJump())return false;P.charge=.001;P.imp=0;off=0;full=false;return true};
export const calmDown=()=>{P.charge=0;P.leap=null;shown=0;full=false;stopGust()};
/* hop: the ordinary jump. mx, mz, m: where he wants to go */
export const gather=(dt,hop,m)=>{
  if(!(P.charge>0))return;
  off=P.gr?0:off+dt;
  /* something else has taken hold of him, or a menu is open: the wind dies down */
  if(ST.mode!=='play'||ST.open||P.sea||P.ride||P.edge||P.climb||P.sit||P.gl||P.act||P.swing||off>1.6){P.charge=0;return}
  if(heldJump()){P.charge+=dt;if(!full&&gathered()>=1){full=true;ST.onGathered?.()}return}
  const k=gathered(),wet=P.swim;if(!k){const t=P.charge;P.charge=0;hop(t);return}
  P.charge=0;P.vy=Math.sqrt(48*height(k));P.y+=.05;P.gr=false;P.swim=false;P.turn=P.roll=null;P.wind=0;P.airT=0;
  P.leap={k,t:0,up:P.vy/24,pitch:ST.pitch};if(m>.05){P.v=max(P.v,(8+12*k)*(big()?1.7:1));P.fling=1}else P.v*=.3;
  burst(k,1,wet);ST.onLeap?.(k)};
/* the last metres down after a leap: a cushion of wind under him. g: the ground below him. What he is about to fly over counts too. Gives back how fast he may fall */
export const cushion=g=>{if(P.vy>-9)return -42;const a=ST.mdir,k=P.v*.3,x=P.x+sin(a)*k,z=P.z+cos(a)*k;return -Math.sqrt(70+130*max(0,P.y-max(g,floor(x,z,P.y,.35),WATER(x,z)-1.1)))};
let floor=null;export const useFloor=f=>{floor=f;useAir(f)};
export const landed=(v,wet)=>{const l=P.leap;P.leap=null;if(l&&v>5)burst(.25+.3*l.k,0,wet)};
export const moveLeap=dt=>{const l=P.leap;if(l){l.t+=dt;if(P.gr||P.gl||P.sea||P.swing||P.ride||P.edge)P.leap=null}
  const k=gathered();shown+=((k?.3+.7*k:0)-shown)*(1-Math.exp(-dt*(k?9:16)));if(shown<.01)shown=0;moveGust(dt,shown,P.leap?ss(3,20,P.vy):0,P.swim&&P.gr)};
