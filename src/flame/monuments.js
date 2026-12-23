/* The great works of the Flame Kingdom. Every function builds facing +z, around its own origin */
import * as T from 'three';
import {ST} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,rnd,rr,pick,V} from '../world/palette.js';
import {M4,put,box,cyl,flat,lathe,tube,at,soft} from '../world/kit.js';
import {chunk} from '../world/blocks.js';
import {mkVar} from '../world/instancing.js';
import {lamps,wall,block} from '../world/solids.js';
import {TAU,ST1,ST2,ST3,GOLD,GOLD2,COP,RED,DARK,LEAF,CLAY,archP,archG,arcade,column,awin,door,gdome,drum,minaret,hip,awning,bush,surf,body,feather,wing,tongue,crest,steps,banner,hanging,flameSh} from './kit.js';
import {rail} from './homes.js';
import {flame,lavaFall,pool} from './nature.js';
import {stand} from './statues.js';

export const BRONZE='#f3ab35',BR2='#e08a22',BR3='#ffc84a';
/* a wall with openings of different sizes: ops = [x, width, height] from left to right */
export const openWall=(c,x,y,z,W,Hh,d,ops,o={})=>{const s=new T.Shape();s.moveTo(-W/2,0);for(const[q,w,h]of ops){const pt=o.pt??1,t=h-w*(pt?.72:.5);s.lineTo(q-w/2,0);s.lineTo(q-w/2,t);if(pt){s.quadraticCurveTo(q-w/2,t+w*.44,q,h);s.quadraticCurveTo(q+w/2,t+w*.44,q+w/2,t)}else s.absarc(q,t,w/2,PI,0,true);s.lineTo(q+w/2,0)}s.lineTo(W/2,0);s.lineTo(W/2,Hh);s.lineTo(-W/2,Hh);put(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:8}),c,2,M4(x,y,z-d/2));
 /* raised trim round each opening, front and back */
 for(const[q,w,h]of ops)for(const e of[d/2,-d/2-.35]){const a=archP(new T.Shape(),0,w+w*.16+.5,h+w*.09+.4,o.pt??1),b=archP(new T.Path(),0,w,h,o.pt??1);a.holes.push(b);put(new T.ExtrudeGeometry(a,{depth:.35,bevelEnabled:false,curveSegments:7}),ST3,0,M4(x+q,y,z+e))}};
/* a panel with a flame on it */
export const panel=(x,y,z,w,h,ry=0)=>{const m=M4(x,y,z,[1,1,1],[0,ry,0]);put(new T.BoxGeometry(w,h,.3),ST3,0,m.clone().multiply(M4(0,h/2,0)));put(new T.BoxGeometry(w*.8,h*.93,.36),RED,0,m.clone().multiply(M4(0,h/2,.03)));put(new T.ExtrudeGeometry(flameSh(w*.7,h*.8),{depth:.16,bevelEnabled:false,curveSegments:5}),GOLD,10,m.clone().multiply(M4(0,h*.09,.2)))};
/* fire bowl on a tall pillar */
export const beacon=(x,y,z,r,h,s,seg=12)=>{put(lathe([[r*2,-2],[r*2,h*.05],[r*1.6,h*.06],[r*1.6,h*.13],[r*1.2,h*.15],[r,h*.17],[r*.84,h*.84],[r*1.1,h*.86],[r*.9,h*.88],[r*1.3,h*.92],[0,h*.92]],seg),ST1,2,M4(x,y,z));for(let i=0;i<8;i++){const a=i/8*TAU;tongue(x+sin(a)*r*.93,y+h*.17,z+cos(a)*r*.93,r*.72,h*.16,.12,i%2?GOLD:GOLD2,10,a)}for(const q of[.36,.6])put(new T.TorusGeometry(r*(q<.5?.98:.93),r*.08,6,seg+4).rotateX(PI/2),GOLD,10,M4(x,y+h*q,z));
 put(lathe([[r*.4,h*.915],[r*1.5,h*.94],[r*2,h],[r*1.86,h*1.005],[r*1.3,h*.965],[0,h*.955]],14),BRONZE,10,M4(x,y,z));flame(x,y+h*.965,z,s)};
export const brazier=()=>{put(lathe([[.62,-1],[.62,.12],[.3,.24],[.2,.5],[.18,1.1],[.34,1.25],[.2,1.35],[.9,1.62],[1.02,1.8],[.84,1.76],[0,1.6]],10),ST1,0);put(new T.TorusGeometry(.98,.08,6,16).rotateX(PI/2),GOLD,10,M4(0,1.78,0))};
/* water fountain with tiers */
export const fountain=(x,y,z,s=1,tiers=3)=>at(x,y,z,0,()=>{put(lathe([[4.7,-1],[4.7,.8],[4.4,.95],[4,.95],[3.95,.35],[0,.35]],22),ST1,2);soft(()=>put(new T.CylinderGeometry(3.95,3.95,.05,22),'#7fdcf0',14,M4(0,.7,0)));put(lathe([[1.1,.2],[.8,.6],[.42,1.1],[.5,2.4],[.3,2.6],[.3,5]],10),ST2,0);for(let i=0;i<tiers;i++){const r=2.5-i*.72,Y=1.9+i*1.25;put(lathe([[.3,Y-.35],[r*.8,Y-.1],[r,Y+.18],[r*.93,Y+.16],[.3,Y]],16),ST1,0);const g=new T.CylinderGeometry(r*.98,r*1.16+.1,i?1.2:1.4,18,3,true);soft(()=>put(g,'#bff0ff',6,M4(0,Y-(i?.45:.55),0)))}tongue(0,1.9+tiers*1.25-.85,-.1,1,1.5,.2,GOLD)},s);

/* ---- statues ---- */
/* the torch goddess: 46 high with her torch, wings 60 across */
export const goddess=(x,y,z,s)=>{stand('goddess',x,y,z,s,130);chunk(()=>at(x,y,z,0,()=>flame(-3.15,44.9,4.13,5.2,{h:1.7}),s),2600)};
/* the phoenix: head at 37, wings 70 across and 54 high */
export const phoenix=(x,y,z,s)=>stand('phoenix',x,y,z,s,130);
/* the first king, a flame in his open hand. 16 high */
export const king=(x,y,z,s)=>{stand('king',x,y,z,s,60);chunk(()=>at(x,y,z,0,()=>flame(4.85,13.05,1.5,1.5),s),1000)};

/* ---- buildings ---- */
export const triumph=()=>{openWall(ST1,0,0,0,46,20,8,[[-16,6,10],[0,13,16.5],[16,6,10]],{pt:0});openWall(ST1,0,0,0,22,25,9.4,[[0,13,16.5]],{pt:0});for(const s of[-1,1]){for(const x of[9.3,22.2])for(const e of[-1,1])column(s*x,0,e*5.4,.85,17.5,ST1,12);for(const e of[-1,1]){panel(s*16,12.2,e*4.1,3.6,6,e>0?0:PI);panel(s*9.3,18.4,e*4.9,2,5,e>0?0:PI)}}
 box(ST3,0,0,20.2,0,48,1.1,10.4);box(ST3,0,0,25.4,0,24.4,1.2,11.4);for(const e of[-1,1]){crest(0,17.6,e*4.9,9,6.4,e>0?0:PI);for(const x of[-21,-12.8,12.8,21])hanging(x,18.6,e*3.98,2.2,7,e>0?0:PI)}
 for(const[x,y,s]of[[-10,26,3.2],[10,26,3.2],[-21,20.7,2.4],[21,20.7,2.4]]){put(lathe([[.8,0],[.6,.6],[1.6,1.3],[1.9,2],[1.6,1.9],[0,1.5]],12),BRONZE,10,M4(x,y,0));flame(x,y+1.5,0,s)}tongue(0,25.8,-.6,6.5,11,1.2,GOLD)};
/* one bridge: along z from z0 (front, height y0) to z1 (back, y1), w wide, over the river at y -3 */
export const bridge=(x,z0,y0,z1,y1,w,o={})=>{const L=z0-z1,n=Math.ceil(L/3),Y=t=>mix(y0,y1,t)+(o.arch||1.4)*sin(t*PI);const zc=(z0+z1)/2,k=o.n||3,b=-4;
 for(let i=0;i<n;i++){const a=i/n,c=(i+1)/n,ya=Y(a),yc=Y(c),dz=L/n,len=hypot(dz,yc-ya)+.05;put(new T.BoxGeometry(w,1.3,len),ST2,11,M4(x,(ya+yc)/2-.62,z0-(i+.5)*dz,[1,1,1],[atan2(yc-ya,dz),0,0]))}
 for(const s of[-1,1])arcade(ST1,x+s*(w/2-.8),b,zc,L,min(y0,y1)-b-.4,k,1.9,{ry:PI/2,w:.8,h:min(y0,y1)-b-1.4});for(let i=0;i<=k;i++){const z=z0-L*i/k;if(i&&i<k)box(ST2,2,x,b+4.5,z,w+2.4,11,3.4)}return Y};
/* flame cathedral: faces +z. About 40 wide, 60 deep, 62 high */
export const cathedral=()=>{
 chunk(()=>at(0,0,0,0,()=>{for(let i=0;i<9;i++)box(i%2?ST2:ST1,2,0,.17*(i+1)-1,32-i*.6+.3-3,26,.34*(i+1)+2,.64);box(ST2,2,0,.5,-2,44,5,60);box(ST1,11,0,2.95,-2,43.6,.2,59.6);box(ST1,2,0,17,-4,30,28,48);for(const s of[-1,1]){for(let i=0;i<5;i++){const z=-24+i*10;box(ST2,2,s*16,11,z,3.4,18,2.6);tongue(s*16.2,20,z,2.6,5.5,.8,GOLD,10,PI/2);if(i<4)awin(s*15.02,8,z+5,4.6,17,s*PI/2,12)}box(ST3,0,s*15.2,31,-4,1.6,1.2,49)}
  box(ST3,0,0,31.2,-4,31.4,1,49.4);awin(-7,8,-28.02,4.6,17,PI,12);awin(7,8,-28.02,4.6,17,PI,12);for(const s of[-1,1]){awin(s*11.4,8,20.04,2.6,13,0,12);for(let j=0;j<3;j++)column(s*(9.2+j*2.9),3,21.2,.5,24,ST1,10)}}),900);
 chunk(()=>{/* portal */openWall(ST1,0,3,24,17,27,9,[[0,8.6,15]]);box('#5a1f14',0,0,10,20.6,10,14,.6);door(0,3,21,7.4,13.4,0,'#a0461f');crest(0,20.5,28.4,15,12,0,GOLD,9);tongue(0,19.6,28.7,5,9,.7,RED,0);tongue(0,20.4,29.2,3.2,6,.5,GOLD);for(const s of[-1,1]){put(lathe([[1.5,0],[1.5,27],[2,27.6],[2,28.6],[0,34]],8,1),ST1,2,M4(s*9.4,3,27));tongue(s*9.4,34.5,26.8,2.4,6,.5,GOLD);
   /* a phoenix in relief on each side */
   at(s*13.1,8,20.35,0,()=>{body([[0,.3,.3,0,0],[2,1.5,.7,0,0],[4.6,1.7,.8,0,0],[7,.9,.6,0,0],[8.6,.8,.6,0,0],[9.6,.2,.2,0,0]],BRONZE,10,undefined,10,14);for(const e of[-1,1])wing(V(e*.8,4.6,0),e,5,.95,[BRONZE,BR2,BR3],10,7,.02);for(let i=0;i<5;i++)feather(V((i-2)*.3,.8,0),V((i-2)*.35,-1,0),V(0,0,1),6,.9,i%2?BR3:BR2)},.78)}},900);
 chunk(()=>{/* open crown, with the eternal flame inside */const R=13.4,Y=31.6;put(lathe([[R+2.4,0],[R+2.4,1.6],[R+1,2.2],[R-2,2.2],[R-2.6,1],[0,1]],8),ST1,2,M4(0,Y,-4));for(let i=0;i<8;i++){const a=i/8*TAU,b=a+PI/8,L=2*R*Math.tan(PI/8);arcade(ST1,sin(a)*R,Y+2,-4+cos(a)*R,L,17,1,2,{ry:a,pt:1,w:.72,h:14.4});tube(ST2,2,[V(sin(b)*(R+1.4),Y+1,-4+cos(b)*(R+1.4)),V(sin(b)*(R+1.6),Y+19,-4+cos(b)*(R+1.6))],1.35,1.2,4,7);
   tube(i%2?'#ff9d1e':GOLD,10,[V(sin(b)*(R+1.4),Y+18.6,-4+cos(b)*(R+1.4)),V(sin(b)*(R+4.4),Y+24,-4+cos(b)*(R+4.4)),V(sin(b)*(R+2.8),Y+31,-4+cos(b)*(R+2.8)),V(sin(b)*(R+4.6),Y+38,-4+cos(b)*(R+4.6))],1.7,.12,16,8);tongue(sin(a)*(R+.6),Y+18.5,-4+cos(a)*(R+.6),4.4,8,.6,i%2?GOLD:GOLD2,10,a)}
  put(lathe([[R-4,0],[R-3,2.4],[R-3.4,2.3],[0,1]],16),BRONZE,10,M4(0,Y+.9,-4));flame(0,Y+2.4,-4,20,{h:1.85})},1600);
 chunk(()=>{for(const s of[-1,1])for(const z of[26,-30])beacon(s*27,0,z,2.1,34,6.4)},1200)};
/* open-air arena with lava running through it. Opens towards +z */
export const arena=()=>{const R0=16,N=14,sec=[[-PI/2-.42,-PI-.0],[0,0]];
 const ring=(r0,r1,y,a0,a1,c)=>{const n=Math.max(4,Math.round(abs(a1-a0)*12)),g=[],P=(r,yy,a)=>[sin(a)*r,yy,cos(a)*r];const q=(A,B,C,D)=>g.push(...A,...B,...C,...A,...C,...D);for(let i=0;i<n;i++){const a=mix(a0,a1,i/n),b=mix(a0,a1,(i+1)/n);q(P(r0,y,a),P(r1,y,a),P(r1,y,b),P(r0,y,b));q(P(r0,-3,a),P(r0,y,a),P(r0,y,b),P(r0,-3,b));q(P(r1,y,a),P(r1,-3,a),P(r1,-3,b),P(r1,y,b))}for(const a of[a0,a1]){const e=[P(r0,-3,a),P(r1,-3,a),P(r1,y,a),P(r0,y,a)];a===a0?q(e[0],e[1],e[2],e[3]):q(e[3],e[2],e[1],e[0])}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(g,3));G.setAttribute('uv',new T.Float32BufferAttribute(new Array(g.length/3*2).fill(0),2));G.computeVertexNormals();put(G,c,2)};
 const A=[[PI/2-.38,PI-.1],[PI+.1,PI*1.5+.38]];
 chunk(()=>{for(const[a,b]of A){for(let i=0;i<N;i++)ring(R0+i*1.45,R0+(i+1)*1.45+.02,.44*(i+1),a,b,i%2?ST2:ST1);const r=R0+N*1.45,h=.44*N;ring(r,r+4.4,h,a,b,ST1);const n=7;for(let i=0;i<=n;i++){const q=mix(a+.05,b-.05,i/n);column(sin(q)*(r+3.4),h,cos(q)*(r+3.4),.42,6.4,ST1,9);if(i<n){const m=mix(a+.05,b-.05,(i+.5)/n),L=(r+3.4)*(b-a-.1)/n;box(ST3,0,sin(m)*(r+3.4),h+6.8,cos(m)*(r+3.4),L+.7,.9,1.3,m);if(i%2)hanging(sin(m)*(r+2.95),h+6.6,cos(m)*(r+2.95),1.7,4.2,m+PI)}}
   for(const q of[a+.03,b-.03]){const e=r+4.6;put(lathe([[1.1,-3],[1.1,h+1.2],[1.4,h+1.5],[1.7,h+2.4],[1.4,h+2.3],[0,h+2]],9),ST2,2,M4(sin(q)*e,0,cos(q)*e));flame(sin(q)*e,h+2.1,cos(q)*e,2)}}
  /* channel for the lava, stepping down between the two halves */
  for(let i=0;i<N;i++){const z=-(R0+(i+.5)*1.45),y=.44*(i+1)-.7;box('#7a3a28',2,0,y-2,z,3.6,4,1.47)}for(const s of[-1,1])box(ST3,0,s*1.95,.1,-(R0-6)/2-3,.5,.8,R0-2);put(new T.CylinderGeometry(4.6,4.8,.8,20),ST3,0,M4(0,.1,0));put(new T.CylinderGeometry(R0,R0,.3,40),ST2,11,M4(0,0,0))},700);
 chunk(()=>{for(let i=N-1;i>=0;i--){const z=-(R0+i*1.45),y=.44*(i+1)-.62;soft(()=>{const g=new T.BoxGeometry(3.1,.12,1.5),u=g.attributes.uv;for(let j=0;j<u.count;j++)u.setXY(j,(u.getX(j)-.5)*3.1,u.getY(j)*1.45+i*1.45);put(g,'#ff7a12',7,M4(0,y,z-.7))});lavaFall(0,y,z,3.1,.5,0,9,.1)}soft(()=>{const g=new T.BoxGeometry(3.4,.1,R0-3),u=g.attributes.uv;for(let j=0;j<u.count;j++)u.setXY(j,(u.getX(j)-.5)*3.4,u.getY(j)*13);put(g,'#ff7a12',7,M4(0,.26,-(R0-3)/2-3))});pool(0,.56,0,4.1);flame(0,.5,0,3.4)},500)};
/* tower clock driven by steam and gears */
export const clock=()=>{box(ST3,2,0,1,0,13,6,13);box(ST1,2,0,22,0,9,38,9);for(const a of[-1,1])for(const b of[-1,1])box(ST2,2,a*4.5,22,b*4.5,1.8,40,1.8);door(0,4,4.6,3.2,6);for(const Y of[14,28.6])box(ST3,0,0,Y,0,11,1,11);
 const gear=(x,y,z,r,ry,c)=>{const m=M4(x,y,z,[1,1,1],[0,ry,0]);put(new T.TorusGeometry(r,r*.13,6,24),c,10,m);for(let i=0;i<12;i++)put(new T.BoxGeometry(r*.24,r*.24,r*.26),c,10,m.clone().multiply(M4(cos(i/12*TAU)*r*1.12,sin(i/12*TAU)*r*1.12,0,[1,1,1],[0,0,i/12*TAU])));for(let i=0;i<3;i++)put(new T.BoxGeometry(r*1.9,r*.12,r*.14),c,10,m.clone().multiply(M4(0,0,0,[1,1,1],[0,0,i*PI/3])));put(new T.CylinderGeometry(r*.22,r*.22,r*.4,10).rotateX(PI/2),DARK,0,m)};
 for(let k=0;k<4;k++){const a=k*PI/2,m=M4(0,0,0,[1,1,1],[0,a,0]),p=V(0,34.5,4.7).applyMatrix4(m);put(new T.CylinderGeometry(4,4,.5,28).rotateX(PI/2),GOLD,10,M4(p.x,p.y,p.z,[1,1,1],[0,a,0]));put(new T.CylinderGeometry(3.4,3.4,.6,28).rotateX(PI/2),'#fff3cf',0,M4(p.x,p.y,p.z,[1,1,1],[0,a,0]));for(let i=0;i<12;i++){const q=V(sin(i/12*TAU)*2.8,34.5+cos(i/12*TAU)*2.8,5.05).applyMatrix4(m);put(new T.BoxGeometry(.24,.62,.14),DARK,0,M4(q.x,q.y,q.z,[1,1,1],[0,a,-i/12*TAU]))}for(const[l,r]of[[2.3,-.8],[1.6,1.1]]){const q=V(sin(r)*l/2,34.5+cos(r)*l/2,5.1).applyMatrix4(m);put(new T.BoxGeometry(.3,l,.14),DARK,0,M4(q.x,q.y,q.z,[1,1,1],[0,a,-r]))}
  const g=V(1.2,20,4.9).applyMatrix4(m),g2=V(-1.9,16.9,4.9).applyMatrix4(m),g3=V(-1.4,24.3,4.9).applyMatrix4(m);gear(g.x,g.y,g.z,2.3,a,GOLD2);gear(g2.x,g2.y,g2.z,1.5,a,COP);gear(g3.x,g3.y,g3.z,1.7,a,GOLD)}
 for(const s of[-1,1])tube(COP,10,[V(s*6.3,2,3),V(s*6.3,16,3),V(s*5.2,20,3),V(s*5.2,31,3)],.55,.5,14,8);box(ST3,0,0,41.4,0,11.4,1.2,11.4);for(const a of[-1,1])for(const b of[-1,1])column(a*3.7,42,b*3.7,.55,6,ST1,9);put(new T.SphereGeometry(1.4,12,8),GOLD2,10,M4(0,45,0));cyl(DARK,0,0,47,0,.2,.2,2.4,6);box(ST3,0,0,48.4,0,10,.9,10);gdome(0,48.8,0,4.5,{n:18})};
/* two-tier aqueduct carrying lava along x, pouring from its south face */
export const aqueduct=(len,falls,h=30)=>{const n=Math.round(len/11);arcade(ST1,0,-3,0,len,21,n,4.6,{w:.74,h:18.6});arcade(ST1,0,18,0,len,h-18,n*2,3.6,{w:.66,h:h-20.4});box(ST2,2,0,h+.5,0,len+1,1,5.4);for(const s of[-1,1])box(ST3,0,0,h+1.5,s*2.5,len+1,1.6,.6);soft(()=>{const g=new T.BoxGeometry(len,.1,4.4),u=g.attributes.uv,p=g.attributes.position;for(let j=0;j<u.count;j++)u.setXY(j,p.getZ(j),p.getX(j));put(g,'#ff7a12',7,M4(0,h+1.55,0))});
 for(const x of falls){box(ST3,0,x,h+1,3.4,4.2,2,1.6);tongue(x,h+2,3.9,3,3.4,.3,GOLD);lavaFall(x,h+.9,3.9,3,h+.6,0,9,3)}};
/* armillary sphere with a pillar of fire */
export const armillary=()=>{put(lathe([[8.6,-1],[8.6,.5],[7.2,.7],[7.2,1.3],[5.6,1.5],[5.6,2.2],[2.4,2.5],[1.6,3.6],[0,3.6]],24),BRONZE,10);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;tube(GOLD,10,[V(sin(a)*6,1.4,cos(a)*6),V(sin(a)*7.4,4,cos(a)*7.4),V(sin(a)*6.2,6.4,cos(a)*6.2)],.55,.35,8,7);tongue(sin(a)*6.6,1.4,cos(a)*6.6,2,3.6,.3,GOLD2,10,a)}
 for(const[r,ax,az]of[[6.4,PI/2,0],[6.4,.35,0],[5.7,1.1,.6],[5.1,-.5,.9],[4.5,.2,-.8]])put(new T.TorusGeometry(r,.26,7,44),r>6?GOLD:GOLD2,10,M4(0,10,0,[1,1,1],[ax,0,az]));tube(GOLD,10,[V(-2.2,4.2,-1.6),V(2.2,15.8,1.6)],.2,.2,1,6);put(new T.SphereGeometry(1.5,14,10),'#ffcf4a',5,M4(0,10,0));flame(0,3.2,0,3,{h:2.2});flame(0,10.6,0,2.6,{h:4.6})};
/* pavilion with a golden dome */
export const kiosk=(r=5,h=8)=>{cyl(ST2,2,0,-.6,0,r+1.3,r+1.5,2.2,16);cyl(ST1,2,0,.62,0,r+.8,r+.9,.34,16);for(let i=0;i<8;i++){const a=i/8*TAU,b=a+PI/8,L=2*r*Math.tan(PI/8);column(sin(b)*r*1.06,.7,cos(b)*r*1.06,.34,h-.4,ST1,9);arcade(ST1,sin(a)*r,.7+h*.55,cos(a)*r,L,h*.45,1,.6,{ry:a,pt:1,w:.8,h:h*.34,plain:1})}put(new T.CylinderGeometry(r*1.18,r*1.18,.5,16),ST3,0,M4(0,h+.9,0));gdome(0,h+1.1,0,r*1.02,{n:20})};
/* stepped mineral pools. Each: x, z, radius, top height */
export const springs=(L)=>{for(const[x,z,r,y]of L){const s=new T.Shape(),h=new T.Path(),n=26,P=[],Q=[];for(let i=0;i<n;i++){const a=i/n*TAU,w=1+.12*sin(a*3+x)+.07*sin(a*5+z);P.push(new T.Vector2(cos(a)*r*w,sin(a)*r*w));Q.push(new T.Vector2(cos(a)*r*w*.9,sin(a)*r*w*.9))}s.setFromPoints(P);const rimS=new T.Shape(P);rimS.holes.push(new T.Path(Q));put(new T.ExtrudeGeometry(new T.Shape(P),{depth:y+3-.5,bevelEnabled:false}).rotateX(-PI/2),'#ffdca8',2,M4(x,-3,z));put(new T.ExtrudeGeometry(rimS,{depth:.55,bevelEnabled:true,bevelSize:.22,bevelThickness:.18,bevelSegments:1}).rotateX(-PI/2),ST1,0,M4(x,y-.5,z));put(new T.ExtrudeGeometry(new T.Shape(Q),{depth:.05,bevelEnabled:false}).rotateX(-PI/2),'#ffb92e',14,M4(x,y-.22,z));for(let i=0;i<5;i++){const a=.4+i*.55+x,w=r*.985;soft(()=>put(new T.CylinderGeometry(.09,.2,y>1?1.5:.6,6),'#ffd76a',0,M4(x+cos(a)*w,y-.7,z+sin(a)*w)))}}};
/* ---- the royal palace: 190 wide, faces +z ---- */
export const palace=()=>{const Y=5;
 chunk(()=>{box(ST2,2,0,0,0,184,10,96);box(ST1,11,0,4.95,0,183.6,.2,95.6);for(const s of[-1,1])arcade(ST1,s*55,-.4,48.4,74,5,12,1.2,{w:.6,h:4});steps(0,0,56,40,16,{rise:.32,run:.52});for(let i=0;i<2;i++)for(const s of[-1,1])box(ST1,2,s*21.4,1.6,52-i*.01,2.8,7.4,9)},2600);
 chunk(()=>{/* great hall */box(ST1,2,0,Y+19,-4,56,38,46);for(const s of[-1,1]){for(let i=0;i<5;i++){const z=-24+i*10;box(ST2,2,s*28.4,Y+17,z,2.4,34,2.2);if(i<4)awin(s*28.03,Y+8,z+5,4.4,20,s*PI/2,12)}for(const x of[17,24])awin(s*x,Y+8,19.04,4,20,0,12);for(const x of[13.6,20.5,27.6])column(s*x,Y,20.6,.95,31,ST1,12);awin(s*14,Y+8,-27.03,5,20,PI,12)}box(ST3,0,0,Y+32,-4,59,1.4,49);box(ST3,0,0,Y+38,-4,59,1.8,49);for(const s of[-1,1])rail(0,Y+38.8,-4+s*23.6,57,0,1.6)},2600);
 chunk(()=>{/* portal */openWall(ST1,0,Y,22,26,36,12,[[0,13,24]]);box('#5a1f14',0,0,Y+11.5,19.2,14,23,.6);door(0,Y,19.6,10,18,0,'#a0461f');put(new T.CylinderGeometry(5,5,.6,32).rotateX(PI/2),GOLD,10,M4(0,Y+30,28.1));put(new T.CircleGeometry(4.3,32),'#ffb13a',12,M4(0,Y+30,28.5));for(let i=0;i<12;i++){const a=i/12*TAU;put(new T.BoxGeometry(.24,4.2,.2),GOLD,10,M4(sin(a)*2.2,Y+30+cos(a)*2.2,28.56,[1,1,1],[0,0,-a]))}crest(0,Y+35.6,27.4,27,15,0,GOLD,11);tongue(0,Y+36.5,27.8,7,12,.8,RED,0);tongue(0,Y+37.5,28.5,4.6,8,.6,GOLD);
  for(const s of[-1,1]){put(lathe([[2.6,-5],[2.6,38],[3.3,38.8],[3.3,40.4],[0,40.4]],12),ST1,2,M4(s*14.6,Y,26));for(const q of[10,22])awin(s*14.6,Y+q,28.5,1.7,6,0,12);gdome(s*14.6,Y+40.4,26,3.2,{n:16,ribs:6});hanging(s*9.6,Y+33,28.1,3.2,15)}},2600);
 chunk(()=>{/* the great dome */drum(0,Y+38,-4,20,15,12);gdome(0,Y+53,-4,20.4,{h:1.15,n:36,ribs:12});for(const a of[-1,1])for(const b of[-1,1]){drum(a*22,Y+38,-4+b*17,6,8,6);gdome(a*22,Y+46,-4+b*17,6.3,{n:18})}},2800);
 for(const s of[-1,1]){chunk(()=>{/* wings */const x=s*56;box(ST1,2,x,Y+13,-6,56,26,34);arcade(ST1,x,Y,14.6,56,12.6,8,2,{pt:1,w:.72,h:10});for(let i=0;i<9;i++)column(x-28+i*7,Y+13.2,14.6,.5,9.6,ST1,9);box(ST2,2,x,Y+12.8,13,57,.7,5.4);box(ST3,0,x,Y+23.4,13,57.6,1.1,6);rail(x,Y+13.2,15.2,55,0,1.3);for(let i=0;i<8;i++){awin(x-24.5+i*7,Y+14.6,11.04,2.8,7.4,0,12);awin(x-24.5+i*7,Y+2,11.04,2.8,8,0,12);awin(x-24.5+i*7,Y+13,-23.04,2.8,8,PI,5)}box(ST3,0,x,Y+26.4,-6,58,1.2,36);rail(x,Y+27,11.4,56,0,1.5);
   hip(CLAY[1],x-s*19,Y+27,-7,15,26,6);hip(CLAY[1],x+s*19,Y+27,-7,15,26,6);drum(x,Y+27,-6,8.4,8,8);gdome(x,Y+35,-6,8.8,{n:24})},2600);
  chunk(()=>{/* end pavilions and minarets */const x=s*86;drum(x,Y-4,6,11,20,8);drum(x,Y+16,6,9.6,13,8);gdome(x,Y+29,6,10,{n:26,ribs:10});minaret(s*36,Y,30,3.1,76);minaret(s*36,Y,-36,3.4,88);minaret(s*80,Y,-34,2.8,62)},2800);
  chunk(()=>{for(const[x,z,h]of[[25,62,15],[50,56,17],[75,56,17]])beacon(s*x,0,z,1.25,h,3.8)},1000)}
 chunk(()=>{/* the keep behind */drum(0,Y,-38,10,58,8);drum(0,Y+58,-38,8.4,16,8);gdome(0,Y+74,-38,8.8,{n:24})},2800)};
