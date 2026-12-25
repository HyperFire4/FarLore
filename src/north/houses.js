/* The homes of Snowhaven: eight designs of longhouse, set along the streets, and everything that stands beside them */
import {K,TAU,W0,W1,W2,W3,W4,CARVE,SH,ST1,ST2,ST3,SNOW,WARM,GOLD,RED,BLUE,CREAM,slab,band,extrude,quilt,cap,drift,side,roof,dragonHead,window_,door,barrel,crate,firewood,shield,banner,lampPost,fence,chimney,limb,
 V,T,C,M4,put,box,cyl,lathe,at,soft,PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,rnd,rr,pick} from './kit.js';
import {mkVar,place,mkGround} from '../world/instancing.js';
import {lamps} from '../world/solids.js';
import {H,paved,river,fjord,runD,pathD,lakeE,STREETS,FLIGHTS,HALL,CRAG,SQ,SKALD,POOLS,TERR,YARD,WATER,DISCS,ARRIVE} from './land.js';

/* ---- one house ---- the door is in the gable that looks to +z. w: width, l: length, h: height of the wall, o: what else it has */
export const SMOKES=[];
const gable=(W,y,h,z,c,f)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-W,y,z,W,y,z,0,y+h,z],3));g.setAttribute('uv',new T.Float32BufferAttribute([-W,0,W,0,0,h],2));g.setIndex(f>0?[0,1,2]:[1,0,2]);g.computeVertexNormals();put(g,c,K.board)};
export const longhouse=(w,l,h,o={})=>{const W=w/2,L=l/2,wa=o.wall??W1,e=o.eave??.75,rh=o.rise??w*.60,F=.62,top=F+h,W2_=W+e,h2=rh*(W2_/W),ye=top+rh-h2,sn=o.snow;
 box(ST1,K.stone,0,F/2-1.2,0,w+.5,F+2.4,l+.5);cap(0,F-.05,L+.02,w+.4,.6,.10);
 slab(wa,K.log,0,F+h/2,0,w,h,l);for(const f of[1,-1])gable(W,top,rh,f*(L-.01),o.gable??W2,f);
 /* corner posts, sill, wall plate and braces */
 for(const a of[-1,1])for(const b of[-1,1])box(W3,K.wood,a*W,F+h/2,b*L,.34,h+.1,.34);for(const b of[-1,1]){box(W3,K.wood,0,F+.12,b*L,w+.3,.28,.26);box(W3,K.wood,0,top,b*L,w+.5,.30,.30);box(W3,K.wood,0,top+rh*.5,b*(L+.02),w*.5,.2,.2);box(W3,K.wood,0,top+rh*.48,b*(L+.02),.22,rh*.9,.2)}for(const a of[-1,1]){box(W3,K.wood,a*W,top-.05,0,.28,.28,l);const n=max(1,Math.round(l/4));for(let i=1;i<n;i++)box(W2,K.wood,a*(W+.02),F+h/2,-L+i*l/n,.2,h,.24)}
 for(const s of[-1,1])box(W3,K.wood,s*W*.62,F+h*.5,L+.02,.18,h*1.06,.16,0,0,s*.52);
 /* the roof stands a little over the walls */
 roof(W2_,ye,h2,-L-.75,L+(o.front??1.05),{snow:sn,dragon:o.dragon??0,gold:o.gold,c:o.sh,cross:o.cross??.75});
 door(o.dx??0,F-.02,L,o.dw??1.35,min(h-.25,2.35));
 {/* a step before the door */box(ST2,K.stone,o.dx??0,F-.32,L+.75,2.2,.4,1.1);box(ST1,K.stone,o.dx??0,F-.62,L+1.35,2.5,.5,1.1)}
 const y=F+h*.56,nw=max(1,Math.round(l/3.4));for(let i=0;i<nw;i++){const z=-L+(i+.5)*l/nw;for(const s of[-1,1])if(!(o.shed===s&&z>-L*.6&&z<L*.6))window_(s*(W+.02),y,z,.95,.95,s*PI/2)}
 if((o.dx??0)===0&&w>7)for(const s of[-1,1])window_(s*W*.60,y,L+.03,.85,.95);else if(o.dx)window_(-o.dx,y,L+.03,1.2,1);if(rh>3.6)window_(0,top+rh*.32,L+.05,.9,.9);if(l>8)window_(0,y,-L-.03,.95,.95,PI);
 if(o.chim){const[cx,cz]=o.chim,cy=top+rh*(1-abs(cx)/W)-1.2;chimney(cx,cy,cz,max(2.4,top+rh+1.2-cy))}
 if(o.porch){/* a little roof on two posts */const p=o.dx??0;for(const s of[-1,1])cyl(W3,K.wood,p+s*1.25,F+.9,L+1.7,.11,.13,3.1,6);at(p,0,L+.95,0,()=>roof(1.75,F+2.45,1.15,-.9,1.05,{snow:'all',boards:[0,1],cross:.4,bw:.2,step:1}));box(W2,K.board,p,F-.12,L+1.0,2.9,.2,2.0)}
 if(o.shed){/* a lower room along one side */const s=o.shed,q=2.6,z0=-L*.62,z1=L*.62,Y=F+h*.86;slab(wa,K.log,s*(W+q/2),F+(h*.62)/2,0,q,h*.62,z1-z0);box(ST1,K.stone,s*(W+q/2),F/2-1.2,0,q+.4,F+2.4,z1-z0+.4);for(const z of[z0,z1])box(W3,K.wood,s*(W+q),F+h*.31,z,.26,h*.66,.26);{const g=new T.BufferGeometry(),a=s*W,b=s*(W+q),y0=F+h*.62-.02,P=[];for(const z of[z0,z1])P.push(a,y0,z,b,y0,z,a,Y,z);g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,q,0,0,1,0,0,q,0,0,1],2));g.setIndex([0,1,2,3,4,5]);g.computeVertexNormals();put(g,W2,K.board)}side(s,W-.1,Y+.18,W+q+.55,F+h*.50,z0-.4,z1+.4,{snow:pick(['all','all','low'])});window_(s*(W+q+.02),F+h*.36,0,.8,.7,s*PI/2)}
 if(o.dormer)for(const z of o.dormer)at(W*.60,0,z,PI/2,()=>{/* its window has to look out over the snow on the roof */const Y=top+rh*.40+.25,q=W*.62;slab(wa,K.log,0,Y+.55,-q/2,1.75,1.9,q);gable(.87,Y+1.5,1.0,.01,W2,1);window_(0,Y+.78,.02,.95,.9);roof(1.3,Y+1.22,1.5,-W*.60,.55,{snow:'all',boards:[0,1],cross:.25,bw:.16,step:.8})});
 if(o.extra)o.extra(W,L,F,top,rh);
 drift(W+.3,0,-L*.5,1.2,.5,2.2);drift(-W-.3,0,L*.3,1.1,.45,1.9)};
/* far away: the same body with plain white roofs */
const low=(w,l,h,o={})=>()=>{const W=w/2,L=l/2,F=.62,e=.75,rh=o.rise??w*.6,top=F+h,Y=top+rh+.3,E=W+e,ye=top+rh-rh*(E/W)+.2;box(o.wall??W1,K.plain,0,(top-2)/2,0,w,top+2,l);for(const f of[1,-1])gable(W,top,rh,f*L,W2,f);const g=new T.BufferGeometry(),z0=-L-.75,z1=L+1.05;g.setAttribute('position',new T.Float32BufferAttribute([0,Y,z0,0,Y,z1,E,ye,z1,E,ye,z0,-E,ye,z0,-E,ye,z1],3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(12).fill(0),2));g.setIndex([0,1,2,0,2,3,1,0,4,1,4,5]);const f=g.toNonIndexed();f.computeVertexNormals();put(f,SNOW,K.cover);
 const y=F+h*.56,q=(x,z,r)=>put(new T.PlaneGeometry(1.0,1.0),WARM,K.glow,M4(x,y,z,[1,1,1],[0,r,0]));const n=max(1,Math.round(l/3.4));for(let i=0;i<n;i++)for(const s of[-1,1])q(s*(W+.06),-L+(i+.5)*l/n,s*PI/2);if(w>7)for(const s of[-1,1])q(s*W*.6,L+.06,0);q(0,L+.06,0);if(o.shed){const s=o.shed;box(o.wall??W1,K.plain,s*(W+1.3),F+h*.3,0,2.6,h*.62,l*.62);put(new T.PlaneGeometry(3.4,l*.62+.8),SNOW,K.cover,M4(s*(W+1.5),F+h*.72,0,[1,1,1],[0,s*PI/2,0]).multiply(M4(0,0,0,[1,1,1],[-1.12,0,PI/2])))}
 if(o.chim)box(ST3,K.plain,o.chim[0],top+rh*.8,o.chim[1],.95,rh+1.6,.95)};

/* w, l, h, and the rest; the last design is the guild hall */
const DES=[[6.4,8.6,2.7,{chim:[1.4,-1.6]}],[7.4,11,2.9,{chim:[-1.6,1.2],porch:1}],[7.2,13.5,2.9,{chim:[0,-2],shed:1}],[8.2,12,3.1,{chim:[1.8,-2.2],dormer:[2.4,-1.6],porch:1}],[6.8,9.6,4.7,{chim:[1.6,1],wall:W1,extra:(W,L,F,top)=>{/* a gallery on the upper floor */const y=F+2.75;box(W2,K.board,0,y,L+.75,W*2+.4,.18,1.6);for(const s of[-1,0,1])box(W3,K.wood,s*(W-.1)||.95,y+.55,L+1.45,.13,1.2,.13);for(const h of[.5,1.0])box(W3,K.wood,0,y+h,L+1.45,W*2+.3,.11,.11);cap(0,y+1.05,L+1.45,W*2+.2,.2,.10);for(const s of[-1,1])box(W3,K.wood,s*(W-.1),y/2+.1,L+1.4,.2,y+.2,.2)}}],[8,16,3,{chim:[0,3.4],dragon:.8,wall:W1}],[6.8,10.4,2.7,{shed:-1,chim:[1.4,2],wall:'#5f4334'}],
 [11,17,4.4,{chim:[2.6,-4],dragon:1.25,gold:true,porch:1,rise:7.4,cross:1.1,dormer:[3.6,-2],extra:(W,L,F,top,rh)=>{/* a little bell house on the ridge and shields under the gable */at(0,0,-1.5,0,()=>{const y=top+rh-.9;slab(W2,K.log,0,y+1.1,0,2.6,2.4,2.6);for(let i=0;i<4;i++)at(0,y+1.2,0,i*PI/2,()=>window_(0,.2,1.32,1.1,1.1));roof(1.9,y+2.1,2.0,-1.9,1.9,{snow:'low',dragon:.7,gold:true,cross:.5,bw:.2,step:1})});for(let i=0;i<5;i++)shield((i-2)*1.5,top+.55,L+.25,.56,[RED,BLUE,GOLD,BLUE,RED][i],CREAM);for(const s of[-1,1])banner(s*4,top-.3,L+.32,1.1,2.8,s>0?RED:BLUE)}}]];
let HV=[],LAMP1,LAMP2,GR=null;const BOX=[];/* what is built already: x,z,ry,hx,hz */
export const designs=()=>{BOX.length=SMOKES.length=0;HV=DES.map(d=>{const v=mkVar(()=>longhouse(...d),low(...d),90,1500);v.w=d[0];v.l=d[1];v.o=d[3];v.up=d[2];return v});LAMP1=mkVar(()=>lampPost(false),()=>{put(new T.CylinderGeometry(.07,.1,4,4,1,true),W1,0,M4(0,1.8,0));put(new T.OctahedronGeometry(.34,0),'#ffc65a',K.glow,M4(.85,2.95,0))},60,480);LAMP2=mkVar(()=>lampPost(true),()=>{put(new T.CylinderGeometry(.07,.1,4,4,1,true),W1,0,M4(0,1.8,0));for(const s of[-1,1])put(new T.OctahedronGeometry(.34,0),'#ffc65a',K.glow,M4(s*.85,2.95,0))},60,480);GR=mkGround(ST1,ST2)};
/* does a footprint touch another one? */
const corners=b=>{const c=cos(b.ry),s=sin(b.ry);return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[b.x+u*b.hx*c+v*b.hz*s,b.z-u*b.hx*s+v*b.hz*c])};
const hits=(a,b)=>{if(hypot(a.x-b.x,a.z-b.z)>hypot(a.hx,a.hz)+hypot(b.hx,b.hz))return false;const A=corners(a),B=corners(b);for(const r of[a.ry,b.ry])for(const[u,v]of[[cos(r),-sin(r)],[sin(r),cos(r)]]){const p=A.map(q=>q[0]*u+q[1]*v),q=B.map(q=>q[0]*u+q[1]*v);if(max(...p)<min(...q)||max(...q)<min(...p))return false}return true};
export const taken=(x,z,ry,hx,hz)=>{const b={x,z,ry,hx,hz};return BOX.some(o=>hits(b,o))},claim=(x,z,ry,hx,hz)=>BOX.push({x,z,ry,hx,hz});
export const clearAt=(x,z,r)=>!taken(x,z,0,r,r);
/* set a house. ry: where its door looks. Gives false when it does not fit there */
export const house=(i,x,z,ry,force)=>{const v=HV[i],a=v.o.shed===1?2.6:0,b=v.o.shed===-1?2.6:0,cx=(a-b)/2,hx=v.w/2+.4+(a+b)/2,hz=v.l/2+.5,c=cos(ry),s=sin(ry),X=x+cx*c,Z=z-cx*s,g=GR.seat(X,Z,ry,hx,hz,-cx);if(!g)return false;if(!force){if(taken(X,Z,ry,hx+1.1,hz+1.4))return false;
  if(hypot(X-ARRIVE.x,Z-ARRIVE.z)<52)return false;for(const[p,q]of[...corners({x:X,z:Z,ry,hx:hx+.6,hz:hz+.4}),[X,Z],[x+s*(hz+1),z+c*(hz+1)]]){if(river(p,q)[0]<5||fjord(p,q)>-13||runD(p,q)[0]<9||pathD(p,q)[0]<6||lakeE(p,q)<1.13)return false}for(const[p,q]of[...corners({x:X,z:Z,ry,hx:hx+.3,hz:hz+.3}),[X,Z],[X+c*hx,Z-s*hx],[X-c*hx,Z+s*hx],[X+s*hz*.5,Z+c*hz*.5],[X-s*hz,Z-c*hz]])if(paved(p,q)<.25)return false}
 const y=g.f-.18;GR.settle({...g,f:y,steps:max(0,Math.round((y-g.F)/.3)-1)},X,Z,ry,hx-.1,hz-.1,-cx,1.6,false);place(v,x,y,z,ry,1);claim(X,Z,ry,hx+.2,hz+.9);
 if(v.o.chim){const[p,q]=v.o.chim,rh=v.o.rise??v.w*.6;SMOKES.push([x+p*c+q*s,y+.62+v.up+rh+1.7,z-p*s+q*c])}
 return true};
/* along a street: both sides, doors to the street, or gable and side by turns */
const line=([x0,z0,x1,z1,w],set,gap=1.6)=>{const L=hypot(x1-x0,z1-z0),dx=(x1-x0)/L,dz=(z1-z0)/L;for(const s of[-1,1]){let t=rr(2,6);while(t<L-3){const i=pick(set),v=HV[i],q=v.w+(v.o.shed?2.6:0),nx=-dz*s,nz=dx*s,d=w+v.l/2+2.6+rr(0,4.6),x=x0+dx*(t+q/2)+nx*d,z=z0+dz*(t+q/2)+nz*d,ry=atan2(-nx,-nz)+rr(-.2,.2);if(house(i,x,z,ry))t+=q+gap+rr(.6,5);else t+=2.4}}};
export const NAMED=[];
export const town=()=>{/* round the market first, as in the picture */
 house(7,98,-22,-.62,1);house(5,14,-22,.55);house(1,16,30,1.25);house(4,1,17,1.45);house(3,98,31,-1.35);house(2,112,12,-1.45);house(5,38,-33,.12);house(6,84,-33,-.2);
 /* on the terrace under the hall */
 for(const[i,x,z,ry]of[[1,-14,-62,.25],[3,4,-58,.12],[0,22,-60,0],[2,38,-62,-.05],[4,84,-60,0],[1,101,-61,-.06],[0,118,-64,-.2],[6,134,-70,-.3]])house(i,x,z,ry,0);
 const ALL=[0,1,1,2,3,4,5,6,6,2],SM=[0,1,6,2,0];
 STREETS.forEach((s,i)=>{if(i<1||i===6||i===5)return;line(s,i<3||i===7||i===8?ALL:i>25?SM:ALL)});
 /* farms and cottages further out */
 for(let i=0;i<520;i++){const x=rr(-430,430),z=rr(-300,96),p=paved(x,z);if(p<9)continue;const e=hypot((x+0)/440,(z+90)/250);if(e>1||rnd()>.55)continue;house(pick(SM),x,z,rr(-.7,.7)+(x<0?.35:-.35))}};
/* lamps at the side of the streets, never on them */
export const lampAt=(x,z,ry,two)=>{const y=H(x,z);place(two?LAMP2:LAMP1,x,y,z,ry,1);const c=cos(ry),s=sin(ry);for(const e of two?[-1,1]:[1])lamps.push(V(x+e*.85*c,y+2.95,z-e*.85*s))};
export const streetLamps=()=>{const list=[];for(const[x0,z0,x1,z1,w]of STREETS){const L=hypot(x1-x0,z1-z0),dx=(x1-x0)/L,dz=(z1-z0)/L;let s=1;for(let t=8;t<L-3;t+=19){s=-s;const x=x0+dx*t-dz*s*(w+.8),z=z0+dz*t+dx*s*(w+.8);if(paved(x,z)<.45||river(x,z)[0]<3.5||fjord(x,z)>-11||!clearAt(x,z,.7)||list.some(q=>hypot(q[0]-x,q[1]-z)<12))continue;/* the arm reaches over the street */lampAt(x,z,atan2(-dx*s,-dz*s)*1+0*PI,false);list.push([x,z])}}};
/* small things beside the houses: wood, barrels, sledges, fences */
export const yards=()=>{const wood=mkVar(()=>firewood(0,0,0,0,5),null,170,170),two=mkVar(()=>{barrel(0,0,0);barrel(.95,0,.25,.9);crate(.3,0,1.05,.9,.4)},null,160,160),cr=mkVar(()=>{crate(0,0,0,1,.1);crate(1.05,0,.1,.9,-.2);crate(.4,.72,0,.8,.5)},null,160,160),sled=mkVar(()=>sledge(),null,170,170),well=mkVar(()=>{put(lathe([[1.1,-1],[1.15,.8],[1.25,.95],[.95,.95],[.9,.3],[.9,-.4]],12,1),ST2,K.stone);for(const s of[-1,1])box(W3,K.wood,s*1.05,1.4,0,.16,2.6,.16);put(new T.CylinderGeometry(.1,.1,2.4,6).rotateZ(PI/2),W2,K.wood,M4(0,2.0,0));roof(.95,2.35,.9,-1.5,1.5,{snow:'all',cross:.3,bw:.16});box(W2,K.wood,0,1.1,0,.4,.4,.4)},null,190,190),rack=mkVar(()=>{for(const s of[-1,1]){box(W2,K.wood,s*1.9,1.0,0,.13,2.6,.13);box(W2,K.wood,s*1.9,1.0,.45,.11,2.3,.11,0,-.35)}box(W3,K.wood,0,2.15,0,4.2,.11,.11);for(let i=0;i<8;i++)soft(()=>put(lathe([[0,0],[.13,.16],[.10,.5],[.03,.72],[.12,.86],[0,.84]],6),'#8fa3b4',K.plain,M4(-1.6+i*.46,1.28,0,[1,1,.4])))},null,150,150);
 const B=BOX.slice();for(const b of B){if(b.hx>9||rnd()<.12)continue;for(const e of[-1,1]){if(rnd()<.38)continue;const c=cos(b.ry),s=sin(b.ry),u=e*(b.hx+rr(.75,1.0)),v=rr(-.5,.5)*b.hz,x=b.x+u*c+v*s,z=b.z-u*s+v*c;if(paved(x,z)<1.9||!clearAt(x,z,.35)||fjord(x,z)>-12||river(x,z)[0]<3||abs(H(x+1,z)-H(x-1,z))>.8||abs(H(x,z+1)-H(x,z-1))>.8)continue;const q=pick([wood,wood,two,cr,sled]);place(q,x,H(x,z)-.03,z,b.ry+(q===wood?e*PI/2:rr(-.4,.4)),1);claim(x,z,b.ry,1.2,1.2)}}
 const spot=(v,n,r,x0,x1,z0,z1)=>{let k=0;for(let i=0;i<900&&k<n;i++){const x=rr(x0,x1),z=rr(z0,z1),p=paved(x,z);if(p<2.2||p>12||!clearAt(x,z,r)||fjord(x,z)>-12||river(x,z)[0]<4||abs(H(x+1.5,z)-H(x-1.5,z))>.7||abs(H(x,z+1.5)-H(x,z-1.5))>.7)continue;place(v,x,H(x,z),z,rnd()*6,1);claim(x,z,0,r,r);k++}};spot(well,8,1.8,-330,330,-240,60);spot(rack,5,2.3,-85,0,22,46);spot(rack,5,2.3,112,200,10,46)};
/* a sledge of bent wood, its nose to +z */
export const sledge=(long=2.1)=>{for(const s of[-1,1]){limb(W4,K.wood,[V(s*.36,.06,-long/2),V(s*.36,.05,long*.3),V(s*.36,.16,long*.48),V(s*.36,.62,long*.58)],[.05,.05,.05,.04],10,5,0);for(const z of[-.36,.05,.3])box(W2,K.wood,s*.36,.24,z*long,.07,.36,.07)}for(let i=0;i<5;i++)box(W3,K.board,(i-2)*.18,.44,-long*.06,.16,.06,long*.88);box(W2,K.wood,0,.40,.32*long,.86,.07,.09);box(W2,K.wood,0,.40,-.38*long,.86,.07,.09);put(new T.CylinderGeometry(.05,.05,.86,6).rotateZ(PI/2),W2,K.wood,M4(0,.62,long*.58))};
