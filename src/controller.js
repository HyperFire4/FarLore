/* Phone controller, phone side: thumbstick, look pad, tilt and buttons, sent to the game about 60 times a second */
import Peer from 'peerjs';
import {PREFIX,peerOptions,iceServers,openRelay} from './link.js';
import {makeDeeds} from './deeds.js';
const $=i=>document.getElementById(i),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),tap=(ms=12)=>navigator.vibrate?.(ms);
let id='';try{id=sessionStorage.getItem('farlore.phone')||''}catch(e){}if(!/^[a-z0-9]{5,12}$/.test(id)){id=Math.random().toString(36).slice(2,10)+'x';try{sessionStorage.setItem('farlore.phone',id)}catch(e){}}
let peer=null,conn=null,relay=null,linked=false,code='',busy=false,heard=0,tries=null,lookX=0,lookY=0,tilt=false,turnNo=0;
const st={mx:0,mz:0,run:false,ab:0,dv:0,jp:0};
const direct=()=>!!conn?.open;
const send=m=>{try{direct()?conn.send(m):relay?.send(m)}catch(e){}};

const deeds=makeDeeds($('deeds'),{hit:(i,on)=>{if(on)tap();send({t:'fight',i,on})},turn:(x,y)=>{lookX+=x*1.8;lookY+=y*1.8}});
/* ---- messages from the game ---- */
function hear(d){if(!d||typeof d!=='object')return;
  if(d.t==='busy'){busy=true;stop();gate('Another phone is already connected to this game.');return}
  heard=performance.now();if(!linked)link();
  if(d.t==='pong'){const ms=Math.round(performance.now()-d.ts);$('lat').textContent=`${direct()?'direct':'relay'} ${ms} ms`}
  if(d.t==='fight')deeds.state(d);
  if(d.t==='buzz')tap(clamp(+d.ms||60,10,200));
  if(d.t==='hello'||d.t==='state'){if(d.place)$('place').textContent=d.place;$('start').hidden=d.mode!=='home'}
  if(d.t==='state'){deeds.set((Array.isArray(d.deeds)?d.deeds:[]).slice(0,5));$('btns').classList.toggle('fights',!$('deeds').hidden);const b=$('bJump');b.textContent=['Jump','Glide','Let go','Climb','Stand'][d.air]||'Jump';b.classList.toggle('glide',d.air===1);const a=$('bAble'),n=String(d.able??'').slice(0,12);a.hidden=!n;if(n)a.textContent=n;else st.ab=0;const o=String(d.offer??'').split(' ')[0].slice(0,8),s=$('bSit');if(o&&!s.classList.contains('offer'))tap(30);s.classList.toggle('offer',!!o);s.textContent=o||(d.dive?'Dive':d.away?'Put away':'Sit')}
  if(d.t==='hello'&&Array.isArray(d.spots))places(d.spots.slice(0,400),d.groups,d.heroes,d.lands)}
/* the places list: the names of the other kingdoms, then every spot of the one the hero is in */
let inside='';
function places(names,groups,heroes,lands){const s=$('spots'),now=String(groups?.[0]?.title??''),at=now===inside?s.scrollTop:0,left=new Set(names.keys());
  const button=i=>{left.delete(i);const b=document.createElement('button');b.textContent=String(names[i]);b.onclick=()=>{send({t:'travel',i});s.hidden=true;tap()};return b};
  const head=t=>{const h=document.createElement('h3');h.textContent=String(t);return h},out=[];
  for(const g of Array.isArray(groups)?groups.slice(0,12):[]){const l=(Array.isArray(g?.list)?g.list:[]).filter(i=>left.has(i));if(l.length)out.push(head(g.title),...l.map(button))}
  const far=(Array.isArray(lands)?lands.slice(0,20):[]).filter(l=>names[l?.i]!==undefined);inside=now;
  if(far.length)out.unshift(head('Other kingdoms'),...far.map(l=>{const b=button(l.i);b.textContent=String(l.title);b.className='land';b.style.setProperty('--tint',String(l.tint));return b}));
  /* and first of all, who to play */
  const who=Array.isArray(heroes)?heroes.slice(0,8):[];if(who.length>1)out.unshift(head('Characters'),...who.map((h,i)=>{const b=document.createElement('button');b.textContent=String(h?.name??'');b.setAttribute('aria-pressed',!!h?.on);b.onclick=()=>{send({t:'hero',i});s.hidden=true;tap()};return b}));
  /* a game page from before the short list still sends every spot */
  if(left.size&&!far.length)out.push(...(out.length?[head('More places')]:[]),...[...left].map(button));
  s.replaceChildren(...out);s.scrollTop=at;$('bTravel').hidden=!names.length}
function link(){linked=true;$('dot').classList.add('ok');$('gate').hidden=true;$('err').textContent='';$('bGo').disabled=false;awake()}
function gate(t){linked=false;$('dot').classList.remove('ok');$('gate').hidden=false;$('err').textContent=t;$('bGo').disabled=false}
function stop(){turnNo++;clearInterval(tries);try{peer?.destroy()}catch(e){}try{relay?.close()}catch(e){}peer=conn=relay=null}

/* ---- connecting. The direct link and the relay start together, whichever answers first is used ---- */
function connect(v){
  v=(v||'').toLowerCase().replace(/[^a-z0-9]/g,'');if(v.length!==6){gate('The code has 6 letters and numbers.');return}
  stop();busy=false;linked=false;code=v;const me=turnNo;$('err').textContent='Connecting';$('bGo').disabled=true;history.replaceState(null,'',location.search+'#'+code);
  relay=openRelay(code,'c',hear,id);let began=performance.now();heard=began;
  iceServers().then(ice=>{if(me!==turnNo)return;peer=new Peer(peerOptions(ice));
    const dial=()=>{if(me!==turnNo||direct()||peer.destroyed)return;if(peer.disconnected){try{peer.reconnect()}catch(e){}return}if(!peer.open)return;
      const c=peer.connect(PREFIX+code,{reliable:true,serialization:'json',metadata:{id}});
      c.on('open',()=>{if(me!==turnNo)return c.close();conn=c;send({t:'ping',ts:performance.now()})});c.on('data',d=>{if(me===turnNo)hear(d)});c.on('close',()=>{if(c===conn)conn=null})};
    peer.on('open',dial);peer.on('error',()=>{});
    dial.t=setInterval(()=>{if(me!==turnNo)return clearInterval(dial.t);dial()},5000)});
  tries=setInterval(()=>{const now=performance.now();
    if(!direct()&&relay?.ready&&(!linked||now-heard>3000))relay.send({t:'join'});
    if(!linked&&now-began>15000&&$('bGo').disabled){$('err').textContent='No answer yet. Check the code, and keep the game open on the big screen.';$('bGo').disabled=false}
    if(linked&&now-heard>6000){$('dot').classList.remove('ok');$('lat').textContent='reconnecting';if(conn&&now-heard>8000){try{conn.close()}catch(e){}conn=null}}else if(linked)$('dot').classList.add('ok')},1000)}

/* ---- thumbstick: appears under your thumb. Past the ring is a sprint ---- */
const mv=$('move'),ring=$('ring'),nub=$('nub');let sid=null,sx=0,sy=0;const RAD=54,grab=(e,p)=>{try{e.setPointerCapture(p)}catch(_){}};
mv.onpointerdown=e=>{if(sid!==null)return;$('spots').hidden=true;sid=e.pointerId;grab(mv,sid);const r=mv.getBoundingClientRect(),m=72;sx=clamp(e.clientX,r.left+m,Math.max(r.left+m,r.right-m));sy=clamp(e.clientY,m,innerHeight-m);ring.style.left=sx-r.left+'px';ring.style.top=sy-r.top+'px';push(e)};
const push=e=>{let x=e.clientX-sx,y=e.clientY-sy;const d=Math.hypot(x,y),run=d>RAD*1.35;if(run&&!st.run)tap();st.run=run;ring.classList.toggle('sprint',run);if(d>RAD){x*=RAD/d;y*=RAD/d}nub.style.transform=`translate(${x}px,${y}px)`;st.mx=x/RAD;st.mz=y/RAD};
mv.onpointermove=e=>{if(e.pointerId===sid)push(e)};
mv.onpointerup=mv.onpointercancel=e=>{if(e.pointerId!==sid)return;sid=null;st.mx=st.mz=0;st.run=false;ring.classList.remove('sprint');nub.style.transform='';ring.style.left=ring.style.top=''};
/* ---- look pad ---- */
const lp=$('look');let lid=null,lx=0,ly=0;
lp.onpointerdown=e=>{if(lid!==null)return;$('spots').hidden=true;lid=e.pointerId;grab(lp,lid);lx=e.clientX;ly=e.clientY};
lp.onpointermove=e=>{if(e.pointerId!==lid)return;lookX+=(e.clientX-lx)*1.8;lookY+=(e.clientY-ly)*1.8;lx=e.clientX;ly=e.clientY};
lp.onpointerup=lp.onpointercancel=e=>{if(e.pointerId===lid)lid=null};
/* ---- tilt to look ---- */
const gyro=e=>{const r=e.rotationRate;if(!r)return;const a=screen.orientation?.angle??window.orientation??0,dt=(e.interval>1?e.interval/1000:e.interval)||.016;let y,p;if(a===90){y=r.beta;p=-r.gamma}else if(a===-90||a===270){y=-r.beta;p=r.gamma}else{y=r.gamma;p=r.beta}lookX-=(y||0)*dt*9;lookY-=(p||0)*dt*9};
$('bTilt').onclick=async()=>{if(!tilt&&typeof DeviceMotionEvent!=='undefined'&&DeviceMotionEvent.requestPermission)try{if(await DeviceMotionEvent.requestPermission()!=='granted')return}catch(e){return}tilt=!tilt;$('bTilt').setAttribute('aria-pressed',tilt);(tilt?addEventListener:removeEventListener)('devicemotion',gyro);tap()};
/* ---- buttons ---- */
const press=(i,f,up)=>{const b=$(i);b.onpointerdown=e=>{e.preventDefault();grab(b,e.pointerId);b.classList.add('down');tap();f()};b.onpointerup=b.onpointercancel=()=>{b.classList.remove('down');up?.()}};
press('bJump',()=>{st.jp=1;send({t:'jump',h:1})},()=>{st.jp=0;send({t:'jumpEnd'})});press('bView',()=>send({t:'view'}));press('bSit',()=>{st.dv=1;send({t:'sit'})},()=>{st.dv=0});press('bAble',()=>{st.ab=1},()=>{st.ab=0});
$('bTime').onclick=()=>{send({t:'time'});tap()};$('bMenu').onclick=()=>{send({t:'menu'});tap()};$('bTravel').onclick=()=>{$('spots').hidden=!$('spots').hidden;tap()};$('bStart').onclick=()=>{send({t:'start'});$('start').hidden=true;tap(20);full()};

/* ---- sending. Nothing is sent while idle, except a small sign of life ---- */
let last='',at=0;
setInterval(()=>{if(!linked)return;const x=Math.round(lookX),y=Math.round(lookY),k=[st.mx.toFixed(2),st.mz.toFixed(2),st.run,st.ab,st.dv,st.jp].join(),now=performance.now();if(k===last&&!x&&!y&&now-at<250)return;if(!direct()&&now-at<30)return;
  send({t:'in',mx:+st.mx.toFixed(3),mz:+st.mz.toFixed(3),run:st.run,ab:st.ab,dv:st.dv,jp:st.jp,lx:x,ly:y});last=k;at=now;lookX-=x;lookY-=y},16);
setInterval(()=>{if(linked||direct())send({t:'ping',ts:performance.now()})},1500);

/* ---- keep the screen on, and go full screen ---- */
async function awake(){try{await navigator.wakeLock?.request('screen')}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){if(linked)awake()}else{st.mx=st.mz=st.ab=st.dv=st.jp=0;st.run=false;send({t:'in',mx:0,mz:0,run:false,ab:0,jp:0,lx:0,ly:0})}});
const root=document.documentElement;
function full(){if(document.fullscreenElement||!root.requestFullscreen)return;root.requestFullscreen({navigationUI:'hide'}).then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})}
$('bFull').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else if(root.requestFullscreen)full();else $('ios').hidden=false};
document.addEventListener('fullscreenchange',()=>{$('bFull').textContent=document.fullscreenElement?'Exit full screen':'Full screen'});$('iosX').onclick=()=>{$('ios').hidden=true};
if(matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches)$('bFull').hidden=true;

$('form').onsubmit=e=>{e.preventDefault();document.activeElement?.blur();connect($('code').value)};
const start=location.hash.slice(1);if(start){$('code').value=start.toUpperCase();connect(start)}
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h&&h!==code){$('code').value=h.toUpperCase();connect(h)}});
