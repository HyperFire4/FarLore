/* Four great ruins with old magic left in them: the Moon Gate over the north trail, the Rune Circle, the Sunken Temple and the Floating Stairs */
import * as T from 'three';
import {ST} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,sqrt,atan2,mix,rnd,rr,V,calm} from '../world/palette.js';
import {H} from '../world/land.js';
import {MOONGATE,CIRCLE,TEMPLE,STAIR,trail} from '../world/wild.js';
import {S,U,mat,inkM} from '../world/ink.js';
import {C,M4,put,box,cyl,lathe,at,soft} from '../world/kit.js';
import {chunk,chunks} from '../world/blocks.js';
import {buildGeo} from '../world/instancing.js';
import {lamps} from '../world/solids.js';
import {plant} from './flock.js';
import {limb,puff,strand,stone,glow} from './shapes.js';
import {TAU,reserve,boulder,shroom,fernF,CAPS} from './flora.js';
import {PALE,ruinCol,crystal} from './valley.js';

const RUNE='#66f4ff',VIO='#c08cff',light=(x,y,z,c)=>lamps.push(Object.assign(V(x,y,z),{c})),only=f=>{chunk(()=>soft(f),700);chunks.at(-1).spi=1};
/* a sign cut into the stone: a few strokes of light */
const SIGN=[[[0,1,0,-1],[0,.5,.6,.9],[0,0,-.6,.4]],[[-.5,1,.5,0],[.5,0,-.5,-1],[-.5,0,.5,1]],[[0,1,0,-1],[-.6,-.3,.6,-.3],[-.6,.5,0,1],[.6,.5,0,1]],[[-.5,-1,-.5,1],[-.5,1,.6,.2],[.6,.2,-.5,-.3]]],sign=(i,x,y,z,s,ry=0,c=RUNE)=>at(x,y,z,ry,()=>{for(const[a,b,d,e]of SIGN[i%4]){const l=hypot(d-a,e-b)*s;box(c,22,(a+d)/2*s,(b+e)/2*s,0,.16*s+.04,l,.12,0,0,-atan2(d-a,e-b))}});
/* things that hang in the air and turn slowly */
const FLOAT=[],hover=(f,x,y,z,o={})=>{const[g,h]=buildGeo(f),G=new T.Group(),m=new T.Mesh(g,mat);m.castShadow=true;G.add(m,new T.Mesh(h,inkM));G.position.set(x,y,z);S.add(G);FLOAT.push({G,y,w:.12,b:.4,...o})};
export const moveRuins=(dt,c)=>{const t=calm?0:ST.time;for(const o of FLOAT){const p=o.G.position,v=hypot(p.x-c.x,p.z-c.z)<360;o.G.visible=v;if(v){o.G.rotation.y=t*o.w;p.y=o.y+o.b*sin(t*.6+p.x)}}};

/* =============== MOON GATE =============== */
{const{x,z}=MOONGATE,y=H(x,z),ry=atan2(130,22),R=8.4,cy=y+R-1.2;reserve(x,z,30);
 chunk(()=>at(x,cy,z,ry,()=>{const n=30;for(let i=0;i<n;i++){const a=(i+.5)/n*TAU-PI/2,up=i>10&&i<17;/* the top has come apart, and hangs there */const o=up?1.5+abs(((i*37)%10)/10)*1.7:0;box(i%5===0?'#a9bab4':PALE,26,cos(a)*(R+.9+o),sin(a)*(R+.9+o),up?rr(-.7,.7):0,(R+.9)*TAU/n*(up?.8:1.03),2,i%5===0?3.1:2.6,0,0,a+PI/2+(up?rr(-.25,.25):0));if(i%5===0&&!up)for(const s of[-1,1])sign(i/5|0,cos(a)*(R+.95),sin(a)*(R+.95),s*1.56,.62,0,i%2?VIO:RUNE)}
  for(const s of[-1,1])limb(RUNE,22,Array.from({length:19},(_,i)=>{const a=-PI/2-2.25+i/18*4.5;return V(cos(a)*(R-.02),sin(a)*(R-.02),s*.7)}),[.05,.12,.12,.05],34,4,0);
  for(const s of[-1,1]){stone(s*(R+2.2),-R+1.4,0,2.8,2.6,2.8,s,'#7b8c90',1);stone(s*(R+4.4),-R+.4,1.6,1.8,1.4,1.9,s,'#7b8c90',1)}}),900);
 only(()=>at(x,cy,z,ry,()=>{for(let i=-6;i<=6;i++){const u=i*1.2,h=sqrt(max(0,R*R-u*u))-.4;strand(i%3?'#6ff0ff':'#c4a0ff',u,h,0,h+min(h,1.6)+(i*i%4)*.8,.55)}}));
 for(let k=1;k<=4;k++)for(const s of[-1,1]){const d=k*7.5,X=x+sin(ry)*d+cos(ry)*s*5.4,Z=z+cos(ry)*d-sin(ry)*s*5.4,X2=x-sin(ry)*d+cos(ry)*s*5.4,Z2=z-cos(ry)*d-sin(ry)*s*5.4;for(const[a,b,h]of[[X,Z,[6.4,2.4,5.4,3.2][k-1]],[X2,Z2,[6.4,5,1.8,6][k-1]]])if(trail(a,b)>1.2)chunk(()=>{ruinCol(a,H(a,b)-.3,b,h,.72,h<6);if(h>=6)crystal(a,H(a,b)+h+.5,b,s>0?RUNE:VIO,.42)},420)}
 glow(x,cy,z,26,'#6fdcff',.62);glow(x,cy+R+1,z,14,'#b48cff',.6);light(x,cy-2,z,'#8fe4ff')}

/* =============== RUNE CIRCLE =============== */
{const{x,z,y}=CIRCLE;reserve(x,z,42);
 chunk(()=>{put(lathe([[0,.22],[12.4,.22],[12.8,-.1],[13,-2]],28),'#7f918f',26,M4(x,y,z));
  for(let i=0;i<9;i++){const a=i/9*TAU+.2,X=x+cos(a)*11,Z=z+sin(a)*11,h=[7.4,6.4,7.8,4,7.2,6.8,7.8,6.2,3.2][i];at(X,y,Z,-a+PI/2,()=>{put(new T.CylinderGeometry(1.02,1.42,h+1,5,3),i%2?'#7b8d92':'#8b9b98',26,M4(0,h/2-.4,0,[1,1,.62],[rr(-.05,.05),.3,rr(-.06,.06)]));if(h>5)for(const s of[-1,1])for(let k=0;k<3;k++)sign(i+k,0,h*.30+k*1.55,s*.84,.52,s>0?0:PI,k%2?VIO:RUNE)})}
  /* two pairs still carry their beam */
  for(const i of[1.5,5.5]){const a=i/9*TAU+.2;box('#8b9b98',26,x+cos(a)*10.4,y+7.2,z+sin(a)*10.4,8.6,1.2,1.7,-a+PI/2,0,i>3?-.09:-.13)}},700);
 /* rings and spokes of light in the floor */
 chunk(()=>soft(()=>{for(const[r,w]of[[4,.18],[8.2,.22],[8.9,.1]])put(new T.TorusGeometry(r,w,3,56).rotateX(PI/2),RUNE,22,M4(x,y+.22,z,[1,.4,1]));for(let i=0;i<9;i++){const a=i/9*TAU+.2;sign(i,0,0,0,0);at(x+cos(a)*6.1,y+.26,z+sin(a)*6.1,0,()=>{for(const[p,q,d,e]of SIGN[i%4]){const l=hypot(d-p,e-q)*.95,f=-a-PI/2,u=(p+d)/2*.95,v=(q+e)/2*.95;put(new T.BoxGeometry(.18,.05,l),i%2?VIO:RUNE,22,M4(cos(f)*u-sin(f)*v,0,-sin(f)*u-cos(f)*v,[1,1,1],[0,f-atan2(d-p,e-q),0]))}})}}),260);
 hover(()=>{put(new T.OctahedronGeometry(1.5,0),'#8b9b98',26,M4(0,0,0,[1,1.6,1]));put(new T.OctahedronGeometry(.95,0),RUNE,22,M4(0,3.6,0,[.6,1.3,.6]));for(let i=0;i<5;i++){const a=i/5*TAU;stone(cos(a)*3.4,sin(i*2)*1.2,sin(a)*3.4,.62,.5,.55,i,'#8b9b98',0)}},x,y+4.6,z,{w:.35});
 glow(x,y+4.6,z,17,'#58e6ff',.75);glow(x,y+.6,z,24,'#8f7cff',.35);light(x,y+4,z,'#7fe8ff');light(x+7,y+3,z-5,'#b48cff')}

/* =============== SUNKEN TEMPLE =============== */
{const{x,z,y}=TEMPLE,ry=2.45;reserve(x,z,46);
 chunk(()=>at(x,y,z,ry,()=>{for(let i=0;i<4;i++)box(i%2?'#8fa09c':PALE,26,0,-.75+i*.38,0,21-i*1.2,1.5,16.5-i*1.2);
  /* columns, some of them broken; the roof has slid down at one corner */
  for(const[u,v,h]of[[-7.4,5.6,8],[-3.7,5.6,8],[0,5.6,0],[3.7,5.6,8],[7.4,5.6,3.4],[-7.4,-.2,8],[7.4,-.2,8],[-7.4,-5.6,8],[7.4,-5.6,5]])if(h)ruinCol(u,1.1,v,h,.74,h<8);
  box(PALE,26,-3.6,10.6,5.6,10.4,1.3,1.9);box(PALE,26,-7.4,10.6,-.4,1.8,1.3,13);box(PALE,26,5.6,9.4,5.4,5.4,1.2,1.9,0,0,-.42);
  /* gable with a round stone of light */
  {const s=new T.Shape();s.moveTo(-8.8,0);s.lineTo(1.8,0);s.lineTo(1.1,2.6);s.lineTo(-.3,3.3);s.closePath();put(new T.ExtrudeGeometry(s,{depth:1.2,bevelEnabled:false}),'#a9bab4',26,M4(0,11.2,4.9));}
  put(new T.TorusGeometry(.9,.2,5,18),RUNE,22,M4(-1.4,12.6,6.2));
  /* back wall with a doorway full of light */
  for(const s of[-1,1])box(PALE,26,s*4.9,4.9,-5.6,4.8,7.8,1.3);box(PALE,26,0,8.2,-5.6,5.2,1.4,1.3);for(const s of[-1,1])for(let k=0;k<3;k++)sign(k+(s>0?1:0),s*4.9,3+k*2,-4.88,.72,0,k%2?VIO:RUNE);
  /* fallen drums and a great root over the roof */
  for(const[u,v,r]of[[9.4,8.4,.5],[11.6,5.4,1.3],[1,9.6,2.4]])put(new T.CylinderGeometry(.74,.74,2.4,10).rotateZ(PI/2),PALE,26,M4(u,.5,v,[1,1,1],[0,r,0]));
  limb('#6b4a44',25,[V(-13,-1,-9),V(-10.6,5,-6),V(-8.4,11.8,-3),V(-5,12.4,2.6),V(-2.4,9.4,7),V(-2.8,3.4,8),V(-1.4,-1,10)],[1.7,1.4,1.1,.95,.75,.6,.5],26,7);limb('#6b4a44',25,[V(-8.8,11.4,-3),V(-9.2,12,2),V(-9.8,7,6.6),V(-10.4,-1,8.4)],[.8,.7,.55,.5],14,6);puff(-9.4,14.4,-5,4,.6,'#2a8f68',1,30);puff(-5.6,14,-6.4,3,.6,'#237a72',1,24)}),800);
 only(()=>at(x,y,z,ry,()=>{for(let i=-3;i<=3;i++)strand(i%2?'#6ff0ff':'#c4a0ff',i*.68,7.4,-5.6,6.2,.6)}));
 const W=(u,h,v)=>[x+u*cos(ry)+v*sin(ry),y+h,z-u*sin(ry)+v*cos(ry)];glow(...W(0,4.6,-5),14,'#6fe4ff',.75);glow(...W(-1.4,12.6,6.6),7,'#58e6ff',.7);light(...W(0,4,-3.4),'#7fe8ff');crystal(...W(-4,1.1,-2.4),RUNE,1);crystal(...W(4.6,1.1,-2.8),VIO,.85);crystal(...W(9.6,.2,2),VIO,.8);
 for(let i=0;i<18;i++){const a=i/18*TAU,r=rr(14,19),X=x+cos(a)*r,Z=z+sin(a)*r;if(trail(X,Z)>1)plant(i%3?shroom:boulder[0],X,H(X,Z)-.1,Z,a,rr(.7,1.5),i%3?CAPS[i%4]:C('#fff'))}}

/* =============== FLOATING STAIRS =============== */
const TOP=26;
{const{x,z,y}=STAIR,n=62,A0=2.0,r=8.6,K=.18;reserve(x,z,42);
 chunk(()=>{/* the stump of a round tower */
  put(lathe([[0,.3],[6,.3],[6.4,0],[6.6,-2.4]],20),PALE,26,M4(x,y,z));for(let i=0;i<22;i++){const a=i/22*TAU,h=2+5.4*abs(sin(i*1.9))*(i%7<5?1:.4);if(i===3||i===4)continue;for(let k=0;k*1.35<h;k++)box((i+k)%4?PALE:'#a9bab4',26,x+cos(a+(k%2)*.07)*5.5,y+.9+k*1.35,z+sin(a+(k%2)*.07)*5.5,1.62,1.32,1.3,-a+PI/2)}},700);
 /* slabs that hang in the air and wind up to an old floor of the tower */
 chunk(()=>{for(let i=0;i<n;i++){const a=A0+i*K,Y=y+.35+i/n*TOP;box(i%3?PALE:'#a9bab4',26,x+cos(a)*r,Y-.28,z+sin(a)*r,3.3,.56,1.75,-a,0,rr(-.02,.02));if(i%2)put(new T.OctahedronGeometry(.34,0),i%4===1?RUNE:VIO,22,M4(x+cos(a)*r,Y-1,z+sin(a)*r,[1,1.5,1]))}
  put(lathe([[0,-5.6],[1.4,-4.2],[3.6,-2.2],[6.8,-.9],[7.2,0],[0,0]],16),PALE,26,M4(x,y+TOP+.4,z));for(let i=0;i<7;i++){const a=A0+n*K+.75+i*.72,h=[5.2,2,5.2,3.4,5.2,1.6,4][i];ruinCol(x+cos(a)*6,y+TOP+.4,z+sin(a)*6,h,.6,h<5)}
  for(let i=0;i<9;i++){const a=i*2.1;stone(x+cos(a)*rr(3,9),y+rr(9,20),z+sin(a)*rr(2,5),rr(.5,1.1),rr(.4,.9),rr(.5,1),i,'#8b9b98',1)}},900);
 crystal(x,y+TOP+.4,z,'#8ff6ff',1.9);light(x,y+5,z+2,'#7fe8ff');glow(x,y+TOP+4,z,22,'#6fe0ff',.6);for(let i=4;i<n;i+=8){const a=A0+i*K;glow(x+cos(a)*r,y+i/n*TOP-1,z+sin(a)*r,5,i%16<8?RUNE:VIO,.6)}}
/* the way up, for testing */
export const UP=Array.from({length:63},(_,i)=>{const a=2.0+i*.18;return[STAIR.x+cos(a)*8.6,STAIR.z+sin(a)*8.6]});
