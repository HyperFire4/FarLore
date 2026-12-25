/* The sea trains: three rings of glass tunnel that join the domes. Inside a dome the line runs over slender arches and stops at a platform.
   The cars are open, so that whoever sits in them sees everything. Step in while a train stands, jump to get out, anywhere */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,V} from '../world/palette.js';
import {S,mat,inkM} from '../world/ink.js';
import {chunk} from '../world/blocks.js';
import {buildGeo} from '../world/instancing.js';
import {at,imesh} from '../world/kit.js';
import {D,domeAt,inside,raw} from './land.js';
import {glassOf} from './glass.js';
import {K,TAU,PEARL,PEARL2,GOLD,TEAL,SEAG,C,M4,put,box,cyl,lathe,loft,wire,bare,soft,pillar,rail,finial,scallop,archLine,archPane} from './kit.js';

export const UP=12;
/* [dome, first angle, last angle, distance from the middle, height]: 0 is south, 90 east */
const ARCS=[
 [['market',118,190,140],['garden',10,143,116],['pearl',-37,26,94],['crown',206,299,266]],
 [['harbour',-118,-190,140],['star',-10,-143,116],['coral',37,-26,94],['crown',-206,-299,266]],
 [['pearl',72,126,96,26],['tide',-54,54,84],['coral',-126,-72,96,26]]];
const rad=PI/180;
/* a point every 2 metres */
export const LINES=ARCS.map((A,li)=>{const pts=[],mids=[];for(const[id,a,b,q,up=UP]of A){const d=D[id],n=max(3,Math.round(abs(b-a)/16));for(let i=0;i<=n;i++){const w=mix(a,b,i/n)*rad;pts.push(V(d.x+sin(w)*q,d.y+up,d.z+cos(w)*q))}const m=(a+b)/2*rad;mids.push([d,V(d.x+sin(m)*q,d.y+up,d.z+cos(m)*q),m,q,up])}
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
/* platform on the inner side, with a stair down to the street and a shell for a roof */
const station=(l,s)=>{const p=seg(l,s.i),t=tan(l,s.i),d=s.d,h=s.up,a=atan2(d.x-p.x,d.z-p.z);/* +z points to the middle of the dome */chunk(()=>at(p.x,d.y,p.z,a,()=>{const L=46,W=8,z0=2.6;box(PEARL,K.pearl,0,h-.75,z0+W/2,L,1.5,W);box(GOLD,K.gold,0,h-.2,z0+W/2,L+.4,.26,W+.4);for(let i=-2;i<=2;i++)for(const z of[z0+1.4,z0+W-1.4])if(i||z<z0+3)pillar(i*10,0,z,.7,h-1.4,8);
  bare(()=>box(SEAG,K.glow,0,h+.03,z0+.5,L-1,.06,.22));
  const E=z0+W;rail([V(-L/2,h,z0+.6),V(-L/2,h,E-.3),V(-4.4,h,E-.3)],1.1,2.5);rail([V(L/2,h,z0+.6),V(L/2,h,E-.3),V(4.4,h,E-.3)],1.1,2.5);
  /* stair */const n=Math.round(h/.4),run=.62;for(let i=0;i<n;i++){const y=h-(i+1)*(h/(n+1));box(i%2?PEARL:'#efe6d6',K.pearl,0,y-.7,E+(i+.5)*run,8,1.4,run+.03)}for(const e of[-1,1]){put(loft([[[e*4.2-.25,h-1.6,E],[e*4.2+.25,h-1.6,E],[e*4.2+.25,h+.4,E],[e*4.2-.25,h+.4,E]],[[e*4.2-.25,-.4,E+n*run+.4],[e*4.2+.25,-.4,E+n*run+.4],[e*4.2+.25,.7,E+n*run+.4],[e*4.2-.25,.7,E+n*run+.4]]].map(q=>q.reverse()),{caps:true,hard:true}),PEARL2,K.pearl);wire(GOLD,K.gold,[V(e*4.2,h+1.1,E),V(e*4.2,h*.5+.9,E+n*run*.5),V(e*4.2,1.2,E+n*run+.4)],.15,8,5)}
  /* roof: a wide shell on golden ribs */const R=[];for(let i=0;i<=20;i++){const x=(i/20-.5)*L*1.04,o=[];for(let j=0;j<=6;j++){const z=j/6*(W+3)-.4,y=h+6.2+1.6*sin(j/6*PI*.75)+(i%2?.28:-.1)-.9*(abs(x)/L*2)**2;o.push([x,y,z+z0-1.6])}for(let j=6;j>=0;j--){const q=o[j];o.push([q[0],q[1]-.35,q[2]])}R.push(o)}put(loft(R,{caps:true}),TEAL,K.pearl);for(const x of[-16,-8,8,16])wire(GOLD,K.gold,[V(x,h,z0+W-1),V(x,h+4,z0+W-.8),V(x,h+6.6,z0+W-2.6),V(x,h+7.4,z0+4),V(x,h+6.7,z0+.2)],.26,14,5);
  for(const x of[-12,0,12])bare(()=>put(new T.SphereGeometry(.42,10,8),'#fff0c0',K.glow,M4(x,h+5.9,z0+4)))}),1700)};

/* ---- the trains ---- */
const TR=[],CARS=3,GAP=11.4,SPEED=46,WAIT=8;let cars=null,carsI=null,nose=null,noseI=null;const mm=new T.Matrix4(),zero=new T.Matrix4().makeScale(0,0,0);
const hullR=(z,w,h0,h1)=>[[-w,h0+.5,z],[-w*.7,h0,z],[w*.7,h0,z],[w,h0+.5,z],[w*1.04,h1-.3,z],[w*.96,h1,z],[w*.82,h1-.05,z],[w*.8,.75,z],[-w*.8,.75,z],[-w*.82,h1-.05,z],[-w*.96,h1,z],[-w*1.04,h1-.3,z]];
const carGeo=()=>{put(loft([-5.2,-5,-2.5,0,2.5,5,5.2].map((z,i)=>hullR(z,i%6?1.75:1.5,.25,1.75))),PEARL,K.pearl);for(const e of[-1,1]){wire(GOLD,K.gold,[V(e*1.72,1.8,-5.1),V(e*1.8,1.85,0),V(e*1.72,1.8,5.1)],.11,8,5);bare(()=>wire(SEAG,K.glow,[V(e*1.84,.95,-5),V(e*1.9,.95,0),V(e*1.84,.95,5)],.07,6,4))}for(const z of[-4.8,0,4.8])wire(GOLD,K.gold,[V(-1.7,1.8,z),V(-1.75,3.4,z),V(0,4.6,z),V(1.75,3.4,z),V(1.7,1.8,z)],.11,12,5);wire(GOLD,K.gold,[V(0,4.6,-5),V(0,4.62,0),V(0,4.6,5)],.12,4,5);for(const z of[-3.6,-1.2,1.2,3.6]){box('#1f7f96',0,0,1.1,z-.35,2.5,.5,.9);box('#1f7f96',0,0,1.75,z-.8,2.5,1.1,.2)}},
 noseGeo=()=>{const R=[];for(let i=0;i<=8;i++){const t=i/8,w=1.6*Math.sqrt(1-t*t*.985),h=mix(2.9,.75,Math.pow(t,1.6)),z=t*7.4,o=[];for(let j=0;j<12;j++){const a=-j/12*TAU;o.push([sin(a)*w,.25+h*.5+cos(a)*h*.5+t*.25,z])}R.push(o)}put(loft(R,{caps:true}),PEARL,K.pearl);for(const e of[-1,1]){wire(GOLD,K.gold,[V(e*1.62,1.7,0),V(e*1.45,1.5,3.6),V(e*.3,1.1,7.2)],.11,8,5);bare(()=>put(new T.SphereGeometry(.26,8,6),'#fff6d0',K.glow,M4(e*.72,1.1,6.35)));wire(GOLD,K.gold,[V(0,3.1,.4),V(e*1.0,4.0,-.6),V(e*2.2,4.6,-2.4)],.09,8,4,.03)}bare(()=>put(new T.SphereGeometry(1.0,12,8),'#4fd8ff',K.glow,M4(0,2.35,2.3,[1.05,.75,1.9])))};
const trains=()=>{TR.length=0;LINES.forEach((l,li)=>{for(let k=0;k<(li===2?1:2);k++)TR.push({l,s:(k?.5:0)*l.n+l.stops[0].i-14,v:0,wait:3,next:null,at:null,x:[]})});const n=TR.length*CARS;const mk=(f,k)=>{const[g,h]=buildGeo(f),a=imesh(g,mat,k),b=imesh(h,inkM,k);a.castShadow=true;b.instanceMatrix=a.instanceMatrix;a.frustumCulled=b.frustumCulled=false;return[a,b]};[cars,carsI]=mk(carGeo,n);[nose,noseI]=mk(noseGeo,TR.length*2)};
const put3=(l,s)=>{const i=Math.floor(s),f=s-i,p=seg(l,i).clone().lerp(seg(l,i+1),f),t=tan(l,i).clone().lerp(tan(l,i+1),f);return[p,atan2(t.x,t.z),-Math.asin(max(-1,min(1,t.y/ t.length())))]};
let cool=0;export const riding=()=>P.ride?.tr;
export const moveTrains=dt=>{cool-=dt;let c=0,n=0;for(const r of TR){const l=r.l,mid=(CARS-1)/2*GAP/l.step;/* the middle of the train stops at the middle of the platform */
  if(r.wait>0){r.wait-=dt;r.v=0;}
  else{let best=1e9;for(const s of l.stops){let g=((s.i-(r.s-mid))%l.n+l.n)%l.n;if(r.at===s&&g>l.n-60)g+=0;if(g<1.2&&r.at!==s){r.at=s;r.wait=WAIT;r.v=0;r.s=s.i+mid;best=0;break}if(r.at===s&&(g<1.2||g>l.n-1.2))continue;if(g<best)best=g}
   if(r.wait<=0){if(best>40&&r.at){}const want=min(SPEED,Math.sqrt(max(0,best*l.step-.4)*2*13)+.6);r.v+=max(-30*dt,min(13*dt,want-r.v));r.v=min(r.v,want);r.s=(r.s+r.v*dt/l.step)%l.n}}
  r.x.length=0;for(let k=0;k<CARS;k++){const[p,a,b]=put3(l,r.s-k*GAP/l.step+l.n);mm.makeRotationFromEuler(new T.Euler(b,a,0,'YXZ')).setPosition(p.x,p.y+.1,p.z);cars.setMatrixAt(c++,mm);r.x.push({x:p.x,y:p.y+.1,z:p.z,a,b});
   if(k===0||k===CARS-1){const e=k?-1:1,q=V(0,0,e*5.3).applyMatrix4(mm);const m2=new T.Matrix4().makeRotationFromEuler(new T.Euler(e*b,a+(k?PI:0),0,'YXZ')).setPosition(q.x,q.y,q.z);nose.setMatrixAt(n++,m2)}}
  /* step in */
  if(ST.mode==='play'&&!P.ride&&!P.sea&&cool<0&&!P.sit&&r.v<4)for(const q of r.x){const dx=P.x-q.x,dz=P.z-q.z,u=dx*cos(q.a)-dz*sin(q.a),w=dx*sin(q.a)+dz*cos(q.a);if(abs(u)<2.75&&abs(w)<5&&abs(P.y-q.y)<2.6){P.ride={tr:r,k:r.x.indexOf(q),z:1.2*Math.round(max(-3.4,min(3.4,w))/2.4)*2-.0};P.turn=P.roll=null;P.gl=false;P.act={n:'sitting',f:0,hl:.2,leg:1,loop:1,z:0,y:0};r.wait=min(r.wait,2);ST.onTrain?.(true);break}}}
 cars.instanceMatrix.needsUpdate=nose.instanceMatrix.needsUpdate=true;
 const o=P.ride;if(o?.tr){const q=o.tr.x[o.k],m=mm.makeRotationFromEuler(new T.Euler(q.b,q.a,0,'YXZ')).setPosition(q.x,q.y,q.z),v=V(.55,.78,o.z*.5+.1).applyMatrix4(m);P.x=v.x;P.y=v.y;P.z=v.z;/* the view turns along with the bend */if(o.a!==undefined&&!ST.FPV){let d=q.a-o.a;d=atan2(sin(d),cos(d));ST.yaw+=d}o.a=q.a;P.a=q.a;P.v=0;P.vy=0;P.gr=true;P.swim=false;P.airT=0;if(P.act)P.act.f=(P.act.f+dt*10)}};
export const leaveTrain=()=>{const o=P.ride;if(!o?.tr)return false;const q=o.tr.x[o.k];cool=2.5;P.ride=null;P.act=null;/* towards the platform when it stands there, otherwise up and out */const s=o.tr.at,k=o.tr.wait>0&&s?1:0;if(k){const dx=s.d.x-q.x,dz=s.d.z-q.z,l=hypot(dx,dz);P.x+=dx/l*4.4;P.z+=dz/l*4.4;P.y=q.y+.6;P.vy=3}else{P.y+=3;P.vy=9;P.v=min(20,o.tr.v*.6)}P.gr=false;ST.onTrain?.(false);return true};
