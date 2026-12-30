/* Where the houses, towers and lamps stand. Rows of houses along every street, others behind them, and beyond the edge of the map a city of
   plain shapes with lit windows that goes on for more than a kilometre, so that the fog never shows an end */
import {K,LO,low,fine,S0,S1,S2,S3,S4,SL,W0,W1,W2,IRON,AMBER,AMB2,DARK,lights,slab,rings,gable,hip,spire,pinnacle,plate,arch,lancet,win,bracket,lantern,barrel,crate,sack,limb,glowAt,balus,
 V,T,C,M4,put,box,cyl,lathe,at,flat,PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,rnd,rr,pick} from './kit.js';
import {mkVar,place,mkGround} from '../world/instancing.js';
import {lamps} from '../world/solids.js';
import {DESIGNS,build} from './homes.js';
import {figs} from './figs.js';
import {beast,CROUCH,collect,collected} from './beasts.js';
import {H,top,far,paved,gorge,inBasin,STREETS,CATH,HILL,PLAZA,COURT,GRAVE,GUILD,CRYPT,OBS,CHURCH,CLOCK,SQ,ARRIVE,RTER,rect,clamp} from './land.js';

/* what shines: x, y, z, reach on the ground, colour, strength. And where smoke rises */
export const LIGHTS=[],SMOKES=[];
export const shine=(x,y,z,r=11,c=AMBER,s=1,near=true)=>{LIGHTS.push([x,y,z,r,c,s]);if(near)lamps.push(Object.assign(V(x,y,z),{c}))};
/* a design that may bring lights: those are noted once, in its own frame, and put down with every copy */
export const design=(f,nd,fd,o={})=>{lights.length=0;collect();const v=mkVar(f,o.lo===null?null:low(o.lo??f),nd,fd);v.beasts=collected();const n=lights.length/(o.lo===null?1:2);v.shine=o.lo&&o.lo!==f?lights.slice():lights.slice(0,Math.round(n));lights.length=0;if(o.air)v.air=true;return v};
export const set=(v,x,y,z,ry=0,s=1)=>{place(v,x,y,z,ry,s);const c=cos(ry),q=sin(ry);for(const[a,b,d,r,k,e]of v.shine??[])shine(x+(a*c+d*q)*s,y+b*s,z+(d*c-a*q)*s,r*s,k,e,r>9);if(v.beasts?.length){const m=M4(x,y,z,[s,s,s],[0,ry,0]);for(const b of v.beasts)CROUCH.push(m.clone().multiply(b))}};
/* the gargoyles: all of them are copies of a single carving, fine from close by */
export const unleash=()=>{const v=design(()=>figs.carve(LO.on?'gargoyle~':'gargoyle',0,0,0,1,0),46,250),p=V(),q=new T.Quaternion(),k=V();for(const m of CROUCH){m.decompose(p,q,k);set(v,p.x,p.y,p.z,atan2(m.elements[8],m.elements[0]),k.x)}CROUCH.length=0};

let HV=[],TW=[],GR=null,FAR=[],P1,P2;export const BOX=[];
export const designs=()=>{CROUCH.length=0;BOX.length=LIGHTS.length=SMOKES.length=0;HV=DESIGNS.map(o=>{const v=design(()=>build(o),58,1700);v.o=o;return v});GR=mkGround(S2,S3);P1=design(lampPost,60,520)};
const corners=b=>{const c=cos(b.ry),s=sin(b.ry);return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[b.x+u*b.hx*c+v*b.hz*s,b.z-u*b.hx*s+v*b.hz*c])};
const hits=(a,b)=>{if(hypot(a.x-b.x,a.z-b.z)>hypot(a.hx,a.hz)+hypot(b.hx,b.hz))return false;const A=corners(a),B=corners(b);for(const r of[a.ry,b.ry])for(const[u,v]of[[cos(r),-sin(r)],[sin(r),cos(r)]]){const p=A.map(q=>q[0]*u+q[1]*v),q=B.map(q=>q[0]*u+q[1]*v);if(max(...p)<min(...q)||max(...q)<min(...p))return false}return true};
export const taken=(x,z,ry,hx,hz)=>{const b={x,z,ry,hx,hz};return BOX.some(o=>hits(b,o))},claim=(x,z,ry,hx,hz)=>BOX.push({x,z,ry,hx,hz}),clearAt=(x,z,r)=>!taken(x,z,0,r,r);
/* set house i with the middle of its ground floor at x, z. ry: where its door looks */
export const house=(i,x,z,ry,force)=>{const v=HV[i],o=v.o,j=(o.jet??0)*(o.f-1),hx=o.w/2+.05,hz=o.l/2,c=cos(ry),s=sin(ry),g=GR.seat(x,z,ry,hx,hz,o.dx??0);if(!g)return false;
 if(!force){if(taken(x,z,ry,hx-.02,hz+.1))return false;for(const[p,q]of[...corners({x,z,ry,hx:hx+.1,hz:hz+.1}),[x+c*hx,z-s*hx],[x-c*hx,z+s*hx],[x+s*hz,z+c*hz],[x-s*hz,z-c*hz],[x,z]])if(paved(p,q)<.25||gorge(p,q)[0]<4||inBasin(p,q)<9)return false}
 const y=g.f-.05;GR.settle({...g,f:y,steps:max(0,Math.round((y-g.F)/.3)-1)},x,z,ry,hx-.05,hz-.05,o.dx??0,1.5,false);set(v,x,y,z,ry);claim(x,z,ry,hx,hz+.05);v.n=(v.n||0)+1;USED.push([i,x,z,ry,y]);
 if(o.smoke?.length&&rnd()<.4){const[a,b,d]=o.smoke;SMOKES.push([x+a*c+d*s,y+b,z-a*s+d*c])}return true};
export const USED=[];
const next=(sets,x,z,maxw=99)=>{const L=[];DESIGNS.forEach((d,i)=>{if(d.w>maxw||![...sets].some(c=>d.set.includes(c)))return;let q=130,n=0;for(const u of USED)if(u[0]===i){n++;q=min(q,hypot(u[1]-x,u[2]-z))}L.push([i,q-n*1.2+rnd()*34])});L.sort((a,b)=>b[1]-a[1]);return L[0]?.[0]};
const quarter=(x,z,k)=>k===0?'a':x>290||x<-262?'c':z>34?(rnd()<.6?'a':'ab'):z<-385?(rnd()<.5?'c':'b'):z<-50?'b':(rnd()<.5?'ab':'b');
const row=([w,...p],k)=>{for(let i=0;i<p.length-1;i++){const[x0,z0]=p[i],[x1,z1]=p[i+1],L=hypot(x1-x0,z1-z0),dx=(x1-x0)/L,dz=(z1-z0)/L;if(z0>200&&x0<200)continue;for(const s of[-1,1]){let t=k?1.5:0,nx=-dz*s,nz=dx*s;while(t<L-1){let ok=false;for(let q=0;q<4&&!ok;q++){const S=rnd()<.09?'k':quarter(x0+dx*t,z0+dz*t,k),i=next(S,x0+dx*t,z0+dz*t,q>1?7.5:99);if(i===undefined)continue;const o=DESIGNS[i],d=w+.55+o.l/2+(k?rnd()*.5:0)+(S==='c'?1+rnd()*2:0),x=x0+dx*(t+o.w/2)+nx*d,z=z0+dz*(t+o.w/2)+nz*d;if(house(i,x,z,atan2(-nx,-nz)+(S==='c'?rr(-.07,.07):0))){ok=true;t+=o.w+(S==='c'?rr(1.4,7):k===0?.25:rnd()<.22?rr(2.2,3.4):.3)}}if(!ok)t+=1.6}}}};
export const reserve=()=>{for(const b of[[CRYPT.x,CRYPT.z,0,9,17],[GUILD.x,-162,0,33,43],[GRAVE.x,GRAVE.z,0,GRAVE.r-4,26],[CLOCK.x,CLOCK.z,0,7,7],[COURT.x,COURT.z,0,COURT.hx+6,COURT.hz+6],[HILL.x,HILL.z,0,HILL.hx+2,HILL.hz+2],[PLAZA.x,PLAZA.z,0,PLAZA.hx+5,PLAZA.hz+1],[CHURCH.x,CHURCH.z,0,24,34],[OBS.x,OBS.z,0,20,20],[RTER.x-4,RTER.z,0,16,16],[0,-200,0,50,14],[57,-190,0,8,8],[-57,-190,0,8,8],[82,-188,0,4,4],[-82,-188,0,4,4],[0,176,0,30,15],[0,-50,0,8,14],[0,-105,0,8,15],[0,150,0,17,17],[ARRIVE.x,ARRIVE.z,0,20,40]])claim(...b);/* along the city wall */for(let x=-250;x<=180;x+=12){const z=wallZ(x);if(abs(x)>12)claim(x,z,0,6.2,3.6)}/* where the viaduct lands *//* and nothing stands in its way */claim(219.5,-256,-0.0409,150,7.5)};
export const wallZ=x=>x<-190?mix(186,196,(-190-x)/60):x>120?mix(170,142,(x-120)/60):mix(176,184,ss(20,190,abs(x)))-(x>60?ss(60,120,x)*10:0);
export const rows=()=>{USED.length=0;if(import.meta.env.DEV)globalThis.HOMES=USED;STREETS.forEach((s,i)=>{if(i<STREETS.length-2)row(s,i)})};
/* second and third rows behind the streets, each looking to the street nearest to it */
export const fillIn=n=>{for(let i=0;i<n;i++){const x=rr(-560,560),z=rr(-630,200),p=paved(x,z);if(p<9||p>46||gorge(x,z)[0]<7||inBasin(x,z)<12)continue;const e=1.5,gx=paved(x+e,z)-paved(x-e,z),gz=paved(x,z+e)-paved(x,z-e);if(hypot(gx,gz)<.3)continue;const ry=Math.round(atan2(-gx,-gz)/(PI/8))*(PI/8);const k=next(abs(x)>290?'c':z>30?'abc':'bc',x,z);if(!DESIGNS[k].jet||true)house(k,x,z,ry)}};

/* ---- towers ---- square, w wide, h to the eaves of the spire, s the height of the spire */
export const tower=(w,h,s,o={})=>{const f=o.fl??max(3,Math.round(h/9)),q=h/f;for(let i=0;i<f;i++){const k=1-.045*i,W=w*k,y=i*q;slab(o.st??S1,K.stone,0,y+q/2-(i?0:2),0,W,q+(i?0:4),W);fine(()=>{slab(S3,K.stone,0,y+q-.1,0,W+.5,.34,W+.5)});
  for(let a=0;a<4;a++){const A=a*PI/2,X=sin(A)*W/2,Z=cos(A)*W/2,last=i===f-1;if(last||i===f-2){for(const e of[-1,1])lancet(X*1.005+cos(A)*e*W*.2,y+q*.2,Z*1.005-sin(A)*e*W*.2,W*.24,q*.62,A,last?AMBER:(a+i)%3?null:AMB2)}else lancet(X*1.005,y+q*.28,Z*1.005,W*.2,q*.42,A,(a*3+i*5+(o.k??0))%4===0?AMBER:null)}}
 /* buttresses at the corners */const bt=o.bt??2;fine(()=>{for(const a of[-1,1])for(const b of[-1,1]){rings([[.62,.62,-2],[.52,.52,h*.5],[.4,.4,h*.97]],S2,K.stone,a*w*.47,b*w*.47)}});const W=w*(1-.045*(f-1));
 for(const a of[-1,1])for(const b of[-1,1])pinnacle(a*W*.46,h-.2,b*W*.46,W*.17,s*.34);fine(()=>{for(let a=0;a<4;a++)at(0,h,0,a*PI/2,()=>{plate([[-W*.34,0],[W*.34,0],[0,W*.62]],.3,S2,K.stone,M4(0,0,W*.44));lancet(0,W*.04,W*.44+.16,W*.2,W*.36,0,AMBER);at(0,-.05,W*.5,0,()=>balus(W*.8,.9,6))})});spire(0,h,0,W*.58,s,8,o.sl??SL[2]);
 if(o.garg&&!LO.on)for(let a=0;a<4;a++){const A=a*PI/2+PI/4;beast(sin(A)*W*.70,h-1.1,cos(A)*W*.70,.17,A)}};
export const towers=()=>{TW=[design(()=>tower(7,26,17,{garg:1}),120,1700),design(()=>tower(6,34,21,{k:1}),120,1700),design(()=>tower(9,44,30,{garg:1,k:2,sl:SL[0]}),130,1700),design(()=>tower(5,20,13,{k:3,sl:SL[3]}),110,1700)];
 const put1=(k,x,z,ry=0)=>{const w=[7,6,9,5][k];if(taken(x,z,ry,w/2+.6,w/2+.6)||paved(x,z)<w/2+.8||gorge(x,z)[0]<w/2+3||inBasin(x,z)<10)return false;let y=1e9;for(const a of[-1,1])for(const b of[-1,1])y=min(y,H(x+a*w/2,z+b*w/2));if(top(x,z)-y>4)return false;set(TW[k],x,y,z,ry);claim(x,z,ry,w/2+.6,w/2+.6);return true};
 /* those that shape the skyline from the bridge and from the square */
 for(const[k,x,z,r=4]of[[2,-92,118],[1,-46,60],[2,104,112],[1,54,40],[3,-28,124],[0,34,116],[0,-120,40],[2,-104,-34],[1,72,-44],[2,152,-52],[0,-64,-110],[1,62,-112],[0,-134,-104],[2,128,-128],[0,-112,-222],[1,108,-226],[2,-100,-352],[1,104,-352],[0,196,60],[1,-206,70],[2,-300,86],[0,-420,60],[1,-340,-30],[2,336,60],[1,420,90],[0,330,-90],[2,440,-190],[0,360,-330],[1,-30,-440],[2,60,-540],[0,-190,-480],[1,140,-440],[2,-300,-500],[0,500,30]]){for(let t=0;t<40;t++){const a=t*2.4,q=t*.9;if(put1(k,x+sin(a)*q,z+cos(a)*q,0))break}}
 for(let i=0,n=0;i<500&&n<20;i++){const x=rr(-560,560),z=rr(-620,150);if(abs(x)<150&&z>-360)continue;if(put1(pick([0,1,3,3]),x,z,0))n++}};

/* ---- the city without end ---- nobody ever comes near these */
const block=(w,l,h,rh,p)=>{slab(S1,K.stone,0,h/2-8,0,w,h+16,l);for(const s of[-1,1]){const S=hypot(w/2,rh);slope0(s,w/2+.3,h,rh,l)}for(let i=0;i<p;i++){const a=i%4,A=a*PI/2,q=((i*37%10)/10-.45)*.8,D=a%2?w:l,W=a%2?l:w;put(new T.PlaneGeometry(1.3,1.9),i%3?AMBER:AMB2,K.glow,M4(sin(A)*(D/2+.1)+cos(A)*q*W,h*(.25+(i*29%60)/100),cos(A)*(D/2+.1)-sin(A)*q*W,[1,1,1],[0,A,0]))}};
const slope0=(s,W,y,h,l)=>{const g=new T.BufferGeometry(),z=l/2+.3;g.setAttribute('position',new T.Float32BufferAttribute([0,y+h,-z,s*W,y,-z,s*W,y,z,0,y+h,z,0,y+h,z,s*W,y,z,0,y,z,0,y+h,-z,s*W,y,-z,0,y,-z],3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(20),2));g.setIndex([0,1,2,0,2,3,4,5,6,7,9,8]);g.computeVertexNormals();put(g,SL[1],K.slate)};
export const beyond=()=>{const flatT=(w,h,s)=>()=>{slab(S1,K.stone,0,h/2-8,0,w,h+16,w);put(flat(new T.ConeGeometry(w*.72,s,4,1,true,PI/4)),SL[0],K.slate,M4(0,h+s/2,0));for(let i=0;i<4;i++){const A=i*PI/2;for(const y of[.86,.55])put(new T.PlaneGeometry(1.6,3.4),AMBER,K.glow,M4(sin(A)*(w/2+.1),h*y,cos(A)*(w/2+.1),[1,1,1],[0,A,0]))}};
 FAR=[()=>block(9,13,9,7,7),()=>block(12,16,13,8,9),()=>{block(8,10,8,7,5);at(9,-1,2,.4,()=>block(8,12,10,6,5))},flatT(8,34,22),flatT(11,54,36),()=>{block(16,34,20,14,9);at(0,0,20,0,flatT(9,40,30))}].map((f,i)=>{const v=design(f,1,2400,{lo:f});v.air=true;return v});FAR.forEach(v=>{v.nd=.01});
 let n=0;for(let i=0;i<9000&&n<1500;i++){const a=rnd()*PI*2,r=rr(300,1500),x=sin(a)*r,z=cos(a)*r-120,inside=x>-640&&x<640&&z>-655&&z<410;if(gorge(x,z)[0]<16)continue;if(inside){if(paved(x,z)<20||inBasin(x,z)<18||taken(x,z,0,9,11)||z>200&&x<250||abs(x)<560&&z>-600)continue}if(z>330&&abs(x)<500)continue;const k=rnd();place(FAR[k<.36?0:k<.62?1:k<.84?2:k<.93?3:k<.975?4:5],x,inside?H(x,z):far(x,z)-2,z,Math.floor(rnd()*8)*PI/8,rr(.85,1.35));n++}};

/* ---- lamps of the streets ---- */
export const lampPost=()=>{put(LO.on?new T.CylinderGeometry(.07,.12,4.2,4,1,true):lathe([[0,0],[.34,0],[.34,.2],[.22,.34],[.16,.8],[.10,.95],[.075,2.2],[.11,2.28],[.07,2.4],[.06,4.0],[0,4.05]],8),IRON,0,M4(0,LO.on?2.1:0,0));fine(()=>{for(const s of[-1,1]){limb(IRON,0,[V(0,3.3,0),V(s*.28,3.72,0),V(s*.52,3.98,0),V(s*.62,3.86,0)],[.03,.028,.024,.02],7,4,0);}put(new T.OctahedronGeometry(.11,0),IRON,0,M4(0,4.16,0,[1,1.8,1]))});for(const s of[-1,1])lantern(s*.62,3.86,0,.95);glowAt(0,3.4,0,13,AMBER,1.1)};
export const LAMPS=[];
export const streetLamps=()=>{const list=LAMPS;list.length=0;STREETS.forEach(([w,...p],k)=>{let s=1;for(let i=0;i<p.length-1;i++){const[x0,z0]=p[i],[x1,z1]=p[i+1],L=hypot(x1-x0,z1-z0),dx=(x1-x0)/L,dz=(z1-z0)/L;for(let t=6;t<L-3;t+=k?21:15){s=-s;const x=x0+dx*t-dz*s*(w-.55),z=z0+dz*t+dx*s*(w-.55);if(abs(x)<9&&z>120&&z<200||gorge(x,z)[0]<5||list.some(q=>hypot(q[0]-x,q[1]-z)<11)||STREETS.some((o,j)=>j!==k&&near(o,x,z)))continue;set(P1,x,H(x,z),z,atan2(-dz,-dx)+PI/2);list.push([x,z])}}})};
const near=([w,...p],x,z)=>{for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],vx=b[0]-a[0],vz=b[1]-a[1],t=clamp(((x-a[0])*vx+(z-a[1])*vz)/(vx*vx+vz*vz),0,1);if(hypot(x-a[0]-vx*t,z-a[1]-vz*t)<w-.3)return true}return false};
export const lampAt=(x,y,z,ry=0)=>set(P1,x,y,z,ry);
/* barrels and boxes at the walls, never in the way */
export const yards=()=>{const v=[design(()=>{barrel(0,0,0);barrel(.9,0,.2,.9);crate(.3,0,1.0,.9,.4)},120,120,{lo:null}),design(()=>{crate(0,0,0,1,.1);crate(1,0,.1,.9,-.2);crate(.4,.72,0,.8,.5);sack(-.9,0,.2)},120,120,{lo:null}),design(()=>{sack(0,0,0);sack(.6,0,.2,.9);barrel(1.3,0,0,.9)},120,120,{lo:null})];
 for(const[i,x,z,ry,y]of USED.slice()){const o=DESIGNS[i];if(rnd()<.45)continue;const e=rnd()<.5?-1:1,c=cos(ry),s=sin(ry),u=-e*0+((o.dx??0)>0?-1:1)*(o.w/2-1.1),q=o.l/2+.75,X=x+u*c+q*s,Z=z-u*s+q*c;if(o.shop||paved(X,Z)<-1.6||paved(X,Z)>6||abs(H(X,Z)-y)>1)continue;place(pick(v),X,H(X,Z)-.02,Z,ry+rr(-.2,.2),.85)}};
