/* The long red cape. It hangs from both shoulders, is open in its lower half, and trails behind him when he runs. Eight chains of points move,
   the cloth is laid smoothly over them. Before he glides it catches fire from the hem upwards, and out of the fire come the wings */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,min,max,abs,mix,ss,V,now,calm} from '../world/palette.js';
import {ramp} from '../world/ink.js';
import {HS,bi,BP,BQ} from '../world/hero.js';
import {MP,MQ} from '../world/animation.js';

const N=13,LEN=1.09/(N-1),SPLIT=5,TH=[-1.3,-.85,-.42,0,0,.42,.85,1.3];
/* where each chain is sewn on (centimetres, T-pose), and how it hangs: outwards towards the hem */
const CH=TH.map((a,k)=>({k,s:k<4?-1:1,q:V(sin(a)*17.2,143.6+4*cos(a)**2,-4.6-13.2*cos(a)),out:sin(a)*.20,p:Array.from({length:N},()=>V(0,0,0)),d:Array.from({length:N},()=>V(0,-1,0))}));
/* ---- the cloth: two halves ---- */
const M=11,NV=2*M*N,pos=new Float32Array(NV*3),nor=new Float32Array(NV*3),epos=new Float32Array(NV*3),uv=new Float32Array(NV*2),ix=[];
for(let h=0;h<2;h++)for(let i=0;i<N;i++)for(let j=0;j<M;j++){const o=h*M*N+i*M+j;uv[o*2]=(h+j/(M-1))/2;uv[o*2+1]=1-i/(N-1);if(i<N-1&&j<M-1){const a=o,b=o+1,c=o+M,d=c+1;ix.push(a,b,c,b,d,c)}}
const mk=p=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(ix);return g},gC=mk(pos),gE=mk(epos);gC.setAttribute('normal',new T.BufferAttribute(nor,3).setUsage(T.DynamicDrawUsage));
/* red, with long folds, a broad hem of gold and an ornament in each corner */
const cloth=()=>{const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d'),G='#eeb540';x.fillStyle='#c02228';x.fillRect(0,0,1024,1024);x.lineCap=x.lineJoin='round';
 x.fillStyle='#a11a22';for(const[a,w,y]of[[60,15,120],[170,22,60],[262,13,300],[352,20,30],[455,15,200],[566,17,90],[655,22,40],[760,13,330],[850,21,80],[955,15,150]]){x.beginPath();x.moveTo(a,y);x.quadraticCurveTo(a+w*1.6,560,a+w*.8,1000);x.lineTo(a-w,1000);x.quadraticCurveTo(a-w*.2,560,a,y);x.fill()}
 /* the drape over the back */x.strokeStyle='#8e1720';for(let i=0;i<4;i++){x.lineWidth=9-i;x.beginPath();x.moveTo(250-i*46,4);x.quadraticCurveTo(512,96+i*62,774+i*46,4);x.stroke()}
 const edge=(w,col,d)=>{x.lineWidth=w;x.strokeStyle=col;x.beginPath();x.moveTo(d,60);x.lineTo(d,1024-d);x.lineTo(512-d*.7,1024-d);x.lineTo(512-d*.7,440);x.moveTo(512+d*.7,440);x.lineTo(512+d*.7,1024-d);x.lineTo(1024-d,1024-d);x.lineTo(1024-d,60);x.stroke()};edge(30,G,10);edge(5,'#8a4d12',27);edge(5,G,40);
 const sp=(X,Y,r,a,t,w)=>{x.lineWidth=w;x.beginPath();for(let i=0;i<=26;i++){const u=i/26,q=a+t*u,R=r*(1-.78*u);x[i?'lineTo':'moveTo'](X+cos(q)*R,Y+sin(q)*R)}x.stroke()};x.strokeStyle=G;
 for(const[cx,s]of[[64,1],[470,-1],[554,1],[960,-1]]){const f=(a,b)=>[cx+s*a,966-b];x.lineWidth=13;x.beginPath();x.moveTo(...f(0,0));x.bezierCurveTo(...f(70,8),...f(80,70),...f(26,96));x.stroke();x.beginPath();x.moveTo(...f(0,0));x.bezierCurveTo(...f(6,90),...f(20,150),...f(12,220));x.stroke();sp(...f(24,70),27,PI/2,s*-5,11);sp(...f(108,22),24,PI,s*5,11);sp(...f(40,168),22,PI/2,s*-5,10);x.lineWidth=11;x.beginPath();x.moveTo(...f(30,6));x.bezierCurveTo(...f(90,-6),...f(130,-4),...f(168,14));x.stroke();x.fillStyle=G;for(const[a,b]of[[150,34],[62,122],[14,246]]){x.beginPath();x.arc(...f(a,b),8,0,7);x.fill()}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
const burn={value:0},time={value:0};
/* the fire eats from the hem upwards. ink: the outline goes with it */
const patch=ink=>s=>{s.uniforms.uB=burn;s.uniforms.uT=time;s.vertexShader='varying vec2 vC;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvC=uv;');
 s.fragmentShader=`uniform float uB,uT;varying vec2 vC;float ch(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float cn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ch(i),ch(i+vec2(1.,0.)),f.x),mix(ch(i+vec2(0.,1.)),ch(i+vec2(1.,1.)),f.x),f.y);}\n`+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 float eB=9.;if(uB>.001){eB=vC.y+.22*cn(vec2(vC.x*14.,vC.y*7.-uT*3.))-uB*1.30;if(eB<0.)discard;}
 ${ink?'':'if(!gl_FrontFacing)diffuseColor.rgb*=vec3(.50,.40,.62);'}`)
 .replace('#include <opaque_fragment>',`${ink?'':'if(eB<.17)outgoingLight=eB<.045?vec3(1.,.93,.55):eB<.10?vec3(1.,.52,.05):vec3(.80,.10,.01);'}\n#include <opaque_fragment>`)};
const cm=new T.MeshToonMaterial({gradientMap:ramp,side:T.DoubleSide}),em=new T.MeshBasicMaterial({side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:2});em.color=now.ink;cm.onBeforeCompile=patch(0);em.defines={USE_UV:''};em.onBeforeCompile=patch(1);cm.customProgramCacheKey=()=>'cape';em.customProgramCacheKey=()=>'capeink';
const a=new T.Mesh(gC,cm),b=new T.Mesh(gE,em);a.frustumCulled=b.frustumCulled=false;a.castShadow=true;export const capeParts=[a,b];
export const makeCape=()=>{cm.map=cloth()};

const o=V(0,0,0),t=V(0,0,0),n=V(0,0,0),d=V(0,0,0),wind=V(0,0,0),down=V(0,0,0),right=V(0,0,0),q=new T.Quaternion(),SP=bi('Spine2'),old=V(0,0,0),vel=V(0,0,0),BODY=[['Hips','Spine2',15.5,16.5],['LeftUpLeg','LeftLeg',13,11.5],['RightUpLeg','RightLeg',13,11.5],['LeftLeg','LeftFoot',11.5,10],['RightLeg','RightFoot',11.5,10],['LeftArm','LeftForeArm',9,7],['RightArm','RightForeArm',9,7]].map(([a,b,r,s])=>[bi(a),bi(b),r,s]);
let on=false,bl=0,sa=0,ca=1,fall=0;export const FIRE={k:0};export const resetCape=()=>{on=false};
const world=v=>{const x=v.x*ca+v.z*sa;v.z=v.z*ca-v.x*sa;v.x=x;return v};
/* behind his body and legs, never inside of them: p in the world */
const behind=p=>{const wx=p.x-P.x,wz=p.z-P.z,x=(wx*ca-wz*sa)/HS,y=(p.y-P.y)/HS;let z=(wx*sa+wz*ca)/HS,z0=z;for(const[i,j,r0,r1]of BODY){const A=MP[i],B=MP[j],h=A.y-B.y,u=abs(h)<1?.5:max(0,min(1,(A.y-y)/h)),r=mix(r0,r1,u),dy=y-mix(A.y,B.y,u),dx=x-mix(A.x,B.x,u),k=r*r-dx*dx-dy*dy;if(k>0)z=min(z,mix(A.z,B.z,u)-Math.sqrt(k))}if(z<z0){const m=(z-z0)*HS;p.x+=m*sa;p.z+=m*ca;return true}return false};
const lat=(l,u,i,out)=>{/* smooth across the four chains of one half */const f=u*3,k=min(2,f|0),w=f-k,p0=l[max(0,k-1)].p[i],p1=l[k].p[i],p2=l[k+1].p[i],p3=l[min(3,k+2)].p[i],w2=w*w,w3=w2*w;for(const c of['x','y','z'])out[c]=.5*(2*p1[c]+(p2[c]-p0[c])*w+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*w2+(3*p1[c]-p0[c]-3*p2[c]+p3[c])*w3);return out};
/* fire: 1 while he glides */
export const moveCape=(dt,fire)=>{if(dt<1e-4)return;FIRE.k+=(fire?1:-1)*dt/(fire?.34:.6);FIRE.k=max(0,min(1,FIRE.k));burn.value=FIRE.k;time.value=calm?0:ST.time;const show=FIRE.k<.995&&!ST.FPV&&!P.hide;a.visible=b.visible=show;
 const h=min(dt,.05);sa=sin(P.a);ca=cos(P.a);q.copy(BQ[SP]).invert().premultiply(MQ[SP]);
 o.set(P.x,P.y,P.z).sub(old).divideScalar(dt);old.set(P.x,P.y,P.z);if(o.length()>120){o.set(0,0,0);on=false}vel.lerp(o,1-Math.exp(-dt*8));if(!show){on=false;return}
 const sp=vel.length(),B=ss(1,9.5,sp),T0=calm?0:ST.time;bl=B;fall+=((P.gr?0:ss(2,14,-vel.y))-fall)*(1-Math.exp(-dt*6));
 wind.copy(vel).multiplyScalar(-1/max(sp,.01));wind.y+=.10;wind.normalize();
 /* down in the world as long as he is upright. When he lies in the water it lies along his back */
 t.set(0,1,0).applyQuaternion(q);const upright=ss(.45,.85,t.y);down.set(0,-1,-.10).applyQuaternion(q).lerp(n.set(0,-1,-.13),upright).normalize();world(down);world(right.set(1,0,0).applyQuaternion(q));
 const chest=world(d.set(0,0,-1).applyQuaternion(q)).clone();
 for(const c of CH){world(o.copy(c.q).sub(BP[SP]).applyQuaternion(q).add(MP[SP]));c.p[0].set(P.x+o.x*HS,P.y+o.y*HS,P.z+o.z*HS);
  for(let i=1;i<N;i++){const f=i/(N-1),free=i>SPLIT?(i-SPLIT)/(N-1-SPLIT):0,ph=T0*(1.5+B*7.5)-i*.62+c.k*.55,am=(.022+.20*B)*(.25+f);
   t.copy(down).lerp(wind,min(.93,B*(.60+.20*f)+fall*.35*f)).normalize();
   /* it spreads towards the hem, and where it is open the halves part a little */
   t.addScaledVector(right,c.out*(1+.5*B)+c.s*free*(.035+.12*B+.25*fall)+sin(ph*.7+1)*am*.45);t.addScaledVector(chest,(sin(ph)*am+.02*free));t.y+=cos(ph*.9)*am*.35*B;t.normalize();
   const g=c.d[i];if(!on)g.copy(t);else g.lerp(t,1-Math.exp(-h*(13-7.5*f))).normalize();const p=c.p[i].copy(c.p[i-1]).addScaledVector(g,LEN);
   if(upright>.5&&behind(p)){g.copy(p).sub(c.p[i-1]).normalize();p.copy(c.p[i-1]).addScaledVector(g,LEN);behind(p)}
   if(P.gr&&!P.swim&&p.y<P.y+.04)p.y=P.y+.04}}
 on=true;
 /* where the halves are still one, their inner edges are the same line */
 for(let i=0;i<=SPLIT;i++){o.copy(CH[3].p[i]).add(CH[4].p[i]).multiplyScalar(.5);CH[3].p[i].copy(o);CH[4].p[i].copy(o)}
 for(let H=0;H<2;H++){const l=CH.slice(H*4,H*4+4),b0=H*M*N;for(let i=0;i<N;i++)for(let j=0;j<M;j++){lat(l,j/(M-1),i,o);o.toArray(pos,(b0+i*M+j)*3)}
  /* normals from the smooth cloth, then the folds on top of it, deeper towards the hem */
  const at=(i,j,v)=>v.fromArray(pos,(b0+max(0,min(N-1,i))*M+max(0,min(M-1,j)))*3),fl=[];
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){at(i,j+1,t).sub(at(i,j-1,n));at(i+1,j,d).sub(at(i-1,j,n));n.crossVectors(d,t).normalize();if(!(n.lengthSq()>.5))n.set(0,0,1);const u=(H+j/(M-1))/2,v=i/(N-1),w=u*PI*2*4.5+sin(v*3+H)*.5,am=(.006+.030*v)*(1-.35*bl)*min(1,min(u,1-u)*12);fl.push([n.x,n.y,n.z,sin(w)*am,cos(w)*am*PI*9,t.x/2,t.y/2,t.z/2])}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const f=fl[i*M+j],k=(b0+i*M+j)*3,wl=Math.hypot(f[5],f[6],f[7])||1e-3,sl=-f[4]/(2*(M-1))/wl*.9;pos[k]+=f[0]*f[3];pos[k+1]+=f[1]*f[3];pos[k+2]+=f[2]*f[3];n.set(f[0]+f[5]/wl*sl,f[1]+f[6]/wl*sl,f[2]+f[7]/wl*sl).normalize().toArray(nor,k)}
  /* the outline: the same cloth, a centimetre larger all round */
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const k=(b0+i*M+j)*3;o.fromArray(pos,k);const side=j===0?-1:j===M-1?1:0,seam=side&&(side>0)===(H===0)&&i<=SPLIT;if(side&&!seam){at(i,j-side,t);o.addScaledVector(t.sub(o).normalize(),-.013)}if(i===N-1){at(i-1,j,t);t.sub(d.fromArray(pos,k)).normalize();o.addScaledVector(t,-.013)}o.toArray(epos,k)}}
 for(const g of[gC,gE])g.attributes.position.needsUpdate=true;gC.attributes.normal.needsUpdate=true};
/* a place on the hem of the fire, for sparks */
export const hem=(k,out)=>{const c=CH[k%8],i=max(0,min(N-1,Math.round((1-FIRE.k*1.1)*(N-1))));return out.copy(c.p[i])};
