/* The flame bow. Press and he holds out his open hand: sparks, a spiral of fire, and the bow is there. Hold to draw, and an arrow burns up on the
   string. Let go to shoot. As long as he does not aim, he moves as he always does and the bow hangs loosely in his hand. When he draws, the moves of
   an archer (archer-anim.json) are laid over whatever his legs are doing, his hands are led exactly to the bow and the string, and his back towards the target. Lengths of the pose are centimetres on the
   skeleton, as seen from him: x to his left, y up, z the way he faces. Everything that flies is in metres in the world */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,V,calm} from '../world/palette.js';
import {S as SCENE,R,cam} from '../world/ink.js';
import {H,WATER} from '../world/land.js';
import {A} from '../world/region.js';
import {HS,bi,BN,BP,BQ} from '../world/hero.js';
import {MP,MQ,LP,LQ,MV,AS,twist,reach,refresh,shift,clipPose} from '../world/animation.js';
import {lookRound,castFar,cast} from '../world/collide.js';
import {floorY,setView} from '../world/walk.js';
import {FOES,hitFoe,aimAt} from '../world/yard.js';
import {FOLK} from '../people/crowd.js';
import * as F from './flame.js';
import {HEAT} from './cape.js';
import * as C4 from './charge.js';

/* form: how much of the bow is there, 0 to 1. draw: how far the string is pulled. nock: how much of the arrow is there. hold, aim: how far his body has gone into
   the pose. arch: how much of the archer's moves is laid over him. on, f: which of the archer's moves he is in, and how far */
const B={down:false,want:false,call:false,on:null,f:0,form:0,draw:0,nock:0,hold:0,aim:0,arch:0,str:0,still:0,kick:0,heat:0,rate:1,cam:0,shots:0,punch:0,pow:0,ready:0,rest:0,palm:0,spell:null,gift:false,quick:0,last:-9,hurt:null};export const BOW=B;
export const RANGE=140;
export const able=()=>ST.mode==='play'&&!ST.open&&!P.dive&&!P.ride&&!P.sit&&!P.edge&&!P.climb&&!P.sea&&!(P.swim&&P.gr)&&!P.hide;
const busy=()=>P.act||P.roll||P.turn;
const go=(on,f,fade=.12)=>{B.on=on;B.f=f;for(let m=0;m<MV.length;m++)FROM.q[m].copy(CUR.q[m]);FROM.h.copy(CUR.h);B.fade=B.fade0=fade};
/* the bow is only ever seen from behind him. Whoever looks through his eyes gets that view back when the bow is gone. eyes: whether he does */
let eyes=false;const seeBow=()=>{if(!ST.FPV)return;eyes=true;setView(false);ST.camD=1.7;ST.onView?.()},seeAgain=()=>{if(!eyes)return;eyes=false;if(ST.mode==='play'){setView(true);ST.onView?.()}};
/* the view button while the bow is out: it only chooses the view for afterwards */
export const viewLater=()=>{if(!B.call&&!B.on)return null;eyes=!eyes;return eyes};
/* the great attack keeps that view itself */export const wasEyes=()=>eyes,noEyes=()=>{eyes=false},look2=()=>{seeBow();look()};
export const press=i=>{if(i||!able())return false;B.down=true;B.call=true;seeBow();look();return true};
/* a short press only calls the bow. Once it is there, a short press shoots a quick arrow */
export const release=i=>{if(i)return;if(B.down&&B.form>=1)B.want=true;B.down=false};
/* put it away: the fire runs back into his hand */
/* a special shot: he calls the bow if need be, draws, and shoots by himself. s: {aim(v): puts the target into v, fire(p,d): called in place of an arrow, keep(): true as long as he
   shall hold it, slow: he takes his time} */
export const spell=s=>{B.spell=s;B.want=false;B.call=true;s.aim(aimP);seeBow();look()};
export const stop=at=>{B.down=B.want=B.call=false;B.spell=null;if(at)Object.assign(B,{on:null,form:0,draw:0,nock:0,hold:0,aim:0,arch:0,str:0,still:0,kick:0,heat:0,cam:0})};
export const armed=()=>B.call&&ST.mode==='play'&&!P.gl;
export const stow=()=>{if(!armed())return false;stop();return true};
export const reset=()=>{stop(true);seeAgain();warm=false;for(const o of FLY)o.t=9;F.clearFire();C4.clear();for(const m of parts())m.visible=false;dot(false)};
const aiming=()=>B.call&&(B.down||B.want||B.spell||B.gift||B.on==='brecoil'&&B.f<9)&&able();
export const isAiming=()=>B.cam>.02||aiming();

/* ---- shapes ---- in the bow's own measure: y up along it, z towards the target, the grip in the middle, centimetres */
const LIMB=76,back=u=>7*sin(min(1,u*1.25)*PI)*.9-25*u*u+15*ss(.72,1,u)*(u-.72)*3.2;/* curved away from him, and back at the tips */
const limb=(s,u)=>V(0,s*(4+LIMB*u),back(u)+1);
/* limbs of carved gold, broken into flames along their back, with a crescent on both sides of the grip. Towards the ends the gold is fire */
const makeBow=()=>{const L=[];let id=0;const gold=(P,w,d,seg,k=2)=>{L.push([F.solid(P,w,d,k,0,seg),id,k],[F.solid(P,w,d,3,.62,seg),id++,3])};
 gold([V(0,-13,.4),V(0,-5,1.4),V(0,5,1.4),V(0,13,.4)],()=>1.45,()=>1.6,10,4);
 for(const s of[1,-1]){const c=(...p)=>p.map(([y,z])=>V(0,s*y,z));
  gold(Array.from({length:9},(_,i)=>limb(s,.12+i/8*.88)),t=>mix(2.4,.7,t),t=>mix(3.3,.9,t**.7),16);
  /* the crescents: a great horn forwards, a smaller one back */
  gold(c([11.4,-2.4],[12.4,3],[15,8.6],[20.5,12.6],[26.6,12.6]),t=>1.9*(1-t*.7),t=>.35+3.3*sin(min(1,t*1.1+.2)*PI)**.8,10);gold(c([11.6,1],[12.9,-3.8],[16.6,-7.4],[22,-8]),t=>1.7*(1-t*.7),t=>.3+2.4*sin(min(1,t*1.1+.2)*PI)**.8,8);
  /* a wing of golden flames on the lower part of the limb */
  for(const[u,l,k]of[[.17,25,1.35],[.27,25,1.1],[.37,22,.8]]){const a=limb(s,u),d=limb(s,u+.06).sub(a).normalize(),p=(f,o)=>a.clone().addScaledVector(d,f*l).add(V(0,0,o*k));gold([p(-.25,.2),p(.12,4.6),p(.5,8.4),p(1,9.6)],t=>1.7*(1-t*.75),t=>.25+2.9*k*sin(min(1,t+.12)*PI)**.8,8)}
  /* true fire on the outer half: tongues that lick off its back, and small ones to both sides */
  for(let i=0;i<5;i++){const u=.50+i*.10,a=limb(s,u),d=limb(s,min(1,u+.05)).sub(a).normalize(),l=[17,21,17,20,14][i];for(const r of[0,i%2?1:-1]){const f=d.clone().add(V(r*.38,0,r?-.05:.55)).normalize(),n=r?V(0,0,1):V(1,0,0),q=r?.75:1,p=k=>a.clone().addScaledVector(f,l*q*k).add(V(0,s*5*k*k,2*k*(1-k)));L.push([F.lick([p(-.1),p(.35),p(.7),p(1)],[3.4,3.8,3.2,3,2.4][i]*q,n.addScaledVector(f,-f.dot(n)).normalize()),id++,0])}}
  /* the tip: one long flame that curls forwards */
  for(const r of[0,-.8,.8]){const a=limb(s,.95),p=(y,z)=>V(r*y*.12,a.y+s*y,a.z+z);L.push([F.lick([p(-8,-1),p(5,1),p(15,6),p(25,r?9:15)],3.6,V(cos(r),0,sin(r))),id++,0])}}
 return F.shape(L)};
/* an arrow: the nock at 0, flying along z */
const ALEN=80,makeArrow=()=>{const L=[[F.bar([V(0,0,0),V(0,0,ALEN*.5),V(0,0,ALEN-6)],.75,.75,2,5),0,1]];let id=1;
 for(let i=0;i<4;i++){const q=i/4*PI,n=V(-sin(q),cos(q),0);/* the head: a broad blade of light, as a cross */if(i%2===0){const g=new T.BufferGeometry(),s=V(cos(q),sin(q),0),v=[[0,ALEN+9,0],[4.6,ALEN-7,.6],[0,ALEN-3,0],[-4.6,ALEN-7,.6]];g.setAttribute('position',new T.Float32BufferAttribute(v.flatMap(([a,z])=>[s.x*a,s.y*a,z]),3));g.setAttribute('uv',new T.Float32BufferAttribute(v.flatMap(([,,y])=>[.5,y]),2));g.setIndex([0,1,2,0,2,3]);L.push([g,id++,1])}
  for(const s of[1,-1]){const c=V(cos(q)*s,sin(q)*s,0);if(i%2===0)L.push([F.lick([c.clone().multiplyScalar(.4).setZ(21),c.clone().multiplyScalar(3.4).setZ(12),c.clone().multiplyScalar(5.4).setZ(2),c.clone().multiplyScalar(5.6).setZ(-7)],2.7,n),id++,0])}}
 return F.shape(L)};
const MAXA=18;export const FLY=Array.from({length:MAXA},()=>({t:9,p:V(0,0,0),v:V(0,0,0),d:V(0,0,1),st:0,pow:1,hot:0,left:0,from:V(0,0,0),foe:null,off:V(0,0,0),tail:Array.from({length:9},()=>V(0,0,0))}));let na=0;
export const shapes=()=>[bow.geometry,arrows.geometry];export const bowNow=()=>bow;export {limb,ALEN};
let bow,arrows;export const parts=()=>[bow,arrows,F.fxMesh];
export const make=()=>{bow=new T.Mesh(makeBow(),F.flameM({uUp:{value:LIMB+4},uForm:{value:0}}));bow.matrixAutoUpdate=false;arrows=new T.InstancedMesh(makeArrow(),F.flameM(),MAXA+3);arrows.instanceMatrix.setUsage(T.DynamicDrawUsage);for(const m of[bow,arrows]){m.frustumCulled=false;m.visible=false}
 /* the shaders are made ready now, so that the first shot does not make the picture stutter */const s=new T.Scene(),l=parts();for(const m of l)m.visible=true;s.add(...l);try{R.compile(s,cam,SCENE)}catch(e){}for(const m of l){m.visible=false;m.removeFromParent()}};

/* ---- aiming: what lies under the small mark in the middle of the picture ---- */
const eye=V(0,0,0),dir=V(0,0,1),aimP=V(0,0,0),u=V(0,0,0),v=V(0,0,0),w=V(0,0,0),chest=V(0,0,0);let told=false,seen=0,on=null;
const dot=g=>{if(g!==told)ST.onAim?.(told=g)};
const look=()=>{seen=.7;lookRound(P.x,P.y,P.z,RANGE)};
/* the first thing on a line: how far, and what it is */
const trace=(o,d,len,fat=0)=>{let best=castFar(o.x,o.y,o.z,d.x,d.y,d.z,len),foe=null,kind=best<Infinity?'wall':null;best=min(best,len);
 /* the slope of a valley is not a body, so feel along the ground, with short steps near him and longer ones far away. Bridges, terraces and floors under a roof count too */
 {const low=(k,y0)=>{const x=o.x+d.x*k,z=o.z+d.z*k,y=o.y+d.y*k;return max(H(x,z),A.ground(x,z,max(y,y0)))>y};let p=0;for(let k=.4;;k+=max(.4,min(3,k*.06))){const q=min(k,best),y0=o.y+d.y*p;if(low(q,y0)){let a=p,b=q;for(let i=0;i<8;i++){const m=(a+b)/2;low(m,y0)?b=m:a=m}if(b<best||!kind){best=max(0,b);kind='ground'}break}if(q>=best)break;p=q}}
 if(d.y<0){const W=WATER(o.x,o.z),k=(W-o.y)/d.y;if(k>=0&&k<best){const x=o.x+d.x*k,z=o.z+d.z*k,W2=WATER(x,z);if(W2>H(x,z)+.05&&abs(W2-W)<.5){best=k;kind='water'}}}
 const body=(b,r,h)=>{const x=o.x-b.x,z=o.z-b.z,a=d.x*d.x+d.z*d.z,B2=x*d.x+z*d.z,c=x*x+z*z-r*r,q=B2*B2-a*c;if(q<0||a<1e-6)return;const k=max(0,(-B2-Math.sqrt(q))/a);if(c>0&&-B2<0||k>best)return;const y=o.y+d.y*k-b.y;return y>-.2&&y<h?k:undefined};
 if(A.id==='town'){for(const f of FOES){if(f.down)continue;const k=body(f,f.r+fat,f.h+fat);if(k!==undefined&&k<best){best=k;kind='foe';foe=f}}
  for(const f of FOLK){if(abs(f.x-o.x)>len+1||abs(f.z-o.z)>len+1)continue;const k=body(f,.42,1.9);if(k!==undefined&&k<best){best=k;kind='folk';foe=f}}}
 return kind?{d:best,kind,foe}:null};
export const aimed=()=>({p:aimP,on,eye,dir,find:()=>{findAim();sharp()},look});
const findAim=()=>{cam.getWorldDirection(dir);cam.getWorldPosition(eye);chest.set(P.x,P.y+1.45,P.z);/* from the eye, but only what lies beyond him */const t0=max(0,u.copy(chest).sub(eye).dot(dir)+.6);u.copy(eye).addScaledVector(dir,t0);const h=trace(u,dir,RANGE,.12);on=h;aimP.copy(u).addScaledVector(dir,h?max(h.d,2.5):RANGE*.8)};
/* what is really to be seen under the dot, leaf by leaf: only the one point in the middle is drawn again, beyond him, and its depth read back. That costs a little, so only the
   attacks that strike a whole field ask for it, once. Returns the distance, or null for the sky */
let probe=null,warm=false;const peek=from=>{if(!probe){const t=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)}),o=new T.WebGLRenderTarget(1,1),s=new T.Scene();/* so that everything is drawn with the very shaders of the picture, and none has to be made anew */t.isXRRenderTarget=true;t.texture.colorSpace=T.SRGBColorSpace;s.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{d:{value:t.depthTexture}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform highp sampler2D d;void main(){float z=texture2D(d,vec2(.5)).r;vec3 k=fract(z*vec3(1.,255.,65025.));k.xy-=k.yz/255.;gl_FragColor=vec4(k,z<1.?1.:0.);}'})));s.children[0].frustumCulled=false;probe={t,o,s,c:new T.PerspectiveCamera(.12,1,1,500),q:new T.Camera(),px:new Uint8Array(4)}}
 const{t,o,s,c,q,px}=probe,was=R.getRenderTarget(),sh=R.shadowMap.autoUpdate;c.near=max(.2,from);c.updateProjectionMatrix();c.position.copy(eye);c.quaternion.copy(cam.quaternion);c.updateMatrixWorld();R.shadowMap.autoUpdate=false;
 try{R.setRenderTarget(t);R.clear();R.render(SCENE,c);R.setRenderTarget(o);R.render(s,q);R.readRenderTargetPixels(o,0,0,1,1,px)}catch(e){px[3]=9}R.setRenderTarget(was);R.shadowMap.autoUpdate=sh;if(px[3]===9)return undefined;if(!px[3])return null;
 const z=px[0]/255+px[1]/65025+px[2]/16581375,n=c.near,f=c.far;return n*f/(f-z*(f-n))};
const sharp=()=>{const from=u.distanceTo(eye),d=peek(from);if(d===undefined)return;const h=on,k=h?h.d+from:1e9;if(d===null){if(h?.kind!=='water')on=null;return}if(h?.kind==='water'&&k<d)return;const D=max(d-from,.5);on={d:D,kind:h&&abs(k-d)<1.2?h.kind:'wall',foe:h&&abs(k-d)<1.2?h.foe:null};aimP.copy(eye).addScaledVector(dir,max(d,from+.5))};
/* called with the finished camera. While he aims it looks over his right shoulder, so that he does not stand in front of his own target */
export const view=(c,dt)=>{const a=aiming();if(!ST.FPV&&B.cam>.002&&!ST.cine){const s=ss(0,1,B.cam),sx=cos(ST.yaw),sz=-sin(ST.yaw);let d=.62*s;const o=c.position,k=cast(o.x,o.y,o.z,sx,0,sz,d+.25);if(k<Infinity)d=max(0,k-.25);o.x+=sx*d;o.z+=sz*d;o.y+=.10*s;c.updateMatrixWorld()}
 if(!calm&&!ST.cine){const s=.0045*B.heat*B.heat+.05*B.punch**3*B.pow;if(s>.0004){const t=ST.time,o=c.position;o.x+=sin(t*47)*s;o.y+=sin(t*53+1)*s;o.z+=sin(t*41+2)*s;c.updateMatrixWorld()}}
 if(!a){dot(false);return}if(B.spell){B.spell.aim(aimP);dot(false);return}if((seen-=.016)<0)look();findAim();dot(on?.kind==='foe'||!!on&&on.kind!=='folk'&&on.d>4)};
export const zoom=()=>mix(1,.66,ss(0,1,B.cam))-.07*B.heat+.10*B.punch*B.pow;

/* ---- how he moves while he aims: slower, to all sides, and he always faces the target ---- */
const turn=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k;
export const steer=(dt,mx,mz,m)=>{if(!aiming()||busy()||P.gl)return false;const top=m>.05?min(1,m)*(P.gr?3.05:max(3,P.v)):0;if(P.gr||m>.05)P.v+=(top-P.v)*min(1,dt*(P.gr?9:1.5));if(m>.05){const to=atan2(mx,mz);ST.mdir=P.v<.6?to:turn(ST.mdir,to,min(1,dt*11))}/* to the dot itself, not only the way the camera looks. For a special shot he whips round */const x=aimP.x-P.x,z=aimP.z-P.z;P.a=turn(P.a,hypot(x,z)>1.5?atan2(x,z):ST.yaw+PI,min(1,dt*(B.spell?20:13)));return true};
export const strafe=()=>aiming()&&!busy();

/* ---- the pose ---- */
const q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),X=V(0,0,0),Y=V(0,0,0),Z=V(0,0,0),M=new T.Matrix4(),MT=new T.Matrix4(),D=V(0,0,1),SIDE=V(1,0,0),TOP=V(0,1,0),C=V(0,0,0),GR=V(0,0,0),UPB=V(0,1,0),FW=V(0,0,1),HL=V(0,0,0),HR=V(0,0,0),STR=V(0,0,0),up=V(0,1,0),one=V(1,1,1);
const ARM=['Left','Right'].map(s=>[bi(s+'Arm'),bi(s+'ForeArm'),bi(s+'Hand')]),LEG=['Left','Right'].map(s=>[bi(s+'UpLeg'),bi(s+'Leg'),bi(s+'Foot')]),HEAD=bi('Head'),HI=bi('Hips'),FING=['Index','Middle','Ring','Pinky'];
/* the closed fist: how far each finger bends, and where the parts of the thumb point (forwards, to the back of the hand, up) */const GRASP={Index:[66,56,66],Middle:[70,54,70],Ring:[74,54,68],Pinky:[80,52,60]},THUMB=[[.52,-.80,-.28],[.62,-.68,-.42],[.90,.12,-.42]];
const D2=PI/180,ident=new T.Quaternion();const FEET=[V(0,0,0),V(0,0,0)];let ay=0,ap=0;
/* the arm s reaches for t, with its elbow towards e. k: how much */
const arm=(s,t,e,k)=>{const[a,b,c]=ARM[s];w.copy(MP[c]).lerp(t,k);reach(a,b,c,w);X.copy(MP[c]).sub(MP[a]).normalize();Y.copy(MP[b]).sub(MP[a]);Y.addScaledVector(X,-Y.dot(X));Z.copy(e).addScaledVector(X,-e.dot(X));if(Y.lengthSq()<1||Z.lengthSq()<1e-3)return;q1.setFromUnitVectors(Y.normalize(),Z.normalize());twist((s?'Right':'Left')+'Arm',q2.identity().slerp(q1,k))};
/* turn a bone so that the T-pose directions x and y point to a and b */
const face=(name,sx,a,b,k)=>{const i=bi(name);X.copy(a).multiplyScalar(sx).normalize();Y.copy(b).addScaledVector(X,-b.dot(X)).normalize();Z.crossVectors(X,Y);q1.setFromRotationMatrix(M.makeBasis(X,Y,Z)).multiply(BQ[i]);q1.multiply(q3.copy(MQ[i]).invert());twist(name,q2.identity().slerp(q1,k))};
/* point a bone, whose end is where the bone `to` begins, along d */
const along=(name,to,d,k)=>{q1.setFromUnitVectors(X.copy(MP[bi(to)]).sub(MP[bi(name)]).normalize(),Y.copy(d).normalize());twist(name,q2.identity().slerp(q1,k))};
/* bend the fingers of hand s round the axis a (in his space). b: knuckle, middle, tip in degrees */
const curl=(s,a,f,b,k)=>{const n=(s?'Right':'Left')+'Hand'+f;for(let j=0;j<3;j++)twist(n+(j+1),q1.setFromAxisAngle(a,b[j]*D2*k))};
const local=(o,p)=>{const s=sin(P.a),c=cos(P.a),x=(p.x-P.x)/HS,z=(p.z-P.z)/HS;return o.set(x*c-z*s,(p.y-P.y)/HS,x*s+z*c)};
export const toWorld=(o,p)=>{const s=sin(P.a),c=cos(P.a),x=p.x*HS,z=p.z*HS;return o.set(P.x+x*c+z*s,P.y+p.y*HS,P.z+z*c-x*s)};
/* a body part goes to its new place softly, and no slower when frames are far apart */
const ease=(k,t,r,dt)=>B[k]+=(t-B[k])*(1-Math.exp(-dt*r));
/* the pose of the archer: his bones and hips. FROM: where the last move left them */
const blank=()=>({q:MV.map(()=>new T.Quaternion()),h:V(0,94,0)}),CUR=blank(),FROM=blank();
const UPPER=MV.map(i=>/Spine|Shoulder|Arm|Hand|Neck|Head/.test(BN[i])),SPINE=['Spine','Spine1','Spine2'],MSP=SPINE.map(n=>MV.indexOf(bi(n))),MHI=MV.indexOf(HI),SP=bi('Spine2');
const HQ=new T.Quaternion(),lag=V(0,0,0),lagV=V(0,0,0);let wasA=0,wasVy=0,sway=0;

/* a shot only leaves the string when he has turned to where it goes (in the air he cannot turn, there it does not wait) */
const faces=()=>P.gl||busy()||ay_()<.35,ay_=()=>abs(atan2(sin(atan2(aimP.x-P.x,aimP.z-P.z)-P.a),cos(atan2(aimP.x-P.x,aimP.z-P.z)-P.a)));
/* the course of things: which move he is in. Every move ends where the next begins */
const course=dt=>{const here=able(),b=busy(),fr=dt*30,wants=B.down||B.want||!!B.spell,quick=B.spell&&!B.spell.slow||B.gift,off=B.spell?!B.spell.keep?.():B.want;B.kick=max(0,B.kick-dt/.42);
 if(!here&&B.call)stop();
 if(!B.on){if(B.call&&!b)go('bequip',0,0);else{B.form=max(0,B.form-dt*4);if(!B.call)return false}}
 if(b&&B.on&&B.on!=='bidle'&&B.on!=='bequip'){B.want=false;go('bidle',0,.2)}
 if(!B.call&&B.on!=='bdisarm')go('bdisarm',here?0:5,0);
 let shoot=false;switch(B.on){
  case'bequip':if(!b){B.f+=fr*(quick?2.2:1);B.form=max(B.form,min(1,B.f/23))}if(B.f>=23&&wants)go('bdraw',13,0);else if(B.f>=26)go('bidle',0,0);break;
  case'bidle':B.f+=dt*10;B.form=min(1,B.form+dt*3);if(wants&&!b&&B.form>=1)go('bdraw',13,0);break;
  case'bdraw':ease('rate',off||B.gift?(B.f<19?1.5:2.7):B.f<19?1.1:1.6,14,dt);B.f+=fr*B.rate;if(off&&B.f>=28.5&&faces())shoot=true;else if(!wants&&B.f<16)go('bidle',0,.2);else if(B.f>=31)go('baim',B.gift?24:0,.1);break;
  case'baim':B.f=min(28,B.f+dt*7.5*1.6);if(off)shoot=true;break;
  case'brecoil':B.f+=fr*(B.f<7?.95:1.2);if(wants&&B.f>=9)go('bdraw',13,.14);else if(B.f>=21)go('bidle',0,.2);break;
  case'bdisarm':B.f+=fr;B.form=min(B.form,max(0,1-B.f/10));if(B.call)go('bequip',B.form*23,0);else if(B.f>=12)B.on=null;break}
 const f=B.f,at=B.on;ease('nock',at==='bdraw'?ss(15,20,f):at==='baim'?1:0,at==='brecoil'?60:22,dt);
 const pull=at==='bdraw'?ss(18.5,30.5,f):at==='baim'?1:0;B.draw=pull>B.draw?min(pull,B.draw+dt*7):at==='brecoil'?max(0,B.draw-dt*30):B.draw+(pull-B.draw)*(1-Math.exp(-dt*20));
 B.over=at==='baim'?ss(0,24,f):max(0,(B.over||0)-dt*8);B.heat=at==='baim'?ss(1,24,f):B.gift&&at==='bdraw'?max(B.heat,ss(16,28,f)):max(0,B.heat-dt*4);B.punch=max(0,B.punch-dt/.5);B.ready=max(0,B.ready-dt/.45);
 ease('hold',B.on&&!b&&(at!=='bdisarm'||f<7)?1:0,at==='bdisarm'?8:9,dt);const arch=(at==='bdraw'||at==='baim'||at==='brecoil')&&!b?1:0;ease('arch',arch,arch?12:6.5,dt);
 ease('aim',at==='bdraw'?ss(13,20,f):at==='baim'?1:at==='brecoil'?1-ss(7,14,f):0,20,dt);
 const st=at==='bdraw'?ss(13,17,f):at==='baim'?1:0;B.str=st>B.str?min(st,B.str+dt*12):B.str+(st-B.str)*(1-Math.exp(-dt*45));
 ease('cam',aiming()&&!b&&!ST.cine&&!(B.spell||B.gift)?1:0,aiming()?7:4.5,dt);if(!here)B.want=false;return shoot?2:1};

/* where his arms start from when one looks through his eyes, seen from his head: low, so that hands and bow show and elbows do not hide the view */
const EYES=[V(28,-40,6),V(-24,-27,10)],AIMS=[V(9,-43,23),V(-32,-34,6)],EY=V(0,10,17);
/* when nothing happens for a while he opens his right hand, and a small flame dances in it. It is also when one sees the fire in his arm best */
const idle=dt=>{const calmly=!B.on&&!ST.FPV&&ST.mode==='play'&&!ST.open&&P.gr&&P.v<.1&&!busy()&&!P.gl&&!P.sit&&!P.ride&&!P.swim&&!P.sea&&!P.climb&&!P.edge&&!P.hide&&!P.leap;B.rest=calmly?B.rest+dt:0;const t=B.rest%17,want=calmly&&t>5.5&&t<12?1:0;B.palm+=(want-B.palm)*(1-Math.exp(-dt*(want?3:calmly?3.4:9)));const k=ss(.02,.98,B.palm);if(k<.004)return;
 const a=MP[ARM[1][0]],g=sin(ST.time*1.3);arm(1,v.set(a.x-7,a.y-31+g*.8,a.z+31),u.set(-.45,-.8,-.5),k);face('RightHand',-1,w.set(.10,.12,1),v.set(-.10,-1,.12),k);for(const[f,x]of[['Index',6],['Middle',14],['Ring',20],['Pinky',26]])curl(1,w.set(1,0,0),f,[-x*.1,-x*.5,-x*.4],k);
 /* and he watches it */v.copy(MP[ARM[1][2]]).setY(MP[ARM[1][2]].y+16).sub(MP[HEAD]).normalize();for(const[n,o]of[['Neck',.3],['Head',.55]]){w.set(0,0,1).applyQuaternion(q2.copy(MQ[HEAD]).multiply(q3.copy(BQ[HEAD]).invert()));q1.setFromUnitVectors(w,v);twist(n,q2.identity().slerp(q1,o*k))}};
export const pose=dt=>{const now_=course(dt);idle(dt);if(!ST.FPV||P.gl)for(const A of ARM)shift(A[0],null);if(!now_||B.hold<.004){B.shown=false;return}
 const a=aiming()&&!busy()?1:0,h=B.hold,k=B.aim*h;
 ease('still',P.gr&&P.v<.35&&!P.act&&!ST.FPV?1:0,P.v<.35?7:12,dt);const c0=B.arch*h,s=B.still*c0,run=ss(1,6,P.v)*(P.gr?1:0),fl=min(1,AS.gl||0);
 /* ---- the move itself ---- */
 if(B.on==='bdraw'||B.on==='baim'||B.on==='brecoil')clipPose(B.on,B.f,CUR);
 if(B.fade>0){B.fade-=dt;const w=ss(0,1,max(0,B.fade)/B.fade0);if(w>0){for(let m=0;m<MV.length;m++)CUR.q[m].slerp(FROM.q[m],w);CUR.h.lerp(FROM.h,w)}}
 /* how his chest is turned in the clip */HQ.copy(CUR.q[MHI]);for(const m of MSP)HQ.multiply(CUR.q[m]);
 if(s>.004){LQ[HI].slerp(CUR.q[MHI],s);LP[HI].x+=(CUR.h.x-LP[HI].x)*s;LP[HI].z+=(CUR.h.z-LP[HI].z)*s;LP[HI].y+=(CUR.h.y-LP[HI].y)*s}
 for(let m=0;m<MV.length;m++){const w=UPPER[m]?c0:s;if(m!==MHI&&w>.004)LQ[MV[m]].slerp(CUR.q[m],w)}
 refresh(HI);
 /* the chest looks where it does in the clip, whatever way his hips go. On the move he stands a little less sideways */
 {const w=c0;if(w>.01){q3.setFromAxisAngle(up,mix(.32,0,s)*k).multiply(HQ);/* through his own eyes his shoulder must not stand in the way */if(ST.FPV)q3.slerp(q1.identity(),.72);for(let i=0;i<3;i++){q1.copy(q3).multiply(q2.copy(MQ[SP]).invert());if(q1.w<0)q1.set(-q1.x,-q1.y,-q1.z,-q1.w);twist(SPINE[i],q2.identity().slerp(q1,w/(3-i)))}}}
 /* the longer he holds it, the deeper he braces himself: feet wider apart, hips lower, and his weight goes back. When the shot is off it throws him a little further */
 {const c=s*max(B.heat,.9*B.punch*B.punch);if(c>.01){LEG.forEach((L,i)=>FEET[i].copy(MP[L[2]]));u.copy(FEET[0]).sub(FEET[1]).setY(0);const l=u.length();if(l>1)u.divideScalar(l);LP[HI].y-=7.5*c;LP[HI].addScaledVector(u,-3*B.heat*s-5*B.punch*s*B.pow);refresh(HI);LEG.forEach((L,i)=>reach(...L,v.copy(FEET[i]).addScaledVector(u,(i?-6:5)*c)))}}
 /* feet on uneven ground */
 if(s>.01){LEG.forEach((L,i)=>{const t=v.copy(MP[L[2]]),wx=toWorld(u,t).x,wz=u.z,g0=floorY(P.x,P.z,P.y,.5),g=floorY(wx,wz,P.y,.5),d=(g-g0)/HS*s;if(abs(d)>.6){t.y+=max(-22,min(22,d));reach(...L,t)}})}
 /* ---- which way: from his chest to the target ---- */
 {const y=a?atan2(sin(atan2(aimP.x-P.x,aimP.z-P.z)-P.a),cos(atan2(aimP.x-P.x,aimP.z-P.z)-P.a)):0,p=a?atan2(aimP.y-P.y-1.5,hypot(aimP.x-P.x,aimP.z-P.z)):0,e=1-Math.exp(-dt*18);ay+=(max(-.9,min(.9,y))-ay)*e;ap+=(max(-1.15,min(1.2,p))-ap)*e}
 D.set(sin(ay)*cos(ap),sin(ap),cos(ay)*cos(ap));SIDE.set(cos(ay),0,-sin(ay));TOP.crossVectors(D,SIDE);
 const lean=(-.085*B.heat*(1-B.punch)-.16*B.punch*B.punch*B.pow)*(ST.FPV?0:1);if(k>.004)for(const n of SPINE){twist(n,q1.setFromAxisAngle(SIDE,lean));twist(n,q1.setFromAxisAngle(up,ay*k/3));twist(n,q1.setFromAxisAngle(SIDE,-ap*k*.27))}
 /* eyes on the target */
 {const e=max(k,B.on==='bdraw'?c0:0);if(e>.004){for(const[n,o]of[['Neck',.45],['Head',1]]){v.set(0,0,1).applyQuaternion(q2.copy(MQ[HEAD]).multiply(q3.copy(BQ[HEAD]).invert()));w.set(D.x,D.y*.9,D.z).normalize();q1.setFromUnitVectors(v,w);twist(n,q2.identity().slerp(q1,o*e))}
  v.set(1,0,0).applyQuaternion(q2.copy(MQ[HEAD]).multiply(q3.copy(BQ[HEAD]).invert()));w.copy(v).setY(v.y*.3+.10).normalize();q1.setFromUnitVectors(v,w);twist('Head',q2.identity().slerp(q1,e))}}
 /* ---- the bow arm: straight at the target. The string ends up at the corner of his mouth ---- */
 const fp=ST.FPV?1:0;/* through his own eyes everything turns round the eye, up and down as well, so that he sees the same hands wherever he looks */if(fp){local(EY,cam.position).sub(MP[HEAD]);if(EY.lengthSq()>900)EY.set(0,10,17);ARM.forEach((A,s)=>{v.copy(EYES[s]).lerp(AIMS[s],k).sub(EY);u.copy(MP[HEAD]).add(EY).addScaledVector(SIDE,v.x).addScaledVector(TOP,v.y).addScaledVector(D,v.z);v.copy(EYES[s]).add(MP[HEAD]);shift(A[0],v.lerp(u,k))})}const sl=MP[ARM[0][0]],L=ST.FPV?51:53.5,tr=calm?0:B.over*.14+B.heat*B.heat*.34;C.copy(MP[HEAD]);if(fp)C.add(EY).addScaledVector(SIDE,-17).addScaledVector(TOP,-19).addScaledVector(D,23-3*B.over);else C.addScaledVector(SIDE,-6.4).addScaledVector(TOP,-1.6).addScaledVector(D,8.5-6*B.over);
 /* the strain shows a little when he holds it */C.x+=sin(ST.time*31)*tr;C.y+=sin(ST.time*37+1)*tr;
 v.copy(C).sub(sl);const b=v.dot(D),r=v.lengthSq()-L*L,far=-b+Math.sqrt(max(0,b*b-r));HL.copy(C).addScaledVector(D,far-(3.5+5*B.pow*B.heat)*B.kick*B.kick);/* the grip is in his palm, and the arrow lies left of it on his first finger */HL.addScaledVector(SIDE,3.4).addScaledVector(TOP,-3.9);
 /* and as long as he does not aim, his arm hangs loosely and swings with his steps, only less than the other one, for the bow has weight */
 const cl=(1-ss(.55,1,B.form))*(B.on==='bequip'?1:0),op=ss(.75,.35,B.form)*(B.call?1:0),hd=MP[ARM[0][2]];
 if(!fp){{/* straight down at his side */const l=(MP[ARM[0][1]].distanceTo(sl)+hd.distanceTo(MP[ARM[0][1]]))*mix(.992,.95,run);v.set(mix(.17,.24,run),-1,mix(.03,.12,run)).normalize().multiplyScalar(l).add(sl).lerp(hd,mix(.06,.5,run)).lerp(hd,fl)}/* while he calls it he holds out his open hand */v.lerp(w.set(sl.x+15,sl.y-22,sl.z+38),cl);v.lerp(HL,ss(0,1,k));arm(0,v,w.set(mix(.25,.75,k),mix(-.2,-.62,k),mix(-1,-.25,k)),h)}
 else if(k>.004)arm(0,HL,w.set(.6,-1,-.1),k);
 /* through his own eyes he carries it lower and further out, or it would hide the world */
 if(fp&&k<.996){const c=(1-k)*h,bob=sin(AS.ph*PI*4)*1.6*ss(.4,3,P.v);v.copy(MP[HEAD]).add(w.set(20.5,-12.5+bob,57)).addScaledVector(lag,1);if(B.on==='bequip')v.lerp(w.set(13,-5,60).add(MP[HEAD]),sin(ss(5,24,B.f)*PI));arm(0,v,w.set(.5,-1,-.2),c)}
 /* the bow lies in his hand: the thumb shows up along it, the knuckles towards the target. Carried, it hangs level at his side, the upper end a little higher */
 HQ.copy(MQ[ARM[0][2]]).multiply(q3.copy(BQ[ARM[0][2]]).invert());UPB.set(0,0,1).applyQuaternion(HQ);FW.set(1,0,0).applyQuaternion(HQ);
 if(!fp){const sw=(hd.z-sl.z)*.006*run;FW.lerp(w.set(.12,-.92,.30+sw).normalize(),1-fl).lerp(w.set(-.12,-.55,.80),cl);UPB.lerp(w.set(-.10,mix(.42,.24,run)+sw,.90).normalize(),1-fl).lerp(w.set(-.06,1,.10),cl)}
 if(fp){UPB.lerp(w.set(.22,.90,.36).normalize(),(1-k)*h);FW.lerp(w.set(-.45,-.14,.90).normalize(),(1-k)*h)}
 /* it has weight: when he turns or jumps it comes a little later */
 {const da=atan2(sin(P.a-wasA),cos(P.a-wasA))/max(dt,.004);wasA=P.a;const t=max(-1,min(1,-da*.09)),ty=max(-1,min(1,(P.vy-wasVy)*.25));wasVy=P.vy;lagV.x+=((t*5-lag.x)*90-lagV.x*13)*min(dt,.03);lagV.y+=((-ty*6-lag.y)*90-lagV.y*13)*min(dt,.03);lag.addScaledVector(lagV,min(dt,.03));sway=lag.x*.03*(1-k);q1.setFromAxisAngle(w.set(0,0,1),sway);UPB.applyQuaternion(q1);FW.applyQuaternion(q1.setFromAxisAngle(up,-sway))}
 FW.lerp(D,ss(0,1,k)).normalize();UPB.lerp(w.copy(TOP).addScaledVector(SIDE,fp?-.34:-.22).normalize(),ss(0,1,k));UPB.addScaledVector(FW,-UPB.dot(FW)).normalize();
 /* after the shot it tips forwards in his loose hand */if(B.kick>0){const t=sin((1-B.kick)*PI)*B.kick*.55;q1.setFromAxisAngle(w.crossVectors(UPB,FW).normalize(),t);UPB.applyQuaternion(q1);FW.applyQuaternion(q1)}
 X.crossVectors(UPB,FW).normalize();/* turned upwards and open while the fire is small */if(fp)face('LeftHand',1,w.copy(FW),v.copy(X),h);else face('LeftHand',1,w.copy(FW).lerp(v.set(-.1,.1,1),op),v.copy(X).lerp(STR.set(.15,-1,.1),op).normalize(),h*.96);
 {/* then closed round the grip */const ax=v.copy(UPB).negate(),c=h*(1-op);for(const f of FING)curl(0,ax,f,GRASP[f],c);/* and the thumb round the near side, over their tips */HL.crossVectors(UPB,FW).normalize();if(c>.004){THUMB.forEach(([x,y,z],i)=>along('LeftHandThumb'+(i+1),'LeftHandThumb'+(i+2),w.copy(FW).multiplyScalar(x).addScaledVector(HL,y).addScaledVector(UPB,z),c))}if(op>.02)for(const f of FING)curl(0,ax,f,[-16,-22,-12],op*h)}
 const hand=MP[ARM[0][2]],kn=MP[bi('LeftHandMiddle1')];GR.copy(hand).lerp(kn,.82).addScaledVector(HL,fp?-3.6:-4);
 /* ---- the string hand ---- */
 const pull=B.draw,nockAt=u.copy(GR).addScaledVector(FW,-19);STR.lerpVectors(nockAt,C,pull);
 if(fp&&B.str<.99&&(B.on==='bdraw'||B.on==='brecoil')){/* it must be seen how he takes the arrow out of the fire, and how his hand flies back */const c=h*(1-B.str);if(B.on==='bdraw')v.set(-19,-8,44).add(MP[HEAD]).lerp(w.copy(nockAt).addScaledVector(FW,-8),ss(10,17,B.f));else v.copy(C).addScaledVector(D,-6-6*ss(3,8,B.f)).addScaledVector(SIDE,-15*ss(3,8,B.f)).addScaledVector(TOP,-10*ss(8,18,B.f));arm(1,v,w.set(-.7,-.6,-.2),c)}
 if(B.str>.004){arm(1,HR.copy(STR).addScaledVector(FW,-8.2),v.set(0,0,0).addScaledVector(D,-.8).addScaledVector(SIDE,-.55).addScaledVector(TOP,.42),B.str*h);
  Y.copy(SIDE).negate().addScaledVector(TOP,.12);face('RightHand',-1,FW,w.copy(Y),B.str*.95*h);for(const g of FING)curl(1,UPB,g,g==='Pinky'?[30,50,30]:[10,46,30],B.str*h*.8)}
 /* the hand that brings the arrow */HR.copy(MP[ARM[1][2]]).lerp(MP[bi('RightHandMiddle1')],.95);
 /* ---- into the world ---- */
 X.crossVectors(UPB,FW).normalize();M.makeBasis(X,UPB,FW).setPosition(GR);if(fp)M.scale(v.set(.72,.88,.85));MT.makeRotationY(P.a).setPosition(P.x,P.y,P.z).scale(v.setScalar(HS));bow.matrix.copy(MT).multiply(M);bow.matrixWorldNeedsUpdate=true;B.shown=true;
 if(now_===2){B.want=false;loose();go('brecoil',3,.06)}};

/* ---- shooting ---- */
const m1=new T.Matrix4(),zz=V(0,0,1),tip=[V(0,0,0),V(0,0,0)],mid=V(0,0,0),gw=V(0,0,0),dw=V(0,0,0),pa=V(0,0,0),pb=V(0,0,0);
const send=(to,pow,hot,p=toWorld(pb,STR))=>{const o=FLY[na++%MAXA];o.p.copy(p);w.copy(to).sub(p);const far=w.length(),sp=mix(46,86,pow),t=far/sp;w.y+=.5*G*t*t;w.normalize();
 Object.assign(o,{t:0,st:0,pow,foe:null,hot});o.v.copy(w).multiplyScalar(sp);o.d.copy(w);for(const q of o.tail)q.copy(o.p);o.from.copy(o.p);o.left=.6;return o};
/* every third quick shot in a row splits into three. The two at the sides look for somebody of their own */
const third=()=>B.quick%3===2&&ST.time-B.last<3.5&&!B.spell&&!B.gift,near2=V(0,0,0);
const split=(d,to)=>{const a=atan2(d.x,d.z),far=to.distanceTo(toWorld(pb,STR));for(const s of[1,-1]){let foe=null,m=.42;if(A.id==='town')for(const f of FOES){if(f.down||f===on?.foe)continue;const x=f.x-P.x,z=f.z-P.z,l=hypot(x,z),k=s*atan2(sin(atan2(x,z)-a),cos(atan2(x,z)-a));if(l>45||k<.02||k>m)continue;m=k;foe=f}
  if(foe)near2.set(foe.x,foe.y+foe.mid,foe.z);else{const k=a+s*.085,c=hypot(d.x,d.z)*far;near2.set(P.x+sin(k)*c,to.y,P.z+cos(k)*c)}send(near2,.8,0)}F.burst(gw,16,2.4,d,7)};
const loose=()=>{const pow=min(1,.62+.38*(B.on==='baim'?ss(0,6,B.f):0)),s=B.spell,tri=third()&&B.heat<.25;B.pow=B.heat;B.kick=1;B.punch=B.heat>.25?1:0;B.nock=0;B.shots++;
 if(s){B.spell=null;toWorld(gw,GR);dw.copy(aimP).sub(toWorld(pa,STR)).normalize();C4.release(gw,dw,max(.6,B.heat),false);s.fire(pa,dw);ST.onShot?.(1);return}
 /* the pose can be a little behind the eye, the arrow is not */findAim();const o=send(aimP,pow,B.heat);toWorld(gw,GR);if(B.heat>.25){B.quick=0;C4.release(gw,o.d,B.heat,ST.FPV)}else{if(ST.time-B.last>3.5)B.quick=0;B.quick++;B.last=ST.time;F.burst(gw,14,1.8,o.d,5);F.spark(gw.x,gw.y,gw.z,0,0,0,{k:0,s:.75,d:.16,c:F.HOT,g:0,wob:0});if(tri)split(o.d,aimP)}ST.onShot?.(pow)};
/* what the dot lies on, for the attacks that strike a whole field: o is the ground there, hit the very spot. With only sky under the dot it is the ground that way, 60 m off */
export const place=(o,hit)=>{look();findAim();sharp();/* what is further away than an arrow flies it strikes on the way there */const none=!on,far=none||on.d>RANGE;if(far)aimP.copy(u).addScaledVector(dir,none?60:RANGE);hit?.copy(aimP);if(!far&&on.kind==='foe')o.set(on.foe.x,on.foe.y,on.foe.z);else{o.copy(aimP);/* at a wall: at its foot, on this side */if(!far&&on.kind==='wall')o.addScaledVector(dir,-min(.7,on.d*.5))}
 let g=floorY(o.x,o.z,o.y+.6,1);/* over an edge there is nothing for it to stand on: then it comes back towards him, onto firm ground */if(far&&max(g,WATER(o.x,o.z))<P.y-30){const x=o.x-P.x,z=o.z-P.z,l=hypot(x,z)||1;for(let r=min(l,40);r>1;r-=1){o.set(P.x+x/l*r,P.y,P.z+z/l*r);g=floorY(o.x,o.z,o.y+.6,1);if(g>o.y-6)break}}if(g>-1e4)o.y=g;o.y=max(o.y,WATER(o.x,o.z));if(far)hit?.copy(o);return o};
/* the bow as he holds it, for the giant who moves with him: where the string is held (centimetres, as seen from him) and which way it points */
export const held=()=>({string:STR,dir:D});
const G=5.5,CH=['#ff9a2e','#e8c052'];
const land=(o,h)=>{const x=o.p.x,y=o.p.y,z=o.p.z,near=min(1,.15+.17*cam.position.distanceTo(o.p)),k=(.7+.5*o.pow+.5*(o.hot||0))*near;o.near=near;if(h.kind==='water'){o.t=9;for(let i=0;i<9;i++)F.spark(x,y+.1,z,(Math.random()-.5)*1.4,.8+Math.random()*1.6,(Math.random()-.5)*1.4,{k:5,s:.16+Math.random()*.16,d:.7+Math.random()*.6,c:F.STEAM,g:-1,r:1.6});return}
 F.spark(x,y,z,0,0,0,{k:0,s:1.5*k,d:.28,c:F.HOT,g:0,wob:0});if(!(o.hot>.55))F.spark(x,y,z,0,0,0,{k:4,s:.62*k,d:.32,g:0,wob:0});pb.copy(o.d).negate();F.burst(o.p,18+10*k|0,2.6*k,pb,3.2,{g:3.4});for(let i=0;i<6;i++)F.spark(x,y,z,(Math.random()-.5)*2.2*k-o.d.x*1.2,.5+Math.random()*1.8,(Math.random()-.5)*2.2*k-o.d.z*1.2,{k:3,s:.15*k,d:.3+Math.random()*.25,g:-2,r:3});
 /* nobody in the towns is ever hurt: at a person the arrow bursts into harmless sparks */
 if(h.kind==='folk'){o.t=9;return}
 if(o.hot>.55)C4.strike(o.p,o.d,o.hot);
 o.st=1;o.t=0;o.foe=null;if(h.kind==='foe'){const l=hypot(o.v.x,o.v.z)||1;B.hurt?.(1+1.6*o.pow+(o.hot||0));hitFoe(h.foe,1+1.6*o.pow+(o.hot||0),o.v.x/l,o.v.z/l,.55+.6*o.pow+.4*(o.hot||0));o.foe=h.foe;o.off.set(x-h.foe.x,y-h.foe.y,z-h.foe.z);o.lx=h.foe.lx;o.lz=h.foe.lz;ST.onHit?.()}
 o.p.addScaledVector(o.d,.18)};
const fly=dt=>{for(const o of FLY){if(o.t>4.5)continue;o.t+=dt;if(o.st){if(o.foe){/* it leans and falls with the straw man */const f=o.foe,q=v.copy(o.off),l=hypot(f.lx,f.lz);if(l>1e-4)q.applyAxisAngle(w.set(f.lz/l,0,-f.lx/l),l);o.p.set(f.x+q.x,f.y+q.y,f.z+q.z);}if(o.t>2.6)o.t=9;continue}
  if(o.t>2.6){F.burst(o.p,10,1.2);o.t=9;continue}
  /* the point of the arrow is ahead of its middle, and that is what hits */
  o.v.y-=G*dt;const l=o.v.length();o.d.copy(o.v).divideScalar(l);const h=trace(o.p,o.d,l*dt+.75,.12);if(h){o.p.addScaledVector(o.d,max(0,h.d-.62));land(o,h);continue}o.p.addScaledVector(o.v,dt)}};

const FX={tail:V(0,0,0),tip:V(0,0,0),dir:V(0,0,1),side:V(1,0,0),top:V(0,1,0),arms:[0,1,2,3].map(()=>V(0,0,0)),eye2:[0,1].map(()=>({p:V(0,0,0),d:V(0,0,0)})),feet:[V(0,0,0),V(0,0,0)],palm:V(0,0,0),ready(){B.ready=1}};
/* ---- after the pose, when everybody stands where he is drawn ---- */
export const after=dt=>{if(eyes&&!B.call&&!B.on)seeAgain();F.first();/* the first look of this kind takes longest, so it is done while he arrives, not when he shoots */if(!warm&&ST.mode==='play'){warm=true;cam.getWorldPosition(eye);peek(1)}fly(dt);const f=B.form,vis=B.shown&&f>.01&&!P.hide;bow.visible=vis&&f>.14;let any=false;
 if(vis){const U=bow.material.uniforms,pull=B.draw+.10*(B.over||0),K=B.kick>0?sin((1-B.kick)*26)*B.kick*B.kick*.12:0;U.uForm.value=ss(.18,1,f);U.uBend.value=pull+K;U.uHeat.value=.35*pull+.8*B.heat+B.kick*.6;toWorld(gw,GR);dw.set(0,0,1).transformDirection(bow.matrix);
  /* the string, from tip to hand to tip */
  if(f>.8){const sk=ss(.8,1,f),b=pull+K;tip.forEach((o,i)=>{const s=i?-1:1,uu=.90,p=limb(s,uu);const y=abs(p.y)/(LIMB+4);p.z-=b*17*y*y;p.y*=1-b*.075*y*y;o.copy(p).applyMatrix4(bow.matrix)});if(B.str>.5)toWorld(mid,STR);else mid.copy(tip[0]).lerp(tip[1],.5).addScaledVector(dw,-K*.6);const th=(ST.FPV?.0035:.0062)*sk;F.line(tip[0],mid,th,sk);F.line(mid,tip[1],th,sk)}
  if(!ST.FPV)F.spot(gw,.42+.15*pull+.15*B.heat,F.WARM,0,(.24+.12*pull+.16*B.heat)*min(1,f*2));
  /* calling it: a small flame in his palm, sparks, and two ribbons that wind themselves round the place where the bow will be */
  if(f<1&&B.call&&!calm){const g=ss(0,.22,f)*(1-ss(.35,.7,f));if(g>.02){v.copy(gw).y+=.10;F.tuft(v,.085*g,.17*g,1,1);F.tuft(v,.05*g,.11*g,1,2)}if(Math.random()<dt*70)F.spark(gw.x+(Math.random()-.5)*.14,gw.y+.04,gw.z+(Math.random()-.5)*.14,(Math.random()-.5)*.8,.7+Math.random()*1.5,(Math.random()-.5)*.8,{d:.4+Math.random()*.5,c:Math.random()<.4?F.HOT:F.WARM});
   const thin=ST.FPV?.4:1,rise=ss(.12,.72,f),fade=1-ss(.72,1,f);if(rise>.01&&fade>.02)for(let j=0;j<2;j++)for(const s of[1,-1]){const N=15;for(let i=0;i<=N;i++){const t=i/N*rise,q=t*7.5+j*PI-ST.time*7,rad=mix(5,15,sin(t*PI)*.9+.1)*(1.15-.35*f);v.set(cos(q)*rad,s*(t*92),sin(q)*rad+back(t)*.7).applyMatrix4(bow.matrix);if(i){const ka=min(1,(rise-(i-1)/N*rise)*6)*fade,kb=min(1,(rise-t)*6)*fade;F.ribbon(pa,v,(.034*sin(((i-1)/N*.9+.08)*PI)+.006)*thin,(.034*sin((i/N*.9+.08)*PI)+.006)*thin,(i-1)/N,i/N,.55+.45*ka,.55+.45*kb,j+s)}pa.copy(v)}}
   if(f>.7&&Math.random()<dt*90){const q=(Math.random()*2-1);v.set(0,q*80,back(abs(q))).applyMatrix4(bow.matrix);F.spark(v.x,v.y,v.z,(Math.random()-.5)*2,Math.random()*1.5,(Math.random()-.5)*2,{})}}
  /* putting it away: the fire runs back along both limbs into his closing hand */
  else if(!B.call&&!calm&&f>.02){for(let i=0;i<2;i++)if(Math.random()<dt*60){const q=(Math.random()<.5?-1:1)*f*1.1;v.set((Math.random()-.5)*10,q*70,back(abs(q))).applyMatrix4(bow.matrix);w.copy(gw).sub(v).multiplyScalar(3.6);F.spark(v.x,v.y,v.z,w.x,w.y,w.z,{d:.26,g:0,r:.2,c:Math.random()<.5?F.HOT:F.WARM})}F.spot(gw,.5*(1-f)+.15,F.HOT,0,.7*sin(f*PI))}
  /* sparks keep rising from it, more when it is drawn */
  else if(!calm&&Math.random()<dt*(5+16*pull+26*B.heat)){const q=(Math.random()*2-1);v.set((Math.random()-.5)*6,q*84,back(abs(q))+4).applyMatrix4(bow.matrix);F.spark(v.x,v.y,v.z,(Math.random()-.5)*.6,.3+Math.random()*.8,(Math.random()-.5)*.6,{d:.5+Math.random()*.5,s:.011})}
 }
 /* the longer he holds the shot, the more the fire answers */
 {const h=vis?B.heat:0,E=FX;E.fp=ST.FPV;E.limb=E.arm=E.eyes=null;E.len=0;if(h>.02){toWorld(E.tail,STR);E.tip.copy(E.tail).addScaledVector(E.dir.copy(D).applyAxisAngle(up,P.a),ALEN*HS+.02);E.len=ALEN*HS;E.side.copy(SIDE).applyAxisAngle(up,P.a);E.top.crossVectors(E.dir,E.side);
   E.limb=(s,u,o)=>{const p=limb(s,u),y=abs(p.y)/(LIMB+4),b=B.draw+.1*B.over;p.z-=b*17*y*y;p.y*=1-b*.075*y*y;return o.copy(p).applyMatrix4(bow.matrix)};E.arm=E.arms;E.arms.forEach((o,i)=>{const[a,b,c]=ARM[1];v.copy(MP[i<2?a:b]).lerp(MP[i<2?b:c],[.45,.95,.5,1][i]);toWorld(o,v)});
   if(!E.fp){q1.copy(MQ[HEAD]).multiply(q3.copy(BQ[HEAD]).invert());E.eyes=E.eye2;E.eye2.forEach((e,i)=>{const s=i?-1:1;v.set(s*3.8,13.4,9.6).applyQuaternion(q1).add(MP[HEAD]);toWorld(e.p,v);e.d.set(s*.9,.18,-.45).applyQuaternion(q1).applyAxisAngle(up,P.a)})}}
  C4.charge(dt,h,E);HEAT.up=h*(P.gr?1:.4);HEAT.back=B.punch*B.punch*B.pow;
  if(!P.hide){for(const i of[0,1])toWorld(E.feet[i],MP[LEG[i][2]]);if(B.palm>.01){v.copy(MP[ARM[1][2]]).lerp(MP[bi('RightHandMiddle1')],.8);toWorld(E.palm,v)}C4.everyday(dt,E.feet,E.palm,B.palm)}}
 /* the arrow on the string, and those that fly or burn where they have struck */
 let n=0;if(vis&&B.nock>.02&&B.on!=='brecoil'){/* it burns up on the string */toWorld(mid,STR);const g=ss(0,1,B.nock);q1.setFromUnitVectors(zz,v.copy(gw).addScaledVector(w.set(0,1,0).transformDirection(bow.matrix),.02).sub(mid).normalize());
  /* half drawn or more it points exactly at the target */toWorld(w,u.copy(STR).add(D));q2.setFromUnitVectors(zz,w.sub(toWorld(pa,STR)).normalize());q1.slerp(q2,ss(.3,.9,B.draw));const th=ST.FPV?.62:1;arrows.setMatrixAt(n++,m1.compose(mid,q1,v.set(HS*mix(.4,1+.55*B.heat,g)*th,HS*mix(.4,1+.55*B.heat,g)*th,HS*mix(.12,1,g))));
  /* the third in a row: two more burn up beside it, and it takes them back when he holds the shot for longer */if(third()){const k=.16*g*(1-ss(.02,.25,B.heat));if(k>.01){q2.copy(q1);w.set(HS*.8,HS*.8,HS*.94);for(const s of[1,-1]){q1.setFromAxisAngle(v.set(0,1,0),s*k).multiply(q2);arrows.setMatrixAt(n++,M.compose(mid,q1,w))}q1.copy(q2)}}
  v.set(0,0,ALEN).applyMatrix4(m1);F.spot(v,ST.FPV?.10:.14+.08*B.draw+.12*B.heat,F.HOT,0,.45*g+.2*B.heat);if(g<.98&&!calm){toWorld(v,HR);F.spot(v,.22,F.WARM,0,.5*sin(g*PI));if(Math.random()<dt*90)F.spark(v.x,v.y,v.z,(Math.random()-.5)*1.2,Math.random()*1.2,(Math.random()-.5)*1.2,{d:.4})}
  /* at full draw the head of the arrow burns brighter and brighter */if(B.heat>.05){v.set(0,0,ALEN-4).applyMatrix4(m1);w.set(0,0,-1).transformDirection(m1);F.tuft(v.addScaledVector(w,.10*B.heat),.045*B.heat,.16*B.heat,1,3,w)}}
 for(const o of FLY){if(o.t>4.5)continue;const end=o.st?1-ss(1.7,2.6,o.t):1;q1.setFromUnitVectors(zz,o.d);v.copy(o.p).addScaledVector(o.d,-.40);const s=HS*(o.st?1:1.25);arrows.setMatrixAt(n++,m1.compose(v,q1,w.set(s*(.35+.65*end),s*(.35+.65*end),s*end)));
  if(o.st){const a=min(1,end*1.5);if(a>.03){const z=a*(o.near??1);F.tuft(w.copy(o.p).addScaledVector(o.d,-.2).add(u.set(0,.12*z,0)),.12*z,.24*z,1,o.off.x);F.spot(o.p,.5,F.WARM,0,.35*a);if(!calm&&Math.random()<dt*9)F.spark(o.p.x,o.p.y+.1,o.p.z,(Math.random()-.5)*.5,.5+Math.random(),(Math.random()-.5)*.5,{d:.6})}}
  else{C4.flight(o,dt);/* a tail of fire */const T0=o.tail;for(let i=T0.length-1;i>0;i--)T0[i].lerp(T0[i-1],1-Math.exp(-dt*62));T0[0].copy(v);for(let i=0;i<T0.length-1;i++){const a=i/(T0.length-1),b=(i+1)/(T0.length-1);F.ribbon(T0[i],T0[i+1],.105*(1+.7*o.hot)*(1-a)+.01,.105*(1+.7*o.hot)*(1-b)+.01,a,b,1-a*.55,1-b*.55,o.pow)}F.spot(o.p,.55,F.HOT,0,.6);if(!calm&&Math.random()<dt*70)F.spark(v.x,v.y,v.z,(Math.random()-.5)*1.2,(Math.random()-.5)*1.2,(Math.random()-.5)*1.2,{d:.45})}}
 arrows.count=n;arrows.visible=n>0;if(n)arrows.instanceMatrix.needsUpdate=true};
/* how far the shot is charged, for the lines on his arms: they flare up when it is ready and once more when it is off */
export const charged=()=>min(1.6,B.heat+.7*B.ready+B.punch*B.pow);
/* how much fire runs through him, for the lines on his arms */
export const glow=()=>max(ss(0,.4,B.form)*(B.call?.30:0)*(1+2*(1-B.form)),.30*B.form+.6*B.draw*ss(0,1,B.aim)+.25*B.heat,B.kick);
