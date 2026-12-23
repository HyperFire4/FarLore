/* The Great Spirit Tree: a golden heart inside twisted roots, streams of light winding up the trunk, and strands of light hanging from the crown */
import * as T from 'three';
import {PI,sin,cos,abs,min,max,hypot,sqrt,mix,ss,rnd,rr,pick,V} from '../world/palette.js';
import {H} from '../world/land.js';
import {SPIRIT} from '../world/wild.js';
import {C,M4,put,lathe,at,soft} from '../world/kit.js';
import {chunk,chunks} from '../world/blocks.js';
import {lamps,block} from '../world/solids.js';
import {limb,puff,stream,strand,stone,glow} from './shapes.js';
import {TAU} from './flora.js';

const{x:X,z:Z,y:Y}=SPIRIT,K=1.14,FRONT=1.42;          /* the opening looks down the river */
const g=(r,a)=>H(X+cos(a)*r,Z+sin(a)*r)-Y,turn=.95;
/* one strand of the trunk: from a root tip, up the trunk, out into a limb. a: where it stands */
const N=16,LIMB=[],W=['#6a4a44','#5e4246','#74524a'];
chunk(()=>at(X,Y,Z,0,()=>{for(let i=0;i<N;i++){const a=FRONT+.36+(i+.5)/N*(TAU-.72),far=rr(88,122),b=a+rr(-.22,.22),c=a+rr(-.1,.1),q=i%3,out=[74,100,120][q]*rr(.92,1.06),top=[156,140,128][q]+rr(-5,5),e=a+turn+rr(-.12,.12);
  limb(W[i%3],25,[V(cos(b)*far,g(far,b)-3,sin(b)*far),V(cos(b)*far*.78,g(far*.78,b)+1.5,sin(b)*far*.78),V(cos(c)*56,g(56,c)+7+4*(i%2),sin(c)*56),V(cos(a)*38,13,sin(a)*38),V(cos(a+.1)*27,28,sin(a+.1)*27),V(cos(a+.35)*20,48,sin(a+.35)*20),V(cos(a+.6)*17.5,70,sin(a+.6)*17.5),V(cos(a+.8)*24,92,sin(a+.8)*24),V(cos(e)*out*.52,112+q*3,sin(e)*out*.52),V(cos(e)*out,top,sin(e)*out)],[1,2.6,4,5.2,5.4,4.9,4.6,4.3,3,1],44,8,.13);
  LIMB.push([e,out,top]);for(const s of[-1,1]){const f=e+s*rr(.16,.26),o=out*rr(.82,1);limb(W[i%3],25,[V(cos(e)*out*.5,111+q*3,sin(e)*out*.5),V(cos(f)*o*.75,top-6,sin(f)*o*.75),V(cos(f)*o,top+rr(4,16),sin(f)*o)],[2.4,1.5,.6],9,6)}
  /* small roots crossing between the big ones */
  if(i%2){const d=a+.3;limb(W[(i+1)%3],25,[V(cos(a)*50,g(50,a)+9,sin(a)*50),V(cos(d)*62,g(62,d)+5,sin(d)*62),V(cos(d+.12)*78,g(78,d+.12)-2,sin(d+.12)*78)],[2,1.8,.7],8,6)}}
 /* leaders up the middle of the crown */
 for(let i=0;i<7;i++){const a=i/7*TAU+.4,o=rr(26,46);limb(W[i%3],25,[V(cos(a)*9,84,sin(a)*9),V(cos(a+.3)*14,112,sin(a+.3)*14),V(cos(a+.5)*o,150+i%3*9,sin(a+.5)*o)],[4,2.6,.8],10,6)}},K),3600);
/* the golden heart: seen between the roots below and between the limbs above. The front is open */
chunk(()=>at(X,Y,Z,0,()=>{const P=[[33,-2],[33,8],[27,20],[21,36],[16.5,54],[14.5,70],[16,86],[21,100],[27,112]],gap=.30,G=(pts,a0,a1)=>{const l=new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),30,PI/2-a1,a1-a0);put(l,'#ffb52e',27)};
 G(P.slice(0,3),FRONT+gap,FRONT-gap+TAU);G(P.slice(2),0,TAU);
 put(new T.CircleGeometry(33,30).rotateX(-PI/2),'#3c3230',25,M4(0,.15,0));
 for(let i=0;i<26;i++){const a=rnd()*TAU,r=sqrt(rnd())*62,y=118+rr(-6,26)*(1-r/90);put(new T.IcosahedronGeometry(rr(1.6,3.8),1),pick(['#ffc83a','#ffdf7a','#ff9f2a']),30,M4(cos(a)*r,y,sin(a)*r))}},K),3600);
/* inside: a seed of light held by small roots */
chunk(()=>at(X,Y,Z,0,()=>{for(let i=0;i<9;i++){const a=i/9*TAU;limb(W[i%3],25,[V(cos(a)*15,-1,sin(a)*15),V(cos(a+.3)*9,3.4,sin(a+.3)*9),V(cos(a+.9)*3.6,4.6,sin(a+.9)*3.6),V(cos(a+1.7)*2.4,8.4,sin(a+1.7)*2.4)],[1.3,1,.6,.2],9,6)}put(lathe([[0,-4.6],[2.4,-2.6],[3.3,0],[2.3,3],[0,6.4]],9),'#ffe08a',29,M4(0,9.4,0));for(let i=0;i<6;i++){const a=i*1.05;put(new T.OctahedronGeometry(.7,0),'#8ff6ff',22,M4(cos(a)*6.4,8+2*sin(i*2),sin(a)*6.4,[.7,1.5,.7]))}},K),400);
/* crown: layered like a cloud */
const TIP=[];chunk(()=>at(X,Y,Z,0,()=>{const cs=['#17677a','#1b7685','#1a5676','#1f8580','#235f8e'];const add=(x,y,z,r)=>{puff(x,y,z,r,.6,pick(cs),1,26,8,.34);const d=hypot(x,z);TIP.push([x,y,z,r,d])};
 for(const[e,o,t]of LIMB)for(let k=0;k<8;k++){const a=e+rr(-.22,.22),r=o*rr(.72,1.13);add(cos(a)*r,t+rr(0,13),sin(a)*r,rr(8.5,14))}
 for(let i=0;i<210;i++){const a=i*2.39996,q=sqrt((i+.5)/210),r=q*118*rr(.94,1.06),y=140+58*sqrt(max(0,1-q*q*.94))+rr(-6,5);add(cos(a)*r,y,sin(a)*r,rr(10,15.5)*(1-.18*q))}
 for(let i=0;i<46;i++){const a=i/46*TAU,r=rr(108,136);add(cos(a)*r,rr(124,139),sin(a)*r,rr(6.5,11))}},K),3600);
/* light: streams round the trunk, strands from the crown */
chunk(()=>soft(()=>at(X,Y,Z,0,()=>{for(let i=0;i<5;i++){const a0=i/5*TAU+.3,P=[];for(let k=0;k<=13;k++){const t=k/13,h=mix(2,120,t),r=(h<48?mix(52,24,ss(0,48,h)):h<84?22.5:mix(23,58+i*8,ss(84,120,h)))+1.5,a=a0+t*(3.6+i*.3);P.push(V(cos(a)*r,h+(k?0:g(52,a0)),sin(a)*r))}stream(i%2?'#38e0ff':'#6ff4ff',P,1.15,70)}
 for(let i=0;i<4;i++){const a=FRONT+(i-1.5)*.16,P=[];for(let k=0;k<=6;k++){const r=30+k*13,b=a+sin(k*1.4+i*2)*.09;P.push(V(cos(b)*r,max(g(r,b),r<82?-99:-14)+1.2+(k?0:3),sin(b)*r))}stream('#58f0ff',P,.6,30)}
 for(let i=0;i<190;i++){const[x,y,z,r,d]=pick(TIP);if(d<34)continue;strand(pick(['#49e6ff','#7ff6ff','#3fc8ff']),x+rr(-.5,.5)*r,y-r*.35,z+rr(-.5,.5)*r,rr(16,54),rr(1,1.9))}},K)),3600);chunks.at(-1).spi=1;
for(let i=0;i<6;i++){const a=i*TAU/6,r=26;lamps.push(Object.assign(V(X+cos(a)*r,Y+5,Z+sin(a)*r),{c:'#ffb02e'}))}
at(X,Y,Z,0,()=>{glow(0,20,0,84,'#ff9a28',.5);glow(0,122,0,120,'#ff9a28',.5);glow(0,64,0,70,'#ffa838',.26);glow(0,150,0,250,'#2fc0e8',.26);glow(0,10,0,26,'#ffe39a',.8);
 for(let i=0;i<90;i++){const[x,y,z,r]=pick(TIP);glow(x+rr(-.8,.8)*r,y+rr(-.7,.2)*r,z+rr(-.8,.8)*r,rr(3,7),pick(['#ffd35a','#8ff4ff','#ffe9a0']),.95,1)}},K);
block(X,Z,36);
