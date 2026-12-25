/* What the houses stand round: stairs in the hill, arched bridges, the winter market with its carved pillar, the forge, fires and fences */
import {K,TAU,W0,W1,W2,W3,W4,CARVE,SH,ST1,ST2,ST3,SNOW,WARM,GOLD,RED,BLUE,CREAM,slab,band,carved,extrude,quilt,cap,drift,side,roof,prow,window_,door,barrel,crate,firewood,sack,shield,banner,lantern,fence,chimney,limb,paint,ST,
 V,T,C,M4,put,box,cyl,lathe,tube,at,soft,PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,rnd,rr,pick} from './kit.js';
import {mkVar,place} from '../world/instancing.js';
import {chunk} from '../world/blocks.js';
import {lamps} from '../world/solids.js';
import {fires} from '../world/fire.js';
import {H,paved,FLIGHTS,SQ,TERR,HALL,CRAG,river,fjord} from './land.js';
import {claim,clearAt,SMOKES,lampAt} from './houses.js';

/* ---- fires ---- collected here and drawn all together at the end */
export const FIRES=[];
export const fire=(x,y,z,s,h=1.5,lamp=true)=>{const v=V(x,y,z).applyMatrix4(ST.base);FIRES.push({x:v.x,y:v.y,z:v.z,s:s*.8,h:s*h});if(lamp)lamps.push(V(v.x,v.y+s,v.z))};
export const lightFires=()=>fires(FIRES);
export const lampHere=(x,y,z)=>lamps.push(V(x,y,z).applyMatrix4(ST.base));
/* a big fire in a ring of stones, with logs to sit on */
export const bonfire=(r=1.3,seats=5)=>{put(new T.CylinderGeometry(r*1.1,r*1.2,.16,16),'#2c2a30',K.plain,M4(0,.02,0));for(let i=0;i<13;i++){const a=i/13*TAU;put(new T.DodecahedronGeometry(.30,0),i%2?ST2:ST3,K.plain,M4(sin(a)*r*1.12,.14,cos(a)*r*1.12,[1.15,.85,1],[a,a*3,0]))}for(let i=0;i<7;i++){const a=i/7*TAU;put(new T.CylinderGeometry(.09,.12,r*1.5,6),i%2?W1:'#33241d',K.wood,M4(sin(a)*r*.36,r*.52,cos(a)*r*.36,[1,1,1],[-.62,a,0]))}
 for(let i=0;i<seats;i++){const a=(i+.5)/seats*TAU;at(sin(a)*(r+2.1),0,cos(a)*(r+2.1),a,()=>{put(new T.CylinderGeometry(.27,.27,1.9,8).rotateZ(PI/2),W2,K.wood,M4(0,.40,0));for(const s of[-1,1])box(W1,K.wood,s*.6,-.25,0,.22,1.0,.62);cap(.3,.63,0,1.0,.34,.09)})}};

/* ---- stairs up the hill, between low walls with lanterns ---- */
export const flights=()=>FLIGHTS.forEach(([x,z0,y0,,z1,y1,w])=>chunk(()=>{const D=z0-z1,h=y1-y0,n=Math.round(h/.3),r=h/n,d=D/n;for(let i=0;i<n;i++){const y=y1-r*i;box(i%2?ST1:ST2,K.stone,x,y-1.0-r,z1+d*(i+.5),w*2-1.0,2.0,d+.03);if(i%3===1)box(SNOW,K.cover,x+(i%2?-1:1)*(w-1.4),y-r+.03,z1+d*(i+.5),1.5,.07,d*.8)}
  const a=atan2(h,D),L=hypot(h,D);for(const s of[-1,1]){const m=M4(x+s*(w-.25),(y0+y1)/2-.3,(z0+z1)/2,[1,1,1],[a,0,0]);put(new T.BoxGeometry(.7,1.9,L+.6),ST3,K.stone,m);put(new T.BoxGeometry(.86,.18,L+.7),ST2,K.stone,m.clone().multiply(M4(0,1.0,0)));put(new T.BoxGeometry(.7,.14,L+.4),SNOW,K.cover,m.clone().multiply(M4(0,1.14,0)));
   for(const t of[0,.5,1]){const X=x+s*(w-.25),Y=mix(y0,y1,t),Z=mix(z0,z1,t);box(ST1,K.stone,X,Y-1.3,Z,1.15,6.0,1.15);box(ST2,K.stone,X,Y+1.78,Z,1.35,.2,1.35);cap(X,Y+1.86,Z,1.2,1.2,.16);if(t!==.5){cyl(W1,K.wood,X,Y+2.6,Z,.07,.09,1.6,6);lantern(X,Y+3.45,Z,1.2);lampHere(X,Y+3.4,Z)}}}},900));

/* ---- arched bridges of timber ---- from a to b, w: half width, up: how high the arch rises */
export const bridge=(ax,az,bx,bz,w,up)=>chunk(()=>{const L=hypot(bx-ax,bz-az),ry=atan2(bx-ax,bz-az),ya=H(ax,az)+.03,yb=H(bx,bz)+.03,n=Math.round(L/.62),Y=t=>mix(ya,yb,t)+up*4*t*(1-t);at(ax,0,az,ry,()=>{for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,y0=Y(t0),y1=Y(t1),a=atan2(y0-y1,L/n);slab(i%2?W2:W3,K.wood,0,(y0+y1)/2-.09,(i+.5)*L/n,w*2,.18,hypot(L/n,y1-y0)-.025,0,a)}
  const m=9;for(const s of[-1,1]){const P=[],Q=[],R=[],R2=[];for(let i=0;i<=m;i++){const t=i/m,z=t*L;P.push(V(s*(w-.05),Y(t)-.32,z));R.push(V(s*(w-.12),Y(t)+1.12,z));R2.push(V(s*(w-.12),Y(t)+.62,z));Q.push(V(s*(w-.55),mix(-1.6,Y(.5)-.9,1-(2*t-1)**2)+mix(ya,yb,t)*.0,z))}limb(W1,K.wood,P,[.24,.24],24,6,0);limb(W3,K.wood,R,[.13,.13],24,6,0);limb(W3,K.wood,R2,[.08,.08],24,5,0);limb(W0,K.wood,Q,[.30,.30],24,7,0);limb(SNOW,K.cover,R.map(p=>p.clone().add(V(0,.13,0))),[.10,.10],24,5,0);
   for(let i=0;i<=m;i++){const t=i/m,z=t*L;box(W2,K.wood,s*(w-.12),Y(t)+.45,z,.2,1.7,.2);if(i>0&&i<m){const q=Q[i].y;box(W1,K.wood,s*(w-.55),(q+Y(t))/2-.15,z,.18,max(.2,Y(t)-q),.18)}}
   for(const t of[0,1]){const z=t*L,y=Y(t);carved(W4,s*(w+.18),y-1.2,z,.24,3.6,9);put(lathe([[.34,0],[.36,.12],[.16,.34],[.2,.44],[0,.66]],8),GOLD,K.wood,M4(s*(w+.18),y+2.4,z));lantern(s*(w+.18),y+1.95,z+(t?.42:-.42),.85);lampHere(s*(w+.18),y+1.9,z)}}
  for(let i=1;i<m;i++)box(W1,K.wood,0,Y(i/m)-.36,i/m*L,w*2-.1,.22,.22);
  for(const t of[0,1])box(ST1,K.stone,0,Y(t)-2.6,t*L+(t?.9:-.9),w*2+1.4,5.0,2.2)})},900);
export const bridges=()=>{bridge(-100.5,0,-130,0,3.3,2.1);bridge(-109.5,-168,-136,-168,3.2,1.9)};

/* ---- the winter market ---- */
const awning=(a,b,w,y,z0,y1,z1)=>{const n=8;for(let i=0;i<n;i++){const x=(i+.5)/n*w-w/2,g=new T.BufferGeometry(),q=w/n/2+.005,P=[];for(let j=0;j<=4;j++){const t=j/4,Y=mix(y,y1,t)-.16*sin(t*PI),Z=mix(z0,z1,t);P.push([Y,Z])}P.push([y1-.30,z1+.03]);const v=[],u=[],ix=[];P.forEach(([Y,Z],j)=>{const c=j===5?.35:1;v.push(x-q*c,Y,Z,x+q*c,Y,Z);u.push(0,j,1,j);if(j){const o=j*2-2;ix.push(o,o+2,o+1,o+1,o+2,o+3)}});g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();/* both faces, close together */put(g,i%2?a:b,K.plain);const r=g.clone();r.setIndex(ix.slice().reverse());r.translate(0,-.03,0);r.computeVertexNormals();put(r,i%2?a:b,K.plain)}};
const GOODS=[()=>{for(let i=0;i<9;i++)put(new T.SphereGeometry(.13,7,5),pick(['#c8362c','#d8a02c','#7d9a34']),K.plain,M4(-1.2+(i%5)*.27,1.12+(i>4?.18:0),.75+(i%2)*.18));for(let i=0;i<4;i++)put(new T.SphereGeometry(.2,8,6),'#d9b06a',K.plain,M4(.45+i*.32,1.10,.86,[1.25,.7,.9]))},
 ()=>{for(let i=0;i<5;i++)soft(()=>put(lathe([[0,0],[.13,.16],[.10,.5],[.03,.72],[.12,.86],[0,.84]],6),i%2?'#9db0bf':'#c98f7a',K.plain,M4(-1.1+i*.55,1.10,.8,[1,.9,.5],[PI/2,0,0])));barrel(1.35,1.0,.3,.45,false)},
 ()=>{for(let i=0;i<6;i++)put(new T.CylinderGeometry(.13,.13,.55,8).rotateX(PI/2),['#b8352c','#2c5f96','#d9a13a','#5a7f4a','#8a4a7a','#efe2c4'][i],K.plain,M4(-1.15+i*.44,1.14,.8));for(let i=0;i<3;i++)put(new T.BoxGeometry(.7,.10,.5),['#2c5f96','#efe2c4','#b8352c'][i],K.plain,M4(-.6+i*.02,1.08+.34+i*.11,.35))},
 ()=>{for(let i=0;i<5;i++)put(lathe([[0,0],[.13,.02],[.16,.18],[.09,.32],[.12,.38],[0,.36]],8),i%2?'#b56a3a':'#7d8fa0',K.plain,M4(-1.1+i*.5,1.02,.8));put(new T.TorusGeometry(.2,.05,6,14),GOLD,K.plain,M4(1.3,1.22,.8))}];
const stall=(a,b,g)=>{for(const s of[-1,1]){box(W2,K.wood,s*1.75,1.35,1.05,.15,2.9,.15);box(W2,K.wood,s*1.75,1.55,-1.05,.15,3.3,.15);box(W3,K.wood,s*1.75,2.98,0,.12,.12,2.3,0,.18)}box(W3,K.wood,0,2.72,1.05,3.7,.13,.13);box(W3,K.wood,0,3.12,-1.05,3.7,.13,.13);
 slab(W3,K.board,0,.98,.72,3.5,.10,.86,0,0,0,false);slab(W2,K.board,0,.45,1.08,3.4,.95,.09);slab(W2,K.board,0,1.1,-1.05,3.4,2.0,.08);slab(W3,K.board,0,1.55,-.78,3.2,.08,.45);for(const x of[-1,0,1])crate(x*.95,1.59,-.78,.42,0,false);
 awning(a,b,4.3,3.32,-1.35,2.78,1.62);quilt(M4(-2.05,2.84,1.42,[1,1,1],[-PI/2+.20,0,0]),4.1,.55,2.55,{t:.17,lo:.10,hi:.22,step:.8,hang:0});g();lantern(-1.35,2.32,1.1,.8);barrel(2.35,0,.3,.85);sack(-2.3,0,.6,.9);sack(-2.45,0,-.1,.8,'#a58a62')};
export const pillar=()=>{for(const[i,r]of[[0,3.5],[1,2.8],[2,2.1]])put(new T.CylinderGeometry(r,r+.08,.34,8),i%2?ST1:ST2,K.stone,M4(0,.16+i*.33,0));for(let i=0;i<8;i++){const a=(i+.5)*TAU/8;cap(sin(a)*3.05,.32,cos(a)*3.05,1.1,.5,.12,a)}
 put(lathe([[1.35,.9],[1.4,1.5],[1.1,1.8],[1.0,1.9]],8,1),ST3,K.stone);carved(W4,0,1.7,0,.86,8.6,20);for(const y of[1.95,5.4,9.6]){put(new T.CylinderGeometry(1.04,1.04,.5,16),W2,K.wood,M4(0,y+.2,0));put(new T.TorusGeometry(1.03,.09,6,20).rotateX(PI/2),GOLD,K.gold,M4(0,y+.45,0));put(new T.TorusGeometry(1.03,.09,6,20).rotateX(PI/2),GOLD,K.gold,M4(0,y-.03,0))}
 /* four dragons look out over the square, and above them a wheel of the sun */
 for(let i=0;i<4;i++)at(0,9.9,0,i*PI/2+PI/4,()=>at(.55,0,0,0,()=>prow(3.0,1.15,'#c98a35',K.wood,GOLD)));cyl(W3,K.wood,0,12.0,0,.30,.62,4.2,10);at(0,15.3,0,0,()=>{put(new T.TorusGeometry(1.35,.15,8,30),GOLD,K.gold);put(new T.TorusGeometry(.42,.12,7,16),GOLD,K.gold);for(let i=0;i<8;i++){const a=i*TAU/8;put(new T.BoxGeometry(.13,1.1,.13),GOLD,K.gold,M4(sin(a)*.85,cos(a)*.85,0,[1,1,1],[0,0,-a]));put(new T.ConeGeometry(.16,.55,5),GOLD,K.gold,M4(sin(a)*1.68,cos(a)*1.68,0,[1,1,1],[0,0,-a]))}cyl(W3,K.wood,0,-1.4,0,.14,.26,.7,8)});
 for(let i=0;i<4;i++)shield(sin(i*PI/2)*.87,7.3,cos(i*PI/2)*.87,.62,i%2?RED:BLUE,CREAM,i*PI/2)};
const claimDisc=(x,z,r)=>claim(x,z,0,r,r);
export const market=()=>{claimDisc(SQ.x,SQ.z,27.5);chunk(()=>at(SQ.x,SQ.y,SQ.z,0,pillar),900);
 const V4=[['#c23a2e','#f3e6c8'],['#d9a13a','#f6ecd2'],['#2f6a9e','#eef0ea'],['#b98a52','#efe0bf']].map(([a,b],i)=>mkVar(()=>stall(a,b,GOODS[i]),()=>{put(new T.BoxGeometry(4.2,.12,3),a,K.plain,M4(0,3.05,.1,[1,1,1],[.18,0,0]));box(W2,K.plain,0,.7,.4,3.5,1.4,1.4);for(const s of[-1,1])for(const z of[-1,1])box(W2,K.plain,s*1.75,1.5,z*1.05,.2,3,.2)},80,700));
 [28,52,74,108,132,154,206,230,252,286,310,334].forEach((d,i)=>{const a=d*PI/180,r=[19.5,20.5,19.5][i%3],x=SQ.x+sin(a)*r,z=SQ.z+cos(a)*r;place(V4[(i*3+(i>5?1:0))%4],x,H(x,z),z,a+PI,1);lamps.push(V(x-sin(a)*2-cos(a)*1.35,H(x,z)+2.3,z-cos(a)*2+sin(a)*1.35))});
 for(const d of[62,242]){const a=d*PI/180,x=SQ.x+sin(a)*10.5,z=SQ.z+cos(a)*10.5,y=H(x,z);chunk(()=>at(x,y,z,a,()=>{bonfire(1.35,4);fire(0,.25,0,1.9)}),420)}
 for(const d of[14,90,168,192,270,346]){const a=d*PI/180+.02,x=SQ.x+sin(a)*25.2,z=SQ.z+cos(a)*25.2;if(d===90||d===270)for(const s of[-1,1])lampAt(x,z+s*5.6,a+PI/2,true);else lampAt(x,z,a+PI/2,true)}};

/* ---- the forge ---- an open shed with a hearth of stone */
export const forge=(x,z,ry)=>{const y=H(x,z);claim(x,z,ry,6.2,5.2);chunk(()=>at(x,y,z,ry,()=>{box(ST1,K.stone,0,-.9,0,10.6,2.1,8.2);slab(W1,K.log,0,1.9,-3.9,10,3.6,.3);slab(W1,K.log,-4.9,1.9,-1.6,.3,3.6,4.6);for(const a of[-1,0,1])for(const b of[-1,1])if(a||b>0)box(W3,K.wood,a*4.9,1.9,b*3.8,.32,3.7,.32);for(const b of[-1,1])box(W3,K.wood,0,3.75,b*3.8,10.4,.3,.3);for(const a of[-1,1])box(W3,K.wood,a*4.9,3.7,0,.3,.3,7.8);
  /* the ridge runs across */at(0,0,0,PI/2,()=>roof(4.7,3.55,3.4,-5.9,5.9,{snow:'low',cross:.7,sh:SH[0]}));for(const s of[-1,1]){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,3.8,-3.9,0,3.8,3.9,0,6.55,0],3));g.setAttribute('uv',new T.Float32BufferAttribute([-4,0,4,0,0,3],2));g.setIndex(s>0?[1,0,2]:[0,1,2]);g.computeVertexNormals();put(g,W2,K.board,M4(s*4.95,0,0))}
  /* hearth, anvil, bellows, tools */box(ST3,K.stone,-2.6,.75,-2.4,3.0,1.2,2.2);box(ST2,K.stone,-2.6,1.4,-2.4,3.2,.16,2.4);box('#26232a',K.plain,-2.6,1.5,-2.3,2.0,.1,1.4);box(ST3,K.stone,-2.6,3.3,-3.2,2.6,1.2,1.4);box(ST3,K.stone,-2.6,5.5,-3.0,1.3,5.8,1.2);cap(-2.6,8.36,-3.0,1.3,1.2,.2);fire(-2.6,1.5,-2.2,.95,1.1);
  cyl(W1,K.wood,1.0,.55,-.6,.45,.5,.8,9);box('#4a4d58',K.plain,1.0,1.08,-.6,.42,.3,.9);put(new T.ConeGeometry(.17,.6,6).rotateX(PI/2),'#4a4d58',K.plain,M4(1.0,1.13,.10));box('#5a5e6a',K.plain,1.0,1.27,-.7,.5,.12,1.0);
  slab(W3,K.board,3.2,1.05,-3.1,2.8,.12,1.1);for(const s of[-1,1])box(W2,K.wood,3.2+s*1.2,.55,-3.1,.16,1.0,.9);for(let i=0;i<4;i++)box('#8a8f9c',K.plain,2.3+i*.55,2.2,-3.7,.09,1.3-.15*(i%2),.05);for(let i=0;i<3;i++)shield(-.2+i*1.15-.4,2.6,-3.72,.46,pick([RED,BLUE]),CREAM);
  barrel(4.0,.15,2.7);barrel(-4.2,.15,3.0,.9);firewood(-3.2,.15,3.0,0,4);lantern(0,3.2,3.75);lampHere(0,3.0,3.75)}),420);const v=V(-2.6,8.7,-3.0).applyMatrix4(M4(x,y,z,[1,1,1],[0,ry,0]));SMOKES.push([v.x,v.y,v.z])};

/* ---- fences along the edges of the terraces ---- cx, cz: middle, y: height of the edge, a0 to a1: angles, 0 looks south */
export const edgeFence=(cx,cz,y,a0,a1,step,skip)=>{let L=[];const flush=()=>{if(L.length>1){const P=L;chunk(()=>{for(let i=0;i<P.length-1;i++)fence(P[i][0],P[i][1],P[i+1][0],P[i+1][1],H)},260)}L=[]};for(let a=a0;a<=a1;a+=step){const s=sin(a),c=cos(a);let r=4;while(r<140&&H(cx+s*r,cz+c*r)>y-.7)r+=.5;r-=1.6;const x=cx+s*r,z=cz+c*r;if(skip(x,z)||abs(H(x,z)-y)>1.1||r>138||L.length&&hypot(x-L.at(-1)[0],z-L.at(-1)[1])>13){flush();continue}L.push([x,z]);if(L.length>12){const q=L.at(-1);flush();L=[q]}}flush()};
export const fences=()=>{edgeFence(TERR.x,TERR.z,TERR.y,-1.9,1.9,.045,(x,z)=>abs(x-62)<7||paved(x,z)<1.5||!clearAt(x,z,.6));edgeFence(HALL.x,HALL.z,HALL.y,-2.2,2.2,.07,(x,z)=>abs(x-62)<7||paved(x,z)<1.0||!clearAt(x,z,.6));edgeFence(CRAG.x,CRAG.z,CRAG.y,-PI,PI,.16,(x,z)=>paved(x,z)<1.0||!clearAt(x,z,.6))};
/* what makes the portal of this land its own: two carved posts with dragons that look at whoever comes through */
export const gate=()=>{for(const s of[-1,1]){carved(W4,s*8.6,-1.2,2.2,.42,9.4,12);cyl(W2,K.wood,s*8.6,.2,2.2,.6,.75,1.0,10);at(s*8.6,7.9,2.2,s>0?-PI*.35:-PI*.65,()=>prow(3.4,1.15,'#c98a35',K.wood,GOLD));lantern(s*8.6,6.2,2.9,1.4);box(W1,K.wood,s*8.6,7.06,2.7,.13,.13,1.1);lampHere(s*8.6,6.2,3.2);cap(s*4.0,1.44,2.26,3,.46,.2)}};
