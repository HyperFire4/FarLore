/* The sea trains: three rings of glass tunnel that join the domes. Inside a dome the line runs over slender arches and stops at a platform.
   The cars are glass from the waist up, so that whoever sits in them sees everything. Walk in through an open door, walk to get out at a stop, jump to get out anywhere */
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,V} from '../world/palette.js';
import {U,NOISE,SEA,SEAU,mat,inkM} from '../world/ink.js';
import {chunk} from '../world/blocks.js';
import {buildGeo} from '../world/instancing.js';
import {at,imesh} from '../world/kit.js';
import {D,domeAt,inside,raw} from './land.js';
import {glassOf} from './glass.js';
import {K,TAU,PEARL,PEARL2,GOLD,TEAL,SEAG,C,M4,put,box,cyl,lathe,loft,wire,bare,soft,pillar,rail,finial,scallop,archLine,archPane} from './kit.js';

export const UP=12;
/* [dome, first angle, last angle, distance from the middle, height]: 0 is south, 90 east */
const ARCS=[
 [['market',118,190,140],['garden',10,143,124],['pearl',-37,26,94],['crown',206,299,266]],
 [['harbour',-118,-190,140],['star',-10,-143,116],['coral',37,-26,94],['crown',-206,-299,266]],
 [['pearl',72,126,96,26],['tide',-54,54,84],['coral',-126,-72,96,26]]];
const rad=PI/180;
/* a point every 2 metres */
export const LINES=ARCS.map((A,li)=>{const pts=[],mids=[];for(const[id,a,b,q,up=UP]of A){const d=D[id],n=max(6,Math.round(abs(b-a)/16));for(let i=0;i<=n;i++){const w=mix(a,b,i/n)*rad;pts.push(V(d.x+sin(w)*q,d.y+up,d.z+cos(w)*q))}const m=(a+b)/2*rad;mids.push([d,V(d.x+sin(m)*q,d.y+up,d.z+cos(m)*q),m,q,up])}
 const cv=new T.CatmullRomCurve3(pts,true,'centripetal');cv.arcLengthDivisions=1600;const L=cv.getLength(),n=Math.round(L/2),pt=[],dir=[];for(let i=0;i<n;i++){pt.push(cv.getPointAt(i/n));dir.push(cv.getTangentAt(i/n))}
 const near=v=>{let b=0,e=1e9;pt.forEach((p,i)=>{const k=p.distanceToSquared(v);if(k<e){e=k;b=i}});return b};
 return{n,L,pt,dir,step:L/n,stops:mids.map(([d,v,m,q,up])=>({d,i:near(v),a:m,q,up})).sort((a,b)=>a.i-b.i)}});
/* how far a point lies from any line */
const CELLS=new Map;for(const l of LINES)for(let i=0;i<l.n;i+=2){const p=l.pt[i],k=Math.floor(p.x/40)+'_'+Math.floor(p.z/40);(CELLS.get(k)??CELLS.set(k,[]).get(k)).push(p)}
export const nearRail=(x,z)=>{let m=99;const a=Math.floor(x/40),b=Math.floor(z/40);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const p of CELLS.get(a+i+'_'+(b+j))??[])m=min(m,hypot(p.x-x,p.z-z));return m};
const seg=(l,i)=>l.pt[((i%l.n)+l.n)%l.n],tan=(l,i)=>l.dir[((i%l.n)+l.n)%l.n];
const side=t=>V(t.z,0,-t.x).normalize();

export const drawRails=()=>{for(const l of LINES){/* the bed: a slim beam with two golden rails and a line of light under it */
  for(let a=0;a<l.n;a+=60){const b=min(l.n,a+60);chunk(()=>{const R=[],G=[[],[]],W=[];for(let i=a;i<=b;i+=i+3>b&&i<b?b-i:3){const p=seg(l,i),s=side(tan(l,i)),q=(u,v)=>[p.x+s.x*u,p.y+v,p.z+s.z*u];R.push([q(-1.7,-.55),q(-.8,-1.5),q(.8,-1.5),q(1.7,-.55),q(1.7,-.1),q(-1.7,-.1)]);for(const e of[0,1])G[e].push(V(...q(e?1.2:-1.2,.0)));W.push(V(...q(0,-1.6)))}
   put(loft(R,{hard:true}),PEARL,K.pearl);for(const g of G)wire(GOLD,K.gold,g,.16,(b-a)/3|0,4);bare(()=>soft(()=>{wire(SEAG,K.wire,W,.2,(b-a)/3|0,4)}))},2200)}
  /* in a dome it stands on arches, in the sea it hangs in glass between golden rings */
  let run=[];const flush=()=>{if(run.length>3){const R=run.map(i=>{const p=seg(l,i),t=tan(l,i),s=side(t),u=V(0,1,0),o=[];for(let j=0;j<=18;j++){const w=j/18*TAU;o.push([p.x+s.x*cos(w)*5.2,p.y+1.8+sin(w)*5.2,p.z+s.z*cos(w)*5.2])}return o});glassOf(loft(R,{close:false,uv:(j,i)=>[i/3,j*l.step*4]}))}run=[]};
  const st=[];for(let i=0;i<=l.n;i+=4){const p=seg(l,i),d=domeAt(p.x,p.z),out=!d||inside(d,p.x,p.y+2,p.z)<.004;if(out)run.push(i);else{if(run.length)run.push(i);flush()}st.push([i,out])}flush();
  let k=0;for(const[i,out]of st){k++;if(out){if(k%3)continue;chunk(()=>{const p=seg(l,i),t=tan(l,i),a=atan2(t.x,t.z);put(new T.TorusGeometry(5.35,.42,7,30),GOLD,K.gold,M4(p.x,p.y+1.8,p.z,[1,1,1],[0,a,0]));{/* the bed rests on the ring */const s=side(t);for(const e of[-1,1])wire(GOLD,K.gold,[V(p.x+s.x*e*.8,p.y-1.3,p.z+s.z*e*.8),V(p.x+s.x*e*1.3,p.y-2.4,p.z+s.z*e*1.3),V(p.x+s.x*e*2.2,p.y-3.05,p.z+s.z*e*2.2)],.2,3,4)}bare(()=>put(new T.TorusGeometry(5.0,.13,4,30),SEAG,K.glow,M4(p.x,p.y+1.8,p.z,[1,1,1],[0,a,0])));if(k%6===0){/* a leg down to the sea floor */const y=raw(p.x,p.z),h=p.y-3.6-y;if(h>2&&h<240)put(lathe([[4.4,-6],[2.6,3],[1.3,h*.25],[.95,h*.6],[1.6,h-3],[4,h]],9),PEARL2,K.pearl,M4(p.x,y,p.z))}},1500);continue}
   if(k%2)continue;const p=seg(l,i),d=domeAt(p.x,p.z);if(!d||d.canal(p.x-d.x,p.z-d.z)<3)continue;chunk(()=>{const t=tan(l,i),a=atan2(t.x,t.z),h=p.y-d.y-1.4;put(lathe([[1.5,-.5],[1.5,.6],[.95,1.2],[.72,h*.55],[1,h-2.4],[2.0,h-.5],[2.1,h]],10),PEARL,K.pearl,M4(p.x,d.y,p.z));put(new T.TorusGeometry(1.1,.2,5,14).rotateX(PI/2),GOLD,K.gold,M4(p.x,d.y+1.2,p.z));put(new T.TorusGeometry(1.7,.2,5,14).rotateX(PI/2),GOLD,K.gold,M4(p.x,d.y+h-1,p.z))},700)}
  for(const s of l.stops)station(l,s)}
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
  for(let i=-2;i<=2;i++)for(const o of[A+1.7,B-1.5]){const p=Q(i*10,o,0),y=wet(p)?-4.5:0;pillar(p.x,d.y+y,p.z,.62,h-1.7-y,9)}
  rail(bend(-HALF,HALF,12,u=>Q(u,B-.2,h)),1.15,2.2);for(const e of[-1,1]){const t=ST_.find(q=>q.e===e);rail([Q(e*HALF,A+.3,h),Q(e*HALF,t?3.3:B-.2,h)],1.15,1.6);if(t)rail([Q(e*HALF,8.75,h),Q(e*HALF,B-.2,h)],1.15,1.6)}
  /* seats between the columns */for(const u of[-12.8,-4.2,4.2,12.8]){const p=Q(u,B-1.35,h),a=s.a+u/s.q;put(new T.BoxGeometry(3.4,.16,.8),'#ff8d9c',K.pearl,M4(p.x,p.y+.52,p.z,[1,1,1],[0,a,0]));for(const e of[-1,1]){const q=Q(u+e*1.3,B-1.35,h);put(new T.CylinderGeometry(.16,.3,.46,7),GOLD,K.gold,M4(q.x,q.y+.23,q.z))}}},1700);
 /* stairs */for(const{e,g,n,len}of ST_)chunk(()=>{const u0=HALF,a=3.4,b=8.6,U=x=>e*(u0+x);if(g){put(loft(bend(0,g,max(2,g/3|0),x=>[Q(U(x),a,h-1),Q(U(x),b,h-1),Q(U(x),b,h),Q(U(x),a,h)]),{hard:true}),PEARL,K.pearl);for(const o of[a,b])rail(bend(0,g,max(1,g/4|0),x=>Q(U(x),o,h)),1.15,1.8);for(let x=6;x<=g;x+=8){const p=Q(U(x),6,0),y=wet(p)?-4.5:0;pillar(p.x,d.y+y,p.z,.62,h-1-y,8)}}
  const top=i=>h-(i+1)*(h/(n+1));for(let i=0;i<n;i++){const y=top(i),x=g+i*STEP[1],R=[x,x+STEP[1]+.02].map(x=>[Q(U(x),a,max(-.3,y-1)),Q(U(x),b,max(-.3,y-1)),Q(U(x),b,y),Q(U(x),a,y)]);put(loft(R,{hard:true}),i%2?PEARL:'#e9e0d2',K.pearl)}
  const at_=(x,o,y)=>Q(U(g+x),o,y),line=x=>h*(1-x/len);
  for(const o of[a,b]){const w=o===a?-.2:.2;put(loft(bend(0,len+.5,10,x=>{const y=max(0,line(x));return[at_(x,o,max(-.4,y-1.6)),at_(x,o+w,max(-.4,y-1.6)),at_(x,o+w,y+.45),at_(x,o,y+.45)]}),{hard:true}),PEARL2,K.pearl);wire(GOLD,K.gold,bend(0,len+.4,10,x=>at_(x,o+w/2,max(0,line(x))+1.2)),.13,18,5);for(let x=0;x<=len;x+=2.4){const p=at_(x,o+w/2,line(x)+.4);put(new T.CylinderGeometry(.06,.08,.85,5),GOLD,K.gold,M4(p.x,p.y+.4,p.z))}
   bare(()=>wire(SEAG,K.glow,bend(0,len,8,x=>at_(x,o+w*1.15,max(0,line(x))-.1)),.05,12,4));const f=at_(len+.7,o+w/2,0);put(lathe([[.5,-.3],[.5,.3],[.3,.6],[.3,1.5],[.5,1.7],[0,1.8]],8),PEARL,K.pearl,M4(f.x,d.y,f.z));bare(()=>put(new T.OctahedronGeometry(.34),SEAG,K.glow,M4(f.x,d.y+2.25,f.z,[1,1.5,1])))}
  /* it stands on a slim arch */for(const t of[.32,.62]){const y=line(len*t)-1.4;if(y>2){const p=at_(len*t,6,0),v=wet(p)?-4.5:0;pillar(p.x,d.y+v,p.z,.55,y-v,8)}}},900);
 /* the roof: a leaf of pearl that rises behind the platform and leans out over the train, on golden ribs that grow out of the floor */
 chunk(()=>{const N=22,P5=(u,k)=>{/* k: 0 at the back, 1 over the line */const w=Math.sqrt(max(0,1-(u/(HALF+4.5))**2)),o=mix(B+1.2,A+3.8-6.6*w,k),y=h+5.0+2.3*sin(k*PI*.62)*(.45+.55*w)+.9*k*k*w;return[o,y]};
  const R=[];for(let i=0;i<=N;i++){const u=(i/N-.5)*2*(HALF+4.2),r=[];for(let j=0;j<=7;j++){const[o,y]=P5(u,j/7);r.push(Q(u,o,y))}for(let j=7;j>=0;j--){const[o,y]=P5(u,j/7);r.push(Q(u,o,y-.32*(.3+sin(j/7*PI))))}R.push(r)}
  put(loft(R,{uv:(j,i)=>[i*.5,j*1.1]}),PEARL,K.pearl);for(const k of[0,1])wire(GOLD,K.gold,bend(-HALF-4.2,HALF+4.2,14,u=>{const[o,y]=P5(u,k);return Q(u,o,y-.1)}),.2,34,5);
  bare(()=>{for(const k of[.22,.8])wire(k<.5?'#ffd98a':SEAG,K.glow,bend(-HALF,HALF,12,u=>{const[o,y]=P5(u,k);return Q(u,o,y-.42)}),.08,24,4)});
  for(const u of[-17,-8.5,0,8.5,17]){const q=k=>{const[o,y]=P5(u,k);return Q(u,o,y-.42)};wire(GOLD,K.gold,[Q(u,B-.55,h-.2),Q(u,B-.35,h+2.4),q(.08),q(.3),q(.55),q(.78),q(.95)],.24,16,6,.1);const p=Q(u,B-.55,h);put(lathe([[.62,0],[.6,.25],[.34,.6],[.3,.9]],8),PEARL2,K.pearl,M4(p.x,p.y,p.z));
   if(u){const c=q(.5);put(new T.CylinderGeometry(.03,.03,.9,4),GOLD,K.gold,M4(c.x,c.y-.4,c.z));bare(()=>put(new T.SphereGeometry(.34,10,8),'#fff0c0',K.glow,M4(c.x,c.y-1,c.z)))}}
  /* a shell in a ring of light as the sign */const c=Q(0,B+.9,h+7.75),a=s.a+PI;scallop('#ff8d9c',K.pearl,c.x,c.y-1.0,c.z,1.9,a);put(new T.TorusGeometry(2.4,.2,6,26),GOLD,K.gold,M4(c.x,c.y,c.z,[1,1,1],[0,a,0]));bare(()=>put(new T.TorusGeometry(2.1,.08,4,26),SEAG,K.glow,M4(c.x,c.y,c.z,[1,1,1],[0,a,0])))},1700)};

/* ---- the trains ---- */
const CARS=3,GAP=11.8,LEN=5.4,SPEED=44,WAIT=6.5,DOOR=1.12,TR=[];
/* outline of a car: half its width at a height */
const OUT=[[.1,1.25],[.32,1.8],[.75,2.14],[1.25,2.26],[1.75,2.3],[2.4,2.26],[3,2.1],[3.5,1.8],[3.95,1.32],[4.25,.75],[4.38,0]];
const X=y=>{let i=0;while(i<OUT.length-2&&y>OUT[i+1][0])i++;const[a,p]=OUT[i],[b,q]=OUT[i+1];return mix(p,q,max(0,min(1,(y-a)/(b-a))))};
const over=(y0,z,g=0)=>{const L=[[y0,X(y0)],...OUT.filter(q=>q[0]>y0+.05)];return[...L.map(([y,x])=>[x+(x?g:0),y+(x?0:g),z]),...L.slice(0,-1).reverse().map(([y,x])=>[-x-g,y,z])]};
const v3=q=>V(...q);
const carGeo=()=>{const F=FLOOR,H=1.75,wall=(e,z)=>{const o=OUT.filter(q=>q[0]>=F&&q[0]<=H);return[[X(F),F,z],...o.map(([y,x])=>[x,y,z]),[X(H)-.16,H,z],[X(F)-.2,F-.05,z]].map(q=>[q[0]*e,q[1],q[2]])},sill=z=>{const o=OUT.filter(q=>q[0]<F);return[...o.map(([y,x])=>[x,y,z]),[X(F),F,z],[-X(F),F,z],...o.slice().reverse().map(([y,x])=>[-x,y,z])]};
 put(loft([sill(-LEN),sill(LEN)],{hard:true}),PEARL,K.pearl);for(const e of[-1,1])for(const f of[-1,1])put(loft([wall(e,f*DOOR),wall(e,f*LEN)],{hard:true}),PEARL,K.pearl);
 for(const e of[-1,1]){/* a sea blue band, gold at the waist, a line of light */for(const f of[-1,1]){const b=[.32,.75,1.02];put(loft([DOOR+.1,LEN].map(z=>[...b.map(y=>[e*(X(y)+.035),y,f*z]),...b.slice().reverse().map(y=>[e*(X(y)-.05),y,f*z])]),{hard:true}),TEAL,K.pearl);wire(GOLD,K.gold,[V(e*2.24,1.79,f*DOOR),V(e*2.24,1.79,f*3),V(e*2.24,1.79,f*LEN)],.12,2,6);bare(()=>wire(SEAG,K.glow,[V(e*(X(1.2)+.03),1.2,f*DOOR),V(e*(X(1.2)+.03),1.2,f*3),V(e*(X(1.2)+.03),1.2,f*LEN)],.05,2,4))}
  wire(GOLD,K.gold,[V(e*X(3.42),3.42,-DOOR),V(e*X(3.42),3.42,0),V(e*X(3.42),3.42,DOOR)],.09,2,5)}
 for(const z of[-LEN,-3.25,-DOOR,DOOR,3.25,LEN]){const d=abs(z)===DOOR,e=abs(z)===LEN;wire(GOLD,K.gold,over(d?F:H,z,-.02).map(v3),e?.16:d?.11:.08,22,5)}
 wire(GOLD,K.gold,[V(0,4.4,-LEN),V(0,4.4,0),V(0,4.4,LEN)],.14,2,6);bare(()=>wire('#ffe0a0',K.glow,[V(0,4.2,-LEN),V(0,4.2,0),V(0,4.2,LEN)],.08,2,4));
 /* a soft joint to the next car */{const j=(z,g)=>{const p=over(.75,z).map(([x,y])=>[x*.8*g,.35+(y-.35)*.86*g,z]);return p},R=[];for(let i=0;i<=4;i++){const z=-LEN-i/4*(GAP-2*LEN),g=i%2?.94:1,o=j(z,g),q=j(z,g*.9);R.push([...o,...q.reverse()])}put(loft(R,{hard:true,caps:false}),'#137f92',K.pearl)}
 /* seats on both sides of the aisle, looking ahead */for(const z of SEATS)for(const e of[-1,1]){box(ROSE,K.pearl,e*1.12,F+.42,z-.3,1.3,.22,.85);box(ROSE,K.pearl,e*1.12,F+.72,z-.74,1.3,.62,.16);box(GOLD,K.gold,e*1.12,F+.2,z-.3,.3,.4,.5);box(GOLD,K.gold,e*1.12,F+1.05,z-.74,1.34,.09,.2)}},
 SEATS=[-3.9,-2.1,2.35,4.15],ROSE='#ff8d9c';
/* half a door, 1.1 m wide, seen from outside (+x) */
const doorGeo=()=>{const b=[FLOOR+.02,1.1,1.75],o=.07;put(loft([-DOOR/2,DOOR/2].map(z=>[...b.map(y=>[X(y)+o,y,z]),...b.slice().reverse().map(y=>[X(y)+o-.09,y,z])]),{hard:true}),PEARL2,K.pearl);const s=z=>[.74,1.3,1.75,2.4,3,3.38].map(y=>V(X(y)+o,y,z*(DOOR/2-.05)));wire(GOLD,K.gold,s(-1),.06,8,4);wire(GOLD,K.gold,s(1),.06,8,4);for(const y of[1.78,3.38])wire(GOLD,K.gold,[V(X(y)+o,y,-DOOR/2),V(X(y)+o,y,0),V(X(y)+o,y,DOOR/2)],.06,2,4)};
/* the head, like that of a dolphin. The tail is the same shape turned round */
const NL=9,nose_=(t,y,g=0)=>{/* a point of the outline at height y (0..1), t of the way to the tip */const w=Math.pow(max(0,1-Math.pow(t,2.3)),.55),top=mix(4.38,1.15,Math.pow(t,1.55)),low=mix(.1,.62,t*t),Y=mix(low,top,y),x=X(.1+y*4.28)*w;return[x+g*.8,Y+g*y,t*NL]};
const noseGeo=()=>{const ys=OUT.map(q=>(q[0]-.1)/4.28),R=[];for(let i=0;i<=12;i++){const t=1-(1-i/12)**1.35;R.push([...ys.map(y=>nose_(t*.995,y)),...ys.slice(0,-1).reverse().map(y=>{const q=nose_(t*.995,y);return[-q[0],q[1],q[2]]})])}put(loft(R),PEARL,K.pearl);
 /* the window: one dark blue sweep with a golden rim */const ws=[.44,.56,.68,.8,.92,1],W=[];for(let i=0;i<=7;i++){const t=mix(.10,.60,i/7),k=mix(1,.5,(i/7)**2),r=ws.map(y=>nose_(t,mix(1,y,k),.05));W.push([...r,...r.slice(0,-1).reverse().map(q=>[-q[0],q[1],q[2]])])}put(loft(W.map(r=>r.slice().reverse()),{close:false}),'#0d4f74',K.pearl);const rim=[...W.map(r=>r[0]),...W.at(-1).slice(1,-1),...W.map(r=>r.at(-1)).reverse(),...W[0].slice(1,-1).reverse()].map(v3);wire(GOLD,K.gold,rim,.1,54,5,.1,true);
 for(const e of[-1,1]){const l=(y,a,b)=>[0,.25,.5,.75,1].map(k=>{const q=nose_(mix(a,b,k),y(k),.03);return V(q[0]*e,q[1],q[2])});wire(GOLD,K.gold,l(k=>mix(.385,.5,k),0,.97),.12,16,6,.05);bare(()=>wire(SEAG,K.glow,l(k=>mix(.257,.3,k),0,.93),.06,14,4));const b=[];for(let i=0;i<=8;i++){const t=i/8*.93,r=[.05,.15,.215].map(y=>nose_(t,y,.03));b.push([...r,...r.slice().reverse().map(q=>[q[0]-.08,q[1],q[2]])].map(q=>[q[0]*e,q[1],q[2]]))}put(loft(b),TEAL,K.pearl);
  const h=nose_(.86,.62,.02);bare(()=>put(new T.SphereGeometry(.3,10,8),'#fff6d0',K.glow,M4(h[0]*e*.92,h[1],h[2],[.55,.55,1.5],[.2,e*-.5,0])))}
 /* the fin */const fin=[[2.6,3.7,.16],[1.6,4.5,.12],[.5,5.1,.08],[-.7,5.4,.03]],G=fin.map(([z,y,w],i)=>{const b=[1.9,.8,-.1,-.8][i],yb=[3.7,4.15,4.45,5.25][i];return[[w,yb,b],[w,y,z],[-w,y,z],[-w,yb,b]]});put(loft(G,{hard:true}),GOLD,K.gold)};
const glassGeo=()=>{const L=[],S_=(y,a,b)=>L.push(loft([over(y,a,-.03),over(y,b,-.03)],{close:false}));S_(1.75,-LEN,-DOOR);S_(1.75,DOOR,LEN);S_(3.42,-DOOR,DOOR);const g=mergeGeometries(L);return g};
const paneM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uGlow:U.glow,uBl:U.bl,uSun:U.sun,...SEAU},vertexShader:'varying vec3 wp,wn,lp;void main(){lp=position;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);wp=w.xyz;wn=mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:NOISE+SEA+`uniform float uGlow,uBl,uSun;varying vec3 wp,wn,lp;void main(){vec3 v=cameraPosition-wp;float L=length(v);v/=L;float f=pow(1.-abs(dot(normalize(wn),v)),2.6),k=lp.z*.9+lp.y*1.5,st=smoothstep(.93,.96,sin(k))+.6*smoothstep(.97,.985,sin(k+.75));vec3 c=mix(vec3(.45,.92,1.),vec3(1.),st*.8)*(.5+.5*min(1.,uSun+uGlow*.4));float al=.07+f*.38+st*.20;float sf=seaF(cameraPosition,-v,L);c=mix(c,seaC(-v),sf*.9);gl_FragColor=vec4(c,min(al,.7)*(1.-sf*.6));\n#include <colorspace_fragment>\n}`});
/* [mesh, ink] of one part, and the panes */
let cars,noses,doors,panes;const mm=new T.Matrix4(),m2=new T.Matrix4(),m3=new T.Matrix4(),eu=new T.Euler(),flip=new T.Matrix4().makeRotationY(PI);
const trains=()=>{TR.length=0;for(const l of LINES){/* which side the platforms are on, seen from the train */const s=l.stops[0],p=seg(l,s.i),t=tan(l,s.i),a=atan2(t.x,t.z);l.side=(s.d.x-p.x)*cos(a)-(s.d.z-p.z)*sin(a)>0?1:-1;l.N=l.L>1500?5:4;for(let k=0;k<l.N;k++)TR.push({l,s:(k/l.N*l.n+l.stops[0].i+6)%l.n,v:20,wait:0,at:null,open:0,x:[]})}
 const mk=(f,k)=>{const[g,h]=buildGeo(f),a=imesh(g,mat,k),b=imesh(h,inkM,k);a.castShadow=true;b.instanceMatrix=a.instanceMatrix;a.frustumCulled=b.frustumCulled=false;return[a,b]},n=TR.length;cars=mk(carGeo,n*CARS);noses=mk(noseGeo,n*2);doors=mk(doorGeo,n*CARS*4);panes=imesh(glassGeo(),paneM,n*CARS);panes.frustumCulled=false;panes.renderOrder=6;panes.instanceMatrix=cars[0].instanceMatrix};
const put3=(l,s)=>{const i=Math.floor(s),f=s-i,p=seg(l,i).clone().lerp(seg(l,i+1),f),t=tan(l,i).clone().lerp(tan(l,i+1),f);return[p,atan2(t.x,t.z),-Math.asin(max(-1,min(1,t.y/t.length())))]};
let cool=0;export const riding=()=>P.ride?.tr;
/* what the sign on the screen says */
export const trainName=()=>{const r=P.ride?.tr;return r&&(r.wait>0&&r.at?r.at.d.name:'Next stop: '+(r.next?.d.name??''))};
/* he walks: at a stop that takes him out */
export const stepOut=m=>{const o=P.ride;if(!o?.tr)return;if(m<.05)o.free=true;else if(o.free&&o.tr.wait>0&&o.tr.open>.6)leaveTrain()};
export const moveTrains=(dt,cp)=>{cool-=dt;let c=0,n=0,k4=0;
 for(const r of TR){const l=r.l,mid=(CARS-1)/2*GAP/l.step,mine=P.ride?.tr===r;/* the middle of the train stops at the middle of the platform */
  let gap=1e9;for(const q of TR)if(q!==r&&q.l===l)gap=min(gap,((q.s-r.s)%l.n+l.n)%l.n*l.step);
  if(r.wait>0){r.wait-=dt;r.v=0;/* trains that have drawn close together wait a little, so they come evenly */if(r.wait<=.9&&r.wait+dt>.9&&!mine&&gap<l.L/l.N*.72)r.wait+=1.5}
  else{let best=1e9;for(const s of l.stops){const g=((s.i-(r.s-mid))%l.n+l.n)%l.n;if(r.at===s&&(g<3||g>l.n-60))continue;if(g<best){best=g;r.next=s}}
   if(best*l.step<.25||best>l.n-1){r.at=r.next;r.wait=WAIT;r.v=0;r.s=(r.next.i+mid)%l.n;if(mine)ST.onTrain?.('stop')}
   else{const want=min(SPEED,Math.sqrt(best*l.step*2*8.5)+.25,gap<140?Math.sqrt(max(0,gap-62)*16):1e9);r.v=min(want,r.v+min(9,3+r.v*.8)*dt);r.s=(r.s+min(r.v*dt,best*l.step)/l.step)%l.n}}
  const shut=r.wait>.9?1:0;r.open+=max(-dt*1.7,min(dt*1.7,shut-r.open));const e=ss(0,1,r.open)*(DOOR-.06);
  r.x.length=0;for(let k=0;k<CARS;k++){const[p,a,b]=put3(l,r.s-k*GAP/l.step+l.n);r.x.push({x:p.x,y:p.y,z:p.z,a,b});
   /* far away or behind him nothing has to be drawn */if(cp&&hypot(p.x-cp.x,p.z-cp.z)>1100)continue;
   mm.makeRotationFromEuler(eu.set(b,a,0,'YXZ')).setPosition(p.x,p.y,p.z);cars[0].setMatrixAt(c++,mm);
   if(!cp||hypot(p.x-cp.x,p.z-cp.z)<420)for(const f of[1,-1])for(const g of[-1,1]){m2.makeTranslation(0,0,f*g*(DOOR/2+(f===l.side?e:0)));m3.copy(mm);if(f<0)m3.multiply(flip);doors[0].setMatrixAt(k4++,m3.multiply(m2))}
   for(const g of k===0?[1]:k===CARS-1?[-1]:[]){m2.makeTranslation(0,0,LEN);m3.copy(mm);if(g<0)m3.multiply(flip);noses[0].setMatrixAt(n++,m3.multiply(m2))}}
  /* step in: an open door is enough, no button */
  if(ST.mode==='play'&&!P.ride&&!P.sea&&cool<0&&!P.sit&&r.wait>.9&&r.open>.5)for(const q of r.x){const dx=P.x-q.x,dz=P.z-q.z,u=(dx*cos(q.a)-dz*sin(q.a))*l.side,w=dx*sin(q.a)+dz*cos(q.a);if(u<3.35&&u>-2.4&&abs(w)<LEN&&abs(P.y-q.y-FLOOR)<1.6){/* in the last car only the front seats, or the view from behind would lie in the tail */const z=(r.x.indexOf(q)===CARS-1?SEATS.slice(2):SEATS).reduce((a,b)=>abs(b-w)<abs(a-w)?b:a);P.ride={tr:r,k:r.x.indexOf(q),z,t:0,x0:u*l.side,z0:w};P.turn=P.roll=P.edge=null;P.gl=false;r.wait=min(r.wait,2.6);ST.onTrain?.(true);break}}}
 for(const[m,k]of[[cars,c],[noses,n],[doors,k4]])for(const o of m)o.count=k;panes.count=c;
 cars[0].instanceMatrix.needsUpdate=noses[0].instanceMatrix.needsUpdate=doors[0].instanceMatrix.needsUpdate=true;
 const o=P.ride;if(o?.tr){const q=o.tr.x[o.k];mm.makeRotationFromEuler(eu.set(q.b,q.a,0,'YXZ')).setPosition(q.x,q.y,q.z);
  /* he walks through the door to his seat, turns round and sits down */o.t+=dt;const sx=o.tr.l.side*1.12,a=ss(0,.55,o.t),b=ss(.5,1.15,o.t),lx=mix(mix(o.x0,o.tr.l.side*.55,a),sx,b),lz=mix(mix(o.z0,0,min(1,a*1.2)),o.z+.12,b),v=V(lx,FLOOR,lz).applyMatrix4(mm);
  if(o.t>.95&&!P.act)P.act={n:'sitting',f:0,hl:.25,leg:1,loop:1,z:0,y:0};P.x=v.x;P.y=v.y;P.z=v.z;P.v=o.t<1.05?3:0;
  /* the view turns along with the bend */if(o.a!==undefined&&!ST.FPV){const d=q.a-o.a;ST.yaw+=atan2(sin(d),cos(d))}o.a=q.a;/* once he sits, the view swings round to look ahead */if(o.t>.8&&o.t<3.2&&!ST.drag&&!ST.FPV){const d=q.a+PI+.17*o.tr.l.side-ST.yaw,k=1-Math.exp(-dt*2.2);ST.yaw+=atan2(sin(d),cos(d))*k;ST.pitch+=(.2-ST.pitch)*k}const w=o.t<.55?atan2(-o.tr.l.side,0)+q.a:o.t<1?q.a+(o.z>0?0:PI):q.a;P.a+=atan2(sin(w-P.a),cos(w-P.a))*min(1,dt*12);P.vy=0;P.gr=true;P.swim=false;P.airT=0;if(P.act)P.act.f+=dt*10}};
export const leaveTrain=()=>{const o=P.ride;if(!o?.tr)return false;const q=o.tr.x[o.k],s=o.tr.at;P.ride=null;P.act=null;/* onto the platform when the train stands there, otherwise up and out */
 if(s&&o.tr.wait>0){cool=3.5;const p=q.a+PI/2*o.tr.l.side;P.x=q.x+sin(p)*4.7;P.z=q.z+cos(p)*4.7;P.y=s.d.y+s.up+FLOOR;P.a=p;P.vy=0;P.v=2;P.gr=true}else{cool=2.5;P.y=q.y+4.6;P.vy=9;P.v=min(20,o.tr.v*.6);P.gr=false}ST.onTrain?.(false);return true};

/* the train that stands at a stop with open doors */
export const standing=s=>TR.find(r=>r.at===s&&r.wait>.9&&r.open>.5);
