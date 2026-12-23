/* The Forest Guardian: a giant of mossy stone, asleep among the trees. At night it opens its eyes when someone comes near, and turns its head to watch */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,rnd,rr,V,calm} from '../world/palette.js';
import {H} from '../world/land.js';
import {GUARD} from '../world/wild.js';
import {S,U,cam,mat,inkM} from '../world/ink.js';
import {M4,put,lathe,at,soft,tube} from '../world/kit.js';
import {chunk} from '../world/blocks.js';
import {buildGeo} from '../world/instancing.js';
import {lamps} from '../world/solids.js';
import {plant} from './flock.js';
import {limb,puff,stone,glow} from './shapes.js';
import {TAU,reserve,shroom,fernF,fernG,shiny,boulder,CAPS} from './flora.js';

const{x:X,z:Z,y:Y}=GUARD,ROCK='#74878c',DARK='#5d6f78',RUNE='#5ff2ff';reserve(X,Z,60);for(const[x,z,r]of[[0,46,52],[-20,40,44],[20,40,44]])reserve(X+x,Z+z,r);
/* a spiral carved into the stone, filled with light. It lies on the surface z(x,y) */
const spiral=(cx,cy,r,n,z,w=.2,m=1)=>{const p=[];for(let i=0;i<=n*12;i++){const t=i/(n*12),a=t*n*TAU,q=r*(.1+.9*t),x=cx+m*cos(a)*q,y=cy+sin(a)*q;p.push(V(x,y,z(x,y)))}limb(RUNE,22,p,[w*.6,w,w,w*.5],n*14,5,0)};
const belly=(x,y)=>-1+9.4*Math.sqrt(max(.05,1-(x/11.2)**2-((y-14.5)/14)**2))+.35;

chunk(()=>at(X,Y,Z,0,()=>{
 /* body: one great egg of stone, with plates over it */
 put(lathe([[0,-2],[11,-1],[12.6,5],[11.8,12],[10,19],[7.6,25],[4.4,28.6],[0,29.6]],16),ROCK,26,M4(0,0,-1,[1,1,.82]));
 for(const[x,y,z,a,b,c,r]of[[-6.4,20,3.6,4.4,4,3.2,.3],[6.6,19.4,3.4,4.4,4.2,3.1,1.7],[-9,10,-3,4,6,5,2],[9.4,9,-2.6,4,6,5,.8],[0,22,-6.4,7.4,6.4,4.6,.2],[-4,11,-8,6,8,4,1],[5,10,-8,6,8,4,2.2],[0,3.4,4.6,9.4,4,4.6,.5]])stone(x,y,z,a,b,c,r,DARK,2);
 for(const s of[-1,1]){
  /* shoulder, arm and a hand resting in the lap */
  stone(s*11.4,22.4,-.6,5.6,5,5.2,s+1,ROCK,2);limb(ROCK,26,[V(s*12.6,22,0),V(s*15.4,16,1.6),V(s*15.2,10.6,4.4),V(s*14.2,8.4,7)],[4,3.6,3.3,3.5],10,9,.1);stone(s*14.6,8.8,6.6,3.9,3.7,3.8,s,DARK,2);limb(ROCK,26,[V(s*14.4,8.4,7),V(s*11,7.8,11.4),V(s*6.4,7.2,14),V(s*3.4,7,14.8)],[3.2,2.9,2.5,2.3],9,9,.1);
  for(let k=0;k<4;k++)limb(ROCK,26,[V(s*(4.8-k*.2),6.6-k*.1,13+k*1.25),V(s*2.6,5.7,13.4+k*1.2),V(s*.7,6.3+.2*(k%2),13.6+k*1.1)],[1,.9,.65],5,6,.06);
  /* crossed legs */
  limb(ROCK,26,[V(s*6,3,1),V(s*13.6,4.6,6.6),V(s*18.2,4.6,12)],[5,4.8,4.1],8,9,.1);stone(s*18.4,4.6,12.6,4.6,4.4,4.6,s+2,DARK,2);limb(ROCK,26,[V(s*18,3.6,13),V(s*12.4,2.6,18),V(s*5.4,1.8,20.4)],[3.9,3.4,2.7],8,9,.1);stone(s*3.6,1.4,21,3.7,2.3,2.7,s,DARK,2);
  /* moss and roots hanging from the arms */
  for(let k=0;k<7;k++){const x=s*(10+k*.95),z=6.6-abs(k-3)*1.2,l=3+k*5%4;soft(()=>tube(k%2?'#2c6a45':'#3a7d45',0,[V(x,k<4?9:17,z+3.2),V(x+.2,(k<4?9:17)-l*.5,z+3.6),V(x,(k<4?9:17)-l,z+3.4)],.3,.08,4,4))}
  spiral(s*15.6,15.4,1.5,2,()=>4.7,.17,s);limb(RUNE,22,[V(s*15.6,13.6,5),V(s*15.4,11.6,7.4)],[.14,.14],3,4,0)}
 /* old roots of the hill have grown over it */
 for(const[a,b]of[[2.6,1],[3.6,1.2],[4.6,.9],[5.6,1.1]])limb('#6b4a44',25,[V(cos(a)*22,-1.5,sin(a)*20),V(cos(a)*15,3,sin(a)*12),V(cos(a+.2)*11.6,11,sin(a+.2)*9.4),V(cos(a+.5)*9,19*b,sin(a+.5)*7.6)],[1.2,1,.8,.25],9,6);
 spiral(0,15.4,3.1,3,belly,.24);for(const s of[-1,1]){limb(RUNE,22,[V(s*4,17.6,belly(s*4,17.6)),V(s*6.2,20.6,belly(6.2,20.6)+2.6)],[.16,.2],4,4,0);limb(RUNE,22,[V(s*4,13,belly(s*4,13)),V(s*7.2,10.2,belly(s*7.2,10.2))],[.2,.12],4,4,0)}
 /* what it holds: a young tree of light */
 stone(0,6.4,15.4,2.6,1.1,2.4,.4,'#4a3a34',1);limb('#d8fff4',22,[V(0,7,15.4),V(.3,9,15.3),V(-.2,11,15.5)],[.34,.22,.1],5,6);for(const[x,y,z,r]of[[0,11.8,15.5,1.7],[-1.3,10.7,15.9,1.1],[1.4,10.9,15,1.2]])puff(x,y,z,r,.8,'#7dffd8',1,26,30,.6)}),1500);
glow(X,Y+11.6,Z+15.6,13,'#58ffd0',.7);glow(X,Y+15,Z+9,20,'#40d8f0',.35);lamps.push(Object.assign(V(X,Y+10,Z+17),{c:'#6fffe0'}),Object.assign(V(X+9,Y+3,Z+27),{c:'#58d8ff'}));
/* plants that settled on it */
const top=(x,y,z)=>[X+x,Y+y,Z+z];for(const s of[-1,1]){plant(shiny,...top(s*12.6,26.4,-2.4),s,.52,'#58e6c8');for(let i=0;i<7;i++){const a=i*.9,r=1.6+i%3;plant(i%2?fernF:fernG,...top(s*11.6+cos(a)*r*1.2,26.4-.2*r,-.6+sin(a)*r),a,1,i%2?'#2a8f58':'#4ae0c8')}for(let i=0;i<4;i++)plant(shroom,...top(s*(17.4+i%2*1.6),8.2-i%2*.5,11+i*1.1),i,.8,CAPS[i])}
for(let i=0;i<16;i++){const a=rr(-.2,PI+.2),r=rr(25,31);const x=X+cos(a)*r,z=Z+sin(a)*r;if(abs(x-X)>5)plant(boulder[i%2],x,H(x,z)-.2,z,rnd()*6,rr(.7,1.7))}
for(let i=0;i<26;i++){const a=rr(-.3,PI+.3),r=rr(23,34),x=X+cos(a)*r,z=Z+sin(a)*r;if(abs(x-X)<4)continue;const c=CAPS[i%4];plant(shroom,x,H(x,z),z,a,rr(.8,1.7),c);if(i%3===0)glow(x,H(x,z)+1.3,z,3.4,c,.6)}

/* =============== HEAD =============== */
const NECK=V(X,Y+28.4,Z+1.6),head=new T.Group(),EYE=[[-2.75,5.4],[2.75,5.4]];
{const[g,h]=buildGeo(()=>{put(lathe([[0,-1.6],[4.4,-1],[6.2,2],[6.6,6],[5.7,10],[3.4,12.6],[0,13.4]],14),ROCK,26,M4(0,0,0,[1,1,.88]));
 stone(0,8.9,3.6,5.9,1.55,2.6,.2,DARK,2);                            /* brow */
 for(const s of[-1,1]){stone(s*3.9,2.9,3.4,2.2,1.9,2.2,s,ROCK,2);put(new T.SphereGeometry(1.72,14,8),'#1c2a33',0,M4(s*2.75,5.4,4.3,[1.05,.86,.8]));
  /* antlers of living wood */
  const L=[[s*3.6,11,-1],[s*7,15,-2],[s*9.4,20.4,-1.4],[s*8.4,26,-.6]].map(p=>V(...p));limb('#7a5a4c',25,L,[1.15,1,.75,.25],12,7);for(const[a,b,c]of[[[s*6.8,14.6,-2],[s*10.6,16,.4],[s*13.4,19.4,1]],[[s*9,19,-1.6],[s*12.4,22,-2.4],[s*14,26.4,-2]],[[s*9.2,21.6,-1.2],[s*6.4,24,.6],[s*5,27.6,.4]]])limb('#7a5a4c',25,[V(...a),V(...b),V(...c)],[.7,.5,.14],7,6);
  for(const[x,y,z,r]of[[13.6,20.4,1,2.2],[14.2,27.4,-2,2.6],[8.4,27.4,-.6,2.7],[4.8,28.6,.4,2]])puff(s*x,y,z,r,.72,'#2a8f68',1,26);
  limb(RUNE,22,[V(s*4.6,4.2,5.2),V(s*4.4,2.6,5.6),V(s*3.4,1.4,5.6)],[.15,.17,.1],5,4,0)}
 limb(ROCK,26,[V(0,8.4,5.6),V(0,5.6,6.6),V(0,3.6,7)],[1,1.15,1.35],6,8,.05);limb('#33434c',0,[V(-2.7,1.2,5.6),V(0,.7,6.2),V(2.7,1.2,5.6)],[.12,.22,.12],8,5,0);
 /* beard of moss and thin roots */
 for(let i=0;i<13;i++){const a=(i-6)/6,x=a*4.6,z=5.8-abs(a)*1.9,l=5.6-abs(a)*2.6+i%3*.6;soft(()=>tube(i%2?'#2f7a4a':'#3f8f50',0,[V(x,.6,z),V(x*.94,-l*.5,z+.5),V(x*.86,-l,z+.1)],.62,.12,5,5))}
 put(new T.OctahedronGeometry(.75,0),RUNE,22,M4(0,10.9,4.9,[.8,1.35,.6]));for(const s of[-1,1])limb(RUNE,22,[V(s*1.1,10.9,4.9),V(s*2.8,11.3,3.9),V(s*4,10.6,2.8)],[.13,.16,.08],5,4,0);
 puff(0,13.2,-1.4,4.6,.34,'#2f8a4c',1,30)});
 const m=new T.Mesh(g,mat),i=new T.Mesh(h,inkM);m.castShadow=m.receiveShadow=true;head.add(m,i)}
const lid=new T.Group();{const[g]=buildGeo(()=>{for(const[x]of EYE){put(new T.SphereGeometry(1.42,16,10),'#8dfff4',22,M4(x,0,0,[1.05,.92,.5]));put(new T.SphereGeometry(.62,12,8),'#f4ffff',22,M4(x,0,.62,[1,1,.35]))}});lid.add(new T.Mesh(g,mat));lid.position.set(0,5.35,5.25);head.add(lid)}
head.position.copy(NECK);S.add(head);
let open=0,yaw=0,nod=.24,wait=0,gone=0;
/* two soft lights that sit in the eyes */
const eyeM=new T.SpriteMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(170,255,246,.9)');g.addColorStop(.25,'rgba(80,235,240,.45)');g.addColorStop(1,'rgba(40,190,230,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})(),blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false}),eyes=EYE.map(([x])=>{const s=new T.Sprite(eyeM);s.position.set(x,5.4,7.1);s.scale.setScalar(9);head.add(s);return s});
export const moveGuardian=(dt,c)=>{const far=hypot(c.x-X,c.z-Z);head.visible=far<1500;if(far>620)return;const dx=P.x-X,dz=P.z-Z,d=hypot(dx,dz),sp=U.spi.value,awake=sp>.35&&(d<74||gone<5&&open>.1);gone=d<74?0:gone+dt;
 /* the eyes open slowly, then the head follows */
 open+=((awake?1:0)-open)*(1-Math.exp(-dt*(awake?.9:.7)));wait=awake?wait+dt:0;const look=awake&&wait>1.4&&d>8,a=look?max(-.85,min(.85,atan2(dx,dz))):0,t=ST.time,k=1-Math.exp(-dt*.75);yaw+=(a-yaw)*k;nod+=((look?.10+max(0,ss(60,18,d))*.24:awake?.14:.24)-nod)*k;
 const blink=calm?1:min(1,abs(((t+3)%7.3)-3.6)*7),e=max(.03,open*blink*.8);head.rotation.set(nod+(calm?0:.012*sin(t*.8)),yaw,calm?0:.01*sin(t*.55),'YXZ');head.position.y=NECK.y+(calm?0:.12*sin(t*.8));lid.scale.set(1,e,1);lid.visible=open>.02;eyeM.opacity=open*blink*sp*.85;for(const s of eyes)s.visible=open>.02};
