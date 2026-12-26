/* The harbour: a quay of stone, wooden piers, longships with dragon heads, rowing boats, the shipyard and the lighthouse */
import {K,TAU,W0,W1,W2,W3,W4,CARVE,SH,ST1,ST2,ST3,SNOW,WARM,GOLD,RED,BLUE,CREAM,slab,band,carved,extrude,loft,quilt,cap,drift,side,roof,prow,window_,door,barrel,crate,firewood,sack,shield,lantern,limb,ST,
 V,T,C,M4,put,box,cyl,lathe,tube,at,soft,PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,rnd,rr,pick} from './kit.js';
import {mkVar,place} from '../world/instancing.js';
import {chunk} from '../world/blocks.js';
import {H,fjord,quayZ,QX0,QX1,QY,YARD,LIGHT} from './land.js';
import {claim,lampAt} from './houses.js';
import {fire,lampHere} from './civic.js';

/* where the wall of the quay meets the water */
export const edge=x=>{let z=quayZ(x)-16;while(fjord(x,z)<-.6&&z<96)z+=.25;return z};
const TOP=QY+.06;
/* piers: x, length, width, and how far they turn */
export const PIERS=[[-66,24,3.6,.10],[-22,27,4,.04],[24,30,4.4,0],[70,30,4.4,0],[112,28,4,-.05],[152,24,3.6,-.12]];
export const quay=()=>{const X=[];for(let x=QX0+2;x<=QX1-2;x+=4)X.push([x,edge(x)]);const n=X.length;
 for(let k=0;k<n-1;k+=11)chunk(()=>{for(let i=k;i<min(n-1,k+11);i++){const[a,az]=X[i],[b,bz]=X[i+1],q=(P,u,c,kd)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex([0,1,2,2,1,3]);g.computeVertexNormals();put(g,c,kd)};
   /* the walk: trodden like the streets, then snow; the wall below it leans a little */
   const o=ST.noInk;ST.noInk=true;q([a,TOP,az-3.2,a,TOP,az,b,TOP,bz-3.2,b,TOP,bz],[-2,0,-1.4,0,-2,0,-1.4,0],'#f3f8ff',K.snow);q([a,TOP-.02,az-9,a,TOP,az-3.2,b,TOP-.02,bz-9,b,TOP,bz-3.2],[-1.5,0,-2,0,-1.5,0,-2,0],'#f3f8ff',K.snow);ST.noInk=o;q([a,TOP,az,a,-6.5,az+1.0,b,TOP,bz,b,-6.5,bz+1.0],[0,0,0,1,1,0,1,1],ST2,K.stone);
   const L=hypot(b-a,bz-az),ry=atan2(-(bz-az),b-a),mx=(a+b)/2,mz=(az+bz)/2;if(!PIERS.some(p=>abs(mx-p[0])<p[2]/2+1.6)){box(i%2?ST1:ST3,K.stone,mx,TOP+.10,mz-.35,L-.08,.44,.95,ry);cap(mx,TOP+.30,mz-.35,L-.3,.86,.16,ry)}box(ST3,K.stone,mx,.35,mz+.55,L+.02,1.3,.7,ry);if(i%3===1)put(new T.TorusGeometry(.32,.06,6,12),'#2b2a31',K.plain,M4(mx,2.6,mz+.17,[1,1,1],[-.1,ry,0]))}
  /* the two ends run into the bank */if(!k||k+11>=n-1){const e=k?n-1:0,[a,az]=X[e],s=k?1:-1;box(ST1,K.stone,a+s*1.2,-1.0,az-6,3.4,10.2,14);cap(a+s*1.2,TOP+.03,az-6,3.3,13.6,.2)}},500)};
/* ---- a pier with stone steps down to it ---- the origin is the edge of the quay, it runs out along +z */
const PY=1.25;
const pier=(L,w)=>{const n=9,r=(TOP-PY)/n,d=.44;for(let i=0;i<n;i++)box(i%2?ST1:ST2,K.stone,0,TOP-r*(i+1)-3.0,-.2+d*(i+.5),w+.5,6.0,d+.02);for(const s of[-1,1]){box(ST3,K.stone,s*(w/2+.55),TOP-3.4,1.0,.6,7.6,2.6);cap(s*(w/2+.55),TOP+.38,1.0,.6,2.5,.15)}
 const z0=n*d-.3,m=Math.round((L-z0)/.55);for(let i=0;i<m;i++)slab(pick([W2,W3,W3]),K.wood,rr(-.05,.05),PY-.07,z0+(i+.5)*(L-z0)/m,w+rr(0,.14),.14,(L-z0)/m-.03);for(const s of[-1,1])box(W1,K.wood,s*(w/2-.45),PY-.28,(z0+L)/2,.26,.28,L-z0);
 const k=Math.round((L-z0)/4.4);for(let i=0;i<=k;i++){const z=mix(z0+.5,L-.35,i/k);for(const s of[-1,1]){cyl(W2,K.wood,s*(w/2+.02),-2.2,z,.19,.21,9.0,8);cap(s*(w/2+.02),2.28,z,.44,.44,.16)}box(W1,K.wood,0,PY-.5,z,w+.3,.24,.24);if(i<k&&i%2===0){/* snow swept to one side */quilt(M4(i%4?w/2-1.1:-w/2+.15,PY-.02,z+4.0,[1,1,1],[-PI/2,0,0]),.95,0,3.6,{t:.16,lo:.1,hi:.2,step:.5,hang:0})}}};
/* half the room inside a hull at the height y. t: where along the boat, -1 to 1 */
const room=(t,y,{br,sh,ke},skin=.05)=>{const s=sh(t),k=ke(t),q=(y-k)/(s-k);if(q<=0)return 0;const a=Math.acos(1-min(1,q)**(1/.82));return max(0,sin(a)*br(t)*(1+.10*cos(a))-skin)};
/* a deck of planks that closes the boat from side to side, so that no water ever stands in it. y: its height */
export const deck=(L,q,y,n,c,k=K.wood)=>{const R=[],T0=(e)=>{let t=0;while(t<1&&room(e*t,y,q)>.02)t+=.01;return e*t},a=T0(-1),b=T0(1);for(let i=0;i<=n;i++){const t=mix(a,b,i/n),w=max(.02,room(t,y,q)),z=t*L/2;R.push([[-w,y-.10,z],[-w,y,z],[w,y,z],[w,y-.10,z]])}
 loft(R,c,k,{uv:(i,j)=>[[0,.1,1,1.1,1.2][j]*2.4,i/n*L*.8]});for(let i=1;i<n;i++){const t=mix(a,b,i/n),w=room(t,y,q)-.02;if(w>.12)box(W0,K.plain,0,y+.004,t*L/2,w*2,.012,.035)}};
/* a line of foam where the hull cuts the water, at the height y */
const foam=(L,q,y,w)=>{const P=[],ix=[],u=[],n=22;for(const s of[-1,1])for(let i=0;i<=n;i++){const t=-.985+1.97*i/n,b=room(t,y,q,-.02),z=t*L/2,o=w*(.55+.45*sin(i*2.3+s))*(b>0?1:0);P.push(s*b,y+.03,z,s*(b+o),y+.03,z);u.push(0,0,0,0);if(i<n){const e=P.length/3-2;s>0?ix.push(e,e+2,e+1,e+1,e+2,e+3):ix.push(e,e+1,e+2,e+1,e+3,e+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();const o=ST.noInk;ST.noInk=true;soft(()=>put(g,'#e6f4fb',K.plain));ST.noInk=o};
/* how deep they lie: the water stands this far over (or under) the middle of the hull. The decks are well above it */
const SHIPY=.12,ROWY=.10;
/* the shape of a hull: L long, B half its breadth. t runs from -1 at the stern to 1 at the bow */
export const hull=(L,B,D,up,o={})=>{const br=t=>B*max(.03,(1-abs(t)**2.5))**.78,sh=t=>D*.55+up*abs(t)**2.9,ke=t=>-D*.45+(up*.72)*abs(t)**4.4,N=o.n??18,M=o.m??6,R=[],sec=(t,inn)=>{const b=max(.02,br(t)-inn),s=sh(t),k=ke(t)+inn*.9,z=t*L/2*(1-inn*.012),P=[];for(let j=-M;j<=M;j++){const a=j/M*PI/2;P.push([sin(a)*b*(1+.10*cos(a)),mix(k,s,(1-cos(a))**.82),z])}return P};
 for(let i=0;i<=N;i++){const t=-1+2*i/N,A=sec(t,0),I=sec(t,.13).reverse();R.push([...A,...I])}const q=M*2+1;loft(R,o.c??W2,K.log,{uv:(i,j)=>[i*L/N,j<q?abs(j-M)*.42+.1:3+(j-q)*.4]});return{br,sh,ke}};
/* the stays of the mast: to the neck of the dragon, to the tail, and two to each side */
const ROPES=({br,sh})=>{const L=21;return[[0,sh(1)+1.05,L/2+.28],[0,sh(1)+.55,-L/2-.18],...[-.34,.02].flatMap(t=>[1,-1].map(s=>[s*(br(t)+.03),sh(t)+.10,t*L/2]))]};
export const ship=(col=[RED,CREAM],sail=true,dry=false)=>{const L=21,B=2.35,q=hull(L,B,2.5,2.5),{br,sh}=q;deck(L,q,.44,18,W3);if(!dry)foam(L,q,-SHIPY,.28);
 /* a rail on the edge of the planks, the inner floor and the benches */
 for(const s of[-1,1])limb(W4,K.wood,Array.from({length:13},(_,i)=>{const t=-.97+1.94*i/12;return V(s*(br(t)+.02),sh(t)+.03,t*L/2)}),[.11,.11],26,6,0);for(let i=0;i<6;i++){const z=-5.6+i*2.1;if(i===3||dry&&i>1&&i<5)continue;box(W3,K.wood,0,.92,z,room(z/L*2,.92,q)*2+.06,.11,.44);for(const s of[-1,1])box(W2,K.wood,s*.9,.66,z,.12,.5,.36);if(i%2&&!dry)cap(.4,.96,z,1.7,.4,.12)}
 for(const s of[-1,1])for(let i=0;i<8;i++){const z=-5.4+i*1.5,t=z/L*2;shield(s*(br(t)+.16),sh(t)-.10,z,.52,col[i%2],i%2?col[0]:col[1],s*PI/2,0,6)}
 at(0,sh(1)-1.1,L/2-.5,-PI/2,()=>prow(4.3,1.15,W3,K.wood,GOLD));at(0,sh(1)-1.1,-L/2+.5,PI/2,()=>limb(W3,K.wood,[V(0,-.2,0),V(.7,1.4,0),V(.6,2.9,0),V(-.1,3.6,0),V(-.65,3.1,0),V(-.35,2.6,0),V(.0,2.85,0)],[.40,.34,.27,.22,.18,.14,.10],22,8,0));
if(dry)return;
 /* mast, yard with the sail rolled up on it, and the ropes */
 cyl(W4,K.wood,0,4.9,.7,.13,.19,9.6,9);box(W1,K.wood,0,.62,.7,.8,.5,1.4);if(sail){at(0,8.4,.95,.5,()=>{cyl(W4,K.wood,0,0,0,.02,.02,.02,3);put(new T.CylinderGeometry(.09,.09,7.6,7).rotateZ(PI/2),W4,K.wood);const P=[];for(let i=0;i<=8;i++)P.push(V(-3.5+i*.875,-.30-.16*abs(sin(i*PI/2)),.05));limb(CREAM,K.plain,P,[.14,.30,.33,.30,.33,.30,.14],20,7,.1);for(let i=1;i<8;i+=2)put(new T.TorusGeometry(.30,.035,5,10).rotateY(PI/2),W2,K.plain,M4(-3.5+i*.875,-.36,.05));limb(SNOW,K.cover,P.slice(1,8).map(p=>p.clone().add(V(0,.32,0))),[.08,.16,.13,.17,.08],16,6,.1)})}
 {const o=ST.noInk;ST.noInk=true;soft(()=>{for(const[x,y,z]of ROPES(q))tube('#7a5c3e',K.plain,[V(0,9.35,.7),V(x*.5,(9.35+y)/2-.12,(z+.7)/2),V(x,y,z)],.05,.05,6,5);
  /* the yard hangs from the mast, and its ends are held from above and from the rail */if(sail){const e=s=>V(s*3.6*cos(.5),8.4,.95-s*3.6*sin(.5));for(const s of[-1,1]){tube('#7a5c3e',K.plain,[V(0,9.35,.7),e(s)],.035,.035,2,4);const t=-.62,E=V(s*(br(t)+.02),sh(t)+.05,t*L/2),m=e(s).lerp(E,.5);m.y-=.25;tube('#7a5c3e',K.plain,[e(s),m,E],.035,.035,6,4)}}});ST.noInk=o}
 /* where the ropes end: a ring of rope round the neck at both ends, wooden blocks on the rail, a band of iron at the top of the mast */
 cyl('#2b2a31',K.plain,0,9.35,.7,.19,.19,.22,9);if(sail)box('#2b2a31',K.plain,0,8.4,.82,.34,.26,.42);ROPES(q).forEach(([x,y,z],i)=>i<2?put(new T.TorusGeometry(i?.34:.40,.07,6,12).rotateX(PI/2),'#a88a5c',K.wood,M4(0,y,z,[1,1,1],[i?.25:-.1,0,0])):box(W1,K.wood,x,y,z,.16,.30,.20));
 /* the oar he steers with, and oars laid along the middle */soft(()=>{at(B*.62,1.35,-L/2+3.6,0,()=>{limb(W4,K.wood,[V(0,1.0,.3),V(.35,-.6,-.2),V(.55,-2.2,-.7)],[.06,.07,.06],6,6,0);put(new T.BoxGeometry(.09,1.5,.5),W4,K.wood,M4(.55,-2.3,-.72,[1,1,1],[.3,0,.1]))});for(let i=0;i<3;i++)put(new T.CylinderGeometry(.05,.05,6.2,6).rotateX(PI/2),W4,K.wood,M4(-.45+i*.16,1.02+(i%2)*.10,-2.2,[1,1,1],[.02,.03*i,0]))});
 cap(0,.44,5.9,1.9,2.4,.25);cap(0,.44,-6.6,1.8,1.6,.22);barrel(.7,.44,-3.6,.7);crate(-.6,.44,3.0,.8,.3)};
const shipLow=col=>()=>{{const q=hull(21,2.35,2.5,2.5,{n:9,m:2});deck(21,{...q,br:t=>q.br(t)*.94},.55,7,W3,K.plain)}cyl(W4,K.plain,0,4.9,.7,.15,.2,9.6,5);at(0,8.1,.95,.5,()=>box(CREAM,K.plain,0,0,0,7.2,.6,.5));for(const s of[-1,1])box(col,K.plain,s*2.42,1.35,0,.14,.8,11);at(0,2.8,10,-PI/2,()=>limb(W3,K.plain,[V(0,0,0),V(.9,1.4,0),V(.5,3.4,0),V(1.5,3.9,0)],[.4,.3,.26,.3],6,5,0));at(0,2.8,-10,PI/2,()=>limb(W3,K.plain,[V(0,0,0),V(.7,1.4,0),V(.3,3.1,0)],[.4,.3,.14],5,5,0));const o=ST.noInk;ST.noInk=true;soft(()=>{for(const[y,z]of[[4.9,10.7],[4.4,-10.6]])tube('#7a5c3e',K.plain,[V(0,9.35,.7),V(0,y,z)],.045,.045,1,3)});ST.noInk=o};
const rowboat=()=>{const L=6.2,q=hull(L,1.0,1.1,.55,{n:12,m:4,c:W3}),{br,sh}=q;deck(L,q,.08,9,W2);foam(L,q,-ROWY,.14);for(const s of[-1,1])limb(W4,K.wood,Array.from({length:9},(_,i)=>{const t=-.97+1.94*i/8;return V(s*(br(t)+.01),sh(t)+.02,t*L/2)}),[.055,.055],16,5,0);for(const z of[-1.5,0,1.5]){box(W2,K.wood,0,.36,z,room(z/L*2,.36,q)*2+.04,.07,.34);box(W2,K.wood,0,.21,z,.10,.28,.26)}soft(()=>{for(const s of[-1,1])put(new T.CylinderGeometry(.035,.035,3.4,5).rotateX(PI/2),W4,K.wood,M4(s*.3,.45,.2,[1,1,1],[.02,s*.1,0]))});cap(0,.08,2.05,.6,.7,.16)};
export let BOATS=[];
export const boats=()=>{const A=mkVar(()=>ship([RED,CREAM]),shipLow(RED),95,1300),B=mkVar(()=>ship([BLUE,GOLD]),shipLow(BLUE),95,1300),R=mkVar(rowboat,()=>{const q=hull(6.2,1,1.1,.55,{n:6,m:2});deck(6.2,{...q,br:t=>q.br(t)*.92},.15,5,W2,K.plain)},70,520);
 PIERS.forEach(([px,L,w,a],i)=>{const z=edge(px),c=cos(a),s=sin(a);chunk(()=>at(px,0,z,a,()=>{pier(L,w);if(i%2===0){barrel(w/2-.7,PY,L-2.2,.9);crate(-w/2+.8,PY,L-6,.9,.2)}else{crate(w/2-.8,PY,L-3,1,.1);sack(w/2-.7,PY,L-4.4,1)}for(const e of[-1,1]){const X=e*(w/2+.02),Z=L-.35;cyl(W1,K.wood,X,3.3,Z,.09,.11,2.6,6);lantern(X,4.75,Z,1.1);lampHere(X,4.6,Z)}}),620);
  /* the ropes that hold the ships: from the rail to the posts of the pier */
  chunk(()=>at(px,0,z,a,()=>soft(()=>{const z0=3.66,k=Math.round((L-z0)/4.4),posts=[...Array(k+1)].map((_,j)=>mix(z0+.5,L-.35,j/k));for(const[u,t]of i%2===0?[[w/2+3.1,L-8.5],[-w/2-3.1,L-7]]:[[w/2+3.1,L-8.5]])for(const e of[-1,1]){const g=u>0?1:-1,q=.5,X=u-g*(2.35*(1-q**2.5)**.78+.04),Y=SHIPY+1.375+2.5*q**2.9+.10,Z=t+e*q*10.5,p=posts.reduce((m,o)=>abs(o-Z+e*1.6)<abs(m-Z+e*1.6)?o:m),A=g*(w/2+.02);tube('#a88a5c',K.wood,[V(X-g*-.05,Y,Z),V((X+A)/2,min(Y,1.95)-.35,(Z+p)/2),V(A+g*.2,1.95,p)],.05,.05,7,5);put(new T.TorusGeometry(.23,.06,5,12).rotateX(PI/2),'#a88a5c',K.wood,M4(A,1.95,p));box(W1,K.wood,X,Y-.02,Z,.14,.22,.3)}})),300);
  /* ships lie along both sides, small boats between them */
  const put1=(v,u,t,y,r)=>place(v,px+u*c+t*s,y,z-u*s+t*c,a+r,1);put1(i%2?A:B,w/2+3.1,L-8.5,SHIPY,i%3===1?PI:0);if(i%2===0)put1(i%4?B:A,-w/2-3.1,L-7,SHIPY,.03);else{put1(R,-w/2-1.7,L-5,ROWY,.05);put1(R,-w/2-1.8,L-13,ROWY,PI-.08)}});
 for(const[x,z,r]of[[-92,104,.9],[-30,122,1.9],[6,95,.4],[140,100,2.6],[92,120,-1.1]])place(R,x,ROWY,z,r,1);place(A,-98,SHIPY,66,.55,1);place(B,-34,SHIPY,150,1.35,1);
 /* lanterns and goods along the quay */
 for(let x=-82;x<QX1-8;x+=15.5){if(PIERS.some(p=>abs(p[0]-x)<4))continue;const z=edge(x)-2.2;lampAt(x,z,PI/2*(x%2?1:1),false)}
 chunk(()=>{for(const x of[-50,-38,4,46,94,132]){const z=edge(x)-4.6;at(x,TOP,z,rr(-.3,.3),()=>{barrel(0,0,0);barrel(1,0,.3);crate(2.2,0,0,1.1,.2);crate(2.1,.8,.05,.8,-.2);sack(-1,0,.3)})}},300)};

/* ---- the shipyard: a longship that is still being built stands on its cradle ---- */
export const shipyard=()=>{const{x,z,y}=YARD;claim(x,z,0,16,16);chunk(()=>at(x-2,y,z-1,2.1,()=>{/* its bow looks at the water */
  const L=21,B=2.35,Y=1.55;at(0,Y+1.1,0,0,()=>{const br=t=>B*max(.03,(1-abs(t)**2.5))**.78,sh=t=>1.375+2.5*abs(t)**2.9,ke=t=>-1.125+1.8*abs(t)**4.4;/* the keel, the ribs, and planks up to half the height */limb(W4,K.wood,Array.from({length:13},(_,i)=>{const t=-1+2*i/12;return V(0,ke(t)-.05,t*L/2)}),[.2,.2],26,6,0);
   for(let i=0;i<13;i++){const t=-.86+1.72*i/12,P=[];for(let j=-6;j<=6;j++){const a=j/6*PI/2;P.push(V(sin(a)*br(t)*(1+.1*cos(a)),mix(ke(t),sh(t),(1-cos(a))**.82),t*L/2))}limb(W4,K.wood,P,[.10,.10],16,5,0)}
   const M=5,R=[];for(let i=0;i<=18;i++){const t=-1+2*i/18,s=inn=>{const P=[],lim=.62+.10*sin(i*1.7);for(let j=-M;j<=M;j++){const a=j/M*PI/2*lim;P.push([sin(a)*max(.02,br(t)+.06-inn)*(1+.1*cos(a)),mix(ke(t),sh(t),(1-cos(a))**.82)-.05+inn*.8,t*L/2])}return P};R.push([...s(0),...s(.1).reverse()])}loft(R,W2,K.log,{uv:(i,j)=>[i*L/18,abs(j%11-M)*.4]});
   at(0,ke(1)+.9,L/2-.3,-PI/2,()=>prow(4.6,1.15,W4,K.wood,CARVE))});
  for(const q of[-6.5,-2.2,2.2,6.5]){box(W1,K.wood,0,.2,q,5.2,.45,.5);for(const s of[-1,1]){box(W1,K.wood,s*1.9,1.35,q,.26,2.6,.3,0,0,s*.36);cap(s*2.3,.40,q,.6,.5,.12)}box(W1,K.wood,0,.85,q,.6,1.3,.5)}
  /* scaffold on one side */for(const q of[-6,-2,2,6]){box(W2,K.wood,-4.3,1.6,q,.15,3.8,.15);box(W2,K.wood,-3.1,1.2,q,.15,2.4,.15);box(W2,K.wood,-3.7,2.3,q,1.4,.12,.12)}for(const e of[-3.95,-3.45])slab(W3,K.board,e,2.42,0,.46,.08,13);box(W2,K.wood,-4.3,3.35,0,.1,.1,12.4);
  /* timber and tools */for(let i=0;i<9;i++)put(new T.CylinderGeometry(.24,.26,7,8).rotateX(PI/2),i%2?W2:W3,K.wood,M4(5.6+(i>6?i-7:i%4)*.52+(i>3?.26:0)+(i>6?.26:0),.24+(i>3?.44:0)+(i>6?.44:0),-1.5));cap(6.4,1.36,-1.5,1.1,6.6,.2);for(const q of[-4,1])box(W1,K.wood,6.5,-.55,q,2.8,1.15,.3);for(const q of[5,8.2])box(W1,K.wood,5.4,-.45,q,1.2,1.1,.26);for(let i=0;i<4;i++)slab(W4,K.board,5.4,.12+i*.13,6.6,1.0,.10,4.4,.04*i);barrel(4.4,0,3.8);lantern(-4.3,3.75,6);lampHere(-4.3,3.6,6)}),620)};

/* ---- the lighthouse on the far shore ---- a tower of field stones with a fire on top */
export const lighthouse=()=>{const x=LIGHT.x+8,z=LIGHT.z,y=LIGHT.y;chunk(()=>at(x,y,z,-2.4,()=>{put(lathe([[4.9,-3],[4.7,.2],[4.0,.6],[3.0,15.4],[3.7,16.2],[3.7,16.7],[0,16.7]],16,1),ST2,K.stone);for(const h of[4.5,9.6]){put(new T.TorusGeometry(mix(4.0,3.0,h/15.4)+.05,.16,6,20).rotateX(PI/2),ST3,K.stone,M4(0,h,0))}cap(0,16.68,0,1,1,.02);
  for(let i=0;i<8;i++){const a=i*TAU/8;cyl(W2,K.wood,sin(a)*3.1,18.5,cos(a)*3.1,.14,.16,3.8,6);const b=(i+.5)*TAU/8;box(W3,K.wood,sin(b)*2.9,17.7,cos(b)*2.9,2.35,.13,.13,b);box(W3,K.wood,sin(b)*2.9,17.2,cos(b)*2.9,2.35,.1,.1,b)}
  put(lathe([[0,20.3],[4.1,20.2],[4.2,20.45],[2.4,22.3],[1.3,24.2],[0,26.2]],12,1),SH[0],K.shingle);put(lathe([[0,21.4],[3.0,21.62],[3.05,21.95],[2.2,22.75],[1.35,24.35],[0,26.45]],12),SNOW,K.cover);put(new T.CylinderGeometry(.9,.6,.7,10),'#3a3a44',K.plain,M4(0,17.0,0));fire(0,17.3,0,1.7,1.4);
  at(0,.2,3.75,0,()=>door(0,.4,.3,1.3,2.3));box(ST1,K.stone,0,.1,4.9,2.4,.9,1.8);for(const[h,a]of[[5.6,0],[8.8,.6],[12,-.4]])at(0,h,0,a,()=>window_(0,0,mix(4.0,3.0,h/15.4)+.02,.8,1.1));
  /* a keeper's cottage leans on it */}),900)};
