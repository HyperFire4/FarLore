/* What happens round the Flame Prince when he holds a shot back: the bow burns higher, embers are sucked into the point of the arrow, flames rise
   from the ground at his feet, his eyes blaze. Let go, and the arrow becomes a phoenix that climbs out of the flames where it strikes.
   And the small fires of every day: footprints when he sprints, a flare when he lands, and a tiny phoenix over his open palm when nothing happens.
   All of it is made of the flat pieces in flame.js, one draw call together with the rest. Metres in the world */
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,mix,ss,V,calm} from '../world/palette.js';
import {cam} from '../world/ink.js';
import * as F from './flame.js';

const a=V(0,0,0),b=V(0,0,0),c=V(0,0,0),d=V(0,0,0),R=V(1,0,0),U=V(0,1,0),up=V(0,1,0),fw=V(0,0,1),rnd=(p,q)=>p+(q-p)*Math.random(),some=(n,dt)=>calm?0:Math.floor(n*dt+Math.random());

/* a bird of fire. o: its heart, f: where it flies to, s: length of a wing, k: how alive it is, 0 to 1, beat: how high the wings are, -1 to 1, top: which way is up for it, rise: 1 with its wings thrown up, as on a coat of arms */
export const phoenix=(o,f,s,k,beat,seed=0,top=up,rise=0)=>{if(k<.03||s<.01)return;R.crossVectors(top,f);if(R.lengthSq()<1e-4)R.set(1,0,0);R.normalize();U.crossVectors(f,R).normalize();const t=ST.time;
 for(const h of[1,-1])for(let i=0;i<6;i++){if(s<.3&&i%2)continue;/* the long feathers in front reach outwards, the short ones lie back along the body */
  const g=mix(mix(.10,-.80,rise),mix(1.25,.85,rise),i/5),l=s*[1,1.02,.90,.74,.56,.40][i],n=i<3?5:4,at=(u,v)=>{const q=u*l,lift=beat*(.62*u-.22*u*u)+.05*sin(t*9+i+u*4);return v.copy(o).addScaledVector(R,h*(cos(g)*q+.05*s)).addScaledVector(f,.16*s-i*.055*s-sin(g)*q+mix(-.30,.34,rise)*q*u).addScaledVector(U,lift*l)};
  at(0,a);for(let j=1;j<=n;j++){at(j/n,b);const w=u=>s*(.045+.115*sin(PI*min(1,u*.8+.12)));F.ribbon(a,b,w((j-1)/n),w(j/n)*(j===n?.12:1),(j-1)/n*.8,j/n*.8,k*(1-.22*(j-1)/n),k*(1-.22*j/n),seed+i+h);a.copy(b)}}
 /* three long tail feathers that wave, the body, and the head with its beak */
 for(let i=-1;i<2;i++){a.copy(o).addScaledVector(f,-.05*s);for(let j=1;j<=5;j++){const u=j/5;b.copy(o).addScaledVector(f,-.05*s-u*s*(i?1.05:1.35)).addScaledVector(R,(i*.34*u+.07*sin(t*8-u*5+i))*s).addScaledVector(U,.06*s*sin(t*7-u*4+i*2));F.ribbon(a,b,s*.075,s*mix(.085,.02,u),u-.2,u,k*(1-.3*(u-.2)),k*(1-.35*u),seed+i);a.copy(b)}}
 a.copy(o).addScaledVector(f,-.12*s);b.copy(o).addScaledVector(f,.34*s).addScaledVector(U,.06*s);F.ribbon(a,b,.15*s,.10*s,.1,.3,k,k,seed);c.copy(b).addScaledVector(f,.05*s);F.tuft(c,.11*s,.20*s,k,seed,f);F.spot(o,s*.8,F.WARM,0,.35*k)};

/* flat light on the ground */
const EX=V(1,0,0),EZ=V(0,0,1);const glowOn=(x,y,z,r,al,col=F.WARM)=>{c.set(x,y,z);F.flat(c,EX.set(r,0,0),EZ.set(0,0,r),col,0,al)};

const TONGUES=Array.from({length:26},(_,i)=>({a:i*2.399,r:mix(.34,1.05,(i*.618)%1),h:mix(.6,1.5,(i*.377)%1)*(i%4?1:1.35)}));let lit=0,was=false;
/* called while he is drawn with his bow. h: how far the shot is charged, k: strength of what stays when he lets go. o: {limb(s,u,out) a place on the bow, tip, dir, eyes:[..], arm:[..], fp} */
export const charge=(dt,h,o)=>{lit+=((P.gr&&!P.swim?h:0)-lit)*(1-Math.exp(-dt*(h>lit?6:4)));const t=ST.time,fp=o.fp,m=fp?.42:1;
 if(h>.02&&o.limb){/* the bow: a dense row of flames along both limbs, higher the longer he waits, and all of them lean back towards him */
  const n=calm?7:15;for(const s of[1,-1])for(let i=0;i<n;i++){const u=.10+.90*(i+.5)/n,fl=.78+.30*sin(t*(9+i%4)+i*2.1+s),z=h*fl*mix(.75,1.25,sin(u*PI))*(fp?1.2:1),x=.07*sin(t*6+i*1.7);o.limb(s,u,a);d.copy(o.dir).multiplyScalar(-.42).addScaledVector(up,.95).addScaledVector(o.side,x+(i%2?.22:-.22)).normalize();a.addScaledVector(d,.11*z*m);F.tuft(a,(i%3?.052:.070)*z*m,(i%3?.19:.29)*z*m,1,i+s*20,d)}
  for(const s of[1,-1]){o.limb(s,.55,a);F.spot(a,.55*m,F.WARM,0,.20*h)}
  /* two bands of fire wind themselves round the arrow, tighter and tighter towards its point */
  if(o.len)for(let j=0;j<2;j++){const N=12;for(let i=0;i<=N;i++){const u=i/N,q=u*9-t*13+j*PI,r=mix(.085,.018,u)*m*h;b.copy(o.tail).addScaledVector(o.dir,o.len*mix(.18,1.02,u)).addScaledVector(o.side,cos(q)*r).addScaledVector(o.top,sin(q)*r);if(i)F.ribbon(c,b,.016*m*h,.016*m*h,(i-1)/N,u,.95,.95,j);c.copy(b)}}
  /* embers come from all sides and are drawn into the point */
  for(let i=some(95*h,dt);i--;){const q=rnd(0,6.283),r=rnd(.55,1.25)*(fp?.55:1),k=rnd(.24,.40);a.copy(o.tip).addScaledVector(o.side,cos(q)*r).addScaledVector(o.top,sin(q)*r).addScaledVector(o.dir,rnd(-.7,.25)*(fp?.2:1));b.copy(o.tip).sub(a).divideScalar(k);/* they turn round it on their way */b.addScaledVector(o.side,-sin(q)*r*1.6).addScaledVector(o.top,cos(q)*r*1.6);F.spark(a.x,a.y,a.z,b.x,b.y,b.z,{d:k,g:0,r:.1,wob:0,s:rnd(.012,.022)*(fp?.6:1),l:3.4,c:Math.random()<.5?F.HOT:F.WARM})}
  /* the light at the point, and the moment when the shot is ready */
  const p=.5+.5*sin(t*22);F.spot(o.tip,(.22+.10*h+.04*p)*m*(.4+h),F.HOT,0,.50*h);F.spot(o.tip,.70*h*m,F.WARM,0,.16*h);
  if(h>.985&&!was){was=true;F.burst(o.tip,calm?6:26,fp?1.6:3.4,null,0,{s:.02,d:.5});F.spark(o.tip.x,o.tip.y,o.tip.z,0,0,0,{k:0,s:fp?.5:1.5,d:.34,c:F.HOT,g:0,wob:0});o.ready?.()}
  /* sparks rise from the fire in his skin */
  if(o.arm)for(let i=some(24*h,dt);i--;){const j=Math.random()*(o.arm.length-1),k=j|0;a.copy(o.arm[k]).lerp(o.arm[k+1],j-k);F.spark(a.x+rnd(-.05,.05),a.y+.04,a.z+rnd(-.05,.05),rnd(-.3,.3),rnd(.5,1.3),rnd(-.3,.3),{d:rnd(.35,.7),s:.012,c:F.HOT})}
  /* and his eyes leave a trace of fire */
  if(o.eyes&&!fp)for(const e of o.eyes){F.spot(e.p,.085*h,F.HOT,0,.8*h);a.copy(e.p);for(let j=1;j<=3;j++){b.copy(e.p).addScaledVector(e.d,j*.052*h).addScaledVector(up,.012*j*j*h+.008*sin(t*17+j));F.ribbon(a,b,.013*h*(1-(j-1)/3.4),.013*h*(1-j/3.4),(j-1)/3,j/3,.96,.9,j);a.copy(b)}}
 }
 if(h<.6)was=false;
 /* the ground answers: tongues of flame that wander round his feet, and warm light */
 if(lit>.03&&!fp){const y=P.y+.03;glowOn(P.x,y,P.z,1.9*lit,.55*lit);TONGUES.forEach((q,i)=>{const g=ss(.0,.5,lit-i*.016);if(g<.03)return;const w=q.a+t*(.55+.12*(i%3))*(i%2?1:-1),r=q.r*(1.12-.12*lit),z=g*q.h*(.72+.34*sin(t*(7+i%3)+i*2.7));/* their feet are below the ground, so that they grow out of it */a.set(P.x+cos(w)*r,y+.13*z,P.z+sin(w)*r);d.set(-cos(w)*.30-sin(w)*.2*(i%2?1:-1),1,-sin(w)*.30+cos(w)*.2*(i%2?1:-1)).normalize();F.tuft(a,.125*z,.36*z,1,i,d)});
  for(let i=some(30*lit,dt);i--;){const q=rnd(0,6.283),r=rnd(.2,1);F.spark(P.x+cos(q)*r,y,P.z+sin(q)*r,-sin(q)*1.1,rnd(1,2.8),cos(q)*1.1,{d:rnd(.5,1),s:rnd(.012,.02),c:Math.random()<.4?F.HOT:F.WARM})}}};

/* he lets go: a flash, flames to both sides, and the pressure sweeps the ground behind him. h: how far it was charged */
export const release=(p,f,h,fp)=>{const m=fp?.4:1;F.spark(p.x,p.y,p.z,0,0,0,{k:0,s:(.9+1.3*h)*m,d:.22,c:F.HOT,g:0,wob:0});F.burst(p,(calm?6:16+22*h)|0,2.4*m,f,(6+7*h)*m,{s:.018*m+.004,l:5});R.crossVectors(up,f).normalize();
 if(h>.3&&!fp){for(let i=0;i<10;i++){const s=i%2?1:-1,q=rnd(.3,1);F.spark(p.x,p.y+rnd(-.3,.3),p.z,R.x*s*q*3-f.x*2,rnd(-.6,1.2),R.z*s*q*3-f.z*2,{k:3,s:rnd(.10,.2)*h,d:rnd(.2,.4),g:-1,r:4})}
  if(P.gr)for(let i=0;i<14;i++){const q=i/14*6.283+rnd(-.2,.2);F.spark(P.x+cos(q)*.4,P.y+.05,P.z+sin(q)*.4,cos(q)*4.4*h,rnd(.1,.6),sin(q)*4.4*h,{k:3,s:rnd(.09,.17),d:rnd(.25,.45),g:-1,r:4.5})}}};

/* the charged arrow in the air: the phoenix opens its wings and grows, and what it flew through goes on burning for a moment */
export const flight=(o,dt)=>{const k=ss(.55,.95,o.hot);if(k<=0)return;const l=o.p.distanceTo(o.from);phoenix(a0.copy(o.p).addScaledVector(o.d,-.5),o.d,min(2.6,.35+l*.105)*k,1,.55+.35*sin(o.t*16),o.pow);
 if(calm)return;const step=.85;while(o.left+step<l-1.2){o.left+=step;const q=o.from;F.spark(q.x+o.d.x*o.left+rnd(-.12,.12),o.p.y-o.d.y*(l-o.left)+rnd(-.10,.14),q.z+o.d.z*o.left+rnd(-.12,.12),rnd(-.3,.3),rnd(.1,.6),rnd(-.3,.3),{k:3,s:min(.24,.05+o.left*.03)*rnd(.7,1.2),d:rnd(.28,.55),g:-.6,r:1})}};
const a0=V(0,0,0);

/* where it strikes: a pillar of fire, and the phoenix climbs out of it */
const RISE=Array.from({length:3},()=>({t:9,p:V(0,0,0),f:V(0,1,0),s:1,top:V(0,0,1)}));let nr=0;
export const strike=(p,d_,h)=>{const n=RISE[nr++%RISE.length],far=cam.position.distanceTo(p),m=min(1,.12+far*.11);n.t=0;n.p.copy(p);n.s=3.1*m*(.6+.4*h);n.top.copy(cam.position).sub(p).setY(0).normalize();
 F.spark(p.x,p.y,p.z,0,0,0,{k:0,s:4.2*m,d:.42,c:F.HOT,g:0,wob:0});F.burst(p,calm?12:46,6.5*m,up,3,{g:5,s:.024,d:.9});
 for(let i=0;i<20;i++){const q=rnd(0,6.283),r=rnd(0,.7)*m;F.spark(p.x+cos(q)*r-d_.x*.3,p.y+rnd(-.2,.3),p.z+sin(q)*r-d_.z*.3,cos(q)*rnd(.4,2)*m,rnd(1.5,6)*m,sin(q)*rnd(.4,2)*m,{k:3,s:rnd(.18,.42)*m,d:rnd(.4,.95),g:-1.5,r:2.2})}};
const rising=dt=>{for(const n of RISE){if(n.t>1.5)continue;n.t+=dt;const u=n.t/1.5,k=ss(0,.12,u)*(1-ss(.55,1,u)*.75),s=n.s*ss(0,.45,u);if(u>=1)continue;a0.copy(n.p).addScaledVector(up,.5*n.s*u+3.6*n.s*u*u);phoenix(a0,n.f,s,k,.30+.35*sin(n.t*6),3,n.top,1);for(let i=some(40*(1-u),dt);i--;)F.spark(a0.x+rnd(-1,1)*s*.7,a0.y+rnd(-.4,.2)*s,a0.z+rnd(-1,1)*s*.3,rnd(-.6,.6),rnd(-.8,.6),rnd(-.6,.6),{d:rnd(.4,.9),s:.018,g:.6})}};

/* ---- the small fires. feet: both ankles in the world, hand: his open palm, k: how far it is open ---- */
const step=[1,1];let fall=0,wet=false;
export const everyday=(dt,feet,palm,k)=>{rising(dt);
 if(!P.gr)fall=min(fall,P.vy);else if(fall<-4.5){const h=min(1,(-fall-3)/14);if(!P.swim&&!wet){glow=.9*h+.2;const n=8+10*h|0;for(let i=0;i<n;i++){const q=i/n*6.283;F.spark(P.x+cos(q)*.3,P.y+.05,P.z+sin(q)*.3,cos(q)*(2+4*h),rnd(.1,.5),sin(q)*(2+4*h),{k:3,s:rnd(.08,.13)+.09*h,d:rnd(.25,.5),g:-1,r:4.2})}F.burst(b.set(P.x,P.y+.1,P.z),8+14*h|0,2+2*h,up,2)}fall=0}else fall=0;
 wet=P.swim;if(glow>.02){glow*=Math.exp(-dt*5);if(!ST.FPV)glowOn(P.x,P.y+.03,P.z,1.6,glow*.7)}
 /* a footprint that burns for a moment */
 feet.forEach((f,i)=>{const y=f.y-P.y,on=y<.17;if(on&&!step[i]&&P.gr&&!P.swim&&P.v>6.5&&!ST.FPV&&!P.act){for(let j=0;j<(calm?1:3);j++)F.spark(f.x+rnd(-.07,.07),P.y+.05,f.z+rnd(-.07,.07),0,.12,0,{k:3,s:rnd(.07,.12),d:rnd(.35,.6),g:0,r:1,wob:.2});if(!calm)F.burst(b.set(f.x,P.y+.05,f.z),4,.8,up,1.6)}step[i]=y<.22?on||step[i]:0});
 if(k>.02&&!ST.FPV){/* the flame in his palm, and the little bird that flies circles over it */const t=ST.time;a0.copy(palm).y+=.07*k;F.tuft(a0,.055*k,.12*k,1,1);F.tuft(a0,.032*k,.075*k,1,2);F.spot(palm,.34*k,F.WARM,0,.45*k);const q=t*2.6,r=.13*k;fw.set(-sin(q),.10*cos(t*1.7),cos(q)).normalize();a0.set(palm.x+cos(q)*r,palm.y+(.27+.03*sin(t*1.7))*k,palm.z+sin(q)*r);phoenix(a0,fw,.15*ss(.25,1,k),min(1,k*1.4),.75*sin(t*10),1);for(let i=some(9*k,dt);i--;)F.spark(a0.x,a0.y,a0.z,rnd(-.1,.1),rnd(-.3,.1),rnd(-.1,.1),{d:rnd(.3,.6),s:.008,g:.4})}};
let glow=0;export const clear=()=>{for(const n of RISE)n.t=9;glow=lit=fall=0;was=false};
