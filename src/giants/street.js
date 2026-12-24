/* The Drowned Street: a canal between ruined houses of the giants, with the heads of kings standing in the water */
import {hero} from '../world/hero.js';
import {swell} from './water.js';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,floor,atan2,mix,ss,rnd,rr,pick,calm} from '../world/palette.js';
import {S,U,mat,inkM} from '../world/ink.js';
import {inkShell} from '../world/kit.js';
import {buildGeo} from '../world/instancing.js';
import {chunk} from '../world/blocks.js';
import {STREET,QUAY,QW,PASS,H,COURT} from './land.js';
import {T,V,C,M4,put,box,cyl,lathe,at,soft,W1,W2,W3,CV,DK,FL,WOOD,BLOCK,CARVE,COLUMN,RUNE,jag,arch,cut,ruin,voussoir,shaft,column,drum,steps,bow,leaning,drapes,drape,creeper,rubble,pebble,heap,bush,pine,oak,tuft} from './kit.js';

const B=17,X0=STREET.hw+QW;/* width of one bay, and where the house fronts stand */
export const HEADS=[['headA',-39,262,.62],['headB',40,206,-.66],['headC',-40,146,.74],['headA',39,84,-.60],['headB',-39,18,.68],['headC',40,-38,-.72],['headA',-41,-96,.7],['headB',43,300,-.5]];
export const heads=()=>{HEADS.forEach(([n,x,z,ry],i)=>{const tilt=[[.10,.10],[-.06,-.12],[.05,.16],[.14,-.06],[-.05,.2],[.08,-.16],[.12,.05],[.02,-.2]][i],s=[12.6,12,12.4,13,12,12.6,11.6,10.6][i],y=[9,7,6,8,3,7,5,2][i];leaning(n,x,y,z,s,ry,tilt[0],tilt[1],330,i>4);U.heads.value[i].set(x,y,z,s)})};
/* one side of the street, five bays at a time. s: side, i0: first bay */
const RISE=[118,132,96,74,61,88,124,140,140,104,58,38,52,96,131,120,120,70,44,92,136,128,84,46,64,100,30];
const front=(s,i0,i1)=>at(s*(X0+5),0,0,-s*PI/2,()=>{/* here x runs along the street and +z looks at the water */
 const z2u=z=>s*z,zi=i=>STREET.z0-i*B,out=[],holes=[],R=i=>RISE[(i+(s>0?9:0))%27];const U0=min(z2u(zi(i0)),z2u(zi(i1))),U1=max(z2u(zi(i0)),z2u(zi(i1)));const bay=u=>{const z=s*u;return min(i1-1,max(i0,floor((STREET.z0-z)/B)))};
 for(let i=i0;i<i1;i++){const u=z2u((zi(i)+zi(i+1))/2),h=R(i),open=PASS.some(p=>abs(p-(zi(i)+zi(i+1))/2)<B*.55);
  if(open)holes.push(arch(u,-6,11.4,34,.3));else if(i%3===1&&h>50)holes.push(arch(u,-6,9,28,.3));else{const a=arch(u,QUAY,9,20,.3);cut(a,[],1,DK,BLOCK,M4(0,0,5.1))}
  if(!open)voussoir(u,i%3===1&&h>50?0:QUAY,i%3===1&&h>50?9:9,i%3===1&&h>50?22:20,2.4,5.6,W3,.3,1.7);
  if(h>84){holes.push(arch(u,48,9.6,16,.3));voussoir(u,48,9.6,16,2,5.4,W3,.3,1.5)}
  if(h>114)for(const k of[-1,1]){holes.push(arch(u+k*3.6,84,5,14,.3,7))}
  /* ledges and the pillars between the bays */
  for(const y of[43,79])if(h>y+4&&rnd()<.9){box(W3,CARVE,u,y,6,B+.02,2.6,4.4);if(rnd()<.8)drapes(u-7,u+7,y-1,8.2,2,rr(1,1.7))}
  const e=z2u(zi(i)),hh=min(h,i>0?R(i-1):h);box(W2,BLOCK,e,(hh-5)/2-3,6,3.6,hh+1,4.4);for(const y of[41,77])if(hh>y+6)box(W3,CARVE,e,y,6.4,5,3,5.4);
  if(h>30)drapes(u-7,u+7,h-rr(1,3),5.4,2,rr(1.4,2.3));if(rnd()<.6)creeper(u+rr(-6,6),rr(26,h),6,rr(1.2,2.2));
  /* something of the house behind is still there */
  if(h>90&&i%2)box(W2,BLOCK,u,(h-20)/2,-12,3.4,h-20,16)}
 ruin(U0,U1,-14,u=>R(bay(u))+1,4,holes,10,W1)});
/* a bow across the water at z. gap: angles where it has fallen in, or none */
const span=(z,y,up,gap,t=13)=>chunk(()=>at(0,y,z,0,()=>{const R=X0+2;if(!gap)bow(0,0,R,9,t,0,PI,up,W1);else{bow(0,0,R,9,t,0,gap[0],up,W1);bow(0,0,R,9,t,gap[1],PI,up,W1)}
 for(const s of[-1,1])box(W2,BLOCK,s*(R+5),-y/2-6,0,14,y+12,t+5);for(let i=0;i<11;i++){const a=mix(.35,PI-.35,i/10);if(gap&&a>gap[0]&&a<gap[1])continue;for(const f of[1,-1])if(rnd()<.8)(rnd()<.4?creeper:drape)(cos(a)*(R+1),sin(a)*(R*up+1),f*(t/2+.8),rr(1.3,2.6),f>0?0:PI)}}),900);
export const street=()=>{for(const s of[-1,1])for(let i=0;i<27;i+=5)chunk(()=>front(s,i,min(27,i+5)),900);
 span(236,66,.72);span(122,58,.86,[1.05,2.35],15);span(-4,64,.66);span(-86,54,.8,[1.5,2.9],12);
 /* the quays: slabs, some of them sunk */
 for(const s of[-1,1])for(let k=0;k<3;k++)chunk(()=>{for(let z=STREET.z0-k*152;z>STREET.z0-(k+1)*152&&z>-126;z-=9.5){const d=rnd()<.13?rr(.8,2):0;box(rnd()<.5?FL:W2,CARVE,s*(STREET.hw+QW/2),-6-d,z-4.75,QW+.4,18.1,9.42);if(!d)box(W3,CARVE,s*(STREET.hw+.6),QUAY+.32,z-4.75,1.5,.5,9.3);if(rnd()<.12)put(new T.TorusGeometry(1.1,.28,6,14),'#6f7766',CARVE,M4(s*(STREET.hw-.3),.9,z-4,[1,1,1],[0,PI/2,0]))}},500);
 /* stairs from the gate court down to the water, with the giants' steps at the sides */
 chunk(()=>{at(0,QUAY-.02,330,PI,()=>steps(108,52,.404,.693,FL));box(FL,CARVE,0,23.47,369.1,108,1.06,6.1);for(const s of[-1,1]){for(let i=0;i<7;i++)box(i%2?W1:W2,BLOCK,s*63,QUAY+i*3-6,333+i*5.1,16,15,5.3);box(W2,BLOCK,s*63,20,374,18,16,14);box(W3,CARVE,s*63,28.6,374,20,2,16);at(s*63,29.5,374,0,()=>cut([[-3.6,0],[-2.4,30],[0,35],[2.4,30],[3.6,0]],[],6,W1,CARVE))}
  /* the landing along the water, and a jetty for the boat */
  for(let i=0;i<13;i++)box(i%2?FL:W2,CARVE,-60+i*10,-6,328.2,9.9,18.1,5.4);
  for(let i=0;i<12;i++)box(i%4?WOOD:'#7d674c',3,10.4,2.92-i*.17,325.2-i*1.25,3.4,.22,1.16,rr(-.05,.05),.13);for(let i=0;i<4;i++)for(const x of[8.8,12])cyl('#5b4936',3,x,.6-i*.3,324.6-i*4.4,.16,.2,6-i*.5,6)},600);
 /* paths up to the city through the two open arches */
 for(const p of PASS)for(const s of[-1,1])chunk(()=>at(s*(X0+2),QUAY,p,-s*PI/2,()=>{steps(12,62,.402,.70,FL)}),420);
 /* what has fallen into the water and onto the quays */
 for(let i=0;i<34;i++){const s=pick([-1,1]),z=rr(-110,318);if(PASS.some(p=>abs(p-z)<14))continue;rubble(s*(X0-rr(0,7)),QUAY+.8,z,rr(.4,1.1))}
 for(const[x,z]of[[-52,226],[54,150],[-55,86],[52,30],[-24,-112],[30,-104],[56,250],[-54,300]])heap(()=>-6,x,z,13,8,1.7,5);
 for(let i=0;i<40;i++){const s=pick([-1,1]);bush(s*(X0-rr(.5,3)),QUAY,rr(-120,320),rr(.6,1.5))}for(let i=0;i<7;i++){const s=i%2?1:-1,z=300-i*62;(i%3?pine:oak)(s*(X0-4),QUAY,z+rr(-9,9),rr(.7,1))}};

/* ---------------- the boat. Step aboard, sit down, and it carries you to the hand of the king ---------------- */
export const BOAT={x:6.6,z:311,a:0,v:0,sv:0,t:0,on:false,face:0,flip:0,spin:0,rest:0,dip:0,dv:0,heel:0,hv:0,pitch:0,pv:0};let boat;
const PATH=[[6.9,311],[3,290],[0,240],[-3,180],[2,110],[-2,40],[1,-30],[0,-100],[-26,-140],[-66,-160],[-99.4,-172.6]];
const LEN=[0];for(let i=1;i<PATH.length;i++)LEN.push(LEN[i-1]+hypot(PATH[i][0]-PATH[i-1][0],PATH[i][1]-PATH[i-1][1]));const cv=new T.CatmullRomCurve3(PATH.map(([x,z])=>V(x,0,z)));const FULL=LEN.at(-1);
const hull=()=>{const N=16,prof=(t)=>{const w=1.55*Math.pow(max(0,sin(PI*min(1,max(0,t)))),.6),k=-.55+1.25*abs(t-.5)**2.4*4.6,g=.62+1.7*abs(t-.5)**2.6*4;return[w,k,g]};const g=[],q=(a,b,c,d)=>g.push(...a,...b,...c,...a,...c,...d);const P0=(t,j,o)=>{const[w,k,e]=prof(t),z=(t-.5)*8.4,u=j/4,x=w*Math.sin(u*PI/2)*(1-o),y=mix(k,e,1-Math.cos(u*PI/2));return[x,y+o*.5,z]};
 for(let i=0;i<N;i++)for(let j=0;j<4;j++)for(const s of[1,-1]){const m=([x,y,z])=>[x*s,y,z],a=m(P0(i/N,j,0)),b=m(P0((i+1)/N,j,0)),c=m(P0((i+1)/N,j+1,0)),d=m(P0(i/N,j+1,0));s>0?q(a,d,c,b):q(a,b,c,d)}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(g,3));G.setAttribute('uv',new T.Float32BufferAttribute(new Array(g.length/3*2).fill(0),2));G.computeVertexNormals();put(G,'#6b4d33',3);
 /* floor boards, as wide as the hull is at their height */
 const beam=(z,y,e2=.42)=>{let m=9;for(const d of[-e2,0,e2]){const[w,k,e]=prof((z+d)/8.4+.5),f=max(0,min(1,(y-k)/(e-k)));m=min(m,w*Math.sqrt(1-(1-f)**2))}return max(.3,m*2-.05)};
 for(let i=-9;i<=9;i++)box(i%2?'#8a6a48':'#7c5e40',3,0,.22,i*.43,beam(i*.43,.17,.2)-.02,.09,.42);for(const z of[-1.7,1.5])box('#5c432d',3,0,.72,z,beam(z,.62),.12,.5);
 for(const s of[-1,1]){const p=[];for(let i=0;i<=10;i++){const t=.04+i/10*.92,[w,,e]=prof(t);p.push(V(s*w,e+.02,(t-.5)*8.4))}put(new T.TubeGeometry(new T.CatmullRomCurve3(p),14,.09,5),'#4a3524',3)}
 put(new T.CylinderGeometry(.06,.08,2.9,6),'#4a3524',3,M4(0,2,-3.5));put(new T.CylinderGeometry(.04,.05,1,5).rotateX(PI/2),'#4a3524',3,M4(0,3.4,-3.1));put(lathe([[0,.34],[.2,.26],[.24,.1],[.24,-.24],[.16,-.34],[0,-.36]],8),'#ffca5a',5,M4(0,2.9,-2.7));box('#3f2f20',0,0,3.3,-2.7,.4,.08,.4);
 for(const s of[-1,1])put(new T.CylinderGeometry(.05,.05,4.4,5).rotateZ(PI/2-.25*s),'#8a6a48',3,M4(s*2.1,.8,.2,[1,1,1],[0,s*.3,0]))};
export const makeBoat=()=>{const[g,h]=buildGeo(hull),u=g.attributes.uv,k=g.attributes.kind;for(let i=0;i<k.count;i++)if(k.getX(i)===5)u.setXY(i,.25,.25);boat=new T.Group();const m=new T.Mesh(g,mat),i=new T.Mesh(h,inkM);m.castShadow=m.receiveShadow=true;boat.add(m,i);S.add(boat)};
export const boatAt=()=>boat?.position;
/* the deck under the player, when the boat is there */
const local=(x,z)=>{const dx=x-boat.position.x,dz=z-boat.position.z,c=cos(boat.rotation.y),s=sin(boat.rotation.y);return[dx*c-dz*s,dx*s+dz*c]};
export const deck=(x,z,y)=>{if(!boat)return -999;const[u,v]=local(x,z);return abs(u)<1.3&&abs(v)<4.3&&y>boat.position.y-.9?boat.position.y+.27:-999};
export const moveBoat=dt=>{if(!boat)return;const b=BOAT,o=boat.position,aboard=P.gr&&!P.swim&&(P.sit?.boat||deck(P.x,P.z,P.y)>P.y-.5);
 if(aboard&&!b.on){b.on=true;b.dir=b.t<.5?1:-1;b.dip-=.35+.05*min(12,P.imp||0);b.heel-=.16*local(P.x,P.z)[0];if(!P.sit)takeSeat()}else if(!aboard){
  /* from the water he climbs in over the side */
  if(P.swim&&P.gr&&!P.sit&&!P.edge&&!P.climb&&(b.rest-=dt)<0){const[u,v]=local(P.x,P.z);if(abs(u)<1.9&&abs(v)<3.4){b.on=true;b.dir=b.t<.5?1:-1;b.heel+=u>0?-.14:.14;b.rest=1.5;takeSeat(1);return}}
  if(b.on)b.dip+=.2;b.on=false}
 const far=!aboard&&hypot(P.x-o.x,P.z-o.z)>90,end=b.dir>0?1:0;let want=aboard&&(!P.sit||P.sit.step!=='go')&&abs(b.t-end)>1e-4?b.dir*7.6:0;
 /* left behind, it drifts to the end that is nearer to the traveller */
 if(far){const g=P.z>60?0:1;want=abs(b.t-g)>1e-3?(g>b.t?1:-1)*14:0}
 /* it swings round so that the bow always leads */
 const face=want<0?PI:want>0?0:b.face,gap=face-b.flip;b.face=face;b.spin+=(max(-.9,min(.9,gap*1.4))-b.spin)*min(1,dt*1.6);b.flip+=b.spin*dt;if(abs(gap)>.5)want*=.12;
 const left=(want>0?1-b.t:b.t)*FULL,v0=b.v;if(want)want*=min(1,max(.05,left/26));b.v+=(want-b.v)*min(1,dt*(want?.55:.8));
 const ox=o.x,oy=o.y,oz=o.z,oa=boat.rotation.y;b.t=min(1,max(0,b.t+b.v*dt/FULL));const p=cv.getPointAt(b.t),q=cv.getTangentAt(b.t),a=atan2(q.x,q.z)+PI+b.flip,da0=atan2(sin(a-oa),cos(a-oa)),fx=-sin(a),fz=-cos(a);
 /* it floats: springs for the dip, the roll and the pitch. Turning leans it out, speeding up lifts the bow */
 const s=k=>swell(p.x+fx*k,p.z+fz*k),r=k=>swell(p.x-fz*k,p.z+fx*k),acc=(b.v-v0)/max(dt,.001)*(b.flip>PI/2?-1:1),turnV=da0/max(dt,.001);
 b.dv+=(-26*b.dip-3.2*b.dv)*dt;b.dip+=b.dv*dt;b.hv+=(-15*(b.heel-turnV*.35+(r(-1.5)-r(1.5))*.4)-1.9*b.hv)*dt;b.heel+=b.hv*dt;b.pv+=(-13*(b.pitch-acc*.022-(s(3.5)-s(-3.5))*.2)-2.2*b.pv)*dt;b.pitch+=b.pv*dt;b.heel=max(-.2,min(.2,b.heel));b.pitch=max(-.12,min(.12,b.pitch));
 const y=swell(p.x,p.z)+max(-.3,min(.15,b.dip*.5));o.set(p.x,calm?0:y,p.z);boat.rotation.set(calm?0:b.pitch,a,calm?0:b.heel);b.x=p.x;b.z=p.z;b.a=a;b.sv=b.v*(b.flip>PI/2?-1:1);
 if(aboard){const da=a-oa,c=cos(da),n=sin(da),go=(X,Z)=>{const dx=X-ox,dz=Z-oz;return[o.x+dx*c+dz*n,o.z-dx*n+dz*c]},S=P.sit,dy=o.y-oy;[P.x,P.z]=go(P.x,P.z);P.a+=da;
  if(S?.boat){[S.fx,S.fz]=go(S.fx,S.fz);[S.x0,S.z0]=go(S.x0,S.z0);S.y+=dy;S.y0+=dy;S.fy+=dy;S.a+=da;S.a0+=da;P.y+=dy;ST.yaw+=da}else P.y=o.y+.27;
  hero.position.set(P.x,P.y,P.z);hero.rotation.y=P.a}};
/* whoever steps aboard sits down on the rear bench, with his face to the bow */
const takeSeat=wet=>{const o=boat.position,a=boat.rotation.y,w=(u,v)=>[o.x+u*cos(a)+v*sin(a),o.z-u*sin(a)+v*cos(a)],[x,z]=w(0,1.41),[fx,fz]=w(0,.927),A=a+PI,h=o.y+.78;P.act=P.turn=P.roll=null;P.v=0;
 P.sit={boat:true,wait:true,x,z,y:h-.498,a:A,fx,fz,fy:o.y+.27,seat:h,step:'go',t:0,x0:P.x,y0:P.y,z0:P.z,a0:P.a,len:wet?.9:max(.3,hypot(fx-P.x,fz-P.z)/1.9)};P.vy=0};
