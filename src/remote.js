/* Phone controller, game screen side: shows the QR code, accepts one phone, passes its input to the game */
import Peer from 'peerjs';
import QRCode from 'qrcode';
import {PREFIX,peerOptions,iceServers,openRelay} from './link.js';
import {ST,P,phone,dives,rises} from './world/state.js';
import {look,act,hold} from './input.js';
const $=i=>document.getElementById(i),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),num=v=>Number.isFinite(+v)?+v:0;
let conn=null,peer=null,relay=null,relayFrom=null,relayAt=-1e9,directAt=0,lastIn=0,on=false,hooks={};
const direct=()=>!!conn?.open;
const send=m=>{try{if(direct())conn.send(m);else if(on)relay?.send({...m,to:relayFrom})}catch(e){}};
const drop=()=>{hold('phone',false);dives.delete('phone');rises.delete('phone');act.fight(0,false);phone.mx=phone.mz=0;phone.run=false};
const hello=()=>({t:'hello',mode:ST.mode,spots:hooks.spots?.()??[],groups:hooks.groups?.()??[],lands:hooks.lands?.()??[],place:ST.place,heroes:hooks.heroes?.()??[]});
function status(v){if(v===on)return;on=v;if(!v)drop();for(const e of document.querySelectorAll('[data-link]')){e.textContent=v?'Phone connected':'Waiting for your phone';e.classList.toggle('ok',v)}hooks.toast?.(v?'Phone connected':'Phone disconnected')}

function receive(d,via){
  if(!d||typeof d!=='object')return;
  if(via==='direct')directAt=performance.now();
  if(via==='relay'){if(direct()&&d.t!=='ping')return;
    if(on&&relayFrom&&d.from.split('.')[0]!==relayFrom.split('.')[0]&&performance.now()-relayAt<4000){if(d.t==='join')relay.send({t:'busy',to:d.from});return}       /* one phone at a time */
    const fresh=d.from!==relayFrom;relayFrom=d.from;relayAt=performance.now();if(!direct()){const was=on;status(true);if(fresh||!was||d.t==='join')told=toldF='';if(fresh||!was||d.t==='join')relay.send({...hello(),to:relayFrom})}}
  switch(d.t){
    case'ping':{const m={t:'pong',ts:d.ts};via==='relay'?relay.send({...m,to:d.from}):conn?.send(m);break}
    case'in':phone.mx=clamp(num(d.mx),-1,1);phone.mz=clamp(num(d.mz),-1,1);phone.run=!!d.run;hold('phone',!!d.ab);d.dv?dives.add('phone'):dives.delete('phone');if(!d.jp)rises.delete('phone');lastIn=performance.now();if(d.lx||d.ly)look(clamp(num(d.lx),-400,400),clamp(num(d.ly),-400,400));break;
    /* held down it gathers the wind, or makes him rise in the sea */case'jump':if(d.h)rises.add('phone');act.jump();break;
    case'jumpEnd':rises.delete('phone');break;
    case'fight':{const i=num(d.i)|0;if(i>=0&&i<5)act.fight(i,!!d.on);break}
    case'view':act.view();break;
    case'sit':act.sit();break;
    case'time':act.time();break;
    case'menu':act.menu();break;
    case'start':act.start();break;
    case'hero':hooks.hero?.(num(d.i)|0);break;
    case'hud':document.body.classList.toggle('nohud');break;
    case'travel':hooks.travel?.(num(d.i)|0);break}}

/* tell the phone what is happening, so its buttons and place name stay right */
const airOf=()=>P.edge?3:P.sit?4:P.gr?0:P.gl?2:1;let told='',toldF='';
setInterval(()=>{if(!on)return;
  if(performance.now()-lastIn>900)drop();                                           /* signal lost: stop walking */
  if(direct()&&performance.now()-directAt>6000){const c=conn;conn=null;try{c.close()}catch(e){}relayAt=-1e9}   /* phone locked, closed or out of range */
  if(!direct()&&performance.now()-relayAt>6000){status(false);return}
  const able=hooks.ability?.()??'',deeds=(hooks.deeds?.()??[]).length,dive=!!hooks.dive?.(),away=!!hooks.away?.(),offer=hooks.offer?.()??'',s=[ST.mode,ST.place,airOf(),able,deeds,dive,away,offer].join('|');if(s!==told){told=s;send({t:'state',mode:ST.mode,place:ST.place,air:airOf(),able,dive,away,offer,deeds:hooks.deeds?.()??[]})}
  /* how far the specials have rested. The phone counts on by itself */const f=hooks.fight?.();if(f){const s=[f.cool.map(c=>Math.ceil(c/2)),Math.round(f.power*25),f.power>=1,f.able].join();if(s!==toldF){toldF=s;send({t:'fight',cool:f.cool.map(c=>+c.toFixed(2)),power:+f.power.toFixed(2),able:!!f.able})}}},120);
export const buzz=ms=>send({t:'buzz',ms});
export const announce=()=>send(hello());

export function initRemote(h){
  hooks=h;const ok=location.protocol==='https:'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  if(!ok||!window.RTCPeerConnection){document.body.classList.add('nophone');return}
  /* the code survives a page refresh, so the phone finds its way back */
  let code='';try{code=sessionStorage.getItem('farlore.code')||''}catch(e){}
  if(!/^[a-z0-9]{6}$/.test(code)){code=Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>'abcdefghjkmnpqrstuvwxyz23456789'[b%31]).join('');try{sessionStorage.setItem('farlore.code',code)}catch(e){}}
  const url=new URL('controller.html',location.href);url.search=location.search;url.hash=code;
  for(const e of document.querySelectorAll('[data-code]'))e.textContent=code.toUpperCase();
  for(const e of document.querySelectorAll('[data-url]'))e.textContent=url.host+url.pathname;
  for(const e of document.querySelectorAll('canvas[data-qr]'))QRCode.toCanvas(e,url.toString(),{width:260,margin:1,color:{dark:'#14141f',light:'#fffdf4'}}).then(()=>e.removeAttribute('style')).catch(()=>{});
  relay=openRelay(code,'h',d=>receive(d,'relay'));
  iceServers().then(ice=>{const open=()=>{
    peer=new Peer(PREFIX+code,peerOptions(ice));
    peer.on('error',e=>{if(e?.type==='unavailable-id'){peer.destroy();setTimeout(open,2500)}});
    peer.on('disconnected',()=>setTimeout(()=>{try{if(!peer.destroyed)peer.reconnect()}catch(e){}},1500));
    peer.on('connection',c=>{
      c.on('open',()=>{
        const again=conn&&conn.metadata?.id&&conn.metadata.id===c.metadata?.id;
        if(direct()&&!again){c.send({t:'busy'});setTimeout(()=>c.close(),400);return}
        const old=conn;conn=c;if(again)try{old.close()}catch(e){}told=toldF='';directAt=performance.now();status(true);c.send(hello())});
      c.on('data',d=>{if(c===conn)receive(d,'direct')});
      c.on('close',()=>{if(c!==conn)return;conn=null;relayAt=-1e9;status(false)})})};open()});
}
