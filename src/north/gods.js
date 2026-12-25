/* The Hall of the Gods: a front as high as a cliff, cut into the mountain at the end of the frozen lake. Inside Thor, Tyr, Freyja and Heimdall stand between
   pillars, fire runs in two channels along the floor, the World Tree spreads its branches under the roof, and a bridge of light leads up to Odin on his throne */
import {dry,K,TAU,W0,W1,W2,W3,W4,ST1,ST2,ST3,SNOW,GOLD,RED,BLUE,CREAM,WARM,slab,band,carved,extrude,cap,drift,prow,shield,limb,V,T,M4,put,box,cyl,lathe,at,soft,PI,sin,cos,abs,min,max,hypot,atan2,mix,ss} from './kit.js';
import {ST} from '../world/state.js';
import {chunk,chunks} from '../world/blocks.js';
import {bodies} from '../world/solids.js';
import {sculpts} from '../world/sculpt.js';
import {GODS,LAKE} from './land.js';
import {claim} from './houses.js';
import {FIRES,fire,lampHere} from './civic.js';
import {sheet} from './beams.js';

export const gods=sculpts(new URL('./gods.bin',import.meta.url));
const DARK='#5b6374',MID='#717b8d',BARK='#a37a49',{x:GX,y:GY,z:GZ}=GODS;
/* the vault from the foot of the wall to the ridge, and its length */
const ARCH=[[24.6,-1],[24.6,27],[22.6,33],[17.6,38.6],[10,43],[0,46]],Z0=-4.4,Z1=-116,PIL=[-9,-25.5,-54,-82.5],BAY=[-39.7,-68.2];
const topAt=x=>{const a=abs(x);for(let i=2;i<ARCH.length;i++)if(a>=ARCH[i][0])return mix(ARCH[i][1],ARCH[i-1][1],(a-ARCH[i][0])/(ARCH[i-1][0]-ARCH[i][0]));return 46};
/* a strip of runes that shine. n: how many letters above each other, m: side by side */
const runes=(x,y,z,w,h,n,m,ry=0,o=0)=>{const g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*m+o,u.getY(i)*n);put(g,DARK,K.rune,M4(x,y,z,[1,1,1],[0,ry,0]))};
const brazier=(x,y,z,s,f=2)=>at(x,y,z,0,()=>{put(lathe([[1.3,0],[1.3,.35],[.75,.6],[.6,1.7],[1.0,2.1],[1.7,2.9],[1.85,3.15],[1.6,3.15],[1.3,2.7],[0,2.6]],10,1),ST3,K.stone);put(new T.TorusGeometry(1.78,.13,6,20).rotateX(PI/2),GOLD,K.gold,M4(0,3.1,0));fire(0,2.6,0,f,1.7)},s);
/* one standing pillar like the trunk of an ash: a foot, rings of carving, a head that reaches out to the roof */
const pillar=(x,y,z,r,h,s)=>{put(new T.CylinderGeometry(r*1.5,r*1.6,1.6,8),ST3,K.stone,M4(x,y+.8,z,[1,1,1],[0,PI/8,0]));put(new T.CylinderGeometry(r*1.25,r*1.38,1.2,12),DARK,K.stone,M4(x,y+2.1,z));carved('#97a1b2',x,y+2.6,z,r,h*.30,14);put(new T.CylinderGeometry(r*.93,r*.98,h*.42,12),MID,K.stone,M4(x,y+2.6+h*.50,z));carved('#97a1b2',x,y+2.6+h*.70,z,r*.96,h*.22,14);for(const q of[.30,.70,.92])put(new T.TorusGeometry(r*1.02,.24,7,22).rotateX(PI/2),GOLD,K.gold,M4(x,y+2.6+h*q,z));put(lathe([[r*.96,0],[r*1.15,.9],[r*1.7,2.0],[r*1.75,2.6],[0,2.6]],8,1),ST3,K.stone,M4(x,y+2.5+h*.92,z,[1,1,1],[0,PI/8,0]))};

/* ---- the front in the cliff ---- */
const front=()=>{const B=(f,d=3000)=>chunk(()=>at(GX,GY,GZ,0,f),d);
 B(()=>{for(const s of[-1,1]){box(MID,K.stone,s*16.2,22,-3,19,50,5.6);box(DARK,K.stone,s*28.6,20,-1.2,6.6,46,8);box(ST2,K.stone,s*28.6,44,-1.2,8,2.2,9.4);cap(s*28.6,45.0,-1.2,7.8,9,.9);box(DARK,K.stone,s*28.6,1,-.8,8,4.5,9.4);
   band('#98a2b3',s*28.6,22,2.9,4.6,36,.3);box(DARK,K.stone,s*8.0,11.6,-1.4,3.0,27,6.4);band('#a6afbe',s*8.0,12.4,1.86,2.1,23.4,.22);
   /* two giants' shields and strips of runes */at(s*17.6,28.5,-.12,0,()=>{put(new T.CylinderGeometry(4.6,4.9,.8,28).rotateX(PI/2),ST3,K.stone);for(let i=0;i<8;i++)put(new T.CircleGeometry(4.1,4,i/8*TAU,TAU/8),i%2?RED:CREAM,K.plain,M4(0,0,.42));put(new T.TorusGeometry(4.25,.36,8,36),GOLD,K.gold,M4(0,0,.4));put(new T.SphereGeometry(1.1,14,8,0,TAU,0,PI/2).rotateX(PI/2),GOLD,K.gold,M4(0,0,.4))});runes(s*12.6,12,-.17,2.2,20,11,1,0,7+s);runes(s*22.4,12,-.17,2.2,20,11,1,0,19+s);box(ST3,K.stone,s*17.5,8.5,.1,5.6,15,.7);
   box(ST2,K.stone,s*15,-.2,1.2,17,2.2,3.4);cap(s*15.5,.88,1.4,16,3,.5)}
  /* over the door: a stone arch, the three horns of Odin and runes */box(MID,K.stone,0,36.5,-3,15,21,5.6);box(DARK,K.stone,0,25.9,-1.2,19.6,3.2,6.8);band('#a6afbe',0,25.9,2.25,18.6,2.2,.2);cap(0,27.4,-1.2,19.4,6.6,.6);runes(0,43.4,-.17,22,2.6,1,9,0,30);
  at(0,34.6,.1,0,()=>{for(let i=0;i<3;i++){const a=i*TAU/3,Q=[];for(let k=0;k<=10;k++){const t=k/10*4.6,r=.6+2.7*k/10;Q.push(V(sin(a+t)*r,cos(a+t)*r,.35))}limb(GOLD,K.gold,Q,[.75,.6,.34],22,8,0);const e=Q[10],f=Q[9],d=e.clone().sub(f).normalize();put(new T.SphereGeometry(.42,8,6),GOLD,K.gold,M4(e.x,e.y,e.z))}put(new T.TorusGeometry(4.6,.4,8,40),ST2,K.stone)});
  /* the gable on the ledge */extrude([[-32.6,43.6],[-32.6,46.4],[0,60.5],[32.6,46.4],[32.6,43.6]],6.4,DARK,K.stone,M4(0,0,-3.2),.2);const L=hypot(33,14.2),a=atan2(14.2,33);for(const s of[-1,1]){band('#a8764a',s*16.6,53.9,.25,L,1.7,.6,0,0,-s*a);box(W1,K.wood,s*16.6,54.6,-3,L+1,1.1,8.4,0,0,-s*a);box(SNOW,K.cover,s*16.7,55.35,-3,L*.97,.8,7.8,0,0,-s*a);at(s*32.6,45.6,1.2,s>0?-.35:PI+.35,()=>prow(8.2,2.8,W2,K.wood,GOLD));at(s*.9,59.4,.4,s>0?-.2:PI+.2,()=>prow(9.5,2.6,W3,K.wood,GOLD))}
  put(new T.TorusGeometry(3.6,.45,8,36),GOLD,K.gold,M4(0,51.6,.25));for(let i=0;i<3;i++){const c=i*TAU/3;put(new T.TorusGeometry(1.75,.34,7,3),GOLD,K.gold,M4(sin(c)*1.0,51.5+cos(c)*1.0,.35,[1,1,1],[0,0,PI/2]))}});
 /* the doors, which stand open, the floor before them and the steps down to the ice */
 B(()=>{for(const s of[-1,1])at(s*6.4,0,-5.4,s*1.45,()=>{const X=-s*3.2;slab(W1,K.board,X,12,0,6.4,24,.7,0,0,0,true);for(const y of[2.4,8.4,15,21.4])for(const f of[-1,1])box('#2b2d37',K.plain,X,y,f*.40,6.2,.7,.1);for(const f of[-1,1]){band(W3,X-s*2.6,12,f*.42,1.0,23,.14,f<0?PI:0);put(new T.TorusGeometry(1.0,.2,7,20),GOLD,K.gold,M4(X-s*1.4,10.6,f*.6));for(let i=0;i<12;i++)put(new T.SphereGeometry(.17,6,4),GOLD,K.gold,M4(X-2.6+(i%4)*1.7,[2.4,8.4,21.4][Math.floor(i/4)],f*.47))}});
  for(let i=0;i<9;i++)for(let k=0;k<3;k++)box((i+k)%2?ST1:ST2,K.stone,-16+i*4,-.55+.03*((i*3+k)%3),.6+k*3.4,3.95,1.2,3.35);const D=GY-LAKE.y;for(let i=0;i<4;i++)box(i%2?ST1:ST2,K.stone,0,-.4-D/4*(i+.6)-.4,9.2+i*.8,26-i*.6,1.4,1.0);
  brazier(-12.5,0,7.2,1.35,1.9);brazier(12.5,0,7.2,1.35,1.9);for(const s of[-1,1]){drift(s*20,.8,4.6,5,1.3,2.6);drift(s*27,.6,6,5,1.6,3)}for(const s of[-1,1])lampHere(s*7,8,3)},1700);
 /* Odin's ravens in stone sit on either side of the door */
 chunk(()=>{for(const s of[-1,1])gods.carve('raven',GX+s*10.4,GY+27.6,GZ+.2,1.55,s*.35)},900)};

/* ---- the hall ---- */
const room=()=>{const B=(f,d=560)=>chunk(dry(()=>at(GX,GY,GZ,0,f)),d);
 B(()=>{/* floor */box(DARK,K.stone,0,-.95,(Z0+Z1)/2,52,1.9,Z0-Z1+6);for(let i=0;i<8;i++)for(let k=0;k<18;k++){const z=-7.5-k*6;if(z<-70&&abs(-21+i*6)<8)continue;box((i+k)%3?((i+k)%2?'#5f6879':'#6c7587'):'#545c6c',K.stone,-21+i*6,-.02,z,5.9,.16,5.9)}
  const r=new T.RingGeometry(3.6,5.0,56,1),u=r.attributes.uv,p=r.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,(atan2(p.getY(i),p.getX(i))/TAU+.5)*21.99,hypot(p.getX(i),p.getY(i))>4?.98:.02);put(r.rotateX(-PI/2),DARK,K.rune,M4(0,.09,-39.7));for(const q of[3.4,5.2])put(new T.TorusGeometry(q,.10,5,48).rotateX(PI/2),GOLD,K.gold,M4(0,.08,-39.7));for(const s of[-1,1]){box(GOLD,K.gold,s*3.2,.05,-21,.22,.12,28);box(GOLD,K.gold,s*3.2,.05,-57,.22,.12,24)}
  /* channels of fire */for(const s of[-1,1]){const L=60,zc=-39;for(const e of[-1,1])box(ST2,K.stone,s*8.2+e*1.15,.35,zc,.5,.9,L);for(const e of[-1,1])box(ST2,K.stone,s*8.2,.35,zc+e*L/2,2.8,.9,.6);box('#ff7a1e',K.glow,s*8.2,.22,zc,1.9,.2,L-.4);for(let i=0;i<13;i++)fire(s*8.2,.25,zc+(i-6)*4.6,1.25+.25*sin(i*2.3+s),2,i%3===1),FIRES.at(-1).q=.09;
   /* small bridges of stone, so that one can walk over the fire to the gods at the walls */for(const z of[-32.1,-64.3]){box(ST3,K.stone,s*8.2,.52,z,3.2,1.0,2.5);for(const e of[-1,1])for(let i=0;i<3;i++)box(i%2?ST1:ST2,K.stone,s*8.2+e*(1.83+i*.46),.36-i*.13,z,.5,.80-i*.26,2.5);for(const e of[-1,1])box(GOLD,K.gold,s*8.2,1.03,z+e*1.05,3.0,.06,.14)}}});
 B(()=>{/* the walls and the roof, cut from the rock, with ribs like those of a ship */for(let i=1;i<ARCH.length;i++){const a=ARCH[i-1],b=ARCH[i],L=hypot(b[0]-a[0],b[1]-a[1]),t=atan2(b[1]-a[1],a[0]-b[0]);for(const s of[-1,1])for(let k=0;k<8;k++){const d=1.0+.16*((i+k*2)%3);box([DARK,'#4f5768','#646d7e'][(i*2+k)%3],K.stone,s*((a[0]+b[0])/2+sin(t)*d),(a[1]+b[1])/2+cos(t)*d,Z0-7-k*14,L+1.2,2.4,14.05,0,0,s*-t)}}
  box(DARK,K.stone,0,22,Z1-.6,54,50,2.4);for(const s of[-1,1])box(DARK,K.stone,s*16.6,22,-5.6,20,50,1.4);box(DARK,K.stone,0,36,-5.6,16,24,1.4)});
 B(()=>{for(const z of[...PIL,-104]){for(let i=2;i<ARCH.length;i++){const a=ARCH[i-1],b=ARCH[i],L=hypot(b[0]-a[0],b[1]-a[1]),t=atan2(b[1]-a[1],a[0]-b[0]);for(const s of[-1,1]){box(ST3,K.stone,s*((a[0]+b[0])/2-sin(t)*.4),(a[1]+b[1])/2-cos(t)*.4,z,L+.9,1.8,2.2,0,0,s*-t)}}for(const s of[-1,1]){box(ST3,K.stone,s*24.0,13,z,1.8,29,2.4);band('#8c96a8',s*23.05,13,z,26,1.5,.16,-s*PI/2,0,PI/2)}}
  for(const z of PIL)for(const s of[-1,1]){pillar(s*13.6,0,z,1.9,33,s);box(ST3,K.stone,s*13.6,39.0,z,3.0,5.6,2.6)}
  for(const s of[-1,1]){band('#98a2b3',s*24.45,27.3,-60,110,1.7,.4,-s*PI/2);for(const z of BAY){box(ST2,K.stone,s*18.6,1.4,z,10.6,2.8,13);box(ST3,K.stone,s*18.6,3.3,z,9.4,1.2,11.4);box(ST2,K.stone,s*18.6,.4,z,11.6,1.2,14.4);band(GOLD,s*13.22,1.6,z,11.4,1.3,.14,-s*PI/2);runes(s*13.88,3.3,z,10.4,.95,1,9,-s*PI/2,z|0);for(const e of[-1,1]){box(ST3,K.stone,s*24.68,14,z+e*10.4,.7,20.8,2.9);runes(s*24.3,14,z+e*10.4,2.3,20,10,1,-s*PI/2,60+e+z)}}
   /* near the door: trophies on the wall, spears and huge shields */for(const z of[-17.2,-96])at(s*24.2,14,z,-s*PI/2,()=>{/* iron brackets hold them on the rock */put(new T.CylinderGeometry(1.6,1.6,1.5,10).rotateX(PI/2),'#3c3f4a',K.plain,M4(0,0,-.05));for(const q of[-1,1]){box('#3c3f4a',K.plain,q*3.34,-5,.0,1.1,.5,1.4);at(q*.6,0,.5,0,()=>limb(W3,K.wood,[V(-q*6,-8,0),V(q*4.6,7.4,0)],[.26,.24],3,8,0));at(q*.6+q*5.0,7.9,.5,0,()=>put(new T.ConeGeometry(.7,2.6,4).rotateY(PI/4),'#c3cedd',K.plain,M4(q*.22,.41,0,[1,1,.45],[0,0,-q*.60])))}put(new T.CylinderGeometry(4.2,4.2,.6,26).rotateX(PI/2),W1,K.wood,M4(0,0,.7));for(let i=0;i<8;i++)put(new T.CircleGeometry(4.0,4,i/8*TAU,TAU/8),i%2?(s>0?BLUE:RED):CREAM,K.plain,M4(0,0,1.03));put(new T.TorusGeometry(4.1,.3,7,34),GOLD,K.gold,M4(0,0,.95));put(new T.SphereGeometry(1.0,12,7,0,TAU,0,PI/2).rotateX(PI/2),GOLD,K.gold,M4(0,0,1))})}
  for(const s of[-1,1]){brazier(s*19,0,-13,1.2,1.7);brazier(s*19,0,-21.4,1.2,1.7)}});
 /* the World Tree: roots over the platform, a trunk behind the throne, and branches all along the roof */
 B(()=>{const TZ=-113.2;for(let i=0;i<7;i++){const a=(i-3)*.42,q=[];for(let k=0;k<=8;k++){const t=k/8,w=2.6*(1-.35*t)*(1+.9*(1-t)**5);q.push(V(sin(a+t*2.4)*w*1.15,3+t*36,TZ+1.0+cos(a+t*2.4)*1.1))}limb(i%2?BARK:'#8d673c',K.wood,q,[1.9,1.35,1.2,1.0],26,9,.10)}
  for(let i=0;i<8;i++){const s=i%2?1:-1,k=i>>1,X=s*(4+k*4.6);limb(BARK,K.wood,[V(s*1.6,8.5-k,TZ+.6),V(X*.55,5.4+.8*sin(i),TZ+3),V(X,4.9,TZ+3.6+k*1.2),V(X+s*2.2,4.1,TZ+6+k*2.2)],[1.1,.8,.6,.25],18,8,.12)}
  const leaf=(p,s,a)=>{const g=new T.OctahedronGeometry(1,0);put(g,a%3?GOLD:'#9fe07a',a%3?K.gold:K.plain,M4(p.x,p.y,p.z,[.34*s,.75*s,.13*s],[a,a*2.1,.5+a]))};
  for(let b=0;b<9;b++){const f=(b-4)/4,s=Math.sign(f)||1,len=[58,76,88,98,104,96,90,74,60][b],P=[],n=9;for(let k=0;k<=n;k++){const t=k/n,x=f*21.5*Math.pow(t,.62)+1.7*sin(k*1.7+b*2)*t,z=TZ+1.5+len*t;P.push(V(x,k?mix(38,topAt(x)-.6,min(1,t*4)):36.5,z))}limb(b%2?BARK:'#8d673c',K.wood,P,[1.25,1.0,.75,.5,.14],34,8,.10);
   for(let k=2;k<=n;k++){const o=P[k],w=(k%2?1:-1),x2=max(-22,min(22,o.x+w*(3.4+1.3*sin(k+b)))),e=V(x2,topAt(x2)-1.1,o.z+4.2),m=V((o.x+x2)/2,topAt((o.x+x2)/2)-.8,o.z+1.6),way=new T.CatmullRomCurve3([o,m,e]);put(new T.SphereGeometry(.62*(1.25-k/n*.7),7,5),BARK,K.wood,M4(o.x,o.y,o.z));limb(BARK,K.wood,[o,m,e],[.40*(1.2-k/n*.5),.10],8,6,.1);for(let q=0;q<5;q++){const h=q/4,j=way.getPoint(.5+h*.49),c=j.clone().add(V(.7*sin(q*2.6+k),-.75-.5*abs(sin(q*1.7+b)),.8*cos(q*2.2+k)));limb(BARK,K.wood,[j,c],[.07,.04],1,3,0);leaf(c,1+.3*sin(q+k),q*1.3+k+b)}}}});
 /* ---- the pool of Mimir, the platform and the steps on both sides ---- */
 B(()=>{const PZ=-80;for(const e of[-1,1]){box(ST2,K.stone,e*8.6,.4,PZ,1.0,1.1,20.6);box(ST2,K.stone,0,.4,PZ+e*10.1,18.2,1.1,.9)}const g=new T.PlaneGeometry(16.4,19.6,12,10).rotateX(-PI/2),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,max(abs(p.getX(i))/8.2,abs(p.getZ(i))/9.8)**6*.93,0);put(g,'#2fb6c8',K.spring,M4(0,.52,PZ));
  box(DARK,K.stone,0,2.0,-103.2,49.4,5.0,26);box(ST2,K.stone,0,4.35,-103.2,49.4,.5,26.6);band('#98a2b3',0,2.4,-90.15,49,2.4,.2);for(let i=0;i<8;i++)for(let k=0;k<4;k++)box((i+k)%2?'#5f6879':'#6c7587',K.stone,-21+i*6,4.58,-93+-k*6,5.9,.14,5.9);
  for(const s of[-1,1])for(let i=0;i<15;i++)box(i%2?ST1:ST2,K.stone,s*18.2,.15+i*.31-1.4,-90.4+(15-i)*.5-.25,8,3.0,.52);
  /* the throne */at(0,4.6,-103.5,0,()=>{const S=(c,k,x,y,z,w,h,d)=>box(c,k,x,y,z,w,h,d);S(DARK,K.stone,0,2.3,.35,6.6,5.0,6.9);for(const s of[-1,1]){S(MID,K.stone,s*2.9,5.6,1.0,1.3,2.0,7.0);band('#c3a05a',s*3.58,5.6,1.0,6.8,1.5,.12,s*PI/2);at(s*2.9,5.4,4.4,-PI/2,()=>prow(2.6,1.2,GOLD,K.gold,GOLD));S(DARK,K.stone,s*3.0,8.5,-2.6,1.4,17,1.8);band('#a6afbe',s*3.0,8.8,-1.66,1.0,15,.12);put(new T.CylinderGeometry(.9,1.1,.8,8),GOLD,K.gold,M4(s*3.0,17.3,-2.6))}
    extrude([[-2.5,0],[-2.5,15.5],[-1.4,17.4],[0,19.6],[1.4,17.4],[2.5,15.5],[2.5,0]],1.3,MID,K.stone,M4(0,0,-2.7),.1);put(new T.TorusGeometry(1.9,.2,7,36),GOLD,K.gold,M4(0,14.6,-2));for(let i=0;i<8;i++)box(GOLD,K.gold,sin(i*PI/4)*1.0,14.6+cos(i*PI/4)*1.0,-2.02,.16,1.9,.12,0,0,-i*PI/4);S(ST3,K.stone,0,-.1,2.2,9.6,.5,13)},1.6);
  for(const s of[-1,1]){brazier(s*12.5,4.6,-93.2,1.3,2);box(ST3,K.stone,s*17,5.6,-101,6.6,2.2,8.2)}})};
/* the bridge of light: he can walk on it */
const rainbow=()=>{const za=-68.2,zb=-91.4,n=26,way=(t,s)=>V((s-.5)*5.2,mix(.12,4.68,t)+3.1*sin(PI*t),mix(za,zb,t));at(GX,GY,GZ,0,()=>{sheet(null,null,null,null,'#ffffff',1,n,way);for(let i=-2;i<3;i++){const X=i*2.0;sheet(V(X-2.2,34,-103),V(X*3-4,5,-88),V(X+2.2,34,-103),V(X*3+4,5,-88),'#3a3016')}});
 at(GX,GY,GZ,0,()=>{for(const s of[-1,1])for(const e of[-1.6,0,1.6])for(let i=0;i<4;i++){const z=-69.5+i*15.2-4;sheet(V(s*8.2+e*.3,.3,z),V(s*8.2+e*2.4,13,z),V(s*8.2+e*.3,.3,z+23),V(s*8.2+e*2.4,13,z+23),'#43200a')}});
 const p=[],ix=[];for(let i=0;i<=n;i++)for(const s of[0,1]){const v=way(i/n,s);p.push(GX+v.x,GY+v.y,GZ+v.z)}for(let i=0;i<n;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeBoundingSphere();bodies.push({g})};
export const hall=()=>{claim(GX,GZ-52,0,35,66);front();room();rainbow();
 const up=(n,x,y,z,s,ry,far=560,swap=130)=>{gods.raise(n,GX+x,GY+y,GZ+z,s,ry,swap).far=far};
 up('odin',0,4.6+.35*1.6,-103.5,1.6,0,620,150);for(const[n,s,z]of[['thor',-1,BAY[0]],['freyja',1,BAY[0]],['tyr',1,BAY[1]],['heimdall',-1,BAY[1]]])up(n,s*18.4,3.9,z,1.35,-s*1.25);
 for(const s of[-1,1]){up('wolf',s*8.6,4.6,-95.5,1.15,s*.22);up('raven',s*4.8,4.6+17.7*1.6,-103.5-2.6*1.6,1.25,s*-.25)}
 /* the fire in Freyja's bowl */at(GX+18.4,GY+3.9,GZ+BAY[0],-1.25,()=>{fire(0,12.7,3.81,1.5,1.7)},1.35)};
