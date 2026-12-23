/* Water of the Spirit Forest, ruins, floating rocks, the overlook, the treetop walk, the mushroom hollow and the hidden shrine */
import * as T from 'three';
import {PI,sin,cos,abs,min,max,hypot,sqrt,atan2,mix,ss,rnd,rr,pick,V} from '../world/palette.js';
import {H,WATER} from '../world/land.js';
import {RIVER,FALLS,LAKE,TALL,LEDGE,HOLLOW,SHRINE,RUIN,SPIRIT,shore,trail,river,lakeD} from '../world/wild.js';
import {C,M4,put,box,cyl,lathe,tube,at,soft,lump} from '../world/kit.js';
import {ST} from '../world/state.js';
import {chunk,WD} from '../world/blocks.js';
import {lamps} from '../world/solids.js';
import {plant,flock} from './flock.js';
import {limb,puff,strand,stone,glow} from './shapes.js';
import {TAU,crag,boulder,shroom,bigShroom,fiddle,fernG,fernF,giants,giantTrunk,CAPS,SHINE,shiny,reserve,BARK} from './flora.js';

/* =============== THE RIVER =============== */
/* a ribbon along the middle line. uv: metres across, metres along */
const ribbon=(P,dy=.12)=>{const p=[],n=[],u=[],ix=[],M=6;let s=0;P.forEach((q,i)=>{const a=P[max(0,i-1)],b=P[min(P.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz)||1,w=q[3]+3;if(i)s+=hypot(q[0]-P[i-1][0],q[1]-P[i-1][1]);for(let k=0;k<=M;k++){const o=(k/M*2-1)*w;p.push(q[0]-dz/l*o,q[2]+dy,q[1]+dx/l*o);n.push(0,1,0);u.push(o,s);if(k<M&&i<P.length-1){const j=i*(M+1)+k;ix.push(j,j+1,j+M+1,j+1,j+M+2,j+M+1)}}});
 const g=new T.PlaneGeometry(1,1);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);return g};
const water=f=>{const o=ST.noInk;ST.noInk=true;soft(f);ST.noInk=o};
/* falling water: leaves the lip, arcs outwards and drops. dir: which way it falls */
const TEAL=['#28d8e0'],drop=(x,z,dir,w,y0,y1,teal,out=5)=>{const S=16,g=new T.PlaneGeometry(1,1,8,S),p=g.attributes.position,u=g.attributes.uv,L=y0-y1;for(let i=0;i<p.count;i++){const a=u.getX(i)*2-1,t=1-u.getY(i),h=t<.12?0:((t-.12)/.88)**1.25*L,o=-3+t**.5*(out+3)+.35*sin(a*9)*t;p.setXYZ(i,a*w*(1+.10*t),y0-h,o);u.setXY(i,(a*.5+.5)*w/6,1+h/15)}g.computeVertexNormals();put(g,teal?'#1fd8e0':'#fff',6,M4(x,0,z,[1,1,1],[0,dir,0]));const sx=sin(dir),cx=cos(dir);
 for(let i=0;i<Math.round(w*1.1);i++){const a=rr(-1,1)*w,o=out+rr(-1.4,2.4);put(new T.IcosahedronGeometry(rr(.8,2.1),1),teal?'#c8fff8':'#ffffff',22,M4(x+cx*a+sx*o,y1+rr(-.2,.5),z-sx*a+cx*o,[1,.6,1]))}
 for(let i=0;i<4;i++)glow(x+cx*w*(i/1.5-1)+sx*out,y1+3,z-sx*w*(i/1.5-1)+cx*out,w*1.1,teal?'#7ff4f0':'#dff4ff',.34)};
const cut=RIVER.findIndex(p=>p[2]<20),LAST=RIVER.length-1;
/* where the river leaves its cliff */
const tail=(()=>{const a=RIVER[LAST-3],b=RIVER[LAST],l=hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;let t=0;while(t<60&&H(b[0]+dx*t,b[1]+dz*t)>b[2]-7)t+=1;return{x:b[0]+dx*t,z:b[1]+dz*t,dir:atan2(dx,dz),y:b[2],w:b[3]}})();
chunk(()=>{water(()=>{const a=RIVER.slice(0,cut-1);put(ribbon([[-585.5,-545.5,34,3],...a]),'#20c0c8',21);put(ribbon([...RIVER.slice(cut),[tail.x,tail.z,tail.y,tail.w-2]]),'#20c0c8',21);
 const F=FALLS[0];drop(F.x,F.z,.12,F.w,F.y0+.15,F.y1,1,5);drop(tail.x,tail.z,tail.dir,tail.w-1,tail.y+.15,LAKE.y,1,6)})},9000);
for(let i=6;i<RIVER.length-4;i+=7){const[x,z,y,w]=RIVER[i];glow(x,y+1.5,z,w*2.3,i%2?'#28d8e0':'#30b8ff',.30)}
/* stones along the banks */
for(let i=3;i<RIVER.length-4;i++){const[x,z,y,w]=RIVER[i],q=RIVER[i+1],a=atan2(q[1]-z,q[0]-x)+PI/2;for(const s of[-1,1]){if(rnd()<.34){const o=s*(w+rr(-1.5,3)),X=x+cos(a)*o,Z=z+sin(a)*o;plant(pick(boulder),X,max(H(X,Z)-.2,y-1.4),Z,rnd()*6,rr(.6,1.7))}}if(rnd()<.10){const o=rr(-.5,.5)*w;plant(pick(boulder),x+cos(a)*o,y-.9,z+sin(a)*o,rnd()*6,rr(1,1.8))}}

/* =============== CLIFFS AND THE TALL FALLS =============== */
for(const[a,w,h]of TALL){const[x,z]=shore(a),dx=cos(a)*LAKE.rx,dz=sin(a)*LAKE.rz,l=hypot(dx,dz)*1,ux=(cos(a)/LAKE.rx),uz=(sin(a)/LAKE.rz),m=hypot(ux,uz),nx=ux/m,nz=uz/m;let y=H(x+nx*24,z+nz*24);const lip=max(y,LAKE.y+h*.8)+1,dir=atan2(-nx,-nz),px=x+nx*9,pz=z+nz*9;
 chunk(()=>{water(()=>{drop(px,pz,dir,w,lip,LAKE.y,0,8);const R=[];for(let k=0;k<8;k++)R.push([px+nx*(k*5-1),pz+nz*(k*5-1),lip-.1+k*.12,w-3]);put(ribbon(R),'#fff',6)})
  /* rock on both sides carries the lip */
  const tx=-nz,tz=nx;for(const s of[-1,1])for(let k=0;k<4;k++){const o=s*(w+3.5+k*4.6),b=3-k*1.6,q=lip-LAKE.y+7+(k?-k*6*rr(.6,1):3);stone(px+tx*o+nx*b,LAKE.y-6+q*.5,pz+tz*o+nz*b,rr(4.2,5.6),q*.62,rr(4.4,5.6),rnd()*6,k%2?'#6c7f8c':'#61747f',2)}
  for(let k=-2;k<=2;k++){const o=k*w*.42,q=lip-LAKE.y;stone(px+tx*o+nx*4.5,LAKE.y-5+q*.5,pz+tz*o+nz*4.5,5,q*.52+2,4.2,k,'#5a6d79',1)}},1500)}
/* broken columns of rock along the lake's cliffs and beside the river fall */
for(let i=0;i<120;i++){const a=i/120*TAU+rr(-.02,.02),[x,z]=shore(a);if(lakeD(x,z)[1]<.75||TALL.some(t=>abs(atan2(sin(a-t[0]),cos(a-t[0])))<.075)||hypot(x-tail.x,z-tail.z)<17)continue;const o=rr(2,9),X=x+cos(a)*o,Z=z+sin(a)*o,top=H(x+cos(a)*22,z+sin(a)*22);plant(crag,X,LAKE.y-4,Z,rnd()*6,rr(1.1,1.7),C('#fff',.06),0,max(1,(top-LAKE.y+rr(-3,5))/9))}
{const F=FALLS[0];for(const s of[-1,1])for(let k=0;k<4;k++){const X=F.x+s*(F.w+3+k*6.5),Z=F.z+2+rr(-2,3);plant(crag,X,F.y1-3,Z,rnd()*6,rr(.9,1.25),C('#fff',.05),0,rr(1.9,2.7))}}
for(const s of[-1,1])for(let k=0;k<2;k++)plant(crag,tail.x+cos(tail.dir)*s*(tail.w+2+k*6)-sin(tail.dir)*2,LAKE.y-4,tail.z-sin(tail.dir)*s*(tail.w+2+k*6)-cos(tail.dir)*2,rnd()*6,1.2,C('#fff',.05),0,rr(2.9,3.4));

/* =============== RUINS =============== */
const PALE='#93a6a4',ruinCol=(x,y,z,h,r=.8,broken=1)=>{put(lathe([[r*1.45,-1],[r*1.45,.35],[r*1.15,.5],[r*1.02,.8],[r*.9,h*.5],[r*.92,h-.2],[r*.92,h]],10),PALE,26,M4(x,y,z));if(broken)put(new T.ConeGeometry(r*.9,r*1.1,6),PALE,26,M4(x+.1,y+h+r*.3,z,[1,1,1],[.3,x,0]));else{put(lathe([[r*.95,0],[r*1.4,.5],[r*1.4,.9],[0,.9]],10),PALE,26,M4(x,y+h,z))}};
const arch=(x,y,z,ry,w,h,o={})=>at(x,y,z,ry,()=>{const n=9,d=1.7;for(const s of[-1,1]){for(let i=0;i<5;i++)box(PALE,26,s*w/2+rr(-.08,.08),h*.7*(i+.5)/5-.3,0,1.9+rr(-.1,.2),h*.7/5-.05,d+rr(-.1,.2),rr(-.04,.04));box(PALE,26,s*w/2,h*.7,0,2.4,.5,d+.5)}for(let i=0;i<n;i++){if(o.gap&&i>=o.gap[0]&&i<=o.gap[1])continue;const a=(i+.5)/n*PI;box(PALE,26,cos(a)*w/2,h*.72+sin(a)*w/2,0,1.5,w*PI/2/n*1.02,d,0,0,a)}if(!o.gap){box(PALE,26,0,h*.72+w/2+1.2,0,w+3.4,.9,d+.4);for(const s of[-1,1])box(PALE,26,s*(w/2+.9),h*.72+w*.32,0,1.3,w*.7,d*.9)}});
export {PALE,ruinCol,arch};
const steps=(x,y,z,ry,n,w)=>at(x,y,z,ry,()=>{for(let i=0;i<n;i++)box(PALE,26,rr(-.1,.1),.15+i*.32-1,-i*.75,w,2.3,.8)});
/* lamps of old magic: a crystal on a broken post */
export const crystal=(x,y,z,c,s=1)=>{for(let i=0;i<5;i++){const a=i*1.3,l=s*(1.5-.2*i);put(new T.ConeGeometry(.28*s,l*1.5,5),c,22,M4(x+cos(a)*.35*s*(i?1:0),y+l*.6,z+sin(a)*.35*s*(i?1:0),[1,1,1],[i?.35*sin(a+1.5):0,0,i?-.35*cos(a):0]))}glow(x,y+s,z,6*s,c,.75);lamps.push(Object.assign(V(x,y+1.6*s,z),{c}))};
chunk(()=>{const{x,z,y}=RUIN;/* a round court with a gate that glows */
 put(lathe([[0,.32],[13.4,.32],[13.8,0],[14.2,-2]],20),PALE,26,M4(x,y,z));for(let i=0;i<9;i++){const a=i/9*TAU+.3,h=[6.5,3.2,7,4.6,7,2.2,6.6,5,3.8][i];ruinCol(x+cos(a)*11.4,y+.3,z+sin(a)*11.4,h,.85,h<6.5)}
 arch(x-3,y+.3,z-5,.5,5.4,8.4);const ry=.5;soft(()=>{const o=ST.noInk;ST.noInk=true;const s=new T.Shape();s.moveTo(-2,0);s.lineTo(2,0);s.lineTo(2,5.9);s.absarc(0,5.9,2,0,PI);const g=new T.ShapeGeometry(s,10),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)*4,p.getY(i)*4);put(g,'#30e0e0',21,M4(x-3,y+.3,z-5,[1,1,1],[0,ry,0]));ST.noInk=o});glow(x-3,y+5,z-5,12,'#40f0e0',.7);crystal(x+6,y+.3,z+3,'#58f0ff',1.2);crystal(x-8,y+.3,z+4,'#b07cff',1)},700);
chunk(()=>{const x=-566,z=-262,y=34;for(let i=0;i<6;i++){const a=i*.62-.4;ruinCol(x+cos(a)*9,y,z+sin(a)*9,[7,7,4,7,2.6,5.5][i],.8,i>1&&i!==3)}box(PALE,26,x+cos(-.09)*9,y+8.2,z+sin(-.09)*9,1.3,1,7,-1.48);arch(x-4,y,z+2,1.35,6.4,9.5,{gap:[5,7]});steps(x-1,y+.6,z+8,.2,5,6);crystal(x+2,y,z-3,'#58e6f0',1.4);for(let i=0;i<7;i++)stone(x+rr(-11,11),y+.1,z+rr(-9,9),rr(.7,1.5),rr(.5,1),rr(.7,1.3))},700);
/* loose ruins by the trails */
for(const[x,z,r,k]of[[-452,-402,.5,1],[-370,-64,1.2,0],[430,-404,.3,1],[318,-606,2,0],[-300,-690,.9,1],[404,18,.2,1],[-250,-662,1.4,0],[414,-196,2.6,1],[-330,112,.8,0],[340,82,-.6,1],[-600,-262,.8,0],[206,-664,1.1,1],[424,-372,.5,1],[-430,-214,2.2,0],[-236,146,1.7,1]]){const a=x<0?8:-8,X=x+cos(r)*10,Z=z+sin(r)*10,y=H(X,Z);reserve(X,Z,10);chunk(()=>{if(k)arch(X,y-.2,Z,r,4.6,7.4,x%4?{}:{gap:[4,6]});for(let i=0;i<4;i++){const b=r+i*1.7,q=6+i%2*2,A=X+cos(b)*q,B=Z+sin(b)*q;if(trail(A,B)>1.6)ruinCol(A,H(A,B)-.2,B,[5.6,2.2,4,1.6][i],.7)}crystal(X+cos(r+2)*3.4,H(X+cos(r+2)*3.4,Z+sin(r+2)*3.4),Z+sin(r+2)*3.4,k?'#58f0ff':'#b07cff',.8)},420)}

/* =============== THE OVERLOOK =============== */
{const{x,z,y}=LEDGE;chunk(()=>{/* flat stones, then the cliff under them */
 for(let i=0;i<44;i++){const a=i*2.4,r=1.62*sqrt(i),X=x-9+cos(a)*r*1.15,Z=z-4+sin(a)*r;stone(X,y-.36,Z,rr(1.7,2.5),.5,rr(1.6,2.3),rnd()*6,i%3?'#8b9a98':'#7c8d90',1)}
 for(let i=0;i<13;i++){const a=PI*.62+i/12*PI*1.02,r=13.5+rr(-1,1.4),X=x-9+cos(a)*r,Z=z-4+sin(a)*r;stone(X,y-12.6-rr(0,3),Z,rr(3.4,4.8),11,rr(3.4,4.6),rnd()*6,'#5f727c',2);stone(X+cos(a)*4,y-20-rr(0,5),Z+sin(a)*4,rr(3.6,5),11,rr(3.6,5),rnd()*6,'#566974',1)}
 for(const[a,s]of[[2.5,1.2],[3.1,.8],[6.9,1.2]])stone(x-9+cos(a)*11,y+.3,z-4+sin(a)*11,s*1.3,s,s)},900);
 /* two old giants frame the view, with vines and lights */
 for(const[X,Z,s,k,r]of[[x+5,z-36,1.05,0,.4],[x-4,z+31,1,2,2.2]]){plant(giants[k],X,H(X,Z)-.4,Z,r,s);reserve(X,Z,20);glow(X,H(X,Z)+32,Z,22,'#6fd8ff',.36)}}

/* =============== TREETOP WALK =============== */
/* platforms round two giants, rope bridges between them and to the ridge, and steps winding down */
const T1={x:-362,z:-162},T2={x:-350,z:-236};for(const t of[T1,T2]){t.y=min(H(t.x+6,t.z),H(t.x-6,t.z),H(t.x,t.z+6),H(t.x,t.z-6))+.3;reserve(t.x,t.z,24)}
const RG={x:-393,z:-129};RG.y=H(RG.x,RG.z);T1.p=min(RG.y-1.5,T1.y+20);T2.p=min(T1.p-3,T2.y+19);
const PR=8.6;for(const t of[T1,T2]){const s=1.25;plant(giants[t===T1?1:0],t.x,t.y,t.z,1,s);glow(t.x,t.y+44,t.z,30,'#a58cff',.42);
 chunk(()=>{const y=t.p;put(lathe([[2,-.7],[PR,-.7],[PR+.3,-.35],[PR,0],[2,0]],22),'#a8764a',3,M4(t.x,y,t.z));for(let i=0;i<10;i++){const a=i/10*TAU;limb('#7a5236',25,[V(t.x+cos(a)*2,y-6,t.z+sin(a)*2),V(t.x+cos(a)*5.4,y-3,t.z+sin(a)*5.4),V(t.x+cos(a)*7.8,y-.6,t.z+sin(a)*7.8)],[.4,.35,.3],4,5)}
  t.doors=t===T1?[atan2(RG.z-t.z,RG.x-t.x),atan2(T2.z-t.z,T2.x-t.x)]:[atan2(T1.z-t.z,T1.x-t.x),.35];const gap=a=>t.doors.some(d=>abs(atan2(sin(a-d),cos(a-d)))<.24);
  for(let i=0;i<30;i++){const a=i/30*TAU;if(gap(a))continue;cyl(WD,3,t.x+cos(a)*PR*.97,y+.55,t.z+sin(a)*PR*.97,.09,.11,1.2,5);const b=(i+1)/30*TAU;if(!gap(b))tube('#8a6a4a',3,[V(t.x+cos(a)*PR*.97,y+1.1,t.z+sin(a)*PR*.97),V(t.x+cos(b)*PR*.97,y+1.1,t.z+sin(b)*PR*.97)],.08,.08,1,4)}
  for(let i=0;i<5;i++){const a=i/5*TAU+.5;put(lathe([[0,.4],[.26,.3],[.32,-.2],[0,-.4]],8),i%2?'#ffd070':'#7ff0ff',22,M4(t.x+cos(a)*PR*.97,y+1.6,t.z+sin(a)*PR*.97));glow(t.x+cos(a)*PR,y+1.7,t.z+sin(a)*PR,4,i%2?'#ffb840':'#58e6ff',.8)}lamps.push(Object.assign(V(t.x+6,y+2.4,t.z),{c:'#ffb84a'}),Object.assign(V(t.x-5,y+2.4,t.z+4),{c:'#58e6ff'}))},520)}
const rope=(a,b,w=1.3,sag=.075)=>chunk(()=>{const dx=b[0]-a[0],dz=b[2]-a[2],L=hypot(dx,dz),ry=atan2(dx,dz),n=Math.round(L/.62),y=t=>mix(a[1],b[1],t)-4*sag*L*.5*t*(1-t),X=t=>a[0]+dx*t,Z=t=>a[2]+dz*t,nx=-dz/L,nz=dx/L;for(let i=0;i<n;i++){const t=(i+.5)/n;box(i%4?'#a8764a':'#8f6038',3,X(t),y(t)-.1,Z(t),w*2,.18,L/n*.93,ry,-Math.atan((y(t+.002)-y(t-.002))/(L*.004)),rr(-.02,.02))}
 for(const s of[-1,1]){const P=h=>Array.from({length:13},(_,i)=>{const t=i/12;return V(X(t)+nx*s*w,y(t)+h,Z(t)+nz*s*w)});tube('#b09468',3,P(1.15),.07,.07,30,5);tube('#b09468',3,P(-.05),.07,.07,30,5);for(let i=1;i<n;i+=4){const t=i/n;tube('#b09468',0,[V(X(t)+nx*s*w,y(t),Z(t)+nz*s*w),V(X(t)+nx*s*w,y(t)+1.12,Z(t)+nz*s*w)],.035,.035,1,3)}for(const t of[0,1]){cyl('#7a5236',3,X(t)+nx*s*w,y(t)+.4,Z(t)+nz*s*w,.18,.22,2.6,7);put(new T.IcosahedronGeometry(.26,1),'#7ff0ff',22,M4(X(t)+nx*s*w,y(t)+1.9,Z(t)+nz*s*w));glow(X(t)+nx*s*w,y(t)+1.9,Z(t)+nz*s*w,2.6,'#58e6ff',.8)}}},420);
const rim=(t,o)=>{const a=atan2(o.z-t.z,o.x-t.x);return[t.x+cos(a)*(PR-.5),t.p,t.z+sin(a)*(PR-.5)]};
rope([RG.x,RG.y+.12,RG.z],rim(T1,RG));rope(rim(T1,T2),rim(T2,T1));
/* steps down from the second platform, on the side of the town */
/* round the trunk first, then straight out between two of its roots */
chunk(()=>{const t=T2,r=PR+1.2,a0=.35,h=t.p-t.y-7,n=Math.round(h/.34),gap=.2+.25-1+PI/9,k0=Math.round((a0+n*.115-gap)/(TAU/9)),g=gap+k0*TAU/9,sw=g-a0,A=k=>a0+k/n*sw;
 for(let i=0;i<=n;i++){const a=A(i),y=t.p-i*h/n,x=t.x+cos(a)*r,z=t.z+sin(a)*r;box(i%2?'#a8764a':'#94663c',3,x,y-.1,z,2.6,.2,r*sw/n*1.12+.1,-a);if(i%4===0){tube('#7a5236',25,[V(t.x+cos(a)*3,y-3.4,t.z+sin(a)*3),V(x,y-.25,z)],.3,.18,2,5);cyl('#8a6a4a',3,t.x+cos(a)*(r+1.2),y+.5,t.z+sin(a)*(r+1.2),.08,.1,1.3,5)}}
 for(let i=0;i<n-6;i+=4){const p=k=>V(t.x+cos(A(k))*(r+1.2),t.p-k*h/n+1.1,t.z+sin(A(k))*(r+1.2));tube('#b09468',0,[p(i),p(i+4)],.06,.06,1,4)}
 const c=cos(g),s=sin(g);for(let k=0;k<34;k++){const R=r+1+k*.8,y=t.p-h-(k+1)*.34,x=t.x+c*R,z=t.z+s*R;if(y<H(x,z)-.1){T2.foot=[x,z];break}box(k%2?'#a8764a':'#94663c',3,x,y-.1,z,.95,.2,2.6,-g);if(k%4===2)for(const q of[-1.1,1.1])cyl('#7a5236',3,x-s*q,(y+H(x,z))/2-.6,z+c*q,.13,.16,y-H(x,z)+.9,5)}
 T2.way=[...Array.from({length:n+1},(_,i)=>[t.x+cos(A(i))*r,t.z+sin(A(i))*r]),[t.x+c*(r+8),t.z+s*(r+8)],[t.x+c*(r+17),t.z+s*(r+17)]]},420);
export {T2};

/* =============== MUSHROOM HOLLOW =============== */
{const{x,z,y}=HOLLOW;reserve(x,z,44);const M=[[-15,-9,1.9,1],[14,-17,1.5,0],[21,8,1.75,1],[-8,20,1.35,2],[-27,12,1.3,0],[4,-32,1.6,2],[33,-10,1.2,2],[-33,-14,1.45,2],[13,29,1.5,0],[-19,35,1.2,1],[38,22,1.35,0]];
 for(const[a,b,s,k]of M){const X=x+a,Z=z+b,Y=H(X,Z);plant(bigShroom[k],X,Y-.4,Z,rnd()*6,s);glow(X,Y+[9,13,7][k]*s,Z,13*s,['#8040ff','#b040ff','#20a0ff'][k],.34);glow(X,Y+2,Z,7*s,'#40d0e0',.3);lamps.push(Object.assign(V(X+3,Y+4,Z+2),{c:k===2?'#40d0ff':'#b070ff'}))}
 /* a still pool in the middle */
 chunk(()=>{water(()=>{const g=new T.CircleGeometry(8.6,26).rotateX(-PI/2),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i),p.getZ(i));put(g,'#20c0c8',21,M4(x,y+.16,z))});for(let i=0;i<20;i++){const a=i/20*TAU,r=8.7+rr(-.3,.5);stone(x+cos(a)*r,y+.05,z+sin(a)*r,rr(.8,1.3),rr(.45,.8),rr(.8,1.2))}},420);glow(x,y+1,z,16,'#30e0e8',.5)
 for(let i=0;i<70;i++){const a=rnd()*TAU,r=rr(9.6,46),X=x+cos(a)*r,Z=z+sin(a)*r;if(trail(X,Z)<.4)continue;const c=pick(CAPS);plant(shroom,X,H(X,Z),Z,rnd()*6,rr(.8,2.1),c);if(i%3===0)glow(X,H(X,Z)+1.4,Z,3.4,c,.6)}}

/* =============== THE HIDDEN SHRINE =============== */
{const{x,z,y}=SHRINE;reserve(x,z,66);chunk(()=>{put(lathe([[0,.9],[8.4,.9],[8.6,.55],[10.6,.5],[10.8,.1],[13.2,.05],[13.6,-3]],24),'#a9bab4',26,M4(x,y,z));for(let i=0;i<8;i++){const a=(i+.5)/8*TAU,X=x+cos(a)*9.6,Z=z+sin(a)*9.6;at(X,y+.4,Z,-a,()=>{put(lathe([[1,0],[1,.5],[.72,.7],[.62,4.2],[.7,7.4],[1,7.8],[1.1,8.4]],9),'#a9bab4',26);limb('#8fa39c',26,[V(0,8,0),V(-1.6,11,0),V(-4.4,13,0),V(-7,13.4,0)],[.7,.6,.45,.2],7,6)});crystal(x+cos(a+.39)*12.4,y,z+sin(a+.39)*12.4,i%2?'#ffd36a':'#7ff6ff',.7)}
  /* an altar with antlers of stone and a floating light */
  put(lathe([[1.7,.8],[1.7,1.3],[1.2,1.6],[1.1,2.6],[1.7,3],[1.7,3.3],[0,3.3]],10),'#c3d0ca',26,M4(x,y,z));for(const s of[-1,1]){limb('#d8e6de',22,[V(x+s*.5,y+3.1,z),V(x+s*2.3,y+4.6,z-.4),V(x+s*2.7,y+7.4,z),V(x+s*1.7,y+9.4,z+.2)],[.26,.24,.18,.05],9,6);for(const[a,b,c,d]of[[2.3,4.7,3.7,6.2],[2.7,6.4,4.1,8],[2.6,7.6,3.3,9.6]])limb('#d8e6de',22,[V(x+s*a,y+b,z-.3),V(x+s*(a+c)/2,y+(b+d)/2-.2,z),V(x+s*c,y+d,z+.2)],[.18,.13,.04],4,5)}put(new T.IcosahedronGeometry(.9,2),'#fff0b0',22,M4(x,y+6.4,z))},600);
 glow(x,y+6.4,z,20,'#ffc060',.6);glow(x,y+2,z,34,'#58e6d8',.3);lamps.push(Object.assign(V(x,y+6,z),{c:'#ffe0a0'}))
 for(let i=0;i<10;i++){const a=i/10*TAU+.2;if(abs(atan2(sin(a-1.7),cos(a-1.7)))<.4)continue;const X=x+cos(a)*24,Z=z+sin(a)*24;plant(shiny,X,H(X,Z)-.2,Z,rnd()*6,rr(.9,1.25),C(i%2?'#a8d8f0':'#78c8e8'));glow(X,H(X,Z)+10,Z,12,'#58b8e8',.3)}}

/* =============== FLOATING ROCKS =============== */
export const isle=flock(()=>{const g=lump(2,.3).toNonIndexed(),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setXYZ(i,p.getX(i)*(y<0?1+y*.72:1),y>.12?.12+(y-.12)*.25:y*(1.9+.5*sin(p.getX(i)*7)),p.getZ(i)*(y<0?1+y*.72:1))}g.computeVertexNormals();put(g,'#647782',26,M4(0,0,0,[10,9,9]));puff(0,1.1,0,9.6,.13,'#2f8a5c',2,0);for(const[x,z,h,r]of[[-3,1,7,4.4],[3.6,-2,5.4,3.6],[1,4.2,4.4,2.7]]){limb('#6b4a44',25,[V(x,.6,z),V(x+.4,h*.5,z),V(x,h,z)],[.8,.5,.3],4,6);puff(x,h+1.2,z,r,.62,'#1f7f7c',1,30);puff(x+r*.6,h+.3,z+.8,r*.66,.62,'#257a8c',1,16)}for(let i=0;i<7;i++){const a=i*.9;soft(()=>tube('#2c6a52',0,[V(cos(a)*8.6,.6,sin(a)*7.8),V(cos(a)*8.9,-3-i%3,sin(a)*8),V(cos(a)*8.3,-6-i%4*2,sin(a)*7.6)],.2,.05,4,4))}},
 ()=>{put(new T.ConeGeometry(9,17,7,2).rotateX(PI),'#647782',26,M4(0,-8,0));put(new T.CylinderGeometry(9.4,8.6,1.6,8),'#2f8a5c',0,M4(0,.6,0));puff(-2.5,7.6,1,4.8,.66,'#1f7f7c',0,0);puff(3.6,6,-2,3.8,.66,'#257a8c',0,0)},260,1300,{r:18,ink:620});
for(const[x,y,z,s]of [[-430,128,-300,1.5],[-664,150,-420,1.9],[-520,132,-420,.8],[-726,118,-250,1.3],[-440,160,-560,1.7],[-560,108,-60,.62],[-690,176,-560,.9],[-350,190,-720,1.6],[420,130,-420,1.6],[500,112,-220,1.1],[380,104,-110,.7],[60,140,-780,1.4],[-120,120,-740,.8],[250,150,-690,1.2],[-240,108,400,1.1],[230,120,420,1.4]]){plant(isle,x,y,z,rnd()*6,s);glow(x,y-4*s,z,16*s,'#58c8ff',.28)}
