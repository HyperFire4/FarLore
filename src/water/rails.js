/* The sea trains: glass tunnels that join all the domes. Inside a dome the line runs over slender arches and stops at a platform.
   The cars are closed. A button at the open door lets him in, then the view follows the train from outside like in a film (film.js). The same button lets him out at a stop, a jump anywhere */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,V} from '../world/palette.js';
import {mat,inkM} from '../world/ink.js';
import {chunk,chunks} from '../world/blocks.js';
import {buildGeo,mkVar,place} from '../world/instancing.js';
import {at,imesh,fwd,view} from '../world/kit.js';
import {coarse,farInk} from '../world/far.js';
import {D,domeAt,inside,raw} from './land.js';
import {glassOf} from './glass.js';
import {ride,newFilm} from './ridefilm.js';
import {K,TAU,PEARL,PEARL2,GOLD,TEAL,SEAG,WARM,C,M4,put,box,cyl,lathe,loft,wire,bare,soft,pillar,rail,finial,scallop,archLine,archPane} from './kit.js';

export const UP=12;
/* [dome, first angle, last angle, distance from the middle, height, angle of the platform]: 0 is south, 90 east. The angles fall where the line passes with the
   dome on its other hand. [null, x, z, height] is a point out in the sea. Three rings join the city, the great ring goes round all of it and past the gate, and a line
   in the east and one in the west join the harbour and the arena with the nearest quarters */
const ARCS=[
 [['market',118,190,140],['garden',10,122,124,UP,77],['pearl',-22,26,94,UP,-6],['crown',206,299,266]],
 [['harbour',-118,-190,140],['star',-10,-122,116,UP,-77],['coral',22,-26,94,UP,6],['crown',-206,-299,266]],
 [['pearl',72,126,96,26],['tide',-54,54,84],['coral',-126,-72,96,26]],
 [['g1',195,95,45,7],[null,-135,775,-12],[null,0,815,-8],[null,135,775,-12],['g2',265,165,45,7],[null,480,860,-18],[null,740,930,-22],['port',-22,22,96,UP,2],[null,1195,440,-34],['g4',90,150,45,7],['star',100,150,120],['coral',95,160,96,26],['tide',150,210,88],['pearl',200,265,96,26],['garden',210,260,132],['g3',210,270,45,7],[null,-850,380,-24],['arena',275,350,113,UP,315]],
 [['harbour',58,98,140],[null,735,-52,-16],['g4',-100,-40,45,7],[null,1048,455,-22],['port',177,208,96,UP,192],[null,735,440,-26]],
 [['market',262,300,140],[null,-572,470,-10],['arena',160,194,113],[null,-776,420,-20],['g3',42,100,45,7],[null,-735,-52,-16]]];
const rad=PI/180;
/* arcs in the domes, joined by smooth curves that leave and arrive in the direction of the track */
const track=A=>{const S=[],mids=[];for(const[id,a,b,q,up=UP,mid=(a+b)/2]of A){if(!id){S.push({p:[V(a,q,b)]});continue}const d=D[id],n=Math.round(abs(b-a)*rad*q/2),p=[];for(let i=0;i<=n;i++){const w=mix(a,b,i/n)*rad;p.push(V(d.x+sin(w)*q,d.y+up,d.z+cos(w)*q))}const t=w=>V(cos(w*rad),0,-sin(w*rad)).multiplyScalar(b>a?1:-1),m=mid*rad;S.push({p,t0:t(a),t1:t(b)});mids.push([d,V(d.x+sin(m)*q,d.y+up,d.z+cos(m)*q),m,q,up,b>a?1:-1])}
 const N=S.length,pts=[];S.forEach((s,i)=>{if(!s.t0)s.t0=s.t1=S[(i+1)%N].p[0].clone().sub(S[(i+N-1)%N].p.at(-1)).normalize()});
 S.forEach((s,i)=>{const o=S[(i+1)%N],a=s.p.at(-1),b=o.p[0],k=a.distanceTo(b)*.36,c=new T.CubicBezierCurve3(a,a.clone().addScaledVector(s.t1,k),b.clone().addScaledVector(o.t0,-k),b),n=Math.round(c.getLength()/2);pts.push(...s.p);for(let j=1;j<n;j++)pts.push(c.getPointAt(j/n))});return[pts,mids]};
/* a point every 2 metres. side: on which hand of the train the platform lies */
export const LINES=ARCS.map(A=>{const[pts,mids]=track(A);
 const cv=new T.CatmullRomCurve3(pts,true,'centripetal');cv.arcLengthDivisions=pts.length*2;const L=cv.getLength(),n=Math.round(L/2),pt=[],dir=[];for(let i=0;i<n;i++){pt.push(cv.getPointAt(i/n));dir.push(cv.getTangentAt(i/n))}
 const near=v=>{let b=0,e=1e9;pt.forEach((p,i)=>{const k=p.distanceToSquared(v);if(k<e){e=k;b=i}});return b};
 return{n,L,pt,dir,step:L/n,stops:mids.map(([d,v,m,q,up,side])=>({d,i:near(v),a:m,q,up,side})).sort((a,b)=>a.i-b.i)}});
/* how far a point lies from any line */
const CELLS=new Map;for(const l of LINES)for(let i=0;i<l.n;i+=2){const p=l.pt[i],k=Math.floor(p.x/40)+'_'+Math.floor(p.z/40);(CELLS.get(k)??CELLS.set(k,[]).get(k)).push(Object.assign(p,{t:l.dir[i]}))}
export const nearRail=(x,z)=>{let m=99;const a=Math.floor(x/40),b=Math.floor(z/40);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const p of CELLS.get(a+i+'_'+(b+j))??[])m=min(m,hypot(p.x-x,p.z-z));return m};
/* the glass tunnels hold air, as the domes do */
export const inTube=(x,y,z)=>{const a=Math.floor(x/40),b=Math.floor(z/40);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const p of CELLS.get(a+i+'_'+(b+j))??[]){const u=x-p.x,v=y-p.y-1.8,w=z-p.z;if(abs(u)>6||abs(v)>6||abs(w)>6)continue;const k=u*p.t.x+v*p.t.y+w*p.t.z;if(abs(k)<2.3&&u*u+v*v+w*w-k*k<24.5)return true}return false};
const seg=(l,i)=>l.pt[((i%l.n)+l.n)%l.n],tan=(l,i)=>l.dir[((i%l.n)+l.n)%l.n];
const side=t=>V(t.z,0,-t.x).normalize();

/* the golden ring that carries the glass: one design, placed all along the lines. The bed rests on it */
const ringOf=low=>()=>{const n=low?16:24;put(new T.TorusGeometry(5.35,.42,low?4:6,n),GOLD,K.gold,M4(0,1.8,0));bare(()=>put(new T.TorusGeometry(5.0,.13,low?3:4,n),SEAG,K.glow,M4(0,1.8,0)));if(!low)for(const e of[-1,1])wire(GOLD,K.gold,[V(e*.8,-1.3,0),V(e*1.3,-2.4,0),V(e*2.2,-3.05,0)],.2,3,4)};
export const drawRails=()=>{const first=chunks.length;const RING=mkVar(ringOf(0),ringOf(1),90,1500);RING.g.onLine=true;for(const l of LINES){const line0=chunks.length;/* the bed: a deck with a kerb on both sides, as wide as the train and close up to the platforms, so nobody falls through. Two golden rails, a line of light under it */
  for(let a=0;a<l.n;a+=60){const b=min(l.n,a+60);chunk(()=>{const R=[],G=[[],[]],W=[];for(let i=a;i<=b;i+=i+3>b&&i<b?b-i:3){const p=seg(l,i),s=side(tan(l,i)),q=(u,v)=>[p.x+s.x*u,p.y+v,p.z+s.z*u];R.push([q(-2.78,-.5),q(-1.2,-1.5),q(1.2,-1.5),q(2.78,-.5),q(2.78,.42),q(2.46,.42),q(2.46,-.1),q(-2.46,-.1),q(-2.46,.42),q(-2.78,.42)]);for(const e of[0,1])G[e].push(V(...q(e?1.2:-1.2,.0)));W.push(V(...q(0,-1.6)))}
   put(loft(R,{hard:true,caps:false}),PEARL,K.pearl);for(const g of G)wire(GOLD,K.gold,g,.16,(b-a)/3|0,4);bare(()=>soft(()=>{wire(SEAG,K.wire,W,.2,(b-a)/3|0,4)}))},2200)}
  /* in a dome it stands on arches, in the sea it hangs in glass between golden rings */
  let run=[];const flush=()=>{if(run.length>3){const R=run.map(i=>{const p=seg(l,i),t=tan(l,i),s=side(t),u=V(0,1,0),o=[];for(let j=0;j<=18;j++){const w=j/18*TAU;o.push([p.x+s.x*cos(w)*5.2,p.y+1.8+sin(w)*5.2,p.z+s.z*cos(w)*5.2])}return o});glassOf(loft(R,{close:false,uv:(j,i)=>[i/3,j*l.step*4]}))}run=[]};
  const st=[];for(let i=0;i<=l.n;i+=4){const p=seg(l,i),d=domeAt(p.x,p.z),out=!d||inside(d,p.x,p.y+2,p.z)<.004;if(out)run.push(i);else{if(run.length)run.push(i);flush()}st.push([i,out])}flush();
  let k=0;for(const[i,out]of st){k++;if(out){if(k%3)continue;const p=seg(l,i),t=tan(l,i);place(RING,p.x,p.y,p.z,atan2(t.x,t.z),1);if(k%6===0)chunk(()=>{/* a leg down to the sea floor */const y=raw(p.x,p.z),h=p.y-3.6-y;if(h>10&&h<240)put(lathe([[4.4,-6],[2.6,3],[1.3,h*.25],[.95,h*.6],[1.6,h-3],[4,h]],9),PEARL2,K.pearl,M4(p.x,y,p.z))},1500);continue}
   if(k%2)continue;const p=seg(l,i),d=domeAt(p.x,p.z);if(!d||d.canal(p.x-d.x,p.z-d.z)<3)continue;chunk(()=>{const t=tan(l,i),a=atan2(t.x,t.z),h=p.y-d.y-1.4;put(lathe([[1.5,-.5],[1.5,.6],[.95,1.2],[.72,h*.55],[1,h-2.4],[2.0,h-.5],[2.1,h]],10),PEARL,K.pearl,M4(p.x,d.y,p.z));put(new T.TorusGeometry(1.1,.2,5,14).rotateX(PI/2),GOLD,K.gold,M4(p.x,d.y+1.2,p.z));put(new T.TorusGeometry(1.7,.2,5,14).rotateX(PI/2),GOLD,K.gold,M4(p.x,d.y+h-1,p.z))},700)}
  for(let i=line0;i<chunks.length;i++)chunks[i].m.geometry.onLine=true;
  for(const s of l.stops)station(l,s)}
 /* there is a lot of it, so from afar it is drawn more plainly than the rest of the city */for(let i=first;i<chunks.length;i++)chunks[i].cell=.95;
 trains()};
/* ---- the stations ---- */
/* everything follows the bend of the line: u metres along it, o metres from its middle towards the middle of the dome, y above the street */
export const FLOOR=.7,HALF=23,STEP=[.4,.62];
const onArc=s=>(u,o,y)=>{const a=s.a+u/s.q,r=s.q-o;return V(s.d.x+sin(a)*r,s.d.y+y,s.d.z+cos(a)*r)};
/* a stair runs down along the line at both ends, but not into a canal */
export const stairs=s=>{const n=Math.round((s.up+FLOOR)/STEP[0]),len=n*STEP[1],Q=onArc(s),dry=(e,g)=>{for(const u of[len-1,len+2,len+5])for(const o of[3.4,6,8.6]){const p=Q(e*(HALF+g+u),o,0);if(s.d.canal(p.x-s.d.x,p.z-s.d.z)<1.2||hypot(p.x-s.d.x,p.z-s.d.z)>s.d.r-5)return false}return true};
 /* a level piece in front of the stair moves its foot past the water */
 return[-1,1].map(e=>{for(const g of[0,4,8,12,16,20])if(dry(e,g))return{e,g,n,len};return null}).filter(Boolean)};
/* the room a station needs, as [x, z, radius] from the middle of the dome */
export const room=s=>{const Q=onArc(s),L=[],D=(u,o,r)=>{const p=Q(u,o,0);L.push([p.x-s.d.x,p.z-s.d.z,r])};for(let u=-HALF;u<=HALF;u+=9.2)D(u,8,9.5);for(const{e,g,len}of stairs(s))for(let u=0;u<=g+len+7;u+=5)D(e*(HALF+u),6,7.5);return L};
/* is a place in a dome taken by a station or its stairs? */
export const atStation=(d,u,v,r)=>LINES.some(l=>l.stops.some(s=>s.d===d&&room(s).some(q=>hypot(q[0]-u,q[1]-v)<q[2]+r)));
const bend=(u0,u1,n,f)=>{const R=[];for(let i=0;i<=n;i++)R.push(f(mix(u0,u1,i/n),i/n));return R};
const station=(l,s)=>{const Q=onArc(s),d=s.d,h=s.up+FLOOR,A=2.55,B=11.6,ST_=stairs(s),wet=p=>d.canal(p.x-d.x,p.z-d.z)<.5;
 chunk(()=>{const slab=(u0,u1,a,b,y0,y1,n,c=PEARL,k=K.pearl)=>put(loft(bend(u0,u1,n,u=>[Q(u,a,y0),Q(u,b,y0),Q(u,b,y1),Q(u,a,y1)]),{hard:true,uv:(j,i)=>[i*2,j*2]}),c,k);
  /* the floor, a golden edge, and a row of lights where the doors open */
  slab(-HALF,HALF,A,B,h-1,h,16);slab(-HALF-.15,HALF+.15,A-.12,B+.15,h-.62,h-.3,16,GOLD,K.gold);slab(-HALF,HALF,A+1,B-1,h-1.7,h-1,16,PEARL2);
  bare(()=>{wire(SEAG,K.glow,bend(-HALF+.4,HALF-.4,14,u=>Q(u,A+.35,h+.02)),.06,28,4);for(const c of[-1,0,1])for(const e of[-1,1])wire('#ffe3a0',K.glow,[Q(c*GAP+e*1.3,A+.5,h+.02),Q(c*GAP+e*1.0,A+1.9,h+.02),Q(c*GAP,A+2.7,h+.02)],.07,5,4)});
  /* a parapet on the far side of the line */slab(-HALF-3,HALF+3,-2.98,-2.72,h-1.1,h+.75,18);{const Q1=bend(-HALF-3,HALF+3,18,u=>Q(u,-2.85,h+.8));wire(GOLD,K.gold,Q1,.17,36,5)}
  for(let i=-2;i<=2;i++)for(const o of[A+1.7,B-1.5]){const p=Q(i*10,o,0),y=wet(p)?-4.5:0;pillar(p.x,d.y+y,p.z,.62,h-1.7-y,9)}
  rail(bend(-HALF,HALF,12,u=>Q(u,B-.2,h)),1.15,2.2);for(const e of[-1,1]){const t=ST_.find(q=>q.e===e);rail([Q(e*HALF,A+.3,h),Q(e*HALF,t?3.3:B-.2,h)],1.15,1.6);if(t)rail([Q(e*HALF,8.75,h),Q(e*HALF,B-.2,h)],1.15,1.6)}
  /* seats between the columns */for(const u of[-12.8,-4.2,4.2,12.8]){const p=Q(u,B-1.35,h),a=s.a+u/s.q;put(new T.BoxGeometry(3.4,.16,.8),'#ff8d9c',K.pearl,M4(p.x,p.y+.52,p.z,[1,1,1],[0,a,0]));for(const e of[-1,1]){const q=Q(u+e*1.3,B-1.35,h);put(new T.CylinderGeometry(.16,.3,.46,7),GOLD,K.gold,M4(q.x,q.y+.23,q.z))}}},1700);
 /* stairs */for(const{e,g,n,len}of ST_)chunk(()=>{const u0=HALF,a=3.4,b=8.6,U=x=>e*(u0+x);if(g){put(loft(bend(0,g,max(2,g/3|0),x=>[Q(U(x),a,h-1),Q(U(x),b,h-1),Q(U(x),b,h),Q(U(x),a,h)]),{hard:true}),PEARL,K.pearl);for(const o of[a,b])rail(bend(0,g,max(1,g/4|0),x=>Q(U(x),o,h)),1.15,1.8);for(let x=6;x<=g;x+=8){const p=Q(U(x),6,0),y=wet(p)?-4.5:0;pillar(p.x,d.y+y,p.z,.62,h-1-y,8)}}
  const top=i=>h-(i+1)*(h/(n+1));for(let i=0;i<n;i++){const y=top(i),x=g+i*STEP[1],R=[x,x+STEP[1]+.02].map(x=>[Q(U(x),a,max(-.3,y-1)),Q(U(x),b,max(-.3,y-1)),Q(U(x),b,y),Q(U(x),a,y)]);put(loft(R,{hard:true}),i%2?PEARL:'#e9e0d2',K.pearl)}
  const at_=(x,o,y)=>Q(U(g+x),o,y),line=x=>h*(1-x/len);
  for(const o of[a,b]){const w=o===a?-.2:.2;put(loft(bend(0,len+.5,10,x=>{const y=max(0,line(x));return[at_(x,o,max(-.4,y-1.6)),at_(x,o+w,max(-.4,y-1.6)),at_(x,o+w,y+.45),at_(x,o,y+.45)]}),{hard:true}),PEARL2,K.pearl);wire(GOLD,K.gold,bend(0,len+.4,10,x=>at_(x,o+w/2,max(0,line(x))+1.2)),.13,18,5);for(let x=0;x<=len;x+=2.4){const p=at_(x,o+w/2,line(x)+.4);put(new T.CylinderGeometry(.06,.08,.85,5),GOLD,K.gold,M4(p.x,p.y+.4,p.z))}
   bare(()=>wire(SEAG,K.glow,bend(0,len,8,x=>at_(x,o+w*1.15,max(0,line(x))-.1)),.05,12,4));const f=at_(len+.7,o+w/2,0);put(lathe([[.5,-.3],[.5,.3],[.3,.6],[.3,1.5],[.5,1.7],[0,1.8]],8),PEARL,K.pearl,M4(f.x,d.y,f.z));bare(()=>put(new T.OctahedronGeometry(.34),SEAG,K.glow,M4(f.x,d.y+2.25,f.z,[1,1.5,1])))}
  /* the mass under the steps goes down to the street. Over a canal it is a slab on columns */{const N=Math.round(len/1.24),ok=i=>{const x=len*(i+.5)/N;return![a,6,b].some(o=>wet(Q(U(g+x),o,0)))};let run=[];const flush=()=>{if(run.length){const x0=run[0]/N*len,x1=(run.at(-1)+1)/N*len,m=max(1,Math.ceil((x1-x0)/4));put(loft(bend(x0,x1,m,x=>[at_(x,a+.12,-.6),at_(x,b-.12,-.6),at_(x,b-.12,max(-.3,line(x)-.45)),at_(x,a+.12,max(-.3,line(x)-.45))]),{hard:true}),'#eadfd0',K.pearl);for(const o of[a,b]){const w=o===a?-.13:.13;for(let x=x0+2;x<x1-1;x+=4){const y=line(x+.9)-2.4;if(y<1.7)break;const p=at_(x,o+w,.1),r=s.a+U(g+x)/s.q+(o===a?0:PI);archPane(WARM,K.pane,p.x,p.y,p.z,1.7,min(y,4.4),r,.8);archLine(GOLD,p.x,p.y-.05,p.z,1.9,min(y,4.4)+.2,.12,r,K.gold,4)}}}run=[]};
   for(let i=0;i<N;i++){if(ok(i))run.push(i);else{flush();const x0=i/N*len,x1=(i+1)/N*len;put(loft(bend(x0,x1,1,x=>[at_(x,a+.12,line(x)-1.5),at_(x,b-.12,line(x)-1.5),at_(x,b-.12,line(x)-.45),at_(x,a+.12,line(x)-.45)]),{hard:true}),PEARL2,K.pearl);if(i%3===1){const p=at_((x0+x1)/2,6,0),y=line((x0+x1)/2)-1.4;if(y>1)pillar(p.x,d.y-4.5,p.z,.6,y+4.5,8)}}}flush()}},900);
 /* the roof: a leaf of pearl that rises behind the platform and leans out over the train, on golden ribs that grow out of the floor */
 chunk(()=>{const N=22,P5=(u,k)=>{/* k: 0 at the back, 1 over the line */const w=Math.sqrt(max(0,1-(u/(HALF+4.5))**2)),o=mix(B+1.2,A+3.8-6.6*w,k),y=h+5.0+2.3*sin(k*PI*.62)*(.45+.55*w)+.9*k*k*w;return[o,y]};
  const R=[];for(let i=0;i<=N;i++){const u=(i/N-.5)*2*(HALF+4.2),r=[];for(let j=0;j<=7;j++){const[o,y]=P5(u,j/7);r.push(Q(u,o,y))}for(let j=7;j>=0;j--){const[o,y]=P5(u,j/7);r.push(Q(u,o,y-.32*(.3+sin(j/7*PI))))}R.push(r)}
  put(loft(R,{uv:(j,i)=>[i*.5,j*1.1]}),PEARL,K.pearl);for(const k of[0,1])wire(GOLD,K.gold,bend(-HALF-4.2,HALF+4.2,14,u=>{const[o,y]=P5(u,k);return Q(u,o,y-.1)}),.2,34,5);
  bare(()=>{for(const k of[.22,.8])wire(k<.5?'#ffd98a':SEAG,K.glow,bend(-HALF,HALF,12,u=>{const[o,y]=P5(u,k);return Q(u,o,y-.42)}),.08,24,4)});
  for(const u of[-17,-8.5,0,8.5,17]){const q=k=>{const[o,y]=P5(u,k);return Q(u,o,y-.42)};wire(GOLD,K.gold,[Q(u,B-.55,h-.2),Q(u,B-.35,h+2.4),q(.08),q(.3),q(.55),q(.78),q(.95)],.24,16,6,.1);const p=Q(u,B-.55,h);put(lathe([[.62,0],[.6,.25],[.34,.6],[.3,.9]],8),PEARL2,K.pearl,M4(p.x,p.y,p.z));
   if(u){const c=q(.5);put(new T.CylinderGeometry(.03,.03,.9,4),GOLD,K.gold,M4(c.x,c.y-.4,c.z));bare(()=>put(new T.SphereGeometry(.34,10,8),'#fff0c0',K.glow,M4(c.x,c.y-1,c.z)))}}
  /* a shell in a ring of light as the sign */const c=Q(0,B+.9,h+7.1),a=s.a+PI;scallop('#ff8d9c',K.pearl,c.x,c.y-1.05,c.z,2.06,a);put(new T.TorusGeometry(2.4,.2,6,26),GOLD,K.gold,M4(c.x,c.y,c.z,[1,1,1],[0,a,0]));bare(()=>put(new T.TorusGeometry(2.1,.08,4,26),SEAG,K.glow,M4(c.x,c.y,c.z,[1,1,1],[0,a,0])))},1700)};

/* ---- the trains ---- */
const CARS=3,GAP=11.8,LEN=5.4,SPEED=44,WAIT=6.5,DOOR=1.12,TR=[];
/* outline of a car: half its width at a height */
const OUT=[[.1,1.25],[.32,1.8],[.75,2.14],[1.25,2.26],[1.75,2.3],[2.4,2.26],[3,2.1],[3.5,1.8],[3.95,1.32],[4.25,.75],[4.38,0]];
const X=y=>{let i=0;while(i<OUT.length-2&&y>OUT[i+1][0])i++;const[a,p]=OUT[i],[b,q]=OUT[i+1];return mix(p,q,max(0,min(1,(y-a)/(b-a))))};
const over=(y0,z,g=0)=>{const L=[[y0,X(y0)],...OUT.filter(q=>q[0]>y0+.05)];return[...L.map(([y,x])=>[x+(x?g:0),y+(x?0:g),z]),...L.slice(0,-1).reverse().map(([y,x])=>[-x-g,y,z])]};
const v3=q=>V(...q);
const DARK='#0b3a58',COAT='#f1f5f6',COAT2='#c9d6de',onSide=(e,y,z,g=0)=>[e*(X(y)+g),y,z];
/* a plate that lies on the curved side of a car, thick enough to sink into it */
const plate=(e,ys,z0,z1,g,c,k,n=1)=>put(loft(Array.from({length:n+1},(_,i)=>{const z=mix(z0,z1,i/n);return[...ys.map(y=>onSide(e,y,z,g)),...ys.slice().reverse().map(y=>onSide(e,y,z,-.12))]}),{hard:true,uv:()=>[.5,.5]}),c,k);
const carGeo=()=>{const L=Array.from({length:3},(_,i)=>over(.1,(i-1)*LEN));put(loft(L),COAT,K.coat);
 /* runners that sit on the rails */for(const z of[-3.4,3.4]){box(COAT2,K.coat,0,.06,z,2.2,.3,2.6);for(const e of[-1,1])box(GOLD,K.gold,e*1.2,.0,z,.5,.34,3.0)}
 for(const e of[-1,1]){/* a sea blue band, gold at the waist, a line of light */plate(e,[.32,.75,1.02],-LEN,LEN,.035,TEAL,K.coat);wire(GOLD,K.gold,[-1,0,1].map(f=>V(...onSide(e,1.79,f*LEN,.02))),.11,2,6);bare(()=>wire(SEAG,K.glow,[-1,0,1].map(f=>V(...onSide(e,1.24,f*LEN,.03))),.05,2,4));
  /* four long windows of dark glass, each with a warm strip of light along its upper edge and a golden frame */for(const[a,b]of[[-4.98,-3.4],[-3.05,-1.5],[1.5,3.05],[3.4,4.98]]){plate(e,[1.98,2.4,2.8,3.2],a,b,.03,DARK,K.coat);bare(()=>wire('#ffd98a',K.glow,[a+.12,(a+b)/2,b-.12].map(z=>V(...onSide(e,3.06,z,.05))),.055,2,4));wire(GOLD,K.gold,[[1.98,a],[1.98,b],[3.2,b],[3.2,a]].flatMap(([y,z],i,L)=>{const[y1,z1]=L[(i+1)%4];return[.06,.5,.94].map(t=>V(...onSide(e,mix(y,y1,t),mix(z,z1,t),.035)))}),.065,30,4,.065,true)}
  /* behind the doors there is only warm light */bare(()=>plate(e,[FLOOR+.05,1.4,2.2,2.9,3.36],-DOOR,DOOR,.02,'#ffcf7a',K.warm));wire(GOLD,K.gold,[[FLOOR,-DOOR],[1.6,-DOOR-.03],[2.6,-DOOR-.03],[3.42,-DOOR],[3.44,0],[3.42,DOOR],[2.6,DOOR+.03],[1.6,DOOR+.03],[FLOOR,DOOR]].map(([y,z])=>V(...onSide(e,y,z,.05))),.1,26,5);box(GOLD,K.gold,e*2.2,FLOOR-.08,0,.5,.12,DOOR*2+.3)}
 for(const z of[-LEN,-3.22,3.22,LEN])wire(GOLD,K.gold,over(1.75,z,.0).map(v3),abs(z)===LEN?.15:.09,22,5);
 wire(GOLD,K.gold,[V(0,4.4,-LEN),V(0,4.4,0),V(0,4.4,LEN)],.16,2,6);for(const z of[-3.2,0,3.2])put(lathe([[.6,0],[.55,.16],[.3,.26],[0,.28]],10),COAT2,K.coat,M4(0,4.34,z));
 /* a soft joint to the next car, closed at both ends */{const R=[];for(let i=0;i<=6;i++){const z=-LEN+.1-i/6*(GAP-2*LEN+.2),g=i%2?.93:1;R.push(over(.75,z).map(([x,y])=>[x*.8*g,.35+(y-.35)*.86*g,z]))}put(loft(R,{hard:true}),'#137f92',K.coat)}};
/* half a door, 1.1 m wide, seen from outside (+x) */
const doorGeo=()=>{const o=.09,ys=[FLOOR+.03,1.2,1.75,2.4,3,3.38];put(loft([-DOOR/2,DOOR/2].map(z=>[...ys.map(y=>onSide(1,y,z,o)),...ys.slice().reverse().map(y=>onSide(1,y,z,o-.06))]),{hard:true}),COAT2,K.coat);put(loft([-DOOR/2+.2,DOOR/2-.2].map(z=>[...[2,2.5,3.1].map(y=>onSide(1,y,z,o+.02)),...[3.1,2.5,2].map(y=>onSide(1,y,z,o-.03))]),{hard:true}),DARK,K.coat);const s=z=>[.74,1.3,1.75,2.4,3,3.36].map(y=>V(...onSide(1,y,z*(DOOR/2-.05),o)));for(const e of[-1,1])wire(GOLD,K.gold,s(e),.06,8,4);for(const y of[1.79,3.36])wire(GOLD,K.gold,[-1,0,1].map(f=>V(...onSide(1,y,f*DOOR/2,o))),.06,2,4)};
/* the head, like that of a dolphin. The tail is the same shape turned round */
const NL=9,nose_=(t,y,g=0)=>{/* a point of the outline at height y (0..1), t of the way to the tip */const w=Math.pow(max(0,1-Math.pow(t,2.3)),.55),top=mix(4.38,1.15,Math.pow(t,1.55)),low=mix(.1,.62,t*t),Y=mix(low,top,y),x=X(.1+y*4.28)*w;return[x+g*.8,Y+g*y,t*NL]};
const noseGeo=()=>{const ys=OUT.map(q=>(q[0]-.1)/4.28),R=[];for(let i=0;i<=12;i++){const t=1-(1-i/12)**1.35;R.push([...ys.map(y=>nose_(t*.995,y)),...ys.slice(0,-1).reverse().map(y=>{const q=nose_(t*.995,y);return[-q[0],q[1],q[2]]})])}put(loft(R),COAT,K.coat);
 /* the window: one dark blue sweep with a golden rim */const ws=[.44,.56,.68,.8,.92,1],W=[];for(let i=0;i<=7;i++){const t=mix(.10,.60,i/7),k=mix(1,.5,(i/7)**2),r=ws.map(y=>nose_(t,mix(1,y,k),.05));W.push([...r,...r.slice(0,-1).reverse().map(q=>[-q[0],q[1],q[2]])])}put(loft(W.map(r=>[...r,...r.slice().reverse().map(([x,y,z])=>[x*.93,y-.16,z-.05])])),DARK,K.coat);const rim=[...W.map(r=>r[0]),...W.at(-1).slice(1,-1),...W.map(r=>r.at(-1)).reverse(),...W[0].slice(1,-1).reverse()].map(v3);wire(GOLD,K.gold,rim,.1,54,5,.1,true);
 for(const e of[-1,1]){const l=(y,a,b)=>[0,.25,.5,.75,1].map(k=>{const q=nose_(mix(a,b,k),y(k),.03);return V(q[0]*e,q[1],q[2])});wire(GOLD,K.gold,l(k=>mix(.385,.5,k),0,.97),.12,16,6,.05);bare(()=>wire(SEAG,K.glow,l(k=>mix(.257,.3,k),0,.93),.06,14,4));const b=[];for(let i=0;i<=8;i++){const t=i/8*.93,r=[.05,.15,.215].map(y=>nose_(t,y,.03));b.push([...r,...r.slice().reverse().map(q=>[q[0]-.08,q[1],q[2]])].map(q=>[q[0]*e,q[1],q[2]]))}put(loft(b),TEAL,K.coat);
  const h=nose_(.86,.62,.02);bare(()=>put(new T.SphereGeometry(.3,10,8),'#fff6d0',K.glow,M4(h[0]*e*.92,h[1],h[2],[.55,.55,1.5],[.2,e*-.5,0])))}
 /* the fin */const fin=[[2.6,3.7,.16],[1.6,4.5,.12],[.5,5.1,.08],[-.7,5.4,.03]],G=fin.map(([z,y,w],i)=>{const b=[1.9,.8,-.1,-.8][i],yb=[3.7,4.15,4.45,5.25][i];return[[w,yb,b],[w,y,z],[-w,y,z],[-w,yb,b]]});put(loft(G,{hard:true}),GOLD,K.gold)};
/* [mesh, ink] of one part */
let cars,noses,doors;const mm=new T.Matrix4(),m2=new T.Matrix4(),m3=new T.Matrix4(),eu=new T.Euler(),flip=new T.Matrix4().makeRotationY(PI);
const trains=()=>{TR.length=0;for(const l of LINES){l.N=max(4,Math.round(l.L/440));for(let k=0;k<l.N;k++)TR.push({l,s:(k/l.N*l.n+l.stops[0].i+6)%l.n,v:20,wait:0,at:null,open:0,held:0,x:[]})}
 const mk=(f,k,far)=>{const[g,h]=buildGeo(f),a=imesh(g,mat,k),b=imesh(h,inkM,k);a.castShadow=true;b.instanceMatrix=a.instanceMatrix;a.frustumCulled=b.frustumCulled=false;/* from afar a car needs fewer corners */g.computeBoundingSphere();const q=far&&coarse(g,h,.42);if(!q?.[1])return[a,b];const e=imesh(q[0],mat,k),f2=imesh(q[1],farInk,k);f2.instanceMatrix=e.instanceMatrix;e.frustumCulled=f2.frustumCulled=false;return[a,b,e,f2]},n=TR.length;cars=mk(carGeo,n*CARS,true);noses=mk(noseGeo,n*2,true);doors=mk(doorGeo,n*CARS*4)};
const put3=(l,s)=>{const i=Math.floor(s),f=s-i,p=seg(l,i).clone().lerp(seg(l,i+1),f),t=tan(l,i).clone().lerp(tan(l,i+1),f);return[p,atan2(t.x,t.z),-Math.asin(max(-1,min(1,t.y/t.length())))]};
let cool=0;export const riding=()=>P.ride?.tr;
/* the platform is on this hand of the train: at the stop where it stands, or the next one */
const sideOf=r=>(r.wait>0&&r.at||r.next||r.l.stops[0]).side;
/* what the sign on the screen says */
export const trainName=()=>{const r=P.ride?.tr;return r&&(r.wait>0&&r.at?r.at.d.name:'Next stop: '+(r.next?.d.name??''))};
/* an open door in front of him, or a stop while he rides: the button on the screen */
let door=null;const board=()=>{const o=door;door=null;if(o)enter(o.r,o.k,o.u,o.w,0)};
export const trainOffer=()=>{const o=P.ride;if(o?.tr)return o.t>1&&o.tr.wait>.4&&o.tr.at&&o.tr.open>.6?{text:'Leave the train',go:leaveTrain}:null;return door&&!P.ride?{text:'Enter the train',go:board}:null};
const enter=(r,k,u,w,t)=>{P.ride={tr:r,k,t,sd:sideOf(r),x0:u,z0:w};P.turn=P.roll=P.edge=P.act=P.sit=null;P.gl=false;if(r.wait>0)r.wait=max(1.6,min(r.wait,2.4));newFilm();info.since=9;ST.onTrain?.(true)};
/* he stands on the roof of a car: which one, and where */let top=null;const roofAt=u=>{const x=abs(u);let i=OUT.length-1;while(i>1&&OUT[i-1][1]<x)i--;const[a,p]=OUT[i-1],[b,q]=OUT[i];return mix(b,a,max(0,min(1,(x-q)/((p-q)||1))))+.04};
export const moveTrains=(dt,cp)=>{cool-=dt;let c=0,n=0,k4=0,cf=0,nf=0;door=null;const on=top&&!P.ride&&P.vy<=.01&&ST.mode==='play'?{...top,q:{...top.r.x[top.k]}}:null;top=null;
 for(const r of TR){const l=r.l,mid=(CARS-1)/2*GAP/l.step,mine=P.ride?.tr===r;/* the middle of the train stops at the middle of the platform */
  let gap=1e9;for(const q of TR)if(q!==r&&q.l===l)gap=min(gap,((q.s-r.s)%l.n+l.n)%l.n*l.step);
  if(r.wait>0){r.wait-=dt;r.v=0;/* trains that have drawn close together wait a little, so they come evenly */if(r.wait<=.9&&r.wait+dt>.9&&!mine&&gap<l.L/l.N*.72)r.wait+=1.5}
  else{let best=1e9;for(const s of l.stops){const g=((s.i-(r.s-mid))%l.n+l.n)%l.n;if(r.at===s&&(g<3||g>l.n-60))continue;if(g<best){best=g;r.next=s}}
   if(best*l.step<.25||best>l.n-1){r.at=r.next;r.wait=WAIT;r.held=0;r.v=0;r.s=(r.next.i+mid)%l.n;if(mine)ST.onTrain?.('stop')}
   else{const want=min(SPEED,Math.sqrt(best*l.step*2*8.5)+.25,gap<140?Math.sqrt(max(0,gap-62)*16):1e9);r.v=min(want,r.v+min(9,3+r.v*.8)*dt);r.s=(r.s+min(r.v*dt,best*l.step)/l.step)%l.n}}
  const shut=r.wait>.9?1:0;r.open+=max(-dt*1.7,min(dt*1.7,shut-r.open));const e=ss(0,1,r.open)*(DOOR-.06);
  r.x.length=0;for(let k=0;k<CARS;k++){const[p,a,b]=put3(l,r.s-k*GAP/l.step+l.n);r.x.push({x:p.x,y:p.y,z:p.z,a,b});
   /* far away or behind him nothing has to be drawn */const D=cp?hypot(p.x-cp.x,p.y-cp.y,p.z-cp.z):0;if(D>1100||D>70&&(p.x-cp.x)*fwd.x+(p.y-cp.y)*fwd.y+(p.z-cp.z)*fwd.z<D*view.k-24)continue;const afar=D>240&&!!cars[2];
   mm.makeRotationFromEuler(eu.set(b,a,0,'YXZ')).setPosition(p.x,p.y,p.z);if(afar)cars[2].setMatrixAt(cf++,mm);else cars[0].setMatrixAt(c++,mm);
   if(!cp||!afar)for(const f of[1,-1])for(const g of[-1,1]){m2.makeTranslation(0,0,f*g*(DOOR/2+(f===sideOf(r)?e:0)));m3.copy(mm);if(f<0)m3.multiply(flip);doors[0].setMatrixAt(k4++,m3.multiply(m2))}
   for(const g of k===0?[1]:k===CARS-1?[-1]:[]){m2.makeTranslation(0,0,LEN);m3.copy(mm);if(g<0)m3.multiply(flip);if(afar)noses[2].setMatrixAt(nf++,m3.multiply(m2));else noses[0].setMatrixAt(n++,m3.multiply(m2))}}
  /* what stands on it goes with it */if(on?.r===r){const q=r.x[on.k],o=on.q,dx=P.x-o.x,dz=P.z-o.z,u=dx*cos(o.a)-dz*sin(o.a),w=dx*sin(o.a)+dz*cos(o.a),d=q.a-o.a;P.x=q.x+u*cos(q.a)+w*sin(q.a);P.z=q.z-u*sin(q.a)+w*cos(q.a);P.y+=q.y-o.y;const e=atan2(sin(d),cos(d));P.a+=e;ST.yaw+=e}
  if(ST.mode==='play'&&!P.ride&&cool<0)for(const q of r.x){const k=r.x.indexOf(q),dx=P.x-q.x,dz=P.z-q.z,u=dx*cos(q.a)-dz*sin(q.a),w=dx*sin(q.a)+dz*cos(q.a),y=P.y-q.y,sd=sideOf(r),end=e=>LEN+(e?NL*.75:.6);if(abs(u)>7||abs(w)>20||y<-1.2||y>4.6)continue;
   /* an open door within reach. The train waits a little longer for him */
   if(!P.sea&&!P.sit&&r.wait>.9&&r.open>.4&&u*sd<7&&u*sd>2&&abs(w)<GAP/2&&abs(y-FLOOR)<1.7){door={r,k,u,w};if(r.wait<1.4&&r.held<9){r.held+=dt;r.wait=1.4}}
   if(w>end(k===0)||w<-end(k===CARS-1))continue;
   /* its roof carries him: he lands on it, runs about on it, and drives along until he jumps off */
   if(abs(u)<2.3&&P.vy<=.01&&y>roofAt(u)-.75&&y<roofAt(u)+.55&&!P.sea){P.y=q.y+roofAt(u);P.vy=0;P.gr=true;P.gl=false;P.airT=0;top={r,k,u,w};continue}
   if(abs(u)>2.72||y>4)continue;
   /* whoever stands beside it on the platform is not dragged in by a train that drives past */if(!(r.wait>0)&&u*sd>1.7&&y>FLOOR-.45){const e=sd*2.76;P.x=q.x+e*cos(q.a)+w*sin(q.a);P.z=q.z-e*sin(q.a)+w*cos(q.a);continue}
   /* a standing car is solid. Whoever stands on the track when a train comes is taken along */
   if(r.wait>0){const e=(u*sd>-1?sd:-sd)*2.74;P.x=q.x+e*cos(q.a)+w*sin(q.a);P.z=q.z-e*sin(q.a)+w*cos(q.a)}else{enter(r,k,u,w,1);break}}}
 for(const[m,k,f]of[[cars,c,cf],[noses,n,nf],[doors,k4]])m.forEach((o,i)=>{o.count=i<2?k:f;o.visible=o.count>0});if(cars[2])cars[2].instanceMatrix.needsUpdate=noses[2].instanceMatrix.needsUpdate=true;
 cars[0].instanceMatrix.needsUpdate=noses[0].instanceMatrix.needsUpdate=doors[0].instanceMatrix.needsUpdate=true;
 const o=P.ride;P.hide=false;if(o?.tr){const q=o.tr.x[o.k];mm.makeRotationFromEuler(eu.set(q.b,q.a,0,'YXZ')).setPosition(q.x,q.y,q.z);
  /* he walks to the door and into the light behind it. From then on only the train is seen */o.t+=dt;const a=ss(0,.6,o.t),sd=o.sd,v=V(mix(o.x0,sd*1.5,a),FLOOR,mix(o.z0,0,min(1,a*1.4))).applyMatrix4(mm);P.hide=o.t>.55;P.x=v.x;P.y=v.y;P.z=v.z;P.v=o.t<.55?3:0;
  const w=q.a-PI/2*sd;P.a+=atan2(sin(w-P.a),cos(w-P.a))*min(1,dt*12);P.vy=0;P.gr=true;P.swim=false;P.airT=0}};
/* ---- the film on board, see ridefilm.js ---- */
/* where the train will be: the same rules of driving as in moveTrains, run ahead for some seconds. Gives W(seconds, metres behind its middle) */
const ahead=r=>{const l=r.l,mid=(CARS-1)/2*GAP/l.step,Q=[r.s];let s=r.s,v=r.v,w=r.wait,at_=r.wait>0?r.at:null;const D_=.25;for(let i=0;i<52;i++){if(w>0)w-=D_;else{let best=1e9,to=null;for(const o of l.stops){const g=((o.i-(s-mid))%l.n+l.n)%l.n;if((at_===o||r.at===o&&i*D_<20&&r.wait<=0)&&(g<3||g>l.n-60))continue;if(g<best){best=g;to=o}}if(best*l.step<.3){w=WAIT;v=0;at_=to}else{v=min(SPEED,Math.sqrt(best*l.step*17)+.25,v+min(9,3+v*.8)*D_);s+=min(v*D_,best*l.step)/l.step}}Q.push(s)}
 return(t,m)=>{const k=min(51,t/D_),i=Math.floor(k),[p,a]=put3(l,mix(Q[i],Q[min(51,i+1)],k-i)-mid-m/l.step+2*l.n);return{x:p.x,y:p.y,z:p.z,a}}};
let look_=0;const info={wait:0,since:9,eta:99,skin:99,into:false,v:0};
/* what the train is about to do */
const plan=(r,dt)=>{const l=r.l,o=info,mid=(CARS-1)/2*GAP/l.step;o.wait=r.wait;o.v=r.v;o.since=r.wait>0?0:o.since+dt;look_-=dt;if(look_>0)return o;look_=.2;const v=max(r.v,4),best=r.next?((r.next.i-(r.s-mid))%l.n+l.n)%l.n*l.step:1e4,b=min(best,v*v/17);o.eta=r.v>1?(best+b)/v:99;o.skin=99;
 let was=null;for(let i=0;i<v*5/l.step;i+=2){const p=seg(l,Math.floor(r.s-mid)+i),d=domeAt(p.x,p.z),q=!!d&&inside(d,p.x,p.y+2,p.z)>0;if(was!==null&&q!==was){o.skin=i*l.step/v;o.into=q;break}was=q}return o};
export const trainScene=dt=>{const r=P.ride?.tr;if(!r?.x[1])return null;let W=null;const run=(t,m)=>(W??=ahead(r))(t,m);if(P.ride.t<.75)return null;
 return{key:r,x:r.x,v:r.v,lift:2.4,dist:19,near:9,shot:ride(r,r.x,run,sideOf(r),plan(r,dt),dt)}};
export const leaveTrain=()=>{const o=P.ride;if(!o?.tr)return false;const q=o.tr.x[o.k],s=o.tr.at;P.ride=null;P.act=null;P.hide=false;/* onto the platform when the train stands there, otherwise up and out */
 if(s&&o.tr.wait>0){cool=3.5;const p=q.a+PI/2*sideOf(o.tr);P.x=q.x+sin(p)*4.9;P.z=q.z+cos(p)*4.9;P.y=s.d.y+s.up+FLOOR;P.a=p;P.vy=0;P.v=2;P.gr=true;ST.yaw=p+1.9;ST.pitch=.15}else{cool=2.5;P.y=q.y+4.9;P.vy=9;P.v=min(20,o.tr.v*.6);P.a=q.a;P.gr=false;ST.yaw=q.a+PI}ST.onTrain?.(false);return true};

/* the train that stands at a stop with open doors */
export const standing=s=>TR.find(r=>r.at===s&&r.wait>.9&&r.open>.5);
