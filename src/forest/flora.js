/* What grows in the Spirit Forest, and where */
import * as T from 'three';
import {PI,sin,cos,abs,min,max,hypot,floor,sqrt,mix,ss,rnd,rr,pick,V} from '../world/palette.js';
import {H,TREES} from '../world/land.js';
import {boxD,deep,trail,river,lakeD,SPIRIT,LEDGE,PADS,FALLS,ISLE,LAKE} from '../world/wild.js';
import {C,M4,put,box,cyl,lathe,tube,at,soft} from '../world/kit.js';
import {lamps,block} from '../world/solids.js';
import {flock,plant} from './flock.js';
import {limb,puff,stone,glow,strand} from './shapes.js';

export const TAU=PI*2,BARK='#6b4a44',BARK2='#5a4048';
/* =============== TREES =============== */
const wood=[0,1,2].map(i=>flock(()=>{const h=[13,17,11][i];limb('#8a6a62',25,[V(0,-1.5,0),V(.5,h*.25,.2),V(-.3,h*.5,0),V(0,h*.8,.2)],[1.2,.7,.55,.25],5,6);for(let j=0;j<4;j++){const a=j*1.6+i,r=[4.6,5,5.4][i];limb('#8a6a62',25,[V(0,h*.4,0),V(cos(a)*r*.5,h*.55,sin(a)*r*.5),V(cos(a)*r,h*.72,sin(a)*r)],[.4,.25,.12],3,4);puff(cos(a)*r*.8,h*(.72+.05*(j%2)),sin(a)*r*.8,rr(3.3,4.1),.72,'#ffffff',1,22)}puff(0,h*.98,0,4.6,.78,'#ffffff',1,30)},
 ()=>{const h=[13,17,11][i],r=[4.6,5,5.4][i];put(new T.CylinderGeometry(.35,.9,h*.8,4,1,true),'#7a5a56',0,M4(0,h*.3,0));for(let j=0;j<3;j++){const a=j*2.1+i;puff(cos(a)*r*.72,h*.74,sin(a)*r*.72,4.3,.72,'#ffffff',0,0)}puff(0,h*.98,0,4.9,.8,'#ffffff',0,0)},70,1200,{r:11,ink:330,md:210,mid:()=>{const h=[13,17,11][i],r=[4.6,5,5.4][i];put(new T.CylinderGeometry(.3,.95,h*.82,5,1,true),'#8a6a62',25,M4(0,h*.36,0));for(let j=0;j<4;j++){const a=j*1.6+i;limb('#8a6a62',25,[V(0,h*.4,0),V(cos(a)*r*.8,h*.7,sin(a)*r*.8)],[.4,.16],1,3);puff(cos(a)*r*.8,h*(.72+.05*(j%2)),sin(a)*r*.8,3.75,.72,'#ffffff',0,0)}puff(0,h*.98,0,4.7,.78,'#ffffff',0,0)},col:()=>put(new T.CylinderGeometry(.4,.8,8,6),'#fff',0,M4(0,3,0))}));
const LEAF=['#1f7d5c','#1c6f6a','#2a8a5a','#1a6078','#237a72','#2f9560','#1d6a86'].map(c=>C(c)),RARE=['#3d5fc0','#7a55c8','#2f9fc0'].map(c=>C(c));
/* giants, up to sixty metres tall, with lights living in their crowns */
export const GH=52;export const giantTrunk=(lo=0)=>{const n=lo?5:9;for(let i=0;i<n;i++){const a=i/n*TAU+.2,r=17+4*sin(i*2.7),w=a+.35;limb(BARK,25,[V(cos(w)*r,-3.4,sin(w)*r),V(cos(a+.2)*10,-.2,sin(a+.2)*10),V(cos(a)*5,4.5,sin(a)*5),V(cos(a-.3)*2.8,14,sin(a-.3)*2.8),V(cos(a-.7)*2.2,25,sin(a-.7)*2.2)],lo?[.8,1.7,3,3,2.4]:[.4,1.2,2,2.1,1.6],lo?4:10,lo?4:6)}};
const LIMBS=7,limbEnd=i=>{const a=i/LIMBS*TAU+.5,r=i%2?17:21;return[a,cos(a)*r,sin(a)*r,i%2?41:35]};
const crown=(cs,lo)=>{const P=[];if(lo){for(let i=0;i<LIMBS;i++){const[a,x,z,y]=limbEnd(i);P.push([x*1.03,y+1.5,z*1.03,10])}P.push([0,GH-1,0,11.5],[10,GH-5,6,9.5],[-9,GH-5,-7,9.5])}else{for(let i=0;i<LIMBS;i++){const[a,x,z,y]=limbEnd(i);P.push([x,y,z,8.2],[cos(a+.42)*13,y+8,sin(a+.42)*13,8.2])}P.push([0,GH+1,0,9.5],[7,GH-2,5,8],[-7,GH-3,-3,8]);for(let i=0;i<8;i++){const a=i/8*TAU;P.push([cos(a)*25,33+3*(i%3),sin(a)*25,5.6])}}P.forEach(([x,y,z,r],i)=>puff(x,y,z,r*(lo?1.05:1),.62,cs[i%cs.length],lo?1:2,lo?0:44,8,.36))};
const KIND=[{c:['#1c7f8c','#1a6f86','#22919a'],l:['#8f6bff','#5fd8ff']},{c:['#28619e','#2a74a6','#235291'],l:['#b48aff','#6fe0ff']},{c:['#2a8f68','#238070','#37a070'],l:['#7dffc4','#5fe8ff']}];
export const giants=KIND.map((k,i)=>flock(()=>{giantTrunk();for(let j=0;j<LIMBS;j++){const[a,x,z,y]=limbEnd(j);limb(BARK,25,[V(cos(a)*1.5,21,sin(a)*1.5),V(cos(a)*6,28,sin(a)*6),V(x*.65,y-5,z*.65),V(x,y,z)],[1.7,1.3,.9,.4],7,6)}crown(k.c,0);
  for(let j=0;j<26;j++){const a=j*2.4,r=5+j%7*2.6;put(new T.IcosahedronGeometry(.55+.35*(j%3),1),k.l[j%2],30,M4(cos(a)*r,29+(j*7%11),sin(a)*r))}
  for(let j=0;j<9;j++){const a=j*.7+.3,r=14+j%4*3,l=6+j*5%9;soft(()=>tube('#2c6a52',0,[V(cos(a)*r,34,sin(a)*r),V(cos(a)*r+.6,34-l*.6,sin(a)*r),V(cos(a)*r,34-l,sin(a)*r)],.14,.05,4,4))}
  for(let j=0;j<5;j++)put(new T.SphereGeometry(1.1-.1*j,8,4,0,TAU,0,PI/2),j%2?'#c9a0ff':'#7fe8ff',29,M4(cos(j*.5)*(4.6-.1*j),3.5+j*1.5,sin(j*.5)*(4.6-.1*j),[1,.45,1]))},
 ()=>{giantTrunk(1);for(let j=0;j<LIMBS;j++){const[a,x,z,y]=limbEnd(j);limb(BARK,25,[V(cos(a)*1.2,20,sin(a)*1.2),V(cos(a)*6,28,sin(a)*6),V(x*.9,y-2,z*.9)],[1.9,1.4,.6],2,4)}crown(k.c,1);for(let j=0;j<10;j++){const a=j*2.4,r=7+j%5*3;put(new T.IcosahedronGeometry(1.1,0),k.l[j%2],30,M4(cos(a)*r,30+(j*7%9),sin(a)*r))}},120,1350,{r:34,ink:430,col:()=>giantTrunk()}));
/* trees that shine all over: blue, violet, pink, green */
export const shiny=flock(()=>{limb('#c8b8d8',25,[V(0,-1.5,0),V(.8,3,.3),V(-.4,6,0),V(.2,9,0)],[1.1,.75,.6,.3],7,6);for(let i=0;i<6;i++){const a=i*1.05,r=5;limb('#c8b8d8',25,[V(0,5,0),V(cos(a)*2.6,7.2,sin(a)*2.6),V(cos(a)*r,9,sin(a)*r)],[.45,.3,.12],4,4);puff(cos(a)*r*.9,9.6+.7*(i%2),sin(a)*r*.9,2.7,.68,'#ffffff',2,40,30,.42)}puff(0,12.4,0,3.9,.72,'#ffffff',2,56,30,.42)},
 ()=>{put(new T.CylinderGeometry(.4,.9,9,4,1,true),'#b8a8c8',0,M4(0,4,0));for(let i=0;i<4;i++){const a=i*1.6;puff(cos(a)*4,9.8,sin(a)*4,3.4,.7,'#ffffff',0,0,30,.5)}puff(0,12.2,0,4.2,.75,'#ffffff',0,0,30,.5)},90,1250,{r:9,ink:300,col:()=>put(new T.CylinderGeometry(.5,.9,8,6),'#fff',0,M4(0,3,0))});
export const SHINE=['#5aa8ff','#b07cff','#ff8ad8','#6dffa8','#58e6f0'];

/* =============== MUSHROOMS =============== */
const mush=(h,R,cap,stem,seg=18)=>()=>{const lean=h*.08;limb(stem,29,[V(0,-.6,0),V(lean*.3,h*.35,0),V(lean,h*.92,0)],[R*.24,R*.15,R*.13],6,8,.05);const P=[];for(let i=0;i<=7;i++){const t=i/7*PI/2;P.push([max(.01,R*cos(t)**.8),R*.62*sin(t)**1.1])}put(lathe(P,seg),cap,28,M4(lean,h*.9,0));put(lathe([[.01,.16*R],[R*.5,.05*R],[R*.94,-.05*R],[R,0]],seg),'#6fc6dc',29,M4(lean,h*.9,0));
 for(let i=0;i<11;i++){const t=.25+1.05*((i*.37)%1),a=i*2.4,q=R*cos(t)**.8,s=R*(.06+.05*(i%3));put(new T.SphereGeometry(s,7,4),'#e0c8ff',29,M4(lean+cos(a)*q,h*.9+R*.62*sin(t)**1.1,sin(a)*q,[1,.5,1]))}};
export const CAPS=['#8a4fe0','#b04fd8','#2fa8c8','#5a62e8'];
/* taller than a house */
export const bigShroom=[[9,5.2,'#8a48dc'],[13,6.6,'#a24ad0'],[7,4.6,'#2b9fc4']].map(([h,r,c])=>flock(mush(h,r,c,'#4fbfcc'),()=>{put(new T.CylinderGeometry(r*.14,r*.2,h*.95,6,1,true),'#4fbfcc',29,M4(h*.04,h*.45,0));put(new T.SphereGeometry(r,9,4,0,TAU,0,PI/2),c,28,M4(h*.08,h*.9,0,[1,.62,1]))},110,1000,{r:9,ink:260}));
export const shroom=flock(()=>{mush(1.5,.78,'#ffffff','#a8e8f0',12)();at(.75,0,.4,1,()=>mush(.9,.46,'#ffffff','#a8e8f0',10)());at(-.55,0,.55,2,()=>mush(.62,.36,'#ffffff','#a8e8f0',9)())},null,75,75,{r:2,ink:45,col:false,shade:0});
/* =============== SMALL PLANTS =============== */
const curl=(h,r,n=2.2,w=.065)=>{const P=[],R=[];for(let i=0;i<=5;i++){const t=i/5;P.push(V(sin(t*1.5)*h*.12,h*t,0));R.push(w*(1-.4*t))}for(let i=1;i<=9;i++){const t=i/9,a=t*n*PI,q=r*(1-t*.82);P.push(V(h*.12+r-cos(a)*q,h+sin(a)*q*1.05,0));R.push(w*(.6-.35*t))}limb('#ffffff',30,P,R,20,4,0)};
export const fiddle=flock(()=>{curl(1.9,.42);at(.3,0,.25,1.9,()=>curl(1.25,.32));at(-.35,0,.1,3.9,()=>curl(1.5,.34));at(0,0,-.3,5.1,()=>curl(.8,.24));at(.2,0,-.35,.8,()=>curl(1.7,.3));for(let i=0;i<5;i++)put(new T.IcosahedronGeometry(.09,0),'#ffffff',30,M4(cos(i*1.3)*.7,.5+i*.3,sin(i*1.3)*.7))},null,95,95,{r:2.4,ink:40,col:false,shade:0});
const frond=(n,L,c,k=0)=>{for(let i=0;i<n;i++){const a=i/n*TAU+rnd()*.4,l=L*rr(.8,1.2),g=new T.PlaneGeometry(.34*L,l,2,5).translate(0,l/2,0),p=g.attributes.position;for(let j=0;j<p.count;j++){const t=p.getY(j)/l;p.setX(j,p.getX(j)*sin(min(1,t*1.02)*PI*.94+.18)*(j%3===1?1:1-.28*(floor(j/3)%2)));p.setZ(j,t*t*l*.65);p.setY(j,l*(t-.42*t*t)+(j%3===1?0:.05*L))}g.computeVertexNormals();put(g,c,k,M4(0,0,0,[1,1,1],[0,a,0]))}};
export const fernF=flock(()=>frond(9,1.5,'#ffffff'),null,95,95,{r:2,ink:55,col:false,shade:0}),fernG=flock(()=>frond(7,1.1,'#ffffff',30),null,85,85,{r:2,ink:40,col:false,shade:0});
export const bells=flock(()=>{for(let i=0;i<7;i++){const a=i*2.4,r=.15+.1*i,h=.35+.1*(i%4);tube('#2c7a5a',0,[V(cos(a)*r,0,sin(a)*r),V(cos(a)*r,h,sin(a)*r)],.02,.02,1,3);for(let j=0;j<3;j++)put(new T.OctahedronGeometry(.1,0),'#ffffff',32,M4(cos(a)*r+cos(j*2.1)*.09,h+.04,sin(a)*r+sin(j*2.1)*.09,[1,.5,1]))}},null,60,60,{r:1,ink:22,col:false,shade:0});
export const tuft=flock(()=>{for(let i=0;i<9;i++){const a=i*2.4,x=cos(a)*.1*sqrt(i),z=sin(a)*.1*sqrt(i),l=.5+.14*(i%4),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([x-.06,0,z,x+.06,0,z,x*2.6,l,z*2.6],3));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,0,0,0,0],2));put(g,'#ffffff',0)}},null,62,62,{r:1,ink:0,col:false,shade:0});
export const boulder=[0,1].map(i=>flock(()=>{stone(0,.2,0,1.5,1,1.2,i,'#6f8088',2);stone(1.3,-.1,.5,.7,.55,.6,i+2)},()=>stone(0,.2,0,1.6,1.05,1.3,i,'#6f8088',0),80,800,{r:2,ink:200}));
/* tall broken cliffs: hexagon columns of dark rock */
export const crag=flock(()=>{for(let i=0;i<7;i++){const a=i*2.4,r=i?2.6+.5*(i%3):0,h=10-1.3*(i%4)-(i?1:0);stone(cos(a)*r,h*.36,sin(a)*r,2.1,h*.62,1.9,i,'#5f727c',1)}},()=>{stone(0,3.6,0,3.6,6.4,3.4,0,'#5f727c',0);stone(2.4,2,1.6,2.2,4.6,2.2,1,'#5f727c',0)},240,1200,{r:10,ink:420});

/* =============== WHERE THEY GROW =============== */
const clearOf=(x,z,m)=>{if(trail(x,z)<m)return false;const r=river(x,z);if(r&&r[0]<r[1][3]+m)return false;if(lakeD(x,z)[0]<m+3)return false;for(const[a,b,R]of PADS)if(hypot(x-a,z-b)<R+m)return false;return hypot(x-SPIRIT.x,z-SPIRIT.z)>78+m};
export {clearOf};
/* views that must stay open: from the overlook to the spirit tree, and from the gate over the lake */
const open=(x,z,m)=>{const dx=SPIRIT.x-LEDGE.x,dz=SPIRIT.z-LEDGE.z,L=hypot(dx,dz),t=((x-LEDGE.x)*dx+(z-LEDGE.z)*dz)/L,o=abs((x-LEDGE.x)*dz-(z-LEDGE.z)*dx)/L;return t>-6&&t<L&&o<m+t*.16||abs(x)<24+max(0,z)*.55&&z>14&&z<170};
export const spots=[];const far=(x,z,d)=>spots.every(o=>hypot(o[0]-x,o[1]-z)>d+o[2]);
export const reserve=(x,z,r)=>spots.push([x,z,r]);
export const growAll=()=>{let n=0;
 for(let i=0;i<16000&&n<150;i++){const x=rr(-830,560),z=rr(-900,330),e=boxD(x,z);if(e<30||lakeD(x,z)[0]<46||!clearOf(x,z,15)||open(x,z,34)||!far(x,z,19)||abs(H(x+8,z)-H(x-8,z))>13||abs(H(x,z+8)-H(x,z-8))>13)continue;n++;const s=rr(.72,1.2),y=min(H(x+7,z),H(x-7,z),H(x,z+7),H(x,z-7))+.6,k=floor(rnd()*3);reserve(x,z,24*s);plant(giants[k],x,y,z,rnd()*6,s,C('#fff',.05));glow(x,y+36*s,z,24*s,KIND[k].l[0],.34);glow(x,y+31*s,z,10*s,KIND[k].l[1],.5)}
 n=0;for(let i=0;i<4000&&n<110;i++){const x=rr(-800,540),z=rr(-880,300);if(deep(x,z)<.25||!clearOf(x,z,6)||!far(x,z,7))continue;n++;const s=rr(.8,1.35),c=pick(SHINE),y=H(x,z);reserve(x,z,7*s);plant(shiny,x,y,z,rnd()*6,s,C(c));glow(x,y+10*s,z,13*s,c,.62);if(n%3===0)lamps.push(Object.assign(V(x,y+5,z),{c}))}
 n=0;for(let i=0;i<60000&&n<4600;i++){const x=rr(-900,600),z=rr(-960,560),e=boxD(x,z);if(e<14||!clearOf(x,z,5)||open(x,z,0)&&rnd()<.93)continue;let ok=1;for(const o of spots)if(hypot(o[0]-x,o[1]-z)<o[2]*.55+2.5){ok=0;break}if(!ok)continue;n++;const d=deep(x,z);plant(pick(wood),x,H(x,z)-.3,z,rnd()*6,rr(.62,1.15),rnd()<.09*d?pick(RARE):d<.3&&rnd()<.6?C('#46a546',.08):pick(LEAF).clone().offsetHSL(rr(-.015,.015),0,rr(-.03,.04)))}
 /* the forest floor */
 const put1=(v,N,f,m,cs,s0,s1,o={})=>{let n=0;for(let i=0;i<N*7&&n<N;i++){let x,z;if(o.path&&rnd()<o.path){const p=pick(o.line),a=rnd()*TAU,q=rr(3,11);x=p[0]+cos(a)*q;z=p[1]+sin(a)*q}else{x=rr(-820,540);z=rr(-890,420)}if(deep(x,z)<(o.d??.2)||!clearOf(x,z,m)||hypot(x-SPIRIT.x,z-SPIRIT.z)<34)continue;n++;const c=pick(cs),s=rr(s0,s1),y=H(x,z);plant(pick([].concat(v)),x,y-.05,z,rnd()*6,s,C(c,.06));f?.(x,y,z,s,c)}};
 return put1};
