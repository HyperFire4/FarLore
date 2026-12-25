/* The palace in the great dome: a spiral of pearl and gold like a giant shell. A gallery winds up round it, open to walk from the hall
   to the top, and in its hollow middle hangs the heart of the city, a sun of blue light whose rays run up through the whole tower */
import * as T from 'three';
import {ST} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,mix,ss,rr,rnd,V,now} from '../world/palette.js';
import {S,U,SEA,SEAU,NOISE} from '../world/ink.js';
import {chunk} from '../world/blocks.js';
import {at} from '../world/kit.js';
import {mkVar,place} from '../world/instancing.js';
import {sculpts} from '../world/sculpt.js';
import {K,TAU,PEARL,PEARL2,GOLD,TEAL,SEAG,WARM,C,M4,put,box,cyl,lathe,loft,wire,bare,soft,twist,wind,cupola,finial,archPlate,archLine,archPane,pillar,scallop,rail,strand,glow} from './kit.js';

export const stone=sculpts(new URL('./water.bin',import.meta.url));
/* podium: radius and height. The stair in the south is SW wide */
export const POD={r:104,h:20},SW=19;
/* one turn after the other: height of the floor and outer radius. t counts turns from the door */
const LV=[[20,86],[62,71],[100,57],[134,44],[164,32],[190,23.5],[210,19.5]],TURNS=LV.length-1;
const lv=(t,k)=>{const i=min(TURNS-1,max(0,Math.floor(t))),f=t-i;const a=LV[i][k],b=LV[i+1][k],p=LV[max(0,i-1)][k],n=LV[min(TURNS,i+2)][k],m0=i?(b-p)/2:b-a,m1=i<TURNS-1?(n-a)/2:b-a,q=f*f,c=q*f;return a*(2*c-3*q+1)+m0*(c-2*q+f)+b*(-2*c+3*q)+m1*(c-q)};
export const YF=t=>lv(t,0),RO=t=>lv(t,1),WIDTH=t=>2.2+RO(t)*.135,RI=t=>RO(t)-WIDTH(t);
/* the gallery starts beside the door and turns to the left. Angle 0 is south */
const A0=.42,ANG=t=>A0+t*TAU,PT=(t,r,y)=>V(sin(ANG(t))*r,y,cos(ANG(t))*r);
/* clear height of the gallery */
const CH=t=>min(13,(YF(min(TURNS,t+1))-YF(t))*.40+1.2);
const SEG=30;
/* the open platform on top. The gallery arrives on it level, over its last stretch without a roof */
const PLAT=RI(TURNS)+.25,OPEN=TURNS-.42;

const podium=()=>chunk(()=>{const{r,h}=POD;
 /* a drum with a ring of tall arches full of light, and a terrace on top */
 put(lathe([[r+5,-2],[r+5,1.2],[r+3,2],[r,3],[r-1.5,4],[r-1.5,h-4],[r+1,h-2.6],[r+2.5,h-1.6],[r+2.5,h],[60,h]],96),PEARL,K.pearl);
 for(const[q,y,w]of[[r+5,1.3,.35],[r+2.6,h-1.6,.4],[r+2.6,h,.3]])put(new T.TorusGeometry(q,w,5,96).rotateX(PI/2),GOLD,K.gold,M4(0,y,0));
 const n=44;for(let i=0;i<n;i++){const a=(i+.5)/n*TAU;if(cos(a)>.0&&abs(sin(a))*r<SW+7)continue;const x=sin(a),z=cos(a);archPane(SEAG,K.pane,x*(r-1.2),3.6,z*(r-1.2),6.4,11.5,a,1.6);archLine(GOLD,x*(r-1.0),3.6,z*(r-1.0),6.6,11.8,.28,a);const b=(i)/n*TAU;pillar(sin(b)*(r+.2),2.6,cos(b)*(r+.2),.85,h-4.6,8)}
 /* the great stair */
 for(let i=0;i<50;i++){const y=h-(i+1)*.4,z=r-1+(i+1)*1.0;box(i%2?PEARL:'#efe6d6',K.pearl,0,y/2-.6,z,SW*2,y+1.2,1.02)}
 for(const s of[-1,1]){const R=[];for(const[z,y]of[[r-6,h+.2],[r-1,h+.2],[r+50,0.4],[r+55,.4]])R.push([[s*(SW+3.6),-1,z],[s*(SW+3.6),y+1.5,z],[s*SW,y+1.5,z],[s*SW,-1,z]].map(p=>p));put(loft(s>0?R:R.map(q=>q.reverse()),{hard:true,caps:true}),PEARL,K.pearl);wire(GOLD,K.gold,[V(s*(SW+1.8),h+1.9,r-6),V(s*(SW+1.8),h+1.9,r-1),V(s*(SW+1.8),2.1,r+50),V(s*(SW+1.8),2.1,r+55)],.4,20,6);wire(SEAG,K.wire,[V(s*(SW-.1),h+.8,r-2),V(s*(SW-.1),1.0,r+49)],.12,4,4)}
 /* railing round the terrace */
 const Q=[];for(let i=0;i<=80;i++){const a=mix(SW+3.6,TAU*r-SW-3.6,i/80)/r;Q.push(V(sin(a)*(r+1.4),h,cos(a)*(r+1.4)))}rail(Q,1.25,4);
 },2400);

const spiral=()=>{
 /* floors, wall and roof are three bands that wind up together. Each turn is its own piece, so that far ones can be drawn plainly */
 for(let turn=0;turn<TURNS;turn++)chunk(()=>{const N=SEG*2,F=[],W=[],Q=[],T0=[],E=[],I=[];const last=turn===TURNS-1;
  for(let i=0;i<=N;i++){const t=turn+i/N,y=YF(t),ro=RO(t),ri=RI(t),y1=YF(min(TURNS,t+1)),r1=last?PLAT-.4:RO(t+1),c=CH(t);
   const p=(r,h)=>{const v=PT(t,r,h);return[v.x,v.y,v.z]};
   F.push([p(ri-1.6,y-1.5),p(ro+.9,y-1.5),p(ro+1.3,y-.7),p(ro+.9,y),p(ri-1.6,y)]);
   /* wall: from this floor up to the next one, leaning in. Hollow inside */
   const top=y1-1.2,rt=min(r1+.4,ri),e=min(y+c+1,top-.05);W.push([p(ri-1.5,y-.5),p(ri,y-.5),p(ri,e),p(rt,top),p(rt-1.4,top),p(ri-1.5,e)]);
   /* roof of glass tiles, from the wall down to the eaves */
   if(t<=OPEN+.001)T0.push([p(rt-.2,top+.2),p(mix(ro,rt,.42),mix(y+c+1.6,top,.36)),p(ro+2.0,y+c+.9),p(ro+1.8,y+c+.2),p(mix(ro,rt,.42),mix(y+c+1.6,top,.36)-1),p(rt-.2,top-.8)]);if(t<=OPEN+.001)E.push(V(...p(ro+2.0,y+c+.8)));I.push(V(...p(ro+1.35,y-.65)))}
  const L=.12*RO(turn);const ends=[!turn,last];put(loft(F,{caps:ends,hard:true}),PEARL,K.pearl);put(loft(W,{caps:ends}),PEARL,K.pearl);put(loft(T0,{caps:ends,uv:(j,i)=>[j*1.6*(1-turn*.09),[0,2.6*(1-turn*.1),6*(1-turn*.1),6.2,6.4,6.6][i]]}),TEAL,K.tile);
  wire(GOLD,K.gold,E,.5-.045*turn,E.length-1,5);wire(GOLD,K.gold,I,.38-.03*turn,N,5);bare(()=>soft(()=>wire(SEAG,K.wire,F.map(f=>V(...f[0]).multiply(V(.985,1,.985))),.2,N,4)));bare(()=>soft(()=>wire(SEAG,K.wire,I.map(v=>V(v.x*1.004,v.y-.75,v.z*1.004)),.16,N,4)));
  /* columns and arches along the outer edge, tall panes of light in the wall behind */
  const n=Math.round(TAU*RO(turn+.4)/(8.2-turn*.55));for(let i=0;i<n;i++){const t=turn+(i+.5)/n,a=ANG(t),y=YF(t),ro=RO(t),c=CH(t),w=TAU*ro/n;
   /* the arches stand on the heads of the columns */if(t+.5/n<OPEN+.02){const q=t+.5/n,v=PT(q,RO(q)-.1,0);pillar(v.x,YF(q)-.1,v.z,(.34+.0045*ro)*(w>6.4?1.1:1),YF(t)-YF(q)+c*.62+.16,7)}
   const v=PT(t,ro-.1,y);if(t+.5/n<OPEN+.02){archPlate(PEARL,K.pearl,v.x,y+c*.62,v.z,w*1.02,c*.44,w*.82,c*.30,.7,a,5);archLine(GOLD,v.x*1.006,y+c*.62,v.z*1.006,w*.82,c*.30,.13,a,K.gold,4)}
   const u=PT(t,RI(t)+.06,y);{archPane(i%3===1?WARM:SEAG,K.pane,u.x,y+.9,u.z,w*.62,c*.86,a,1.25-.08*turn);archLine(GOLD,u.x*1.002,y+.6,u.z*1.002,w*.66,c*.90,.13,a,K.gold,4);const o=PT(t,RI(t)-1.62,y);if(i%2===0){archPane(i%4?SEAG:WARM,K.pane,o.x,y+1,o.z,w*.62,c*.8,a+PI,1.2-.08*turn);archLine(GOLD,o.x*.997,y+.8,o.z*.997,w*.68,c*.85,.12,a,K.gold,4)}}
   /* ribs of gold run up over the glass roof */
   if(i%2===0&&t<OPEN){const y1=YF(min(TURNS,t+1)),rt=min((last?PLAT-.4:RO(t+1))+.4,RI(t)),top=y1-1.2,q=mix(ro,rt,.42);wire(GOLD,K.gold,[PT(t,ro+2.05,y+c+1),PT(t,q+.1,mix(y+c+1.6,top,.36)+.15),PT(t,rt+.1,top+.2)],.2,7,4)}
   if(i%4===2&&turn<4){const v=PT(t,ro+1.9,y+c+.4);strand('#7dffd0',v.x,v.y,v.z,5-turn*.7,.34)}}
  if(!turn){/* the great pier where the gallery begins. The first arch and the roof rest on it */const y=YF(0),v=PT(-.004,RO(0)-.2,0),c=CH(0);pillar(v.x,y-.5,v.z,1.5,c+2.2,12);cupola(GOLD,K.gold,v.x,y+c+1.6,v.z,1.9,1.2,1,14,.14);finial(v.x,y+c+3.9,v.z,.55)}
  /* a low golden rail, left open where the gallery begins */
  const RQ=[];for(let i=0;i<=n*2;i++){const t=turn+i/(n*2);RQ.push(PT(t,RO(t)+.55,YF(t)))}rail(RQ,1.1,4);
  if(last){/* the gallery ends in an open platform under the crown */const y=YF(TURNS),r=PLAT;put(lathe([[0,y-2],[r-.6,y-2],[r,y-1.2],[r,y+.02],[0,y+.02]],40),PEARL,K.pearl);const O=[],P=[];for(let i=0;i<=34;i++){const t=TURNS-.93+i/34*.88;O.push(PT(t,r-.3,y));P.push(PT(t,r+.05,y-.35))}rail(O,1.1,2.2);wire(GOLD,K.gold,P,.22,34,5);
   /* a last pair of piers where the roof ends */{const q=RO(OPEN)-.1, v=PT(OPEN+.02,q,0),h=CH(OPEN);pillar(v.x,YF(OPEN+.02)-.1,v.z,.75,h+1.2,10);finial(v.x,YF(OPEN+.02)+h+1,v.z,.4)}}
 },2400)};
/* under the first turn the wall goes down to the terrace, with tall windows. It is open only at the gate */
const base=()=>chunk(()=>{for(const[a,b]of[[.045,.893],[.973,1.004]]){const N=Math.round((b-a)*64)+1,W=[],G1=[];for(let i=0;i<=N;i++){const t=mix(a,b,i/N),y=YF(t)-1.2,r=RO(min(1,t))-.7,p=(r,h)=>{const v=PT(t,r,h);return[v.x,v.y,v.z]};W.push([p(r-2.2,POD.h-1),p(r+.8,POD.h-1),p(r+.8,POD.h+1.4),p(r,POD.h+1.8),p(r-.3,y),p(r-2.2,y)]);G1.push(V(...p(r+.7,POD.h+1.7)))}
  put(loft(W,{close:true,caps:true,hard:true}),PEARL,K.pearl);wire(GOLD,K.gold,G1,.3,N,5)}
 const n=40;for(let i=0;i<n;i++){const t=.09+(i+.5)/n*.79,h=YF(t)-POD.h-4.5;if(h<4)continue;const a=ANG(t),r=RO(t)-.74,w=TAU*RO(t)*.79/n,v=PT(t,r,POD.h+2);archPane(i%3===1?WARM:SEAG,K.pane,v.x,v.y,v.z,w*.56,h,a,1.7);archLine(GOLD,v.x*1.004,v.y-.2,v.z*1.004,w*.60,h+.5,.2,a,K.gold,4);const u=PT(t+.395/n,r+.5,0);pillar(u.x,POD.h+1.4,u.z,.75,YF(t+.395/n)-POD.h-2.4,7);
  const q=PT(t,RO(t)-2.98,POD.h+2);archPane(SEAG,K.pane,q.x,q.y,q.z,w*.5,min(h,12),a+PI,1.7)}
 },2400);
/* above the last turn: a pavilion of gold and a crystal needle that touches the top of the dome */
const crown=()=>chunk(()=>{const y=YF(TURNS),r=11;for(let i=0;i<10;i++){const a=i/10*TAU+.2;pillar(sin(a)*r,y,cos(a)*r,.72,8.1,9);archPlate(PEARL,K.pearl,sin(a+TAU/20)*r,y+8,cos(a+TAU/20)*r,7,4.4,5,3,.8,a+TAU/20,5)}
 put(lathe([[r-1.4,y+12],[r+1.6,y+12],[r+2,y+12.8],[r+1.2,y+13.6],[r-1.4,y+13.6]],30),PEARL,K.pearl);put(new T.TorusGeometry(r+2,.42,5,36).rotateX(PI/2),GOLD,K.gold,M4(0,y+12.8,0));
 /* a crown of tall golden shells leaning out */for(let i=0;i<10;i++){const a=i/10*TAU+.2;scallop(GOLD,K.gold,sin(a)*(r+.6),y+13.2,cos(a)*(r+.6),4.4,a,.22,7)}
 cupola(TEAL,K.tile,0,y+13.4,0,r-.6,1.15,16,24,.10);for(let i=0;i<8;i++){const a=i/8*TAU,Q=[];for(let j=0;j<=6;j++){const t=j/6*PI/2;Q.push(V(sin(a)*(r-.45)*cos(t)*(1+.1*sin(t*2)),y+13.4+(r-.6)*1.15*sin(t)*(1+.06*t)+.1,cos(a)*(r-.45)*cos(t)*(1+.1*sin(t*2))))}wire(GOLD,K.gold,Q,.28,8,5)}
 const Y=y+27.4;put(lathe([[0,Y-2],[2.6,Y-1.5],[1.4,Y],[2.2,Y+1.5],[1,Y+3],[.8,Y+8],[1.7,Y+9],[.5,Y+10.5],[.25,Y+20],[0,Y+20.4]],12),GOLD,K.gold);bare(()=>{put(new T.OctahedronGeometry(2.6),SEAG,K.glow,M4(0,Y+5.6,0,[1,2,1]));for(let i=0;i<6;i++){const a=i/6*TAU;wire(SEAG,K.wire,[V(sin(a)*(r+2),y+13,cos(a)*(r+2)),V(sin(a)*8,y+24,cos(a)*8),V(sin(a)*1.4,Y+4,cos(a)*1.4)],.13,8,4)}});
 },2600);
/* the front: a golden gate under a high pointed arch, let into the first turn */
const front=()=>chunk(()=>{const y=POD.h,z=RI(0)-3;/* the porch */
 for(const s of[-1,1]){twist(PEARL,K.pearl,s*17,y-1,z+8,[[4.6,0],[4.2,3],[3.4,16],[3.0,34],[2.4,40]],{lobes:5,turns:.7,deep:.1,n:24,seg:14});wind(GOLD,K.gold,s*17,y-1,z+8,[[4.6,0],[4.2,3],[3.4,16],[3.0,34],[2.4,40]],.26,{lobes:5,turns:.7,deep:.1});cupola(GOLD,K.gold,s*17,y+39,z+8,3.4,1.5,1,14,.14);finial(s*17,y+44,z+8,1.1);bare(()=>put(new T.OctahedronGeometry(1.1),SEAG,K.glow,M4(s*17,y+52.6,z+8,[1,1.8,1])))}
 archPlate(PEARL,K.pearl,0,y-1,z+8,32,38,21,30,5,0,10);for(const[a,b,r,o]of[[21.4,30.4,.6,2.6],[24.6,33.4,.35,2.55]])archLine(GOLD,0,y-1,z+8+o,a,b,r);bare(()=>archLine(SEAG,0,y-1,z+10.7,23,32,.22,0,K.wire));
 {const g=new T.Shape();g.moveTo(-16,0);g.quadraticCurveTo(-7,3,0,17);g.quadraticCurveTo(7,3,16,0);put(new T.ExtrudeGeometry(g,{depth:4.4,bevelEnabled:false}).translate(0,0,-2.2),PEARL,K.pearl,M4(0,y+36.8,z+8))}{const g=[V(-16,37,0),V(-7.5,40.6,0),V(-3,46,0),V(0,54,0),V(3,46,0),V(7.5,40.6,0),V(16,37,0)].map(q=>V(q.x,y+q.y,z+10.4));wire(GOLD,K.gold,g,.55,28,6)}finial(0,y+53,z+8,1.3);for(const s of[-1,1])scallop(GOLD,K.gold,s*12.4,y+29.6,z+10.6,2.7,0,.1,7);scallop(GOLD,K.gold,0,y+36.2,z+11.2,7,0,.12,11);bare(()=>put(new T.SphereGeometry(1.3,12,8),SEAG,K.glow,M4(0,y+37.6,z+13)));
 /* walls that join the porch to the round wall behind it */for(const s of[-1,1]){box(PEARL,K.pearl,s*19.2,y+18.4,z+1.5,5.4,38.4,13);box(GOLD,K.gold,s*16.7,y+.9,z+1.5,.7,1.2,13.2)}box(PEARL,K.pearl,0,y+37.4,z+1.5,38,2.2,13);
 /* the two leaves stand open */
 for(const s of[-1,1])at(s*10.4,y,z+6.5,s*1.18,()=>{const w=10,g=[];const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(-s*w,0);sh.lineTo(-s*w,27.5);sh.quadraticCurveTo(-s*w*.5,24,0,13);put(new T.ExtrudeGeometry(sh,{depth:.7,bevelEnabled:false}),GOLD,K.gold);for(const k of[-.03,.73])bare(()=>{const q=new T.PlaneGeometry(w*.72,9),u=q.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*4,u.getY(i)*5);put(q,SEAG,K.pane,M4(-s*w*.55,7,k,[1,1,1],[0,k<0?PI:0,0]))});scallop(GOLD,K.gold,-s*w*.55,15,.7,2.6,0,0,7)});
 },2400);
/* inside: a round hall with the heart above it. Balconies look down from above */
const hall=()=>{chunk(()=>{const y=POD.h,r=RI(0)-1.5;const g=new T.CircleGeometry(r+2,64).rotateX(-PI/2),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,30,hypot(p.getX(i),p.getZ(i)));
  const R=[];for(let i=0;i<=10;i++)R.push(i/10*(r+2));{const g=new T.RingGeometry(9,r+2,72,8).rotateX(-PI/2),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,30,hypot(p.getX(i),p.getZ(i))*1.9);put(g,'#efe6d8',K.pave,M4(0,y+.03,0))}
  /* the well in the middle, from which the light rises */
  put(lathe([[9.6,y-.3],[9.6,y+1.2],[8.8,y+1.6],[8.2,y+1.2],[8.2,y-3]],40),GOLD,K.gold);{const g=new T.CircleGeometry(8.3,40).rotateX(-PI/2),u=g.attributes.uv,q=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,8.3-hypot(q.getX(i),q.getZ(i)),0);put(g,SEAG,K.canal,M4(0,y+.5,0))}
  for(let i=0;i<12;i++){const a=(i+.5)/12*TAU,q=r-6;if(cos(a)>.9)continue;const X=sin(a)*q,Z=cos(a)*q;pillar(X,y,Z,1.7,36.2,16);for(const h of[9,26])put(new T.TorusGeometry(1.62,.2,5,20).rotateX(PI/2),GOLD,K.gold,M4(X,y+h,Z));for(let k=0;k<4;k++)scallop(GOLD,K.gold,X+sin(a+k*PI/2)*1.75,y+31.4,Z+cos(a+k*PI/2)*1.75,1.7,a+k*PI/2,.22,6);bare(()=>soft(()=>{for(let k=0;k<6;k++){const b=a+k/6*TAU+.5;wire(SEAG,K.wire,[V(X+sin(b)*1.64,y+4,Z+cos(b)*1.64),V(X+sin(b)*1.6,y+17,Z+cos(b)*1.6),V(X+sin(b)*1.6,y+30,Z+cos(b)*1.6)],.11,3,4)}}))}
  /* two galleries on the inside of the wall */for(const[h,q]of[[y+37,RI(.85)-6],[y+76,RI(1.8)-5]]){put(lathe([[q-6,h],[q-6,h+1.2],[q+5,h+1.2],[q+5,h-1.2],[q-3,h-1]],56),PEARL,K.pearl);put(new T.TorusGeometry(q-6,.45,5,60).rotateX(PI/2),GOLD,K.gold,M4(0,h+.6,0));const Q=[];for(let i=0;i<=48;i++)Q.push(V(sin(i/48*TAU)*(q-5.6),h+1.2,cos(i/48*TAU)*(q-5.6)));rail(Q,1.2,5)}
 },900);
 /* the heart */
 const y=POD.h+56,m=new T.ShaderMaterial({uniforms:{uT:U.time,uBl:U.bl,uGlow:U.glow},vertexShader:'varying vec3 o,n,e;void main(){o=position;n=normalize(mat3(modelViewMatrix)*normal);vec4 m=modelViewMatrix*vec4(position,1.);e=-normalize(m.xyz);gl_Position=projectionMatrix*m;}',fragmentShader:NOISE+`uniform float uT,uBl,uGlow;varying vec3 o,n,e;void main(){vec3 q=normalize(o);float a=sn(q*3.2+vec3(0.,uT*.35,0.)),b=sn(q*6.5-vec3(uT*.4,0.,uT*.2)+a*1.5),k=.55*a+.45*b,f=abs(dot(normalize(n),normalize(e)));vec3 c=k>.60?vec3(1.,1.,1.):k>.47?vec3(.55,1.,1.):k>.36?vec3(.10,.78,.95):vec3(.02,.42,.75);c=mix(vec3(.60,1.,1.),c,smoothstep(.1,.55,f));gl_FragColor=vec4(c*mix(1.,uBl*1.25,.35+.65*smoothstep(.36,.6,k)),1.);\n#include <colorspace_fragment>\n}`});
 heart=new T.Mesh(new T.IcosahedronGeometry(11,5),m);heart.position.set(0,y,0);S.add(heart);
 chunk(()=>bare(()=>soft(()=>{/* rings of gold turn round it (still here, moving ones below), rays run up and down */for(let i=0;i<9;i++){const a=i/9*TAU,Q=[];for(let j=0;j<=12;j++){const t=j/12,h=mix(POD.h+1,y-7,t),q=mix(6.5,3,ss(0,1,t))+2.6*sin(t*PI)*sin(i*2.1+1);Q.push(V(sin(a+t*2.6)*q,h,cos(a+t*2.6)*q))}wire(SEAG,K.wire,Q,.26,26,5,.42)}
  for(let i=0;i<9;i++){const a=i/9*TAU,Q=[];for(let j=0;j<=16;j++){const t=j/16,h=mix(y+7,YF(TURNS)-3,t),q=mix(5,2.2,t)+5*sin(t*PI)*(1-t);Q.push(V(sin(a-t*5)*q,h,cos(a-t*5)*q))}wire(i%3?SEAG:'#b8fff4',K.wire,Q,.42,36,5,.16)}
  /* threads from the heart to the wall, where the panes shine */for(let i=0;i<14;i++){const a=i*2.4,t=.35+i*.13,q=RI(t)-3,h=YF(t)+8;Q3(a,q,h,y)}})),1200);
 for(let i=0;i<3;i++){const o=new T.Mesh(new T.TorusGeometry(15.5+i*2.3,.42,6,70),new T.MeshBasicMaterial({color:GOLD}));o.position.y=y;S.add(o);RINGS.push(o)}
 halo=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:U.time,uGlow:U.glow},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;vec4 m=viewMatrix*vec4(modelMatrix[3].xyz,1.);m.xy+=position.xy*92.;m.z+=12.;gl_Position=projectionMatrix*m;}',fragmentShader:'uniform float uT,uGlow;varying vec2 u;void main(){float r=length(u),a=max(0.,1.-r);gl_FragColor=vec4(vec3(.12,.62,.78)*a*a*(.75+.12*sin(uT*1.2))*(.6+.5*uGlow),1.);\n#include <colorspace_fragment>\n}'}));halo.frustumCulled=false;halo.renderOrder=5;halo.position.set(0,y,0);S.add(halo)};
const Q3=(a,q,h,y)=>wire(SEAG,K.wire,[V(sin(a)*8,y,cos(a)*8),V(sin(a+.3)*q*.5,mix(y,h,.5)-6,cos(a+.3)*q*.5),V(sin(a+.4)*q,h,cos(a+.4)*q)],.22,14,4,.1);
let heart=null,halo=null;const RINGS=[];
/* slim towers round the podium, tied to it by flying arches. Water falls from their terraces into the ring canal */
const SLIM=()=>mkVar(()=>{const P=[[4.8,0],[4.4,3],[3.4,20],[2.9,52],[2.5,74]];twist(PEARL,K.pearl,0,-1,0,P,{lobes:5,turns:1.2,deep:.10,n:24,seg:26});wind(GOLD,K.gold,0,-1,0,P,.24,{lobes:5,turns:1.2,deep:.1,seg:44});bare(()=>soft(()=>wind(SEAG,K.wire,0,-1,0,P,.2,{lobes:5,turns:1.2,deep:.1,which:2,seg:44,rad:4})));
  put(lathe([[2.4,70],[5.2,73],[5.6,74],[5.2,75],[2.4,75]],20),PEARL,K.pearl);put(new T.TorusGeometry(5.5,.24,5,24).rotateX(PI/2),GOLD,K.gold,M4(0,74,0));for(let i=0;i<7;i++){const a=i/7*TAU;pillar(sin(a)*3.9,75,cos(a)*3.9,.3,5.6,6);archPane(i%2?WARM:SEAG,K.pane,sin(a+.45)*2.24,75.05,cos(a+.45)*2.24,1.8,4.8,a+.45,.8)}cyl(PEARL,K.pearl,0,77.9,0,2.24,2.24,6.6,14);
  put(lathe([[3,80.45],[4.6,80.45],[5,81],[4.6,81.6],[3,81.6]],20),GOLD,K.gold);cupola(TEAL,K.tile,0,81.4,0,4.5,1.7,10,18,.12);finial(0,89.6,0,1.25);bare(()=>put(new T.OctahedronGeometry(.8),SEAG,K.glow,M4(0,98.7,0,[1,1.9,1])))},
 ()=>{put(new T.CylinderGeometry(2.6,4.6,76,7),PEARL,K.pearl,M4(0,37,0));put(new T.CylinderGeometry(5.4,5,2,8),GOLD,K.gold,M4(0,74,0));put(new T.CylinderGeometry(3,3,6.8,7),SEAG,K.pane,M4(0,78,0));put(new T.ConeGeometry(4.6,9.5,8),TEAL,K.tile,M4(0,86,0));put(new T.ConeGeometry(.7,9,4),GOLD,K.gold,M4(0,95,0))},260,3000);
const fly=()=>chunk(()=>{for(const a of FLY){const x=sin(a),z=cos(a);/* arch from the tower to the edge of the gallery that passes there */let e=((a-A0)/TAU+2)%1;if(YF(e)<44)e++;const gate=z>.9,y1=gate?56:YF(e)-.35,r1=RO(e)-.2,R=[];if(gate){/* beside the door it leans on the turret of the porch */const X=17*Math.sign(x),Z=RI(0)+5;for(let i=0;i<=16;i++){const t=i/16,u=mix(x*117,X,t),v=mix(z*117,Z,t),l=hypot(x*117-X,z*117-Z),s=[(z*117-Z)/l*1.4,0,-(x*117-X)/l*1.4],y=mix(y1-20,y1,t)+5*sin(t*PI),h=2.6-1.2*sin(t*PI);R.push([[u+s[0],y-h,v+s[2]],[u-s[0],y-h,v-s[2]],[u-s[0],y,v-s[2]],[u+s[0],y,v+s[2]]])}}else for(let i=0;i<=16;i++){const t=i/16,r=mix(117,r1,t),y=mix(y1-20,y1,t)+7*sin(t*PI),w=1.5,h=2.6-1.2*sin(t*PI);const s=[cos(a)*w,0,-sin(a)*w];R.push([[x*r+s[0],y-h,z*r+s[2]],[x*r-s[0],y-h,z*r-s[2]],[x*r-s[0],y,z*r-s[2]],[x*r+s[0],y,z*r+s[2]]])}put(loft(R,{caps:true,hard:true}),PEARL,K.pearl);const Q=[];for(let i=0;i<=16;i++){const p=R[i];Q.push(V((p[2][0]+p[3][0])/2,p[2][1]+.25,(p[2][2]+p[3][2])/2))}wire(GOLD,K.gold,Q,.32,16,5);
  /* a basin half way up, and the fall from it */}
 },2400);
const FLY=[];for(let i=0;i<12;i++){const a=(i+.5)/12*TAU;FLY.push(a)}
/* water that falls from the terrace into the ring canal */
const falls=()=>chunk(()=>bare(()=>soft(()=>{for(let i=0;i<8;i++){const a=(i+.5)/8*TAU+(i%2?.18:-.18);if(cos(a)>.92)continue;const w=5,R=[];for(let j=0;j<=10;j++){const t=j/10,y=POD.h+.3-t*t*(POD.h+.9),r=POD.r+2.2+t*13+(1-t)*0,row=[];for(let k=0;k<=5;k++){const b=a+(k/5-.5)*w*(1+t*.5)/r;row.push([sin(b)*r,y+.0,cos(b)*r])}R.push(row)}const g=loft(R,{close:false,uv:(j,k)=>[k/5*w,j/10*22]});g.type='PlaneGeometry';put(g,'#bbffff',K.fall)}})),1500);

export const palace=()=>{podium();base();spiral();crown();front();hall();falls();fly();const v=SLIM();for(const a of FLY)place(v,sin(a)*118,0,cos(a)*118,a,1)};
/* guardians on both sides of the stair, sea dragons at its foot */
export const statues=()=>{const base=(x,y,z,r,h)=>chunk(()=>at(x,y,z,0,()=>{put(lathe([[r*1.15,-4],[r*1.15,h*.18],[r*1.05,h*.25],[r*.95,h*.32],[r*.95,h*.80],[r*1.08,h*.88],[r*1.12,h],[0,h]],28),PEARL,K.pearl);for(const e of[.2,.9])put(new T.TorusGeometry(r*1.1,r*.035,5,36).rotateX(PI/2),GOLD,K.gold,M4(0,h*e,0));bare(()=>put(new T.TorusGeometry(r*.96,r*.02,4,36).rotateX(PI/2),SEAG,K.glow,M4(0,h*.55,0)))}),1600);
 for(const s of[-1,1]){base(s*(SW+13),0,POD.r+30,7,6);stone.raise('merman',s*(SW+13),6,POD.r+30,1.05,0,210,s>0);base(s*(SW+15),0,POD.r+55,7.4,5);stone.raise('seadragon',s*(SW+15),5.1,POD.r+55,1.25,s*-.5,210,s>0)}};
export const movePalace=dt=>{const t=ST.time;if(!heart)return;heart.rotation.y=t*.12;heart.scale.setScalar(1+.025*sin(t*1.4));RINGS.forEach((o,i)=>o.rotation.set(t*(.21+.07*i)+i,t*(.16-.05*i)+i*2,0))};
/* the hall floor, higher than the ground outside */
export const floorIn=(x,z)=>hypot(x,z)<POD.r-2?POD.h:null;
