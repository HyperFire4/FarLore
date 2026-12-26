/* The takes of the film one sees on board a train. Like a crew that has set up its cameras along the line: some stand still and let the train rush past, some fly along beside it.
   Every take is tried out before it begins: where the train will be in the next seconds is worked out, and a take in which a house or a hill would come
   between is left out. So the picture never has to dodge anything, and goes from one take to the next with a clean cut */
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,V} from '../world/palette.js';
import {domeAt,inside,raw} from './land.js';
import {freeWay,pick,handed} from './film.js';
const tele=(size,lo=17,hi=58)=>d=>max(lo,min(hi,2*atan2(size/2,d)*180/PI));
/* a take that flies along: yaw, pitch, distance, point of the train, at its start and its end. Yaw 0 is from behind, PI from the front. e: which side */
const fly=(T,A,B,e,fov=0)=>({T,fly:[A,B,e],fov:fov?()=>fov:null});
const place=(s,w)=>{const[A,B,e]=s.fly,k=ss(0,1,min(1,w)),q=i=>mix(A[i],B[i],k);return[q(0)*e,q(1),q(2),q(3)]};
const eye=(out,p,yaw,pit,d)=>{const c=cos(pit);out.x=p.x+sin(yaw)*c*d;out.y=p.y+sin(pit)*d;out.z=p.z+cos(yaw)*c*d;return out};
const GAP=11.8,a_=V(),b_=V();
const groundAt=(x,z)=>{const d=domeAt(x,z,2);return d?d.y:raw(x,z)};
/* W: the way of the train in the next seconds, W(t, metres behind its middle) => {x,y,z,a}.
   Would anything be in the way? Gives the part of the take that is free */
const clean=(s,W)=>{const n=8;let bad=0;for(let i=0;i<=n;i++){const t=s.T*i/n,p=W(t,0);if(s.fly){const[y,q,d,c]=place(s,i/n),m=W(t,(c-1)*GAP);eye(a_,{x:m.x,y:m.y+2.4,z:m.z},m.a+PI+y,q,d)}else a_.copy(s.pos);
  if(a_.y<groundAt(a_.x,a_.z)+2)return false;b_.set(p.x,p.y+3.4,p.z);if(s.pos){const far=a_.distanceTo(b_);if(far>s.reach)continue}if(freeWay(b_,a_)<.97){bad++;if(bad>(s.pos?1:0))return false}
  /* the skin of a dome with its ribs right before the lens */const d=domeAt(a_.x,a_.z,8);if(d&&abs(inside(d,a_.x,a_.y,a_.z))<.012)return false}return true};
/* a camera that stands beside the line where the train will be in t seconds: u metres to the side, y above the rails */
const stand=(W,t,u,y,T,size=0)=>{const p=W(t,0);return{T,pos:V(p.x+cos(p.a)*u,p.y+y,p.z-sin(p.a)*u),fov:size?tele(size):null,reach:200,near:1}};
let no=0,last='',take=null;
export const newFilm=()=>{take=null;last=''};
const LIST={
 /* at a stop, and when it sets off */
 stop:(W,e)=>[['stopA',fly(9,[.62,.10,25,.8],[.95,.06,22,.3],e,52)],['stopB',fly(9,[2.45,.14,25,.4],[2.1,.12,28,.8],e,52)],['stopC',fly(9,[.9,.55,34,1],[.5,.62,38,1],-e)]],
 leave:(W,e)=>[['leaveA',{...stand(W,2.4,e*9.2,3.2,6,24)}],['leaveB',fly(7,[2.75,.09,24,0],[2.35,.20,32,.5],e)],['leaveC',fly(7,[2.7,.12,26,0],[2.3,.24,34,.5],-e)]],
 /* it comes to the next platform: the camera waits there */
 come:(W,e,o)=>[['comeA',{...stand(W,o.eta,e*9.2,3.3,o.eta+1.6,24),stay:true}],['comeB',{...stand(W,o.eta+.1,-e*15,7,o.eta+1.6,20),stay:true}],['comeC',fly(o.eta+1.5,[.7,.16,27,1],[.95,.10,22,.4],e)]],
 /* through the skin of a dome */
 skin:(W,e,o)=>[14,20].flatMap(u=>[1,-1].map(k=>['skin',stand(W,o.skin+(o.into?-.5:.5),k*e*u,4,o.skin+2.4,24)])),
 sea:(W,e)=>[
  ['along',fly(8,[1.42,.03,20,.2],[1.72,.07,17,1.3],e,50)],
  ['pass',stand(W,2.6,e*10.5,.6,5.2)],
  ['wide',{...stand(W,3.6,e*74,30,8,60)}],
  ['nose',fly(7,[2.74,.05,20,0],[2.42,.12,25,.2],-e,52)],
  ['above',fly(8,[.18,.80,52,1.2],[-.12,.42,38,1],e)],
  ['under',stand(W,2.8,-e*13,-7.5,5.6,26)],
  ['wake',fly(8,[.42,.10,25,1.8],[.24,.17,30,1.4],-e,60)],
  ['wide',{...stand(W,3.2,-e*60,16,7,46)}]],
 dome:(W,e)=>[
  ['along',fly(7,[1.40,.10,21,.2],[1.70,.14,19,1.2],-e,50)],
  ['pass',stand(W,2.2,-e*12,3.4,4.6,20)],
  ['above',fly(8,[.50,.55,44,1.2],[.10,.44,36,1],-e)],
  ['nose',fly(7,[2.72,.14,22,0],[2.40,.22,28,.3],e,52)],
  ['wide',{...stand(W,2.8,e*46,22,6.5,42)}],
  ['wake',fly(7,[.40,.24,27,1.8],[.22,.30,32,1.4],e,58)]]};
/* the take that runs now. r: the train, x: its cars, W: see above, e: the side of the platform, o: {wait, eta: seconds to the next stop, skin: seconds to a skin, into, v} */
export const ride=(r,x,W,e,o,dt)=>{const mood=o.wait>0?'stop':o.since<3?'leave':o.eta<5.5?'come':o.skin<4.2&&o.skin>1.6?'skin':domeAt(x[1].x,x[1].z)?'dome':'sea';
 if(take){take.t+=dt;const c=x[1];take.look-=dt;if(take.look<=0){take.look=.3;/* something nobody foresaw got between */pick(c.x,c.y,c.z,70);const p=take.s.pos??take.eye;b_.set(c.x,c.y+3.4,c.z);const f=p&&p.distanceTo(b_)<90?freeWay(b_,p):1;take.hid=f<.96?(take.hid??0)+1:0}
  const s=take.s,over=take.t>s.T||take.hid>2&&take.t>1,turn=!s.stay&&take.t>2.2&&(mood==='stop'&&take.mood!=='stop'||mood==='come'&&take.mood!=='come'&&o.eta<4||mood==='skin'&&take.mood!=='skin'||mood==='leave'&&take.mood==='stop');
  if(handed())take=null;else if(!over&&!turn)return take}
 {const m=W(2,0);pick(m.x,m.y,m.z,o.v*5+130);let L=LIST[mood](W,e,o);if(mood==='sea'||mood==='dome'){const n=no%L.length;L=[...L.slice(n),...L.slice(0,n)]}if(mood==='skin'||mood==='come'||mood==='leave')L=[...L,...LIST[domeAt(m.x,m.z)?'dome':'sea'](W,e)];
  let best=null;for(const[n,s]of L){if(n===last)continue;if(clean(s,W)){best=[n,s];break}}no++;
  /* nothing is free: straight from above and behind */best??=['high',fly(5,[.25,1.0,40,1],[.10,.9,44,1],1)];last=best[0];const s=best[1];
  take={id:Symbol(last),name:last,stiff:!!s.fly,mood,s,t:0,look:.6,eye:V(),fov:s.fov,at:(want,aim,at)=>{if(s.fly){const[y,q,d,c]=place(s,take.t/s.T),p=at(c);eye(want,{x:p[0],y:p[1],z:p[2]},p[3]+PI+y,q,d);aim.set(p[0],p[1],p[2]);take.eye.copy(want)}
   else{/* it pans with the part of the train that is nearest, the front while it still comes */want.copy(s.pos);let c=1,m=1e9;for(let i=0;i<=8;i++){const k=i/4,p=at(k),l=hypot(p[0]-s.pos.x,p[2]-s.pos.z);if(l<m){m=l;c=k}}take.c=take.c===undefined?c:take.c+(c-take.c)*(1-Math.exp(-4*(take.t-take.tc)));take.tc=take.t;const p=at(take.c);aim.set(p[0],p[1]-.4,p[2])}}}}
 if(import.meta.env.DEV)window.TAKE=()=>take;return take};
