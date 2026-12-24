/* Time of day: the comic palettes, and small maths helpers */
import * as T from 'three';
import {ST} from './state.js';

ST.FPV=false,ST.yaw=0,ST.pitch=.06,ST.zoom=1,ST.lookT=9,ST.mdir=3.1416,ST.camD=5.6,ST.speed=6,ST.walkOn=false;
const $=i=>document.getElementById(i),PI=Math.PI,{sin,cos,abs,min,max,hypot,floor,sqrt,atan2,asin}=Math,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches;
let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd(),pick=a=>a[floor(rnd()*a.length)],V=(x,y,z)=>new T.Vector3(x,y,z);

/* =============== TIME OF DAY (comic palette) =============== */
const TIMES=[
 {sun:'#fffbe8',sunI:2.9,sky:'#dcecff',ground:'#b4c890',ambI:1.75,hatch:.5,ink:'#0b0b14',top:'#0f7fe6',low:'#b5ecff',near:170,far:1250,sunY:27,disc:'#fff3a0',night:0,gold:0,glow:.2,ca:'#ffffff',cb:'#9cc8f2'},
 {sun:'#fff0c8',sunI:2.7,sky:'#e8c08a',ground:'#8a5a3a',ambI:1.35,hatch:.85,ink:'#0d0a0a',top:'#e07a30',low:'#ffe09a',near:130,far:1000,sunY:14,disc:'#fff0b8',night:.4,gold:.5,glow:1,ca:'#fff0cf',cb:'#e39a5c'},
 {sun:'#c6d4ff',sunI:1.6,sky:'#9aa6ff',ground:'#4a4f98',ambI:1.45,hatch:.6,ink:'#05071a',top:'#0c1550',low:'#3c62c4',near:120,far:950,sunY:24,disc:'#f3f6ff',night:1,gold:0,glow:1.1,ca:'#7f9cf0',cb:'#3a54b0'}];
/* the light under the trees of the Spirit Forest: an ordinary green forest by day, and at night full of blue and green */
const WOODS=[
 {sun:'#fff6dc',sunI:2.75,sky:'#d2ecdf',ground:'#a2bc80',ambI:1.65,hatch:.5,ink:'#0b0b14',top:'#1480dc',low:'#b6e8f0',near:150,far:1250,sunY:27,disc:'#fff3a0',night:0,gold:0,glow:.2,ca:'#ffffff',cb:'#9cc8f2'},
 {sun:'#ffc8d8',sunI:1.7,sky:'#a890d8',ground:'#3f6a80',ambI:1.35,hatch:.6,ink:'#0a0a1c',top:'#3a2f80',low:'#d08ab8',near:100,far:1100,sunY:14,disc:'#ffe0d0',night:.62,gold:.0,glow:1.05,ca:'#f0b8d8',cb:'#7a5aa8'},
 {sun:'#a8dcff',sunI:1.15,sky:'#6fb8d8',ground:'#2f5f78',ambI:1.2,hatch:.5,ink:'#030912',top:'#070d33',low:'#195874',near:80,far:1050,sunY:24,disc:'#f3f6ff',night:1,gold:0,glow:1.25,ca:'#5f8fd0',cb:'#2a4a90'}];
const COL=['sun','sky','ground','ink','top','low','disc','ca','cb'],NUM=['sunI','ambI','hatch','near','far','sunY','night','gold','glow'];
const now={},tmp=new T.Color();for(const k of COL)now[k]=new T.Color(TIMES[0][k]);for(const k of NUM)now[k]=TIMES[0][k];ST.tod=0,ST.auto=false,ST.clock=0;

const reseed=n=>{const o=seed;seed=n;return o};

export {reseed,$,PI,sin,cos,abs,min,max,hypot,floor,sqrt,atan2,asin,mix,ss,calm,rnd,rr,pick,V,TIMES,WOODS,COL,NUM,now,tmp};
