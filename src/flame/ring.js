/* The long wall: it carries the city wall on, round the whole city. From each end of the river wall one arm goes north along the
   lava stream and climbs onto the volcano, the other crosses the great lava river on arches and follows the coast to the harbour dragons.
   Towers stand at every bend. Between two towers the wall is straight and may slope, so it keeps pace with the land. */
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,V} from '../world/palette.js';
import * as T from 'three';
import {M4,put,box,at} from '../world/kit.js';
import {chunk} from '../world/blocks.js';
import {mkVar,place} from '../world/instancing.js';
import {obbs} from '../world/solids.js';
import {H,L1,WALL} from './land.js';
import {ST1,ST2,steps} from './kit.js';
import {rails} from './city.js';

const W=WALL.walk,END=1.3;
/* x and z of every tower. gate: a gate 16 long. arch: open arches from here to the next. stair: steps on the city side on the way to the next one */
const N=[[254,-238,{stair:1}],[259,-306,{gate:1}],[272,-338],[270,-374,{stair:1}],[270,-414],[270,-453],[267,-492],[257,-530],[240,-566],[221,-600],[196,-634],[166,-668],[130,-712,{end:1}]];
const NORTH=[N,N.map(([x,z,o])=>[-x-(o?.gate?5.5:0),z,o])];
const SOUTH=[[[245.5,-134],[245.5,-98],[245.5,-62,{gate:1}],[228,-29],[198,-4],[164,16],[130,34,{stair:1}],[99,54],[98,80],[97,103]],
 [[-245.5,-134],[-245.5,-98],[-245.5,-62,{gate:1}],[-222,-49],[-184,-25],[-148,1],[-122,24],[-97,48],[-93,80],[-84,104]]];
/* ground under a strip: lowest and highest */
const under=(x,z,ux,uz,hl,hw)=>{let lo=1e9,hi=-1e9;for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){const h=H(x+ux*hl*i/2-uz*hw*j,z+uz*hl*i/2+ux*hw*j);lo=min(lo,h);hi=max(hi,h)}return[lo,hi]};
/* a direction turned so that the front looks out of the city */
const face=(x,z,dx,dz)=>{let a=atan2(-dz,dx);if(sin(a)*x+cos(a)*(z+300)<0)a+=PI;return a};

export const ARMS=[],LINE=[],STEPS=[];                                      /* straight pieces, for naming the place and for checks */
export const onWall=(x,y,z)=>LINE.some(l=>{const u=(x-l.x)*l.ux+(z-l.z)*l.uz,v=(z-l.z)*l.ux-(x-l.x)*l.uz;return abs(u)<l.h+5&&abs(v)<4.6&&y>l.y+u*l.k+W-1.5});

/* v: the designs made in walls.js. */
export const longWall=(v,fire)=>{
 const FND=mkVar(()=>box(ST2,2,0,-.5,0,1,1,1),null,2600,2600);
 const pillar=(x,z,ry,top,k,len,deep,lo)=>{const h=top-lo+1.5;if(h<=0)return;const m=new T.Matrix4().makeBasis(V(cos(ry)*len,k*len,-sin(ry)*len),V(0,h,0),V(sin(ry)*deep,0,cos(ry)*deep)).setPosition(x,top,z);FND.list.push({x,y:top,z,s:max(len,h)*.6,m})};
 const arm=(list,s)=>{
  const P=[{x:s*245.5,z:WALL.z,y:L1,fix:1,ax:0,az:list[0][1]<WALL.z?-1:1,half:4.5},...list.map(([x,z,o={}])=>({x,z,...o,half:o.gate?8:o.end?4.5*END:4.5}))];
  P.forEach((p,i)=>{if(!i)return;const a=P[i-1],b=P[i+1]??p,q=[p.x-a.x,p.z-a.z],r=[b.x-p.x,b.z-p.z],l=hypot(...q)||1,m=hypot(...r)||1;let dx=q[0]/l+(b===p?0:r[0]/m),dz=q[1]/l+(b===p?0:r[1]/m);if(p.gate){dx=0;dz=Math.sign(dz)}const n=hypot(dx,dz);p.ax=dx/n;p.az=dz/n;p.y=p.gate?H(p.x-s*5,p.z):under(p.x,p.z,p.ax,p.az,4,4)[1]-.4;p.fix=p.gate});
  const S=[];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],A=[a.x+a.ax*(a.half-.7),a.z+a.az*(a.half-.7)],B=[b.x-b.ax*(b.half-.7),b.z-b.az*(b.half-.7)],L=hypot(B[0]-A[0],B[1]-A[1]);S.push({a,b,A,B,L,ux:(B[0]-A[0])/L,uz:(B[1]-A[1])/L})}
  /* lift towers until the wall clears the ground and no slope is too steep to walk */
  for(let r=0;r<60;r++)for(const g of S){const{a,b,A,L}=g;let need=0,at=.5;for(let i=0;i<=8;i++){const t=i/8,x=A[0]+g.ux*L*t,z=A[1]+g.uz*L*t,e=under(x,z,g.ux,g.uz,1,3)[1]-3.6-mix(a.y,b.y,t);if(e>need){need=e;at=t}}
   if(need>.05){if(!a.fix&&(at<.6||b.fix))a.y+=need*.6;if(!b.fix&&(at>.4||a.fix))b.y+=need*.6}
   const d=b.y-a.y,m=L*.33;if(abs(d)>m){const lowA=d>0,q=lowA?a:b;if(!q.fix)q.y+=abs(d)-m;else(lowA?b:a).y-=abs(d)-m}}
  P.forEach((p,i)=>{if(!i)return;const ry=face(p.x,p.z,p.ax,p.az),[lo]=under(p.x,p.z,p.ax,p.az,p.half,4.5);p.ry=ry;
   if(p.gate){place(v.SG,p.x,p.y,p.z,ry,1);for(const e of[-1,1])pillar(p.x+p.ax*6.05*e,p.z+p.az*6.05*e,ry,p.y-6,0,3.9,6.9,lo);obbs.push({x:p.x,z:p.z,c:cos(ry),s:sin(ry),hx:9,hz:6,top:90,bot:-99,R:11,hard:0});return}
   const k=p.end?END:1,y=p.y+W-W*k;place(v.TW,p.x,y,p.z,ry,k);pillar(p.x,p.z,ry,y-6,0,10*k,10*k,lo);fire(p.x,y,p.z,k);obbs.push({x:p.x,z:p.z,c:cos(ry),s:sin(ry),hx:6*k,hz:6.5*k,top:90,bot:-99,R:9*k,hard:0})});
  for(const g of S){const{a,b,A,L,ux,uz}=g,arch=a===P[0]&&list[0][1]>WALL.z,n=max(1,Math.round(L/(arch?16:8))),w=L/n,mx=A[0]+ux*L/2,mz=A[1]+uz*L/2,ry=face(mx,mz,ux,uz),dir=cos(ry)*ux-sin(ry)*uz>0?1:-1,k=(b.y-a.y)/L*dir,my=(a.y+b.y)/2,c=cos(ry),sn=sin(ry),sc=w/(arch?16:8);
   LINE.push({x:mx,z:mz,ux:c,uz:-sn,h:L/2,y:my,k});
   const wx=(u,d=0)=>mx+u*c+d*sn,wz=(u,d=0)=>mz-u*sn+d*c,wy=u=>my+k*u;
   obbs.push({x:wx(0,-1.5),z:wz(0,-1.5),c,s:sn,hx:L/2,hz:8,top:90,bot:-99,R:hypot(L/2,8),hard:0});
   for(let i=0;i<n;i++){const u=-L/2+(i+.5)*w,x=wx(u),z=wz(u),y=wy(u),st=a.stair&&i===0,m=new T.Matrix4().makeBasis(V(c*sc,k*sc,-sn*sc),V(0,1,0),V(sn,0,c)).setPosition(x,y,z);
    (arch?v.SG:st?v.BP:i%2?v.B2:v.B3).list.push({x,y:y+4,z,s:1,m});const q=under(x,z,ux,uz,w/2,3.4)[0];
    if(arch)for(const e of[-1,1])pillar(wx(u+e*6.05*sc),wz(u+e*6.05*sc),ry,wy(u+e*6.05*sc)-6,k,3.9*sc,6.9,-3);else pillar(x,z,ry,y-6,k,w+.02,6.9,q);
    /* steps on the city side */
    if(st){const top=y+W+.04,X0=u+3.4;let nS=40;for(let r=0;r<4;r++)nS=Math.ceil((top-H(wx(X0+nS*.5,-4.6),wz(X0+nS*.5,-4.6)))/.3125);const yf=top-nS*.3125,X1=X0+nS*.5,zz=-4.6;
     chunk(()=>{at(x,0,z,ry,()=>{at(X1-u,yf,zz,PI/2,()=>steps(0,0,0,2.5,nS,{rise:.3125,run:.5,deep:1.8}));box(ST1,2,0,top-(top-q+3)/2,zz,6.8,top-q+2.9,2.5);put(new T.BoxGeometry(6.8,.1,2.6),ST1,11,M4(0,top,zz))})},420);
     STEPS.push([[wx(X1+1.5,zz),wz(X1+1.5,zz)],[wx(X0+2,zz),wz(X0+2,zz)],[wx(u,zz),wz(u,zz)],[wx(u),wz(u)]]);
     const R=(u0,y0,d0,u1,y1,d1)=>rails(wx(u0,d0),y0,wz(u0,d0),wx(u1,d1),y1,wz(u1,d1)),d=zz-1.2;R(X1,yf+.2,d,X0,top,d);R(X0,top,d,u-3.4,top,d);R(u-3.4,top,d,u-3.4,top,zz+1.2)}}}
  ARMS.push(P)};
 [1,-1].forEach((s,i)=>{arm(NORTH[i],s);arm(SOUTH[i],s)})};
