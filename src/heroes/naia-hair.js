/* Naia's long hair: seven locks that hang from the knot at the back of her head and follow one chain of points, with two strings of pearls in them.
   The chain is not free cloth: each part knows which way it wants to point, and turns there gently, so it flows and can never crumple */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,min,max,abs,mix,ss,V,now,calm} from '../world/palette.js';
import {ramp} from '../world/ink.js';
import {HS,bi,BP,BQ} from '../world/hero.js';
import {MP,MQ} from '../world/animation.js';
import {TAIL} from './naia-body.js';
const TAU=PI*2,N=14,SEG=6.5,K=6,HEAD=bi('Head'),
 /* where a lock lies beside the middle one (to her left, outwards), how thick, how long, how it winds */
 LOCK=[[0,0,4,1,0],[3.0,.3,3.0,.93,1.1],[-3.0,.3,3.0,.98,2.3],[1.5,2.3,2.8,.88,3.1],[-1.6,2.3,2.8,.84,4.4],[4.9,-.5,2.1,.78,5.2],[-4.9,-.5,2.1,.84,.6]],PEARLS=[[2.3,2.3,1.6,7.2,10],[-2.6,2.2,4.6,10.4,10]],
 NP=PEARLS.reduce((a,p)=>a+p[4],0),ball=new T.IcosahedronGeometry(1,0),bp=ball.attributes.position,BV=bp.count,VN=LOCK.length*N*K+NP*BV;
const geo=()=>{const g=new T.BufferGeometry();for(const k of['position','normal'])g.setAttribute(k,new T.BufferAttribute(new Float32Array(VN*3),3).setUsage(T.DynamicDrawUsage));const ix=[],c=new Float32Array(VN*3),a=new T.Color('#1d1f2b'),b=new T.Color('#3c4d6b'),o=new T.Color(),e=new T.Color('#2c3040');
 LOCK.forEach((l,j)=>{for(let i=0;i<N;i++)for(let k=0;k<K;k++){const v=(j*N+i)*K+k;o.copy(k===0||k===1&&j%2?e:a).lerp(b,ss(.45,1,i/(N-1))*.85).toArray(c,v*3);if(i<N-1){const w=(j*N+i)*K+(k+1)%K;ix.push(v,v+K,w,w,v+K,w+K)}}});
 const s=LOCK.length*N*K;o.set('#f8f1e6');for(let i=0;i<NP*BV;i++){o.toArray(c,(s+i)*3);ix.push(s+i)}g.setAttribute('color',new T.BufferAttribute(c,3));g.setIndex(ix);return g};
const hair=new T.Mesh(geo(),new T.MeshToonMaterial({vertexColors:true,gradientMap:ramp,side:T.DoubleSide})),edge=new T.Mesh(geo(),new T.MeshBasicMaterial({side:T.BackSide}));edge.material.color=now.ink;hair.frustumCulled=edge.frustumCulled=false;hair.castShadow=true;
export const hairParts=[hair,edge];
const C=Array.from({length:N},()=>({p:V(0,0,0),d:V(0,-1,0)})),F=Array.from({length:N},()=>({s:V(1,0,0),n:V(0,0,-1),p:V(0,0,0)}));
const o=V(0,0,0),t=V(0,0,0),n=V(0,0,0),s=V(0,0,0),d=V(0,0,0),x=V(0,0,0),wind=V(0,0,0),vel=V(0,0,0),old=V(0,0,0),q=new T.Quaternion();let on=false,spin=0,wasA=0;
/* how far out her back is, at a height: shoulders, waist, and the panel behind */
const back=y=>y>150?mix(13.5,8,ss(150,158,y)):y>122?mix(14.5,13.5,ss(122,150,y)):y>100?mix(16.5,14.5,ss(100,122,y)):mix(22,16.5,ss(70,100,y));
const turn=(v,a)=>{const S=sin(a),c=cos(a),X=v.x*c+v.z*S;v.z=v.z*c-v.x*S;v.x=X;return v};
export const resetHair=()=>{on=false};
export const moveHair=dt=>{if(dt<1e-3)return;q.copy(BQ[HEAD]).invert().premultiply(MQ[HEAD]);
 o.set(P.x,P.y,P.z).sub(old).divideScalar(dt);old.set(P.x,P.y,P.z);if(o.length()>60){o.set(0,0,0);on=false}vel.lerp(o,1-Math.exp(-dt*9));const sp=vel.length(),b=ss(1.2,9,sp),T0=calm?0:ST.time;
 {let a=atan(P.a-wasA)/dt;wasA=P.a;spin+=(max(-8,min(8,a))-spin)*(1-Math.exp(-dt*7))}
 wind.copy(vel).multiplyScalar(-1/max(sp,.01));wind.y+=mix(.05,-.28,P.gr?1:0);wind.normalize();turn(wind,-P.a);
 /* all in centimetres, as seen from her */x.copy(TAIL).sub(BP[HEAD]).multiplyScalar(1.1).applyQuaternion(q).add(MP[HEAD]);C[0].p.copy(x);
 n.set(0,.25,-1).applyQuaternion(q).normalize();
 for(let i=1;i<N;i++){const f=i/(N-1),c=C[i];/* out of the knot backwards, over, and down */t.set(0,-1,-.10);t.lerp(n,i<4?[0,.95,.62,.28][i]:0);const ph=T0*(1.9+b*7)-i*.62,am=(.045+.19*b)*(.3+f);t.lerp(wind,b*(.30+.48*min(1,i/4)));t.x+=sin(ph)*am-spin*.045*f;t.y+=cos(ph*.8+1)*am*.7*b;t.z-=sin(ph*.63)*am*.4;t.normalize();
  if(!on)c.d.copy(t);else c.d.lerp(t,1-Math.exp(-dt*(17-10*f))).normalize();c.p.copy(C[i-1].p).addScaledVector(c.d,SEG);
  /* never into her back */const z=MP[bi('Spine1')].z,lim=z-back(c.p.y)-2.6;if(abs(c.p.x)<24&&c.p.z>lim&&c.p.y<158&&c.p.y>60){c.p.z=lim;c.d.copy(c.p).sub(C[i-1].p).normalize();c.p.copy(C[i-1].p).addScaledVector(c.d,SEG)}if(P.gr&&c.p.y<6)c.p.y=6}on=true;
 for(let i=0;i<N;i++){const f=F[i];d.copy(C[min(N-1,i+1)].p).sub(C[max(0,i-1)].p).normalize();f.p.copy(C[i].p);f.s.set(1,0,0).addScaledVector(d,-d.x);if(f.s.lengthSq()<.05)f.s.copy(F[max(0,i-1)].s);f.s.normalize();f.n.crossVectors(f.s,d).normalize()}
 const A=hair.geometry.attributes.position,B=hair.geometry.attributes.normal,A2=edge.geometry.attributes.position,sa=sin(P.a),ca=cos(P.a),put=(i,p,m,w)=>{const wx=p.x*ca+p.z*sa,wz=p.z*ca-p.x*sa,mx=m.x*ca+m.z*sa,mz=m.z*ca-m.x*sa;A.setXYZ(i,P.x+wx*HS,P.y+p.y*HS,P.z+wz*HS);B.setXYZ(i,mx,m.y,mz);A2.setXYZ(i,P.x+(wx+mx*w)*HS,P.y+(p.y+m.y*w)*HS,P.z+(wz+mz*w)*HS)};
 const at=(i,a,b2,w,l,g)=>{/* a place beside the chain: i may lie between two points */const k=min(N-1.001,i),j=k|0,e=k-j,f=F[j],h=F[j+1],u=k/(N-1),open=mix(.35,1,ss(0,.22,u))*(1+.35*u),wv=sin(k*1.05+w-T0*(1+b*3))*(2.6*u+.9*ss(.1,.4,u)),s2=f.s,n2=f.n;g.copy(f.p).lerp(h.p,e).addScaledVector(s2,a*open+wv).addScaledVector(n2,b2*open+wv*.35*cos(w));return u};
 LOCK.forEach(([a,b2,r,len,w],j)=>{for(let i=0;i<N;i++){const k=i*len,u=at(k,a,b2,w,len,o);at(min(N-1.01,k+.5),a,b2,w,len,d);at(max(0,k-.5),a,b2,w,len,t);d.sub(t).normalize();s.set(1,0,0).addScaledVector(d,-d.x);if(s.lengthSq()<.05)s.copy(F[i].s);s.normalize();t.crossVectors(s,d).normalize();const e=i/(N-1),R=r*(.55+.75*sin(min(1,e*1.35+.12)*PI*.62))*(1-e**3.2)+.04;
  for(let m=0;m<K;m++){const g=m/K*TAU+.5,c=cos(g),z=sin(g);x.copy(o).addScaledVector(s,c*R*1.15).addScaledVector(t,z*R*.8);n.copy(s).multiplyScalar(c).addScaledVector(t,z).normalize();put((j*N+i)*K+m,x,n,.42)}}});
 let v=LOCK.length*N*K;for(const[a,b2,i0,i1,m]of PEARLS)for(let k=0;k<m;k++){at(mix(i0,i1,k/(m-1)),a*1.35,b2*1.8,a>0?3.1:4.4,1,o);for(let i=0;i<BV;i++){n.fromBufferAttribute(bp,i).normalize();x.copy(o).addScaledVector(n,.8);put(v++,x,n,.4)}}
 for(const m of[A,B,A2])m.needsUpdate=true};
const atan=a=>Math.atan2(sin(a),cos(a));
