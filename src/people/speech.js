/* What townspeople say, as speech bubbles over their heads */
import {V} from '../world/palette.js';
import {ST} from '../world/state.js';
import {cam} from '../world/ink.js';
import {tell} from './life.js';

const box=document.createElement('div'),v=V(),MOST=4;box.id='words';box.setAttribute('aria-hidden','true');
const B=Array.from({length:MOST},()=>{const e=document.createElement('p');box.append(e);return{e,p:null,t:0,all:0,on:false}});
document.getElementById('hud').before(box);
const hide=b=>{if(b.on){b.on=false;b.e.style.visibility='hidden'}};
/* who says something new gives up what he said before. If all are taken, the oldest makes room */
tell.say=(p,text,t)=>{const b=B.find(b=>b.t>0&&b.p===p)??B.find(b=>b.t<=0)??B.reduce((a,c)=>c.t<a.t?c:a);b.p=p;b.t=b.all=t;b.e.textContent=text;b.w=b.e.offsetWidth;b.h=b.e.offsetHeight};
const seen=[];
export const words=dt=>{const show=ST.mode==='play'&&!ST.open;seen.length=0;for(const b of B){if(b.t<=0){hide(b);continue}b.t-=dt;const p=b.p;v.set(p.x,p.y+(p.size<1?2.26:2.1)*p.size,p.z);const d=v.distanceTo(cam.position);v.project(cam);
 if(!show||b.t<=0||p.hid||v.z>1||d>16){hide(b);continue}
 b.d=d;b.x=(v.x*.5+.5)*innerWidth;b.y=(-v.y*.5+.5)*innerHeight;b.s=Math.min(1.1,Math.max(.72,5.5/d));seen.push(b)}
 /* the nearest keeps its place. Whatever would cover it moves up above it */
 seen.sort((a,b)=>a.d-b.d);for(let i=0;i<seen.length;i++){const b=seen[i];for(let n=0;n<3;n++)for(let j=0;j<i;j++){const c=seen[j];if(Math.abs(b.x-c.x)<(b.w*b.s+c.w*c.s)/2+6&&b.y>c.y-c.h*c.s-8&&b.y-b.h*b.s<c.y+8)b.y=c.y-c.h*c.s-10}
  const k=Math.min(1,(b.all-b.t)*7,b.t*5);b.e.style.transform=`translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px) scale(${(b.s*(.6+.4*k)).toFixed(3)}) translate(-50%,-100%)`;b.e.style.opacity=k.toFixed(2);if(!b.on){b.on=true;b.e.style.visibility='visible'}}};
