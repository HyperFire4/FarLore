/* The long red cape: a net of 9 by 14 points that has weight, catches the air and is stopped by his back and legs. The cloth is laid smoothly
   over it, with folds that deepen towards the hem. Along the hem it always glows a little, as if it had just been taken out of the fire.
   When he flies the same net is spread into two wings: the outer chains become the front edges, the hem the row of long feathers */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,min,max,abs,mix,ss,V,now,calm} from '../world/palette.js';
import {ramp,cam} from '../world/ink.js';
import {HS,bi,BP,BQ} from '../world/hero.js';
import {MP,MQ} from '../world/animation.js';

const K=9,N=14,M=37,NV=M*N,pt=()=>V(0,0,0);
/* the chains, from his right to his left. q: where it is sewn on (centimetres, T-pose), l: the length of one link. The corners hang lowest */
const CH=Array.from({length:K},(_,k)=>{const u=k/(K-1)*2-1,a=u*1.5;return{u,q:V(sin(a)*18.4,142.4+4.6*cos(a)**2,-4.4-13.4*cos(a)),l:106*(1+.09*u*u)/(N-1),p:Array.from({length:N},pt),o:Array.from({length:N},pt),a:pt(),b:pt()}});
/* how wide the cloth is between two chains, from the shoulders to the hem */
const WIDE=Array.from({length:N},(_,i)=>mix(6.6,15.5,(i/(N-1))**.85));

const pos=new Float32Array(NV*3),nor=new Float32Array(NV*3),epos=new Float32Array(NV*3),uv=new Float32Array(NV*2),ix=[];
for(let i=0;i<N;i++)for(let j=0;j<M;j++){const o=i*M+j;uv[o*2]=j/(M-1);uv[o*2+1]=1-i/(N-1);if(i<N-1&&j<M-1)ix.push(o,o+1,o+M,o+1,o+M+1,o+M)}
const mk=p=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(ix);return g},gC=mk(pos),gE=mk(epos);gC.setAttribute('normal',new T.BufferAttribute(nor,3).setUsage(T.DynamicDrawUsage));
const cloth=()=>{const S=1024,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),G='#e2a53a',G2='#7d4a12';x.lineCap=x.lineJoin='round';
 {const g=x.createLinearGradient(0,0,0,S);g.addColorStop(0,'#a01c22');g.addColorStop(.6,'#ac2023');g.addColorStop(1,'#bd2c1e');x.fillStyle=g;x.fillRect(0,0,S,S)}
 /* long folds in a darker red */x.fillStyle='#7f161d';for(const[a,w,y]of[[120,15,180],[196,24,70],[287,13,330],[368,20,40],[452,13,420],[512,17,150],[585,13,380],[662,22,60],[748,13,300],[830,24,90],[910,15,210]]){x.beginPath();x.moveTo(a,y);x.quadraticCurveTo(a+w*1.4,600,a+w*.8,S);x.lineTo(a-w*.7,S);x.quadraticCurveTo(a-w*.1,600,a,y);x.fill()}
 x.strokeStyle='#74141b';for(let i=0;i<4;i++){x.lineWidth=8-i;x.beginPath();x.moveTo(270-i*46,4);x.quadraticCurveTo(512,70+i*48,754+i*46,4);x.stroke()}
 /* woven into the back, red on red: a phoenix that rises */
 x.save();x.translate(512,470);const E='#c93a2c';for(const s of[-1,1]){x.save();x.scale(s,1);x.strokeStyle=E;const f=(w,...p)=>{x.lineWidth=w;x.beginPath();x.moveTo(p[0],p[1]);x.bezierCurveTo(...p.slice(2));x.stroke()};
  for(let i=0;i<7;i++){const a=i/6;f(13-i*.9,14,-10+i*13,80+20*a,-20+i*14,mix(150,205,a),mix(-70,30,a),mix(120,232,a),mix(-215,-20,a))}for(let i=0;i<4;i++)f(11-i,6+i*4,70+i*6,20+i*22,130,10+i*34,190,40+i*36,235-i*24);x.restore()}
 x.fillStyle=E;x.beginPath();x.moveTo(0,-128);x.bezierCurveTo(34,-90,30,0,14,96);x.lineTo(-14,96);x.bezierCurveTo(-30,0,-34,-90,0,-128);x.fill();x.restore();
 /* gold: a double line along the sides and the hem */
 const edge=(w,col,d)=>{x.lineWidth=w;x.strokeStyle=col;x.beginPath();x.moveTo(d*.62,30);x.lineTo(d*.62,S-d);x.lineTo(S-d*.62,S-d);x.lineTo(S-d*.62,30);x.stroke()};edge(26,G,8);edge(4,G2,24);edge(6,G,112);
 const sp=(X,Y,r,a,t,w)=>{x.lineWidth=w;x.beginPath();for(let i=0;i<=26;i++){const u=i/26,q=a+t*u,R=r*(1-.8*u);x[i?'lineTo':'moveTo'](X+cos(q)*R*.72,Y+sin(q)*R)}x.stroke()},bz=(w,...p)=>{x.lineWidth=w;x.beginPath();x.moveTo(p[0],p[1]);x.bezierCurveTo(...p.slice(2));x.stroke()};x.strokeStyle=G;
 /* flames that curl, one after the other, all along the hem */
 for(let i=0;i<9;i++){const X=112+i*100,s=i<4.5?1:-1;if(i===4){bz(9,X-26,S-34,X-30,S-70,X-4,S-70,X,S-98);bz(9,X+26,S-34,X+30,S-70,X+4,S-70,X,S-98);continue}bz(9,X-34*s,S-34,X-30*s,S-86,X+18*s,S-104,X+24*s,S-72);sp(X+8*s,S-70,24,0,s*-5,8);bz(7,X-6*s,S-36,X+14*s,S-34,X+34*s,S-44,X+42*s,S-66)}
 /* and large ones that climb up both sides */
 for(const s of[1,-1])for(const[y,k]of[[S-128,1],[S-330,.86],[S-506,.7]]){const f=(a,b)=>[(s>0?0:S)+s*(16+a*k*.72),y-b*k];x.strokeStyle=G;x.lineWidth=11*k;const q=(...p)=>{x.beginPath();x.moveTo(...f(p[0],p[1]));x.bezierCurveTo(...f(p[2],p[3]),...f(p[4],p[5]),...f(p[6],p[7]));x.stroke()};q(4,0,70,20,84,90,30,128);q(30,128,2,150,8,190,26,214);q(10,30,96,10,140,60,104,96);q(44,60,40,100,66,110,74,92);q(20,140,60,150,84,180,60,206);sp(...f(88,80),24*k,0,s*-5,8*k);sp(...f(52,190),20*k,0,s*5,8*k)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const time={value:0},fire={value:0},wing={value:0},eye={value:0};export const FIRE=fire;
const patch=ink=>s=>{s.uniforms.uT=time;s.uniforms.uF=fire;s.uniforms.uW=wing;s.uniforms.uE=eye;s.vertexShader='varying vec2 vC;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvC=uv;');
 s.fragmentShader=`uniform float uT,uF,uW,uE;varying vec2 vC;float ch(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float cn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ch(i),ch(i+vec2(1.,0.)),f.x),mix(ch(i+vec2(0.,1.)),ch(i+vec2(1.,1.)),f.x),f.y);}\n`+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 float eB=vC.y*(1.-.45*uF)-.105*cn(vec2(vC.x*26.,vC.y*12.-uT*.5));
 /* as wings: nine long feathers on each side, cut deeper towards the tip, with shorter ones laid over them */
 float wa=abs(vC.x-.5)*2.,wf=fract(wa*9.),wt=1.-pow(abs(wf-.5)*2.,2.4);
 if(uW>.001)eB=mix(eB,vC.y-(1.-wt)*mix(.10,.30,wa)-.03*cn(vec2(vC.x*40.,vC.y*14.-uT*.8)),uW);if(eB<-.055*(1.-uW))discard;/* through his own eyes only the outer feathers, or the cloth behind his neck would hang before them */if(uE>.01&&(wa<.42||vC.y>.90))discard;
 ${ink?'':`if(!gl_FrontFacing)diffuseColor.rgb=mix(mix(vec3(.10,.012,.016),vec3(.22,.028,.018),smoothstep(.75,.0,vC.y)),vec3(.34,.03,.02),uW);
 if(uW>.001){vec3 w0=diffuseColor.rgb;/* towards their ends the feathers turn to embers, every one has a golden shaft */
  w0=mix(w0,vec3(.86,.17,.02),smoothstep(.62,.16,vC.y)*.85);w0=mix(w0,vec3(1.,.50,.06),smoothstep(.30,.0,vC.y)*.8);
  float sh=smoothstep(.045,.03,abs(wf-.5))*step(vC.y,.60);w0=mix(w0,vec3(.90,.46,.10),sh);w0*=1.-.55*smoothstep(.06,.03,min(wf,1.-wf))*step(vC.y,.60);
  for(int i=0;i<2;i++){float fi=float(i),r=fract(wa*(8.-fi)+.5*fi),e1=vC.y-(.60+.17*fi)+.10*pow(abs(r-.5)*2.,2.4)*-1.;w0=mix(w0,mix(vec3(.72,.10,.02),w0,smoothstep(.0,.10,e1)),step(0.,e1));w0=mix(w0,vec3(.88,.45,.11),smoothstep(.016,.008,abs(e1)));}
  diffuseColor.rgb=mix(diffuseColor.rgb,w0,uW);}`}`)
 .replace('#include <opaque_fragment>',`${ink?'':`/* burning feathers are never quite in the shade */outgoingLight=max(outgoingLight,diffuseColor.rgb*.80*uW);float gE=eB+.05-.03*sin(uT*2.3+vC.x*21.)*cn(vec2(vC.x*9.,uT));if(gE<.045)outgoingLight=gE<.008?vec3(1.,.80,.34):gE<.022?vec3(1.,.40,.04):outgoingLight+vec3(.42,.08,.0);
 /* cinders that glow up in the cloth above */float cc=ch(floor(vC*vec2(170.,150.)));outgoingLight+=vec3(1.,.36,.03)*step(.992,cc)*smoothstep(.34+.3*uF,.02,vC.y)*(.5+.5*sin(uT*3.+cc*4000.));`}\n#include <opaque_fragment>`)};
const cm=new T.MeshToonMaterial({gradientMap:ramp,side:T.DoubleSide}),em=new T.MeshBasicMaterial({side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:2});em.color=now.ink;cm.onBeforeCompile=patch(0);em.defines={USE_UV:''};em.onBeforeCompile=patch(1);cm.customProgramCacheKey=()=>'cape2';em.customProgramCacheKey=()=>'cape2ink';
const a=new T.Mesh(gC,cm),b=new T.Mesh(gE,em);a.frustumCulled=b.frustumCulled=false;a.castShadow=true;export const capeParts=[a,b];
export const makeCape=()=>{cm.map=cloth()};

/* ---- the wings ---- the same points in the frame of his back, in centimetres (T-pose), and where they belong when the wings are spread */
const LOC=CH.map(()=>Array.from({length:N},pt)),iq=new T.Quaternion(),D=PI/180;let winged=false,open=0,grip=0;
const inBack=(p,v)=>{const x=(p.x-P.x)/HS,z=(p.z-P.z)/HS;return v.set(x*ca-z*sa,(p.y-P.y)/HS,x*sa+z*ca).sub(MP[SP]).applyQuaternion(iq).add(BP[SP])};
const outOf=(v,p)=>{world(p.copy(v).sub(BP[SP]).applyQuaternion(q).add(MP[SP]));return p.set(P.x+p.x*HS,P.y+p.y*HS,P.z+p.z*HS)};
/* a: 0 the chain on his spine, 1 the front edge. e: 0 at the shoulder, 1 at the feather tips */
const spread=(c,i,W,v)=>{const s=c.u<0?-1:1,a=abs(c.u),e=i/(N-1),dv=ss(0,1,W.dive),inner=max(0,-W.bank*s),
  th=mix(mix(5,101-12*W.fast+10*W.flare-inner*10,a**.92),mix(4,36,a),dv)*D,l=(mix(118,262,ss(0,1,a)*.55+a*a*.45)*(1-.07*W.fast-inner*.08))*mix(1,mix(1,.80,a),dv);
  /* the front edge is bent like an arm: up to the wrist, then back */
  let x=sin(th)*l*e,y=-cos(th)*l*e+a*a*(30*sin(min(1,e*1.25)*PI)-34*W.fast*e*e)*(1-dv);
  /* the beat runs from the shoulder to the tip, the tip a little behind */
  const lag=W.beat-.35*e*sin(W.ph)*min(1,W.flap),tm=calm?0:ST.time,phi=(.16+lag*(.34+.42*e)+W.flare*.22+W.bank*s*.10+.10*W.fast*e)*(1-.85*dv)+.42*dv+sin(tm*1.3)*.02;
  const flut=calm?0:(sin(tm*(5+4*W.fast)-e*7+a*5)*2.4+sin(tm*(8+7*W.fast)-e*11-a*9)*1.1*W.fast)*e*e,r=x;x=r*cos(phi);
  const z=-r*sin(phi)-7*sin(e*PI)*(1-.6*a)+flut;const root=ss(0,.12,e);
  v.set(s*(mix(abs(c.q.x),4+a*10,root)+x),mix(c.q.y,143,root)+y,mix(c.q.z,-19,root)+z);return v};
/* through his own eyes the wings would be behind him. So there the outer feathers are held out at both sides of the view, in metres from the eye */
const beside=(c,i,W,v)=>{const s=c.u<0?-1:1,a=abs(c.u),e=i/(N-1),w=calm?0:sin(ST.time*(4+4*W.fast)-e*5+a*4)*.05*e,out=1-a;
 v.set(s*(2.9+e*(-.45+1.15*out)),-1.25+e*(1.65-1.7*out+(W.beat*.75+W.flare*.4)*e+s*W.bank*.25)+w,-.2-e*(3.1-1.3*out-.5*W.fast)).applyQuaternion(cam.quaternion);v.x+=P.x;v.y+=P.y+1.6;v.z+=P.z;return inBack(v,v)};
const fly=(dt,W)=>{const near=W.eye*(1-ss(0,1,W.dive));iq.copy(q).invert();if(!winged){for(let k=0;k<K;k++)for(let i=0;i<N;i++)inBack(CH[k].p[i],LOC[k][i]);winged=true;grip=0}/* however the cape hung in the wind, it is taken hold of softly */grip=min(1,grip+dt*3.5);
 const m=W.o;for(let k=0;k<K;k++){const c=CH[k],a=abs(c.u);for(let i=0;i<N;i++){const L=LOC[k][i],e=i/(N-1);spread(c,i,W,t);if(near>.01)t.lerp(beside(c,i,W,n),near);/* folded it is the cape again */n.copy(c.q);n.x+=c.u*.16*i*c.l;n.y-=i*c.l;n.z-=.10*i*c.l;n.lerp(t,m);
   if(i)L.lerp(n,1-Math.exp(-dt*mix(34,17,e*(1-.3*a))*(.2+.8*grip)));else L.copy(c.q);c.o[i].copy(c.p[i]);outOf(L,c.p[i])}}};
/* the end of the feather at u (0 at his spine, 1 at the front edge) of the wing on side s: where, which way it points, and across it */
export const wingEdge=(s,u,out,dir,side)=>{const j=(M-1)*(.5+s*u*.5),j0=min(M-2,j|0),f=j-j0,at=(i,j,v)=>v.fromArray(pos,(i*M+j)*3);at(N-1,j0,out).lerp(at(N-1,j0+1,d),f);at(N-4,j0,dir).lerp(at(N-4,j0+1,d),f);dir.sub(out).negate().normalize();at(N-1,j0+1,side).sub(at(N-1,j0,d)).normalize();return out};

const o=pt(),t=pt(),n=pt(),d=pt(),wind=pt(),down=pt(),back=pt(),right=pt(),q=new T.Quaternion(),SP=bi('Spine2'),was=pt(),vel=pt(),BODY=[['Hips','Spine2',15.5,14.5],['LeftUpLeg','LeftLeg',13.5,12],['RightUpLeg','RightLeg',13.5,12],['LeftLeg','LeftFoot',12,10],['RightLeg','RightFoot',12,10],['LeftArm','LeftForeArm',11,8.5],['RightArm','RightForeArm',11,8.5]].map(([a,b,r,s])=>[bi(a),bi(b),r,s]);
let on=false,sa=0,ca=1,B=0;export const resetCape=()=>{on=false};
const world=v=>{const x=v.x*ca+v.z*sa;v.z=v.z*ca-v.x*sa;v.x=x;return v};
/* behind his body, arms and legs, never inside of them */
const behind=p=>{const wx=p.x-P.x,wz=p.z-P.z,x=(wx*ca-wz*sa)/HS,y=(p.y-P.y)/HS;let z=(wx*sa+wz*ca)/HS,z0=z;for(const[i,j,r0,r1]of BODY){const A=MP[i],C=MP[j],h=A.y-C.y,u=abs(h)<1?.5:max(0,min(1,(A.y-y)/h)),r=mix(r0,r1,u),dy=y-mix(A.y,C.y,u),dx=x-mix(A.x,C.x,u),k=r*r-dx*dx-dy*dy;if(k>0)z=min(z,mix(A.z,C.z,u)-Math.sqrt(k))}if(z<z0){const m=(z-z0)*HS;p.x+=m*sa;p.z+=m*ca}};
/* a link never grows longer than it is. the upper one stays, the lower one follows */
const pull=(p,q,l)=>{t.copy(q).sub(p);const k=t.length();q.copy(p).addScaledVector(t,l/max(k,1e-5))};
/* W: how his wings are held, see firewings.js */
export const moveCape=(dt,W)=>{if(dt<1e-4)return;open=max(0,min(1,W.o));fire.value+=((P.gl?1:0)-fire.value)*(1-Math.exp(-dt*2.5));wing.value=ss(.15,.9,open);eye.value=ST.FPV?1:0;time.value=calm?0:ST.time;const flies=P.gl||W.o>.03,show=(!ST.FPV||flies)&&!P.hide;a.visible=b.visible=show;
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
 const air=P.swim&&P.gr?5:1.55;
 for(let z=1;z<=steps;z++){const f=z/steps,time=T0-dt*(1-f);
  for(let k=0;k<K;k++){const c=CH[k];c.p[0].lerpVectors(c.a,c.b,f);
   for(let i=1;i<N;i++){const p=c.p[i],e=i/(N-1),g=(3.2+sp*.9)*(.25+.75*e);
    n.copy(p).sub(c.o[i]).divideScalar(h);/* no point is ever faster than he is by more than this, or a jolt would whip it about */d.copy(n).sub(vel);if(d.length()>9)n.copy(vel).add(d.setLength(9));
    wind.copy(right).multiplyScalar(sin(time*(1.1+sp*.55)+k*.75-i*.42)*.16*g).addScaledVector(back,.30+sin(time*(1.7+sp*.75)-i*.55+k*.5)*.17*g);wind.y+=sin(time*2.3-i*.6+k)*.07*g+max(0,-vel.y-5)*-.72;
    const k1=1/(1+air*h);n.y-=(P.swim&&P.gr?1.2:9.8)*h;n.addScaledVector(wind,air*h).multiplyScalar(k1);
    c.o[i].copy(p);p.addScaledVector(n,h)}}
  for(let it=0;it<4;it++){
   for(let i=1;i<N;i++){const w=WIDE[i]*HS;for(let k=0;k<K-1;k++){const p=CH[k].p[i],r=CH[k+1].p[i];t.copy(r).sub(p);const l=t.length()||1e-5,m=l>w?(l-w)/l*.5:l<w*.62?(l-w*.62)/l*.15:0;if(m){p.addScaledVector(t,m);r.addScaledVector(t,-m)}}}
   for(const c of CH)for(let i=1;i<N;i++){const p=c.p[i-1],r=c.p[i];t.copy(r).sub(p);const l=t.length()||1e-5,m=(l-c.l*HS)/l;if(i>1){p.addScaledVector(t,m*.5);r.addScaledVector(t,-m*.5)}else r.addScaledVector(t,-m);
    /* only a sharp crease is smoothed out: cloth hangs, it does not stand */if(i>1){const q=c.p[i-2];t.copy(q).add(r).multiplyScalar(.5).sub(p);const f=t.length()/(c.l*HS),b=.25*ss(.3,.7,f);if(b){if(i>2)p.addScaledVector(t,b);r.addScaledVector(t,-b*.5)}}}}
  /* the last word: true lengths, outside of his body, above the ground. The old place moves along, so none of this throws the cloth about */
  for(const c of CH)for(let i=1;i<N;i++){const p=c.p[i];d.copy(p);pull(c.p[i-1],p,c.l*HS);if(upright>.5)behind(p);else{o.set(P.x,P.y,P.z).add(world(n.copy(MP[SP]).multiplyScalar(HS)));const m=.17-t.copy(p).sub(o).dot(back);if(m>0)p.addScaledVector(back,m)}
   if(P.gr&&!P.swim&&p.y<P.y+.05)p.y=P.y+.05;c.o[i].add(p).sub(d)}}
 lay()};
const lay=()=>{/* smooth across the chains */
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const f=j/(M-1)*(K-1),k=min(K-2,f|0),w=f-k,p0=CH[max(0,k-1)].p[i],p1=CH[k].p[i],p2=CH[k+1].p[i],p3=CH[min(K-1,k+2)].p[i],w2=w*w,w3=w2*w,u=(i*M+j)*3;pos[u]=.5*(2*p1.x+(p2.x-p0.x)*w+(2*p0.x-5*p1.x+4*p2.x-p3.x)*w2+(3*p1.x-p0.x-3*p2.x+p3.x)*w3);pos[u+1]=.5*(2*p1.y+(p2.y-p0.y)*w+(2*p0.y-5*p1.y+4*p2.y-p3.y)*w2+(3*p1.y-p0.y-3*p2.y+p3.y)*w3);pos[u+2]=.5*(2*p1.z+(p2.z-p0.z)*w+(2*p0.z-5*p1.z+4*p2.z-p3.z)*w2+(3*p1.z-p0.z-3*p2.z+p3.z)*w3)}
 /* normals from the smooth cloth, then the folds on top of it. Where the cloth is pushed together they are deeper */
 const at=(i,j,v)=>v.fromArray(pos,(max(0,min(N-1,i))*M+max(0,min(M-1,j)))*3),L=lay.f??=new Float32Array(NV*8);
 for(let i=0;i<N;i++){const v=i/(N-1),full=WIDE[i]*HS*(K-1)/(M-1);for(let j=0;j<M;j++){at(i,j+1,t).sub(at(i,j-1,n));at(i+1,j,d).sub(at(i-1,j,n));n.crossVectors(d,t).normalize();if(!(n.lengthSq()>.5))n.set(0,0,1);const u=j/(M-1),w=u*PI*2*7+sin(v*2.6+u*5)*.6,loose=max(0,1-t.length()/2/full),am=(.005+.022*v)*(.75+1.5*loose)*(1-.3*B)*(1-.55*open)*min(1,min(u,1-u)*14),k=(i*M+j)*8;L[k]=n.x;L[k+1]=n.y;L[k+2]=n.z;L[k+3]=sin(w)*am;L[k+4]=cos(w)*am*PI*14;L[k+5]=t.x/2;L[k+6]=t.y/2;L[k+7]=t.z/2}}
 for(let s=0;s<NV;s++){const f=s*8,k=s*3,wl=Math.hypot(L[f+5],L[f+6],L[f+7])||1e-3,sl=-L[f+4]/(M-1)/wl*.9;for(let e=0;e<3;e++)pos[k+e]+=L[f+e]*L[f+3];n.set(L[f]+L[f+5]/wl*sl,L[f+1]+L[f+6]/wl*sl,L[f+2]+L[f+7]/wl*sl).normalize().toArray(nor,k)}
 /* the outline: the same cloth, a centimetre larger all round */
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const k=(i*M+j)*3;o.fromArray(pos,k);const side=j===0?-1:j===M-1?1:0;if(side){at(i,j-side,t);o.addScaledVector(t.sub(o).normalize(),-.013)}if(i===N-1){at(i-1,j,t);t.sub(d.fromArray(pos,k)).normalize();o.addScaledVector(t,-.013)}o.toArray(epos,k)}
 for(const g of[gC,gE])g.attributes.position.needsUpdate=true;gC.attributes.normal.needsUpdate=true};
/* a place on the hem, for sparks. k: 0 to 1 */
export const hem=(k,out)=>out.fromArray(pos,((N-1)*M+Math.round(k*(M-1)))*3);
