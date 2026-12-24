/* The way in: a terrace on a cliff in the open sea, the round gate with its curtain of water, two guardians, and the hall of glass that leads to the city */
import * as T from 'three';
import {PI,sin,cos,abs,min,max,hypot,mix,rr,rnd,V} from '../world/palette.js';
import {S,mat} from '../world/ink.js';
import {tag} from '../world/kit.js';
import {chunk} from '../world/blocks.js';
import {place} from '../world/instancing.js';
import {portalShape,portalDisc} from '../world/portal.js';
import {at} from '../world/kit.js';
import {HALL,GATE,TERR,PORTAL,vault} from './land.js';
import {glassOf,curtain} from './glass.js';
import {stone} from './palace.js';
import {LAMP,BIGLAMP} from './parts.js';
import {K,TAU,PEARL,PEARL2,GOLD,TEAL,SEAG,PINK,ORANGE,VIOLET,WARM,C,M4,put,box,cyl,lathe,loft,wire,bare,soft,pillar,scallop,finial,rail,coral,strand,limb} from './kit.js';

/* a floor whose uv tell the paving where its lines of light run */
const floorG=(g,c,cx,cz,y)=>{g.rotateX(-PI/2).translate(cx,y,cz);const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,30,hypot(p.getX(i)-cx,p.getZ(i)-cz));tag(g,C(c),K.pave);const m=new T.Mesh(g,mat);m.receiveShadow=true;S.add(m)};
export const gate=()=>{const r=TERR.r,{R,z}=GATE,Y=20;
 floorG(new T.RingGeometry(0,r,72,8),'#e9e2d2',TERR.x,TERR.z,.02);
 {const g=new T.PlaneGeometry(HALL.hw*2+6,TERR.z-r-HALL.z0+34,4,20).rotateX(-PI/2).translate(0,.035,(TERR.z-r+18+HALL.z0-8)/2+4),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,abs(abs(p.getX(i))-11),30);tag(g,C('#efe6d6'),K.pave);const m=new T.Mesh(g,mat);m.receiveShadow=true;S.add(m)}
 /* edge of the terrace: three steps down to the rock, then a rim of pearl with openings */
 chunk(()=>{const P=[];put(lathe([[r+6,-9],[r+6,-1.4],[r+3,-1.4],[r+3,-.7],[r,-.7],[r,.02],[r-2,.02]],80),PEARL2,K.pearl,M4(0,0,TERR.z));
  for(let i=0;i<12;i++){const a0=(i+.18)/12*TAU,a1=(i+.82)/12*TAU;if(cos((a0+a1)/2)<-.86)continue;const Q=[],W=[];for(let j=0;j<=6;j++){const a=mix(a0,a1,j/6),p=q=>[sin(a)*q,cos(a)*q];Q.push([[r-2.6,0],[r-2.4,1.5],[r-.6,1.5],[r-.4,0]].map(([q,y])=>{const[u,v]=p(q);return[u,y,TERR.z+v]}).reverse());const[u,v]=p(r-1.5);W.push(V(u,1.66,TERR.z+v))}put(loft(Q,{caps:true,hard:true}),PEARL,K.pearl);wire(GOLD,K.gold,W,.22,8,5);
   for(const a of[a0,a1]){const x=sin(a)*(r-1.5),v=TERR.z+cos(a)*(r-1.5);put(lathe([[1.5,-.4],[1.5,.5],[1.1,.9],[.9,2.6],[1.4,3.1],[1.4,3.5],[0,3.6]],10),PEARL,K.pearl,M4(x,0,v));bare(()=>put(new T.OctahedronGeometry(.95),SEAG,K.glow,M4(x,5,v,[1,1.5,1])))}}},2400);
 /* the gate itself */
 chunk(()=>{const at2=(a,q)=>V(sin(a)*q,Y+cos(a)*q,z);
  {/* ring: thick, with grooves */const P=[[22,-4],[21.2,-2.4],[21.2,2.4],[22,4],[24,4.6],[25.4,3.8],[27.4,4.9],[29.4,4.4],[30.8,3],[30.8,-3],[29.4,-4.4],[27.4,-4.9],[25.4,-3.8],[24,-4.6]],Q=[];for(let i=0;i<=72;i++){const a=i/72*TAU;Q.push(P.map(([q,d])=>[sin(a)*q,Y+cos(a)*q,z+d]))}put(loft(Q),PEARL,K.pearl)}
  for(const[q,d,w]of[[21.5,3.4,.5],[21.5,-3.4,.5],[25.4,4.2,.42],[25.4,-4.2,.42],[30.9,0,.6]])put(new T.TorusGeometry(q,w,6,90),GOLD,K.gold,M4(0,Y,z+d));
  bare(()=>{for(const d of[4.9,-4.9])put(new T.TorusGeometry(23.4,.2,5,90),SEAG,K.glow,M4(0,Y,z+d))});
  /* golden waves and shells all round it */
  for(let i=0;i<24;i++){const a=(i+.5)/24*TAU,p=at2(a,27.4);if(p.y<2)continue;for(const s of[1,-1])at(p.x,p.y,z+s*4.7,0,()=>{});const m=M4(p.x,p.y,z+4.9,[1,1,1],[0,0,-a]);put(new T.TorusGeometry(1.25,.26,5,16,TAU*.8),GOLD,K.gold,m);put(new T.SphereGeometry(.55,8,6),i%2?SEAG:PINK,i%2?K.glow:K.pearl,m)}
  for(let i=-5;i<=5;i++){if(!i)continue;const a=i/12*TAU*.92,p=at2(a,31.2);const s=3.6-.18*abs(i),o=[];/* shells stand out like a crown */const g=[];at(p.x,p.y,z,0,()=>{const m=new T.Matrix4().makeRotationZ(-a);const R=[];for(let k=0;k<=14;k++){const b=(k/14-.5)*2.5,q=(k%2?1.08:.97)*s,d=(k%2?.1:-.03)*s;R.push([[0,0,.5],[sin(b)*q*.6,cos(b)*q*.6,.32*s+d],[sin(b)*q,cos(b)*q,.05*s+d],[sin(b)*q,cos(b)*q,-.05*s-d],[sin(b)*q*.6,cos(b)*q*.6,-.32*s-d],[0,0,-.5]])}const q=loft(R,{close:false});q.applyMatrix4(m);put(q,i%2?GOLD:'#fff4e4',i%2?K.gold:K.pearl)})}
  /* the great shell at the top, with a pearl of light */
  at(0,Y+30,z,0,()=>{const s=10,R=[];for(let k=0;k<=26;k++){const b=(k/26-.5)*2.9,q=(k%2?1.07:.96)*s,d=(k%2?.09:-.03)*s;R.push([[0,-1,1.2],[sin(b)*q*.55,cos(b)*q*.55,.30*s+d],[sin(b)*q*.9,cos(b)*q*.9,.22*s+d],[sin(b)*q,cos(b)*q,.04*s+d],[sin(b)*q,cos(b)*q,-.04*s-d],[sin(b)*q*.9,cos(b)*q*.9,-.22*s-d],[sin(b)*q*.55,cos(b)*q*.55,-.30*s-d],[0,-1,-1.2]])}put(loft(R,{close:false}),'#fff4e4',K.pearl);for(const e of[1,-1])for(let k=-3;k<=3;k++){const b=k*.40;wire(GOLD,K.gold,[V(0,0,e*2),V(sin(b)*5.4,cos(b)*5.4,e*3.4),V(sin(b)*9.3,cos(b)*9.3,e*2.5)],.24,8,4)}bare(()=>put(new T.SphereGeometry(1.9,14,10),SEAG,K.glow,M4(0,1.4,3.6)));bare(()=>put(new T.SphereGeometry(1.9,14,10),SEAG,K.glow,M4(0,1.4,-3.6)))});
  /* feet that hold the ring: stepped blocks with columns, and a stair of shallow steps */
  for(const s of[-1,1]){put(lathe([[8.5,-3],[8.5,3],[7.6,4],[7.2,9],[8,10],[8,11],[0,11.2]],12,1),PEARL,K.pearl,M4(s*29,0,z,[1,1,.9]));put(new T.TorusGeometry(8.1,.4,5,24).rotateX(PI/2),GOLD,K.gold,M4(s*29,10.4,z,[1,1,.9]));for(const q of[-1,1])pillar(s*29+q*4.6,11,z+q*0,1.2,11,9);put(lathe([[6.6,0],[7,.8],[6.4,1.6],[0,1.8]],12,1),PEARL,K.pearl,M4(s*29,22,z,[1,1,.7]));scallop(GOLD,K.gold,s*29,23.6,z+1,4.6,0,0,8);finial(s*29,25,z,1.4);scallop(GOLD,K.gold,s*29,4.4,z+7.0,3,0,.1,7);
   /* arms of coral that grow over the stone */for(let i=0;i<5;i++)at(s*(33+i*2.6),-.4,z+7+rr(-2,5),rnd()*6,()=>coral(i%4===3?0:i%3,rr(2.4,4.6),[PINK,ORANGE,VIOLET][i%3],1))}
 },2600);
 curtain(0,Y,z,21.6);
 /* guardians */
 for(const s of[-1,1]){chunk(()=>at(s*46,0,z+24,0,()=>{put(lathe([[10.5,-3],[10.5,1.6],[9.4,2.4],[8.6,3],[8.6,8],[9.8,9],[10.2,10],[0,10]],8,1),PEARL,K.pearl);for(const[q,e]of[[10.3,1.8],[10,9.3]])put(new T.TorusGeometry(q,.36,5,32).rotateX(PI/2),GOLD,K.gold,M4(0,e,0));for(let i=0;i<4;i++){const a=i*PI/2;scallop(GOLD,K.gold,sin(a)*8.5,4,cos(a)*8.5,2.8,a,0,7)}bare(()=>put(new T.TorusGeometry(8.75,.2,4,32).rotateX(PI/2),SEAG,K.glow,M4(0,3.3,0)))}),2400);
  stone.raise('merman',s*46,10,z+24,1.75,s*-.12,260,s>0)}
 /* lamps lead from the portal to the gate, and on through the hall */
 for(const s of[-1,1])for(let i=0;i<6;i++)place(BIGLAMP,s*14,0,TERR.z+44-i*17,0,1);
 for(const s of[-1,1])for(let q=HALL.z1-14;q>HALL.z0+18;q-=17)place(LAMP,s*12.5,0,q-8.5,0,1.15);
 hall();
 /* the portal home */
 chunk(()=>at(PORTAL.x,0,PORTAL.z,PORTAL.ry,()=>portalShape('#efe8dc','#dcd2c2','#ecb845','#5ff2ff',10)),2000);portalDisc(PORTAL.x,PORTAL.y,PORTAL.z,PORTAL.ry,'#1f8a4a','#5fd06a','#fff3b0')};

const hall=()=>{const{z0,z1,hw,h}=HALL,prof=[];/* outline of the vault from the left foot over the top to the right foot */for(const y of[-.5,4,8])prof.push([-vault(y),y]);for(let i=1;i<14;i++){const a=PI-i/14*PI;prof.push([cos(a)*hw,8+sin(a)*(h-8)])}for(const y of[8,4,-.5])prof.push([vault(y),y]);
 const R=[];for(let q=0;q<=1;q++){const z=q?z1+8:z0+13;R.push(prof.map(([x,y])=>[x,y,z]))}glassOf(loft(R,{close:false,uv:(j,i)=>[i/2,j*(z1-z0)]}));
 chunk(()=>{for(let z=z0+15;z<z1+2;z+=17){const Q=prof.map(([x,y])=>V(x*1.005,y,z));wire(GOLD,K.gold,Q,.62,34,6);wire(GOLD,K.gold,Q.map(v=>V(v.x*.94,v.y*.965,z)),.16,30,4);for(const s of[-1,1]){put(lathe([[1.9,-1.5],[1.9,.8],[1.5,1.3],[1.2,1.7],[1.05,5],[1.4,5.6],[1.4,6.2],[0,6.3]],10),PEARL,K.pearl,M4(s*(hw-.1),0,z));bare(()=>put(new T.OctahedronGeometry(.62),SEAG,K.glow,M4(s*(hw-1.4),7.4,z,[1,1.6,1])))}}
  for(const s of[-1,1]){const L=[V(s*hw,.5,z0+13),V(s*hw,.5,z1+6)];put(loft([L[0],L[1]].map(v=>[[v.x-1,-3,v.z],[v.x+1,-3,v.z],[v.x+1,1.3,v.z],[v.x-1,1.3,v.z]]).map(q=>q.reverse()),{caps:true,hard:true}),PEARL,K.pearl);wire(GOLD,K.gold,[V(s*hw,1.45,z0+13),V(s*hw,1.45,(z0+z1)/2),V(s*hw,1.45,z1+6)],.24,2,5);
   /* a bed of corals behind the lamps */for(let z=z0+22;z<z1-8;z+=5.4)at(s*(hw-2.6)+rr(-.5,.5),0,z,rnd()*6,()=>coral((z*7|0)%5,rr(.8,1.7),[PINK,ORANGE,VIOLET,'#ffd060','#ff5fa8'][(z*3|0)%5],0))}
  wire(GOLD,K.gold,[V(0,h+.3,z0+14),V(0,h+.3,(z0+z1)/2),V(0,h+.3,z1+4)],.5,2,6)},2400);
 /* at the city end an arch of pearl */
 chunk(()=>{const P=prof.map(([x,y])=>V(x*1.07,y*1.05,z0+13)),Q=[];const cv=new T.CatmullRomCurve3(P);for(let i=0;i<=40;i++){const p=cv.getPoint(i/40),n=V(p.x,(p.y-8)*(p.y>8?1:0),0).normalize();Q.push([[-1.5,-3],[2.6,-3],[3,0],[2.6,3],[-1.5,3]].map(([o,d])=>[p.x+n.x*o,p.y+n.y*o,p.z+d]))}put(loft(Q,{caps:true}),PEARL,K.pearl);for(const d of[-3.2,3.2])wire(GOLD,K.gold,P.map(p=>V(p.x*1.03,p.y*1.02,p.z+d)),.4,40,5);scallop(GOLD,K.gold,0,h+2.4,z0+16.4,4.6,0,.05,10);scallop(GOLD,K.gold,0,h+2.4,z0+9.6,4.6,PI,.05,10)},2400)};
