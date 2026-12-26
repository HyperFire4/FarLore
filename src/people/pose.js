/* How the townspeople move. Every movement is worked out once, frame by frame, and written into a small picture that the graphics card reads.
   So a hundred people walking cost the computer hardly more than a hundred people standing still.
   Walking, running, standing and sitting are the hero's own Mixamo clips. Gestures and work are added on top by bending the arms. */
import * as T from 'three';
import {PI,sin,cos,min,max,atan2,ss,V} from '../world/palette.js';
import {AN,HS,bi,BP,BQ,PAR,NM} from '../world/hero.js';

const Q=()=>new T.Quaternion(),TAU=PI*2,X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),ax=(v,a)=>Q().setFromAxisAngle(v,a);
/* the bones that are kept, then twelve that carry skirts and coats (six directions, thigh and shin), then one for whatever is held */
const BODY=['Hips','Spine','Spine1','Spine2','Neck','Head',...['Left','Right'].flatMap(s=>['Shoulder','Arm','ForeArm','Hand','UpLeg','Leg','Foot','ToeBase'].map(n=>s+n))];
export const BONE=Object.fromEntries(BODY.map((n,i)=>[n,i]));export const SKIRT=BODY.length,PROP=SKIRT+12,NB=PROP+1;
export const DIRS=[0,1,2,3,4,5].map(i=>(i+.5)*PI/3),WAIST=97,KNEE=52;

/* ---- one pose: turns of all bones, and where the hips are ---- */
const LOC=AN.bones.map((b,i)=>new T.Quaternion(...b.q)),OFF=AN.bones.map(b=>V(...b.t));OFF[bi('Neck')].y-=1;OFF[bi('Head')].y-=2.6;
const pose=()=>({q:LOC.map(q=>q.clone()),h:V(0,98,0),R:LOC.map(Q),P:LOC.map(()=>V(0,0,0)),prop:null});
const fk=p=>{for(let i=0;i<NM;i++){const a=PAR[i];if(a<0){p.R[i].copy(p.q[i]);p.P[i].copy(p.h)}else{p.R[i].copy(p.R[a]).multiply(p.q[i]);p.P[i].copy(OFF[i]).applyQuaternion(p.R[a]).add(p.P[a])}}return p};
const readClip=c=>{const s=atob(c.q),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return{...c,q:new Int16Array(u.buffer)}};
const MV=AN.moving,CL={};const clip=k=>CL[k]??=readClip(AN.clips[k]);
/* k: clip, f: frame, runs round */
const from=(k,f,o={})=>{const c=clip(k),p=pose(),n=c.n;f=((f%n)+n)%n;const a=Math.floor(f),b=(a+1)%n,t=f-a,A=Q(),B=Q();MV.forEach((i,m)=>{const x=(a*MV.length+m)*4,y=(b*MV.length+m)*4;A.set(c.q[x],c.q[x+1],c.q[x+2],c.q[x+3]).normalize();B.set(c.q[y],c.q[y+1],c.q[y+2],c.q[y+3]).normalize();p.q[i].copy(A.slerp(B,t))});p.h.set(c.h[a*3]*(1-t)+c.h[b*3]*t,c.h[a*3+1]*(1-t)+c.h[b*3+1]*t,o.z?c.h[a*3+2]*(1-t)+c.h[b*3+2]*t:0);return fk(p)};
/* turn a bone, and all that hangs on it, by a turn given in the room */
const twist=(p,n,q)=>{const i=bi(n),a=PAR[i];if(a<0)p.q[i].premultiply(q);else p.q[i].premultiply(p.R[a].clone().invert().multiply(q).multiply(p.R[a]));return fk(p)};
/* bring a hand to a point. pole: where the elbow points. fingers, palm: which way the hand looks */
const arm=(p,s,t,pole,fingers,palm,k=1)=>{const S=s>0?'Left':'Right',a=p.P[bi(S+'Arm')].clone(),b=p.P[bi(S+'ForeArm')].clone(),e=p.P[bi(S+'Hand')].clone();if(k<1)t=e.clone().lerp(t,k);const l1=b.distanceTo(a),l2=e.distanceTo(b),d3=t.clone().sub(a),d=min(l1+l2-.6,max(9,d3.length()));d3.normalize();const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(max(0,l1*l1-x*x)),pl=pole.clone();
 if(k<1){const n=b.clone().sub(a);n.addScaledVector(d3,-n.dot(d3)).normalize();pl.normalize().lerp(n,1-k)}pl.addScaledVector(d3,-pl.dot(d3)).normalize();const nb=a.clone().addScaledVector(d3,x).addScaledVector(pl,h);
 twist(p,S+'Arm',Q().setFromUnitVectors(b.sub(a).normalize(),nb.sub(a).normalize()));const b2=p.P[bi(S+'ForeArm')],e2=p.P[bi(S+'Hand')];twist(p,S+'ForeArm',Q().setFromUnitVectors(e2.clone().sub(b2).normalize(),a.addScaledVector(d3,d).sub(b2).normalize()));
 if(fingers){const f=fingers.clone().normalize(),n=palm.clone().addScaledVector(f,-palm.dot(f)).normalize(),u=f.clone().cross(n),m=new T.Matrix4().makeBasis(f,n,u),b0=new T.Matrix4().makeBasis(V(s,0,0),V(0,-1,0),V(s,0,0).cross(V(0,-1,0))),i=bi(S+'Hand'),w=Q().setFromRotationMatrix(m.multiply(b0.transpose())).multiply(BQ[i]),q=p.R[i].clone().slerp(w,k);p.q[i].copy(p.R[PAR[i]].clone().invert().multiply(q));fk(p)}return p};
const at=(p,n)=>p.P[bi(n)],v=(p,x,y,z)=>{/* a point in front of the chest, that moves with it */const c=at(p,'Spine2');return V(c.x+x,c.y+y,c.z+z)};
const hold=(p,pos,q=Q())=>{p.prop={p:pos.clone(),q:q.clone()};return p};

/* ---- the movements. n frames at fps a second. f runs from 0 to 1 over the whole ---- */
const wv=(f,n,o=0)=>sin((f*n+o)*TAU),idle=f=>from('idle',f*clip('idle').n);
const elbowIn=s=>V(s*.55,-1,-.35),elbowOut=s=>V(s*1,-.55,-.4);
/* a hand that tells a story: rises, opens, sinks again */
const tell=(p,s,f,n,o)=>{const e=.5+.5*wv(f,n,o),b=wv(f,n*2,o+.2);return arm(p,s,v(p,s*(19+5*e),-24+17*e+2*b,25+4*e),elbowIn(s),V(s*(.1+.55*e),.45,1),V(-s*.7,.55+.5*e,.2))};
const basket=p=>{const e=at(p,'LeftForeArm'),h=at(p,'LeftHand');return hold(p,e.clone().lerp(h,.45),ax(X,0))};
const bent=p=>arm(p,1,v(p,17,-13,22),V(.7,-1,-.5),V(-.55,.15,1),V(-1,-.3,-.3));
const crate=p=>{const c=v(p,0,-22,27);for(const s of[1,-1])arm(p,s,V(c.x+s*17.5,c.y-6,c.z-2),elbowOut(s),V(-s*.25,.1,1),V(-s,.55,0));return hold(p,c)};
const lean=(p,a,n='Spine')=>twist(p,n,ax(X,a));
export const MOVES={
 walk:{n:42,fps:30,f:f=>from('walk',f*42),stride:clip('walk').speed*HS},
 run:{n:26,fps:30,f:f=>from('run',f*26),stride:clip('run').speed*HS},
 idle:{n:113,fps:15,f:idle},
 talk:{n:96,fps:15,f:f=>{const p=lean(idle(f),.03+.03*wv(f,2));tell(p,-1,f,3,0);if(f>.45)arm(p,1,v(p,20,-20,24),elbowIn(1),V(.5,.4,1),V(-.6,.9,.1),ss(.45,.56,f)*(1-ss(.82,.96,f)));return twist(p,'Head',ax(X,.07*wv(f,5)))}},
 listen:{n:96,fps:15,f:f=>{/* arms folded, a nod now and then */const p=idle(f),b=wv(f,2)*.5;arm(p,1,v(p,-12,-17+b,17),V(1,-.8,.25),V(-1,.12,.1),V(0,-.5,-1));arm(p,-1,v(p,13,-12+b,18.5),V(-1,-.8,.25),V(1,.1,-.1),V(0,-.6,-1));return twist(p,'Head',ax(X,.16*max(0,wv(f,4))**2*ss(.1,.3,f)*(1-ss(.6,.8,f))))}},
 hips:{n:96,fps:15,f:f=>{/* hands on the hips */const p=idle(f);for(const s of[1,-1]){const h=at(p,'Hips');arm(p,s,V(h.x+s*17.5,h.y+7,h.z+2),V(s,-.1,-.75),V(-s*.5,-.55,.8),V(-s,.1,-.1))}return p}},
 wave:{n:60,fps:20,f:f=>{const p=idle(f),k=ss(0,.16,f)*(1-ss(.84,1,f)),w=wv(f,5);arm(p,-1,v(p,-29+6*w,24,12),V(-1,-.7,-.1),V(.42*w,1,.05),V(0,0,1),k);return twist(p,'Spine2',ax(Z,.03*k))}},
 bow:{n:45,fps:20,f:f=>{const p=idle(f),k=ss(0,.35,f)*(1-ss(.62,1,f));lean(p,.42*k);twist(p,'Neck',ax(X,.22*k));arm(p,-1,v(p,3,-9,16),V(-1,-.7,.1),V(1,.25,0),V(0,0,-1),k);return p}},
 startle:{n:30,fps:20,f:f=>{const p=idle(f),k=ss(0,.12,f)*(1-ss(.6,1,f));lean(p,-.20*k);for(const s of[1,-1])arm(p,s,v(p,s*19,1,24),elbowOut(s),V(s*.25,1,.1),V(0,0,1),k);return p}},
 sit:{n:clip('sitting').n,fps:10,f:f=>from('sitting',f*clip('sitting').n)},
 sweep:{n:54,fps:27,f:f=>{const w=wv(f,1),p=lean(idle(f),.20);twist(p,'Spine1',ax(Y,-.20*w));/* the broom swings from side to side in front of the feet */const foot=V(15*w-4,2.2+2.6*max(0,cos(f*TAU))*0+3*max(0,-cos(f*TAU)),56),top=V(-7-7*w,128,13),d=top.clone().sub(foot).normalize(),u=a=>foot.clone().addScaledVector(d,a);arm(p,1,u(80),elbowOut(1),V(-.8,-.1,.5),V(-.3,-.2,-1));arm(p,-1,u(112),elbowOut(-1),V(.8,.1,.4),V(.2,-.2,-1));return hold(p,foot,Q().setFromUnitVectors(Y,d))}},
 rest:{n:96,fps:15,f:f=>{/* a break, leaning on the broom */const p=idle(f),h=at(p,'Hips'),c=V(h.x+16,1.5,26),t=V(h.x+4,128,22),d=t.clone().sub(c).normalize(),u=a=>c.clone().addScaledVector(d,a);arm(p,1,u(108),elbowOut(1),V(-.9,.2,.5),V(-.2,-.5,-1));arm(p,-1,u(118),elbowOut(-1),V(.9,.1,.4),V(0,-1,-.4));return hold(p,c,Q().setFromUnitVectors(Y,d))}},
 walkB:{n:42,fps:30,f:f=>basket(bent(from('walk',f*42))),stride:clip('walk').speed*HS},
 idleB:{n:113,fps:15,f:f=>basket(bent(idle(f)))},
 waveB:{n:60,fps:20,f:f=>basket(bent(MOVES.wave.f(f)))},
 walkC:{n:42,fps:30,f:f=>crate(lean(from('walk',f*42),-.07)),stride:clip('walk').speed*HS},
 idleC:{n:113,fps:15,f:f=>crate(lean(idle(f),-.07))},
 hammer:{n:36,fps:30,f:f=>{/* up slowly, down fast */const u=f<.62?ss(0,.62,f):1-((f-.62)/.38<.35?((f-.62)/.38/.35)**2:1),p=lean(idle(0),.24-.16*u);arm(p,1,v(p,15,-31,35),elbowOut(1),V(-.3,-.2,1),V(-.6,-.8,0));const t=v(p,-15-6*u,-26+44*u,36-24*u);arm(p,-1,t,elbowOut(-1),V(.2,.55*u-.1,1),V(1,-.2,0));const h=at(p,'RightHand').clone(),d=V(.05,.25+1.0*u,1-1.1*u).normalize();return hold(p,h.addScaledVector(d,1).add(V(0,-2,5*(1-u))),Q().setFromUnitVectors(Y,d))}},
 lute:{n:60,fps:20,f:f=>{const p=idle(f*.53);twist(p,'Spine1',ax(Y,.10*wv(f,1)));twist(p,'Head',ax(Z,.10*wv(f,1,.1)));const c=v(p,-4,-20,18),d=V(.86,.42,.10).normalize(),u=a=>c.clone().addScaledVector(d,a);arm(p,1,u(47+4*wv(f,3)).add(V(0,-1,2)),V(.7,-1,-.2),V(-.4,.8,.5),V(-.2,.5,-1));arm(p,-1,c.clone().add(V(-3,3.2*wv(f,8),7.5)),V(-1,-.4,.1),V(1,-.45,-.05),V(0,0,-1));return hold(p,c,Q().setFromRotationMatrix(new T.Matrix4().makeBasis(d.clone().cross(Z).normalize(),d,d.clone().cross(Z).normalize().cross(d))))}},
 offer:{n:96,fps:15,f:f=>{/* a seller: one arm sweeps over the goods, then a hand to the mouth to call out */const p=lean(idle(f),.05),a=ss(.02,.14,f)*(1-ss(.40,.5,f)),b=ss(.55,.64,f)*(1-ss(.86,.97,f)),w=ss(.12,.40,f);if(a>0)arm(p,-1,v(p,-30+26*w,-14,34),elbowIn(-1),V(-.4+.5*w,.05,1),V(.2,1,0),a);if(b>0){const h=at(p,'Head');arm(p,1,V(h.x+10,h.y+3,h.z+15),V(1,-.8,.1),V(-.15,1,.2),V(-1,0,.1),b);lean(p,.06*b)}return p}},
};

/* ---- cloth over the legs: each of the six sides leans out far enough for the knee and the foot behind it ---- */
const skirts=p=>{const h=at(p,'Hips'),L=['Left','Right'].map(s=>[at(p,s+'Leg'),at(p,s+'Foot'),at(p,s+'ToeBase')]);return DIRS.map(a=>{const d=V(sin(a),0,cos(a)),o=V(h.x+d.x*11,h.y-1,h.z+d.z*9),reach=(q,r,o,l)=>max(0,min(1.45,atan2((q.x-o.x)*d.x+(q.z-o.z)*d.z+r,max(4,o.y-q.y))));
  const u=max(.05,...L.map(l=>reach(l[0],8.5,o))),n=WAIST-KNEE,k=V(o.x+d.x*sin(u)*n,o.y-cos(u)*n,o.z+d.z*sin(u)*n);const w=max(-.25,...L.map(l=>max(atan2((l[1].x-k.x)*d.x+(l[1].z-k.z)*d.z+9.5,max(8,k.y-l[1].y)),atan2((l[2].x-k.x)*d.x+(l[2].z-k.z)*d.z+3,max(8,k.y-l[2].y)))));return[u,min(w,u+.5)]})};
const REST=DIRS.map(()=>[.17,.17]);
/* write every movement into the picture. Gives where each begins */
export const bake=()=>{let rows=0;const M={};for(const k in MOVES){M[k]={...MOVES[k],row:rows};delete M[k].f;rows+=MOVES[k].n}
 const W=NB*3,A=new Float32Array(W*rows*4),m=new T.Matrix4(),b=new T.Matrix4(),iB=BODY.map(n=>new T.Matrix4().compose(BP[bi(n)],BQ[bi(n)],V(1,1,1)).invert()),one=V(1,1,1),big=V(1.13,1.13,1.13);
 const put=(r,i,m)=>{const e=m.elements,o=(r*W+i*3)*4;for(let j=0;j<3;j++){A[o+j*4]=e[j];A[o+j*4+1]=e[4+j];A[o+j*4+2]=e[8+j];A[o+j*4+3]=e[12+j]}};
 for(const k in MOVES){const o=MOVES[k],P=Array.from({length:o.n},(_,i)=>o.f(i/o.n)),SK=P.map(skirts);
  P.forEach((p,i)=>{const r=M[k].row+i;BODY.forEach((n,j)=>put(r,j,m.compose(p.P[bi(n)],p.R[bi(n)],n==='Head'?big:one).multiply(iB[j])));
   /* cloth is slow, so take the mean of a few frames */const S=REST.map((_,d)=>[0,1].map(j=>{let s=0;for(let e=-2;e<=2;e++)s+=SK[(i+e+o.n)%o.n][d][j];return s/5}));const h=at(p,'Hips');
   DIRS.forEach((a,d)=>{const t=V(cos(a),0,-sin(a)),n=WAIST-KNEE,D=V(sin(a),0,cos(a)),[u,w]=S[d],r0=.17,q=ax(t,-(u-r0)),o0=V(D.x*11,WAIST,D.z*9),o1=V(h.x+o0.x,h.y-1,h.z+o0.z);
    put(r,SKIRT+d,m.compose(o1,q,one).multiply(b.makeTranslation(-o0.x,-o0.y,-o0.z)));
    const k0=V(o0.x+D.x*sin(r0)*n,WAIST-cos(r0)*n,o0.z+D.z*sin(r0)*n),k1=k0.clone().applyMatrix4(m);put(r,SKIRT+6+d,m.compose(k1,ax(t,-(w-r0)),one).multiply(b.makeTranslation(-k0.x,-k0.y,-k0.z)))});
   if(p.prop)put(r,PROP,m.compose(p.prop.p,p.prop.q,one));else put(r,PROP,m.compose(at(p,'RightHand'),Q(),one))})}
 /* half the memory with half floats */const H=new Uint16Array(A.length);for(let i=0;i<A.length;i++)H[i]=T.DataUtils.toHalfFloat(A[i]);const t=new T.DataTexture(H,W,rows,T.RGBAFormat,T.HalfFloatType);t.needsUpdate=true;return{t,M,rows}};
