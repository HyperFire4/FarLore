/* The spirit whale: swims slowly round the forest, above the treetops, with a school of small light fish about it. Only at night */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,rnd,rr,V,calm} from '../world/palette.js';
import {deep} from '../world/wild.js';
import {U,cam} from '../world/ink.js';
import {M4} from '../world/kit.js';
import {ghost,crowd} from './spirits.js';

const LEN=54;
/* body: rings from tail to nose. Fins are flat shapes pushed out of it */
const body=(()=>{const p=[],ix=[],N=40,M=20,prof=t=>t<.62?mix(.055,1,Math.pow(ss(0,.62,t),.9)):Math.sqrt(max(0,1-((t-.62)/.385)**2.6));
 for(let i=0;i<=N;i++){const t=i/N,r=prof(t)*6.6,z=(t-.5)*LEN,cy=1.6*ss(.55,1,t)-.6*sin(t*PI)+1.2*(1-t)**2;for(let j=0;j<M;j++){const a=j/M*2*PI,s=sin(a),c=cos(a);/* flat head, round belly */p.push(s*r*(t>.6?1+.10*ss(.6,.9,t):1),cy+c*r*(c>0?.86-.22*ss(.7,1,t):.94),z);if(i<N){const k=i*M+j,l=i*M+(j+1)%M;ix.push(k,l,k+M,l,l+M,k+M)}}}
 const fin=(pts,th)=>{/* pts: centre line [x,y,z,half width] */const o=p.length/3;pts.forEach(([x,y,z,w],i)=>{p.push(x,y+th*(1-i/pts.length),z,x,y,z+w,x,y-th*(1-i/pts.length),z,x,y,z-w*.9);if(i<pts.length-1){const k=o+i*4;for(let j=0;j<4;j++){const l=(j+1)%4;ix.push(k+j,k+4+j,k+l,k+l,k+4+j,k+4+l)}}})};
 for(const s of[-1,1]){fin([[s*4.6,-2.4,9,2.6],[s*8,-3.6,8,2.7],[s*12,-4.7,5.6,2.3],[s*16,-5.2,2.4,1.6],[s*19,-5.1,-.6,.7],[s*20.4,-4.9,-2.2,.1]],.55);fin([[0,1.2,-LEN/2+1.6,1.8],[s*2.6,1.3,-LEN/2+.4,2.4],[s*5.6,1.5,-LEN/2-1.6,2],[s*8.4,1.8,-LEN/2-4.2,1.1],[s*10,2,-LEN/2-6.4,.1]],.45)}
 fin([[0,5.2,-6,2],[0,6.4,-7.4,1.5],[0,7.4,-9.4,.7],[0,7.8,-10.6,.1]],.3);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g})();
const SWIM=`void main(){vec3 p=position,m=normal;float a=t*.95,b=max(0.,(16.-p.z)/44.);p.y+=sin(a+p.z*.085)*4.6*b*b;p.y+=sin(a*.9+.6)*.24*max(0.,abs(p.x)-6.)*step(-14.,p.z);w=position;vec4 W=modelMatrix*instanceMatrix*vec4(p,1.);gl_Position=projectionMatrix*viewMatrix*W;n=normalize(mat3(viewMatrix)*mat3(instanceMatrix)*m);e=(viewMatrix*W).xyz;vt=0.;}`;
/* long grooves under the chin, a slow wave of light along the body, spots like stars, and an eye */
const LOOK=`{float bl=smoothstep(.4,-2.6,w.y)*smoothstep(-6.,2.,w.z)*step(abs(w.x),6.6);c=mix(c,vec3(.45,.95,1.),bl*step(.68,fract(w.x*.95+.5))*.75);
 vec3 g=w*.62,i=floor(g);float h=fract(sin(dot(i,vec3(12.9,78.2,37.7)))*43758.5),k=length(fract(g)-.5);if(h>.80&&k<.10+.16*(h-.8)*5.)c=mix(c,vec3(1.,1.,.88),.55+.45*sin(t*1.4+h*40.));
 c+=vec3(.10,.34,.36)*pow(.5+.5*sin(w.z*.16+t*.9),6.);float q=length(vec2((w.z-17.6)*.8,w.y-.1));if(abs(w.x)>3.&&q<.62){c=q<.42?vec3(.01,.06,.14):vec3(.9,1.,1.);o=.95;}o=min(1.,o*.92);}`;
const whale=crowd(body,1,ghost(SWIM,LOOK));
/* ---- light fish ---- */
const N=44,fishG=(()=>{const p=[],q=[[0,0,.9],[.16,0,.2],[0,.26,.2],[-.16,0,.2],[0,-.26,.2],[0,0,-.55],[0,.34,-1],[0,-.34,-1]],f=(a,b,c)=>p.push(...q[a],...q[b],...q[c]);f(0,1,2);f(0,2,3);f(0,3,4);f(0,4,1);f(5,2,1);f(5,3,2);f(5,4,3);f(5,1,4);f(5,6,7);f(5,7,6);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g})();
const fish=crowd(fishG,N,ghost(`void main(){vec3 p=position,m=normal;p.x+=sin(t*7.+q.x+p.z*2.6)*.22*(.9-p.z);w=position*3.;vec4 W=modelMatrix*instanceMatrix*vec4(p,1.);gl_Position=projectionMatrix*viewMatrix*W;n=normalize(mat3(viewMatrix)*mat3(instanceMatrix)*m);e=(viewMatrix*W).xyz;vt=q.w;}`,'o=max(o,.86);'));
const F=Array.from({length:N},(_,i)=>({a:rnd()*6.28,r:rr(10,19),z:rr(-30,30),w:rr(.10,.24)*(i%2?1:-1),ph:rnd()*20,s:rr(1.1,2.2),v:i%4===0?.8:.1}));

/* =============== THE WAY IT SWIMS =============== */
const WAY=new T.CatmullRomCurve3([[-455,136,-40],[-545,138,-230],[-405,142,-470],[-245,146,-600],[-40,142,-630],[180,144,-690],[330,146,-560],[356,146,-420],[424,144,-290],[446,142,-60],[330,134,110],[120,124,235],[-120,126,235],[-340,132,120]].map(p=>V(...p)),true);WAY.arcLengthDivisions=600;
const TOTAL=WAY.getLength(),DOTS=Array.from({length:160},(_,i)=>WAY.getPointAt(i/160));let s=0,shown=0;const p=V(),d=V(),q=V(),m=new T.Matrix4(),ROT=new T.Matrix4();
export const moveWhale=(dt,c)=>{const sp=U.spi.value,on=sp>.03&&deep(c.x,c.z)>.04;shown=on?shown+1:0;if(!on){whale.G.visible=fish.G.visible=false;return}
 s=(s+dt*(calm?0:9.5)/TOTAL)%1;WAY.getPointAt(s,p);
 /* too far off to be seen: come back into view near the traveller, still a good way behind the trees */
 if(shown<3||hypot(p.x-c.x,p.z-c.z)>560){let b=0,e=1e9;DOTS.forEach((o,i)=>{const k=hypot(o.x-P.x,o.z-P.z);if(k<e){e=k;b=i}});s=((b/160-(shown<3?120:330)/TOTAL)%1+1)%1;WAY.getPointAt(s,p)}
 WAY.getTangentAt(s,d);const t=ST.time,y=p.y+3*sin(t*.17),a=atan2(d.x,d.z),roll=.10*sin(t*.23);whale.A.setMatrixAt(0,M4(p.x,y,p.z,[1,1,1],[-d.y*.8+.05*sin(t*.17+1),a,roll]));whale.A.instanceMatrix.needsUpdate=true;whale.q.needsUpdate=true;whale.G.visible=true;
 const sa=sin(a),ca=cos(a);F.forEach((o,i)=>{const b=o.a+t*o.w,r=o.r+2*sin(t*.5+o.ph),x=cos(b)*r*1.15,h=sin(b)*r*.8+1.4*sin(t*.8+o.ph),z=o.z+7*sin(t*.13+o.ph);fish.q.setXYZW(i,o.ph,0,0,o.v);fish.A.setMatrixAt(i,M4(p.x+x*ca+z*sa,y+h,p.z-x*sa+z*ca,[o.s,o.s,o.s],[-.35*cos(b)*Math.sign(o.w),a-.5*sin(b)*Math.sign(o.w)+.2*sin(t+o.ph),0]))});fish.A.instanceMatrix.needsUpdate=fish.q.needsUpdate=true;fish.G.visible=true};
export {WAY,p as WHERE};
