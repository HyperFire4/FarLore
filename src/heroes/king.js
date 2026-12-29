/* The First King: a giant of living fire, forty metres high, who rises behind the Flame Prince. He has no moves of his own. Every bone of his follows
   the same bone of the prince a heartbeat later, so whatever the prince does, he does. Inside he is glowing bone, round it lies an armour of flame one
   can see through, below the belt he is only fire. Shapes are centimetres on the same skeleton as the prince (T-pose), blown up by TALL */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,mix,ss,V,calm} from '../world/palette.js';
import {HS,TOOLS,BP,BQ,bi} from '../world/hero.js';
import {MP,MQ} from '../world/animation.js';
import {BOW,held,shapes,bowNow,limb,ALEN} from './bow.js';
import * as F from './flame.js';

export const TALL=17.5;
/* k: how much of him is there, from below upwards, 0 to 1.25. burn: how far he has burnt away again. hand: only his right hand and arm, laid at a place of its own.
   bow: head bowed. at: where he stands, a: which way he faces, hot: how bright he glows */
export const K={on:false,k:0,burn:0,only:false,nod:0,at:V(0,0,0),a:0,hot:0,late:.16,aim:null};

/* ---- his bones ---- */
const SIDES=['Right','Left'],FING=['Thumb','Index','Middle','Ring','Pinky'],NAMES=['Hips','Spine','Spine1','Spine2','Neck','Head',...SIDES.flatMap(s=>[s+'Shoulder',s+'Arm',s+'ForeArm',s+'Hand',...FING.flatMap(f=>[1,2,3].map(i=>s+'Hand'+f+i))])];
const IDS=NAMES.map(bi),NB=NAMES.length,no=n=>NAMES.indexOf(n),INV=IDS.map(i=>BQ[i].clone().invert());

/* ---- his shape. kind: 0 glowing bone, 1 armour of flame, 2 tongues of flame, 3 gold, 4 eyes, 5 the arm with the lines of fire ---- */
const build=()=>{const S=[{p:[],n:[],q:[],u:[],ix:[]},{p:[],n:[],q:[],u:[],ix:[]}];
 const add=(g,bone,kind)=>{const B=S[kind===1||kind===2||kind===5?1:0],o=B.p.length/3;if(!g.attributes.normal)g.computeVertexNormals();const a=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,b=no(bone);for(let i=0;i<a.count;i++){B.p.push(a.getX(i),a.getY(i),a.getZ(i));B.n.push(n.getX(i),n.getY(i),n.getZ(i));B.q.push(b,kind);B.u.push(u?u.getX(i):0,u?u.getY(i):0)}if(g.index)for(const i of g.index.array)B.ix.push(i+o);else for(let i=0;i<a.count;i++)B.ix.push(i+o)};
 const {tubeR,xf}=TOOLS,at=n=>BP[bi(n)],ball=(r,s=[1,1,1])=>new T.SphereGeometry(r,14,10).scale(...s),bar=(P,r0,r1,seg=8,rad=8)=>{const g=F.bar(P,r0,r1,seg,rad);g.computeVertexNormals();return g};
 const lick=(P,w,n,bone,seg=8)=>add(F.lick(P,w,n,seg),bone,2);
 /* the spine and the ribs, open in front */
 for(let i=0;i<11;i++){const y=100+i*4.6,b=y<112?'Spine':y<128?'Spine1':'Spine2';add(ball(2.5,[1.25,.72,1]).translate(0,y,-9+2*sin((y-100)/46*PI)),b,0);add(new T.ConeGeometry(1,5,5).rotateX(-PI/2-.5).translate(0,y,-13+2*sin((y-100)/46*PI)),b,0)}
 for(let i=0;i<7;i++){const y=143-i*5.2,w=[11,15.5,18.4,19.4,19,17.4,14.6][i],z=[8.5,11,13,13.6,13,11.5,9][i],end=[2.7,2.72,2.74,2.7,2.55,2.35,2.05][i];for(const s of[1,-1]){const P=[];for(let j=0;j<=8;j++){const a=j/8*end;P.push(V(s*sin(a)*w,y-j*1.15+2,-cos(a)*z-1.5))}add(bar(P,1.35,.75,18,7),i<4?'Spine2':'Spine1',0)}}
 add(bar([V(0,141,9.5),V(0,132,12),V(0,119,11.5)],2.0,1.1),'Spine2',0);for(const s of[1,-1])add(bar([V(0,141,9),V(s*9,145,5),V(s*18,146,-5)],1.3,1.1),'Spine2',0);
 /* the armour on his chest: broad above, narrow at the belt, with plates across his belly */
 add(tubeR('y',[[112,16.5,12.5,-.8],[118,18.6,13.6,-1.3],[126,22.4,15.4,-2],[134,25.6,16.6,-2.6],[141,24.6,15.6,-3.2],[147,17.5,12.2,-3.8],[151,10.5,9.4,-4.2],[155,9.6,9.2,-3.8]],26,3,0),'Spine2',1);
 for(let i=0;i<4;i++){const y=95+i*5.6;add(tubeR('y',[[y-2,17.6-i*.5,13.4-i*.3,-.5],[y+2.4,16.4-i*.3,12.4-i*.2,-.7],[y+6.4,15.4,11.6,-.9]],24,2,0),['Hips','Spine','Spine','Spine1'][i],1)}
 /* collar bones of gold, a great stone on his breast */
 add(new T.TorusGeometry(11.6,1.5,6,22).rotateX(PI/2+.28).translate(0,151,-3),'Spine2',3);add(new T.OctahedronGeometry(4.6).scale(1,1.35,.5).translate(0,138,14.6),'Spine2',4);add(new T.TorusGeometry(6,1.1,5,8).scale(1,1.3,1).translate(0,138,14),'Spine2',3);
 add(new T.TorusGeometry(17.6,1.9,6,26).scale(1,.76,1).rotateX(PI/2).translate(0,99,-.6),'Hips',3);add(new T.OctahedronGeometry(4.4).scale(1,1.2,.5).translate(0,99,13.6),'Hips',4);
 /* arms */
 SIDES.forEach((n,j)=>{const s=j?1:-1,A=at(n+'Arm'),E=at(n+'ForeArm'),H=at(n+'Hand'),k=j?1:5,X=(f,o=0)=>s*(abs(A.x)+f*(abs(H.x)-abs(A.x))+o),y=A.y,z=A.z;
  add(bar([V(A.x,y,z),E.clone()],2.1,1.7),n+'Arm',0);for(const o of[1.7,-1.7])add(bar([V(E.x,y+o,z),V(H.x,y+o*.7,z)],1.25,1.0),n+'ForeArm',0);add(ball(3.2).translate(E.x,E.y,E.z),n+'ForeArm',0);
  const xs=(a,b)=>{const l=[];for(const[f,r,t]of a)l.push([X(f),r,t??r,y,z]);const g=tubeR('x',s<0?l.reverse():l,18,3,1);add(g,b,k)};
  xs([[.02,8.2],[.12,9.2],[.26,9.4],[.40,8],[.52,6.6]],n+'Arm');xs([[.46,6.4],[.54,7.6],[.66,8.2],[.80,6.8],[.96,5.2]],n+'ForeArm');
  /* shoulder plates, three over each other, with a flame that stands on each */
  for(let i=0;i<3;i++){const g=new T.SphereGeometry(13.6-i*1.5,18,8,0,PI*2,0,PI*.44).scale(1.08,.82,1.12);g.rotateZ(-s*(.30+i*.36)).translate(X(.04+i*.105),y-1.5-i*2.6,z);add(g,i?n+'Arm':n+'Shoulder',1);
   const c=X(.05+i*.10),t=y+9.8-i*3.1;for(const q of[-1,0,1])lick([V(c,t-3,z+q*6),V(c+s*3,t+4,z+q*7),V(c+s*8,t+8,z+q*9),V(c+s*10,t+(q?13:18)-i*2,z+q*10)],3.1,V(0,q?.5:0,1).normalize(),i?n+'Arm':n+'Shoulder')}
  /* bracers of gold and the flames that lie back from them */
  for(const f of[.60,.90])add(new T.TorusGeometry(f<.7?8.6:6.3,1.1,6,18).rotateY(PI/2).translate(X(f),y,z),n+'ForeArm',3);
  for(let i=0;i<5;i++){const a=i/5*PI*2+.4,c=cos(a),d=sin(a);lick([V(X(.88),y+c*6,z+d*6),V(X(.76),y+c*9.5,z+d*9.5),V(X(.62),y+c*12,z+d*12),V(X(.50),y+c*16+3,z+d*16)],2.6,V(0,-d,c),n+'ForeArm')}
  /* the hand */
  {const M1=at(n+'HandMiddle1');add(xf(new T.SphereGeometry(1,14,10),(H.x+M1.x)/2,H.y,(H.z+M1.z)/2+.3,[abs(M1.x-H.x)*.66,2.7,5.4]),n+'Hand',k)}
  for(const f of FING)for(let i=1;i<4;i++){const a=at(n+'Hand'+f+i),b=at(n+'Hand'+f+(i+1)),r=(f==='Thumb'?1.75:f==='Pinky'?1.3:1.55)-i*.12,d=b.clone().sub(a),e=b.clone().addScaledVector(d,i===3?.25:.08);const g=tubeR('y',[[0,r*.7,r*.7],[.18,r,r],[.75,r*.92,r*.92],[1,r*.4,r*.4]],10,1,1);g.applyMatrix4(new T.Matrix4().compose(a,new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()),V(1,e.distanceTo(a),1)));g.computeVertexNormals();add(g,n+'Hand'+f+i,k)}});
 /* the head: a mask with a strong brow and nose, burning eyes, a beard of fire, and the crown */
 add(tubeR('y',[[151,6.2,6.2,-3.6],[156,6,6.2,-3],[161,6.4,7,-2]],16,2,0),'Neck',1);add(bar([V(0,150,-5),V(0,162,-3.5)],2.2,2.2),'Neck',0);
 {const R=(l,k=1)=>tubeR('y',l,24,3);add(R([[160,3.2,4.4,5],[163,6.4,8.4,3],[167,8.4,10.6,1.4],[172,9.4,11.6,.4],[178,9.8,11.8,-.4],[184,9,10.8,-.9],[188.5,5.6,6.8,-1.2]]),'Head',1);
  /* bone under it, dark sockets come by themselves */add(R([[164,4,5,4.6],[168,6.4,8,2.4],[174,7.6,9.6,.6],[181,7.6,9.4,-.2],[186,4.6,5.8,-.6]]),'Head',0);
  for(const s of[1,-1]){add(xf(new T.OctahedronGeometry(1),s*4.5,173.6,11.2,[3.3,1.05,1.3],[0,s*.42,s*.24]),'Head',4);add(bar([V(s*1.2,173.6,13.2),V(s*4.6,176,12.6),V(s*9.2,178.6,8)],1.5,.8,8,6),'Head',3);lick([V(s*8.4,170,3),V(s*11,163,3.5),V(s*10.5,153,5),V(s*13,143,6)],3.6,V(s,0,.4).normalize(),'Head')}
  add(bar([V(0,175,12.4),V(0,170.5,15),V(0,168.4,14.6)],1.0,1.7,6,6),'Head',3);
  for(let i=-3;i<=3;i++){const x=i*2.1,l=17-abs(i)*2.6;lick([V(x,165.4,10.6-abs(i)*.9),V(x*1.25,160,13-abs(i)*.8),V(x*1.1,154-l*.3,12.6),V(x*.6+(i%2?1.6:-1.2),156-l,14.5)],2.5,V(0,.2,1).normalize(),'Head')}
  for(const[x,w]of[[1,3],[-1,3]])lick([V(x*.6,166.6,13.4),V(x*4.6,165.4,12.8),V(x*7.6,162.2,11.6),V(x*8.6,157,11.4)],1.5,V(0,.2,1).normalize(),'Head');
  /* hair of fire, streaming upwards and back */for(let i=0;i<9;i++){const a=(i/8-.5)*3.6+PI,x=sin(a),z=cos(a);lick([V(x*8.6,176,z*9.6),V(x*13,170,z*14.5),V(x*14,160,z*18),V(x*17+(i%2?3:-3),146+(i%3)*4,z*25)],4.6,V(cos(a),0,-sin(a)),'Head')}
  add(new T.TorusGeometry(11.2,1.7,6,26).scale(1,1.12,1).rotateX(PI/2-.10).translate(0,182.4,0),'Head',3);
  for(let i=0;i<9;i++){const a=(i-4)/9*PI*2,h=[9,10,12,15,22,15,12,10,9][i],x=sin(a)*11.4,z=cos(a)*12.6;add(F.solid([V(x,181,z),V(x*1.10,182+h*.45,z*1.10),V(x*1.04,182+h,z*1.04)],t=>2.7*(1-t)+.12,t=>1.5*(1-t)+.12,3,0,6),'Head',3);lick([V(x,184,z),V(x*1.12,184+h*.7,z*1.12),V(x*1.1,184+h*1.2,z*1.1),V(x*1.3,184+h*1.8,z*1.35-3)],2.8,V(cos(a),0,-sin(a)),'Head')}}
 /* the cloak: long tongues of flame from his shoulders down his back, and the fire that he stands in below the belt */
 for(let i=0;i<13;i++){const u=(i/12-.5)*2,x=u*21,l=[96,112,104,120][i%4];lick([V(x*.86,147-abs(u)*4,-13),V(x*1.25,122,-24+abs(u)*5),V(x*1.55,95,-29+abs(u)*6),V(x*1.8+(i%2?4:-4),148-l,-38+abs(u)*6)],6.4,V(u*.5,0,-1).normalize(),'Spine2',10)}
 for(let r=0;r<3;r++)for(let i=0;i<15;i++){const a=(i+r*.33)/15*PI*2,q=[1,1.16,.88][r],x=sin(a),z=cos(a)*.86,b=[-16,-14,-16][r],top=[104,[34,52,42,60][i%4],112][r];/* upside down: they are rooted in the ground and lick up to the belt */lick(r===1?[V(x*30,b,z*30),V(x*38,b+(top-b)*.3,z*38),V(x*40,b+(top-b)*.65,z*40),V(x*44,top,z*44)]:[V(x*34*q,b,z*34*q),V(x*31*q,b+(top-b)*.32,z*31*q),V(x*24*q,b+(top-b)*.66,z*24*q),V(x*17.5*q,top,z*16*q)],r===1?8:7.6,V(x,.35,z).normalize(),'Hips',9)}
 return S.map(B=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(B.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(B.n,3));g.setAttribute('b',new T.Float32BufferAttribute(B.q,2));g.setAttribute('uv',new T.Float32BufferAttribute(B.u,2));g.setIndex(B.ix);return g})};

/* ---- his paint ---- */
const ROW=NB*3,rows=Array.from({length:ROW},()=>new T.Vector4()),U={t:{value:0},B:{value:rows},k:{value:0},burn:{value:0},only:{value:0},hot:{value:0}};
const NOISE=`float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}`;
const paint=(pre,o)=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,defines:pre?{PRE:1}:{},...o,
vertexShader:`attribute vec2 b;uniform vec4 B[${ROW}];uniform float t;uniform float only;varying vec3 o,N,E;varying vec2 u;varying float k,hide;
void main(){int i=int(b.x+.5)*3;vec3 p=position;k=b.y;u=uv;o=position;hide=only>.5&&(b.x<${(no('RightArm')-.5).toFixed(1)}||b.x>${(no('LeftShoulder')-.5).toFixed(1)})?1.:0.;
 if(k>1.5&&k<2.5){float w=u.x*u.x;p+=w*vec3(sin(t*3.1+o.y*.05+o.x*.2),.5*sin(t*4.3+o.x*.3),cos(t*2.7+o.x*.17))*4.2;}
 vec4 q=vec4(p,1.);p=vec3(dot(B[i],q),dot(B[i+1],q),dot(B[i+2],q));vec3 n=vec3(dot(B[i].xyz,normal),dot(B[i+1].xyz,normal),dot(B[i+2].xyz,normal));
 vec4 W=modelMatrix*vec4(p,1.);N=normalize(mat3(modelMatrix)*n);E=cameraPosition-W.xyz;gl_Position=projectionMatrix*viewMatrix*W;}`,
fragmentShader:`uniform float t,burn,hot,only;uniform float k_;varying vec3 o,N,E;varying vec2 u;varying float k,hide;${NOISE}
void main(){if(hide>.5)discard;float h=o.y/215.,n=n2(vec2(o.x*.10+o.z*.07,o.y*.085-t*1.3)),m=n2(vec2(o.x*.24-o.z*.2,o.y*.2-t*2.4)),out_=k_-max(h,only*.0)-.10*n;
 if(only<.5){if(out_<0.)discard;}float e=1.;
 if(burn>0.){e=1.-burn*1.35+.35*n+.12*m-(1.-h)*.0;e=min(e,(1.-burn)*1.5-h*.5+.4*n);if(e<.02)discard;}
 float edge=min(only>.5?1.:out_*9.,burn>0.?e*5.:1.);vec3 v=normalize(E),nn=normalize(N);float f=abs(dot(nn,v)),a=1.;vec3 c;
 float lit=step(.18,dot(faceforward(nn,-v,nn),normalize(vec3(.35,.85,.3))));
 if(k<.5){c=mix(vec3(1.,.50,.06),vec3(1.,.90,.50),lit);if(f<.28)c=vec3(.62,.10,.01);}
 else if(k>2.5&&k<3.5){c=mix(vec3(.80,.30,.02),vec3(1.,.74,.16),lit);if(f<.22)c=vec3(.32,.05,.01);c+=vec3(.3,.2,.08)*hot*lit;}
 else if(k>3.5&&k<4.5){c=mix(vec3(1.,.80,.30),vec3(1.,1.,.90),smoothstep(.2,.8,f));}
 else if(k>1.5&&k<2.5){/* tongues: like the fire of his bow */float y=abs(u.y),x=u.x,q=n2(vec2(x*5.-t*2.6,u.y*2.+o.x*.3)),r=n2(vec2(x*12.-t*4.,u.y*4.+o.z*.2)),w=mix(.55,1.,smoothstep(0.,.25,x))*(1.-pow(x,2.4))-y-(.12+.42*x)*q*(.55+.45*r);if(w<0.)discard;
  float g=w*1.1+(1.-x)*.42+.12*hot;c=w<.05?vec3(.42,.03,.01):g>.98?vec3(1.,.88,.42):g>.68?vec3(1.,.58,.08):g>.36?vec3(1.,.29,.02):vec3(.80,.10,.012);a=w<.05?.95:.80;}
 else{/* armour: thin where one looks straight at it, bright and thick at the edges */float r=1.-f,g=r+.34*(n-.5)+.16*(m-.5);c=g>.80?vec3(1.,.90,.48):g>.60?vec3(1.,.62,.10):g>.34?vec3(1.,.33,.03):vec3(.86,.14,.02);a=g>.80?.96:g>.60?.86:g>.34?.58:.40;if(r>.90){c=vec3(.40,.03,.01);a=.95;}
  /* the lines of fire that the prince has on his arm, he has too */
  if(k>4.5){float s=abs(o.x),l=sin(s*.36+sin(o.y*.55+o.z*.4)*1.9)+.55*sin(s*.8-o.z*.5);if(abs(l)<.17){c=vec3(1.,.97,.70);a=1.;}else if(abs(l)<.28){c=vec3(.75,.10,.01);a=.9;}}}
 if(edge<.55){c=edge<.16?vec3(1.,.97,.72):vec3(1.,.66,.14);a=1.;}
 #ifndef PRE
 gl_FragColor=vec4(c,a);
 #include <colorspace_fragment>
 #else
 gl_FragColor=vec4(1.);
 #endif
}`.replaceAll('k_','grown')});
U.grown=U.k;

let bones,veil,skin,bow,arrow;const GM=new T.Matrix4(),ALL=[];
export const parts=()=>ALL;
export const make=()=>{const[a,b]=build();bones=new T.Mesh(a,paint(0));/* first only its depth, then its colour, so that of all the plates over each other only the foremost shows, and through it the bones */
 veil=new T.Mesh(b,paint(1,{colorWrite:false}));skin=new T.Mesh(b,paint(0,{transparent:true,depthWrite:false}));veil.renderOrder=5;skin.renderOrder=6;veil.material.transparent=true;
 const[B,A]=shapes();bow=new T.Mesh(B,F.flameM({uUp:{value:80},uForm:{value:0}}));arrow=new T.Mesh(A,F.flameM());ALL.push(bones,veil,skin,bow,arrow);for(const m of ALL){m.frustumCulled=false;m.matrixAutoUpdate=false;m.visible=false}return[a.index.count/3,b.index.count/3]};

/* ---- what the prince did a heartbeat ago ---- */
const N=40,PAST=Array.from({length:N},()=>({t:-9,m:new Float32Array(NB*12),bow:new T.Matrix4(),s:V(0,0,0),d:V(0,0,1),draw:0,aim:0,heat:0,form:0,nock:0,str:0,kick:0,shown:false}));let head=0;
const q=new T.Quaternion(),v=V(0,0,0),w=V(0,0,0),m=new T.Matrix4(),inv=new T.Matrix4(),one=V(1,1,1),q2=new T.Quaternion(),HE=no('Head'),NE=no('Neck');
const place=(o,at,a,s)=>o.makeRotationY(a).setPosition(at).scale(v.setScalar(s));
export const begin=()=>{for(const p of PAST)p.t=-9;K.on=true;K.k=K.burn=K.nod=0;K.only=false};
export const end=()=>{K.on=false;for(const o of ALL)o.visible=false};
const record=()=>{const p=PAST[head=(head+1)%N];p.t=ST.time;for(let i=0;i<NB;i++){const j=IDS[i];q.copy(MQ[j]).multiply(INV[i]);m.compose(MP[j],q,one);v.copy(BP[j]).negate().applyMatrix4(m);const e=m.elements,o=i*12;for(let r=0;r<3;r++){p.m[o+r*4]=e[r];p.m[o+r*4+1]=e[4+r];p.m[o+r*4+2]=e[8+r];p.m[o+r*4+3]=v.getComponent(r)}}
 const h=held();p.s.copy(h.string);p.d.copy(h.dir);p.draw=BOW.draw+.1*(BOW.over||0);p.heat=BOW.heat;p.aim=BOW.aim*BOW.hold;p.form=BOW.form;p.nock=BOW.on==='brecoil'?0:BOW.nock;p.str=BOW.str;p.kick=BOW.kick;p.shown=BOW.shown;place(m,v.set(P.x,P.y,P.z).clone(),P.a,HS);p.bow.copy(inv.copy(m).invert()).multiply(bowNow().matrix)};
/* bend his head forwards round the neck. a: how far */
const nod=(i,a)=>{const j=IDS[i],o=i*3;m.set(rows[o].x,rows[o].y,rows[o].z,rows[o].w,rows[o+1].x,rows[o+1].y,rows[o+1].z,rows[o+1].w,rows[o+2].x,rows[o+2].y,rows[o+2].z,rows[o+2].w,0,0,0,1);const c=BP[IDS[NE]];inv.makeTranslation(c.x,c.y,c.z).multiply(new T.Matrix4().makeRotationX(a)).multiply(new T.Matrix4().makeTranslation(-c.x,-c.y,-c.z));m.multiply(inv);const e=m.elements;for(let r=0;r<3;r++)rows[o+r].set(e[r],e[4+r],e[8+r],e[12+r])};
/* he does not only copy the prince: from up there the target lies far below. So he bends at the waist, joint by joint, until his arrow points exactly at it. BEND: all three bends together */
const BEND=new T.Matrix4(),J1=new T.Matrix4(),J2=new T.Matrix4(),JM=[0,1,2].map(()=>new T.Matrix4()),WAIST=['Spine','Spine1','Spine2'].map(no),goal=V(0,0,0),ax=V(0,0,0),js=V(0,0,0),jd=V(0,0,0);
const hinge=(down,side)=>{BEND.identity();for(let j=0;j<3;j++){const o=WAIST[j]*3,c=BP[IDS[WAIST[j]]];js.set(rows[o].x*c.x+rows[o].y*c.y+rows[o].z*c.z+rows[o].w,rows[o+1].x*c.x+rows[o+1].y*c.y+rows[o+1].z*c.z+rows[o+1].w,rows[o+2].x*c.x+rows[o+2].y*c.y+rows[o+2].z*c.z+rows[o+2].w);
 J1.makeTranslation(js.x,js.y,js.z).multiply(J2.makeRotationY(side/3)).multiply(J2.makeRotationAxis(ax,down/3)).multiply(J2.makeTranslation(-js.x,-js.y,-js.z));BEND.multiply(J1);JM[j].copy(BEND)}};
const aimDown=(k,s0,d0)=>{BEND.identity();if(!K.aim||k<.002)return;goal.copy(K.aim).applyMatrix4(inv.copy(GM).invert());let down=0,side=0;ax.set(d0.z,0,-d0.x).normalize();const wrap=x=>Math.atan2(sin(x),cos(x));
 for(let i=0;i<6;i++){hinge(down,side);js.copy(s0).applyMatrix4(BEND);jd.copy(d0).transformDirection(BEND);v.copy(goal).sub(js).normalize();down+=Math.asin(jd.y)-Math.asin(v.y);side+=wrap(Math.atan2(v.x,v.z)-Math.atan2(jd.x,jd.z));down=max(-.9,min(1.25,down));side=max(-.8,min(.8,side))}
 hinge(down*k,side*k);
 for(let i=1;i<NB;i++){const o=i*3,e=JM[min(2,i-1)].elements;for(let c=0;c<4;c++){const g=['x','y','z','w'][c],x=rows[o][g],y=rows[o+1][g],z=rows[o+2][g];for(let r=0;r<3;r++)rows[o+r][g]=e[r]*x+e[4+r]*y+e[8+r]*z+(c===3?e[12+r]:0)}}};
export const NOW={head:V(0,0,0),string:V(0,0,0),dir:V(0,0,1),draw:0,nock:0,hand:V(0,0,0)};
const zz=V(0,0,1),tip=[V(0,0,0),V(0,0,0)],mid=V(0,0,0);
/* only his arm: g is the matrix that lays it where it shall be */
export const HAND={m:new T.Matrix4(),flat:.9};
export const after=()=>{if(!K.on)return;record();U.t.value=calm?1:ST.time;U.grown.value=K.k;U.burn.value=K.burn;U.only.value=K.only?1:0;U.hot.value=K.hot;
 const S=HS*TALL;
 if(K.only){for(let i=0;i<NB;i++){const o=i*3;rows[o].set(1,0,0,0);rows[o+1].set(0,1,0,0);rows[o+2].set(0,0,1,0)}
  /* the hand lies flat on the ground, the arm comes down from above. b: bent at the wrist */const c=BP[bi('RightHand')];for(let i=no('RightHand');i<no('LeftShoulder');i++){m.makeTranslation(c.x,c.y,c.z).multiply(inv.makeRotationZ(-HAND.flat)).multiply(new T.Matrix4().makeTranslation(-c.x,-c.y,-c.z));const e=m.elements;for(let r=0;r<3;r++)rows[i*3+r].set(e[r],e[4+r],e[8+r],e[12+r])}
  for(const o of[bones,veil,skin]){o.matrix.copy(HAND.m);o.matrixWorldNeedsUpdate=true;o.visible=true}bow.visible=arrow.visible=false;return}
 /* between the two moments that lie round the one we want */
 const t=ST.time-K.late;let a=PAST[head],b=a;for(let i=1;i<N;i++){const p=PAST[(head-i+N)%N];if(p.t<0){break}b=p;if(p.t<=t)break;a=p}const f=a===b||b.t>t?(b.t>t?0:1):(t-b.t)/max(1e-4,a.t-b.t),L=(x,y)=>mix(x,y,f);
 for(let i=0;i<ROW;i++){const o=i*4;rows[i].set(L(b.m[o],a.m[o]),L(b.m[o+1],a.m[o+1]),L(b.m[o+2],a.m[o+2]),L(b.m[o+3],a.m[o+3]))}
 place(GM,K.at,K.a,S);aimDown(ss(0,1,L(b.aim,a.aim)),NOW.string.lerpVectors(b.s,a.s,f),NOW.dir.lerpVectors(b.d,a.d,f).normalize());
 {const o=HE*3,c=BP[bi('Head')];NOW.head.set(rows[o].x*c.x+rows[o].y*(c.y+9)+rows[o].z*c.z+rows[o].w,rows[o+1].x*c.x+rows[o+1].y*(c.y+9)+rows[o+1].z*c.z+rows[o+1].w,rows[o+2].x*c.x+rows[o+2].y*(c.y+9)+rows[o+2].z*c.z+rows[o+2].w).applyMatrix4(GM)}
 if(K.nod>.001){nod(NE,K.nod*.35);nod(HE,K.nod)}
 const vis=K.k>.01&&K.burn<.99;for(const o of[bones,veil,skin]){o.matrix.copy(GM);o.matrixWorldNeedsUpdate=true;o.visible=vis}
 const form=L(b.form,a.form),shown=vis&&a.shown&&form>.14&&K.burn<.5;bow.visible=shown;arrow.visible=false;NOW.draw=L(b.draw,a.draw);NOW.nock=L(b.nock,a.nock);NOW.string.applyMatrix4(BEND).applyMatrix4(GM);NOW.dir.transformDirection(BEND).applyAxisAngle(w.set(0,1,0),K.a);if(!shown)return;
 const X=bow.material.uniforms;X.uForm.value=ss(.18,1,form)*(1-ss(.1,.5,K.burn));X.uBend.value=NOW.draw;X.uHeat.value=.35*NOW.draw+.8*a.heat;bow.matrix.copy(GM).multiply(BEND).multiply(a.bow);bow.matrixWorldNeedsUpdate=true;
 if(form>.8){for(const i of[0,1]){const p=limb(i?-1:1,.9),y=abs(p.y)/80;p.z-=NOW.draw*17*y*y;p.y*=1-NOW.draw*.075*y*y;tip[i].copy(p).applyMatrix4(bow.matrix)}if(a.str>.5)mid.copy(NOW.string);else mid.copy(tip[0]).lerp(tip[1],.5);F.line(tip[0],mid,.10,1);F.line(mid,tip[1],.10,1)}
 if(NOW.nock>.05){arrow.visible=true;const g=ss(0,1,NOW.nock),th=S*mix(.4,1.5,g);arrow.matrix.compose(NOW.string,q2.setFromUnitVectors(zz,NOW.dir),v.set(th,th,S*mix(.15,1,g)));arrow.matrixWorldNeedsUpdate=true;v.copy(NOW.string).addScaledVector(NOW.dir,ALEN*S);F.spot(v,3.2+1.6*a.heat,F.HOT,0,.55*g);F.spot(v,7,F.WARM,0,.22*g*(.4+a.heat));
  w.copy(NOW.dir).negate();for(let i=0;i<6;i++){const u=.35+i*.12;v.copy(NOW.string).addScaledVector(NOW.dir,ALEN*S*u);F.tuft(v.addScaledVector(w,.6),.55*g,2.0*g,1,i,w)}}};
/* the giant arrow in the air */
export const fly=(p,d,k)=>{arrow.visible=true;const S=HS*TALL;arrow.matrix.compose(v.copy(p).addScaledVector(d,-ALEN*S*.5),q2.setFromUnitVectors(zz,d),w.set(S*1.15*k,S*1.15*k,S));arrow.matrixWorldNeedsUpdate=true};
