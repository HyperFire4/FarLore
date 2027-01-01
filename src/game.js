/* The running game: builds the world, draws every frame, and offers simple actions to the menus and controllers */
import './world/index.js';
import {ST,P,intent,key} from './world/state.js';
import {R,S,cam,sun,place} from './world/ink.js';
import {leafFi} from './world/kit.js';
import {AS} from './world/animation.js';
import {step,canDive,warp,jump as hop,setView,size,SPOT as TOWN,ground} from './world/walk.js';
import {sit as tryout} from './world/moves.js';
import {WHO} from './world/hero.js';
import {draw} from './world/bloom.js';
import {EARLY} from './world/early.js';
import {warmer} from './world/warm.js';
import {again} from './heal.js';
import {dash} from './world/swim.js';
import {A,has,swap,abort,spec} from './world/region.js';
import {TIMES,COL,NUM,now} from './world/palette.js';
import {GROVE} from './world/wild.js';
import {FLAME,GIANTS,WATER,NORTH,NIGHT,CLOCK,HANG,REGIONS} from './places.js';
import {startShots,stopShots,daybreak} from './shots.js';
import {pollGamepad} from './input.js';
import {setHero,heroNow,HEROES,arm} from './heroes/index.js';export {arm};

/* every place in the menu, in all regions */
export const SPOT=[...TOWN,...FLAME,...GIANTS,...WATER,...NORTH,...NIGHT,...CLOCK,...HANG];
export {setView,warp,ground,daybreak};
export const TIMES_OF_DAY=['Day','Dusk','Night'];
const store={get(k){try{return JSON.parse(localStorage.getItem('farlore.'+k))}catch(e){return null}},set(k,v){try{localStorage.setItem('farlore.'+k,JSON.stringify(v))}catch(e){}}};
export {store,HEROES,heroNow};
/* who is played, kept on this device */
export const chooseHero=async id=>{if(await setHero(id)){store.set('hero',id);ST.onHero?.()}};
export const lastHero=async()=>{const id=store.get('hero');if(id)try{await setHero(id)}catch(e){console.error(e)}};

/* the button that sits down also dives on wings, and sinks in the sea */
const sinks=()=>canDive()||!!P.sea;export {sinks as canDive};
export const jump=()=>{if(ST.mode==='play'&&!ST.open&&!WHO.kit?.hop())hop()};
/* the five ways to fight, for a hero who can: 0 the main attack (held down it goes on), 1 to 3 the specials, 4 the great one */
export const fight=(i,on)=>{const f=WHO.kit?.fight;if(!f)return false;if(!on)return f.release(i);return ST.mode==='play'&&!ST.open&&f.press(i)};
export const fightState=()=>WHO.kit?.fight?.state()??null;export const deeds=()=>WHO.kit?.fight?.DEEDS??null;
/* the special ability of a character, held down for as long as it should last */
export const ability=on=>{if(P.sea){if(on&&ST.mode==='play'&&!ST.open)dash();else WHO.kit?.release();return}if(!on)WHO.kit?.release();else if(ST.mode==='play'&&!ST.open)WHO.kit?.press()};
export const armed=()=>!!WHO.kit?.armed?.();
export const sit=()=>ST.mode==='play'&&!ST.open&&WHO.kit?.stow?.()?true:ST.mode!=='play'||ST.open||P.gl||P.sea||!P.gr?null:tryout();
/* what a place offers him right where he stands, such as entering a train: its own button, and the one that sits down */
let said='';const offer=()=>ST.mode==='play'&&!ST.open&&!busy?A?.offer?.()??null:null;export const offered=()=>offer()?.text??'';
export const take=()=>{const o=offer();if(!o)return false;o.go();return true};
export const toggleView=()=>{if(ST.mode!=='play')return;/* some weapons are only seen from outside */const later=WHO.kit?.fight?.viewLater?.();if(typeof later==='boolean'){ST.onSay?.(later?'First person comes back when the bow is put away':'Staying in third person');return}setView(!ST.FPV);ST.onView?.()};
export const setTime=t=>{ST.auto=t==='auto';ST.clock=0;if(!ST.auto)ST.tod=+t;ST.onTime?.()};
export const nextTime=()=>setTime((ST.tod+1)%3);

/* ---- drawing quality. Auto lowers detail step by step when frames are slow ---- */
const shadows=n=>{if(sun.shadow.mapSize.x===n)return;sun.shadow.mapSize.set(n,n);sun.shadow.map?.dispose();sun.shadow.map=null};
/* Loading and the first look around are always bumpy, so the first seconds are not counted. Sharpness is the last thing to go,
   it never drops below one pixel per point, and detail comes back when frames are quick again */
const FULL=Math.min(devicePixelRatio,1.5),STEPS=[()=>{leafFi.visible=true;ST.dim=false;shadows(2048);ST.pr=FULL},()=>{shadows(1024)},()=>{leafFi.visible=false},()=>{ST.pr=Math.max(1,FULL*.8)},()=>{ST.pr=Math.min(FULL,1);/* the soft glow covers much of the screen: slow machines go without */ST.dim=true},()=>{ST.pr=Math.min(FULL,.85)}];
let slow=0,cnt=0,lvl=0,good=0,wait=0,tried=0;
export const settleQuality=()=>{wait=240;slow=cnt=good=0};
const level=n=>{lvl=n;for(let i=0;i<=n;i++)STEPS[i]();size();wait=40};
const watch=ms=>{if(ST.quality!=='auto'||document.visibilityState!=='visible'||ms>=120)return;if(wait>0){wait--;return}slow+=ms;if(++cnt<90)return;const a=slow/90;slow=cnt=0;
  if(a>27&&lvl<STEPS.length-1){good=0;level(lvl+1)}else if(a<17.6&&lvl>0&&tried<3){if(++good>=8){good=0;tried++;level(lvl-1)}}else good=0};

export const setQuality=q=>{ST.quality=q;lvl=0;settleQuality();ST.pr=q==='low'?Math.min(1,FULL*.8):Math.min(devicePixelRatio,q==='high'?2:1.5);leafFi.visible=q!=='low';ST.dim=q==='low';shadows(q==='low'?1024:2048);size()};

/* ---- home screen and play ---- */
export const goHome=sunrise=>{save();ST.mode='home';ST.open=false;setView(false);ST.onView?.();startShots(sunrise)};
export const saved=()=>{const s=store.get('place');return s&&[s.x,s.y,s.z,s.a].every(Number.isFinite)?{...s,r:REGIONS[s.r]?s.r:'town'}:null};
export const play=spot=>{
  if(busy)return;const s0=saved(),want=spot?spot[5]:s0?s0.r:'town';if(want!==A.id)return travel(want,spot??['',s0.x,s0.z,s0.a-Math.PI,s0.y]);
  if(ST.mode!=='play'){stopShots();const s=saved();setTime(s?.tod??0);if(!spot&&s){warp(s.x,s.z,s.a-Math.PI,s.y);ST.pitch=.06}else if(!spot)spot=SPOT[0]}
  if(spot){warp(spot[1],spot[2],spot[3],spot[4]);ST.pitch=spot[6]??(spot===SPOT[0]?.06:-.03)}
  ST.mode='play';settleQuality()};
/* the place the hero is in, or on the home screen the one where he will go on playing */
export const here=()=>ST.mode==='play'?A.id:ST.going??saved()?.r??A.id;
const save=()=>{if(ST.mode==='play'&&P.gr)store.set('place',{r:A.id,x:P.x,y:P.y,z:P.z,a:P.a,tod:ST.auto?'auto':ST.tod})};
setInterval(save,3000);addEventListener('pagehide',save);

/* ---- going to another region: loading screen up, old place off the graphics card, new place built or brought back ---- */
let busy=false;const paint=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,20)));
const BUILD={flame:()=>import('./flame/index.js'),giants:()=>import('./giants/index.js'),water:()=>import('./water/index.js'),north:()=>import('./north/index.js'),night:()=>import('./night/index.js'),clock:()=>import('./clock/index.js'),hang:()=>import('./hang/index.js')};
/* the files of the other places are fetched beforehand, one after the other: on the home screen, in a menu, or near the portals, never in the middle of play */
const early=async()=>{if(navigator.connection?.saveData)return;const nap=ms=>new Promise(r=>setTimeout(r,ms)),calm=()=>!busy&&(ST.mode==='home'||ST.open||ST.mode==='play'&&A?.id==='town'&&Math.hypot(P.x-GROVE.x,P.z-GROVE.z)<140);await nap(1200);
 for(const id of['hang','clock','night','north','water','giants','flame']){while(!calm())await nap(1000);if(!has(id))await BUILD[id]().catch(()=>{});await nap(400)}};
export const travel=async(id,spot)=>{if(busy||id===A.id)return;busy=true;ST.going=id;const from=A.id,was=ST.mode,tod=ST.mode==='play'?ST.tod:saved()?.tod??0,info=REGIONS[id];ST.onTravel?.({on:true,id,title:info.title,tint:info.tint,text:'Stepping through',p:0});stopShots();ST.mode='travel';ST.place='Travelling to '+info.title;
  try{await new Promise(r=>setTimeout(r,window.HOLD?0:420));await paint();
    if(has(id)){for(const[i,t]of(info.lines??['Lighting the fires','Warming the lava','Opening the gates']).entries()){ST.onTravel?.({text:t,p:(i+1)/4});await paint();if(!i)swap(id)}}
    else{const m=await BUILD[id]();place(info);const W=warmer(info.bloom);let seen=0;for(const[i,[t,f]]of m.STEPS.entries()){ST.onTravel?.({text:t,p:.94*i/m.STEPS.length});/* the screen moves on a few times a second, more often would only cost time */if(performance.now()-seen>180){await paint();seen=performance.now()}const t0=performance.now();await f();if(import.meta.env.DEV||window.HOLD)(window.STEPMS??=[]).push([t,Math.round(performance.now()-t0)]);W.more()}
      ST.onTravel?.({text:'Letting in the light',p:.94});await W.done(k=>ST.onTravel?.({p:.94+.05*k}))}
  }catch(e){console.error(e);place(REGIONS[from]);/* an update went live while this page was open, so the files it asks for are gone: load the page anew and go there */if(/import|module|fetch/i.test(e?.message)&&again(id,'update'))return;ST.going=null;abort(from);ST.onTravel?.({on:false,failed:true});ST.mode=was;busy=false;if(was!=='play')goHome();return}
  const t=spot??spec(id).from?.[from]??spec(id).arrive;warp(t[1],t[2],t[3],t[4]);ST.pitch=t[6]??.02;setTime(tod==='auto'?0:tod);const w=TIMES[ST.tod];for(const c of COL)now[c].set(w[c]);for(const n of NUM)now[n]=w[n];
  ST.onTravel?.({text:'Opening the gates',p:1});await paint();busy=false;ST.going=null;ST.mode='play';frame(16);frame(16);settleQuality();ST.onTravel?.({on:false})};
ST.onPortal=id=>travel(id);
/* the browser took the graphics card away, mostly because it was too busy. A fresh page gets it back */
R.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();if(ST.mode==='play')save();ST.onLost?.(again(ST.going??A?.id??'town','graphics'))});

let last=0;
export const frame=ms=>{if(busy)return;pollGamepad(Math.min(.05,ms/1000));step(Math.min(.05,ms/1000));ST.onFrame?.();{const t=offered()+(ST.pad?'|':'');if(t!==said){said=t;ST.onOffer?.(offered())}}draw(S,cam,A.bloom)};
const loop=n=>{const ms=Math.max(0,n-last);last=n;frame(ms);watch(ms);requestAnimationFrame(loop)};
export const run=async()=>{size();await EARLY.done();goHome(true);frame(16);if(!window.HOLD)requestAnimationFrame(n=>{last=n;loop(n)});early()};
if(window.HOLD!==undefined||import.meta.env.DEV)window.farlore={fight,fightState,setHero,WHO,ability,setTitle:o=>{A.letters=o},ST,P,key,cam,S,R,step,frame,warp,jump,play,goHome,travel,region:()=>A?.id,SPOT,ground,sit,AS,intent,setView,setTime,daybreak};
