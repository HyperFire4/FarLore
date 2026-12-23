/* The colossal works: the dragon gate of the harbour, the temple of the dragon dance, the spire of the phoenix, the lava giant */
import * as T from 'three';
import {ST} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,rr,V} from '../world/palette.js';
import {M4,put,box,cyl,flat,lathe,tube,at,soft} from '../world/kit.js';
import {chunk,rock} from '../world/blocks.js';
import {mkVar,place} from '../world/instancing.js';
import {obbs,solid} from '../world/solids.js';
import {H,GATE,TEMPLE,SPIRE,GIANT,KINGS,river} from './land.js';
import {TAU,ST1,ST2,ST3,GOLD,GOLD2,RED,DARK,arcade,column,awin,door,tongue,crest,steps,hanging} from './kit.js';
import {rail} from './homes.js';
import {flame,smoke,lavaFall,jet,fires,along} from './nature.js';
import {rails,fireBowl,flag,lamp} from './city.js';
import {raise,raiseAll} from './works.js';
import * as M from './monuments.js';

const keep=(x,z,r)=>solid.push({x,z,r,top:300,bot:-99,hard:0});

/* ---- the harbour: two stone dragons on their crags breathe fire over the way in ---- */
const ship=(c,c2)=>()=>{const L=17,B=4.6,D=3.4,g=new T.SphereGeometry(1,18,8,0,TAU,PI/2,PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),e=abs(x)**2.6;p.setXYZ(i,x*L/2,y*D+e*D*.8,z*B/2*(1-.25*e))}g.computeVertexNormals();put(g,'#a05a30',3,M4(0,1.4,0));
 put(new T.CylinderGeometry(1,1,.1,18),'#d8a060',3,M4(0,1.3,0,[L*.45,1,B*.44]));box('#b86a38',3,-6.2,3,0,3.6,2.6,3.8);box(c2,0,-6.2,4.4,0,4,.3,4.2);tube(GOLD,10,[V(L*.44,3.6,0),V(L*.56,5,0),V(L*.60,6.6,0),V(L*.66,6.4,0)],.32,.12,7,6);for(const s of[-1,1])tube(GOLD,10,[V(-L*.47,4.1,0),V(-L*.25,2.1,s*B*.44),V(L*.1,1.6,s*B*.5),V(L*.45,4,s*.2)],.14,.14,12,5);
 const sail=(x,y,w,h,k)=>{const s=new T.PlaneGeometry(w,h,5,4),q=s.attributes.position;for(let i=0;i<q.count;i++){const u=q.getX(i)/w*2,v=q.getY(i)/h*2;q.setZ(i,(1-u*u)*(1-v*v*.5)*w*.22);q.setX(i,q.getX(i)*(1-.12*v))}s.computeVertexNormals();put(s,k,0,M4(x,y,0,[1,1,1],[0,PI/2,0]));tube('#6b3a20',0,[V(x,y+h/2,-w*.52),V(x,y+h/2,w*.52)],.12,.12,1,5)};
 for(const[x,h,w]of[[-1.6,14,7.4],[4.2,11,5.8]]){tube('#6b3a20',3,[V(x,1,0),V(x,h,0)],.24,.12,1,6);sail(x+.1,h*.42,w,h*.42,c);sail(x+.1,h*.80,w*.76,h*.28,c2);box(RED,0,x-1,h-.1,0,2,.7,.06)}};
export const harbour=()=>{const{x:GX,z:GZ,top}=GATE;
 raise('gate',GX,0,GZ,1,0,150);raise('gate',-GX,0,GZ,1,0,150,true);
 /* the two breaths meet in the middle */
 const J=[-1,1].map(s=>jet(V(s*14.5,66.2,GZ),V(s*.5,59.6,GZ),6,2.1,4.6));fires([[0,58,0,5.6,9],[-2.6,56.8,.8,3.6,6.5],[2.8,57,-.6,3.8,7]].map(([x,y,z,s,h])=>({x,y,z:GZ+z,s,h})));
 for(const s of[-1,1]){
  for(const z of[-7,7])chunk(()=>M.beacon(s*(GX-7),top-1,GZ+z,1.15,17,3.8),1400);
  /* sea wall with towers, and the harbour chains */
  const twr=(x,z,r,h)=>{put(lathe([[r*1.25,-14],[r*1.12,0],[r,h*.12],[r*.95,h*.86],[r*1.22,h*.92],[r*1.22,h],[r*1.0,h],[r*1.0,h*.94],[0,h*.94]],10,1),ST2,2,M4(x,5,z));for(let i=0;i<10;i++){const a=(i+.5)/10*TAU;put(new T.BoxGeometry(r*.42,1.5,.7),ST1,2,M4(x+sin(a)*r*1.1,5+h+.7,z+cos(a)*r*1.1,[1,1,1],[0,a,0]))}for(let i=0;i<4;i++){const a=i*PI/2+PI/4;awin(x+sin(a)*r*.93,5+h*.5,z+cos(a)*r*.93,1.1,2.8,a,12)}flame(x,5+h*.94,z,3)};
  chunk(()=>{twr(s*30.5,86,3.6,17);twr(s*29.5,108,3.3,14)},1300);
  chunk(()=>{const m=(x0,z0,x1,z1,h)=>{const L=hypot(x1-x0,z1-z0),ry=atan2(x1-x0,z1-z0)-PI/2,cx=(x0+x1)/2,cz=(z0+z1)/2;put(new T.BoxGeometry(L,h+14,2.6),ST1,2,M4(cx,5+(h-14)/2,cz,[1,1,1],[0,ry,0]));put(new T.BoxGeometry(L,.5,3.1),ST3,0,M4(cx,5+h,cz,[1,1,1],[0,ry,0]));const n=Math.round(L/2.2);for(let i=0;i<n;i++){const t=(i+.5)/n;for(const e of[-1,1])put(new T.BoxGeometry(1.1,1.3,.5),ST1,2,M4(mix(x0,x1,t)+sin(ry)*e*1.2,5+h+.85,mix(z0,z1,t)+cos(ry)*e*1.2,[1,1,1],[0,ry,0]))}};m(s*30.5,86,s*29.5,108,9);m(s*30.5,86,s*52,86,9);hanging(s*41,12.6,84.6,2.6,6,PI);
   for(const z of[95,101])hanging(s*28.6,12.4,z,2.2,5.4,-s*PI/2)},1000);
  chunk(()=>{const a=V(s*26.6,13.5,109),b=V(s*13,-1.4,118);for(let i=0;i<20;i++){const t=i/19,y=mix(a.y,b.y,t)-9*t*(1-t);put(new T.TorusGeometry(.72,.2,5,9),DARK,0,M4(mix(a.x,b.x,t),y,mix(a.z,b.z,t),[1.25,1,1],[(i%2)*PI/2,-s*.95,-s*.85]))}},500);
  keep(s*GX,GZ,44);keep(s*40,92,16)}
 /* quay and stair down to a landing between the dragons */
 chunk(()=>{box(ST2,2,0,3.4,86.6,50,9,11.6);box(ST1,11,0,7.95,86.6,49.6,.2,11.4);steps(0,1.5,103.1,9,21,{rise:.313,run:.5,deep:2.4});for(const s of[-1,1])box(ST2,2,s*5.1,2.6,96.4,1.3,11,8.6);box(ST2,2,0,-.4,113,9,3.7,20);box('#c48a50',3,0,1.5,113,9.4,.12,20.2);steps(0,-2.6,128.4,4.4,11,{rise:.38,run:.48,deep:.6});for(const s of[-1,1])for(let i=0;i<4;i++){const z=106+i*5.4;cyl('#7a4426',3,s*4.3,1.4,z,.32,.36,5,7);put(new T.SphereGeometry(.42,8,6),GOLD,10,M4(s*4.3,4,z))}},700);
 for(const s of[-1,1]){rails(s*5.4,8.05,92,s*25,8.05,92);fireBowl(s*8,89.5,1.2,8.05);fireBowl(s*3.4,121,.9,1.55);for(const x of[13,20])flag(s*x,90,0,8.05)}obbs.push({x:0,z:96,c:1,s:0,hx:26,hz:28,top:20,bot:-99,R:38,hard:0});
 /* ships at anchor and rocks awash */
 const A=mkVar(ship('#e8d6a8','#dc2419'),null,900,900),B=mkVar(ship('#dc2419','#ffbe2e'),null,900,900);A.air=B.air=true;for(const[v,x,z,ry,s]of[[B,9,158,2.0,1.5],[A,-34,196,.7,1.2],[B,58,214,2.9,1.1],[A,14.5,108,1.62,.62],[B,-13,104,1.5,.5],[A,-96,182,.2,1]])place(v,x,-.9*s,z,ry,s);
 chunk(()=>{for(const[x,z,s]of[[-27,166,5],[31,170,6.5],[-92,162,7],[98,158,8],[24,163,2.6],[-108,140,5]])rock(x,-s*.1,z,s,s*.95,s*.85,'#a85a34')},1500)};

/* ---- the temple under the dancing dragons ---- */
export const temple=()=>{const{x,y,z,x0,y0,x1}=TEMPLE,n=128,rise=(y-y0)/n,run=(x1-x0)/n;
 chunk(()=>at(x0,y0,z,-PI/2,()=>{const o=ST.noInk;ST.noInk=true;for(let i=-3;i<n;i++){const t=(i+1)*rise;box(ST1,2,0,t-1.6,-(i+.5)*run,15,3.2,run+.02);box(ST3,0,0,t-.035,-i*run+.03,15.04,.07,.08)}ST.noInk=o;
  for(const s of[-1,1])for(let i=0;i<8;i++){const t=(i+1)/8;box(i%2?ST2:ST1,2,s*8.7,t*(y-y0)-5,-(i+.5)*(x1-x0)/8,2.6,12.4,(x1-x0)/8+.02)}}),1600);
 for(const s of[-1,1])for(let i=0;i<8;i++)fireBowl(x0+(i+.5)*(x1-x0)/8,z+s*8.7,1,y0+(i+1)/8*(y-y0)+1.2);
 obbs.push({x:(x0+x1)/2,z,c:1,s:0,hx:46,hz:12,top:120,bot:-99,R:48,hard:0});keep(x,z,52);
 chunk(()=>at(x,y,z,0,()=>{for(let i=0;i<3;i++)put(new T.CylinderGeometry(25-i*1.3,25.3-i*1.3,3+i*.33,48),i%2?ST2:ST1,i<2?2:11,M4(0,-1.42+i*.165,0));
  /* sun of the dragons, inlaid */
  put(new T.CylinderGeometry(12.4,12.4,.1,40),ST3,0,M4(0,.74,0));put(new T.CylinderGeometry(11.6,11.6,.1,40),RED,0,M4(0,.78,0));for(let i=0;i<16;i++){const a=i/16*TAU;put(flat(new T.ConeGeometry(1.2,i%2?4.6:6.4,3,1).rotateX(PI/2)),i%2?GOLD2:GOLD,10,M4(sin(a)*(i%2?6.6:7.4),.83,cos(a)*(i%2?6.6:7.4),[1,.12,1],[0,a,0]))}put(new T.CylinderGeometry(4.6,4.6,.2,28),GOLD,10,M4(0,.80,0));
  /* the ring of fire burns in a bronze channel. It is open to the stair */
  for(const e of[17.4,19.2])put(new T.TorusGeometry(e,.24,6,60,TAU-.62).rotateX(PI/2).rotateY(PI+.31),M.BRONZE,10,M4(0,.84,0));
  put(lathe([[2.6,.85],[2.6,1.1],[1.7,1.2],[1.2,2.1],[1.9,2.7],[2.5,3.2],[2.2,3.1],[0,2.8]],16),M.BRONZE,10);flame(0,2.9,0,4.2,{h:1.9})}),1600);
 for(let i=0;i<22;i++){const a=(i+.5)/22*TAU;if(abs(atan2(sin(a+PI/2),cos(a+PI/2)))<.34)continue;at(x,y,z,0,()=>flame(sin(a)*18.3,.74,cos(a)*18.3,i%2?3.2:4,{dark:i%3?1:0}))}
 /* tall claws of stone round the edge, tipped with gold: they lean in under the dance */
 chunk(()=>{for(let i=0;i<10;i++){const a=(i+.5)/10*TAU;if(abs(atan2(sin(a+PI/2),cos(a+PI/2)))<.25)continue;const P=(r,h)=>V(x+sin(a)*r,y+h,z+cos(a)*r);tube(ST1,2,[P(23.2,-1),P(24.4,6),P(23.6,13),P(20.4,19)],1.75,.85,10,8);tube(GOLD,10,[P(20.6,18.6),P(18.6,21.4),P(15.6,23.4)],.95,.05,6,8);put(lathe([[2.5,-1.2],[2.5,.9],[1.9,1.4],[0,1.4]],8,1),ST2,2,M4(x+sin(a)*23.3,y,z+cos(a)*23.3));for(const h of[4.6,11])put(new T.TorusGeometry(h<6?1.72:1.5,.24,6,14).rotateX(PI/2),GOLD,10,M4(x+sin(a)*(h<6?24.3:24),y+h,z+cos(a)*(h<6?24.3:24)));tongue(x+sin(a)*22.85,y+6.4,z+cos(a)*22.85,1.7,3.6,.3,GOLD2,10,a+PI)}},1600);
 /* two gate posts where the stair arrives */
 for(const s of[-1,1])chunk(()=>M.beacon(x1+1.6,y-.2,z+s*9.2,1.25,13,3.4),1300)};

/* ---- the spire of the phoenix ---- */
export const SPIRE_H=128;
export const spire=()=>{const{x,y,z}=SPIRE,h=SPIRE_H,BY=h-19;
 /* bridge over the lava, on the line of the street */
 const cx=291.5,L=47,ya=H(cx-L/2,z)+.12,yb=H(cx+L/2,z)+.12;let Y;chunk(()=>at(cx,0,z,-PI/2,()=>{Y=M.bridge(0,L/2,ya,-L/2,yb,8.4,{arch:2.2,n:3})}),1000);for(const s of[-1,1])for(let i=0;i<8;i++)rails(cx-L/2+L*i/8,Y(i/8),z+s*3.9,cx-L/2+L*(i+1)/8,Y((i+1)/8),z+s*3.9);obbs.push({x:cx,z,c:1,s:0,hx:27,hz:7,top:40,bot:-99,R:28,hard:0});keep(x,z,30);
 for(const s of[-1,1]){fireBowl(cx+L/2+3,z+s*6.6,1.2);fireBowl(cx-L/2-3,z+s*6,1.1)}
 at(x,y,z,-PI/2,()=>{
  chunk(()=>{for(let i=0;i<4;i++)put(new T.CylinderGeometry(20-i*1.1,20.2-i*1.1,3+i*.35,24),i%2?ST2:ST1,i<3?2:11,M4(0,-1.15+i*.175,0));for(let i=0;i<8;i++){const a=i/8*TAU;arcade(ST1,sin(a)*12.6,1.4,cos(a)*12.6,10.6,17,1,2.2,{ry:a,pt:1,w:.62,h:13.4});column(sin(a+PI/8)*14.1,1.4,cos(a+PI/8)*14.1,1.05,18.4,ST1,9);tongue(sin(a)*13.8,18.4,cos(a)*13.8,4.4,8,.6,i%2?GOLD:GOLD2,10,a);put(lathe([[1.5,0],[1.1,.8],[0,4.6]],7),GOLD,10,M4(sin(a+PI/8)*14.1,19.8,cos(a+PI/8)*14.1))}put(new T.CylinderGeometry(14.6,14.6,1.1,16),ST3,0,M4(0,18.9,0))},1500);
  chunk(()=>{/* shaft, eight-sided, drawing in and flaring under the nest */put(lathe([[10.6,0],[10.6,18],[9.2,20],[8.6,24],[7,52],[6,82],[5.7,BY-9],[6.6,BY-4],[11.6,BY-.6],[11.6,BY],[0,BY]],8,1),ST2,2);for(const q of[30,52,74,94])put(lathe([[1,-.6],[mix(9.4,6.6,q/94),-.6],[mix(10,7.2,q/94),0],[mix(9.4,6.6,q/94),.6],[1,.6]],8,1),GOLD,10,M4(0,q,0));
   for(const q of[37,59,80])for(let i=0;i<8;i++){const a=i/8*TAU,r=(q<48?mix(8.6,7,(q-20)/28):mix(7,6,(q-48)/30))*.924+.08;awin(sin(a)*r,q,cos(a)*r,1.9,8,a,12)}
   /* ribbons of stone fire winding up the shaft */
   for(let k=0;k<4;k++){const P=[];for(let i=0;i<=14;i++){const t=i/14,a=k*PI/2+t*4.4,r=mix(9.9,6.7,Math.pow(t,.8));P.push(V(sin(a)*r,20+t*(BY-26),cos(a)*r))}tube(k%2?'#e8641c':GOLD2,k%2?0:10,P,1.15,.6,60,7);for(let i=2;i<14;i+=2){const p=P[i],a=atan2(p.x,p.z);tongue(p.x*1.04,p.y-.4,p.z*1.04,2.6,6,.5,k%2?RED:GOLD,k%2?0:10,a,.25)}}},2600);
  chunk(()=>{/* gallery you can stand on, right under the nest */put(new T.CylinderGeometry(18,12.6,1.4,24),ST1,2,M4(0,BY+.7,0));put(new T.CylinderGeometry(18.1,18.1,.12,24),ST2,11,M4(0,BY+1.4,0));for(let i=0;i<16;i++){const a=(i+.5)/16*TAU;rail(sin(a)*17.2,BY+1.45,cos(a)*17.2,2*17.2*Math.tan(PI/16),a,1.1)}put(lathe([[4.6,0],[4.2,4],[4.4,9],[8.6,14.6],[0,14.6]],12,1),ST2,2,M4(0,BY+1.4,0));for(let i=0;i<8;i++){const a=i/8*TAU,P=(r,q)=>V(sin(a)*r,BY+q,cos(a)*r);tube(GOLD,10,[P(12.6,1.4),P(12.2,8),P(13.6,13.5),P(16.6,17.6)],.75,.5,9,7)}},2600);
  /* the nest: a crown of golden thorns, woven round a bowl of fire */
  chunk(()=>{const q=h-4.6;put(lathe([[1,0],[8.6,.4],[13,2.6],[15,5.4],[13.8,5.2],[11.4,3.6],[0,2.6]],24),'#8a3f1f',3,M4(0,q,0));for(let r=0;r<5;r++)for(let i=0;i<9;i++){const P=[],a0=i/9*TAU+r*.37,R=11+r*1.35;for(let j=0;j<=4;j++){const t=j/4,a=a0+t*1.25;P.push(V(sin(a)*(R+(j%2?.7:-.4)),q+1.2+r*1.25+(j%2?.6:-.3)+sin(i*2.3+j)*.35,cos(a)*(R+(j%2?.7:-.4))))}tube(['#a8522a',GOLD2,'#c4702c'][(i+r)%3],(i+r)%3===1?10:3,P,.62,.34,8,5)}
   for(let i=0;i<26;i++){const a=i/26*TAU,l=i%2?9.5:6.5,P=(r,e,b=0)=>V(sin(a+b)*r,q+e,cos(a+b)*r);tube(i%2?GOLD:'#e8641c',i%2?10:0,[P(13.6,3.6),P(17,5.6,.05),P(19.2,5.6+l*.5,.12),P(18.6+(i%3),5.6+l,.2)],.85,.05,8,6)}},2600);
  for(let i=0;i<12;i++){const a=i/12*TAU;flame(sin(a)*10.6,h-1.6,cos(a)*10.6,4.4+(i%3)*.8,{h:2,dark:1})}});
 smoke(x,y+h+4,z,4,46,9,'#ffb45a')};

/* ---- the lava giant in the western cliff ---- */
export const giant=()=>{const{x,y,z,s}=GIANT,k=s/9.2,W=(u,v,w)=>V(x+w*s,y+v*s,z-u*s);raise('giant',x,y,z,s,PI/2,210);keep(x+10,z,76);
 for(const e of[-1,1]){/* lava runs over the palm and between the fingers */const p=W(e*3.95,6.86,5.35),g=river(p.x+8,p.z)[1],fall=(dx,dz,w,dy=0)=>chunk(()=>lavaFall(p.x+dx,p.y+dy,p.z+dz,w,p.y+dy-g+1,PI/2,9,3.2*k),1900);chunk(()=>soft(()=>{const q=new T.SphereGeometry(1,16,6,0,TAU,0,PI/2),u=q.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*9,u.getY(i)*6);put(q,'#ff7a12',7,M4(p.x-1.6,p.y-.6,p.z,[7.4*k,2.2*k,4.6*k]))}),1800);
  fall(3.6*k,0,5.6*k);fall(1.4*k,4.4*k,2.3*k,-.6*k);fall(.6*k,-4.6*k,2.7*k,-.8*k);smoke(p.x+7,g+1,p.z,3.2,20,7,'#ffd9b0')}
 /* streams breaking out of the cliff beside him */
 for(const[dz,dx,h,w]of[[-68,8,30,5],[70,6,34,5.4],[-80,2,46,4]]){const X=x+dx,Z=z+dz;let u=X;while(u<x+90&&H(u,Z)>H(x+44,Z)+9)u+=1;const top=H(u-3,Z),bot=H(u+4,Z);if(top-bot>7)chunk(()=>{lavaFall(u-2.2,top-.4,Z,w,top-bot+2,PI/2,9,5);rock(u-3,top-1,Z-w*.7,2.4,2.2,2,'#8a4a30');rock(u-3,top-1,Z+w*.7,2.2,2.6,2,'#8a4a30')},1500)}
 /* broken rock heaped round his waist */
 chunk(()=>{for(let i=0;i<34;i++){const a=mix(-1.9,1.9,i/33),r=rr(27,43),X=x+cos(a)*r*.85+5,Z=z+sin(a)*r*1.25,q=rr(5.5,11);if(river(X,Z)[0]<q*.8)continue;rock(X,H(X,Z)+q*.25,Z,q,q*rr(.8,1.4),q*.9,i%3?'#a65a34':'#8a4a30')}for(let i=0;i<12;i++){const a=mix(-1.5,1.5,i/11);rock(x+cos(a)*20+4,H(x+34,z)+9+rr(0,7),z+sin(a)*33,11,12,11,i%2?'#a65a34':'#94502e')}},1500);
 /* the terrace across the river from him */
 for(let i=0;i<14;i++){const a=mix(PI*1.04,PI*1.96,i/14),b=mix(PI*1.04,PI*1.96,(i+1)/14),q=[-250,-306],r=12.4,X=q[0]+sin(a)*r,Z=q[1]+cos(a)*r,X1=q[0]+sin(b)*r,Z1=q[1]+cos(b)*r;rails(X,H(X,Z)-.05,Z,X1,H(X1,Z1)-.05,Z1)}for(const s of[-1,1]){fireBowl(-256,-306+s*7,1.2);lamp(-243,-306+s*9)}};

/* ---- the Avenue of Fire Kings: rulers of old on both sides of the royal road, each with a bowl of fire ---- */
export const kings=()=>{const s=1.22,NAMES=['old','queen','war'],BOWL={old:[14.2,3.83],war:[14.3,3.95],queen:[13.36,3.81]},spot=(e,z)=>[e*16.4,H(e*16.4,z)-.1];
 chunk(()=>{for(const z of KINGS)for(const e of[-1,1]){const[x,y]=spot(e,z);at(x,y,z,-e*PI/2,()=>{box(ST2,2,0,.2,0,11,1.6,10.4);box(ST1,2,0,1.25,0,10,.5,9.4);box(ST1,2,0,2.6,0,8.8,2.6,8.2);box(ST3,0,0,3.95,0,9.6,.36,9);box(ST1,11,0,4.2,0,9.2,.2,8.6);M.panel(0,2.6,4.12,5.6,2.1,0);for(const q of[-1,1])tongue(q*3.7,1.5,4.2,.9,2.2,.3,GOLD,10,0)})}},620);
 KINGS.forEach((z,i)=>raiseAll([-1,1].map(e=>{const[x,y]=spot(e,z),ry=-e*(PI/2-.42),top=y+4.3,n=NAMES[(i+(e>0?1:0))%3],b=BOWL[n];
  flame(x+sin(ry)*b[1]*s,top+b[0]*s-.2,z+cos(ry)*b[1]*s,2.7);obbs.push({x,z,c:1,s:0,hx:5.2,hz:5.6,top:40,bot:-99,R:7.7,hard:0});return[n,x,top,z,s,ry]}),15))};
