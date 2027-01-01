/* The townspeople's bodies and clothes, built on the hero's skeleton (centimetres, T-pose).
   There is one man and one woman. Each wears every piece of clothing there is, and every piece has a number: the graphics card folds away the ones
   that a person does not wear (see crowd.js). That way a whole crowd with different clothes is drawn in one go.
   Colours are not fixed either: a piece belongs to a slot (skin, hair, first cloth ...) and each person brings a palette. */
import * as T from 'three';
import {PI,sin,cos,abs,min,max,mix,ss,V} from '../world/palette.js';
import {TOOLS,mkBuf} from '../world/hero.js';
import {C,flat} from '../world/kit.js';
import {BONE,SKIRT,PROP,DIRS,WAIST,KNEE} from './pose.js';

const{into,xf,gridG,out,tubeR,rig,lin,HR,cr,pol}=TOOLS,TAU=PI*2,HC=V(0,172,-2);
/* the tools know the hero's bones by name. The townspeople have fewer bones, and some of their own: #0 to #11 for skirts, #p for things they hold */
const id=n=>n==='#p'?PROP:n[0]==='#'?SKIRT+ +n.slice(1):BONE[n],add=(l,w)=>TOOLS.add(l,(x,y,z)=>w(x,y,z).map(([n,k])=>[id(n),k]));
/* slots: 0 own colour, 1 skin, 2 hair, 3 to 5 cloth, 6 trousers, 7 the painted face */
export const SKIN=1,HAIR=2,CA=3,CB=4,CC=5,CD=6,FACE=7;
/* pieces, the same numbers for both where it makes sense */
export const PART={hairA:1,hairB:2,hairC:3,hairD:4,beard:5,tash:6,straw:7,cap:8,scarfHead:9,vest:10,robe:11,apron:12,cape:13,scarf:14,sleeve:15,bare:16,satchel:17,skirt:18,broom:19,basket:20,crate:21,hammer:22,lute:23,hem:24,legs:25,case:26,bag:27,pack:28,captain:29,helm:30,spear:31,rod:32,book:33,can:34,mug:35,sun:36,chef:37,raven:38,blades:39};
/* in the city where it is always night these pieces are cut differently, and have a second name */
export const NIGHT={hood:7,hat:8,mask:29,beak:30,cloak:13,lamp:36,spade:34};const RECUT=new Set(Object.values(NIGHT)),/* and these nobody there carries */UNWORN=new Set([PART.hammer,PART.pack,PART.rod]);Object.assign(PART,NIGHT);
/* and so it is in the city of clocks: a bowler, a tall hat, goggles, a spanner, a bird of brass */
export const CLOCK={bowler:7,hat:8,goggles:30,wrench:34,bird:38};Object.assign(PART,CLOCK);const RECLOCK=new Set(Object.values(CLOCK)),UNCLOCK=new Set([PART.rod,PART.blades]);
const LEA='#8a4a24',LEA2='#5e3217',WOOD='#a5672f',STRAW='#e9bf62',GLD='#f2bd45',IRON='#7f8796';

let D=2,X=null;/* D: how fine. 2 near, 1 further off, 0 far away */
const q3=(a,b,c)=>D===2?a:D===1?b:c;
/* everything added inside of f belongs to this slot and piece */
const as=(slot,part,f)=>{if(X.night&&(!X.own&&(X.night==='clock'?RECLOCK:RECUT).has(part)||(X.night==='clock'?UNCLOCK:UNWORN).has(part)))return;const n=X.B.p.length/3;f();for(let i=X.B.p.length/3-n;i--;){X.slot.push(slot);X.part.push(part)}};
const tb=(ax,R,c,w,N=12,s=1)=>add([[tubeR(ax,D===0&&R.length>4?R.filter((_,i)=>i%2===0||i===R.length-1):R,q3(N,6,4),q3(s,1,1)),c]],w);
/* a sheet of cloth with an outer and an inner side */
/* fit: lies close to the body, so nobody ever sees the inside */
const cloth=(P,c1,c2,w,th=.8,fit)=>{P=P.map(r=>r.map(q=>q.slice(0,3)));let g=gridG(P);const n=g.attributes.normal,m=P[0].length;let d=0;P.forEach((r,i)=>r.forEach((q,j)=>{const x=i*m+j;d+=q[0]*n.getX(x)+(q[2]+3)*n.getZ(x)}));if(d<0){P=[...P].reverse();g=gridG(P)}
 if(fit||!D){add([[g,c1]],w);return}
 const n2=g.attributes.normal,I=P.map((r,i)=>r.map((q,j)=>{const x=i*m+j;return[q[0]-n2.getX(x)*th,q[1]-n2.getY(x)*th,q[2]-n2.getZ(x)*th]})),l=[],L=P.length;for(let j=0;j<m;j++)l.push([0,j]);for(let i=1;i<L;i++)l.push([i,m-1]);for(let j=m-2;j>=0;j--)l.push([L-1,j]);for(let i=L-2;i>=0;i--)l.push([i,0]);
 add([[g,c1],[gridG(I,0,1),c2],...(D===2?[[gridG([l.map(([i,j])=>I[i][j]),l.map(([i,j])=>P[i][j])]),c1]]:[])],w)};
const rows=(a,b,n)=>Array.from({length:n},(_,i)=>mix(a,b,i/(n-1)));
const cap3=(r,l,a,b,tip)=>{const d=b.clone().sub(a),L=d.length(),m=a.clone().add(b).multiplyScalar(.5);return(tip?new T.CapsuleGeometry(r,L*l,1,q3(5,4,3)):new T.CylinderGeometry(r,r,L*l+r,q3(5,3,3),1,D<2)).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())).translate(m.x,m.y,m.z)};
/* the lower body's cloth follows the six sides of the skirt */
const wS=(x,y,z)=>{if(y>WAIST+1)return[['Hips',1]];const a=(Math.atan2(x,z+1)+TAU)%TAU,u=a/(PI/3)-.5,i=Math.floor(u),t=u-i,h=ss(WAIST-9,WAIST+1,y),k=ss(KNEE+7,KNEE-7,y);const o=[];for(const[j,w]of[[(i+6)%6,1-t],[(i+7)%6,t]]){o.push(['#'+j,w*(1-k)*(1-h)],['#'+(j+6),w*k*(1-h)])}o.push(['Hips',h]);return o.sort((p,q)=>q[1]-p[1]).slice(0,4)};

/* the shape of the trunk: y, half width, half depth, where its middle lies */
const TRUNK={m:[[92,13.4,10.4,-.6],[99,13.6,10.7,-.4],[106,13.2,10.4,-.4],[114,13.4,10.3,-.7],[122,14.6,10.5,-1.5],[130,16.2,10.9,-2.3],[137,16.9,10.8,-3],[142,15.2,9.6,-3.9],[146,11.2,8,-4.4],[149.5,6.6,6.2,-4.6]],
 w:[[92,14.6,11.2,-1],[98,14.2,10.8,-.9],[105,11.6,9,-.6],[111,10.8,8.5,-.7],[118,11.8,9.4,-.8],[124,13.2,11.6,-.6],[129,14.2,12,-1],[135,14.8,10.5,-2.4],[141,14,9.2,-3.8],[146,10.6,7.6,-4.4],[149.5,6.1,5.8,-4.6]]};
const body=sex=>{const F=sex==='w',TR=cr(TRUNK[sex],4),ta=y=>{let i=0;while(i<TR.length-2&&TR[i+1][0]<y)i++;const a=TR[i],b=TR[i+1],t=min(1,max(0,(y-a[0])/(b[0]-a[0])));return a.map((v,j)=>mix(v,b[j],t))},on=(a,y,o)=>{const r=ta(y);return[sin(a)*(r[1]+o),y,r[3]+cos(a)*(r[2]+o)]};
 const wT=(x,y)=>lin(y,[['Hips',104],['Spine',115],['Spine1',126],['Spine2',137],['Spine2',146],['Neck',153]]),W2=rig('Spine2'),wH=rig('Head'),wP=()=>[['#p',1]];
 const wA=s=>x=>lin(abs(x),[['Spine2',9],[s+'Shoulder',14],[s+'Arm',22],[s+'Arm',40],[s+'ForeArm',47],[s+'ForeArm',68],[s+'Hand',72]]),wL=s=>(x,y)=>lin(-y,[['Hips',-101],[s+'UpLeg',-90],[s+'UpLeg',-57],[s+'Leg',-49],[s+'Leg',-13],[s+'Foot',-7]]);
 const g1='#ffffff',g2='#c4c4c4',g3='#9b9b9b';
 const ring=(ys,o,n,a0=0,a1=TAU)=>ys.map((y,i)=>Array.from({length:n},(_,j)=>on(mix(a0,a1,j/(n-1)),y,typeof o==='function'?o(i,j/(n-1)):o)));
 const belt=(y0,y1,o,c,part=0,slot=0)=>as(slot,part,()=>{const n=q3(18,9,6),R=[[y0,o-1.2],[y0,o],[y1,o],[y1,o-1.2]].map(([y,k])=>Array.from({length:n},(_,j)=>on(j/n*TAU,y,k)));const g=out(gridG(R,1)).toNonIndexed();g.computeVertexNormals();add([[g,c]],rig('Hips'))});

 /* ---- trunk, arms and hands ---- */
 as(CA,0,()=>tb('y',TRUNK[sex],g1,wT,16,1));
 for(const S of['Left','Right']){const s=S==='Left'?1:-1,W=wA(S),x=R=>R.map(r=>[r[0]*s,...r.slice(1)]),k=F?.86:1,AR=(R,c,N=10,sb=1)=>tb('x',x(R.map(([a,b,d,...r])=>[a,b*k,d*k,...r])),c,W,N,sb);
  /* upper sleeve: straight on him, puffed on her */
  as(F?CC:CA,0,()=>AR(F?[[8,8.4,8,141.2,-5.5],[13,9.6,9,143.4,-6.3],[19,10.6,10],[27,10,9.8],[33,7.6,7.6],[35.6,6.4,6.4]]:[[8,8.6,8,141.2,-5.5],[13,8.8,8.2,142.6,-6.3],[19,8,7.8],[27,7.2,7.3],[36,6.7,6.9]],g1));
  as(F?CC:CA,PART.sleeve,()=>{AR(F?[[34,6.3,6.3],[44,6.4,6.5],[56,7,7.2],[63,6.6,7],[66.5,4.4,4.6]]:[[35,6.6,6.8],[45,6.4,6.6],[56,6.2,6.6],[66,5.7,6.2],[69,5.4,5.8]],g1)});
  if(D)as(F?CA:CB,PART.sleeve,()=>AR([[65.4,4.9,5.3],[66,6,6.4],[69.4,5.8,6.2],[70,4.6,5]],g1,12,1));
  as(SKIN,PART.bare,()=>AR([[35,5.2,5.3],[42,5.2,5.4],[50,5.2,5.6],[60,4.2,4.6],[69,3.4,3.9]],g1));
  as(F?CC:CA,PART.bare,()=>AR([[35.6,6.4,6.4],[36.4,7.6,7.7],[40.4,7.6,7.8],[41.6,6,6.1]],D?g2:g1,12,1));
  const wH2=rig(S+'Hand');
  as(SKIN,0,()=>{AR([[68,3.3,3.8],[72,3.1,4.2],[76,2.9,5,143.8,-7.3],[80.5,2.4,4.7,143.4,-7.4],[82.5,1.7,4,143.2,-7.4]],g1,10,1);
   if(D){const fing=D===2?[[-3.3,1.05,-.4],[-1.1,1.15,.5],[1.2,1.15,.3],[3.4,1.05,-.7]]:[[0,2.4,0]];for(const[z,r,l]of fing){const a=V(s*81,143.6,-7.4+z),b=V(s*(86+l),142.2,-7.4+z*1.02),c=V(s*(89.6+l),138.9,-7.4+z*.98);add([[cap3(r*k,1,a,b),g1],[cap3(r*k*.92,1,b,c,D===2),g1]],wH2)}
    add([[cap3(1.5*k,1,V(s*72.5,142.6,-3.4),V(s*77.5,140.6,.6)),g1],[cap3(1.25*k,1,V(s*77.5,140.6,.6),V(s*81.6,139,.9),D===2),g1]],wH2)}})}
 as(SKIN,0,()=>tb('y',F?[[145,5.6,5.6,-4.4],[150,4.5,4.8,-3.8],[156,4.3,4.8,-3.2],[162,4.8,5.6,-2.2]]:[[145,6.2,6.2,-4.4],[150,5.5,5.8,-3.8],[156,5.2,5.7,-3.2],[162,5.4,6.2,-2.2]],g1,(x,y)=>lin(y,[['Neck',153],['Head',160]]),12,1));
 /* the collar of a shirt */
 if(D)as(CC,0,()=>{const n=q3(15,9),P=[[146,8.6],[149.4,8.2],[151.4,9.2]].map(([y,r],i)=>Array.from({length:n},(_,j)=>{const a=mix(.34,TAU-.34,j/(n-1)),e=cos(a)>0?cos(a):0;return[sin(a)*r*(F?1.12:1),y-e*(i?4.2:2.4),cos(a)*r*.92-4.3+e*1.5]}));cloth(P,g1,g2,W2,.7)});

 /* ---- legs and boots ---- */
 for(const S of['Left','Right']){const s=S==='Left'?1:-1,x=8.2*s,W=wL(S),LR=(R,c,N=10,sb=1,w=W)=>tb('y',R.map(r=>[r[0],r[1],r[2],r[3]||0,r[4]??x]),c,w,N,sb);
  as(CD,0,()=>LR([[20,5.8,6.4,-2.4],[32,6.9,7.4,-1.4],[42,7,7.7,-.5],...(F?[]:[[52,7.2,7.9]])],g1));/* the thighs are left away under a robe */if(!F)as(CD,PART.legs,()=>LR([[52,7.2,7.9],[64,8,8.6,-.2],[80,8.7,9.6,-.5],[92,8.3,9.6,-.6,x*.9],[99,6,8,-.5,x*.75]],g1));
  as(0,0,()=>{LR([[7,5.4,6.4,-3.4],[14,5.7,6.5,-3],[22,6.7,7.3,-2.3],[30,7.6,8.2,-1.6],[31,8,8.6,-1.6]],LEA,12,1,(x,y)=>lin(-y,[[S+'Leg',-13],[S+'Foot',-7]]));if(D===2)LR([[28,7.6,8.2,-1.7],[28.4,8.7,9.3,-1.7],[33,8.9,9.5,-1.5],[33.4,7.8,8.3,-1.5]],LEA2,12,1,rig(S+'Leg'));
   const wF=(X,y,z)=>y>10?[[S+'Leg',.5],[S+'Foot',.5]]:lin(z,[[S+'Foot',5],[S+'ToeBase',11]]);tb('z',[[-10.2,3.2,3.6,4.6],[-6,4.9,5.6,6],[1,5.1,5.4,6],[8,5.5,4.2,4.6],[14,5,3.2,3.6],[18.6,2,1.4,2.1]].map(r=>[...r,x]),LEA,wF,9,1);if(D===2)add([[xf(new T.BoxGeometry(9.8,1.6,27),x,.9,3.4),LEA2]],wF)})}

 /* ---- the short skirt of a tunic, or a long skirt, or a robe down to the feet ---- */
 const bell=(slot,part,yb,r0,r1,c,o={})=>as(slot,part,()=>{const n=q3(23,11,7),m=q3(o.m||6,4,3),a0=o.open||0;const P=rows(103,yb,m).map((y,i)=>{const t=i/(m-1);return Array.from({length:n},(_,j)=>{const a=mix(a0,TAU-a0,j/(n-1)),w=1+(o.fold||0)*t*cos(a*(o.k||9));const rx=mix(ta(103)[1]+(o.o||1.2),r1,t**.85)*w,rz=mix(ta(103)[2]+(o.o||1.2),r1*.93,t**.85)*w;return[sin(a)*rx,y,cos(a)*rz-1]})});cloth(P,c,g3,wS);
  if(o.hem&&D===2){const e=P.at(-1),u=P.at(-1).map((q,j)=>{const p=P.at(-2)[j],t=o.hem/abs(p[1]-q[1]);return q.map((v,k)=>mix(v,p[k],t))}),off=q=>{const l=Math.hypot(q[0],q[2]+1);return[q[0]*(1+.8/l),q[1],q[2]+(q[2]+1)*.8/l]};X.hem.push([[u.map(off),e.map(off)],part,o.hs])}});
 X.hem=[];
 if(F){bell(CB,PART.skirt,11,0,31,g1,{m:8,fold:.075,k:9,hem:7,hs:CA});bell(CA,0,84,0,21.5,g1,{m:4,fold:.05,k:7,o:2.2})}
 else bell(CA,PART.hem,72,0,21.5,g1,{m:5,fold:.03,k:7,hem:4,hs:CC,o:2});
 bell(CB,PART.robe,15,0,F?30:27,g1,{m:8,fold:.05,k:8,open:.10,o:3,hem:5,hs:CC});
 for(const[P,part,s]of X.hem)as(s,part,()=>cloth(P,g1,g2,wS,.5,1));
 belt(98.6,102.8,F?3.7:2.9,LEA);if(D===2)as(0,0,()=>add([[xf(new T.BoxGeometry(5.6,5.2,1.1),...on(0,100.7,F?4.1:3.4)),GLD],[xf(new T.BoxGeometry(3,2.6,1.3),...on(0,100.7,F?4.2:3.5)),LEA2]],rig('Hips')));

 /* ---- over it: waistcoat or bodice, robe, apron, cape, scarf, bag ---- */
 as(CB,PART.vest,()=>{const ys=D===2?[103,111,119,127,134,140,144]:D?[103,114,126,137,144]:[103,124,144];
  /* open in front, with room for the arms */const arm=y=>ss(128,138,y);for(const s of[-1,1])for(const[a0,a1]of[[F?.12:.34,1.0],[2.14,PI]]){cloth(ys.map(y=>Array.from({length:q3(7,4,3)},(_,j)=>on(s*mix(a0+(a0<1?.10*ss(118,144,y):0),a1,j/q3(6,3,2)),y,1.5))),g1,g3,wT,.7,1)}
  for(const s of[-1,1])cloth(ys.filter(y=>y<133).map(y=>Array.from({length:q3(5,3,2)},(_,j)=>on(s*mix(1.0,2.14,j/q3(4,2,1)),y,1.5))),g1,g3,wT,.7,1)});
 if(D===2)as(0,PART.vest,()=>{if(F)for(let i=0;i<4;i++){const y=108+i*6;for(const s of[-1,1])add([[cap3(.38,1,V(...on(s*.13,y,2.6)),V(...on(-s*.13,y+5,2.6))),'#fff0d2']],wT)}else for(const y of[108,115,122])add([[xf(new T.SphereGeometry(.95,6,4),...on(.38,y,2.2)),GLD]],wT)});
 as(CB,PART.robe,()=>{const ys=D===2?[102,108,116,124,132,138,142,145.5]:[102,118,134,145.5];cloth(ys.map(y=>Array.from({length:q3(20,11,7)},(_,j)=>on(mix(.16,TAU-.16,j/q3(19,10,6)),y,2.2))),g1,g3,wT,.8,1);
  for(const S of['Left','Right']){const s=S==='Left'?1:-1;tb('x',[[10,9.6,9,141.6,-6],[16,9.8,9.2],[26,8.8,9],[38,8.2,8.6],[50,9,9.8,142.6],[60,10.4,11.6,141],[60.4,8.6,9.6,141]].map(r=>[r[0]*s,...r.slice(1)]),g1,wA(S),12,1)}});
 if(D===2)as(CC,PART.robe,()=>{for(const s of[-1,1])cloth([101,112,124,136,145].map(y=>[.15,.40].map(a=>on(s*a,y,3))),g1,g2,wT,.5,1)});
 as(CC,PART.apron,()=>{const n=q3(9,5,3),w=(x,y,z)=>y>99?wT(x,y):wS(x,y,z),lo=F?33:46;const P=[...rows(101,lo,q3(6,4,3))].map(y=>{const t=(101-y)/(101-lo),r=F?mix(18.6,30,((103-y)/92)**.85):mix(17.8,24,t**.7);return Array.from({length:n},(_,j)=>{const a=mix(-.95,.95,j/(n-1))*mix(1,F?.8:.9,t);return[sin(a)*(r+1.6),y-cos(a*1.6)*2*t,cos(a)*(r*.93+1.8)-1]})});cloth(P,g1,g2,w,.6);
  if(!F)cloth([104,114,124,133].map(y=>Array.from({length:5},(_,j)=>on(mix(-.62,.62,j/4)*(1-.12*ss(110,133,y)),y,3))),g1,g2,wT,.6)});belt(100.5,103,F?4.3:3.8,g2,PART.apron,CC);
 as(CC,PART.cape,()=>{const ys=[147,142,134,124,112,100,86,F?70:66],P=(D===2?ys:ys.filter((_,i)=>i%2===1||i===0)).map(y=>{const t=(147-y)/80,n=q3(17,9,6);return Array.from({length:n},(_,j)=>{const a=PI+mix(-1,1,j/(n-1))*mix(1.9,1.35,ss(0,.5,t)),f=1+.05*t*cos(a*11);const r=y>144?9.6:mix(20.6,27,t)*f,d=y>144?8.6:mix(13.6,19,t)*f;return[sin(a)*r,y+(y<144&&y>125?2.4*(1-abs(sin(a)))*0:0),cos(a)*d-3.6]})});cloth(P,g1,g3,(x,y,z)=>lin(-y,[['Spine2',-120],['Spine',-104],['Hips',-92]]).flatMap(([b,k])=>b==='Hips'&&y<WAIST?wS(x,y,z).map(([n,v])=>[n,v*k]):[[b,k]]).sort((a,b)=>b[1]-a[1]).slice(0,4),.8)});
 if(D)as(0,PART.cape,()=>add([[xf(new T.SphereGeometry(1.9,8,5),0,144.4,6.4,[1.3,1.3,.7]),GLD]],W2));
 as(CC,PART.scarf,()=>{const n=q3(16,9,6);add([[(()=>{const R=[];for(let i=0;i<=n;i++){const q=i/n*TAU;R.push(Array.from({length:q3(7,5,3)},(_,j)=>{const a=j/q3(7,5,3)*TAU,u=cos(a)*2.6,v=sin(a)*3.4;return[sin(q)*(8.8+u),150-1.6*cos(q)+v,cos(q)*(8.4+u)-3.6]}))}return out(gridG(R,1))})(),g1]],W2);if(D)cloth([148,140,131,122].map((y,i)=>[-2.6,0,2.6].map(x=>[x-5-i*.5,y,on(-.3,y,2.8+(x?0:.6))[2],0])),g1,g2,wT,.7)});
 as(0,PART.satchel,()=>{/* a strap from the left shoulder to the right hip, and the bag on it */const n=q3(22,11,7),P=Array.from({length:n+1},(_,i)=>{const t=i/n*TAU;return[-1.5,1.5].map(h=>on(.75-t,122+22*cos(t)+h,3.2))});cloth(P,LEA2,LEA2,wT,.5,1);const w=rig(['Hips',.8],['RightUpLeg',.2]);add([[xf(new T.BoxGeometry(5.5,14,16),-19.5,93,-1),LEA],[xf(new T.BoxGeometry(6.4,7,17),-19.7,97.4,-1),LEA2]],w)});

 /* ---- head ---- */
 const jaw=F?.93:1;{const Hh=HR.map((r,i)=>i<5?[r[0],r[1]*jaw,r[2]*(F?.97:1),r[3]]:r),n=q3(18,10,6),P=(D===2?cr(Hh,1).filter((_,i)=>i!==9):Hh.filter((_,i)=>i%2===0)).map(r=>Array.from({length:n},(_,j)=>{const a=j/n*TAU,c=cos(a),f=c>0?1-.055*c*c*c:1;return[sin(a)*r[1],r[0],r[3]+c*r[2]*f]}));as(FACE,0,()=>add([[out(gridG(P,1)),g1]],wH))}
 if(D)as(SKIN,0,()=>{for(const s of[-1,1])add([[xf(new T.SphereGeometry(1,q3(7,4),q3(5,3)),s*9,168.6,-1.6,[1.2,2.9,1.9],[0,s*.3,0]),g1]],wH);const k=F?.8:1.12;add([[xf(new T.ConeGeometry(1,2.8,5),0,166.4,9.5,[.8*k,1*k,1.05*k],[.32,0,0]),g1]],wH)});
 const lock=(a,b,c,w0,col,th=.42)=>{const nr=v=>v.clone().sub(HC).normalize(),cv=new T.CatmullRomCurve3([a,b,b.clone().lerp(c,.55).addScaledVector(nr(b),.4),c]),n=q3(4,3,2),P=[];for(let i=0;i<=n;i++){const t=i/n,o=cv.getPoint(t),d=cv.getTangent(t),N=nr(o),s=d.clone().cross(N).normalize();N.copy(s).cross(d).normalize();const w=max(.05,w0*(.72+.45*sin(min(1,t*1.6)*PI*.5))*(1-t**2.4)),h=w*th;P.push((D===2?[[1,0],[0,1.2],[-1,0],[0,-.6]]:[[1,0],[0,1.1],[-1,0]]).map(([u,v])=>o.clone().addScaledVector(s,u*w).addScaledVector(N,v*h).toArray()))}add([[out(gridG(P,1)),col]],wH)};
 const LK=(part,L)=>as(HAIR,part,()=>L.forEach((l,i)=>{if(D<2&&i%2)return;lock(pol(...l[0]),pol(...l[1]),pol(...l[2]),l[3]*(D===2?1:1.55),[g1,g2,'#dedede'][l[4]??i%3],l[5])}));
 const skull=(part,k=1,e=1.72,tl=-.42)=>as(HAIR,part,()=>add([[xf(new T.SphereGeometry(1,q3(14,8,6),q3(7,4,3),0,TAU,0,e),0,173.4,-2.6,[9.9*k,12.7*k,11.2*k],[tl,0,0]),g3]],wH));
 const back=(o,part,rs)=>{const L=[];for(const[el,te,r,st,of,w]of rs)for(let a=104+of;a<=256;a+=st)L.push([[a,el],[a+2*sin(a),(el+te)/2+8,1.17],[a+(a-180)*(o.fl??.06),te+4*sin(a*7),r+.04*sin(a*5)],w]);LK(part,L)};
 if(!F){
  /* A: short, combed to the side */skull(PART.hairA);LK(PART.hairA,[[[-20,66],[-50,36,1.12],[-78,4,1.12],3.8],[[-10,70],[-30,44,1.16],[-52,18,1.16],3.6],[[0,72],[-10,48,1.18],[-28,24,1.18],3.4],[[8,72],[12,48,1.18],[2,24,1.18],3.4],[[14,70],[34,46,1.17],[30,20,1.17],3.5],[[18,66],[54,38,1.14],[62,10,1.13],3.8],[[24,60],[74,30,1.1],[86,-10,1.08],3.6],[[-60,50],[-86,16,1.08],[-90,-22,1.05],3.6],[[-30,82],[-60,60,1.12],[-88,34,1.14],4.6],[[30,82],[60,60,1.12],[90,34,1.14],4.6],[[180,86],[180,64,1.12],[180,38,1.16],5]]);back({},PART.hairA,[[50,8,1.14,30,0,5],[18,-22,1.08,26,8,4.6],[-6,-46,1.0,26,0,4]]);
  /* B: curls */skull(PART.hairB,1.04);as(HAIR,PART.hairB,()=>{const N=q3(38,18,9);for(let i=0;i<N;i++){const y=1-1.25*(i+.5)/N,a=i*2.4,z=cos(a);if(y<.42&&z>.25)continue;const p=pol(a*180/PI,Math.asin(max(-.6,y))*180/PI,1.1);add([[xf(new T.IcosahedronGeometry(1,0),p.x,p.y,p.z,[4+.7*sin(i*5),3.1,3.4]),[g1,g2,'#dedede'][i%3]]],wH)}});
  /* C: long, tied at the neck */skull(PART.hairC);LK(PART.hairC,[[[-4,74],[-40,46,1.12],[-84,8,1.08],4.6],[[4,74],[40,46,1.12],[84,8,1.08],4.6],[[-30,70],[-76,34,1.1],[-112,-8,1.06],4.8],[[30,70],[76,34,1.1],[112,-8,1.06],4.8],[[-60,74],[-108,36,1.1],[-150,-16,1.04],5],[[60,74],[108,36,1.1],[150,-16,1.04],5],[[-100,76],[-142,38,1.1],[-172,-20,1.04],5],[[100,76],[142,38,1.1],[172,-20,1.04],5],[[180,82],[180,40,1.1],[180,-20,1.05],5.4],[[180,-10],[180,-46,1.25],[180,-66,1.9],3.6,0],[[174,-12],[172,-48,1.2],[170,-68,1.75],3,1]]);
  /* D: only a wreath of hair is left */back({},PART.hairD,[[8,-20,1.1,19,0,3.6],[-10,-44,1.02,22,6,3.4]]);LK(PART.hairD,[[[82,16],[86,-4,1.1],[88,-26,1.08],3.2],[[-82,16],[-86,-4,1.1],[-88,-26,1.08],3.2]]);
  /* beard and moustache */as(HAIR,PART.beard,()=>{const P=[[166.5,1.01,.2],[163,1.05,.6],[159.6,1.12,1.2],[155.5,1.0,2.2],[151.5,.62,3],[149.2,.16,3.2]].map(([y,k,f])=>Array.from({length:q3(11,7,5)},(_,j)=>{const u=j/q3(5,3,2)-1,a=u*1.36,r=y>158?1:.92,m=y>163.5?max(0,1-abs(u)*2.1)*3.0:0,w=1+.05*cos(a*9);return[sin(a)*8.3*k*r*w,y-m+(abs(u)*2.6)*(y<160?1:0),cos(a)*(9.6*k)*w-.4+f*.5-m*.1,0]}));cloth(P,g1,g2,wH,.9)});
  as(HAIR,PART.tash,()=>{for(const s of[-1,1]){const cv=[V(0,163.7,9.8),V(s*2.6,163.9,9.6),V(s*5.4,162.2,8.2),V(s*7,162.8,7)];for(let i=0;i<3;i++)if(D||i<1)add([[cap3([1.15,1.05,.6][i],1,cv[i],cv[i+1]),g1]],wH)}});
 }else{
  const front=[[[0,74],[-34,48,1.13],[-72,14,1.12],4.2],[[0,74],[34,48,1.13],[72,14,1.12],4.2],[[-8,76],[-58,44,1.12],[-92,2,1.1],4.6],[[8,76],[58,44,1.12],[92,2,1.1],4.6]],crown=[[[-50,80],[-96,46,1.11],[-122,6,1.1],5],[[50,80],[96,46,1.11],[122,6,1.1],5],[[-90,82],[-134,46,1.11],[-152,4,1.1],5],[[90,82],[134,46,1.11],[152,4,1.1],5],[[180,84],[180,46,1.11],[180,4,1.1],5.4]];
  /* A: a bun */skull(PART.hairA);LK(PART.hairA,[...front,...crown,...[-1,1].map(s=>[[s*150,-6],[s*150,-26,1.05],[s*170,-40,1],4])]);as(HAIR,PART.hairA,()=>{const p=pol(180,30,1.36);add([[xf(new T.IcosahedronGeometry(1,q3(2,1,0)),p.x,p.y,p.z,[5.6,5.2,5]),g2]],wH);if(D===2)for(let i=0;i<5;i++){const a=i/5*TAU;add([[xf(new T.SphereGeometry(1,6,4),p.x+sin(a)*3.4,p.y+cos(a)*3.2,p.z-1.6,[2.7,2.5,2.5]),i%2?g1:'#dedede']],wH)}});
  /* B: long and open */skull(PART.hairB);LK(PART.hairB,[...front.map((l,i)=>i<2?l:[l[0],l[1],[l[2][0],-14,1.12],l[3]]),...crown]);LK(PART.hairB,[...[84,106,128,150,172,194,216,238,260,277].map((a,i)=>[[a,20],[a,-26,1.16],[a+(180-a)*.10,-72+4*sin(i*3),2.0+.12*sin(i*2)],5])]);
  /* C: two plaits in front */skull(PART.hairC);LK(PART.hairC,[...front,...crown,...[-1,1].map(s=>[[s*128,6],[s*140,-24,1.08],[s*150,-46,1.02],4.6])]);as(HAIR,PART.hairC,()=>{for(const s of[-1,1])for(let i=0;i<q3(8,5,3);i++){const t=i/q3(7,4,2),p=V(s*mix(9.4,12.4,ss(0,.35,t)),mix(164,132,t),mix(-3,10,ss(.1,.6,t)));add([[xf(new T.SphereGeometry(1,q3(7,5,4),q3(5,3,3)),p.x,p.y,p.z,[mix(2.7,1.7,t),mix(3.2,2.5,t),mix(2.7,1.8,t)],[0,0,(i%2?.5:-.5)]),i%2?g1:g2]],y0(p.y))}});
  /* D: short to the chin */skull(PART.hairD);LK(PART.hairD,[...front.slice(0,2),[[-8,76],[-62,44,1.15],[-88,-30,1.16],4.8],[[8,76],[62,44,1.15],[88,-30,1.16],4.8],[[0,75],[14,50,1.16],[20,18,1.15],3.6],[[-2,75],[-16,50,1.16],[-24,20,1.15],3.6],...crown]);back({fl:.0},PART.hairD,[[34,-34,1.16,22,0,5]]);
  /* a kerchief over the hair */as(CC,PART.scarfHead,()=>{add([[xf(new T.SphereGeometry(1,q3(16,9,6),q3(8,5,3),0,TAU,0,1.78),0,173.2,-2.8,[12.7,15.6,14.4],[-.42,0,0]),g1]],wH);if(D)add([[xf(new T.ConeGeometry(4.6,11,4),0,160.5,-14.5,[1,1,.4],[-.35+PI,0,0]),g2],[xf(new T.SphereGeometry(2,6,4),0,165.6,-13.6),g1]],wH)});
 }
 /* ---- hats ---- */
 const hat=(pts,part,slot,c,tl=-.16)=>as(slot,part,()=>{const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),q3(16,8,6));xf(g,0,178.4,-2.6,[.93,1,1.06],[tl,0,0]);add([[out(g),c]],wH)});
 hat([[0,11.6],[6,11.2],[10.2,8.6],[12,2.4],[12.4],[18,-.8],[24,-2.6],[24,-3.5],[18,-1.8],[12.2,-1.4]],PART.straw,0,STRAW);hat([[12.3,2.6],[13,2.4],[13.2,-.2],[12.5,-.4]],PART.straw,CC,g1);
 if(D===2)for(const r of[16,20])hat([[r,-.2-(r-16)*.42],[r+.5,.1-(r-16)*.42],[r+.9,-.5-(r-16)*.42]],PART.straw,0,'#b98a3c');
 /* the forest cap: brim turned up behind, a point in front, a leaf for a feather */
 as(CB,PART.cap,()=>{const n=q3(18,10,7),P=[[-3.2,12.2,0],[2,12.9,0],[7,11,0],[11,7.4,-1.4],[13.6,.4,-3]].map(([y,r,z])=>Array.from({length:n},(_,j)=>{const a=j/n*TAU,c=cos(a);return[sin(a)*r*.94,178+y+(y<0?1.4*c*-1:0),c*r*(c>0?1.14:1.02)-2.6+z]}));add([[out(gridG(P,1)),g1]],wH);
  const B=[[-2.6,12.6,1],[1.6,15.6,1.1],[2.2,15.8,1.1]].map(([y,r,k])=>Array.from({length:n+1},(_,j)=>{const a=j/n*TAU,c=cos(a);return[sin(a)*r*.92,177.4+y*(c>0?mix(1,-.35,c):1.5),c*r*(c>0?1+.42*c*c*(r>13?1:.3):1)-2.6]}));cloth(B,g2,g1,wH,.6)});
 if(D)as(0,PART.cap,()=>{const P=[[0,.6],[4,2.2],[9,2.6],[14,1.6],[18,.1]].map(([l,w])=>[-1,0,1].map(u=>[11.6+u*w*.35+l*.12,179+l*.72,-3-l*.72+u*w]));cloth(P,'#63c23f','#3f8f2c',wH,.4)});

 /* ---- things to hold. They hang on a bone of their own, with its middle here at zero ---- */
 const cy=(a,b,h,x,y,z,n=8)=>new T.CylinderGeometry(a,b,h,q3(n,5,4)).translate(x,y,z);
 as(0,PART.broom,()=>{add([[cy(1.25,1.25,118,0,80,0,7),WOOD],[cy(3,4.4,7,0,22,0),LEA2]],wP);const n=q3(9,0,0);for(let i=0;i<n;i++){const a=i/n*TAU;add([[cap3(1.5,1,V(sin(a)*2,22,cos(a)*2),V(sin(a)*(7+i%3),1.5+i%2,cos(a)*5)),i%2?STRAW:'#c4913f']],wP)}add([[xf(new T.ConeGeometry(6,20,q3(9,6,4)),0,11,0,[1.1,1,.8]),'#d8a94e']],wP)});
 as(0,PART.basket,()=>{const g=new T.LatheGeometry([[0,-29],[10,-29],[13,-22],[14.4,-15],[15.4,-15],[15.4,-13],[13.4,-13],[12.6,-16],[0,-16]].map(p=>new T.Vector2(...p)),q3(12,7,5));add([[out(g).scale(1,1,1.15),'#b9813f']],wP);const n=q3(9,5,3),h=[];for(let i=0;i<=n;i++){const a=i/n*PI;h.push(V(0,-14.5+sin(a)*15,cos(a)*15.5))}for(let i=0;i<n;i++)add([[cap3(1.1,1,h[i],h[i+1]),'#8a5a26']],wP);if(D)[['#ff4a30',-5,-5],['#8bd03a',5,-3],['#ffb52e',0,5],['#e23a55',-6,6],['#ffd24a',6,7]].slice(0,q3(5,2)).forEach(([c,x,z])=>add([[xf(new T.IcosahedronGeometry(4.3,0),x,-13.6,z),c]],wP));if(D===2)add([[cap3(2,1,V(-3,-13,-6),V(2,2,-13)),'#d98f44'],[cap3(2,1,V(3,-13,-7),V(7,-1,-12)),'#e0a052']],wP)});
 as(0,PART.crate,()=>{const w=33,h=21,d=25;add([[new T.BoxGeometry(w,h-3,d-3),'#8a5528']],wP);if(D)for(const s of[-1,1]){for(const y of[-7,0,7])add([[new T.BoxGeometry(w+1,5.4,1.6).translate(0,y,s*(d/2-1)),y?WOOD:'#b87738'],[new T.BoxGeometry(1.6,5.4,d).translate(s*w/2,y,0),y?WOOD:'#b87738']],wP);for(const z of[-1,1])add([[new T.BoxGeometry(2.6,h+1,2.6).translate(s*w/2,0,z*(d/2-1)),LEA2]],wP)}if(D)for(let i=0;i<q3(9,4);i++)add([[xf(new T.IcosahedronGeometry(4.7,0),(i%3-1)*9.6,10+(i%2),(Math.floor(i/3)-1)*7.4),['#ff4a30','#e8323a','#ff6a3a'][i%3]]],wP)});
 as(0,PART.hammer,()=>add([[cy(1.3,1.5,30,0,11,0),WOOD],[new T.BoxGeometry(7,7,15).translate(0,26,0),IRON]],wP));
 as(0,PART.lute,()=>{const b=xf(new T.SphereGeometry(1,q3(12,7,5),q3(8,5,4)),0,-2,-4,[13.5,18,9]);add([[b,'#a4582a'],[cy(12.6,12.6,1.4,0,0,0,16).rotateX(PI/2).scale(1,1.32,1).translate(0,-2,4.2),'#e6b368'],[cy(4,4,.6,0,0,0,10).rotateX(PI/2).translate(0,1,5.2),LEA2],[new T.BoxGeometry(4.4,46,2.6).translate(0,36,3.6),LEA],[new T.BoxGeometry(6.4,11,2.4).rotateX(-.7).translate(0,62,.8),LEA2],[new T.BoxGeometry(9,1.6,1.6).translate(0,-11,5.4),LEA2]],wP);if(D===2)for(const x of[-1.3,0,1.3])add([[new T.BoxGeometry(.3,67,.3).translate(x,22,5.8),'#fff6dc']],wP)});
 /* hang from the right hand */
 as(0,PART.case,()=>{const w=13,h=30,d=44;add([[new T.BoxGeometry(w,h,d).translate(0,-29,2),LEA],[new T.BoxGeometry(2.4,2.6,13).translate(0,-10.5,2),LEA2]],wP);if(D)for(const z of[-11,15])add([[new T.BoxGeometry(w+1.4,h+1.4,3).translate(0,-29,z),LEA2]],wP);if(D===2)for(const z of[-11,15])add([[new T.BoxGeometry(w+2.2,3.4,2).translate(0,-19,z),GLD]],wP)});
 as(CB,PART.bag,()=>{const g=new T.LatheGeometry([[0,-46],[8.5,-46],[11.5,-39],[11,-27],[8.6,-21],[9.4,-19]].map(p=>new T.Vector2(...p)),q3(10,6,5));add([[out(g).scale(.8,1,1.15),g1]],wP);if(D)for(const s of[-1,1])add([[cap3(.8,1,V(s*2,-20,-8),V(s*.6,-8,0)),g3],[cap3(.8,1,V(s*2,-20,8),V(s*.6,-8,0)),g3]],wP)});
 as(0,PART.bag,()=>{if(!D)return;add([[cap3(2.2,1,V(1,-24,5),V(3,-10,13),1),'#d98f44'],[cap3(1.8,1,V(-2,-24,2),V(-4,-11,9),1),'#e0a052'],[xf(new T.IcosahedronGeometry(5,0),-1,-18.5,-4,[1,1.1,1]),'#5fae3a'],[xf(new T.IcosahedronGeometry(3.6,0),3.6,-18.5,-1),'#ff4a30']],wP)});
 /* a traveller's pack with a rolled blanket, on the back */
 as(0,PART.pack,()=>{const w=rig(['Spine2',.6],['Spine1',.4]);add([[new T.BoxGeometry(27,33,15).translate(0,124,-20.5),'#8a6a42'],[new T.BoxGeometry(28,9,16.4).translate(0,138,-20.5),'#6a4e30'],[new T.CylinderGeometry(6,6,36,q3(9,6,4)).rotateZ(PI/2).translate(0,148,-19.5),'#b04a3a']],w);if(D)for(const s of[-1,1]){add([[new T.BoxGeometry(2.4,11.4,13).translate(s*10.5,148,-19.5),LEA2]],w);cloth([[s*9.5,146,-14],[s*9.5,149,-5],[s*10.4,143,5.6],[s*11.5,132,9.6],[s*13.6,122,6.5],[s*15.6,117,-7]].map(([x,y,z])=>[-1.5,1.5].map(u=>[x+u*s,y+.4,z])),LEA2,LEA2,wT,.5,1)}});
 /* a flat cap with a shining peak: sailors and the harbour master */
 hat([[12.4,-.6],[12.9,2.6],[15,5.6],[14.4,7.6],[8,9],[0,9.3]],PART.captain,CB,g1,-.10);hat([[12.6,-.8],[13.2,-.6],[13.3,1.9],[12.8,2]],PART.captain,0,GLD,-.10);
 as(0,PART.captain,()=>{const n=q3(9,5,3);cloth([0,1].map(i=>Array.from({length:n},(_,j)=>{const a=mix(-1.05,1.05,j/(n-1)),r=i?18.4-3*abs(a):12.3;return[sin(a)*r*.93,178.6-i*2.2,cos(a)*r*1.05-2.6]})),'#2a2430','#2a2430',wH,.6)});
 /* town guards */
 hat([[13,-3.4],[13.2,2],[12.4,7],[9,11.4],[4,13.6],[0,14.2]],PART.helm,0,IRON,-.12);hat([[13.1,-3.6],[15.6,-3.8],[15.8,-2.6],[13.3,-1.6]],PART.helm,0,GLD,-.12);if(D)as(0,PART.helm,()=>add([[xf(new T.ConeGeometry(2,9,6),0,196,-4.4),GLD]],wH));
 as(0,PART.spear,()=>{add([[cy(1.4,1.5,196,0,98,0,7),WOOD],[xf(new T.ConeGeometry(4,24,4),0,208,0,[1,1,.4]),IRON],[cy(2.4,2.4,3,0,195,0),GLD]],wP)});
 as(0,PART.rod,()=>{add([[cy(.7,1.7,210,0,75,0,6),WOOD],[cy(2.2,2.2,22,0,-18,0),LEA2]],wP);/* the line hangs from the tip, whichever way the rod leans: see fish in pose.js */if(D){const a=V(0,180,0),b=V(0,75,310);add([[cap3(.35,1,a,b),'#e8e4d8'],[xf(new T.IcosahedronGeometry(3,0),b.x,b.y,b.z),'#ff4a30']],wP)}});
 as(CB,PART.book,()=>add([[new T.BoxGeometry(17,1.2,23).rotateZ(-.22).translate(-8.4,0,0),g1],[new T.BoxGeometry(17,1.2,23).rotateZ(.22).translate(8.4,0,0),g1]],wP));as(0,PART.book,()=>{if(D)add([[new T.BoxGeometry(15,2,21).rotateZ(-.22).translate(-7.8,1.4,0),'#fff6dc'],[new T.BoxGeometry(15,2,21).rotateZ(.22).translate(7.8,1.4,0),'#fff6dc']],wP)});
 as(0,PART.can,()=>{add([[cy(8,9.4,17,0,-20,0,10),'#5f9a92'],[cap3(1.5,1,V(0,-24,8),V(0,-10,27)),'#4a807a'],[xf(new T.ConeGeometry(4.4,6,q3(8,5,4)),0,-8,30,[1,1,1],[-1.0+PI,0,0]),'#d8a048']],wP);if(D){const h=[V(0,-12,-7),V(0,-3,-5),V(0,-3,4),V(0,-12,7)];for(let i=0;i<3;i++)add([[cap3(1.1,1,h[i],h[i+1]),'#4a807a']],wP)}});
 as(0,PART.mug,()=>{add([[cy(4.6,4.2,11,0,0,3,9),WOOD],[cy(4.9,4.9,2,0,-3.4,3,9),GLD],[cy(4.3,3.6,3,0,6.4,3,8),'#fff8e8']],wP)});
 /* a parasol */
 as(0,PART.sun,()=>add([[cy(.9,1.1,92,0,38,0,6),WOOD]],wP));as(CA,PART.sun,()=>{const n=q3(16,10,8),g=[[0,90],[22,84],[40,73],[50,61]].map(([r,y])=>Array.from({length:n+1},(_,j)=>[sin(j/n*TAU)*r,y+(r>45&&j%2?3:0),cos(j/n*TAU)*r]));cloth(g,g1,g2,wP,.9)});
 /* the baker's tall hat */
 hat([[12.3,-1],[12.6,5.5],[15.6,10],[16,14.6],[11,18],[0,18.6]],PART.chef,0,'#fffaf0',-.12);

 /* ---- what they wear in the city where it is always night. These pieces take the numbers of others, see NIGHT ---- */
 if(X.night==='clock'){X.own=true;const BR='#c8923c',BR2='#8a5a22',L=(part,slot,pts,c,y=180,tl=-.10)=>as(slot,part,()=>add([[out(xf(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),q3(18,9,6)),0,y,-2.6,[.95,1,1.06],[tl,0,0])),c]],wH));
 /* a tall hat with a band of brass and a small wheel stuck into it */
 L(PART.hat,0,[[12.0,-1.4],[19,-.6],[20.4,1.2],[19.6,1.6],[18.4,.6],[12.6,.4],[12.0,9],[12.2,17],[12.8,19.4],[12.2,20],[0,20]],'#3a281e');L(PART.hat,CC,[[12.7,.6],[13,.8],[12.8,4.8],[12.2,5]],g1);if(D===2)as(0,PART.hat,()=>{for(const[r,c,z]of[[3.4,BR,0],[1.3,BR2,.5]])add([[xf(new T.CylinderGeometry(r,r,.9,r>2?10:6).rotateZ(PI/2),12.9+z,185,2,[1,1,1],[-.1,-.3,0]),c]],wH)});
 /* a bowler */
 L(PART.bowler,CB,[[12.2,-1],[16.4,-1.3],[18,.8],[17.2,1.2],[15.8,0],[12.8,.3],[12.9,4],[11.6,8],[8,11],[0,12.2]],g1);L(PART.bowler,0,[[12.9,.4],[13.2,.5],[13.1,2.9],[12.7,3]],'#2a1d18');
 /* goggles, pushed up on the forehead */
 as(0,PART.goggles,()=>{const n=q3(18,10,7),e=14;cloth([-1.5,1.5].map(h=>Array.from({length:n+1},(_,j)=>{const p=pol(j/n*360,e+h*5,1.13);return[p.x,p.y,p.z]})),'#4a2c1a','#4a2c1a',wH,.5,1);for(const s of[-1,1]){const p=pol(s*23,e+4,1.16),r=[PI/2-.5,0,s*-.34];add([[xf(new T.CylinderGeometry(3.7,4,3,q3(12,7,5)),p.x,p.y,p.z,[1,1,1],r),BR],[xf(new T.CylinderGeometry(2.9,2.9,3.5,q3(12,7,5)),p.x,p.y+.1,p.z+.1,[1,1,1],r),'#3f8a86']],wH)}});
 /* a spanner, held like a bag at its middle */
 as(0,PART.wrench,()=>{const w=wP;add([[new T.BoxGeometry(2,46,3.4).translate(0,-14,0),IRON],[new T.BoxGeometry(2.6,7,3.4).translate(0,-40,4.2),IRON],[new T.BoxGeometry(2.6,7,3.4).translate(0,-40,-4.2),IRON],[new T.BoxGeometry(2.8,5,11).translate(0,-36,0),IRON]],w);if(D)add([[xf(new T.TorusGeometry(3.6,1.2,5,q3(10,7)).rotateY(PI/2),0,10.5,0),IRON],[new T.BoxGeometry(2.8,14,4.2).translate(0,-1,0),'#8a2c20']],w)});
 /* a bird of brass on the shoulder, with a key in its back */
 as(0,PART.bird,()=>{const w=rig(['LeftShoulder',.6],['Spine2',.4]),q=(x,y,z,s,r=[0,0,0],c=BR,g=new T.SphereGeometry(1,q3(9,6,4),q3(7,4,3)))=>add([[xf(g,17+x,151+y,-5+z,s,r),c]],w);q(0,6,0,[4,4.6,6.4],[-.5,0,0]);q(0,12,4.6,[3,3,3.2],[0,0,0],'#e2b65a');q(0,11.6,8.6,[1,1,1],[PI/2+.15,0,0],'#4a3a2c',new T.ConeGeometry(1,3.6,q3(6,4,4)));q(0,3.4,-8,[2.6,.7,5.4],[-.5,0,0],BR2);for(const s of[-1,1]){q(s*3.4,6.6,-1.2,[1.1,3.2,6.4],[-.5,0,0],BR2);if(D===2)q(s*2,12.8,6.4,[.7,.7,.7],[0,0,0],'#2a1a10');if(D)q(s*1.3,1.2,.8,[.5,2,.5],[0,0,0],'#4a3a2c')}if(D===2){q(0,11,-4.6,[.5,2.4,.5],[-.4,0,0],'#7f8796');q(0,13.6,-5.6,[2.6,1.6,.5],[0,0,0],'#7f8796')}});
 X.own=false}
 else if(X.night){X.own=true;
 /* a hood that falls on the shoulders, open in front. The clasp is a small raven */
 as(CC,PART.straw,()=>{const n=q3(21,12,8),R=[[137,22,15.6,-3.8,.34],[143.5,19.4,14,-3.6,.20],[149,13.8,12,-3.4,.30],[154,11.9,12.6,-3.3,.52],[160,12.4,14.6,-3.2,.70],[168,13.2,16,-3.0,.80],[176,13,15.8,-3.0,.76],[183,11.2,14.6,-3.0,.62],[188.5,8,11.6,-3.2,.44],[192,3.6,6.6,-4.6,.2]].filter((_,i)=>D||i%2===0||i===9),P=R.map(([y,rx,rz,cz,o],i)=>Array.from({length:n},(_,j)=>{const u=j/(n-1),a=mix(o,TAU-o,u),e=max(0,cos(a));return[sin(a)*rx*(1+(y<150?.04*cos(a*9):0)),y+(y>186?-4.4*(1-e)*0+(cos(a)<0?cos(a)*3.2:1.6):y<145?-3*(1-abs(sin(a))):0),cos(a)*rz+cz+(y>152?2.0*e*e:0)]}));cloth(P,g1,'#4a4a52',(x,y,z)=>y>158?[['Head',1]]:lin(y,[['Spine2',148],['Head',157]]),1)});
 if(D===2)as(0,PART.straw,()=>add([[xf(new T.OctahedronGeometry(2,0),0,146,9.6,[1.4,1,.5]),'#b8bccb']],W2));
 /* in the Hanging City a cap of leather with the goggles of a pilot pushed up on it */
 if(X.night==='hang'){as(0,PART.cap,()=>{add([[out(xf(new T.SphereGeometry(13.2,q3(14,9,6),q3(8,5,3),0,TAU,0,PI*.56),0,172.6,-2.4,[.94,1.06,1.04],[-.14,0,0])),'#5a3420']],wH);for(const s of[-1,1]){add([[xf(new T.SphereGeometry(1,q3(8,6,4),q3(6,4,3)),s*11.9,165.5,-2.2,[2.4,6.4,5]),'#4a2a1a']],wH);add([[xf(new T.CylinderGeometry(3.4,3.7,2.6,q3(10,7,5)),s*4.4,180.6,9.6,[1,1,1],[PI/2-.62,0,0]),'#b8863a'],[xf(new T.CylinderGeometry(2.6,2.6,2.9,q3(10,7,5)),s*4.4,180.7,9.8,[1,1,1],[PI/2-.62,0,0]),'#2f5a6a']],wH)}if(D)add([[xf(new T.TorusGeometry(12.9,.9,4,q3(20,10)),0,177.4,-2.2,[1,1.02,1],[PI/2-.24,0,0]),'#2a1a12']],wH)})}
 else{ /* a tall hat */
 as(0,PART.cap,()=>{const L=(pts,c)=>add([[out(xf(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),q3(18,9,6)),0,180,-2.6,[.95,1,1.06],[-.10,0,0])),c]],wH);L([[12.0,-1.4],[19,-.6],[20.4,1.2],[19.6,1.6],[18.4,.6],[12.6,.4],[12.2,9],[12.6,19],[13,21.4],[12.4,22],[0,22]],'#1b1a26');L([[12.7,.6],[13,.8],[12.9,4.6],[12.3,4.8]],'#5a2f7a')});}
 /* a mask over the eyes. Its colour is the trimming of the clothes */
 as(CC,PART.captain,()=>{const n=q3(13,8,5),m=q3(6,4,3);cloth(Array.from({length:m},(_,i)=>Array.from({length:n},(_,j)=>{const u=j/(n-1)*2-1,v=i/(m-1),a=u*82,e=mix(-15+5*(1-abs(u))*0+7*abs(u)-6*max(0,1-abs(u)*4),13+9*abs(u)-3*max(0,1-abs(u)*3),v),p=pol(a,e,1.075);return[p.x,p.y,p.z]})),g1,g2,wH,.5,1)});
 as(0,PART.captain,()=>{for(const s of[-1,1]){const p=pol(s*25,1.5,1.10);add([[xf(new T.SphereGeometry(1,q3(8,6,4),q3(6,4,3)),p.x,p.y,p.z,[2.5,1.5,.7],[0,s*.42,s*.22]),'#0c0b14']],wH);if(D===2){const q=pol(s*27,13,1.12);add([[cap3(.5,1,pol(s*8,8,1.12),q),GLD],[cap3(.5,1,q,pol(s*62,17,1.10)),GLD]],wH)}}});
 /* the beak and the wide hat of those who know about herbs */
 as(0,PART.helm,()=>{add([[xf(new T.ConeGeometry(5.4,25,q3(10,6,4)),0,164.6,17,[.8,1,1],[PI/2+.30,0,0]),'#cbbd98'],[xf(new T.SphereGeometry(1,q3(12,7,5),q3(8,5,3)),0,167,2.2,[8.8,9.4,8.6]),'#b8a880']],wH);for(const s of[-1,1])add([[xf(new T.CylinderGeometry(2.6,2.9,1.8,q3(10,6,5)),s*4.2,170.4,9.8,[1,1,1],[PI/2-.12,0,s*-.30]),IRON],[xf(new T.CylinderGeometry(1.9,1.9,2.2,q3(10,6,5)),s*4.3,170.4,10,[1,1,1],[PI/2-.12,0,s*-.30]),'#1a2a3a']],wH);const L=(pts,c)=>add([[out(xf(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),q3(18,9,6)),0,179.4,-2.6,[.95,1,1.06],[-.14,0,0])),c]],wH);L([[12.4,-1.6],[25,-3.2],[25.4,-2.2],[13,.2],[12.2,7],[9.6,9.4],[0,9.8]],'#17161f');L([[12.8,.2],[13.3,.2],[13,3],[12.4,3]],'#4a3a2a')});
 /* a long cloak that reaches the ground */
 as(CC,PART.cape,()=>{const ys=(D===2?[147,142,134,124,112,100,86,70,54,38,23,11]:D?[147,138,124,102,78,50,28,11]:[147,130,100,56,11]),P=ys.map(y=>{const t=(147-y)/136,n=q3(23,11,7);return Array.from({length:n},(_,j)=>{const b=mix(-1,1,j/(n-1)),a=PI+b*mix(2.45,2.10,ss(0,.6,t)),f=1+.075*t*cos(a*9+1),r=y>144?10.2:mix(21.4,F?39:35,t**.9)*f,d=y>144?9:mix(14.6,F?35:30,t**.9)*f;return[sin(a)*r,y+(y<20?2.4*sin(j*2.3):0),cos(a)*d-3.4]})});cloth(P,g1,'#3c3a48',(x,y,z)=>lin(-y,[['Spine2',-120],['Spine',-104],['Hips',-92]]).flatMap(([b,k])=>b==='Hips'&&y<WAIST?wS(x,y,z).map(([n,v])=>[n,v*k]):[[b,k]]).sort((a,b)=>b[1]-a[1]).slice(0,4),1)});
 /* a lantern in the hand. It hangs from its ring at zero */
 as(0,PART.sun,()=>{const n=q3(6,6,4);add([[cy(5.2,4.2,14,0,-19,0,n),'#ffb347',5],[xf(new T.ConeGeometry(8,7,n),0,-8.6,0),'#15151c'],[cy(4.6,3.4,2.6,0,-27.4,0,n),'#15151c']],wP);if(D){add([[xf(new T.TorusGeometry(3,.7,4,q3(10,6)),0,-2.4,0),'#15151c']],wP);for(let i=0;i<6;i++){const a=(i+.5)/6*TAU;add([[cap3(.6,1,V(sin(a)*5.6,-12,cos(a)*5.6),V(sin(a)*4.6,-26.4,cos(a)*4.6)),'#15151c']],wP)}}});
 /* a raven that has chosen a shoulder */
 as(0,PART.spade,()=>add([[cy(1.5,1.5,96,0,72,0,7),WOOD],[cy(1.4,1.4,13,0,121,0,6,[0,0,PI/2]),WOOD],[xf(new T.BoxGeometry(17,24,1.6),0,14,0,[1,1,1]),IRON],[xf(new T.ConeGeometry(8.5,7,4,1),0,-.6,0,[1,-1,.12],[0,0,0]),IRON],[cy(2.4,2.4,8,0,27,0,6),IRON]],wP));
 as(0,PART.raven,()=>{const w=rig(['LeftShoulder',.6],['Spine2',.4]),k='#14131f',q=(x,y,z,s,r=[0,0,0],c=k,g=new T.SphereGeometry(1,q3(9,6,4),q3(7,4,3)))=>add([[xf(g,17+x,151+y,-5+z,s,r),c]],w);q(0,7,0,[4.2,5,7.4],[-.5,0,0]);q(0,13.6,5.6,[3.2,3.1,3.6]);q(0,13,10.4,[1,1,1],[PI/2+.15,0,0],'#3a3a44',new T.ConeGeometry(1.3,5.6,q3(6,4,4)));q(0,3.4,-9.6,[2.4,.8,6.4],[-.55,0,0]);for(const s of[-1,1]){q(s*3.6,7.6,-1.6,[1.3,3.6,7.6],[-.55,0,0],'#23213a');if(D===2)q(s*2.2,14.2,7.2,[.6,.6,.6],[0,0,0],'#e8c060');if(D)q(s*1.4,1.2,1,[.5,2.2,.5],[0,0,0],'#3a3a44')}});
 /* in the Hanging City nobody goes out without a rope over the shoulder and two hooks at the belt */
 if(X.night==='hang')as(0,PART.blades,()=>{const n=q3(13,9,5),L=q3([-2.6,0,2.6],[-1.4,1.6],[0]);L.forEach((h,k)=>{const P=Array.from({length:n},(_,i)=>{const t=i/n*TAU;return V(...on(-.75-t,122+20*cos(t)+h,3.6+.5*(k%2)))});for(let i=0;i<n;i++)add([[cap3(D===2?1.35:D?1.9:2.6,1,P[i],P[(i+1)%n]),k%2?'#a8905e':'#8f7446']],wT)});
  if(D)for(const s of[-1,1]){const p=on(s*1.25,98,5);add([[xf(new T.TorusGeometry(4,.8,q3(5,4),q3(12,7)),...p,[.7,1.25,1],[0,PI/2+s*.3,0]),'#aab2ba']],wS)}});
 else/* crossed blades on the back, throwing knives over the chest, wraps on the arms */
 as(0,PART.blades,()=>{const w=rig(['Spine2',.6],['Spine1',.4]);for(const s of[-1,1]){add([[cap3(1.5,1,V(s*13,146,-15.6),V(s*8,137.5,-15.6)),LEA2],[xf(new T.BoxGeometry(6.4,1.4,2.4),s*7.6,137,-15.6,[1,1,1],[0,0,s*.52]),IRON],[cap3(1.7,1,V(s*7.4,136.4,-15.4),V(-s*11,105,-15.4)),'#1d1a24']],w)}const n=q3(18,9,6);cloth(Array.from({length:n+1},(_,i)=>{const t=i/n*TAU;return[-1.7,1.7].map(h=>on(-.75-t,122+20*cos(t)+h,3.4))}),'#3a2620','#3a2620',wT,.5,1);if(D===2)for(let i=0;i<4;i++){const t=.5+i*.42,p=on(-.75+t,122+20*cos(t),4.6);add([[xf(new T.ConeGeometry(1.1,8,4),...p,[1,1,.5],[PI,0,.4]),'#aab6cc']],wT)}});
 X.own=false}
};
/* a plait lies on the chest further down */
const y0=y=>TOOLS.rig(['Head',ss(150,164,y)],['Spine2',1-ss(150,164,y)]);

/* shape for the graphics card: paint, and outline */
export const make=(sex,detail,night=false)=>{D=detail;X={B:mkBuf(),slot:[],part:[],night};into(X.B);const o=X;body(sex);into(mkBuf());
 const n=o.B.p.length/3,g=new T.BufferGeometry(),h=new T.BufferGeometry(),f=(k,a,s)=>new T.Float32BufferAttribute(a,s),pos=f(0,o.B.p,3);
 const bone=new Uint8Array(n*4),wt=new Uint8Array(n*4),info=new Uint8Array(n*4),uv=new Float32Array(n*2);
 for(let i=0;i<n;i++){let l=0;for(let j=0;j<4;j++){bone[i*4+j]=o.B.si[i*4+j];wt[i*4+j]=Math.round(o.B.sw[i*4+j]*255);if(bone[i*4+j]===BONE.Head)l=max(l,wt[i*4+j])}
  info.set([o.slot[i],o.part[i],l,0],i*4);const x=o.B.p[i*3],y=o.B.p[i*3+1],z=o.B.p[i*3+2];uv[i*2]=o.slot[i]===FACE&&z>-1.5?.5+x/20:-10;uv[i*2+1]=o.slot[i]===FACE?(y-157)/30:-10}
 for(const q of[g,h]){q.setAttribute('position',pos);q.setAttribute('pBone',new T.BufferAttribute(bone,4));q.setAttribute('pWt',new T.BufferAttribute(wt,4,true));q.setAttribute('pInfo',new T.BufferAttribute(info,4))}
 g.setAttribute('normal',f(0,o.B.n,3));g.setAttribute('color',f(0,o.B.c,3));g.setAttribute('kind',f(0,o.B.k,1));g.setAttribute('uv',new T.BufferAttribute(uv,2));h.setAttribute('normal',f(0,o.B.h,3));
 return{g,h,tris:n/3}};
