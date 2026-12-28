/* The bright red cape: a net of 9 by 14 points. It hangs from his shoulders link by link; each link has a lift and a sway of its own that follow the link above
   and the ones beside it like soft springs, so speed, falls and turns run down through the cloth, and his body holds it out. Nothing in it can fly about on its own, at any
   frame rate. It is painted like a drawing:
   flat red, a few broad folds, a gold border and a hem of clean flames. When he flies it spreads and burns away from the hem upwards, and the
   feathers of his wings grow out of the fire (firewings.js). When he lands it comes back the same way */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,atan2,min,max,abs,mix,ss,V,now,calm} from '../world/palette.js';
import {ramp} from '../world/ink.js';
import {HS,bi,BP,BQ} from '../world/hero.js';
import {MP,MQ} from '../world/animation.js';
import {dark} from './flame.js';

const K=9,N=14,M=37,NV=M*N,pt=()=>V(0,0,0);
/* the chains, from his right to his left. q: where it is sewn on (centimetres, T-pose), l: the length of one link. The corners hang lowest */
const CH=Array.from({length:K},(_,k)=>{const u=k/(K-1)*2-1,a=u*1.5;return{u,q:V(sin(a)*18.4,142.4+4.6*cos(a)**2,-4.4-13.4*cos(a)),l:106*(1+.09*u*u)/(N-1),p:Array.from({length:N},pt),s:new Float32Array(N),L:new Float32Array(N),V:new Float32Array(N),S:new Float32Array(N),W:new Float32Array(N)}});
/* how wide the cloth is between two chains, from the shoulders to the hem, and how much a link leads to the side */
const WIDE=Array.from({length:N},(_,i)=>mix(6.6,15.5,(i/(N-1))**.85)),OUT=Array.from({length:N},(_,i)=>i?23*((i/(N-1))**.8-((i-1)/(N-1))**.8):0);

const pos=new Float32Array(NV*3),nor=new Float32Array(NV*3),epos=new Float32Array(NV*3),uv=new Float32Array(NV*2),ix=[];
for(let i=0;i<N;i++)for(let j=0;j<M;j++){const o=i*M+j;uv[o*2]=j/(M-1);uv[o*2+1]=1-i/(N-1);if(i<N-1&&j<M-1)ix.push(o,o+1,o+M,o+1,o+M+1,o+M)}
const mk=p=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(ix);return g},gC=mk(pos),gE=mk(epos);gC.setAttribute('normal',new T.BufferAttribute(nor,3).setUsage(T.DynamicDrawUsage));
const cloth=()=>{const S=1024,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),G='#ffc23e',G2='#a85a12';x.lineCap=x.lineJoin='round';
 x.fillStyle='#f0302f';x.fillRect(0,0,S,S);
 /* a few broad folds, each one flat shape: dark on one side, light on the other */
 for(const[a,w,y]of[[170,34,300],[338,46,90],[512,40,250],[690,46,90],[856,34,300]]){const f=(o,k,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(a+o,y);x.quadraticCurveTo(a+o+w*.9*k,640,a+o+w*k,S);x.lineTo(a+o-w*.35*k,S);x.quadraticCurveTo(a+o-w*.1*k,640,a+o,y);x.fill()};f(0,1,'#c2182a');f(-w*.75,.45,'#ff5a44')}
 x.fillStyle='#c2182a';x.beginPath();x.moveTo(150,0);x.quadraticCurveTo(512,150,874,0);x.fill();
 /* the border: one broad band of gold with a dark line inside, and one plain flame after the other along the hem */
 const edge=(w,col,d)=>{x.lineWidth=w;x.strokeStyle=col;x.beginPath();x.moveTo(d*.62,0);x.lineTo(d*.62,S-d);x.lineTo(S-d*.62,S-d);x.lineTo(S-d*.62,0);x.stroke()};edge(64,G,22);edge(8,G2,60);
 for(let i=0;i<8;i++){const X=100+i*117.7,s=i<4?1:-1,p=(k,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(X-40*s*k,S-74);x.bezierCurveTo(X-46*s*k,S-74-60*k,X-4*s*k,S-74-80*k,X+16*s*k,S-74-140*k);x.bezierCurveTo(X+44*s*k,S-74-90*k,X+52*s*k,S-74-40*k,X+36*s*k,S-74);x.fill()};p(1.12,G2);p(1,G);p(.5,'#f0302f')}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
/* hot air from below lifts the cape while a shot is charged, and the shot itself throws it back. up, back: how strongly */export const HEAT={up:0,back:0};
const time={value:0},fire={value:0},burn={value:0};export const FIRE=fire;
const patch=ink=>s=>{s.uniforms.uT=time;s.uniforms.uB=burn;s.uniforms.uN=dark;s.vertexShader='varying vec2 vC;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvC=uv;');
 s.fragmentShader=`uniform float uT,uB,uN;varying vec2 vC;float ch(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float cn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ch(i),ch(i+vec2(1.,0.)),f.x),mix(ch(i+vec2(0.,1.)),ch(i+vec2(1.,1.)),f.x),f.y);}\n`+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 /* the hem: tongues of flame that sway, each one a clean curve. uB: how far the cape has burned away */
 float fw=vC.x*11.+.22*sin(uT*2.2+vC.y*9.),ft=abs(fract(fw)-.5)*2.,eB=vC.y-uB*1.02-(.016+.012*sin(uT*3.+floor(fw)*2.4))-.055*(1.+uB)*ft*ft-.05*uB*cn(vec2(vC.x*9.,vC.y*6.-uT*2.));if(eB<0.)discard;
 ${ink?'':`if(!gl_FrontFacing)diffuseColor.rgb=mix(vec3(.30,.012,.025),vec3(.42,.02,.03),step(vC.y,.5));`}`)
 .replace('#include <opaque_fragment>',`${ink?'':`/* bright, also in the shade: two flat tones */outgoingLight=max(outgoingLight,diffuseColor.rgb*vec3(.80,.62,.66)*(1.-.45*uN));
 float gE=eB/(1.+1.2*uB);if(gE<.052)outgoingLight=gE<.018?vec3(1.,.86,.36):gE<.036?vec3(1.,.47,.05):vec3(.90,.15,.02);`}\n#include <opaque_fragment>`)};
const cm=new T.MeshToonMaterial({gradientMap:ramp,side:T.DoubleSide}),em=new T.MeshBasicMaterial({side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:4,polygonOffsetUnits:12});em.color=now.ink;cm.onBeforeCompile=patch(0);em.defines={USE_UV:''};em.onBeforeCompile=patch(1);cm.customProgramCacheKey=()=>'cape3';em.customProgramCacheKey=()=>'cape3ink';
const a=new T.Mesh(gC,cm),b=new T.Mesh(gE,em);a.frustumCulled=b.frustumCulled=false;a.castShadow=true;export const capeParts=[a,b];
export const makeCape=()=>{cm.map=cloth()};

/* ---- spreading ---- the same points in the frame of his back, in centimetres (T-pose), and where they go while he opens his wings */
const LOC=CH.map(()=>Array.from({length:N},pt)),iq=new T.Quaternion(),D=PI/180;let winged=false,open=0,grip=0;
const inBack=(p,v)=>{const x=(p.x-P.x)/HS,z=(p.z-P.z)/HS;return v.set(x*ca-z*sa,(p.y-P.y)/HS,x*sa+z*ca).sub(MP[SP]).applyQuaternion(iq).add(BP[SP])};
const outOf=(v,p)=>{world(p.copy(v).sub(BP[SP]).applyQuaternion(q).add(MP[SP]));return p.set(P.x+p.x*HS,P.y+p.y*HS,P.z+p.z*HS)};
/* a: 0 the chain on his spine, 1 the front edge. e: 0 at the shoulder, 1 at the hem */
const spread=(c,i,v)=>{const s=c.u<0?-1:1,a=abs(c.u),e=i/(N-1),th=mix(5,96,a**.92)*D,l=mix(112,190,a)*e,r=sin(th)*l,k=ss(0,.12,e);
  return v.set(s*(mix(abs(c.q.x),4+a*10,k)+r),mix(c.q.y,143,k)-cos(th)*l,mix(c.q.z,-19,k)-r*.16-7*sin(e*PI)*(1-.6*a))};
const fly=(dt,W)=>{iq.copy(q).invert();if(!winged){for(let k=0;k<K;k++)for(let i=0;i<N;i++)inBack(CH[k].p[i],LOC[k][i]);winged=true;grip=0}/* however the cape hung in the wind, it is taken hold of softly */grip=min(1,grip+dt*3.5);
 const m=W.o*(1-ss(0,1,W.dive));for(let k=0;k<K;k++){const c=CH[k],a=abs(c.u);for(let i=0;i<N;i++){const L=LOC[k][i],e=i/(N-1);spread(c,i,t);/* folded it is the cape again */n.copy(c.q);n.x+=c.u*.16*i*c.l;n.y-=i*c.l;n.z-=.10*i*c.l;n.lerp(t,m);
   if(i)L.lerp(n,1-Math.exp(-dt*mix(34,17,e*(1-.3*a))*(.2+.8*grip)));else L.copy(c.q);outOf(L,c.p[i])}}};

const o=pt(),t=pt(),n=pt(),d=pt(),back=pt(),q=new T.Quaternion(),SP=bi('Spine2'),was=pt(),vel=pt();
/* his body for the cloth: rounded bars, each from one place to another (T-pose, centimetres) with a radius at both ends, that move with a bone */
const BAR=[-1,1].flatMap(s=>{const n=s>0?'Left':'Right';return[['Spine2',[6.2,138,-3.4],12.8,[5,120,-1.6],12],['Spine',[5,121,-1.6],12,[4.4,106,-.8],11],['Hips',[5,106,-.8],11.4,[5.6,90,-.5],12.6],[n+'UpLeg',[7.4,92,-.5],10.4,[8.2,52,.2],11],[n+'Leg',[8.2,48,-.2],11.4,[8.2,10,-3],8.4],[n+'Foot',[8.2,6,-9],5.6,[8.2,5,10],5.6],[n+'Arm',[13,143.4,-7],11.4,[25,143.4,-7],10.4],[n+'Arm',[26,144,-7],9.8,[45,144,-7],7.6],[n+'ForeArm',[45,144,-7],7.8,[68,144,-7],6.6],[n+'Hand',[70,144,-7],5.6,[84,143,-7],5]].map(([j,a,r,b,e])=>({j:bi(j),arm:/Arm|Hand/.test(j),p:V(a[0]*s,a[1],a[2]),q:V(b[0]*s,b[1],b[2]),r,e,A:pt(),D:pt(),l0:0,l1:0,l2:0,m:0,h0:0,h1:0}))});
const rq=new T.Quaternion(),bl=pt();let bx=0,by=0,bz=-1;
/* where all that is in this frame. b: the way his back faces, and the cloth is only ever moved that way */
const body=()=>{bl.set(0,0,-1).applyQuaternion(q);if(bl.y<-.15)bl.setY(-.15).normalize();bx=bl.x;by=bl.y;bz=bl.z;for(const c of BAR){rq.copy(BQ[c.j]).invert().premultiply(MQ[c.j]);c.A.copy(c.p).sub(BP[c.j]).applyQuaternion(rq).add(MP[c.j]);c.D.copy(c.q).sub(BP[c.j]).applyQuaternion(rq).add(MP[c.j]).sub(c.A);c.h1=c.D.dot(bl);c.l2=c.D.lengthSq()-c.h1*c.h1;c.m=/* a swimmer's arms go round over his back all the time: they would never let the cloth come down */P.swim&&c.arm&&bl.y>.4?-1e4:max(c.r,c.e)}};
/* how far a point (his space, centimetres) has to go backwards until it is behind his body. g: how much room is left between. Beside a bar the cloth
   slopes down from it like a tent (from .9 of its radius on), so that a hand that swings behind its edge lifts it gently and not all at once */
const SL=2.065,deep=(x,y,z,g)=>{let s=0;for(const c of BAR){const A=c.A,D=c.D,ax=A.x-x,ay=A.y-y,az=A.z-z,h0=ax*bx+ay*by+az*bz,m=c.m+g,room=h0+max(0,c.h1)+m-s;if(room<=0)continue;const a2=max(0,ax*ax+ay*ay+az*az-h0*h0),ad=ax*D.x+ay*D.y+az*D.z-h0*c.h1,t0=c.l2>1e-3?max(0,min(1,-ad/c.l2)):0,reach=m+room/SL;if(a2+t0*(2*ad+t0*c.l2)>=reach*reach)continue;
  /* the deepest of the round slices of the bar */const f=t=>{const r=c.r+(c.e-c.r)*t+g,k=max(0,a2+t*(2*ad+t*c.l2));return h0+t*c.h1+(k<=.81*r*r?Math.sqrt(r*r-k):.436*r-SL*(Math.sqrt(k)-.9*r))};let b=t0,v=f(b);for(let i=0;i<5;i++){const w=f(i/4);if(w>v){v=w;b=i/4}}for(let d=.125;d>.02;d/=2){const u=f(max(0,b-d)),w=f(min(1,b+d));if(u>v&&u>=w){v=u;b=max(0,b-d)}else if(w>v){v=w;b=min(1,b+d)}}if(v>s)s=v}return s};
let on=false,sa=0,ca=1,B=0;export const resetCape=()=>{on=false};
const world=v=>{const x=v.x*ca+v.z*sa;v.z=v.z*ca-v.x*sa;v.x=x;return v};
/* what moves it. In every chain, L and S: how far each link swings backwards and to his left (radians), V and W: how fast. QS: the way it hangs, softly after his back */
const QS=new T.Quaternion(),qt=new T.Quaternion(),mt=new T.Matrix4(),R=pt(),H=pt(),BK=pt(),air=pt(),gain=pt(),old=pt();let bob=0,wasY=0,wave=0,sw1=0,wasA=0,spin=0,home=1;
const clamp=(v,a)=>max(-a,min(a,v)),spring=(X,V,i,w,h,to)=>{V[i]+=((to-X[i])*w*w-V[i]*2*.48*w)*h;X[i]+=V[i]*h};
const hang=(dt,sp)=>{const fresh=!on;on=true;
 /* down is where things fall, but when he lies in the water or turns over, it is along his back */
 H.set(0,-1,0).applyQuaternion(q);const m=ss(.25,.75,1+H.y);H.multiplyScalar(m);H.y-=1-m;if(H.lengthSq()<.01)H.set(0,-1,0);H.normalize();BK.set(0,0,-1).applyQuaternion(q);BK.addScaledVector(H,-BK.dot(H)).normalize();R.crossVectors(H,BK).normalize();
 qt.setFromRotationMatrix(mt.makeBasis(R,n.copy(H).negate(),d.copy(BK).negate()));fresh?QS.copy(qt):QS.slerp(qt,1-Math.exp(-dt*13));R.set(1,0,0).applyQuaternion(QS);H.set(0,-1,0).applyQuaternion(QS);BK.set(0,0,-1).applyQuaternion(QS);
 const da=atan2(sin(P.a-wasA),cos(P.a-wasA));wasA=P.a;spin+=((fresh?0:clamp(da/dt,9))-spin)*(1-Math.exp(-dt*9));
 /* the wind of his own speed */air.set(vel.x*ca-vel.z*sa,0,vel.x*sa+vel.z*ca);const wet=P.swim&&(P.gr||bl.y>.4),b=max(0,-air.dot(BK)),fall=-vel.y,T=calm?0:1;
 wave+=dt*(wet?1.4:1.9+.72*min(12,sp));sw1+=dt*(1.1+.12*min(12,sp));
 const lift=min(1.3,.07+.66*ss(0,11.5,b)+(wet?.22:.78*ss(2.5,15,fall))+HEAT.up*.34+HEAT.back*.5),sway=clamp(-air.dot(R)*.045,.34)+clamp(spin*.075,.46),amp=T*(wet?.05:.030+.0125*min(11,sp)+.09*HEAT.up);
 /* it has weight: when he starts, stops or turns it comes a little later, and it bounces with his steps */const y=MP[SP].y;n.copy(vel).sub(old).divideScalar(dt);old.copy(vel);if(fresh)n.set(0,0,0);gain.lerp(n,1-Math.exp(-dt*14));bob+=((fresh?0:clamp((y-wasY)/dt/100,2))-bob)*(1-Math.exp(-dt*20));wasY=y;n.set(gain.x*ca-gain.z*sa,0,gain.x*sa+gain.z*ca);const kick=T*clamp(-n.dot(BK),14)*2.6,side=T*clamp(-n.dot(R),14)*1.9,beat=-T*bob*.30;
 const total=min(dt,.12),steps=fresh?1:Math.ceil(total*120),h=total/steps;for(let z=0;z<steps;z++)for(let k=0;k<K;k++){const c=CH[k],l=CH[max(0,k-1)],r=CH[min(K-1,k+1)],gust=1+T*.20*sin(sw1*1.7+c.u*2.2),turn=c.u*spin*-.07;for(let i=1;i<N;i++){const e=i/(N-1),w=wet?6:13.5-6*e,g=1.14-.42*e,a=lift*g*gust+(turn+beat)*e,b=sway*(.4+.6*e);
  if(fresh){c.L[i]=a;c.S[i]=b;c.V[i]=c.W[i]=0;continue}
  c.V[i]+=kick*e*h;c.W[i]+=side*e*h;spring(c.L,c.V,i,w,h,i>1?a*.42+c.L[i-1]*g/(1.14-.42*(i-1)/(N-1))*.38+(l.L[i]+r.L[i])*.10:a);spring(c.S,c.W,i,w,h,i>1?b*.42+c.S[i-1]*.38+(l.S[i]+r.S[i])*.10:b);
  /* and never up over his head */if(c.L[i]>1.45){c.L[i]=1.45;c.V[i]=min(0,c.V[i])}}}
 const floor=P.gr&&!P.swim?4:-1e4,off=Math.exp(-dt*(wet?5:mix(3,1,B)));home=min(1,home+dt*2.4);const wg=ss(0,1,home);
 for(let k=0;k<K;k++){const c=CH[k];o.copy(c.q).sub(BP[SP]).applyQuaternion(q).add(MP[SP]);put(o,c.p[0]);
  for(let i=1;i<N;i++){c.s[i]*=fresh?0:off;const e=i/(N-1),l=c.l,a=c.L[i]+c.s[i]+amp*(.3+.7*e)*sin(wave-i*.52+c.u*.9)+HEAT.up*.05*e*sin(wave*1.7+c.u*3),x=clamp(c.u*OUT[i]+(sin(c.S[i])+T*.026*sin(sw1-i*.3))*l,l*.75),r=Math.sqrt(l*l-x*x);
   n.copy(o).addScaledVector(R,x).addScaledVector(H,cos(a)*r).addScaledVector(BK,sin(a)*r);
   /* what reaches the ground lies on it, behind him */if(n.y<floor){const dy=min(l,max(0,o.y-floor)),q=Math.sqrt(max(0,l*l-x*x-dy*dy));n.copy(o).addScaledVector(R,x);n.x+=BK.x*q;n.z+=BK.z*q;n.y=floor}
   /* his body holds it out: at once, but it sinks back slowly, so that it does not beat with every step. s: by how much more it is lifted there */const s=deep(n.x,n.y,n.z,1.6);
   if(s>0){n.addScaledVector(bl,s);t.copy(n).sub(o);n.copy(o).addScaledVector(t,l/max(t.length(),1e-3));const s2=deep(n.x,n.y,n.z,1.2);if(s2>0)n.addScaledVector(bl,s2);if(n.y<floor)n.y=floor;t.copy(n).sub(o);const m=atan2(t.dot(BK),t.dot(H))-a;if(m>0)c.s[i]=min(1.6,c.s[i]+m)}
   put(n,t);if(wg<1){/* out of the wings back into the cape */outOf(LOC[k][i],d);t.lerpVectors(d,t,wg)}c.p[i].copy(t);o.copy(n)}}};
/* from his space into the world */
const put=(v,out)=>out.set(P.x+(v.x*ca+v.z*sa)*HS,P.y+v.y*HS,P.z+(v.z*ca-v.x*sa)*HS);
/* W: how his wings are held, see firewings.js */
export const moveCape=(dt,W)=>{if(dt<1e-4)return;open=max(0,min(1,W.o));fire.value+=((P.gl?1:0)-fire.value)*(1-Math.exp(-dt*2.5));burn.value=.93*ss(.18,.95,open);time.value=calm?0:ST.time;const flies=P.gl||W.o>.03,show=!ST.FPV&&!P.hide;a.visible=b.visible=show;
 sa=sin(P.a);ca=cos(P.a);q.copy(BQ[SP]).invert().premultiply(MQ[SP]);
 o.set(P.x,P.y,P.z).sub(was);const far=o.length();o.divideScalar(dt);was.set(P.x,P.y,P.z);if(far>6){o.set(0,0,0);on=false}vel.lerp(o,1-Math.exp(-dt*10));if(!show){on=false;return}
 const sp=vel.length();B=ss(1,9,sp);
 body();world(back.copy(bl));
 if(flies){on=true;for(const c of CH)outOf(c.q,c.p[0]);fly(dt,W);lay();return}
 if(winged){/* the cape again: it goes on from where the wings were */winged=false;home=0;on=false}
 hang(dt,sp);
 lay(true)};
const PUSH=new Float32Array(NV);
const lay=solid=>{/* smooth across the chains */
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const f=j/(M-1)*(K-1),k=min(K-2,f|0),w=f-k,p0=CH[max(0,k-1)].p[i],p1=CH[k].p[i],p2=CH[k+1].p[i],p3=CH[min(K-1,k+2)].p[i],w2=w*w,w3=w2*w,u=(i*M+j)*3;pos[u]=.5*(2*p1.x+(p2.x-p0.x)*w+(2*p0.x-5*p1.x+4*p2.x-p3.x)*w2+(3*p1.x-p0.x-3*p2.x+p3.x)*w3);pos[u+1]=.5*(2*p1.y+(p2.y-p0.y)*w+(2*p0.y-5*p1.y+4*p2.y-p3.y)*w2+(3*p1.y-p0.y-3*p2.y+p3.y)*w3);pos[u+2]=.5*(2*p1.z+(p2.z-p0.z)*w+(2*p0.z-5*p1.z+4*p2.z-p3.z)*w2+(3*p1.z-p0.z-3*p2.z+p3.z)*w3)}
 /* what lies between the chains has to stay outside of him as well. Its neighbours give way a little too, so that he shows through the cloth as a round shape */
 if(solid){const g=1.4;for(let i=1;i<N;i++)for(let j=0;j<M;j++){const k=i*M+j,x=pos[k*3]-P.x,z=pos[k*3+2]-P.z;PUSH[k]=deep((x*ca-z*sa)/HS,(pos[k*3+1]-P.y)/HS,(x*sa+z*ca)/HS,g)}
  for(let z=0;z<3;z++)for(let i=1;i<N;i++)for(let j=0;j<M;j++){const k=i*M+j,l=PUSH[k-(j>0?1:0)],r=PUSH[k+(j<M-1?1:0)],u=PUSH[k-M],d=PUSH[k+(i<N-1?M:0)];PUSH[k]=max(PUSH[k],(l+r)*.48,(u+d)*.42)}
  /* coming out of the wings it takes its shape softly */const in_=ss(0,.6,home);for(let k=M;k<NV;k++)if((PUSH[k]*=in_)>0){pos[k*3]+=back.x*PUSH[k]*HS;pos[k*3+1]+=back.y*PUSH[k]*HS;pos[k*3+2]+=back.z*PUSH[k]*HS}}
 /* normals from the smooth cloth, then the folds on top of it. Where the cloth is pushed together they are deeper */
 const at=(i,j,v)=>v.fromArray(pos,(max(0,min(N-1,i))*M+max(0,min(M-1,j)))*3),L=lay.f??=new Float32Array(NV*8);
 for(let i=0;i<N;i++){const v=i/(N-1),full=WIDE[i]*HS*(K-1)/(M-1);for(let j=0;j<M;j++){at(i,j+1,t).sub(at(i,j-1,n));at(i+1,j,d).sub(at(i-1,j,n));n.crossVectors(d,t).normalize();if(!(n.lengthSq()>.5))n.set(0,0,1);const u=j/(M-1),w=u*PI*2*5+sin(v*2+u*3)*.35,loose=max(0,1-t.length()/2/full),am=(.005+.022*v)*(.75+1.5*loose)*(1-.3*B)*(1-.55*open)*min(1,min(u,1-u)*14),k=(i*M+j)*8;L[k]=n.x;L[k+1]=n.y;L[k+2]=n.z;L[k+3]=sin(w)*am;L[k+4]=cos(w)*am*PI*10;L[k+5]=t.x/2;L[k+6]=t.y/2;L[k+7]=t.z/2}}
 for(let s=0;s<NV;s++){const f=s*8,k=s*3,wl=Math.hypot(L[f+5],L[f+6],L[f+7])||1e-3,sl=-L[f+4]/(M-1)/wl*.9;/* the folds stand out from him and never reach inwards */const am=Math.hypot(L[f+3],L[f+4]/(PI*10)),ou=max(-1,min(1,(L[f]*back.x+L[f+1]*back.y+L[f+2]*back.z)*3)),hi=L[f+3]+am*.9*ou;for(let e=0;e<3;e++)pos[k+e]+=L[f+e]*hi;n.set(L[f]+L[f+5]/wl*sl,L[f+1]+L[f+6]/wl*sl,L[f+2]+L[f+7]/wl*sl).normalize().toArray(nor,k)}
 /* the outline: the same cloth, a centimetre larger all round */
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const k=(i*M+j)*3;o.fromArray(pos,k);const side=j===0?-1:j===M-1?1:0;if(side){at(i,j-side,t);o.addScaledVector(t.sub(o).normalize(),-.013)}if(i===N-1){at(i-1,j,t);t.sub(d.fromArray(pos,k)).normalize();o.addScaledVector(t,-.013)}o.toArray(epos,k)}
 for(const g of[gC,gE])g.attributes.position.needsUpdate=true;gC.attributes.normal.needsUpdate=true};
/* a place on the hem, for sparks. k: 0 to 1 */
export const hem=(k,out)=>out.fromArray(pos,((N-1)*M+Math.round(k*(M-1)))*3);
