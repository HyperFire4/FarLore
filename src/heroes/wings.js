/* Steel raven wings, folded away on his back until he glides. Each wing has an upper arm, a forearm and a hand of steel with brass joints,
   and three rows of metal feathers. The feathers and the beams are drawn as copies of two shapes, so both wings cost four draw calls.
   Measures are centimetres on the skeleton: x to his left, y towards his head, z out of his chest. When he lies on the air, -z is up. */
import * as T from 'three';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,mix,ss,V,calm} from '../world/palette.js';
import {inkM} from '../world/ink.js';
import {HS,bi,BP,BQ} from '../world/hero.js';
import {MP,MQ} from '../world/animation.js';

const D=PI/180,C=c=>new T.Color(c);
const paintOn=(g,c)=>{const n=g.attributes.position.count,k=C(c),a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g};
const done=g=>{const n=g.attributes.position.count;g.setAttribute('kind',new T.BufferAttribute(new Float32Array(n),1));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2).fill(-10),2));return g};
/* the ink line is a shell round the same shape, without colours and with soft corners */
const shell=g=>{const h=new T.BufferGeometry();h.setAttribute('position',g.attributes.position.clone());const m=mergeVertices(h,1e-3);m.computeVertexNormals();return m};

/* one feather, 1 long (x), 1 wide (y) and 1 thick (z): dark steel with a bright edge, a rib down the middle and a slanted tip */
const FEATHER=(()=>{const st=[[0,.10],[.10,.17],[.26,.42],[.55,.5],[.80,.47],[.92,.33],[1,.04]],p=[],c=[],put=(col,...q)=>{for(const v of q){p.push(...v);c.push(col.r,col.g,col.b)}};
  const quad=(col,a,b,e,f)=>put(col,a,b,e,a,e,f),IN=C('#39415a'),IN2=C('#454e69'),EDGE=C('#9aa7bd'),RIB=C('#c08a35'),UND=C('#6d7a99');
  for(let i=0;i<st.length-1;i++){const[x0,w0]=st[i],[x1,w1]=st[i+1];for(const s of[1,-1]){const at=(x,w,k)=>[x,s*w*k,k<.1?-.5:k>.9?0:-.28],q=(col,a,b,e,f)=>s>0?quad(col,a,b,e,f):quad(col,a,f,e,b);
      q(i<2?RIB:s>0?IN2:IN,at(x0,w0,0),at(x0,w0,.7),at(x1,w1,.7),at(x1,w1,0));q(i<1?RIB:EDGE,at(x0,w0,.7),at(x0,w0,1),at(x1,w1,1),at(x1,w1,.7));
      q(UND,[x0,0,.3],[x1,0,.3],[x1,s*w1,0],[x0,s*w0,0])}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return done(g)})();
/* one beam, 56 long: two rails of steel, a piston between them and a brass joint at the root */
const BEAM=(()=>{const L=[],bar=(x0,x1,y,z,r0,r1,col,n=6)=>L.push(paintOn(new T.CylinderGeometry(r1,r0,x1-x0,n).rotateZ(-PI/2).translate((x0+x1)/2,y,z).toNonIndexed(),col)),disc=(x,r,h,col,n=12)=>L.push(paintOn(new T.CylinderGeometry(r,r,h,n).rotateX(PI/2).translate(x,0,0).toNonIndexed(),col));
  bar(3,54,1.9,0,1.7,1.2,'#7d8898');bar(3,54,-1.7,0,1.4,1,'#565f70');bar(8,30,.1,-1.5,1.5,1.5,'#b07a2c',7);bar(28,50,.1,-1.5,.75,.75,'#a3adbb');
  disc(0,5.2,3.4,'#d3953a');disc(0,3.2,5.2,'#93601f');disc(0,1.5,6.4,'#a3adbb',6);for(const g of L){delete g.attributes.uv;g.computeVertexNormals()}return done(mergeGeometries(L))})();

/* the plan of one wing. seg: which part carries it, t: how far out on it, len, wid, a: where it points when spread (degrees from straight
   out, minus is towards his feet), z: which layer it lies in, tip: how far out in the wing, for the wave that runs through it */
const PLAN=[],row=(seg,n,t0,t1,l,w,a0,a1,z,pw=1)=>{for(let i=0;i<n;i++){const u=n>1?i/(n-1):0;PLAN.push({seg,t:mix(t0,t1,u),len:l(u),wid:w,a:mix(a0,a1,u**pw),z:z-i*.16,tip:(seg+u)/3})}};
row(0,4,.22,.94,u=>mix(56,70,u),15,-93,-91,.9);
row(1,8,.04,.98,u=>mix(76,92,u),15.5,-91,-80,.9);
row(2,9,.08,1,u=>mix(100,132,sin(u*2.3)),13.5,-74,-12,.9,1.1);
row(0,4,.12,.95,u=>mix(32,38,u),14,-93,-90,-1.3);row(1,7,.03,.97,u=>mix(42,48,u),14.5,-90,-79,-1.3);row(2,7,.06,1,u=>mix(50,58,u),13,-73,-16,-1.3,1.1);
row(0,3,.2,.9,()=>19,12,-92,-90,-3.2);row(1,6,.05,.95,()=>23,12.5,-88,-78,-3.2);row(2,5,.05,.95,()=>25,12,-70,-24,-3.2);
/* dive: shut like a falcon's, elbow by the hip, wrist by the shoulder, and the long feathers straight back */
const SEG=[{l:54,on:34,off:-104,dive:-79},{l:62,on:4,off:74,dive:76},{l:50,on:-14,off:-98,dive:-85}],NF=PLAN.length*2,NB=6,FAR=PLAN[20];
/* the lids of the case on his back: three steel feathers on each side, one over the other. a: shut, b: open */
const LID=[{l:21.5,w:7.6,a:-88,b:-50,z:0},{l:17,w:7,a:-85,b:-28,z:-1},{l:12.5,w:6.2,a:-81,b:-4,z:-2}],NL=LID.length*2;
export const CASE={x:7.4,y:136.5,z:-17.4};

const mesh=(g,m,n)=>{const o=new T.InstancedMesh(g,m,n);o.frustumCulled=false;o.visible=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);return o};
export const makeWings=paint=>{const f=mesh(FEATHER,paint,NF+NL),fi=mesh(shell(FEATHER),inkM,NF+NL),b=mesh(BEAM,paint,NB),bi_=mesh(shell(BEAM),inkM,NB);fi.instanceMatrix=f.instanceMatrix;bi_.instanceMatrix=b.instanceMatrix;f.castShadow=b.castShadow=true;return[f,fi,b,bi_]};

/* how it moves. o: how far open, root to tip one after the other. flap: how hard he beats, ph: where in the beat he is */
export const W={o:[0,0,0],v:0,flap:0,ph:0,phi:0,sweep:0,bank:0,flare:0,eye:0,dive:0,was:false,/* opened while he stands, for a fight */show:false};
const SP=bi('Spine2'),B=new T.Matrix4(),M=new T.Matrix4(),R=new T.Matrix4(),q=new T.Quaternion(),q2=new T.Quaternion(),qz=new T.Quaternion(),qx=new T.Quaternion(),p=V(0,0,0),at=V(0,0,0),dir=V(0,0,0),sc=V(1,1,1),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
export const resetWings=()=>{W.o.fill(0);W.v=W.flap=W.dive=0;W.was=W.show=false};
const put=(m,k)=>m.setMatrixAt(k,M.premultiply(B)),grow=o=>mix(.10,1,ss(-.05,.6,o));/* folded up they are small enough for the case */
/* where the tips are, for the trails in the air */export const TIP=[V(0,0,0),V(0,0,0)];
/* air: seconds until he touches down */
export const moveWings=(parts,dt,air)=>{const on=P.gl||W.show?1:0,O=W.o,h=min(dt,.04);
  if(on&&!W.was){W.flap=1.25;W.ph=PI*.62}W.was=!!on;
  /* they snap open with a spring that swings a little too far, and close without one */
  const w=on?13:10.5,z=on?.52:1;W.v+=((on-O[0])*w*w-2*z*w*W.v)*h;O[0]+=W.v*h;O[1]+=(O[0]-O[1])*(1-Math.exp(-h*(on?19:22)));O[2]+=(O[1]-O[2])*(1-Math.exp(-h*(on?17:26)));
  const[f,fi,b,bk]=parts,vis=O[0]>.03||O[2]>.03;b.visible=bk.visible=vis;f.visible=fi.visible=vis||!ST.FPV;f.count=fi.count=vis?NF+NL:NL;
  /* the frame of his back, in the world */
  q.copy(BQ[SP]).invert().premultiply(MQ[SP]);B.makeRotationY(P.a).setPosition(P.x,P.y,P.z).scale(sc.setScalar(HS));B.multiply(M.compose(MP[SP],q,sc.setScalar(1))).multiply(R.makeTranslation(-BP[SP].x,-BP[SP].y,-BP[SP].z));
  /* the lids open before the wings come, and shut behind them */
  const lid=ss(0,.5,on?W.lid=min(1.2,(W.lid||0)+h*7):W.lid=vis?max(.35,O[0]):max(0,(W.lid||0)-h*4));let n=0,m=0;
  for(const s of[1,-1])for(const g of LID){const a=mix(g.a,g.b,lid)*D;q2.setFromAxisAngle(Z,s>0?a:PI-a).multiply(qx.setFromAxisAngle(Y,.04+.10*lid));M.compose(p.set(s*(3.3+lid*1.6),141.2,-21.6+g.z*.7),q2,sc.set(g.l,g.w,2.2));put(f,n++)}
  f.instanceMatrix.needsUpdate=true;if(!vis)return;
  const e=(k,t,r)=>W[k]+=(t-W[k])*(1-Math.exp(-dt*r)),sp=P.v;
  /* slow or climbing he beats his wings, at speed he holds them still, and in a dive he draws them in */
  e('flare',on?(1-ss(.22,.55,air))*(P.dive?0:ss(-17,-11,P.vy)):0,7);e('dive',on&&P.dive?1:0,P.dive?6.5:5.5);e('flap',on&&P.gl&&!P.dive?max(sp<10.4?ss(10.4,8.4,sp):0,ss(-.2,1.2,P.vy)*.8*(1-(P.held||0)*.75),W.flare*.7):0,on?1.7:6);e('sweep',P.dive?1:ss(14.5,22,sp),3);e('bank',ST.turnV,6);e('eye',ST.FPV?1:0,8);/* through his own eyes they reach forward, so that their tips are in view */
  const down=sin(W.ph)<0;W.ph+=dt*(down?8.4:6.2)*(.55+.45*min(1,W.flap));/* down is quick, up is slow */
  const A=min(1.2,W.flap),beat=cos(W.ph),up=max(0,sin(W.ph))*A,t=calm?0:ST.time,soar=(sin(t*1.25)*.028+sin(t*2.9+1)*.014)*(1-min(1,A));
  const V_=ss(0,1,W.dive),spread=1-V_;/* 1: shut for the dive */
  for(const s of[1,-1]){const inner=max(0,W.bank*-s),outer=max(0,W.bank*s);/* the wing on the inside of a curve dips and shortens */
    const root=[],ang=[],phi=[];const eye=W.eye*spread;at.set(s*(CASE.x+eye*74),CASE.y+eye*84,CASE.z+eye*32);let ph=0;
    for(let i=0;i<3;i++){const S=SEG[i],o=O[i],fold=min(1,o);
      ph+=((i?.02:.16)+beat*A*[.52,.26,.30][i]*(i?1:1)-(i?up*.10*i:0)+soar*(1+i)+inner*-.10+outer*.05+W.sweep*(i?-.02:-.05)+W.flare*.10)*fold*mix(1,.12,V_)+(i?0:.10*V_);
      /* at the way up the hand folds a little, or the air would push him down again */
      const a=mix(S.off,mix(S.on+W.sweep*[-20,-26,-34][i]+(i===0?7:i===1?-5:-20)*up-inner*[8,12,18][i]+W.flare*[8,6,10][i]+eye*[26,34,48][i]*(1-W.sweep*.35),S.dive,V_),o)*D;
      ang.push(a);phi.push(ph);root.push(at.clone());
      q.setFromAxisAngle(Y,ph*s);dir.set(cos(a)*s,sin(a),0).applyQuaternion(q);const L=S.l*grow(o);
      qz.setFromAxisAngle(Z,s>0?a:PI-a);b.setMatrixAt(m++,M.compose(at,q2.copy(q).multiply(qz),sc.set(L/56,mix(.3,1,fold),mix(.3,1,fold))).premultiply(B));at.addScaledVector(dir,L);at.z-=2.6*V_*fold}
    for(const g of PLAN){const i=g.seg,o=O[i],fold=max(0,min(1,o)),S=SEG[i];q.setFromAxisAngle(Y,phi[i]*s);
      p.set(cos(ang[i])*s,sin(ang[i]),0).multiplyScalar(S.l*grow(o)*g.t);p.z=g.z*mix(.35,1,fold);p.applyQuaternion(q).add(root[i]);
      /* the fan closes towards the tail in a dive. The long ones tremble at speed and bend up under his weight */
      const tr=calm?0:sin(t*(23+g.tip*9)+g.t*9+i*2)*g.tip*g.tip*ss(12,22,sp)*1.4,a=(mix(-94,mix(g.a*(1-W.sweep*.12)-W.sweep*mix(4,24,g.tip)+eye*g.tip*g.tip*52*(1-W.sweep*.35)-inner*g.tip*12+up*g.tip*-10,-93+g.tip*7,V_),o)+tr)*D;
      const bend=(.05+.10*g.tip*(1-A*.4)-beat*A*.22*g.tip+(i===2?.05:0))*fold*mix(1,.15,V_);
      qz.setFromAxisAngle(Z,s>0?a:PI-a);qx.setFromAxisAngle(Y,bend);q2.copy(q).multiply(qz).multiply(qx).multiply(qx.setFromAxisAngle(X,s*(.10-.35*up*g.tip)));
      if(g===FAR)TIP[s>0?0:1].set(1,0,0);f.setMatrixAt(n++,M.compose(p,q2,sc.set(g.len*grow(o)*mix(.6,1,fold),g.wid*mix(.22,1,fold),1.5)).premultiply(B));if(g===FAR)TIP[s>0?0:1].applyMatrix4(M)}}
  f.instanceMatrix.needsUpdate=b.instanceMatrix.needsUpdate=true};

/* his body on the wings: how far he leans forward. In a dive he points down, but never
   so far that the view from behind and above would show his soles instead of his back and wings */
export const pitch=()=>mix(mix(mix(1.27,1.5,W.sweep)-ss(10.5,8,P.v)*.30,.18,W.flare),1.55+(ST.FPV?.8:max(.28,min(P.da||1,ST.pitch-.37))),ss(0,1,W.dive));
/* how far he bends his neck back to see where he goes, for each of its two joints */
export const neck=g=>g*mix(mix(.55,.12,W.flare),.20,W.dive);
/* his arms, as seen from his chest: out of the way of the wings, along his sides, spread to brake, pressed to him in a dive.
   s: 1 the right one, k: 0 upper arm, 1 forearm, 2 hand */
const ARMS=[[[.40,-.90,.14],[.20,-.93,.30],[.10,-.95,.28]],[[.74,-.62,.26],[.66,-.60,.45],[.6,-.7,.35]],[[.24,-.96,.12],[.02,-.98,.16],[-.02,-.99,.12]]];
export const arm=(s,k,o)=>{const b=cos(W.ph)*min(1,W.flap)*.06,[g,f,d]=ARMS;o.set(...[0,1,2].map(i=>mix(mix(g[k][i],f[k][i],W.flare),d[k][i],W.dive)));o.x+=b;o.z-=b;o.x*=s?-1:1;return o.normalize()};
