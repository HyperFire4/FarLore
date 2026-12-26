/* What the townspeople do: they walk their rounds, stop to talk, mind their stalls, and notice the player */
import {PI,sin,cos,min,max,hypot,atan2} from '../world/palette.js';
import {P,ST} from '../world/state.js';
import {cam} from '../world/ink.js';
import {fwd} from '../world/kit.js';
import {push} from '../world/collide.js';
import {FOLK,play,person} from './crowd.js';

const off=(a,b)=>atan2(sin(b-a),cos(b-a)),turn=(a,b,k)=>a+off(a,b)*k;
/* which movements somebody uses depends on what they carry */
const SET={basket:{go:'walkB',stay:'idleB',hail:'waveB'},crate:{go:'walkC',stay:'idleC'},broom:{go:'rest',stay:'rest'},plain:{go:'walk',stay:'idle',hail:'wave'}};
/* job: 'walk' along way (points, round and round), 'work' with one movement, 'talk' in turns with the others of its group, 'chase' children round and round.
   hours: when they are out, 1 day, 2 dusk, 4 night. lift: how high the step is that they stand on */
export const folk=o=>{const p=person({job:'work',k:0,met:0,shy:0,hail:0,ox:0,oz:0,pace:1.15,hours:7,lift:0,y:0,n:0,...o});p.base=p.a;p.laden=['crate','basket','broom'].find(k=>p.wear.includes(k));p.set=SET[p.laden??'plain'];
 if(p.way){const f=p.from??0,n=p.way.length;[p.x,p.z]=p.way[f];p.k=(f+1)%n;p.a=atan2(p.way[p.k][0]-p.x,p.way[p.k][1]-p.z)}p.home=[p.x,p.z];if(p.job==='work')play(p,p.does??p.set.stay);p.fade=0;return p};
let floor=()=>0;export const onGround=f=>{floor=f;for(const p of FOLK)p.y=f(p.x,p.z,null)+p.lift};
export const tell={say:null};/* somebody says something: told to whoever draws the words */
const say=(p,text,t=2.6)=>{p.say=t*.7;tell.say?.(p,text,t)};
const talkers=new Map,near=[];
/* people come out and go home unseen: far away, or behind his back. now: at once, when the place has just been entered */
let fresh=true;export const refresh=()=>{fresh=true};
const hours=p=>{const out=!!(p.hours&1<<ST.tod);if(out===!p.hid)return;const dx=p.x-cam.position.x,dz=p.z-cam.position.z,d=hypot(dx,dz);if(fresh||d>130||d>14&&dx*fwd.x+dz*fwd.z<-d*.2)p.hid=!out};

let turnNo=0,lx=0,lz=0;
export const live=dt=>{const playing=ST.mode==='play',cx=cam.position.x,cz=cam.position.z;/* a leap to another spot counts as coming anew */if(hypot(cx-lx,cz-lz)>60)fresh=true;lx=cx;lz=cz;turnNo++;near.length=0;
 for(const p of FOLK){hours(p);if(!p.hid&&hypot(p.x-cx,p.z-cz)<42)near.push(p)}
 fresh=false;
 for(const p of FOLK){if(p.hid)continue;p.wait=(p.wait||0)+dt;
  /* far away nobody sees whether they step aside, or whether every frame moves them */
  const c=hypot(p.x-cx,p.z-cz);if(c<42)act(p,p.wait,playing,true);else if(c<90||(turnNo+p.i)%4===0)act(p,p.wait,playing,false);else continue;p.wait=0}};

const act=(p,dt,playing,close)=>{const S=p.set,level=playing&&Math.abs(P.y-p.y)<2.6&&!P.ride,dx=P.x-p.x,dz=P.z-p.z,d=level?hypot(dx,dz):99,to=atan2(dx,dz),run=P.v>4.6;let a=p.a,moved=false;p.met=max(0,p.met-dt);p.shy=max(0,p.shy-dt);
 const busy=p.once||p.shy>0;
 /* somebody comes running straight at them: a start, hands up, a step out of the way */
 if(run&&d<3&&d>.1&&p.shy<=0&&p.startle!==false&&!p.fixed){const l=off(P.a,atan2(-dx,-dz));if(Math.abs(l)<.75){p.shy=1.5;p.hail=0;const r=P.a+(l>0?PI/2:-PI/2);p.ox=sin(r);p.oz=cos(r);if(!p.laden)play(p,'startle',{once:S.stay,over:.1,anew:true});if(p.cry)say(p,p.cry,1.8);p.met=9}}
 let go=false;
 /* along a line to a point, round others and round the player */
 const head=(x,z,pace)=>{let ex=x-p.x,ez=z-p.z;const q=hypot(ex,ez)||1;ex/=q;ez/=q;
  if(close){const round=(ox,oz)=>{const ux=p.x-ox,uz=p.z-oz,m=hypot(ux,uz);if(m>1.7||m<.01||ux*ex+uz*ez>.3*m)return;const s=ux*ez-uz*ex>=0?1:-1,k=(1.7-m)*1.1;ex+=ez*s*k;ez-=ex*s*k*.6};for(const o of near)if(o!==p&&Math.abs(o.x-p.x)<1.7)round(o.x,o.z);if(d<1.7)round(P.x,P.z)}
  const w=atan2(ex,ez);a=turn(p.a,w,min(1,dt*5));const v=pace*max(.25,cos(off(a,w)));p.v+=(v-p.v)*min(1,dt*4);const l=min(p.v*dt,q);p.x+=sin(a)*l;p.z+=cos(a)*l;go=moved=true};
 if(p.shy>0){const k=dt*1.7*max(0,(p.shy-.7)/.8);if(k>0){p.x+=p.ox*k;p.z+=p.oz*k;moved=true}a=turn(p.a,to,min(1,dt*7))}
 else if(p.way){
  if(!(p.hail>0)){const[x,z]=p.way[p.k];/* a point counts as reached when he is there, or has been led past it */
   const q=hypot(x-p.x,z-p.z),b=p.way[(p.k||p.way.length)-1];if(q<.4||q<2.2&&(x-p.x)*(x-b[0])+(z-p.z)*(z-b[1])<0)p.k=(p.k+1)%p.way.length;else head(x,z,p.pace)}
  if(!go)p.v=max(0,p.v-dt*4);
  if(!p.once)play(p,go?(p.job==='chase'?'run':S.go):S.stay,{over:.35})}
 else{const hx=p.home[0]-p.x,hz=p.home[1]-p.z,h=hypot(hx,hz);
  /* pushed away from where they stood: back again, once there is room */
  if(p.back=h>(p.back?.06:.3)&&d>1.7&&!(p.hail>0)&&!p.once){head(p.home[0],p.home[1],.8);play(p,S.go,{over:.3})}
  else{p.v=0;
   if(p.job==='talk'){let g=talkers.get(p.group);if(!g)talkers.set(p.group,g={t:0,who:0,l:[]});if(!g.l.includes(p))g.l.push(p);if(g.l[0]===p&&(g.t-=dt)<=0){g.t=3.6+(ST.time*7+p.i)%2;g.who=(g.who+1)%g.l.length}const me=g.l[g.who]===p;p.at=g.l[g.who];if(!p.once&&!(p.hail>0)){play(p,me?'talk':p.quiet??'listen',{over:.5});if(me)p.say=.3}}
   else if(!p.once&&!(p.hail>0))play(p,p.does??S.stay,{over:.4});
   if(!(p.hail>0))a=turn(p.a,p.base,min(1,dt*3))}}
 /* the player comes near: a look, and the first time a greeting */
 let look=0,up=0;
 if(d<7||p.hail>0){const front=Math.abs(off(p.a,to));if(front<2.1){look=max(-1.15,min(1.15,off(a,to)));up=max(-.35,min(.35,atan2(p.y+1.55*p.size-(P.y+1.6),max(1,d))))}
  if(d<4.4&&(front<1.5||p.job==='talk')&&!run&&p.met<=0&&!busy){p.met=60;const words=ST.tod===2&&p.late||p.hello;if(words&&room())say(p,words);const g=p.greet===undefined?S.hail:p.greet;p.hail=!g?0:p.job==='talk'?3.6:2.4;if(g)play(p,g,{once:p.does&&!p.way?p.does:S.stay,over:.22,anew:true})}}
 else if(p.at&&p.at!==p&&close)look=max(-1,min(1,off(a,atan2(p.at.x-p.x,p.at.z-p.z))));
 if(p.hail>0){p.hail-=dt;a=turn(p.a,to,min(1,dt*3.5))}
 p.wl=look;p.wu=up;p.a=a;
 if(d<4&&!p.fixed){/* nobody stands inside of the player, and nobody is pushed into a wall */if(d<.62&&d>.01){p.x-=dx/d*(.62-d);p.z-=dz/d*(.62-d);moved=true}if(moved)push(p,.28)}
 if(moved)p.y+=(floor(p.x,p.z,p.y)-p.y)*min(1,dt*14)};
/* never more than three greetings in a short while, or the square would be full of words */
let last=[];const room=()=>{last=last.filter(t=>ST.time-t<3&&ST.time>=t);if(last.length>2)return false;last.push(ST.time);return true};
