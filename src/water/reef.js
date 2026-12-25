/* What grows in the open sea: parasols as tall as towers with light in their skin, ribbed spires, corals and weed */
import * as T from 'three';
import {ST} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,mix,ss,rr,rnd,pick,V} from '../world/palette.js';
import {mkVar,place} from '../world/instancing.js';
import {flock,plant} from '../forest/flock.js';
import {H,domeAt,TERR,D,DOMES} from './land.js';
import {nearRail} from './rails.js';
import {nearWay} from './ways.js';
import {TAKEN} from './taken.js';
import {K,TAU,PINK,ORANGE,VIOLET,GREEN,SEAG,C,M4,put,lathe,loft,wire,bare,soft,strand,limb,coral,kelp} from './kit.js';

export const PARA=[],RIB=[],CORALS=[];export let WEED;
/* a cap: thin skin above, ribs below. r: radius, h: how high it bows */
const cap=(c,x,y,z,r,h,n=36,tx=0,tz=0)=>{const P=[],m=9,R=[];for(let j=0;j<=m;j++){const t=j/m,q=[];for(let i=0;i<n;i++){const a=-i/n*TAU,w=1+.05*cos(a*8)*t*t,rr1=r*Math.pow(t,.9)*w,yy=h*(1-t*t)-h*.22*Math.pow(t,6)+.05*h*cos(a*8)*t*t;q.push([x+sin(a)*rr1,y+yy+(sin(a)*tx+cos(a)*tz)*rr1,z+cos(a)*rr1])}R.push(q)}const U=R.map((q,j)=>q.map(([a,b,d])=>[a,b-.35-h*.10*(1-j/m),d]));/* upper and lower skin are one closed shape */put(loft([...R,...U.reverse()],{caps:false,uv:(j,i)=>[i/n*TAU,(j>m?2*m+1-j:j)/m]}),c,K.para)};
/* how high the lower skin hangs over the foot of the cap, q metres from its middle */
const under=(q,r,h)=>{const t=(q/r)**(1/.9);return h*(1-t*t)-h*.22*t**6-.35-h*.10*(1-t)-.05*h*t*t};
const stem=(c,P,R,seg,rad)=>{limb(c,K.stem,P,R,seg,rad,.05);const g=ST.bin.at(-1),u=g.attributes.uv,L=new T.CatmullRomCurve3(P).getLength();for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i),u.getX(i)*L)};
/* about 100 metres tall */
const para=(c,c2,e,k)=>mkVar(()=>{const lean=[4,-6,3][k];stem(c2,[V(0,-8,0),V(lean*.3,20,1),V(-lean*.4,55,-2),V(lean*.2,94,0),V(lean*.2,103.4,0)],[8.5,5.4,3.9,4.4,7],28,18);cap(c,lean*.2,88,0,36,17,40);
  const S=[[.30,20,8,1.2],[.48,15,6,3.4],[.66,18,7,5.2]].slice(0,k===1?2:3);for(const[t,r,h,a]of S){const y=t*100,x=lean*.1+sin(a)*r*.9,z=cos(a)*r*.9;stem(c2,[V(0,y-14,0),V(x*.6,y-6,z*.6),V(x,y+h*.93,z)],[2.6,1.7,1.9],8,9);cap(k===2?'#ffb0e8':c,x,y,z,r,h,24)}
  for(let i=0;i<22;i++){const a=i/22*TAU,q=i%3===0?32.6:i%3===1?24:15;strand(i%4===3?'#ff9ae8':e,lean*.2+sin(a)*q,89.6+under(q,36,17),cos(a)*q,14+((i*7)%17),1.3)}for(const[t,r,h,a]of S)for(let i=0;i<8;i++){const b=i/8*TAU;strand(e,sin(a)*r*.9+sin(b)*r*.85,t*100+1+under(r*.85,r,h),cos(a)*r*.9+cos(b)*r*.85,7+(i*5)%9,.9)}
  /* roots */for(let i=0;i<7;i++){const a=i/7*TAU;stem(c2,[V(0,4,0),V(sin(a)*11,-1,cos(a)*11),V(sin(a)*22,-9,cos(a)*22)],[3.2,2.2,.9],6,7)}},
 ()=>{put(new T.CylinderGeometry(4,7.5,111,7),c2,K.stem,M4(0,48,0));{const g=ST.bin.at(-1),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,u.getY(i)*100)}cap(c,0,88,0,36,17,16);for(const[a,r,y]of[[1.2,18,37],[5.2,16,72]])wire(c2,K.stem,[V(0,y-20,0),V(sin(a)*r*.6,y-12,cos(a)*r*.6),V(sin(a)*r,y,cos(a)*r)],1.8,4,5);cap(c,sin(1.2)*18,30,cos(1.2)*18,20,8,10);cap(c,sin(5.2)*16,66,cos(5.2)*16,18,7,10);for(let i=0;i<8;i++){const a=i/8*TAU;strand(e,sin(a)*32,89.8+under(32,36,17),cos(a)*32,18,1.8)}},230,3000);
/* a ribbed spire, 70 metres, sometimes two together */
const rib=(c,k)=>mkVar(()=>{const f=(x,z,h,r)=>{stem(c,[V(x,-8,z),V(x*1.1,h*.3,z*1.1),V(x*1.25,h*.7,z*1.2),V(x*1.35,h,z*1.3)],[r,r*.72,r*.42,.12],18,16);for(let i=0;i<3;i++){const y=h*(.3+i*.2),q=r*(.95-i*.22);put(lathe([[q*.6,y-1.4],[q*1.5,y+.3],[q*1.55,y+.9],[q*.6,y+1.6]],16),c,K.stem,M4(x*(1.1+i*.06),0,z*(1.1+i*.05)))}bare(()=>put(new T.SphereGeometry(r*.20,8,6),k?'#ff9ae8':SEAG,K.glow,M4(x*1.35,h,z*1.3)))};f(0,0,70,7);f(8,3,44,4.6);if(k)f(-6,6,33,3.8)},()=>{put(new T.ConeGeometry(6.4,78,7),c,K.stem,M4(0,31,0));{const u=ST.bin.at(-1).attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,u.getY(i)*78)}put(new T.ConeGeometry(4.4,50,6),c,K.stem,M4(9,18,3));{const u=ST.bin.at(-1).attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,u.getY(i)*50)}},200,3000);
export const reefDesign=()=>{PARA.length=RIB.length=CORALS.length=0;PARA.push(para('#8a4dff','#5a4a9a','#6dffb0',0),para('#ff5fc8','#7a4a8a','#6dffd0',1),para('#5f9dff','#4a5f9a','#7dffb8',2));RIB.push(rib('#6f6ac0',0),rib('#8a5fa8',1));
 for(let k=0;k<5;k++)CORALS.push(flock(()=>coral(k,1.6,'#fff',1),()=>coral(k,1.6,'#fff',0),34,330,{r:3,ink:120,col:false}));WEED=flock(()=>kelp(26,'#fff',5,8),()=>kelp(26,'#fff',3,4),70,620,{r:14,ink:60,col:false,shade:0})};
const HUE=[PINK,ORANGE,VIOLET,'#ffd060','#ff5fa8','#7ad8ff','#ff7a5a',GREEN];
export const open=(x,z,r)=>!domeAt(x,z,r+18)&&nearRail(x,z)>r+9&&(r<0||nearWay(x,z)>r+12)&&!(abs(x)<34+r&&z>270&&z<580)&&hypot(x-TERR.x,z-TERR.z)>TERR.r+r+6;
export const grow=()=>{/* towers of the deep: groups of a few, so that open water stays between them */const L=[];const free=(x,z,r)=>L.every(o=>hypot(o[0]-x,o[1]-z)>o[2]+r);
 const tower=(x,z,s,big)=>{const r=(big?30:12)*s;if(!open(x,z,r)||!free(x,z,r*.9)||TAKEN.some(o=>o[2]>20&&hypot(o[0]-x,o[1]-z)<o[2]+r))return;const y=H(x,z);let lo=y;for(let i=0;i<5;i++)lo=min(lo,H(x+sin(i*1.257)*7*s,z+cos(i*1.257)*7*s));if(y-lo>30*s)return;L.push([x,z,r]);place(big?PARA[Math.floor(rnd()*3)]:pick(RIB),x,lo,z,rnd()*6,s)};
 /* some have their fixed place, where one looks when one arrives */for(const[x,z,s]of[[-128,742,1.25],[140,760,1.4],[-205,470,1.35],[214,474,1.2],[-330,420,1.5],[338,440,1.45],[-90,905,1.3],[110,950,1.2],[-395,-140,1.5],[400,-120,1.4],[-160,-420,1.3],[150,-430,1.4],[-420,20,1.3],[425,30,1.35]])tower(x,z,s,true);
 for(let i=0;i<1500&&L.length<200;i++){const a=rnd()*TAU,q=1240*Math.pow(rnd(),.62);tower(sin(a)*q,cos(a)*q,rr(.7,1.7),i%5<2)}
 /* corals round the domes, on the terrace of the gate and in groups on the floor */const put1=(x,z,s)=>{if(!open(x,z,-14))return;const y=H(x,z),g=max(abs(H(x+1.5,z)-y),abs(H(x,z+1.5)-y));if(g>1.9)return;plant(pick(CORALS),x,y-.25*s,z,rnd()*6,s,pick(HUE))};
 for(const d of DOMES){const n=Math.round(d.r*1.5);for(let i=0;i<n;i++){const a=rnd()*TAU,q=d.r+rr(9,34);put1(d.x+sin(a)*q,d.z+cos(a)*q,rr(.8,2.6))}}
 for(let i=0;i<340;i++){const a=rnd()*TAU,q=TERR.r+rr(7,30);put1(TERR.x+sin(a)*q,TERR.z+cos(a)*q,rr(.8,3))}
 for(let i=0;i<150;i++){const e=i%2?1:-1;put1(e*rr(24,46),rr(300,560),rr(.8,2.6))}
 for(let i=0;i<110;i++){const a=rnd()*TAU,q=1150*Math.sqrt(rnd()),x=sin(a)*q,z=cos(a)*q;for(let k=0;k<11;k++)put1(x+rr(-16,16),z+rr(-16,16),rr(1.2,4.4))}
 /* woods of weed */for(const[X,Z,R,n]of[[-262,690,70,150],[-380,560,80,150],[395,560,80,120],[-900,200,120,160],[880,-60,120,140],[0,-420,90,120],[-700,40,70,90],[700,60,70,90]])for(let i=0;i<n;i++){const a=rnd()*TAU,q=R*Math.sqrt(rnd()),x=X+sin(a)*q,z=Z+cos(a)*q;if(!open(x,z,-6)||TAKEN.some(o=>o[2]>20&&hypot(o[0]-x,o[1]-z)<o[2]*.95))continue;const y=H(x,z);plant(WEED,x,y-1,z,rnd()*6,rr(.8,1.9),pick(['#2fd6a0','#58e08a','#2fb7a0','#8ae05a']))}};
