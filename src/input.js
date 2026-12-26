/* Keyboard, mouse, touch and gamepad. Everything ends up in state.js for the walking code to read. */
import {ST,P,key,touchStick,gamepad,dives,rises} from './world/state.js';
const $=i=>document.getElementById(i),{min,max,hypot,abs,sign}=Math;
/* actions are filled in by main.js once the game is ready */
export const act={jump(){},sit(){},take(){},view(){},time(){},menu(){},start(){},move(){},press(){},ability(){}};
/* the ability button is held down. Several things can hold it, so remember which */
const holds=new Set();export const hold=(who,on)=>{const was=holds.size;on?holds.add(who):holds.delete(who);if(!was!==!holds.size)act.ability(holds.size>0)};
export const look=(dx,dy)=>{if(ST.mode!=='play'||ST.open)return;ST.yaw-=dx*.005*ST.sens;ST.pitch=min(ST.FPV?1.4:1.2,max(ST.FPV?-1.3:P.sea?-1.2:-.6,ST.pitch+dy*.004*ST.sens*(ST.flip?-1:1)));ST.lookT=0};
const playing=()=>ST.mode==='play'&&!ST.open;

export function initInput(){
  const c=$('c');let drag=null,sid=null,sx=0,sy=0;
  addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.code==='Escape'){e.preventDefault();act.menu();return}
    if(!playing())return;
    if(/BUTTON|INPUT|A/.test(document.activeElement?.tagName))document.activeElement.blur();
    if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
    key[e.code]=1;ST.pad=false;if(e.repeat)return;
    if(e.code==='Space')act.jump();if(e.code==='KeyV')act.view();if(e.code==='KeyE')act.sit();if(e.code==='KeyT')act.time();if(e.code==='KeyC')ST.walkOn=!ST.walkOn;if(e.code==='KeyF')hold('key',true)});
  addEventListener('keyup',e=>{key[e.code]=0;if(e.code==='KeyF')hold('key',false)});
  addEventListener('blur',()=>{for(const k in key)key[k]=0;dives.clear();rises.clear();hold('key',false);hold('mouse',false)});
  /* the right mouse button holds the ability, and still turns the view */
  const right=e=>{if(e.pointerType==='mouse')hold('mouse',playing()&&(e.buttons&2)>0)};c.oncontextmenu=e=>e.preventDefault();
  c.onpointerdown=e=>{if(!playing())return;right(e);document.activeElement?.blur();c.setPointerCapture(e.pointerId);
    if(e.pointerType==='touch'&&e.clientX<innerWidth*.45&&sid===null){sid=e.pointerId;sx=e.clientX;sy=e.clientY;touchStick.on=true;touchStick.dx=touchStick.dy=0;const s=$('stick');s.hidden=false;s.style.left=sx+'px';s.style.top=sy+'px';s.firstElementChild.style.transform=''}
    else{drag={id:e.pointerId,x:e.clientX,y:e.clientY};ST.drag=drag}};
  c.onpointermove=e=>{right(e);if(e.pointerId===sid){const dx=(e.clientX-sx)/50,dy=(e.clientY-sy)/50,l=max(1,hypot(dx,dy));touchStick.dx=dx/l;touchStick.dy=dy/l;$('stick').firstElementChild.style.transform=`translate(${dx/l*42}px,${dy/l*42}px)`}
    else if(drag&&e.pointerId===drag.id){look(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY}};
  c.onpointerup=c.onpointercancel=e=>{right(e);if(e.pointerId===sid){sid=null;touchStick.on=false;$('stick').hidden=true}else if(drag&&e.pointerId===drag.id)drag=ST.drag=null};
  c.addEventListener('wheel',e=>{e.preventDefault();if(playing())ST.zoom=min(2.6,max(.5,ST.zoom*(1+e.deltaY*.001)))},{passive:false});
  {const b=$('jump');b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);rises.add('touch');act.jump()};b.onpointerup=b.onpointercancel=()=>rises.delete('touch');b.oncontextmenu=e=>e.preventDefault()}{const b=$('sit');b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);dives.add('touch');act.sit()};b.onpointerup=b.onpointercancel=()=>dives.delete('touch');b.oncontextmenu=e=>e.preventDefault()}
  {const b=$('offer');b.onpointerdown=e=>{e.preventDefault();act.take()};b.oncontextmenu=e=>e.preventDefault()}
  {const b=$('able');b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);hold('touch',true)};b.onpointerup=b.onpointercancel=()=>hold('touch',false);b.oncontextmenu=e=>e.preventDefault()}
}

/* Xbox, PlayStation and other gamepads plugged into this device */
const was={},dead=v=>abs(v)<.16?0:(v-sign(v)*.16)/.84;
export function pollGamepad(dt){
  let g=null;for(const p of navigator.getGamepads?.()??[])if(p?.connected){g=p;break}
  if(!g){hold('pad',false);dives.delete('pad');rises.delete('pad');gamepad.mx=gamepad.mz=0;gamepad.run=false;return}
  const b=i=>!!g.buttons[i]?.pressed,edge=(n,v)=>{const o=was[n];was[n]=v;return v&&!o};
  if(g.buttons.some(q=>q.pressed))ST.pad=true;gamepad.mx=dead(g.axes[0]||0);gamepad.mz=dead(g.axes[1]||0);gamepad.run=b(10)||b(7);
  look(dead(g.axes[2]||0)*620*dt,dead(g.axes[3]||0)*480*dt);
  const go=edge('a',b(0)),side=ST.mode==='home'&&!ST.open,/* the start menu is a row, so left and right work too */
    up=edge('u',b(12)||(!playing()&&gamepad.mz<-.6)||side&&(b(14)||gamepad.mx<-.6)),dn=edge('d',b(13)||(!playing()&&gamepad.mz>.6)||side&&(b(15)||gamepad.mx>.6));
  /* before the jump, so that it is known whether the button stays down */
  playing()&&b(0)?rises.add('pad'):rises.delete('pad');if(playing()){if(go)act.jump()}else{if(go)act.press();if(up)act.move(-1);if(dn)act.move(1)}
  hold('pad',playing()&&(b(5)||b(6)));playing()&&b(1)?dives.add('pad'):dives.delete('pad');
  if(edge('y',b(3)))act.view();if(edge('x',b(2))&&playing())act.time();if(edge('b',b(1))&&playing())act.sit();
  if(edge('s',b(9)||(b(1)&&!playing())))act.menu();
}
