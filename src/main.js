/* Start-up: show the home screen at once, then build the world behind it */
import {ST,P} from './world/state.js';
import {REGIONS} from './places.js';
import {initInput,act,look} from './input.js';
import {makeDeeds} from './deeds.js';
import {left} from './heal.js';
import {initRemote,buzz,announce} from './remote.js';
const $=i=>document.getElementById(i),all=s=>[...document.querySelectorAll(s)],B=document.body.classList,coarse=matchMedia('(pointer:coarse)').matches;
let G=null,tab='places';
const toast=(t,ms=2600)=>{const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),ms)};

const deeds=makeDeeds($('deeds'),{keys:['Q','1','2','3','R'],hit:(i,on)=>act.fight(i,on),turn:(x,y)=>look(x,y)});

/* ---- moving between home and play ---- */
const hint=()=>{const now=G.heroNow(),able=now.ability;$('hint').textContent=now.hint?now.hint[+coarse]:able?coarse?'Hold Swing to fly on your ropes, let go to leap. The dot turns gold where they will land. Jump twice to glide, then hold Dive. Straw men to strike at wait in the Training yard.':'Hold F or the right mouse button to swing, let go to leap. The dot turns gold where your hooks will land. While gliding, hold Shift to dive. Click or press Q to strike, 1, 2, 3 and R for the great moves: straw men wait in the Training yard.':coarse?'Left thumb walks, right thumb looks. Hold Jump to gather the wind, let go to leap high. Press it in the air to glide.':'W A S D to run, drag to look. Hold Space to gather the wind, let go to leap high. Press it in the air to glide.';clearTimeout(hint.t);hint.t=setTimeout(()=>$('hint').textContent='',12000)};
async function play(spot){if(!G)return;const was=ST.mode;if(was==='travel')return;close();const go=G.play(spot);B.add('play');document.activeElement?.blur();await go;if(ST.mode!=='play'){B.remove('play');return}if(was!=='play')hint();announce();sync()}
function home(){close();G.goHome();B.remove('play','nohud');labels();announce();$('bPlay').focus({preventScroll:true})}
function hero(){const n=G.heroNow();for(const b of all('#heroes button'))b.setAttribute('aria-pressed',b.dataset.id===n.id);const a=$('able');a.hidden=!n.ability;if(n.ability)a.textContent=n.ability;$('aim').hidden=!(n.ability||n.aim);deeds.set(G.deeds());announce()}
function labels(){const s=!!G.saved();$('bPlay').textContent=s?'Continue':'Play';$('bFresh').hidden=!s}

/* ---- the menu ---- */
let back=null;
function open(t=tab){if(!G)return;tab=t;spots();if($('sheetBg').hidden)back=document.activeElement;ST.open=true;$('sheetBg').hidden=false;$('sheetF').hidden=ST.mode!=='play';
  for(const b of all('[data-tab]'))b.setAttribute('aria-selected',b.dataset.tab===t);for(const p of all('.pane'))p.classList.toggle('on',p.dataset.pane===t);sync();document.querySelector(`[data-tab=${t}]`).focus({preventScroll:true})}
function close(){ST.open=false;$('sheetBg').hidden=true;if(ST.mode!=='play'&&back?.isConnected)back.focus({preventScroll:true});back=null}
all('[data-open]').forEach(b=>b.onclick=()=>open(b.dataset.open));all('[data-tab]').forEach(b=>b.onclick=()=>open(b.dataset.tab));
$('sheetX').onclick=$('bResume').onclick=close;$('sheetBg').onclick=e=>{if(e.target===$('sheetBg'))close()};$('bHome').onclick=home;
$('bPlay').onclick=()=>play();$('bFresh').onclick=()=>play(G.SPOT[0]);
$('hMenu').onclick=()=>open('places');

/* ---- settings, kept on this device ---- */
const set={time:'0',quality:'auto',sens:1,speed:6,flip:false};
const keep=()=>{G.store.set('settings',{quality:set.quality,sens:set.sens,speed:set.speed,flip:set.flip})};
function sync(){const press=(id,v)=>all('#'+id+' button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===String(v)));press('sTime',ST.auto?'auto':ST.tod);press('sQual',set.quality);$('sTime').closest('fieldset').hidden=ST.mode!=='play';$('sSens').value=set.sens;$('sSpd').value=set.speed;$('sFlip').checked=set.flip;
  $('hTime').textContent=ST.auto?'Auto':['Day','Dusk','Night'][ST.tod];$('hView').textContent=ST.FPV?'Third person':'First person'}
function apply(){ST.sens=set.sens;ST.speed=set.speed;ST.flip=set.flip}
all('#sTime button').forEach(b=>b.onclick=()=>{G.setTime(b.dataset.v);sync()});
all('#sQual button').forEach(b=>b.onclick=()=>{set.quality=b.dataset.v;G.setQuality(set.quality);sync();keep()});
$('sSens').oninput=e=>{set.sens=+e.target.value;apply();keep()};$('sSpd').oninput=e=>{set.speed=+e.target.value;apply();keep()};$('sFlip').onchange=e=>{set.flip=e.target.checked;apply();keep()};

/* arrow keys and gamepads move through any menu on screen */
const items=()=>[...(ST.open?$('sheet'):$('menu')).querySelectorAll('button,input')].filter(e=>e.offsetParent);
act.move=d=>{B.add('keys');const l=items(),i=l.indexOf(document.activeElement);l[i<0?0:(i+d+l.length)%l.length]?.focus()};
act.press=()=>{const e=document.activeElement;if(items().includes(e))e.click();else act.move(1)};
addEventListener('keydown',e=>{if(!G||(ST.mode==='play'&&!ST.open)||e.target.type==='range')return;const d={ArrowDown:1,ArrowUp:-1,...(ST.open?{}:{ArrowRight:1,ArrowLeft:-1})}[e.code];if(d){e.preventDefault();act.move(d)}
  if(e.code==='Tab')B.add('keys');if(e.code==='Tab'&&ST.open){const l=items(),i=l.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===l.length-1){e.preventDefault();l[e.shiftKey?l.length-1:0].focus()}}});

/* the Places menu: every spot of the place the hero is in, and only the names of the others, which lead to their first spot.
   The menu and the phone show the same */
const spotsOf=(id,part)=>G.SPOT.map((s,i)=>i).filter(i=>G.SPOT[i][5]===id&&G.SPOT[i][7]===part);
const lands=()=>Object.keys(REGIONS).filter(id=>id!==G.here()).map(id=>({title:REGIONS[id].title,tint:REGIONS[id].tint,i:spotsOf(id)[0]})).filter(l=>l.i!==undefined);
const groups=()=>{const id=G.here(),r=REGIONS[id];return[{title:'You are here: '+r.title,list:spotsOf(id)},...Object.entries(r.parts??{}).map(([p,title])=>({title,list:spotsOf(id,p)}))]};
function spots(){const head=t=>{const h=document.createElement('h3');h.textContent=t;return h},button=(i,t)=>{const s=G.SPOT[i],b=document.createElement('button');b.textContent=t??s[0];b.onclick=()=>play(s);return b};
  $('spots').replaceChildren(head('Other kingdoms'),...lands().map(l=>{const b=button(l.i,l.title);b.className='land';b.style.setProperty('--tint',l.tint);return b}),...groups().flatMap(g=>[head(g.title),...g.list.map(i=>button(i))]));document.querySelector('[data-pane=places]').scrollTop=0}

initInput();
initRemote({toast,spots:()=>G?G.SPOT.map(s=>s[0]):[],groups:()=>G?groups():[],lands:()=>G?lands():[],travel:i=>{const s=G?.SPOT[i];if(s)play(s)},
  heroes:()=>G?G.HEROES.map(h=>({name:h.name,on:h===G.heroNow()})):[],hero:i=>{const h=G?.HEROES[i];if(h)choose(h)},ability:()=>G?.heroNow().ability,dive:()=>ST.mode==='play'&&!!G?.canDive(),away:()=>!!G?.armed(),offer:()=>G?.offered(),deeds:()=>G?.deeds()?.map(({id,name,long,cool})=>({id,name,long,cool}))??[],fight:()=>G?.fightState()});
/* the button that sits down also dives, and puts away what he holds */const sitText=()=>{const t=G.canDive()?'Dive':G.armed()?'Put away':'Sit',e=$('sit');if(e.textContent!==t)e.textContent=t};
setInterval(()=>{if(G&&ST.mode==='play'){deeds.state(G.fightState());sitText()}},90);

/* choosing a character: his own files are fetched the first time */
let busy=false;
async function choose(h){if(busy||ST.mode==='travel')return;busy=true;const b=document.querySelector(`#heroes [data-id=${h.id}]`);b?.classList.add('wait');
  try{await G.chooseHero(h.id);if(ST.mode==='play'){close();hint()}}catch(e){console.error(e);toast(h.name+' did not load. Check your connection and try again.')}b?.classList.remove('wait');busy=false}

/* let the home screen paint first: building the world keeps the browser busy for a few seconds */
const paint=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,60)));
(async()=>{
  await Promise.race([document.fonts.load('46px "Lilita One"'),new Promise(r=>setTimeout(r,1500))]);await paint();
  G=await import('./game.js');
  Object.assign(act,{jump:G.jump,fight:G.fight,fights:()=>!!G.fightState(),ability:G.ability,take:G.take,sit:()=>{if(!G.take()&&G.sit()===false)toast('Nothing to sit on here. Try a bench, a step or a low wall.')},view:G.toggleView,time:()=>{if(ST.mode==='play'){G.nextTime();toast(G.TIMES_OF_DAY[ST.tod])}},menu:()=>{if(ST.open)close();else if(ST.mode==='play')open()},start:()=>{if(ST.mode==='home')play()}});
  $('hTime').onclick=e=>{G.nextTime();e.currentTarget.blur()};$('hView').onclick=e=>{G.toggleView();e.currentTarget.blur()};
  for(const h of G.HEROES){const b=document.createElement('button'),i=new Image(),n=document.createElement('b'),t=document.createElement('span');b.dataset.id=h.id;i.loading='lazy';i.alt='';i.width=400;i.height=440;i.src=`./heroes/${h.id}.webp`;n.textContent=h.name;t.textContent=h.text;const w=document.createElement('small');w.textContent=h.title;n.append(w);b.append(i,n,t);b.onclick=()=>choose(h);$('heroes').append(b)}
  /* a fight, felt in the hand */const rumble=(ms,k)=>{if(ST.pad)for(const p of navigator.getGamepads?.()??[])p?.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:Math.min(1,k*.4),weakMagnitude:Math.min(1,k*.5)}).catch(()=>{})};
  ST.onHit=k=>{buzz(12+k*26|0);rumble(60+k*50,k)};ST.onNotYet=i=>deeds.no(i);ST.onNight=on=>B.toggle('night',on);
  ST.onDeed=t=>{const e=$('deed');e.classList.remove('on');e.textContent=t;void e.offsetWidth;e.classList.add('on')};
  ST.onHero=hero;ST.onNoHook=()=>toast('Nothing for your hooks to grab here. Try near houses, trees or cliffs.');
  ST.onOffer=t=>{const b=$('offer');b.classList.toggle('on',!!t);b.tabIndex=t?0:-1;if(t){$('offerT').textContent=t;$('offerK').textContent=ST.pad?'B':'E'}};
  ST.onInk=on=>B.toggle('inked',on);ST.onDrain=on=>B.toggle('drained',on);ST.onFilm=on=>B.toggle('film',on);ST.onAim=on=>$('aim').classList.toggle('on',on);ST.onTime=ST.onView=sync;ST.onSay=toast;ST.onPlace=n=>{$('name').textContent=n;sitText()};ST.onLand=v=>{if(v>13)buzz(Math.min(120,v*4))};
  /* the loading screen between regions */
  ST.onTravel=o=>{const e=$('travel');if(o.on){e.style.setProperty('--tint',o.tint);$('tName').textContent=o.title;B.remove('open');e.hidden=false;void e.offsetWidth;e.classList.add('on');announce()}if(o.text)$('tText').textContent=o.text;if(o.p!==undefined)$('tBar').style.transform=`scaleX(${Math.max(.03,o.p)})`;if(o.on===false){e.classList.remove('on');setTimeout(()=>{if(!e.classList.contains('on'))e.hidden=true},500);if(o.failed)toast('That place did not load. Check your connection and try again.');announce();sync()}};
  /* the first dive of a visit, the first ride */let dived=false,rode=false,stopped=false;ST.onSea=()=>{if(dived)return;dived=true;toast(coarse?'You breathe here. Swim where you look. Hold Jump to rise, Dive to sink.':'You breathe here. W swims where you look, Space rises, E sinks, Shift is fast, F dashes.',5200)};
  /* rings of light in the ball of the Tidal Arena */ST.onRing=(n,all,t)=>toast(n===1?'First ring! Swim through all '+all+' without leaving the water.':n<all?'Ring '+n+' of '+all:'All '+all+' rings in '+t.toFixed(1)+' seconds!',n===all?5200:1700);
  ST.onTrain=on=>{if(on==='stop'){if(!stopped){stopped=true;toast('A stop! Leave the train here, or stay on board.',3600)}return}if(!on||rode)return;rode=true;toast(coarse?'All aboard! Drag to look around. Get out at any stop, or press Jump to leap out anywhere.':'All aboard! Drag to look around. Get out at any stop, or press Space to leap out anywhere.',4600)};
  let toured=false;ST.onShip=e=>{if(e==='in'&&!toured){toured=true;toast(coarse?'Welcome aboard! A tour round the whole kingdom. Drag to look around, press Jump to swim out anywhere.':'Welcome aboard! A tour round the whole kingdom. Drag to look around, press Space to swim out anywhere.',5200)}if(e==='home')toast('Home again. Leviathan Harbour!')};
  /* the wind leap, felt in the hand on the phone */ST.onGathered=()=>buzz(30);ST.onLeap=k=>buzz(40+k*70);
  ST.onBurn=id=>{buzz(160);if(id==='hang'){toast('The storm wind throws you back up.');return}toast('Too hot! Back to safe ground.');const w=$('burn');w.classList.remove('go');void w.offsetWidth;w.classList.add('go')};
  const old=G.store.get('settings');if(old){for(const k of['sens','speed'])if(Number.isFinite(old[k]))set[k]=old[k];set.flip=!!old.flip;if(['auto','low','high'].includes(old.quality))set.quality=old.quality}
  await G.lastHero();hero();
  apply();const L=left();/* the graphics stopped twice in a row: lighter drawing for this visit */if(L?.why==='graphics'&&L.often>1)set.quality='low';
  ST.onLost=ok=>{const l=$('load');l.firstElementChild.textContent=ok?'The graphics took a break. Coming right back':'The graphics keep stopping. Close other tabs and refresh the page, or choose Low drawing quality in Settings.';l.classList.toggle('bad',!ok);B.remove('play','open');B.add('loading');$('travel').hidden=true};
  if(set.quality!=='auto')G.setQuality(set.quality);await G.run();labels();sync();announce();
  B.remove('loading');G.arm();$('bPlay').focus({preventScroll:true});window.READY=true;
  /* the night picture fades, and then the day breaks */
  if(L){const s=G.saved();play(s?.r===L.to?undefined:G.SPOT.find(s=>s[5]===L.to));if(L.why==='graphics')toast(set.quality==='low'?'Back again, with lighter drawing. You can change it in Settings.':'Back again.',4200)}
  else setTimeout(G.daybreak,700);
})().catch(e=>{console.error(e);const l=$('load');l.classList.add('bad');l.firstElementChild.textContent=/webgl/i.test(e?.message)?'This browser cannot draw 3D. Try Chrome or Edge with graphics acceleration on.':'The world did not load. Refresh the page to try again.'});
