/* Everything that lives and moves: whales, rays, shining shoals, jellyfish, the swift currents and the boats on the canals */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,rr,rnd,pick,V} from '../world/palette.js';
import {S,U,SEA,SEAU,cam} from '../world/ink.js';
import {M4 as mx} from '../world/kit.js';
import {beast} from './beast.js';
import {DOMES,D,LEVEL,domeAt,TERR} from './land.js';
import {WAYS,wayAt} from './ways.js';
import {K,TAU,PEARL,PEARL2,GOLD,TEAL,SEAG,WARM,PINK,ORANGE,VIOLET,GREEN,C,M4,put,box,lathe,loft,wire,bare,soft,limb,strand} from './kit.js';

const skinUV=(j,i)=>[0,0];
/* smooth body from tail (-l/2) to nose. w,h: half width and height along t */
const body=(c,l,w,h,cy,n=14,m=26,k=K.skin)=>{const R=[];for(let j=0;j<=m;j++){const t=j/m,o=[];for(let i=0;i<n;i++){const a=-i/n*TAU,x=sin(a),y=cos(a);o.push([x*w(t),cy(t)+y*h(t)*(y>0?.9:1),(t-.5)*l])}R.push(o)}put(loft(R,{uv:(j,i)=>[i/n*3,j/m*l]}),c,k)};
/* flat fin: centre line [x,y,z,half length] */
const fin=(c,Q,th,k=K.skin)=>{const R=Q.map(([x,y,z,w],i)=>{const t=th*(1-i/Q.length);return[[x,y+t,z+w*.3],[x,y,z+w],[x,y-t,z+w*.3],[x,y-t*.6,z-w*.6],[x,y,z-w],[x,y+t*.6,z-w*.6]]});put(loft(Q[0][0]<0?R.map(r=>r.slice().reverse()):R,{uv:(j,i)=>[i*.3,j*2]}),c,k)};

/* ---- whales ---- */
const whale=()=>{const pr=t=>t<.62?mix(.05,1,Math.pow(ss(0,.62,t),.9)):Math.sqrt(max(0,1-((t-.62)/.385)**2.6));body('#2f6fa8',54,t=>pr(t)*6.6*(1+.1*ss(.6,.9,t)),t=>pr(t)*6.6,t=>1.6*ss(.55,1,t)-.6*sin(t*PI)+1.2*(1-t)**2,20,36);
 for(const s of[-1,1]){fin('#2a6296',[[s*4.6,-2.4,9,2.6],[s*8,-3.6,8,2.7],[s*12,-4.7,5.6,2.3],[s*16,-5.2,2.4,1.6],[s*19,-5.1,-.6,.7],[s*20.4,-4.9,-2.2,.1]],.6);fin('#2a6296',[[s*.2,1.2,-25.4,1.8],[s*2.6,1.3,-26.6,2.4],[s*5.6,1.5,-28.6,2],[s*8.4,1.8,-31.2,1.1],[s*10,2,-33.4,.1]],.45);bare(()=>{put(new T.SphereGeometry(.42,8,6),SEAG,K.glow,M4(s*6.4,.2,17.4));for(let i=0;i<7;i++)put(new T.SphereGeometry(.26-.02*i,6,4),SEAG,K.glow,M4(s*(6.5*pr(.78-i*.09)+.05),.4+.3*sin(i),(.28-i*.09)*54))});for(let i=0;i<4;i++)wire('#bfe4f0',K.skin,[V(s*(1+i*1.4),-5.2+i*.55,20-i*1.2),V(s*(1.2+i*1.5),-6.1+i*.6,12),V(s*(1+i*1.2),-5.6+i*.5,3)],.12,8,4)}},
 WHALE='float z=min(0.,p.z-4.),q=smoothstep(6.,20.,abs(p.x))*step(-14.,p.z);p.y+=.0042*z*z*sin(uT*.95+id*2.+p.z*.075)+q*q*3.2*sin(uT*.95+id*2.+.8);';
/* ---- rays ---- */
const ray=()=>{const R=[],m=18;for(let i=0;i<=m;i++){const t=i/m,z=(t-.5)*9,w=Math.pow(sin(min(1,t*1.08)*PI),.8),W=.5+w*8.4*(1-.25*abs(t-.55)),o=[];for(let j=0;j<18;j++){const a=-j/18*TAU,x=sin(a),k=Math.sign(x)*Math.pow(abs(x),1.4);o.push([k*W,cos(a)*(.12+.95*w)*(1-.9*Math.pow(abs(x),1.1)),z-2.4*Math.pow(abs(k),1.7)*w])}R.push(o)}put(loft(R,{uv:(j,i)=>[i*.23,j*.5]}),'#3a4fa0',K.skin);
 for(const s of[-1,1]){fin('#3a4fa0',[[s*.9,0,4,.7],[s*1.2,-.1,5.2,.5],[s*1.0,-.3,6.2,.2]],.18);bare(()=>{put(new T.SphereGeometry(.16,6,5),SEAG,K.glow,M4(s*1.5,.3,3.4));for(let i=1;i<7;i++)put(new T.SphereGeometry(.13,5,4),i%2?SEAG:'#ff9ae8',K.glow,M4(s*(1+i*.95),.66-.09*i,.9-.35*i))})}wire('#2c3c80',K.skin,[V(0,0,-4),V(0,.1,-7),V(0,0,-11.5)],.16,8,5,.02)},
 RAY='float q=smoothstep(.8,8.,abs(p.x));p.y+=q*(2.6*sin(uT*1.55+id*1.7-q*1.1)+.5)-.012*min(0.,p.z+4.)*(p.z+4.)*sin(uT*1.2+id);';
/* ---- fish ---- */
const fish=(c,c2)=>()=>bare(()=>{body(c,1.3,t=>.17*sin(min(1,t*1.1)*PI)**.8+.01,t=>.30*sin(min(1,t*1.12)*PI)**.8+.02,()=>0,6,6,K.glow);put(loft([[[0,0,-.55],[0,0,-.55]],[[0,.34,-1.0],[0,-.34,-1.0]]],{close:false}),c2,K.glow)}),
 FISH='p.x+=sin(uT*9.+id*2.3+p.z*3.)*.16*(.8-p.z);';
/* ---- jellyfish ---- */
const jelly=(c,e)=>()=>bare(()=>{const g=lathe([[0,2.3],[1.3,2.05],[2.4,1.3],[2.95,.2],[3.0,-.4],[2.6,-.15],[1.4,.5],[0,.7]],22),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*TAU,min(1,hypot(p.getX(i),p.getZ(i))/3.0));put(g,c,K.para);for(let i=0;i<8;i++){const a=i/8*TAU,l=5+(i*3)%4,R=[];for(let j=0;j<=6;j++){const t=j/6,r=2.3*(1-.35*t)+.25*sin(j*1.7+i),w=.16*(1-t*.6);R.push([[sin(a-w)*r,-.2-t*l,cos(a-w)*r],[sin(a+w)*r,-.2-t*l,cos(a+w)*r]])}const g=loft(R,{close:false,uv:(j,i)=>[i,j/6*l]});g.type='PlaneGeometry';put(g,e,K.glow)}for(let i=0;i<4;i++){const a=i*PI/2+.4;limb(e,K.glow,[V(sin(a)*.5,.4,cos(a)*.5),V(sin(a)*.8,-2.4,cos(a)*.6),V(sin(a+.6)*.6,-4.8,cos(a+.6)*.6)],[.3,.24,.05],7,5,.3)}}),
 JELLY='float b=uT*1.25+id*1.9,k=.5+.5*sin(b),d=max(0.,-p.y);p.xz*=1.+(.16*k-.04)*smoothstep(2.2,-.5,p.y);p.y+=.22*k*step(-.6,p.y);p.x+=.09*d*sin(uT*.9+id+d*.7);p.z+=.09*d*cos(uT*.8+id*1.3+d*.6);';
const boat=()=>{const R=[];for(let i=0;i<=12;i++){const t=i/12,z=(t-.5)*8.4,w=1.15*Math.pow(sin(PI*(.06+.88*t)),.6),y0=.10+.9*Math.pow(abs(t-.5)*2,3),y1=.55+1.1*Math.pow(abs(t-.5)*2,4);R.push([[-w,y1,z],[-w*.8,(y0+y1)*.4,z],[0,y0-.25,z],[w*.8,(y0+y1)*.4,z],[w,y1,z],[w*.86,y1,z],[w*.6,.32+y0*.5,z],[-w*.6,.32+y0*.5,z],[-w*.86,y1,z]])}put(loft(R),PEARL,K.pearl);for(const s of[-1,1]){const Q=R.map(r=>V(...r[s<0?0:4]));wire(GOLD,K.gold,Q,.07,20,4);bare(()=>wire(SEAG,K.glow,R.slice(1,-1).map(r=>V(r[s<0?1:3][0]*1.03,r[1][1],r[1][2])),.04,16,3))}wire(GOLD,K.gold,[V(0,1.6,4.2),V(0,2.0,4.6),V(0,1.9,5.0),V(0,1.55,4.9)],.07,8,4);bare(()=>put(new T.OctahedronGeometry(.17),WARM,K.glow,M4(0,1.4,4.9,[1,1.4,1])));for(const z of[-1.2,.9])box('#1f7f96',0,0,.55,z-.25,1.3,.2,.6)};

let W,R1,F1,F2,J1,J2,BO;const rays=[],shoal=[],jel=[],boats=[],whales=[];
const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),v=V(),s1=V();const mat4=(x,y,z,s,rx,ry,rz)=>m.compose(v.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),s1.set(s,s,s));
const grad=(d,u,w)=>{const h=.6,x=d.canal(u+h,w)-d.canal(u-h,w),y=d.canal(u,w+h)-d.canal(u,w-h),l=hypot(x,y)||1;return[x/l,y/l]};
export const makeLife=()=>{for(const a of[rays,shoal,jel,boats,whales])a.length=0;
 W=beast(whale,3,WHALE);whales.push({r:620,y:235,w:.021,a:0,s:1.7,dx:0,dz:-60},{r:560,y:205,w:.0232,a:-.34,s:.75,dx:0,dz:-60},{r:930,y:150,w:-.016,a:2.2,s:1.35,dx:0,dz:0});
 R1=beast(ray,20,RAY);for(let i=0;i<20;i++){const g=i%4;rays.push({g,k:(i/4|0),s:rr(.8,1.7),o:[rr(-20,20),rr(-7,7),rr(-24,24)],p:rnd()*9})}
 F1=beast(fish('#ffd070','#ff9a4a'),420,FISH,{ink:false});F2=beast(fish('#8ff4ff','#3fc4ff'),420,FISH,{ink:false});
 /* shoals circle round a tower of the deep, or wander */const HOME=[[-128,20,742,34],[140,10,760,38],[-330,-20,430,40],[338,-20,440,40],[0,90,430,46],[-395,10,-140,44],[400,10,-120,44],[0,60,-460,60]];for(let i=0;i<620;i++){const h=HOME[i%8],a=rnd()*TAU;shoal.push({h,a,r:h[3]*rr(.7,1.15),y:rr(-9,9),w:rr(.16,.24)*(i%16<8?1:-1),p:rnd()*9,s:rr(.9,2.1),k:i%2})}
 J1=beast(jelly('#ff7ad8','#ffb0ec'),34,JELLY,{ink:false});J2=beast(jelly('#5f9dff','#9ff4ff'),34,JELLY,{ink:false});for(let i=0;i<68;i++){let x,z,n=0;do{const a=rnd()*TAU,r=1000*Math.sqrt(rnd());x=sin(a)*r;z=cos(a)*r;if(i<20){x=TERR.x+rr(-190,190);z=TERR.z+rr(-60,240);if(hypot(x-TERR.x,z-TERR.z)<TERR.r+14&&n<30)x=NaN}}while((!(x===x)||domeAt(x,z,24))&&n++<60);jel.push({x,z,y:rr(8,120),s:rr(.8,2.8),p:rnd()*9,k:i%2})}
 /* boats: round on the ring canals, or along a winding one */BO=beast(boat,24,'p.y+=.05*sin(uT*1.3+id*2.);');for(let i=0;i<9;i++)boats.push({d:D.crown,r:226,a:i/9*TAU,w:3.4/226});for(let i=0;i<5;i++)boats.push({d:D.crown,r:138,a:i/5*TAU+.6,w:(i%2?3:-3)/138,lim:.36});for(let i=0;i<4;i++)boats.push({d:D.market,s:i/4*280-140,v:i%2?3:-3});for(let i=0;i<3;i++)boats.push({d:D.star,r:74,a:i*2.1,w:3/74});for(let i=0;i<3;i++)boats.push({d:D.tide,r:62,a:i*2.1,w:-3/62})};
export const moveLife=(dt,cp)=>{const t=ST.time;
 whales.forEach((o,i)=>{o.a+=o.w*dt;const y=o.y+16*sin(t*.05+i),x=o.dx+sin(o.a)*o.r,z=o.dz+cos(o.a)*o.r*1.15,h=Math.sign(o.w),a=atan2(cos(o.a)*h,-sin(o.a)*1.15*h);W.set(i,mat4(x,y,z,o.s,-.04*cos(t*.05+i),a,-.10*h+.04*sin(t*.2+i)))});W.done(3);
 let n=0;const RT=[[0,150,60,430],[-420,60,560,150],[430,50,560,-150],[0,120,-560,300]];for(const o of rays){const c=RT[o.g],w=(c[3]>0?1:-1)*17/abs(c[3]),a=t*w+o.k*.10+o.g*1.7,r=abs(c[3]),x=c[0]+sin(a)*r+o.o[0],z=c[2]+cos(a)*r*(o.g?1:1.05)+o.o[2],y=c[1]+o.o[1]+14*sin(a*3+o.p*.1),h=Math.sign(w);if(domeAt(x,z,-20)&&y<domeTop(x,z)+10){R1.set(n++,mat4(x,domeTop(x,z)+14+o.o[1],z,o.s,0,atan2(cos(a)*h,-sin(a)*h),-.18*h));continue}R1.set(n++,mat4(x,y,z,o.s,-.12*cos(a*3+o.p*.1),atan2(cos(a)*h,-sin(a)*h),-.22*h+.08*sin(t*.4+o.p)))}R1.done(n);
 let a=0,b=0;for(const o of shoal){const h=o.h;if(abs(h[0]-cp.x)>520||abs(h[2]-cp.z)>520)continue;const g=o.a+t*o.w,r=o.r*(1+.13*sin(t*.31+h[0])+.06*sin(g*5+t*.8)),y=h[1]+o.y*(1+.5*sin(g*2+t*.3))+10*sin(g+t*.13),d=Math.sign(o.w),M=mat4(h[0]+sin(g)*r,y,h[2]+cos(g)*r,o.s,-.2*cos(g+t*.13),atan2(cos(g)*d,-sin(g)*d),0);o.k?F1.set(a++,M):F2.set(b++,M)}
 /* streams of fish ride the currents */for(let w=0;w<WAYS.length;w++){const y=WAYS[w];for(let i=0;i<70;i++){const s=((i*.618+t*(34+(i%7)*2)/y.L)%1)*y.n,j=Math.floor(s),p=y.pt[j%y.n],k=y.dir[j%y.n],f=s-j,o=i*2.4,r=2+(i%5)*1.1;const x=p.x+k.x*f*y.step+sin(o+t*.5)*r*(-k.z),z=p.z+k.z*f*y.step+sin(o+t*.5)*r*k.x,yy=p.y+k.y*f*y.step+cos(o+t*.5)*r;if(abs(x-cp.x)>420||abs(z-cp.z)>420)continue;const M=mat4(x,yy,z,1.6,-Math.asin(max(-1,min(1,k.y))),atan2(k.x,k.z),0);if(i%2){if(a<420)F1.set(a++,M)}else if(b<420)F2.set(b++,M)}}F1.done(a);F2.done(b);
 a=b=0;for(const o of jel){const y=o.y+9*sin(t*.09+o.p)+1.2*sin(t*1.25+o.p),M=mat4(o.x+6*sin(t*.05+o.p),y,o.z+6*cos(t*.06+o.p),o.s,.14*sin(t*.2+o.p),o.p,.14*cos(t*.17+o.p));o.k?J1.set(a++,M):J2.set(b++,M)}J1.done(a);J2.done(b);
 n=0;for(const o of boats){let x,z,g;const d=o.d;if(o.r){o.a+=o.w*dt;x=sin(o.a)*o.r;z=cos(o.a)*o.r;g=atan2(cos(o.a)*o.w,-sin(o.a)*o.w);if(o.lim){const b=((o.a%TAU)+TAU)%TAU;if(b<o.lim&&o.w<0||b>TAU-o.lim&&o.w>0)o.w*=-1;o.g??=g;o.g+=atan2(sin(g-o.g),cos(g-o.g))*min(1,dt*1.2);g=o.g}}else{o.s+=o.v*dt;if(abs(o.s)>146){o.v*=-1;o.s=Math.sign(o.s)*146}z=o.s;const s=o.v>0?2.6:-2.6;x=34*sin(z*.026+.5)+s;const w=atan2(34*.026*cos(z*.026+.5)*o.v,o.v);o.g??=w;o.g+=atan2(sin(w-o.g),cos(w-o.g))*min(1,dt*1.5);g=o.g}if(abs(d.x+x-cp.x)>420||abs(d.z+z-cp.z)>420)continue;BO.set(n++,mat4(d.x+x,d.y+LEVEL-.05,d.z+z,1,.02*sin(t+o.a),g,.03*sin(t*.9+n)))}BO.done(n)};
const domeTop=(x,z)=>{const d=domeAt(x,z);return d?d.y+.95*Math.sqrt(max(0,d.r*d.r-(x-d.x)**2-(z-d.z)**2)):-99};
