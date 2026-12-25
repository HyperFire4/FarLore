/* The wall round the city: a foot of stone with sharpened timber on it, a walk behind the points, roofed watchtowers, gates over the streets,
   and the Dragon Gate on the road from the headland */
import {K,TAU,W0,W1,W2,W3,W4,CARVE,SH,ST1,ST2,ST3,SNOW,WARM,GOLD,RED,BLUE,CREAM,slab,band,carved,extrude,cap,drift,side,roof,prow,window_,shield,banner,lantern,limb,
 V,T,C,M4,put,box,cyl,lathe,at,soft,PI,sin,cos,abs,min,max,hypot,atan2,mix,ss} from './kit.js';
import {mkVar,place} from '../world/instancing.js';
import {chunk} from '../world/blocks.js';
import {H} from './land.js';
import {claim} from './houses.js';
import {FIRES,fire,lampHere} from './civic.js';

const WT=3.6,L6=6;/* height of the walk, length of one piece */
/* ---- one piece of wall ---- along x, its points look out to +z */
const piece=v=>()=>{const h=[1.5,1.2,.9];let y=0;box(ST3,K.stone,0,-2.6,0,L6,5.2,2.9);for(let j=0;j<3;j++){const n=4-(j%2),o=(j+v)%2?.35:0;for(let i=0;i<n;i++)box([ST1,ST2,ST3][(i*2+j+v)%3],K.stone,-L6/2+(i+.5)*L6/n,y+h[j]/2,1.18-j*.05,L6/n-.05,h[j]-.05,.5);y+=h[j]}box(ST1,K.stone,0,WT/2-.02,-.2,L6,WT-.04,2.5);
 slab(W3,K.board,0,WT,-.32,L6,.14,2.3,0,0,0,true);
 /* the sharpened logs */for(let i=0;i<10;i++){const x=-L6/2+(i+.5)*.6,t=6.3+.28*sin(i*2.1+v*3);put(new T.CylinderGeometry(.29,.29,t-WT+.5,6,1,true),i%3?W2:W1,K.wood,M4(x,(t+WT-.5)/2,1.12));put(new T.ConeGeometry(.29,.75,6,1,true),W4,K.wood,M4(x,t+.375,1.12))}
 box(W1,K.wood,0,4.4,1.45,L6,.26,.2);box(W1,K.wood,0,5.7,1.45,L6,.2,.18);box(W1,K.wood,0,5.7,.8,L6,.2,.2);box(W1,K.wood,-1.5,4.85,.35,.16,2.6,.16,0,-.45);box(W1,K.wood,1.5,4.85,.35,.16,2.6,.16,0,-.45);
 /* the rail behind the walk */for(const x of[-2.2,.8])box(W2,K.wood,x,WT+.5,-1.38,.14,1.2,.14);box(W3,K.wood,0,WT+1.05,-1.38,L6,.12,.14);box(W3,K.wood,0,WT+.6,-1.38,L6,.09,.09);
 cap(0,WT+.05,-1.05,L6-.3,.6,.16);cap(0,-.02,1.62,L6-.2,.7,.3);put(new T.BoxGeometry(L6,.12,.24),SNOW,K.cover,M4(0,4.58,1.48));
 if(v)shield(-1.1,5.05,1.62,.66,v>1?BLUE:RED,CREAM);if(v===2)shield(1.4,5.05,1.62,.66,GOLD,RED)};
const pieceLow=()=>{box(ST1,K.plain,0,-.6,0,L6,8.2,2.7);box(W2,K.plain,0,5.1,1.12,L6,3.0,.5);for(let i=0;i<5;i++)put(new T.ConeGeometry(.5,.8,4,1,true),W4,K.plain,M4(-2.4+i*1.2,6.9,1.12));put(new T.BoxGeometry(L6,.2,1.6),SNOW,K.cover,M4(0,WT+.1,-.5))};
/* stairs up to the walk, along the back of a piece */
const steps=()=>{const n=12;for(let i=0;i<n;i++){const y=WT-.3*i;box(i%2?ST1:ST2,K.stone,-2.7+i*.46,(y-3)/2,-2.2,.47,y+3,1.5)}cap(2.1,.6,-2.5,.8,.7,.1)};
/* ---- a watchtower ---- it stands with its back in the wall, the walk goes past behind it */
const tower=v=>()=>{const w=4.4,z=1.7;box(ST3,K.stone,0,-1.6,z,w+.7,7.2,w+.7);box(ST2,K.stone,0,3.9,z,w,4.2,w);for(const a of[-1,1])for(const b of[-1,1])for(let i=0;i<4;i++)box(i%2?ST1:ST3,K.stone,a*(w/2-.1),2.45+i*1.02,z+b*(w/2-.1),i%2?.9:.62,.98,i%2?.62:.9);
 slab(W1,K.log,0,7.3,z,w+.3,2.8,w+.3);for(const a of[-1,1])for(const b of[-1,1])box(W3,K.wood,a*(w/2+.12),8.6,z+b*(w/2+.12),.34,5.8,.34);for(const a of[-1,0,1])if(a)window_(a*(w/2+.16),7.4,z,.8,1.1,a*PI/2);window_(0,7.4,z+w/2+.16,.8,1.1,0);window_(0,7.4,z-w/2-.16,.8,1.1,PI);
 /* the look out under the roof */slab(W3,K.board,0,8.85,z,w+1.7,.2,w+1.7);for(let i=0;i<4;i++)at(0,0,z,i*PI/2,()=>{box(W2,K.wood,0,9.45,w/2+.72,w+1.6,1.05,.14);box(W4,K.wood,0,10.02,w/2+.72,w+1.7,.12,.2);for(const s of[-1,1]){box(W3,K.wood,s*(w/2+.68),10.4,w/2+.68,.24,3.2,.24);limb(W2,K.wood,[V(s*(w/2-.3),7.9,w/2+.1),V(s*(w/2-.3),8.8,w/2+.75)],[.12,.12],2,5,0)}box(W3,K.wood,0,11.85,w/2+.68,w+1.7,.24,.24)});
 put(lathe([[0,11.9],[4.9,11.8],[5.0,12.05],[2.6,14.6],[.9,17.4],[0,17.9]],4,1),SH[v%3],K.shingle,M4(0,0,z));put(lathe([[0,12.6],[3.9,12.78],[3.96,13.15],[2.35,14.95],[.95,17.35],[0,18.1]],4,1),SNOW,K.cover,M4(0,0,z));cyl(W3,K.wood,0,18.4,z,.07,.1,1.8,6);if(v){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,-.9,0,1.7,-.45,.1,0,0,-.04,0,-.9,-.04,1.7,-.45,.06],3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(12).fill(0),2));g.setIndex([0,1,2,3,5,4]);g.computeVertexNormals();soft(()=>put(g,v>1?BLUE:RED,K.plain,M4(0,19.2,z)))}else at(0,18.6,z,0,()=>prow(1.6,.55,W4,K.wood,GOLD));
 /* a fire basket in the look out, hung from the roof */cyl('#2b2a31',K.plain,0,11.4,z,.03,.03,1.1,4);lantern(0,10.5,z,1.5);banner(0,6.0,z+w/2+.1,1.1,2.6,v>1?BLUE:RED,0,v%2)};
const towerLow=v=>()=>{box(ST2,K.plain,0,1,1.7,4.6,10,4.6);box(W1,K.plain,0,7.4,1.7,4.8,3,4.8);box(W2,K.plain,0,9.4,1.7,6,1.1,6);box(W1,K.plain,0,10.9,1.7,4,2.2,4);put(new T.ConeGeometry(4.9,6,4,1,true).rotateY(PI/4),SH[v%3],K.plain,M4(0,14.9,1.7));put(new T.ConeGeometry(3.7,4.9,4,1,true).rotateY(PI/4),SNOW,K.cover,M4(0,15.6,1.7));for(let i=0;i<4;i++)at(0,0,1.7,i*PI/2,()=>put(new T.PlaneGeometry(.9,1.2),WARM,K.glow,M4(0,7.4,2.45)))};
/* ---- a gate over a street ---- between two towers of the wall. The middle is open 7 m wide, its doors stand folded back */
const GW=9.4;
const leaf=(w,h,c=W2)=>{slab(c,K.board,w/2,h/2,0,w,h,.24);for(const y of[.14,.5,.86])for(const s of[-1,1]){box('#2b2a31',K.plain,w*.48,h*y,s*.14,w*.92,.26,.05);for(let i=0;i<4;i++)put(new T.OctahedronGeometry(.10),'#4a4a56',K.plain,M4(w*(.14+i*.23),h*y,s*.18))}put(new T.TorusGeometry(.26,.05,5,12),GOLD,K.plain,M4(w*.82,h*.40,.24));box('#2b2a31',K.plain,w*.82,h*.40+.26,.16,.12,.12,.12)};
const gate=()=>{for(const s of[-1,1]){box(ST3,K.stone,s*4.6,-.6,0,2.2,9.2,3.4);box(ST1,K.stone,s*4.6,4.1,0,2.4,.4,3.6);box(ST2,K.stone,s*7.4,.2,-.1,3.6,6.8,2.7);carved(W4,s*3.62,-.6,1.55,.24,6.4,9);at(s*3.4,.05,-.4,s>0?PI*.5+.1:PI*.5-.1,()=>leaf(3.2,4.9));shield(s*4.6,2.8,1.72,.8,RED,CREAM);}
 /* the room over the arch */box(W3,K.wood,0,5.55,0,11.6,.5,3.8);slab(W1,K.log,0,7.0,0,10.8,2.5,3.2);for(const s of[-1,1]){box(W3,K.wood,s*5.3,7.0,0,.4,2.9,3.6);for(const f of[-1,1])window_(s*2.6,7.0,f*1.62,.9,1.0,f>0?0:PI)}for(const s of[-1,1])for(const f of[-1,1])limb(W3,K.wood,[V(s*3.5,3.9,f*1.5),V(s*2.7,5.0,f*1.5),V(s*1.6,5.4,f*1.5)],[.18,.18,.18],4,6,0);
 band(W4,0,8.3,1.75,10.4,.5,.2);at(0,0,0,PI/2,()=>roof(2.5,8.25,2.7,-5.9,5.9,{snow:'all',cross:.6,dragon:.75}));for(const s of[-1,1]){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([s*5.35,8.2,-1.7,s*5.35,8.2,1.7,s*5.35,10.4,0],3));g.setAttribute('uv',new T.Float32BufferAttribute([-1.7,0,1.7,0,0,2.4],2));g.setIndex(s>0?[1,0,2]:[0,1,2]);g.computeVertexNormals();put(g,W2,K.board)}
 banner(0,5.6,1.98,1.5,1.2,RED,0,0);for(const s of[-1,1])for(const f of[-1,1]){box(W1,K.wood,s*3.9,4.3,f*2.1,.12,.12,.9);lantern(s*3.9,3.75,f*2.4,1.1)}};
const gateLow=()=>{for(const s of[-1,1])box(ST2,K.plain,s*6.4,.2,0,5.6,7.6,2.8);box(W1,K.plain,0,6.9,0,11,3,3.4);for(const s of[-1,1])box(s?SNOW:SNOW,K.cover,0,9.6,s*1.25,11.8,.3,3.5,0,s*.82);for(const f of[-1,1])for(const s of[-1,1])put(new T.PlaneGeometry(1,1.1),WARM,K.glow,M4(s*2.6,7,f*1.75,[1,1,1],[0,f>0?0:PI,0]))};

/* ---- the line of the wall ---- x,z of its corners. A gate: g, and where it looks. Between two chains there is rock or water */
const DG={x:-163,z:42,ry:-.31};
const CHAINS=[
 [[-129.5,52],{...DG,g:'dragon',w:16},[-196,28],[-224,8],{x:-228,z:-5.5,ry:-PI/2,g:'gate'},[-229,-60],[-228,-120],[-227,-176],{x:-213,z:-212,ry:PI+.17,g:'gate',w:GW},[-176,-228],[-152.5,-231]],
 [[-126.5,-229],[-84,-246],[-42.5,-258]],[[-12,-259],[30,-262],[78,-262],{x:120,z:-261,ry:PI-.38,g:'gate'},[166,-262],[213.5,-271]],
 [[310.5,-271],[303,-214],[299,-150],[296,-88],{x:291,z:-32.5,ry:PI/2-.26,g:'gate'},[284,8],[262,42],[252,72]]];
export const wall=()=>{const P=[1,2,0].map(v=>mkVar(piece(v),pieceLow,60,1500)),ST=mkVar(steps,()=>box(ST1,K.plain,0,.4,-2.2,5.4,3.4,1.5),60,600),TW=[0,1,2].map(v=>mkVar(tower(v),towerLow(v),80,2200)),GA=mkVar(gate,gateLow,90,1800),IN=[20,-110];
 let k=0,tn=0;const towerAt=(x,z,ry,y)=>{place(TW[tn++%3],x,y,z,ry,1);claim(x+sin(ry)*1.7,z+cos(ry)*1.7,ry,3.2,3.4)};
 const out=(a,b)=>{const nx=-(b[1]-a[1]),nz=b[0]-a[0],s=(a[0]-IN[0])*nx+(a[1]-IN[1])*nz>0?1:-1,l=hypot(nx,nz);return atan2(nx*s/l,nz*s/l)};
 for(const CH of CHAINS){let from=null;const dirs=[];CH.forEach((q,i)=>{if(!q.g){if(from)leg(from,q,i===CH.length-1);else from=q;from=q;return}
   const w=q.w??GW,c=cos(q.ry),s=sin(q.ry),e=[[q.x-c*w,q.z+s*w],[q.x+c*w,q.z-s*w]];if(from&&hypot(e[1][0]-from[0],e[1][1]-from[1])<hypot(e[0][0]-from[0],e[0][1]-from[1]))e.reverse();if(from)leg(from,e[0],true);from=e[1];const y=H(q.x,q.z);claim(q.x,q.z,q.ry,w,5);
   if(q.g==='gate'){place(GA,q.x,y-.06,q.z,q.ry,1);for(const g of[-1,1]){const o=V(g*3.9,3.7,2.4).applyMatrix4(M4(q.x,y,q.z,[1,1,1],[0,q.ry,0]));lampHere(o.x,o.y,o.z)}}else{claim(q.x+s*22,q.z+c*22,q.ry,15,17);dragonGate(q.x,y,q.z,q.ry)}});
  /* one straight run: pieces that lean with the ground, a tower where it starts and ends */
  function leg(a,b,last){const L=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,Math.round(L/L6)),ry=out(a,b),dx=(b[0]-a[0])/n,dz=(b[1]-a[1])/n,l=L/n,h=Array.from({length:n+1},(_,i)=>H(a[0]+dx*i,a[1]+dz*i)),y=h.map((v,i)=>i&&i<n?(h[i-1]+v*2+h[i+1])/4:v),flip=(dx*cos(ry)-dz*sin(ry))>0?1:-1;
   for(let i=0;i<n;i++){const x=a[0]+dx*(i+.5),z=a[1]+dz*(i+.5),yy=(y[i]+y[i+1])/2-.1,sl=(y[i+1]-y[i])/l*flip,m=M4(x,yy,z,[l/L6,1,1],[0,ry,0]),e=m.elements;e[1]+=sl*l/L6;const o={x,y:yy+3,z,s:1,m};P[(i*7+k)%3].list.push(o);claim(x,z,ry,l/2+.1,3.1);if(i===1||n<3&&!i)ST.list.push({...o,m:m.clone()})}
   k++;const T0=(x,z,yy)=>towerAt(x,z,ry,yy-.1);T0(a[0],a[1],y[0]);if(last)T0(b[0],b[1],y[n]);const mid=Math.floor(L/52);for(let j=1;j<=mid;j++){const i=Math.round(n*j/(mid+1));T0(a[0]+dx*i,a[1]+dz*i,y[i])}}}
 waterGate();sledgeArch()};

/* ---- where the river comes in: an arch between two towers, with a grating down to the water ---- */
const waterGate=()=>{const x=-139.5,z=-230,y=20.3;claim(x,z,0,14,3);chunk(()=>at(x,y,z,0,()=>{for(const s of[-1,1]){box(ST3,K.stone,s*11.3,-5.5,0,4.4,17,3.4);box(ST2,K.stone,s*8.6,-6.5,0,1.6,13,2.8)}
  const n=11,R=8.0;for(let i=0;i<n;i++){const a=PI*(i+.5)/n;box(i%2?ST1:ST2,K.stone,cos(a)*(R+.55),-1.9+sin(a)*4.3+.2,0,1.5,2.6,2.9,0,0,a-PI/2)}box(ST1,K.stone,0,3.05,0,22.6,1.7,2.7);slab(W3,K.board,0,3.95,-.32,24,.14,2.3,0,0,0,true);
  for(let i=0;i<9;i++)box('#33333d',K.plain,-6.4+i*1.6,-3.6,.2,.2,11,.2);for(const h of[-6.5,-4,-1.5])box('#33333d',K.plain,0,h,.2,15.6,.2,.26);
  for(let i=0;i<40;i++){const X=-11.7+i*.6,t=6.4+.28*sin(i*2.1);put(new T.CylinderGeometry(.29,.29,t-WT+.5,6,1,true),i%3?W2:W1,K.wood,M4(X,(t+WT-.5)/2+.2,1.12));put(new T.ConeGeometry(.29,.75,6,1,true),W4,K.wood,M4(X,t+.575,1.12))}for(const h of[4.7,5.9])box(W1,K.wood,0,h,1.45,24,.24,.2);box(W3,K.wood,0,WT+1.4,-1.38,24,.12,.14);for(let i=0;i<9;i++)box(W2,K.wood,-10+i*2.5,WT+.85,-1.38,.14,1.2,.14);for(let i=-2;i<3;i++)shield(i*3.2,5.3,1.62,.7,i%2?RED:BLUE,CREAM)}),1300)};
/* the sledge run leaves the peaks through this arch of timber */
const sledgeArch=()=>{const x=-27.2,z=-258.5;chunk(()=>{const y=max(H(-42,z),H(-13,z));at(x,y,z,0,()=>{for(const s of[-1,1]){carved(W4,s*11.4,-8,0,.5,17.6,12);cyl(W1,K.wood,s*11.4,-2,0,.75,.85,9,9);box(W3,K.wood,s*13.4,8.2,0,4.4,.5,.5);box(W2,K.wood,s*13.4,5.4,0,4.4,.4,.4)}box(W3,K.wood,0,8.6,0,25,.7,.7);box(W2,K.wood,0,7.2,0,22.6,.36,.4);for(let i=0;i<9;i++)box(W2,K.wood,-9.6+i*2.4,7.9,0,.2,1.2,.2);cap(0,8.95,0,24,.7,.26);for(const s of[-1,1])at(s*12.3,8.9,0,s>0?0:PI,()=>prow(3,1,W4,K.wood,GOLD));banner(-4,7.0,.05,1.4,2.2,BLUE,0,1);banner(4,7.0,.05,1.4,2.2,RED,0,0);for(const s of[-1,1]){cyl('#2b2a31',K.plain,s*7.6,6.7,0,.03,.03,1,4);lantern(s*7.6,5.8,0,1.2);lampHere(s*7.6,5.7,0)}})},1300)};

/* =============== THE DRAGON GATE =============== */
const dragonGate=(x,y,z,ry)=>{const HERE=(f,d=2600)=>chunk(()=>at(x,y,z,ry,f),d);
 HERE(()=>{for(const s of[-1,1])at(s*8.6,0,0,0,()=>{/* two towers of stone that grow narrower */
   put(lathe([[4.9,-6],[4.6,0],[4.45,.9],[4.0,1.1],[3.5,10.6],[3.9,11.2],[3.9,11.8],[0,11.8]],8,1),ST3,K.stone);for(const[h,r]of[[2.4,3.95],[6.6,3.72]])put(lathe([[r-.3,h-.3],[r+.16,h-.25],[r+.12,h+.25],[r-.3,h+.3]],8,1),ST1,K.stone);
   for(let i=0;i<8;i++){const a=(i+.5)*TAU/8;if(i%2)window_(sin(a)*3.36,9.2,cos(a)*3.36,.8,1.3,a)}
   /* the timber room on it, and its roof */put(new T.CylinderGeometry(3.7,3.5,3.0,8),W1,K.board,M4(0,13.3,0,[1,1,1],[0,PI/8,0]));for(let i=0;i<8;i++){const a=i*TAU/8+PI/8;box(W3,K.wood,sin(a)*3.7,13.3,cos(a)*3.7,.4,3.2,.4,a);const b=a+PI/8;window_(sin(b)*3.42,13.4,cos(b)*3.42,1.0,1.3,b)}
   put(lathe([[0,14.8],[5.2,14.6],[5.3,14.9],[3.0,17.4],[1.2,21.6],[0,22.2]],8,1),SH[0],K.shingle);put(lathe([[0,15.7],[4.2,15.9],[4.28,16.3],[2.8,18.0],[1.2,21.7],[0,22.5]],8,1),SNOW,K.cover);put(lathe([[.3,22],[.34,22.6],[.12,23],[.2,23.4],[0,24.6]],8),GOLD,K.gold);
   for(let i=0;i<3;i++)at((i-1)*2.51,5.0,i===1?3.55:2.51,(i-1)*PI/4,()=>box(W1,K.wood,0,0,-.18,.3,.3,.4));for(let i=0;i<3;i++)shield((i-1)*2.51,5.0,i===1?3.55:2.51,.95,[RED,GOLD,BLUE][i],CREAM,(i-1)*PI/4,-.05)});
  /* the arch: carved posts, and a wall of timber over the doors */
  box(ST2,K.stone,0,-1.6,0,11,3.1,6.2);for(const s of[-1,1]){box(ST2,K.stone,s*5.0,4.6,0,1.6,10,4.6);carved(W4,s*4.3,-.1,2.7,.55,10.4,14);cyl(W2,K.wood,s*4.3,.5,2.7,.75,.9,1.2,10);put(new T.TorusGeometry(.6,.1,6,16).rotateX(PI/2),GOLD,K.gold,M4(s*4.3,9.4,2.7))}
  slab(W1,K.log,0,12.2,0,11.4,4.6,4.4);box(W3,K.wood,0,10.1,0,12,.8,5.6);band(W4,0,10.2,2.95,9.6,1.1,.3);box(W3,K.wood,0,10.2,2.65,9.6,1.0,.6);for(const f of[-1,1])for(const q of[-3.2,-1.1,1.1,3.2])window_(q,12.6,f*2.24,1.0,1.5,f>0?0:PI);
  box(W3,K.wood,0,14.4,0,11.6,.4,4.8);at(0,0,0,PI/2,()=>roof(3.6,14.3,4.4,-6.2,6.2,{snow:'low',boards:[0,0],c:SH[1]}))});
 /* the doors stand ajar: whoever comes walks in between them */
 HERE(()=>{for(const s of[-1,1])at(s*4.15,.02,.2,s>0?PI-1.05:1.05,()=>{const w=4.0,h=9.4;slab(W2,K.board,w/2,h/2,0,w,h,.42);for(const y of[.10,.30,.50,.70,.90]){for(const f of[-1,1]){box('#2f2e37',K.plain,w*.48,h*y,f*.24,w*.94,.36,.08);for(let i=0;i<5;i++)put(new T.OctahedronGeometry(.16),'#565664',K.plain,M4(w*(.10+i*.19),h*y,f*.31))}}for(const f of[-1,1]){put(new T.TorusGeometry(1.1,.14,7,26),GOLD,K.gold,M4(w*.52,h*.60,f*.34));for(let i=0;i<3;i++)put(new T.TorusGeometry(.52,.10,6,18),GOLD,K.gold,M4(w*.52+sin(i*TAU/3)*.42,h*.60+cos(i*TAU/3)*.42,f*.36));put(new T.TorusGeometry(.42,.08,6,16),'#2f2e37',K.plain,M4(w*.86,h*.34,f*.36));box('#2f2e37',K.plain,w*.86,h*.34+.44,f*.28,.2,.2,.2)}})},1500);
 /* the two dragons lean out over the road */
 HERE(()=>{for(const s of[-1,1])at(s*5.6,9.6,1.6,-PI/2+s*.30,()=>{prow(9.6,3.9,'#a8682f',K.wood,GOLD);/* collars of gold and a beam that holds the neck */for(const[h,q]of[[2.2,1.75],[4.3,1.8]])put(new T.TorusGeometry(1.55,.22,7,22).rotateX(PI/2),GOLD,K.gold,M4(q,h,0));box(W1,K.wood,.4,-.3,0,3.6,1.4,2.2)})},2600);
 /* torches and shields, and stone lions of snow at the foot */
 HERE(()=>{for(const s of[-1,1]){for(const[X,Z]of[[s*4.3,3.6],[s*12.2,2.6]]){box(W1,K.wood,X,3.6,Z-.15,.2,.2,2.1);cyl('#2f2e37',K.plain,X,3.9,Z+.9,.42,.2,.7,9);fire(X,4.15,Z+.9,.9,1.5)}box(W1,K.wood,s*4.6,3.6,-2.5,.2,.2,1.2);cyl('#2f2e37',K.plain,s*4.6,3.9,-2.9,.34,.16,.6,9);fire(s*4.6,4.1,-2.9,.7,1.4);
   box(ST1,K.stone,s*6.6,.3,6.6,2.4,1.9,2.4);cap(s*6.6,1.24,6.6,2.3,2.3,.2);cyl('#2f2e37',K.plain,s*6.6,1.9,6.6,.95,.5,.9,10);fire(s*6.6,2.2,6.6,1.5,1.5);drift(s*8.4,0,5.2,2.4,.8,1.6);for(const e of[-.7,.7])box(W1,K.wood,s*8.6+e,10.4,3.4,.12,.12,1.0);banner(s*8.6,10.4,3.86,1.7,3.6,s>0?RED:BLUE,0,s>0?0:1);if(s>0)lampHere(0,8,0)}/* so many fires close together would blind him */for(const f of FIRES.slice(-8))f.q=.13},900)};
