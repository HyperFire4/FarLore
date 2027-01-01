/* What the townspeople do: they walk their rounds, shop, work, chat, and notice the player */
import {PI,sin,cos,min,max,hypot,atan2} from '../world/palette.js';
import {P,ST} from '../world/state.js';
import {cam} from '../world/ink.js';
import {fwd} from '../world/kit.js';
import {WHO} from '../world/hero.js';
import {push} from '../world/collide.js';
import {FOLK,play,person,don,take,give} from './crowd.js';
import {HELLO,BOTHER,CHAT} from './lines.js';

const off=(a,b)=>atan2(sin(b-a),cos(b-a)),turn=(a,b,k)=>a+off(a,b)*k,pick=l=>l[Math.random()*l.length|0];
/* the same words are not heard twice in a row */
const heard=[];const fresh1=l=>{let t=pick(l);for(let i=0;i<6&&heard.includes(t);i++)t=pick(l);heard.push(t);if(heard.length>40)heard.shift();return t};
/* which movements somebody uses depends on what they carry. free: both hands can answer */
const SET={basket:{go:'walkB',stay:'idleB',hail:'waveB'},crate:{go:'walkC',stay:'idleC'},broom:{go:'rest',stay:'rest'},spade:{go:'rest',stay:'rest'},case:{go:'walk',stay:'idle',hail:'waveL'},bag:{go:'walk',stay:'idle',hail:'waveL'},wrench:{go:'walk',stay:'idle',hail:'waveL'},mug:{go:'walk',stay:'drink'},spear:{go:'walkS',stay:'guard'},lamp:{go:'walkL',stay:'idleL'},sun:{go:'walkU',stay:'idleU'},book:{go:'read',stay:'read'},rod:{go:'fish',stay:'fish'},can:{go:'water',stay:'water'},lute:{go:'lute',stay:'lute'},hammer:{go:'hammer',stay:'hammer'},plain:{go:'walk',stay:'idle',hail:'wave',free:true}};
const load=(p,w)=>{p.laden=w;p.set=SET[w??'plain']};
/* job: 'walk' along way (points: x, z, height or nothing, a stop or nothing), 'beside' somebody (lead), 'work' with one movement, 'talk' in turns with the others
   of its group, 'chase' children round and round. brain: takes over, see voyage.js.
   hold: they keep the height of their way, for bridges the ground knows nothing of. hours: when they are out, 1 day, 2 dusk, 4 night. say: whose words they use. temper: how they take it when somebody runs into them */
export const folk=o=>{const p=person({job:'work',k:0,met:0,shy:0,hail:0,ox:0,oz:0,pace:1.15,hours:7,y:0,lift:0,rest:0,bo:0,boT:0,near:0,temper:'kind',say:'any',...o});p.words=p.say;p.say=0;p.base=p.a;load(p,Object.keys(SET).find(k=>p.wear.includes(k)));
 if(p.way){const f=p.from??0,n=p.way.length;[p.x,p.z]=p.way[f];if(p.way[f][2]!=null)p.y=p.way[f][2];p.k=(f+1)%n;leg(p);p.a=atan2(p.way[p.k][0]-p.x,p.way[p.k][1]-p.z)}p.home=[p.x,p.z];if(p.job==='work')play(p,p.does??p.set.stay);p.fade=0;return p};
/* a new stretch of the way begins: remember its height and length, for ways that are given with heights */
const leg=p=>{const w=p.way[p.k];p.y0=p.y;p.q0=max(.1,hypot(w[0]-p.x,w[1]-p.z))};
let floor=()=>0;export const onGround=f=>{floor=f;for(const p of FOLK)if(p.exact==null&&!p.hold&&!(p.way&&p.way[p.from??0][2]!=null))p.y=f(p.x,p.z,p.lvl??null)+p.lift;else if(p.exact!=null)p.y=p.exact};
export const tell={say:null};/* somebody says something: told to whoever draws the words */
export const speak=(p,text,t)=>{t??=1.5+text.length*.045;p.say=t*.75;tell.say?.(p,text,t)};
const line=p=>{if(p.hello&&!p.said){p.said=true;return p.hello}/* some know the hero by his face */const him=HELLO[WHO.id];if(him&&p.temper!=='kid'&&Math.random()<(HELLO.known??.2))return fresh1(him);const own=HELLO[p.words];return fresh1(ST.tod===2&&(p.words==='any'||p.words==='stroll')?HELLO.late:own&&(p.words!=='any'&&Math.random()<.85||p.words==='any')?own:HELLO.any)};
const near=[];
/* people come out and go home unseen: far away, or behind his back. At once when the place has just been entered */
let fresh=true;export const refresh=()=>{fresh=true};
const hours=p=>{const out=!!(p.hours&1<<ST.tod);if(p.brain||out===!p.hid)return;const dx=p.x-cam.position.x,dz=p.z-cam.position.z,d=hypot(dx,dz);if(fresh||d>130||d>14&&dx*fwd.x+dz*fwd.z<-d*.2)p.hid=!out};

let turnNo=0,lx=0,lz=0,calmT=0,helloT=0,skyT=0,wasGl=false,fallV=0;
export const live=dt=>{const playing=ST.mode==='play',cx=cam.position.x,cz=cam.position.z;/* a leap to another spot counts as coming anew */if(hypot(cx-lx,cz-lz)>60)fresh=true;lx=cx;lz=cz;turnNo++;near.length=0;calmT-=dt;helloT-=dt;skyT-=dt;
 for(const p of FOLK){hours(p);if(!p.hid&&hypot(p.x-cx,p.z-cz)<42&&Math.abs(p.y-cam.position.y)<30)near.push(p)}
 fresh=false;if(playing)overhead();chats(dt,playing);
 for(const p of FOLK){p.wait=(p.wait||0)+dt;if(p.brain){const c=hypot(p.x-cx,p.z-cz);if(c<90||(turnNo+p.i)%4===0){p.brain(p,p.wait);if(p.aboard||p.hid){p.wait=0;continue}}else continue}
  if(p.hid){p.wait=0;continue}
  /* far away nobody sees whether they step aside, or whether every frame moves them */
  const c=hypot(p.x-cx,p.z-cz);if(c<42)act(p,min(.1,p.wait),playing,true);else if(c<90||p.brain||(turnNo+p.i)%4===0)act(p,p.wait,playing,false);else continue;p.wait=0}};

/* the player sails over their heads, or comes down hard beside them */
const overhead=()=>{const air=!P.gr&&(P.gl||P.leap||P.swing);if(!P.gr)fallV=min(fallV,P.vy);
 if(air&&skyT<=0){const l=near.filter(p=>p.y<P.y-3&&P.y-p.y<26&&hypot(p.x-P.x,p.z-P.z)<16&&!p.once&&!p.aboard);if(l.length){skyT=9;const p=pick(l);speak(p,fresh1(HELLO.sky));for(const q of l.slice(0,5)){q.gaze=2.6;if(q.set.free&&q.job!=='work'&&Math.random()<.5)react(q,q===p?'point':'cheer')}}}
 if(P.gr){if(fallV<-14&&skyT<6){const p=near.filter(p=>hypot(p.x-P.x,p.z-P.z)<5&&Math.abs(p.y-P.y)<2)[0];if(p&&!p.once){skyT=9;speak(p,fresh1(HELLO.fell));if(p.set.free)react(p,'recoil');p.hail=2.2}}fallV=0}};
/* one gesture, and then back to what they were doing */
const react=(p,mv,over=.16)=>play(p,mv,{once:p.set.free&&p.job==='work'&&p.does||p.set.stay,over,anew:true});

/* ---- talk that one overhears: the group closest to him tells its story, then falls quiet for a while ---- */
const GROUPS=new Map;let on=null,quietT=3;
/* change over to the crowd of another place, with its own circles of friends and its own words. It is kept under its name */
const CREWS={};let crew='town';export const crewNow=()=>crew;
const WORDS={HELLO,BOTHER,CHAT},put=(o,n)=>{for(const k in o)delete o[k];Object.assign(o,n)};
export const change=(to,words)=>{if(to===crew)return false;CREWS[crew]={f:floor,c:take(),g:[...GROUPS],w:{HELLO:{...HELLO},BOTHER:{...BOTHER},CHAT:{...CHAT}}};const n=CREWS[to];give(n?.c);if(n)floor=n.f;GROUPS.clear();for(const[k,g]of n?.g??[])GROUPS.set(k,g);const w=n?.w??words;for(const k in WORDS)put(WORDS[k],w[k]);on=null;near.length=0;crew=to;fresh=true;return true};
const chats=(dt,playing)=>{for(const g of GROUPS.values()){g.t-=dt;if(g.t<=0&&g!==on){g.t=3.2+Math.random()*2;g.who=(g.who+1)%g.l.length}}
 if(!on){quietT-=dt;if(!playing||quietT>0||ST.tod===undefined)return;let b=null,d=8.5;for(const g of GROUPS.values()){if(g.done>ST.time&&g.done-ST.time<60||g.l.some(p=>p.hid||p.hail>0||p.shy>0||p.back))continue;const p=g.l[0],q=hypot(p.x-P.x,p.z-P.z)+Math.abs(p.y-P.y)*2;if(q<d){d=q;b=g}}
  if(b){on=b;const L=CHAT[b.topic]??CHAT.friends;b.n=((b.n??Math.random()*L.length|0)+1)%L.length;b.text=L[b.n];b.i=0;b.t=.3;b.gone=0}else quietT=.4;return}
 const g=on,p=g.l[0];if(!playing||hypot(p.x-P.x,p.z-P.z)>13||g.l.some(p=>p.shy>0)){on=null;quietT=4;g.t=1;g.done=ST.time+12;return}
 if(g.t<=0){if(g.i>=g.text.length){on=null;quietT=5;g.t=2;g.done=ST.time+26;return}g.who=(g.first+g.i)%g.l.length;const t=g.text[g.i++],len=1.5+t.length*.05;speak(g.l[g.who],t,len);g.t=len+.25;if(/!$/.test(t)&&g.i===g.text.length&&g.l[g.who].set.free&&!g.sat)g.laugh=true}};
const join=p=>{let g=GROUPS.get(p.group);if(!g)GROUPS.set(p.group,g={t:1,who:0,first:0,l:[],topic:p.topic,done:-99,sat:!!p.sat});if(!g.l.includes(p))g.l.push(p);return g};

/* ---- how they answer when he runs into them ---- */
const GEST={kind:['recoil','startle','shrug'],grumpy:['shoo','scold','palm'],jolly:['recoil','laugh','laugh'],shy:['startle','recoil','palm'],proud:['shrug','scold','palm'],guard:['recoil','scold','palm'],kid:['laugh','cheer','cheer'],busy:['recoil','shoo','palm']};
const bother=(p,dt,d,to,sprint)=>{const l=off(P.a,to+PI),width=Math.abs(sin(l))*d;if(Math.abs(l)>1.2||width>.85)return;
 if(ST.time-p.boT>45)p.bo=0;p.boT=ST.time;const lvl=min(2,Math.floor(p.bo)),wild=sprint||lvl>0;p.shy=wild?1.25:.7;p.cool=wild?5:3;p.hail=0;const r=P.a+(l>0?PI/2:-PI/2);p.ox=sin(r);p.oz=cos(r);p.met=max(p.met,20);if(!wild){p.bo+=.34;return}p.bo++;
 const free=p.set.free&&!p.sat;if(free&&(lvl||Math.random()<.8))react(p,lvl===0&&Math.random()<.3?pick(['recoil','shrug']):GEST[p.temper][lvl]);
 if(calmT<=0&&Math.random()<[.4,.8,1][lvl]){calmT=3.5;speak(p,fresh1(BOTHER[free||p.temper==='guard'||p.temper==='kid'?p.temper:'busy'][lvl]))}};

const act=(p,dt,playing,close)=>{const S=p.set,level=playing&&Math.abs(P.y-p.y)<2.6&&!P.ride,dx=P.x-p.x,dz=P.z-p.z,d=level?hypot(dx,dz):99,to=atan2(dx,dz),run=P.v>4.6,sprint=P.v>ST.speed*1.2;let a=p.a,moved=false;p.met=max(0,p.met-dt);p.shy=max(0,p.shy-dt);p.cool=max(0,(p.cool||0)-dt);
 const busy=p.once||p.shy>0;
 if(run&&d<1.8&&d>.1&&p.cool<=0&&!p.fixed)bother(p,dt,d,to,sprint);
 let go=false;
 /* along a line to a point, round others and round the player */
 const head=(x,z,pace)=>{let ex=x-p.x,ez=z-p.z;const q=hypot(ex,ez)||1;ex/=q;ez/=q;
  if(close&&!p.strict){const round=(ox,oz)=>{const ux=p.x-ox,uz=p.z-oz,m=hypot(ux,uz),R=p.job==='beside'?.9:1.5;if(m>R||m<.01||ux*ex+uz*ez>.3*m)return;const s=ux*ez-uz*ex>=0?1:-1,k=(R-m)*1.1;ex+=ez*s*k;ez-=ex*s*k*.6};for(const o of near)if(o!==p&&o!==p.lead&&o.lead!==p&&Math.abs(o.x-p.x)<1.5&&Math.abs(o.y-p.y)<2)round(o.x,o.z);if(d<1.5)round(P.x,P.z)}
  const w=atan2(ex,ez);a=turn(p.a,w,min(1,dt*5));const v=pace*max(.25,cos(off(a,w)));p.v+=(v-p.v)*min(1,dt*4);const l=min(p.v*dt,q);p.x+=sin(a)*l;p.z+=cos(a)*l;go=moved=true};
 let stop=null;
 if(p.shy>0&&!p.sat){const k=dt*1.6*max(0,(p.shy-.45)/.8);if(k>0&&!p.strict){p.x+=p.ox*k;p.z+=p.oz*k;moved=true}a=turn(p.a,to,min(1,dt*7))}
 else if(p.job==='beside'){const L=p.lead,s=p.side??.72,x=L.x+cos(L.a)*s-sin(L.a)*.12,z=L.z-sin(L.a)*s-cos(L.a)*.12,q=hypot(x-p.x,z-p.z);
  if(q>.18||L.v>.3){if(q>.05)head(x,z,min(2.6,L.v+q*1.3));if(q<.5)a=turn(a,L.a,min(1,dt*4))}else a=turn(p.a,L.a+(s>0?.5:-.5)*-1,min(1,dt*3));
  if(!go)p.v=max(0,p.v-dt*4);if(!p.once)play(p,p.v>.25?(p.v>1.9?'run':S.go):S.stay,{over:.3})}
 else if(p.way){const w=p.way[p.k];
  if(p.rest>0){stop=p.stop;p.rest-=dt;if(stop.a!=null)a=turn(p.a,stop.a,min(1,dt*4))}
  else if(!(p.hail>0)&&w){const x=w[0],z=w[1];/* a point counts as reached when he is there, or has been led past it */
   const q=hypot(x-p.x,z-p.z),b=p.way[p.k-1]??(p.oneway?w:p.way[p.way.length-1]);if(q<.4||q<2.2&&(x-p.x)*(x-b[0])+(z-p.z)*(z-b[1])<0){if(w[3]&&(!w[3].hours||w[3].hours&1<<ST.tod)){p.stop=w[3];p.rest=w[3].t*(.7+Math.random()*.6);if(w[3].swap){const c=w[3].swap===1;don(p,'crate',c);load(p,c?'crate':undefined)}if(w[3].say&&d<9&&calmT<0)speak(p,fresh1(HELLO[w[3].say]))}
    p.k=p.oneway?p.k+1:(p.k+1)%p.way.length;if(p.way[p.k])leg(p)}else{head(x,z,p.pace);if(w[2]!=null){const e=min(1,hypot(x-p.x,z-p.z)/p.q0);p.y=p.y0*e+w[2]*(1-e);moved=false}}}
  if(!go)p.v=max(0,p.v-dt*4);
  if(!p.once)play(p,go?(p.job==='chase'?'run':S.go):stop?.does&&(S.free||stop.any)?stop.does:S.stay,{over:.35})}
 else{const hx=p.home[0]-p.x,hz=p.home[1]-p.z,h=hypot(hx,hz);
  /* pushed away from where they stood: back again, once there is room */
  if(p.back=h>(p.back?.06:.3)&&d>1.7&&!(p.hail>0)&&!p.once){head(p.home[0],p.home[1],.8);play(p,S.go,{over:.3})}
  else{p.v=0;
   if(p.job==='talk'){const g=join(p),me=g.l[g.who]===p;p.at=g.l[g.who];if(!p.once&&!(p.hail>0)){if(g.laugh&&me){g.laugh=false;for(const q of g.l)if(q!==p&&!q.once&&q.set.free)react(q,'laugh',.3)}
     play(p,p.sat?(me?'sitT':'sit'):me?p.tells??'talk':p.quiet??'listen',{over:.5});if(me&&g!==on)p.say=.3}}
   else if(!p.once&&!(p.hail>0))play(p,p.does??S.stay,{over:.4});
   if(!(p.hail>0))a=turn(p.a,p.base,min(1,dt*3))}}
 /* the player comes near: a look, and now and then a greeting */
 let look=0,up=0;
 if(d<6||p.hail>0){const front=Math.abs(off(p.a,to));if(front<2.1){look=max(-1.15,min(1.15,off(a,to)));up=max(-.35,min(.35,atan2(p.y+(p.sat?1.2:1.55)*p.size-(P.y+1.6),max(1,d))))}
  if(d<2.7&&front<1.6&&!run&&!busy){p.near+=dt;
   if(p.met<=0&&helloT<=0&&!(on&&p.job==='talk')){p.met=80;helloT=2.2;speak(p,line(p));const g=p.greet===undefined?S.hail:p.greet;p.hail=p.job==='talk'?2.6:2;if(p.sat)p.hail=0;else if(g&&(S.free||g===S.hail))play(p,g,{once:p.does&&!p.way&&p.job!=='talk'?p.does:S.stay,over:.22,anew:true})}
   /* he stands there and stares */
   else if(p.near>9&&P.v<.3&&helloT<=0&&!on){p.near=-25;helloT=3;speak(p,fresh1(HELLO.stare));if(S.free&&!p.sat&&p.job!=='talk')react(p,'shrug',.25)}}
  else p.near=min(p.near,0)}
 else if(p.gaze>0){p.gaze-=dt;look=max(-1.15,min(1.15,off(a,to)));up=-.5}
 else if(p.at&&p.at!==p&&close)look=max(-1,min(1,off(a,atan2(p.at.x-p.x,p.at.z-p.z))));
 else if(p.lead&&close&&(ST.time*.31+p.i)%3<1)look=max(-.9,min(.9,off(a,atan2(p.lead.x-p.x,p.lead.z-p.z))));
 if(p.hail>0){p.hail-=dt;a=turn(p.a,to,min(1,dt*3.5))}
 p.wl=look;p.wu=up;p.a=p.sat?p.base:a;
 if(d<4&&!p.fixed&&!p.strict){/* nobody stands inside of the player, and nobody is pushed into a wall */if(d<.62&&d>.01){p.x-=dx/d*(.62-d);p.z-=dz/d*(.62-d);moved=true}if(moved)push(p,.28)}
 if(p.hold){if(p.lead)p.y=p.lead.y}else if(moved&&p.exact==null)p.y+=(floor(p.x,p.z,p.y)+p.lift-p.y)*min(1,dt*14)};
