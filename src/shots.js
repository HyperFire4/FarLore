/* The scene behind the home screen: the hero stands on the Sky Blade before the giant letters, and the camera sways slowly.
   Every region can have its own spot for it (letters, in finish). The first time it opens at night and the sun comes up. */
import {Vector3} from 'three';
import {ST,P} from './world/state.js';
import {TIMES,COL,NUM,now,calm} from './world/palette.js';
import {A} from './world/region.js';
import {warp,size} from './world/walk.js';
import {showTitle,hideTitle} from './world/title.js';

/* at: x, z, yaw, height of the hero. far: how far ahead the letters stand, foot: height they stand at, s: a tenth of their height.
   from, look: camera and where it looks [right, up, forward], seen from the hero. tall: what changes in an upright window */
const TOWN={at:[0,6,0,26],far:134,foot:5,s:3.7,from:[-6,7.5,-14],look:[-5.5,2.6,20],tall:{s:2.55,foot:9,from:[-1.6,6,-16],look:[-1.6,3.4,20]}};
/* a wide window shows this much to the side, an upright one that much (tangent of half the view) */
const WIDE=1.0264,TALL=.34,FOV=Math.PI/6;
/* how long day, dusk and night stay, in seconds */
const STAY=[34,16,20];

let t=0,clock=0,k=null,tall=false;const L=new Vector3(),pos=new Vector3();
const world=(o,v)=>{const[x,z,a,y]=k.at,s=-Math.sin(a),c=-Math.cos(a);return v.set(x+s*o[2]-c*o[0],y+o[1],z+c*o[2]+s*o[0])};
const upright=()=>innerWidth/innerHeight<1.2;
const place=()=>{const T0=A.letters??TOWN;tall=upright();k=tall?{...T0,...T0.tall}:T0;world([k.dx??0,0,k.far],pos);showTitle(tall?'tall':'wide',k.s,pos.x,k.foot,pos.z,k.at[2])};
/* light and colours of a time of day, at once */
const light=n=>{ST.tod=n;const w=TIMES[n];for(const c of COL)now[c].set(w[c]);for(const q of NUM)now[q]=w[q]};
/* the hero rides a slow breeze (swim: or drifts through the sea) and stays before the letters. Runs before the hero is drawn */
const hover=dt=>{if(!calm)t+=dt;const[x,z,a,y]=k.at,u=Math.sin(t*.42)*1.1,s=-Math.sin(a),c=-Math.cos(a);P.x=x-c*u;P.z=z+s*u;P.y=y+1.3+Math.sin(t*.8)*.38;P.a=a+Math.PI-Math.cos(t*.42)*.10;P.v=k.swim?5:9;P.vy=0;P.gr=!!k.swim;P.gl=!k.swim};
const cine=(cam,dt)=>{if(upright()!==tall)place();
  if(!calm&&(clock+=dt)>STAY[ST.tod]){clock=0;ST.tod=(ST.tod+1)%3}
  const a=innerWidth/innerHeight,e=Math.sin(t*.11);
  world([k.from[0]+e*2.2,k.from[1]+Math.sin(t*.17)*.7,k.from[2]],pos);world([k.look[0]+e*.7,k.look[1],k.look[2]],L);cam.position.copy(pos);
  const fov=2*Math.atan(Math.max(tall?0:Math.tan(FOV),(tall?TALL:WIDE)/a))*180/Math.PI;if(Math.abs(cam.fov-fov)>.01){cam.fov=fov;cam.updateProjectionMatrix()}cam.lookAt(L)};
/* sunrise: open at night, and let the day come */
export const startShots=sunrise=>{t=clock=0;place();warp(k.at[0],k.at[1],k.at[2],k.at[3]);P.gr=!!k.swim;P.gl=!k.swim;ST.auto=false;light(sunrise?2:0);ST.ease=1.1;ST.hover=hover;ST.cine=cine};
/* from here the colours of the day come in */
export const daybreak=()=>{if(ST.cine){ST.tod=0;clock=0}};
export const stopShots=()=>{ST.cine=ST.hover=null;ST.ease=0;hideTitle();size()};
