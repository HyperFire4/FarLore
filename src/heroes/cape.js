/* The bright red cape: a net of 9 by 14 points that has weight, catches the air and is stopped by his back and legs. It is painted like a drawing:
   flat red, a few broad folds, a gold border and a hem of clean flames. When he flies it spreads and burns away from the hem upwards, and the
   feathers of his wings grow out of the fire (firewings.js). When he lands it comes back the same way */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,min,max,abs,mix,ss,V,now,calm} from '../world/palette.js';
import {ramp} from '../world/ink.js';
import {HS,bi,BP,BQ} from '../world/hero.js';
import {MP,MQ} from '../world/animation.js';
import {dark} from './flame.js';

const K=9,N=14,M=37,NV=M*N,pt=()=>V(0,0,0);
/* the chains, from his right to his left. q: where it is sewn on (centimetres, T-pose), l: the length of one link. The corners hang lowest */
const CH=Array.from({length:K},(_,k)=>{const u=k/(K-1)*2-1,a=u*1.5;return{u,q:V(sin(a)*18.4,142.4+4.6*cos(a)**2,-4.4-13.4*cos(a)),l:106*(1+.09*u*u)/(N-1),p:Array.from({length:N},pt),o:Array.from({length:N},pt),a:pt(),b:pt()}});
/* how wide the cloth is between two chains, from the shoulders to the hem */
const WIDE=Array.from({length:N},(_,i)=>mix(6.6,15.5,(i/(N-1))**.85));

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
   if(i)L.lerp(n,1-Math.exp(-dt*mix(34,17,e*(1-.3*a))*(.2+.8*grip)));else L.copy(c.q);c.o[i].copy(c.p[i]);outOf(L,c.p[i])}}};

const o=pt(),t=pt(),n=pt(),d=pt(),wind=pt(),down=pt(),back=pt(),right=pt(),q=new T.Quaternion(),SP=bi('Spine2'),was=pt(),vel=pt(),BODY=[['Hips','Spine2',18,16],['LeftUpLeg','LeftLeg',17,13],['RightUpLeg','RightLeg',17,13],['LeftLeg','LeftFoot',12,10],['RightLeg','RightFoot',12,10],['LeftArm','LeftForeArm',12.5,9],['RightArm','RightForeArm',12.5,9]].map(([a,b,r,s])=>[bi(a),bi(b),r,s]);
let on=false,sa=0,ca=1,B=0;export const resetCape=()=>{on=false};
const world=v=>{const x=v.x*ca+v.z*sa;v.z=v.z*ca-v.x*sa;v.x=x;return v};
/* behind his body, arms and legs, never inside of them */
const behind=p=>{const wx=p.x-P.x,wz=p.z-P.z,x=(wx*ca-wz*sa)/HS,y=(p.y-P.y)/HS;let z=(wx*sa+wz*ca)/HS,z0=z;for(const[i,j,r0,r1]of BODY){const A=MP[i],C=MP[j],h=A.y-C.y,u=abs(h)<1?.5:max(0,min(1,(A.y-y)/h)),r=mix(r0,r1,u),dy=y-mix(A.y,C.y,u),dx=x-mix(A.x,C.x,u),k=r*r-dx*dx-dy*dy;if(k>0)z=min(z,mix(A.z,C.z,u)-Math.sqrt(k))}if(z<z0){const m=(z-z0)*HS;p.x+=m*sa;p.z+=m*ca}};
/* a link never grows longer than it is. the upper one stays, the lower one follows */
const pull=(p,q,l)=>{t.copy(q).sub(p);const k=t.length();q.copy(p).addScaledVector(t,l/max(k,1e-5))};
/* W: how his wings are held, see firewings.js */
export const moveCape=(dt,W)=>{if(dt<1e-4)return;open=max(0,min(1,W.o));fire.value+=((P.gl?1:0)-fire.value)*(1-Math.exp(-dt*2.5));burn.value=.93*ss(.18,.95,open);time.value=calm?0:ST.time;const flies=P.gl||W.o>.03,show=!ST.FPV&&!P.hide;a.visible=b.visible=show;
 sa=sin(P.a);ca=cos(P.a);q.copy(BQ[SP]).invert().premultiply(MQ[SP]);
 o.set(P.x,P.y,P.z).sub(was);const far=o.length();o.divideScalar(dt);was.set(P.x,P.y,P.z);if(far>6){o.set(0,0,0);on=false}vel.lerp(o,1-Math.exp(-dt*10));if(!show){on=false;return}
 const sp=vel.length(),T0=calm?0:ST.time;B=ss(1,9,sp);
 t.set(0,1,0).applyQuaternion(q);const upright=ss(.35,.8,t.y);world(back.set(0,0,-1).applyQuaternion(q));world(right.set(1,0,0).applyQuaternion(q));
 for(const c of CH){c.a.copy(on?c.p[0]:V(0,0,0));world(o.copy(c.q).sub(BP[SP]).applyQuaternion(q).add(MP[SP]));c.b.set(P.x+o.x*HS,P.y+o.y*HS,P.z+o.z*HS);
  if(!on){world(down.set(0,-1,-.16)).addScaledVector(right,c.u*.16).normalize();c.a.copy(c.b);c.p.forEach((p,i)=>{p.copy(c.b).addScaledVector(down,i*c.l*HS);c.o[i].copy(p)})}}
 if(flies){on=true;for(const c of CH)c.p[0].copy(c.b);fly(dt,W);lay();return}
 if(winged){/* the cape again: it goes on from where the wings were, with his own speed */winged=false;for(const c of CH)c.p.forEach((p,i)=>c.o[i].copy(p).addScaledVector(vel,-dt/3))}
 const steps=on?max(1,min(3,Math.round(dt*60))):4,h=min(dt,.05)/steps;on=true;
 /* he feels the wind of his own speed, and a light breeze when he stands. Falling fast must not throw it over his head */
 const air=P.swim&&P.gr?5:.85;
 for(let z=1;z<=steps;z++){const f=z/steps,time=T0-dt*(1-f);
  for(let k=0;k<K;k++){const c=CH[k];c.p[0].lerpVectors(c.a,c.b,f);
   for(let i=1;i<N;i++){const p=c.p[i],e=i/(N-1),g=(2.6+sp*.72)*(.25+.75*e);
    n.copy(p).sub(c.o[i]).divideScalar(h);/* no point is ever faster than he is by more than this, or a jolt would whip it about */d.copy(n).sub(vel);/* and it calms down soon */d.multiplyScalar(Math.exp(-h*3.2));if(d.length()>5)d.setLength(5);n.copy(vel).add(d);
    wind.copy(right).multiplyScalar(sin(time*(.9+sp*.34)+k*.35-i*.30)*.07*g).addScaledVector(back,.30+sin(time*(1.2+sp*.42)-i*.38+k*.2)*.08*g);wind.y+=sin(time*1.6-i*.4+k*.4)*.03*g+max(0,-vel.y-5)*-.72;
    const k1=1/(1+air*h);n.y-=(P.swim&&P.gr?1.2:9.8)*h;n.addScaledVector(wind,air*h).multiplyScalar(k1);
    c.o[i].copy(p);p.addScaledVector(n,h)}}
  for(let it=0;it<4;it++){
   for(let i=1;i<N;i++){const w=WIDE[i]*HS;for(let k=0;k<K-1;k++){const p=CH[k].p[i],r=CH[k+1].p[i];t.copy(r).sub(p);const l=t.length()||1e-5,m=l>w?(l-w)/l*.5:l<w*.62?(l-w*.62)/l*.15:0;if(m){p.addScaledVector(t,m);r.addScaledVector(t,-m)}}}
   for(const c of CH)for(let i=1;i<N;i++){const p=c.p[i-1],r=c.p[i];t.copy(r).sub(p);const l=t.length()||1e-5,m=(l-c.l*HS)/l;if(i>1){p.addScaledVector(t,m*.5);r.addScaledVector(t,-m*.5)}else r.addScaledVector(t,-m);
    /* only a sharp crease is smoothed out: cloth hangs, it does not stand */if(i>1){const q=c.p[i-2];t.copy(q).add(r).multiplyScalar(.5).sub(p);const f=t.length()/(c.l*HS),b=.40*ss(.16,.5,f);if(b){if(i>2)p.addScaledVector(t,b);r.addScaledVector(t,-b*.5)}}}}
  /* the last word: true lengths, outside of his body, above the ground. The old place moves along, so none of this throws the cloth about */
  for(const c of CH)for(let i=1;i<N;i++){const p=c.p[i];d.copy(p);pull(c.p[i-1],p,c.l*HS);if(upright>.5)behind(p);else{o.set(P.x,P.y,P.z).add(world(n.copy(MP[SP]).multiplyScalar(HS)));const m=.17-t.copy(p).sub(o).dot(back);if(m>0)p.addScaledVector(back,m)}
   if(P.gr&&!P.swim&&p.y<P.y+.05)p.y=P.y+.05;c.o[i].add(p).sub(d)}}
 lay()};
const lay=()=>{/* smooth across the chains */
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const f=j/(M-1)*(K-1),k=min(K-2,f|0),w=f-k,p0=CH[max(0,k-1)].p[i],p1=CH[k].p[i],p2=CH[k+1].p[i],p3=CH[min(K-1,k+2)].p[i],w2=w*w,w3=w2*w,u=(i*M+j)*3;pos[u]=.5*(2*p1.x+(p2.x-p0.x)*w+(2*p0.x-5*p1.x+4*p2.x-p3.x)*w2+(3*p1.x-p0.x-3*p2.x+p3.x)*w3);pos[u+1]=.5*(2*p1.y+(p2.y-p0.y)*w+(2*p0.y-5*p1.y+4*p2.y-p3.y)*w2+(3*p1.y-p0.y-3*p2.y+p3.y)*w3);pos[u+2]=.5*(2*p1.z+(p2.z-p0.z)*w+(2*p0.z-5*p1.z+4*p2.z-p3.z)*w2+(3*p1.z-p0.z-3*p2.z+p3.z)*w3)}
 /* normals from the smooth cloth, then the folds on top of it. Where the cloth is pushed together they are deeper */
 const at=(i,j,v)=>v.fromArray(pos,(max(0,min(N-1,i))*M+max(0,min(M-1,j)))*3),L=lay.f??=new Float32Array(NV*8);
 for(let i=0;i<N;i++){const v=i/(N-1),full=WIDE[i]*HS*(K-1)/(M-1);for(let j=0;j<M;j++){at(i,j+1,t).sub(at(i,j-1,n));at(i+1,j,d).sub(at(i-1,j,n));n.crossVectors(d,t).normalize();if(!(n.lengthSq()>.5))n.set(0,0,1);const u=j/(M-1),w=u*PI*2*5+sin(v*2+u*3)*.35,loose=max(0,1-t.length()/2/full),am=(.005+.022*v)*(.75+1.5*loose)*(1-.3*B)*(1-.55*open)*min(1,min(u,1-u)*14),k=(i*M+j)*8;L[k]=n.x;L[k+1]=n.y;L[k+2]=n.z;L[k+3]=sin(w)*am;L[k+4]=cos(w)*am*PI*10;L[k+5]=t.x/2;L[k+6]=t.y/2;L[k+7]=t.z/2}}
 for(let s=0;s<NV;s++){const f=s*8,k=s*3,wl=Math.hypot(L[f+5],L[f+6],L[f+7])||1e-3,sl=-L[f+4]/(M-1)/wl*.9;for(let e=0;e<3;e++)pos[k+e]+=L[f+e]*L[f+3];n.set(L[f]+L[f+5]/wl*sl,L[f+1]+L[f+6]/wl*sl,L[f+2]+L[f+7]/wl*sl).normalize().toArray(nor,k)}
 /* the outline: the same cloth, a centimetre larger all round */
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const k=(i*M+j)*3;o.fromArray(pos,k);const side=j===0?-1:j===M-1?1:0;if(side){at(i,j-side,t);o.addScaledVector(t.sub(o).normalize(),-.013)}if(i===N-1){at(i-1,j,t);t.sub(d.fromArray(pos,k)).normalize();o.addScaledVector(t,-.013)}o.toArray(epos,k)}
 for(const g of[gC,gE])g.attributes.position.needsUpdate=true;gC.attributes.normal.needsUpdate=true};
/* a place on the hem, for sparks. k: 0 to 1 */
export const hem=(k,out)=>out.fromArray(pos,((N-1)*M+Math.round(k*(M-1)))*3);
