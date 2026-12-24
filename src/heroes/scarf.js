/* A long scarf with two loose ends. Each end is a chain of points that trails behind him and is blown about when he is fast */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {sin,cos,min,max,ss,V,now,calm} from '../world/palette.js';
import {ramp,cam} from '../world/ink.js';
import {HS,bi,BP,BQ} from '../world/hero.js';
import {MP,MQ} from '../world/animation.js';

const N=9,ends=[{l:.115,w:.082,x:14.5,z:-20.5},{l:.085,w:.074,x:19,z:-22.5}].map((e,k)=>({...e,k,p:Array.from({length:N},()=>V(0,0,0)),d:Array.from({length:N},()=>V(0,-1,0)),s:V(1,0,0),on:false}));
const geo=()=>{const g=new T.BufferGeometry(),n=2*N*2;g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3),3));const ix=[];for(let e=0;e<2;e++)for(let i=0;i<N-1;i++){const a=e*N*2+i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(ix);return g};
const cloth=new T.Mesh(geo(),new T.MeshToonMaterial({color:'#b52a37',gradientMap:ramp,side:T.DoubleSide})),edge=new T.Mesh(geo(),new T.MeshBasicMaterial({side:T.DoubleSide}));edge.material.color=now.ink;edge.material.polygonOffset=true;edge.material.polygonOffsetFactor=2;edge.material.polygonOffsetUnits=2;
cloth.frustumCulled=edge.frustumCulled=false;cloth.castShadow=true;export const scarfParts=[cloth,edge];
const o=V(0,0,0),t=V(0,0,0),s=V(0,0,0),n=V(0,0,0),d=V(0,0,0),wind=V(0,0,0),rest=V(0,0,0),right=V(0,0,0),q=new T.Quaternion(),SP=bi('Spine2'),old=V(0,0,0),vel=V(0,0,0);
const world=v=>{const sa=sin(P.a),ca=cos(P.a),x=v.x*ca+v.z*sa;v.z=v.z*ca-v.x*sa;v.x=x;return v};
/* Each piece of cloth knows where it wants to point: along his back when he stands, away from the wind when he is fast, with a wave that runs
   down to the end. It turns there gently, the end later than the beginning, so the cloth flows and can never crumple */
let bl=0;export const moveScarf=dt=>{if(dt<1e-3)return;q.copy(BQ[SP]).invert().premultiply(MQ[SP]);
  o.set(P.x,P.y,P.z).sub(old).divideScalar(dt);old.set(P.x,P.y,P.z);if(o.length()>120){o.set(0,0,0);for(const e of ends)e.on=false}vel.lerp(o,1-Math.exp(-dt*9));const sp=vel.length(),b=ss(.8,8,sp),T0=calm?0:ST.time;bl=b;
  wind.copy(vel).multiplyScalar(-1/max(sp,.01));wind.y+=.12;wind.normalize();
  world(rest.set(0,-1,-.16).applyQuaternion(q));rest.y=min(rest.y,-.12);rest.normalize();world(right.set(1,0,0).applyQuaternion(q));
  for(const e of ends){world(o.set(e.x,150,e.z).sub(BP[SP]).applyQuaternion(q).add(MP[SP]));e.p[0].set(P.x+o.x*HS,P.y+o.y*HS,P.z+o.z*HS);
    for(let i=1;i<N;i++){const f=i/N,ph=T0*(2.2+b*9)-i*.85+e.k*2.1,am=(.05+.30*b)*(.35+f);
      /* past his hips the cloth hangs free */t.copy(rest);if(i>5)t.lerp(n.set(0,-1,0),.4);t.lerp(wind,b*.94);t.addScaledVector(right,sin(ph)*am+(e.k?-.05:.07)*(1-b));t.y+=cos(ph*.83+1)*am*.8*b;t.normalize();
      const g=e.d[i];if(!e.on)g.copy(t);else g.lerp(t,1-Math.exp(-dt*(15-9*f))).normalize();
      const p=e.p[i].copy(e.p[i-1]).addScaledVector(g,e.l);if(P.gr&&p.y<P.y+.05)p.y=P.y+.05}
    e.on=true}
  for(const[m,x]of[[cloth,0],[edge,.013]]){const a=m.geometry.attributes.position,b=m.geometry.attributes.normal;for(const e of ends)for(let i=0;i<N;i++){d.copy(e.p[min(N-1,i+1)]).sub(e.p[max(0,i-1)]).normalize();s.copy(right).addScaledVector(d,-right.dot(d));if(s.lengthSq()<.04)s.copy(e.s).addScaledVector(d,-e.s.dot(d));s.normalize();if(i===2)e.s.copy(s);const tw=sin((calm?0:ST.time*3)-i*.6+e.k)*(.22+.55*bl);n.crossVectors(d,s);s.addScaledVector(n,tw).normalize();n.crossVectors(d,s).normalize();const w=e.w*(.55+.45*min(1,i/3))+x,j=(e.k*N+i)*2;
      o.copy(e.p[i]);if(x&&i===N-1)o.addScaledVector(d,x);a.setXYZ(j,o.x+s.x*w,o.y+s.y*w,o.z+s.z*w);a.setXYZ(j+1,o.x-s.x*w,o.y-s.y*w,o.z-s.z*w);b.setXYZ(j,n.x,n.y,n.z);b.setXYZ(j+1,n.x,n.y,n.z)}a.needsUpdate=b.needsUpdate=true}};
const RED=new T.Color('#b52a37'),DIM=new T.Color('#3a2140');export const shadeScarf=k=>cloth.material.color.copy(RED).lerp(DIM,k);
export const resetScarf=()=>{for(const e of ends)e.on=false};
