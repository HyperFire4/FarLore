/* Passengers of the sky harbour. Every ship has two parties that take turns: while one is away, the other comes out of the harbour house with its
   luggage, waits on the pier, and boards when the ship is back and those on board have got off. Sailors stay with their ship */
import {PI,sin,cos,hypot,atan2,V} from '../world/palette.js';
import {ST} from '../world/state.js';
import {BERTHS,deck} from '../world/harbour.js';
import {HB} from '../world/landmarks.js';
import {HY} from '../world/library.js';
import {folk} from './life.js';
import {play} from './crowd.js';

const w=V(),{x:X,z:Z}=HB,DOOR=[X-14,Z+2.6];
/* the walk from the house to the pier of a berth */
const lane=(b,j)=>{const s=(j%3-1)*.7,o=[[DOOR[0],DOOR[1]],[X-8,Z+s],[X+14,Z+s]];if(b.gate[2]>Z+10)o.push([X+15.5+s,Z+6],[X+15.5+s,Z+20],[X+18,Z+24+s*.8]);else o.push([X+18,Z+s*.6]);return o.map(p=>[p[0],p[1],HY])};
const walk=(p,pts)=>{p.way=pts;p.oneway=true;p.k=0;p.v=0;p.rest=0;const q=pts[0];p.y0=p.y;p.q0=Math.max(.1,hypot(q[0]-p.x,q[1]-p.z))};
const gone=p=>!p.way||p.k>=p.way.length;
/* over the gangway: from its foot on the pier to a place on deck */
const plank=b=>{const g=b.gate,e=deck(b,b.board[0],b.board[1]*sideOf(b),w);return{foot:[g[0],g[2]-g[3]*.5,HY],top:[e.x,e.z,e.y]}};
const sideOf=b=>{/* which side of the ship looks at the pier */const a=deck(b,b.board[0],1,w).z,c=deck(b,b.board[0],-1,w).z;return(a-c)*(b.gate[2]-b.z)>0?1:-1};

const ride=(p,b)=>{deck(b,p.spot[0],p.spot[1],w);p.x=w.x;p.z=w.z;p.y=w.y;p.a=p.spot[2]+b.o.G.rotation.y;p.hid=!b.o.G.visible||b.o.G.scale.x<b.s*.5;p.v=0};
const passenger=(p,dt)=>{const b=p.ship,ph=b.phase;
 if(p.st==='in'){/* in the house, until the ship has left with the others */p.hid=true;if(p.due&&(ph==='leave'||ph==='gone')||p.first){p.first=p.due=false;p.hid=false;[p.x,p.z]=DOOR;p.y=HY;walk(p,[...lane(b,p.j).slice(1),p.wait2]);p.words='travel';p.st='out'}else if(ph==='unload'||ph==='board')p.due=true}
 else if(p.st==='out'){p.hid=false;if(gone(p)){p.way=null;p.home=[p.x,p.z];p.base=p.wait2[3].a;p.st='wait'}}
 else if(p.st==='wait'){if(ph==='board'&&b.plank>.9&&b.t>b.dock*.2+1+p.j*2.6){const g=plank(b);walk(p,[g.foot,g.top]);p.st='on'}}
 else if(p.st==='on'){const g=plank(b);if(p.k===1){p.strict=true;p.way[1]=g.top}if(ph!=='board'&&ph!=='cast'||gone(p)){p.st='aboard';p.aboard=true;p.way=null;p.strict=false;p.sx=p.x;p.sz=p.z;p.in=0;play(p,'walk',{over:.2})}}
 else if(p.st==='aboard'){p.aboard=true;ride(p,b);if(p.in<1){/* the last steps to a place at the side */p.in=Math.min(1,p.in+dt/(hypot(p.x-p.sx,p.z-p.sz)/1.2+.3));p.a=atan2(p.x-p.sx,p.z-p.sz);p.x=p.sx+(p.x-p.sx)*p.in;p.z=p.sz+(p.z-p.sz)*p.in;p.v=1.2;if(p.in>=1)play(p,p.set.stay,{over:.3})}
  else if((ph==='leave'&&b.t-b.dock<1||ph==='cast')&&!p.waved){p.waved=true;if(Math.random()<.8)play(p,p.laden==='case'?'waveL':'cheer',{once:p.set.stay,over:.3,anew:true})}
  if(ph==='gone'||b.tour)p.trip=true;
  if(p.trip&&ph==='unload'&&b.plank>.85&&b.t>2+p.j*2.4){p.trip=p.waved=false;p.aboard=false;const g=plank(b);p.words='back';p.met=0;walk(p,[g.top,g.foot,...lane(b,p.j).reverse()]);p.st='off'}}
 else if(p.st==='off'){p.hid=false;p.strict=p.k<=1;if(gone(p)){p.st='in';p.way=null;p.hid=true;p.strict=false}}};
const sailor=(p,dt)=>{p.aboard=true;const b=p.ship;ride(p,b);if(!p.once)play(p,b.phase==='leave'||b.phase==='come'?p.fly:p.port,{over:.4})};

/* make: gives somebody a body and clothes for a part */
export const embark=make=>{const list=[];BERTHS.forEach((b,i)=>{const big=b.s*b.board[0]>5,n=big?4:1,side=i%2?-1:1;
  for(const s of[0,1])for(let j=0;j<n;j++){const p=folk({...make('travel',j===1),x:DOOR[0],z:DOOR[1],lvl:HY,job:'work',brain:passenger,temper:['kind','proud','shy','jolly'][(i+j+s)%4]});p.ship=b;p.j=j;p.st=s?'aboard':'in';p.first=!s;p.trip=!!s;p.in=1;p.hid=true;
   /* a place on deck: along the side, looking out */const sp=big?[[2.6,2.1,0],[-2.9,2.4,0],[8.2,1.2,0],[.2,-2.3,PI]][j]:[-1.9,.25,PI/2];p.spot=[sp[0],sp[1],sp[2]];
   /* and on the pier */const g=b.gate,f=g[3],wx=g[0]+(big?(i?-1:1)*(-2.6-j*1.5):-1.6-s*.4);p.wait2=[wx,g[2]-f*(big?1.0+(j%2)*.9:1.1),HY,{a:f>0?(j%2?.5:-.35):PI+(j%2?-.5:.35),t:0}]}
  if(big){for(const[x,z,a,port,fly]of[[9.4,0,PI/2,'hips','rail'],[-5.2,-1.4,PI/2,'drink','guardless']])list.push([b,x,z,a,port,fly])}else list.push([b,1.5,0,PI/2,'hips','rail'])});
 for(const[b,x,z,a,port,fly]of list){const p=folk({...make('sailor'),x:b.x,z:b.z,brain:sailor,words:'sailor'});p.ship=b;p.spot=[x,z,a];p.port=port==='drink'?'idle':port;p.fly=fly==='guardless'?'hips':fly}};
