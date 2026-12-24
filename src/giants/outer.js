/* The outer city: a second wall six hundred metres high, and between it and the gorge a town of block houses, temples and broken towers.
   Everything here is one of a few designs placed many times, each with a plain version for far away, so thousands of houses cost little */
import {PI,sin,cos,abs,min,max,hypot,floor,atan2,mix,ss,rnd,rr,pick} from '../world/palette.js';
import {ST} from '../world/state.js';
import {cam} from '../world/ink.js';
import {chunk} from '../world/blocks.js';
import {flock,plant} from '../forest/flock.js';
import {OUTER,oring,ROWS,oval,AVENUES,HILLS,TOWER,LEDGE,RING,H,canal,across,beyond,out,paved,WIDE,SPOKES,CANAL} from './land.js';
import {T,V,C,M4,put,box,lathe,at,W1,W2,W3,CV,DK,BLOCK,CARVE,COLUMN,CLIFF,jag,arch,cut,ruin,bow,carve,voussoir,column,drapes,FL,pine,oak,bush,rubble,pebble,stoneTint} from './kit.js';

/* a block that grows narrower: from half sizes a, b at y0 to c, d at y1 */
export const taper=(c,k,y0,y1,a,b,e,d,x=0,z=0)=>{const q=[[-1,-1],[1,-1],[1,1],[-1,1]],o=[];for(let i=0;i<4;i++){const[u,v]=q[i],[s,t]=q[(i+1)%4],A=[x+u*a,y0,z+v*b],B=[x+s*a,y0,z+t*b],E=[x+u*e,y1,z+v*d],F=[x+s*e,y1,z+t*d];o.push(...B,...A,...E,...B,...E,...F)}o.push(x-e,y1,z+d,x+e,y1,z+d,x+e,y1,z-d,x-e,y1,z+d,x+e,y1,z-d,x-e,y1,z-d);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(o.length/3*2).fill(0),2));g.computeVertexNormals();put(g,c,k)};
/* a dark blind opening with a stone frame, on a wall that faces +z at depth z */
export const blind=(x,y,w,h,z,b=2.4,p=.35,n=7,deep=1.2)=>{cut(arch(x,y,w,h,p,n),[],deep,DK,BLOCK,M4(0,0,z));cut([...arch(x,y,w,h,p,n),...arch(x,y,w+b*2,h,p,n).reverse()],[],deep*2.6,W3,CARVE,M4(0,0,z))};
/* the same seen from far away: one dark sheet */
export const dark=(x,y,w,h,z)=>{const o=ST.noInk;ST.noInk=true;put(new T.PlaneGeometry(w,h),DK,BLOCK,M4(x,y+h/2,z+.5));ST.noInk=o};
const sides=f=>{for(let i=0;i<4;i++)at(0,0,0,i*PI/2,()=>f(i))};

/* ---------------- the second wall ---------------- */
const SEG=64,LEN=(()=>{let l=0,p=oring(0);for(let i=1;i<=2000;i++){const q=oring(i/2000*2*PI);l+=hypot(q.x-p.x,q.z-p.z);p=q}return l/SEG})();
/* stands between two towers. +z looks into the city. kind: 0 whole, 1 its top has crumbled, 2 broken low, 3 the great breach */
const COURSE=[[-30,150,68],[150,330,62],[330,500,56],[500,600,50]];
const sky=[null,x=>520+50*sin(x*.021+1)-90*ss(-20,110,x),x=>120+330*ss(30,130,abs(x+18))+30*sin(x*.05),x=>abs(x)<80?500:530+34*sin(x*.31)+20*ss(96,140,abs(x))];
const stretch=(kind,lo)=>()=>{const w=LEN/2+2,f=sky[kind];
 for(const[i,[y0,y1,d]]of COURSE.entries()){
  if(!f){box(W1,BLOCK,0,(y0+y1)/2,0,w*2,y1-y0,d*2);for(const s of[1,-1])box(W3,CARVE,0,y1-3,s*d,w*2,lo?9:7,9);continue}
  /* the breach: level and whole up to its floor, two torn stumps above it */
  if(kind===3&&y1<=500){box(W1,BLOCK,0,(y0+y1)/2,0,w*2,y1-y0,d*2);for(const s of[1,-1])box(W3,CARVE,0,y1-4,s*d,w*2,lo?9:7,9);if(y1===500)box(FL,CARVE,0,500.1,0,168,.6,d*2+9);continue}
  if(kind===3){for(const s of[-1,1]){const o=jag(84,w,x=>f(x),6,lo?44:19).map(([x,y])=>[x*s,min(y1,max(y0+4,y))]);if(s<0)o.reverse();cut(s>0?[[84,y0],...o,[w,y0]]:[[-w,y0],...o,[-84,y0]],[],d*2,W1,BLOCK)}continue}
  /* broken: the course is a sheet of stone with a torn edge */
  const st=lo?44:19,o=jag(-w,w,f,lo?6:22,st).map(([x,y])=>[x,min(y1,max(y0,y))]);if(!o.some(p=>p[1]>y0+2))continue;cut([[-w,y0],...o,[w,y0]],[],d*2,W1,BLOCK);if(lo)continue;
  let a=null;for(let x=-w;x<=w;x+=14){const on=f(x)>y1+14;if(on&&a===null)a=x;if((!on||x+14>w)&&a!==null){for(const s of[1,-1])box(W3,CARVE,(a+x)/2,y1-3,s*d,x-a,7,9);a=null}}}
 const whole=!f;
 if(whole)for(let i=0;i<9;i++){box(W1,BLOCK,-w+w*2*(i+.5)/9,612,42,w*2/9*.6,26,14);if(!lo||i%2)box(W1,BLOCK,-w+w*2*(i+.5)/9,612,-42,w*2/9*.6,26,14)}
 /* tall blind arches in the lower courses */
 for(const[x,y,a,h]of[[-72,8,44,86],[0,8,44,86],[72,8,44,86],[-48,176,30,96],[48,176,30,96],[-72,356,24,80],[0,356,24,80],[72,356,24,80]]){if(f&&min(f(x-a),f(x+a),f(x))<y+h+40)continue;const d=COURSE.find(c=>y<c[1])[2];for(const s of lo?[1]:[1,-1])at(0,0,0,s>0?0:PI,()=>lo?dark(x,y,a*.92,h+a*.35,d):blind(x,y,a,h,d,5,.35,9,3))}
 if(!lo)for(const x of[-110,-36,36,110])for(const s of[1,-1]){if(f&&f(x)<340)continue;box(W2,BLOCK,x,160,s*66,15,320,12);box(W3,CARVE,x,322,s*66,19,8,17)}
 /* the tower at its left end, with a wide flaring foot */
 const X=-LEN/2,h=kind===0?660:kind===1?590:kind===2?430:578,t=(y0,y1,a,b,c,d)=>taper(W1,BLOCK,y0,y1,a,b,c,d,X);
 if(lo){t(-30,60,88,142,62,110);t(60,h,62,110,44,84);if(kind===0)box(W3,CARVE,X,h-18,0,104,20,184)}
 else{t(-30,34,92,148,74,124);t(34,96,74,124,58,104);t(96,170,58,104,50,94);box(W3,CARVE,X,172,0,110,8,198);t(176,h-(kind?0:90),49,92,44,84);
  if(kind===0){box(W3,CARVE,X,h-86,0,100,10,180);t(h-81,h,47,88,47,88);box(W3,CARVE,X,h+3,0,104,8,186);for(const s of[1,-1])for(const u of[-36,-12,12,36])box(W1,BLOCK,X+u,h+17,s*80,14,22,16)}
  else for(let i=0;i<4;i++)for(let j=0;j<4;j++)box(W1,BLOCK,X-33+i*22,h+rr(-8,22),-63+j*42,22,rr(30,60),42);
  for(const s of[1,-1])at(X,0,0,s>0?0:PI,()=>{blind(0,210,34,min(190,h-330),89,6,.4,11,5);if(h>560){blind(-18,h-74,15,34,86,3,.4,7,3);blind(18,h-74,15,34,86,3,.4,7,3)}blind(0,100,20,34,100,3,.3,7,6)})}};
const BREAK={0:3,57:2,56:2,58:1,8:1,13:1,20:2,21:1,27:1,35:1,41:1,42:2,48:1,52:1,3:1};
/* seen only from places where nothing stands in between */
const inOld=()=>out(cam.position.x,cam.position.z)<-8&&cam.position.y<88,below=()=>cam.position.y<-46&&across(cam.position.x,cam.position.z)<WIDE;
export const openSky=()=>!inOld()&&!below();
export const outerWall=()=>{const v=[0,1,2,3].map(k=>flock(stretch(k,0),stretch(k,1),760,12000,{ink:1500,r:330,shade:0}));
 /* equal steps along the ellipse, the breach right in the south */
 const M=8000,at0=[];let l=0,p=oring(-PI/SEG*1.0),k=0;const L=[0];for(let i=1;i<=M;i++){const q=oring(i/M*2*PI),r=oring((i-1)/M*2*PI);L.push(L[i-1]+hypot(q.x-r.x,q.z-r.z))}
 const ang=s=>{s=(s%L[M]+L[M])%L[M];let a=0,b=M;while(b-a>1){const m=(a+b)>>1;L[m]<s?a=m:b=m}return b/M*2*PI};
 for(let i=0;i<SEG;i++){const s=i*LEN,a=oring(ang(s-LEN/2)),b=oring(ang(s+LEN/2)),x=(a.x+b.x)/2,z=(a.z+b.z)/2,ry=atan2(-(b.z-a.z),b.x-a.x)+PI;plant(v[BREAK[i]??0],x,0,z,ry,1,pick(['#ffffff','#f2f1e4','#e8eadb']));
  const n=oring(ang(s));if(BREAK[i]===2)for(let j=0;j<26;j++){const e=rr(-120,120),o=-rr(60,190);boulder(n.x+n.nx*o-n.nz*e,n.z+n.nz*o+n.nx*e,rr(7,20))}}
 /* the breach itself */
 for(let i=0;i<40;i++){const s=pick([-1,1]),x=s*rr(74,230),z=rr(2620,2840);boulder(x,z,rr(6,18))}for(let i=0;i<26;i++){const s=pick([-1,1]);boulder(s*rr(34,120),rr(2440,2700),rr(3,8))}};
/* ---------------- the breach, where one arrives, and the long way down ---------------- */
/* a paved path that hangs on the wall. s: metres along the wall from its middle, to the west */
const DOWN={s0:96,run:905};const angAt=s=>s/(OUTER.rx+0)*(1-.0);
export const down=s=>{const y=LEDGE.y-(s-DOWN.s0)/DOWN.run*(LEDGE.y-15),a=-angAt(s),o=mix(110,166,ss(190,50,y)),e=oring(a,-mix(60,o,ss(DOWN.s0-62,DOWN.s0-14,s)));return{x:e.x,z:e.z,y:min(LEDGE.y,y),nx:e.nx,nz:e.nz}};
const HW=9;
export const breach=()=>{const y=LEDGE.y,z=LEDGE.z;
 /* what still stands of the top of the wall: broken fronts with windows, on both sides of the view */
 for(const s of[-1,1])chunk(()=>at(s*60,y,z,s>0?-PI/2:PI/2,()=>{ruin(-50,46,-3,u=>(s>0?44:58)+18*sin(u*.09+s)-abs(u)*.3,7,[arch(-24,-2.9,15,24,.4,10),arch(6,6,10,18,.4,9),arch(30,6,10,14,.4,9)],9,W1);voussoir(-24,-3,15,24,10.6,0,W3,.4,2.6);for(const u of[6,30])voussoir(u,6,10,u<10?18:14,10.6,0,W3,.4,1.8);box(W3,CARVE,-2,2,0,96,4,11);drapes(-40,40,24,5,6,1.8);drapes(-40,40,24,-5,4,1.8,PI);for(let i=0;i<5;i++)box(W2,BLOCK,rr(-44,44),1.4,rr(8,18),rr(3,7),rr(2.6,4),rr(3,5),rnd()*3,.06,.05)}),900);
 chunk(()=>{at(0,y,z-44,0,()=>{for(const x of[-30,34])at(x,0,x<0?16:0,0,()=>column(4.4,52,x<0?0:22));for(let i=0;i<3;i++)box(W1,BLOCK,42+i*4,2.4,-8-i*2,7,5+i,6,rr(-.2,.2))});at(0,y,z+26,0,()=>{for(const s of[-1,1]){at(s*26,0,0,0,()=>column(4,46,s>0?30:0));box(W2,BLOCK,s*26,3,14,14,8,12)}})},900);
 for(let i=0;i<30;i++){const x=rr(-54,54),w=z+rr(-50,40);if(abs(x)<13)continue;const k=rnd();if(k<.35)rubble(x,y+.7,w,rr(.5,1.5));else if(k<.75)bush(x,y-.1,w,rr(.8,1.8));else if(abs(x)>30)pine(x,y-.3,w,rr(.9,1.5))}
 /* the way down, in stretches, on tall piers */
 const M=76,step=(DOWN.run+60)/M;for(let q=0;q<M;q+=19)chunk(()=>{const v=[],w=[],quad=(o,a,b,c,d)=>o.push(...a,...b,...c,...a,...c,...d);for(let i=q;i<q+19;i++){const A=down(DOWN.s0-60+i*step),B=down(DOWN.s0-60+(i+1)*step),P=(e,o,dy)=>[e.x+e.nx*o,e.y+dy,e.z+e.nz*o],n=.25;
   quad(v,P(A,-HW,n),P(B,-HW,n),P(B,HW,n),P(A,HW,n));quad(v,P(B,-HW,n-9),P(A,-HW,n-9),P(A,HW,n-9),P(B,HW,n-9));quad(v,P(A,-HW,n-9),P(B,-HW,n-9),P(B,-HW,n),P(A,-HW,n));quad(v,P(B,HW,n-9),P(A,HW,n-9),P(A,HW,n),P(B,HW,n));
   /* parapet on the open side, with gaps */if(i%6!==4){const K=(o,dy)=>[P(A,o,dy),P(B,o,dy)],[a,b]=K(-HW+.2,2.4),[c,d]=K(-HW+2.2,2.4),[e,f]=K(-HW+.2,0),[g,h]=K(-HW+2.2,0);quad(w,a,b,d,c);quad(w,e,f,b,a);quad(w,h,g,c,d);quad(w,f,h,d,b);quad(w,g,e,a,c)}
   if(i%4===1&&A.y<LEDGE.y-6){const G=H(A.x,A.z);at(A.x,0,A.z,atan2(A.nx,A.nz),()=>{taper(W1,BLOCK,G-20,A.y-8,11,14,6,9.6);box(W3,CARVE,0,A.y-11,0,16,4,22);for(let k=A.y-90;k>G+40;k-=110)box(W3,CARVE,0,k,0,20,4,26);if(A.y>120)box(W2,BLOCK,0,A.y-26,16,10,30,26,0,-.5)})}}
   for(const[o,c,k]of[[v,FL,CARVE],[w,W3,CARVE]]){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(o.length/3*2).fill(0),2));g.computeVertexNormals();put(g,c,k)}},900)};
/* stones as large as houses */
let BO=[];export const boulders=()=>{const chip=(w,h,d)=>()=>{const g=new T.BoxGeometry(w,h,d,2,2,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),e=(abs(x)>w*.49)+(abs(y)>h*.49)+(abs(z)>d*.49),q=sin(x*7.1+y*3.3+z*5.7)*.5+.5,f=e>2?1-.26*q:e>1?1-.10*q:1;p.setXYZ(i,x*f,y*f,z*f)}g.computeVertexNormals();put(g,'#a5a78f',BLOCK)};BO=[[2.6,1.7,2],[2,1.6,3.4],[1.7,2.3,1.6]].map(a=>flock(chip(...a),()=>box('#a5a78f',BLOCK,0,0,0,...a.map(v=>v*.92)),420,5000,{ink:900,r:1.8}))};
export const boulder=(x,z,s,y=H(x,z))=>plant(pick(BO),x,y+s*rr(.1,.6),z,rnd()*6,s,stoneTint(),rr(-.4,.4),s);

/* ---------------- houses ---------------- */
/* a face of a house: rows of windows and perhaps a door. w: width, z: how far out the wall is. lo: 0 near, 1 between, 2 far */
const front=(w,h,z,door,lo,y0=0)=>{const n=max(2,Math.round(w/13)),rows=max(1,floor((h-26)/22));if(lo===2){dark(0,y0+26,w*.62,(h-34)*.24,z);if(h>62)dark(0,y0+h*.62,w*.62,h*.14,z);return}
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const x=(i-(n-1)/2)*(w-8)/n,y=y0+24+j*22;if((i*7+j*5+Math.round(w))%6===5)continue;if(lo)dark(x,y,5.4,14,z);else{cut(arch(x,y,5,9,.3,5),[],1,DK,BLOCK,M4(0,0,z));box(W3,CARVE,x,y-.8,z+.7,7.4,1.5,2.2);if(j===0)box(W3,CARVE,x,y+13.6,z+.5,7.6,1.4,1.6)}}
 if(door){if(lo)dark(0,y0,11,19,z);else{blind(0,y0,10,13,z,2,.2,8);for(let i=0;i<3;i++)box(W2,CARVE,0,y0+.6-i*1.2,z+2+i*2,18+i*3,1.4,4)}}};
const body=(w,d,h,lo,y0=0,door=1,c=W1)=>{box(c,BLOCK,0,y0+(h-(y0?0:24))/2,0,w,h+(y0?0:24),d);
 if(lo<2){box(W3,CARVE,0,y0+h-1.6,0,w+2.6,2.6,d+2.6);for(const s of[1,-1]){box(c,BLOCK,0,y0+h+1.6,s*(d/2-1),w,4,2);box(c,BLOCK,s*(w/2-1),y0+h+1.6,0,2,4,d-4)}}
 if(!lo){if(!y0)box(W2,BLOCK,0,-4,0,w+3,14,d+3);for(const x of[-1,1])for(const z of[-1,1])box(W2,BLOCK,x*(w/2-.6),y0+h/2-2,z*(d/2-.6),4.4,h-3,4.4)}
 at(0,0,d/2,0,()=>front(w,h,0,door,lo,y0));at(0,0,-d/2,PI,()=>front(w,h,0,0,lo,y0));at(w/2,0,0,PI/2,()=>front(d,h,0,0,lo,y0));at(-w/2,0,0,-PI/2,()=>front(d,h,0,door,lo,y0))};
const col=(x,z,r,h,lo,b=0)=>at(x,0,z,0,()=>{const H0=b||h;if(lo){put(new T.CylinderGeometry(r*.9,r,H0,lo>1?4:7,1),CV,COLUMN,M4(0,H0/2,0));return}box(W2,BLOCK,0,.8,0,r*3,2.4,r*3);const g=new T.CylinderGeometry(r*.88,r,H0-2,14,1),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*8,u.getY(i)*H0);put(g,CV,COLUMN,M4(0,H0/2+1,0));if(!b){put(lathe([[0,h-r*1.7],[r*.95,h-r*1.7],[r*1.4,h-r*.8],[0,h-r*.8]],12),W3,CARVE);box(W3,CARVE,0,h-r*.4,0,r*3,r*.8,r*3)}});
const HOUSES=[
 /* plain block */ lo=>()=>body(54,46,50,lo),
 /* two steps */ lo=>()=>{body(56,50,42,lo);at(-4,0,-3,0,()=>body(38,34,34,lo,42,0));if(!lo)at(20,43,12,0,()=>box(W2,BLOCK,0,4,0,6,8,6))},
 /* tall house with a stair tower */ lo=>()=>{body(40,42,82,lo);at(26,0,-6,0,()=>body(16,20,104,lo,0,0,W2))},
 /* around a yard */ lo=>()=>{at(-18,0,0,0,()=>body(22,56,40,lo));at(10,0,-18,0,()=>body(34,20,56,lo));for(const[x,z,w,d]of[[10,27,34,3],[27,8,3,38]]){box(W1,BLOCK,x,-4,z,w,40,d);if(!lo)box(W3,CARVE,x,16.6,z,w+1,1.8,d+2)}},
 /* open hall on arches */ lo=>()=>{if(lo>1){box(W1,BLOCK,0,16,0,66,56,34);for(const s of[1,-1])at(0,0,0,s>0?0:PI,()=>dark(0,2,56,18,17));return}for(const s of[-1,1]){const q=[-22,0,22].map(x=>arch(x,-24,15,33,.1,lo?4:8));cut([[-33,-24],[-33,46],[33,46],[33,-24]],q,4,W1,BLOCK,M4(0,0,s*15));if(!lo)for(const x of[-22,0,22])cut([...arch(x,0,15,9,.1,8),...arch(x,0,18.6,9,.1,8).reverse()],[],1.4,W3,CARVE,M4(0,0,s*17.4))}for(const s of[-1,1])cut([[-15,-24],[-15,46],[15,46],[15,-24]],[arch(0,-24,15,33,.1,lo?4:8)],4,W1,BLOCK,M4(s*31,0,0,[1,1,1],[0,PI/2,0]));box(W1,BLOCK,0,30,0,60,4,28);if(!lo){box(W3,CARVE,0,46.6,0,69,2.6,37);for(const s of[1,-1])at(0,0,s*17,s>0?0:PI,()=>{for(const x of[-22,-11,0,11,22])cut(arch(x,33,4.4,5,.2,5),[],1,DK,BLOCK)})}else for(const s of[1,-1])at(0,0,s*17,s>0?0:PI,()=>dark(0,34,48,7,0))},
 /* roofless ruin: one can walk through it */ lo=>()=>{const f=(a,b)=>u=>30+20*sin(u*.11+a)+b;for(const[i,s]of[1,-1].entries()){if(lo>1){cut([[-26,-20],[-26,46-i*20],[-6,44],[4,20],[26,28+i*14],[26,-20]],[],5,W1,BLOCK,M4(0,0,s*20));cut([[-20,-20],[-20,30],[8,16],[20,38],[20,-20]],[],5,W1,BLOCK,M4(s*24,0,0,[1,1,1],[0,PI/2,0]));continue}ruin(-26,26,-20,f(i*2,6),lo?2:4,[arch(-12,i?16:-19,8,i?12:32,.3,lo?4:8),arch(12,16,7,9,.3,lo?4:8)],5,W1,BLOCK,M4(0,0,s*20));ruin(-20,20,-20,f(i+4,2),lo?2:4,[arch(0,14,8,9,.3,lo?4:8)],5,W1,BLOCK,M4(s*24,0,0,[1,1,1],[0,PI/2,0]))}if(!lo){for(let i=0;i<9;i++)box(W2,BLOCK,rr(-18,18),rr(0,2),rr(-14,14),rr(3,8),rr(2,5),rr(3,7),rnd()*3,rr(-.2,.2));for(const s of[1,-1])box(W3,CARVE,0,12,s*23,50,1.8,1.6)}},
 /* half a dome */ lo=>()=>{body(58,58,34,lo);if(lo<2)put(new T.CylinderGeometry(24,25,14,lo?12:24,1),W2,BLOCK,M4(0,40,0));const g=new T.SphereGeometry(23.5,lo>1?8:lo?12:24,lo>1?3:lo?5:9,.4,lo>1?6.3:5.2,0,PI/2);put(g,W3,CARVE,M4(0,lo>1?34:46,0,[1,.86,1]));if(!lo)for(let i=0;i<8;i++){const a=i*PI/4;at(sin(a)*24.6,34,cos(a)*24.6,a,()=>blind(0,2,5,5,0,1,.1,5))}},
 /* terraced house, three steps to one side */ lo=>()=>{for(const[x,w,h]of[[-19,22,72],[2,20,50],[21,18,30]])at(x,0,0,0,()=>body(w,44,h,lo,0,x>10?1:0));if(!lo)for(let i=0;i<3;i++)col(21,-14+i*14,1.7,20,0,i===1?9:0)}
];
/* temples, a rotunda, broken towers, a stretch of aqueduct */
const temple=lo=>()=>{const n=6,m=9,g=17,r=4,h=50,W=(n-1)*g,D=(m-1)*g;for(let i=0;i<(lo?2:5);i++)box(i%2?W1:W3,BLOCK,0,(lo?-14+i*12:-14+i*4)-(i?0:14),0,W+44-i*(lo?14:6),(lo?24:14)+(i?0:28),D+44-i*(lo?14:6));const y=lo?10:9;at(0,y,0,0,()=>{for(let i=0;i<n;i++)for(let j=0;j<m;j++)if((i===0||i===n-1||j===0||j===m-1)&&(lo<2||j%2===0)){const q=(i*5+j*3)%11;col((i-(n-1)/2)*g,(j-(m-1)/2)*g,r,h,lo,q===4?22:q===9?35:0)}
  box(W1,BLOCK,0,h+3.5,D/2,W+16,7,13);box(W1,BLOCK,0,h+3.5,-D/2,W+16,7,13);box(W1,BLOCK,-W/2,h+3.5,-8,13,7,D-16);box(W1,BLOCK,W/2,h+3.5,D*.22,13,7,D*.5);const a=W/2+11,p=a*.44;cut([[-a,0],[0,p],[a*.3,p*.7],[a*.38,p*.5],[a,0]],[],10,W1,BLOCK,M4(0,h+7,D/2));if(!lo){box(W3,CARVE,0,h+8,D/2,W+20,2.4,17);cut([[-a-3,0],[0,p+3],[0,p],[-a,0]],[],14,W3,CARVE,M4(0,h+7,D/2));put(new T.TorusGeometry(9,1.5,6,22),W3,CARVE,M4(0,h+17,D/2+5.6))}
  /* the inner house */ const w=W-26,d=D-34;for(const s of[-1,1])cut([[-d/2,0],[-d/2,34],[d*.1,38],[d*.3,26],[d/2,30],[d/2,0]],[],4,W1,BLOCK,M4(s*w/2,0,0,[1,1,1],[0,PI/2,0]));cut([[-w/2,0],[-w/2,36],[w/2,36],[w/2,0]],[arch(0,.1,14,18,.3,lo?4:9)],4,W1,BLOCK,M4(0,0,d/2));box(W1,BLOCK,0,17,-d/2,w,34,4)});if(!lo)at(0,-6,D/2+34,0,()=>{for(let i=0;i<8;i++)box(i%2?W2:W3,CARVE,0,i*2-1,-i*2.6,40,2,3.4)})};
const rotunda=lo=>()=>{const r=62,n=lo>1?10:lo?20:40;put(new T.CylinderGeometry(r+16,r+24,54,n),W2,BLOCK,M4(0,-21,0));put(new T.CylinderGeometry(r,r,64,n,1),W1,BLOCK,M4(0,38,0));if(lo<2)put(new T.CylinderGeometry(r+4,r+4,6,n),W3,CARVE,M4(0,70,0));if(lo<2)put(new T.CylinderGeometry(r-10,r-6,16,n),W2,BLOCK,M4(0,80,0));
 {const g=new T.SphereGeometry(r-9,lo>1?10:lo?18:36,lo>1?4:lo?6:12,1.1,lo>1?6.283:5.2,.32,PI/2-.32);put(g,W3,CARVE,M4(0,lo>1?70:86,0,[1,.82,1]))}
 for(let i=0;i<16;i++){const a=i*PI/8;if(lo>1){if(i%4===0)at(sin(a)*r,8,cos(a)*r,a,()=>dark(0,0,18,40,1));continue}if(i!==5&&i!==6)col(sin(a)*(r+10),cos(a)*(r+10),3.6,64,lo);if(!lo)at(sin(a+.196)*r,8,cos(a+.196)*r,a+.196,()=>blind(0,2,11,24,-.2,2,.2,7))}
 if(lo<2)for(let i=0;i<16;i++){if(i===5||i===6||i===4)continue;const a=(i+.5)*PI/8;box(W3,CARVE,sin(a)*(r+9.6),67,cos(a)*(r+9.6),30,6,9,a)}};
const flare=(h,b)=>lo=>()=>{const t=(y0,y1,a,c)=>taper(W1,BLOCK,y0,y1,a,a,c,c);if(lo>1){t(-20,h*.14,44,27);t(h*.14,h*.86,27,22);taper(W1,BLOCK,h*.86,h,22,22,12,20,-5)}else{t(-20,h*.05,46,37);t(h*.05,h*.12,37,30);t(h*.12,h*.2,30,27);if(!lo)box(W3,CARVE,0,h*.2,0,57,5,57);t(h*.2,h*.84,26,22);
  /* the torn head */ for(let i=0;i<4;i++)for(let j=0;j<4;j++){const e=h*(.86+.14*(1-(i+j*b)/4.5))+(lo?0:rr(-6,8)),y=h*.84-6;if(e>y+5)box(W1,BLOCK,-16.5+i*11,(y+e)/2,-16.5+j*11,11,e-y,11)}}
 sides(k=>{if(lo){dark(0,h*.3,9,h*.16,25);dark(0,h*.58,8,h*.14,23.6);return}blind(0,h*.26,10,h*.15,25,2.4,.4,8,2.4);blind(0,h*.54,9,h*.13,23.4,2,.4,8,2.4);blind(0,2,14,24,37,3,.2,9,6);for(const x of[-22,22])box(W2,BLOCK,x*.98,h*.5,24,6,h*.62,4)})};
const span=b=>lo=>()=>{const w=30,h=78,f=b?x=>x<-20?h:x<12?h*.72:h*.34:()=>h;const n=lo>1?3:lo?5:9,ho=[];for(let i=-1;i<2;i++){const T0=f(i*w);ho.push(arch(i*w,-30,w-9,T0>60?62:max(8,T0+30-16),.1,n));if(T0>h-2&&lo<2)for(const s of[-.25,.25])ho.push(arch((i+s)*w,54,8,9,.1,n))}
 cut([[-45,-30],[-45,h],...(b?[[-20,h],[-18,h*.7],[2,h*.76],[12,h*.5],[14,h*.3],[45,h*.24]]:[[45,h]]),[45,-30]],ho,13,W1,BLOCK);if(lo<2)for(const s of[1,-1]){box(W3,CARVE,b?-32:0,h-2,s*7,b?26:90,3.6,3);box(W3,CARVE,b?-22:0,49,s*7,b?46:90,3,2.6);if(!lo)for(let i=-1;i<3;i++)box(W2,BLOCK,i*w-15,b&&i>0?0:8,s*7,7.4,b&&i>0?40:80,4)}};

/* ---------------- the town ---------------- */
const lod=(f,nd,md,fd,o={})=>flock(f(0),f(2),nd,fd,{mid:f(1),md,...o,on:openSky});
export const PLACED=[];/* x, z, radius of all that stands here */
const free=(x,z,r)=>PLACED.every(p=>hypot(p[0]-x,p[1]-z)>p[2]+r);
export const LOTS=[];
/* is the ground level enough for something this wide? how far it may drop and rise under it, measured from its middle */
export const firm=(x,z,ry,w,d,down,up)=>{const y=H(x,z),c=cos(ry),s=sin(ry);for(const[u,v]of[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]]){const h=H(x+c*u*w+s*v*d,z-s*u*w+c*v*d)-y;if(h<-down||h>up)return false}return true};
export let AQ=[];export const town=()=>{const hs=HOUSES.map(f=>lod(f,330,1300,9000,{ink:700,r:62})),te=lod(temple,460,1700,9000,{ink:900,r:100}),ro=lod(rotunda,460,1700,9000,{ink:900,r:90}),fl=[[210,1],[300,.4],[160,.7]].map(a=>lod(flare(...a),460,1700,9000,{ink:900,r:a[0]*.6})),aq=[0,1].map(b=>lod(span(b),380,1400,9000,{ink:700,r:64}));
 AQ=aq;const tint=()=>pick(['#ffffff','#f4efdc','#e6e9da','#dfe0d2','#fbf3e2']),put1=(v,x,z,ry,s=1,r=40)=>{PLACED.push([x,z,r]);return plant(v,x,H(x,z)-.4,z,ry,s,tint())};
 /* old temples on the hills, round temples in the plain */
 HILLS.forEach(([x,z,r],i)=>{put1(i%2?ro:te,x,z,atan2(-x,-300-z)+(i%2?0:.2),i<2?1.15:.8,r+70)});
 for(const[a,t,w]of[[.52,.42,0],[1.32,.30,1],[1.72,.62,0],[2.5,.42,1],[-.6,.36,1],[-1.1,.66,0],[-1.58,.24,1],[-2.0,.55,0],[-2.45,.34,1],[.62,.8,1],[-.36,.72,0],[1.16,.82,1]]){const[x,z]=oval(t,a);if(canal(x,z)<120||!firm(x,z,0,86,86,30,9))continue;put1(w?ro:te,x,z,atan2(-x,-300-z),w?.8:.86,w?100:120)}
 /* broken aqueducts that run down from the great wall */
 for(const[a0,t0,a1,t1]of[[.98,.98,1.02,.12],[-.98,.98,-.70,.10],[2.08,.96,2.02,.1],[-2.3,.98,-2.12,.12],[.30,.5,.72,.62],[-1.5,.8,-1.2,.5]]){const p=oval(t0,a0),q=oval(t1,a1),L=hypot(q[0]-p[0],q[1]-p[1]),n=floor(L/90),ry=atan2(-(q[1]-p[1]),q[0]-p[0]);for(let i=0;i<n;i++){const k=(i+.5)/n,x=mix(p[0],q[0],k),z=mix(p[1],q[1],k);if(rnd()<.17||hypot(x-TOWER.x,z-TOWER.z)<700)continue;const o=plant(aq[rnd()<.24?1:0],x,min(H(x,z),26),z,ry+(rnd()<.5?PI:0),1,tint());PLACED.push([x,z,46]);o.aq=1}}
 for(let i=0,n=0;i<900&&n<34;i++){const a=rnd()*2*PI,t=rr(.03,.97),[x,z]=oval(t,a);if(z>700&&abs(x)<430||canal(x,z)<90||hypot(x-TOWER.x,z-TOWER.z)<700||!free(x,z,60)||across(x,z)<WIDE+95||!firm(x,z,0,52,52,14,9)||PLACED.some(p=>p[3]&&hypot(p[0]-x,p[1]-z)<360))continue;n++;const s=rr(.75,1.25);put1(pick(fl),x,z,rnd()*6,s,52*s);PLACED.at(-1)[3]=1}
 /* rows of houses round the city, streets between them */
 for(let i=0;i<ROWS;i++){const t=(i+.5)/ROWS,[rx]=oval(t,PI/2),rz=(oval(t,0)[1]-oval(t,PI)[1])/2,len=2*PI*Math.sqrt((rx*rx+rz*rz)/2),n=floor(len/84);
  for(let j=0;j<n;j++){const a=(j+.5*(i%2))/n*2*PI,[x,z]=oval(t,a),r=hypot(x,z);if(z>760&&abs(x)<392||hypot(x-TOWER.x,z-TOWER.z)<640||canal(x,z)<74||across(x,z)<WIDE+42||beyond(x,z)>-140||x<60&&x>-1180&&z>1500&&beyond(x,z)>-250)continue;
   if(AVENUES.some(v=>abs(atan2(sin(a-v),cos(a-v)))*r<44))continue;const sq=sin(x*.0043+2)*sin(z*.0051-1)+.5*sin(x*.011-z*.009);if(sq>.92||rnd()<.05){LOTS.push([x,z,atan2(-x,-300-z)]);continue}if(!free(x,z,33))continue;
   const v=rnd()<.15?hs[5]:pick(hs),s=rr(.84,1.2),e=oval(t,a+.01),f=oval(t,a-.01),ry=atan2(-(e[1]-f[1]),e[0]-f[0])+(rnd()<.5?PI:0)+rr(-.03,.03);if(!firm(x,z,ry,33*s,30*s,13,10))continue;PLACED.push([x,z,34]);plant(v,x,H(x,z)-.6,z,ry,s,tint(),0,s*rr(.8,1.35))}}
 return hs};
/* what grows between the houses, and stone giants in the open squares */
export const townLife=()=>{const mk=(n,s)=>flock(()=>carve(n,0,0,0,s,0),()=>carve(n+'~',0,0,0,s,0),300,2600,{ink:700,r:s*9,on:openSky}),kings=[mk('sentinel',4.6),mk('legs',5.4),mk('hand',9)];
 LOTS.forEach(([x,z,ry],i)=>{if(i%3===0){if(!firm(x,z,0,12,12,3,3))return;const k=(i/3)%3;plant(kings[k],x,H(x,z)+(k===2?14:-1),z,ry+(k===2?rr(-1,1):0),rr(.85,1.15),C('#fff'),k===2?.2:0);PLACED.push([x,z,14])}else if(i%3===1)for(let j=0;j<4;j++)boulder(x+rr(-26,26),z+rr(-26,26),rr(2,7))});
 const clear=(x,z)=>PLACED.every(p=>abs(p[0]-x)>p[2]||abs(p[1]-z)>p[2]);
 for(let i=0;i<9500;i++){const a=rnd()*2*PI,[x,z]=oval(rr(-.03,1.02),a);if(z>700&&abs(x)<150||hypot(x-TOWER.x,z-TOWER.z)<TOWER.yard+30||across(x,z)<WIDE+6)continue;const p=paved(x,z);if(p<3)continue;const y=H(x,z);if(y<CANAL+.8||sin(x*.011+1)*cos(z*.009)+.5*sin(x*.027-z*.023)<-.25&&rnd()<.75||!clear(x,z))continue;const k=rnd();if(k<.3)oak(x,y-.3,z,rr(1,2.2));else if(k<.62)pine(x,y-.3,z,rr(1,2.4));else if(k<.9)bush(x,y-.1,z,rr(1,3));else rubble(x,y+.5,z,rr(.6,2.2))}};
