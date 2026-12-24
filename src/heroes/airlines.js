/* What one sees of the air when he is fast on his wings: a trail from each wing tip, and thin streaks that rush past in a dive.
   All of it is one mesh, laid out anew every frame, and it is not drawn at all when he is slow */
import * as T from 'three';
import {P} from '../world/state.js';
import {PI,sin,cos,max,hypot,ss,V,calm} from '../world/palette.js';
import {cam} from '../world/ink.js';
import {TIP} from './wings.js';

const N=26,LINES=24,QUADS=2*(N-1)+LINES,pos=new Float32Array(QUADS*12),col=new Float32Array(QUADS*16),g=new T.BufferGeometry();
{const ix=[];for(let i=0;i<QUADS;i++){const a=i*4;ix.push(a,a+1,a+2,a+2,a+1,a+3)}for(let i=0;i<col.length;i++)col[i]=1;g.setIndex(ix)}
const pa=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage),ca=new T.BufferAttribute(col,4).setUsage(T.DynamicDrawUsage);g.setAttribute('position',pa);g.setAttribute('color',ca);
const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false}));mesh.frustumCulled=false;mesh.renderOrder=6;mesh.visible=false;export const airParts=[mesh];
/* the last places of both tips, the newest first. s: how strong the trail was there */
const TR=[0,1].map(()=>Array.from({length:N},()=>({p:V(0,0,0),s:0}))),L=Array.from({length:LINES},(_,i)=>({a:i*2.399,r:2.4+(i*7%11)*.62,t:(i*.618)%1,k:.7+(i*5%7)*.1})),
 d=V(0,0,0),u=V(0,0,0),v=V(0,0,0),e=V(0,0,0),o=V(0,0,0),q=V(0,0,0);let rush=0,acc=0,live=false;
/* a flat strip from a to b that faces the eye, wa and wb wide, with strength ka and kb */
let n=0;const strip=(a,b,wa,wb,ka,kb)=>{e.copy(b).sub(a).cross(v.copy(cam.position).sub(a)).normalize();const i=n*12,j=n*16;pos.set([a.x+e.x*wa,a.y+e.y*wa,a.z+e.z*wa,a.x-e.x*wa,a.y-e.y*wa,a.z-e.z*wa,b.x+e.x*wb,b.y+e.y*wb,b.z+e.z*wb,b.x-e.x*wb,b.y-e.y*wb,b.z-e.z*wb],i);col[j+3]=col[j+7]=ka;col[j+11]=col[j+15]=kb;n++};
export const resetAir=()=>{live=false;rush=0;mesh.visible=false;for(const t of TR)for(const x of t)x.s=0};
export const moveAir=dt=>{const sp=hypot(P.v,P.vy),k=P.gl&&!calm?ss(24,46,sp):0;rush+=((P.dive&&!calm?ss(28,58,sp):0)-rush)*(1-Math.exp(-dt*5));
  if(!k&&rush<.02&&!TR[0].some(x=>x.s>.02)){mesh.visible=live=false;return}
  if(!live)for(const s of[0,1])for(const x of TR[s]){x.p.copy(TIP[s]);x.s=0}live=true;
  /* a new point every sixtieth of a second, whatever the frame rate */
  acc+=dt;const add=acc>=1/75;if(add)acc=0;n=0;
  for(const s of[0,1]){const t=TR[s];if(add)t.unshift(t.pop());t[0].p.copy(TIP[s]);t[0].s=k;for(const x of t)x.s=max(0,x.s-dt*.9);
    for(let i=0;i<N-1;i++){const a=i/(N-1),b=(i+1)/(N-1);strip(t[i].p,t[i+1].p,.016*(1-a)+.006,.016*(1-b)+.006,t[i].s*(1-a)*.42,t[i+1].s*(1-b)*.42)}}
  d.set(sin(P.a)*P.v,P.vy,cos(P.a)*P.v).normalize();u.set(-d.z,0,d.x);if(u.lengthSq()<.01)u.set(1,0,0);u.normalize();q.crossVectors(d,u);
  for(const l of L){l.t+=dt*(sp/34)*l.k;if(l.t>1){l.t-=1;l.a+=2.1}const z=16-l.t*34,h=1.4+2.2*rush;o.set(P.x,P.y+1,P.z).addScaledVector(u,cos(l.a)*l.r).addScaledVector(q,sin(l.a)*l.r).addScaledVector(d,z);const c=rush*sin(l.t*PI)*.6;strip(o,v.clone().copy(o).addScaledVector(d,-h),.006,.018,0,c)}
  pa.needsUpdate=ca.needsUpdate=true;mesh.visible=true};
