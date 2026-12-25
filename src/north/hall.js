/* The Great Hall on its hill and the Rune Library on its crag. Both can be walked into */
import {K,TAU,W0,W1,W2,W3,W4,CARVE,SH,ST1,ST2,ST3,SNOW,WARM,GOLD,RED,BLUE,CREAM,slab,band,carved,extrude,quilt,cap,drift,side,roof,prow,dragonHead,window_,door,barrel,crate,firewood,sack,shield,banner,lantern,chimney,limb,ST,
 V,T,C,M4,put,box,cyl,lathe,tube,at,soft,PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,rnd,rr,pick} from './kit.js';
import {chunk} from '../world/blocks.js';
import {S,mat,inkM} from '../world/ink.js';
import {buildGeo} from '../world/instancing.js';
import {HALL,CRAG} from './land.js';
import {claim,SMOKES} from './houses.js';
import {fire,lampHere} from './civic.js';

export const tri=(W,y,h,z,c,f,k=K.board)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-W,y,z,W,y,z,0,y+h,z],3));g.setAttribute('uv',new T.Float32BufferAttribute([-W,0,W,0,0,h],2));g.setIndex(f>0?[0,1,2]:[1,0,2]);g.computeVertexNormals();put(g,c,k)};
/* a gable with two faces: boards outside, boards inside */
const gable2=(W,y,h,z,c)=>{tri(W,y,h,z+.08,c,1);tri(W,y,h,z-.08,c,-1)};
/* carved posts under a beam, as in a cloister */
const arcade=(x0,x1,z,y,h,n,ry=0)=>{const L=x1-x0;for(let i=0;i<=n;i++){const x=x0+i*L/n;cyl(W3,K.wood,x,y+h/2,z,.17,.21,h,8);cyl(W4,K.wood,x,y+h-.2,z,.34,.2,.4,8);cyl(W4,K.wood,x,y+.16,z,.26,.32,.32,8);if(i<n)for(const s of[-1,1])box(W2,K.wood,x+(s>0?.5:L/n-.5),y+h-.55,z,.13,1.3,.13,0,0,-s*.8)}box(W2,K.wood,(x0+x1)/2,y+h+.12,z,L+.4,.28,.32);box(W2,K.wood,(x0+x1)/2,y+1.0,z,L,.14,.12);for(let x=x0+.45;x<x1;x+=.75)box(W3,K.wood,x,y+.52,z,.09,.95,.07)};
const F=1.8,NZ=8.5,AZ=13,X1=30;
const candle=(x,y,z)=>{cyl('#f3ead2',K.plain,x,y+.13,z,.05,.05,.26,6);put(new T.OctahedronGeometry(.07,0),WARM,K.glow,M4(x,y+.36,z,[1,1.8,1]))};
const wheel=(x,y,z)=>at(x,y,z,0,()=>{put(new T.TorusGeometry(1.25,.09,6,20).rotateX(PI/2),W4,K.wood);for(const a of[0,PI/2])box(W3,K.wood,0,0,0,2.4,.12,.14,a);for(let i=0;i<8;i++)candle(sin(i*TAU/8)*1.25,.08,cos(i*TAU/8)*1.25);soft(()=>{cyl('#2b2a31',K.plain,0,1.7,0,.03,.03,3.4,5)});lampHere(0,.4,0)});
export const greatHall=()=>{const{x,z,y}=HALL;claim(x,z,0,35,25);const HERE=f=>chunk(()=>at(x,y,z,0,f),2500);
 HERE(()=>{/* the foot of field stones, and the floor */
  box(ST1,K.stone,0,F/2-1.6,0,68,F+3.1,36);box(ST2,K.stone,0,F-.12,0,68.6,.24,36.6);slab(W2,K.board,0,F+.03,0,60.6,.08,26);for(const s of[-1,1])slab(W2,K.board,s*24,F+.025,0,13,.08,33);
  for(let i=0;i<6;i++)box(i%2?ST1:ST2,K.stone,0,F-.3*(i+1)-1,18.56+i*.5,11,2,.52);for(const s of[-1,1]){box(ST3,K.stone,s*6.1,.3,19.6,1.2,3.4,3.4);cap(s*6.1,1.98,19.6,1.2,3.3,.2);for(const t of[-1])at(s*6.1,2,20.4,0,()=>{cyl('#3a3a44',K.plain,0,.45,0,.55,.3,.9,9);fire(0,.85,0,1.0,1.5)})}
  for(const s of[-1,1])for(const e of[-1,1]){cap(s*22,F,e*17.7,24,.8,.14)}
  /* long walls, with an opening for the door */
  for(const s of[-1,1]){slab(W1,K.log,s*10.0,F+2.6,AZ,15.2,5.2,.36);box(W3,K.wood,s*2.55,F+2.6,AZ,.5,5.4,.6)}box(W3,K.wood,0,F+5.3,AZ,35,.34,.5);slab(W1,K.log,0,F+2.6,-AZ,35,5.2,.36);box(W3,K.wood,0,F+5.3,-AZ,35,.34,.5);
  for(const e of[-1,1])for(const X of[-14.6,-6.2,6.2,14.6]){window_(X,F+2.7,e*(AZ+.19),1.2,1.7,e>0?0:PI);at(X,F+2.7,e*(AZ-.2),e>0?PI:0,()=>{put(new T.PlaneGeometry(1.1,1.6),WARM,K.glow,M4(0,0,.03));box(W3,K.wood,0,0,.05,.09,1.7,.08);box(W3,K.wood,0,0,.05,1.2,.09,.08);for(const q of[-1,1])box(W3,K.wood,q*.62,0,.04,.12,1.9,.1)})}
  /* the covered walk along front and back */
  for(const e of[-1,1]){for(const s of[-1,1]){if(e>0)arcade(min(s*6.4,s*17),max(s*6.4,s*17),e*16.4,F,3.3,4);}if(e<0)arcade(-17,17,e*16.4,F,3.3,12)}
  for(const[a,b,s]of[[-17.4,-6.2,1],[6.2,17.4,1],[-17.4,17.4,-1]])at(0,0,0,PI/2,()=>side(-s,AZ-.1,F+5.3,17.5,F+3.35,a,b,{snow:'all',c:SH[1]}));
 });
 HERE(()=>{/* the roofs of the aisles and the high walls of the nave with their row of windows */
  at(0,0,0,PI/2,()=>{for(const s of[-1,1])side(s,NZ-.1,F+8.7,AZ+.9,F+5.35,-18,18,{snow:s<0?'low':'all',c:SH[2],t:.3})});
  for(const e of[-1,1]){slab(W1,K.log,0,F+9.9,e*NZ,X1*2,3.4,.4);box(W3,K.wood,0,F+8.3,e*NZ,X1*2,.4,.62);box(W3,K.wood,0,F+11.7,e*NZ,X1*2+.6,.42,.62);for(let i=0;i<8;i++){const X=-15.4+i*4.4;window_(X,F+10.15,e*(NZ+.21),1.0,1.35,e>0?0:PI);at(X,F+10.15,e*(NZ-.22),e>0?PI:0,()=>{put(new T.PlaneGeometry(1,1.35),WARM,K.glow,M4(0,0,.02));box(W3,K.wood,0,0,.03,.08,1.35,.06)})}}
  /* the ends */for(const s of[-1,1]){slab(W1,K.log,s*X1,F+5.9,0,.4,11.8,26);at(0,0,0,PI/2,()=>gable2(NZ,F+11.7,9.9,s*X1,W2));box(W3,K.wood,s*(X1+.06),F+11.8,0,.5,.45,18);box(W3,K.wood,s*(X1+.12),F+15.4,0,.3,.3,10.4);box(W3,K.wood,s*(X1+.12),F+15.6,0,.34,8,.34);for(const q of[-1,1])box(W3,K.wood,s*(X1+.1),F+14,q*3.3,.26,5.2,.26,0,q*.75);window_(s*(X1+.12),F+13.7,1.9,1.3,1.5,s*PI/2);window_(s*(X1+.12),F+13.7,-1.9,1.3,1.5,s*PI/2);shield(s*(X1+.35),F+17.6,0,1.0,RED,CREAM,s*PI/2);
   for(const q of[-7.5,0,7.5])window_(s*(X1+.21),F+3.4,q,1.3,1.8,s*PI/2)}
  /* the great roof */at(0,0,0,PI/2,()=>roof(NZ+1.5,F+9.95,11.7,-X1-1.7,X1+1.7,{t:.42,c:SH[0],snow:'low',dragon:2.0,gold:true,bw:.62,cross:1.7,step:2.4}));
 });
 HERE(()=>{/* the lantern house that rides on the ridge */
  const Y=F+18.6;slab(W1,K.log,0,Y+2.2,0,9.4,7.4,8.4);for(const a of[-1,1])for(const b of[-1,1])box(W3,K.wood,a*4.7,Y+2.2,b*4.2,.42,7.5,.42);box(W3,K.wood,0,Y+5.8,0,10,.4,9);for(const e of[-1,1]){for(const X of[-2.8,0,2.8])window_(X,Y+4.3,e*4.21,1.3,1.6,e>0?0:PI);window_(e*4.71,Y+4.3,-1.6,1.2,1.6,e*PI/2);window_(e*4.71,Y+4.3,1.6,1.2,1.6,e*PI/2)}
  at(0,0,0,PI/2,()=>{gable2(4.2,Y+5.8,5.4,-4.7,W2);gable2(4.2,Y+5.8,5.4,4.7,W2);roof(5.3,Y+4.6,6.8,-5.9,5.9,{t:.34,c:SH[2],snow:'low',dragon:1.6,gold:true,bw:.5,cross:1.3})});
  /* the wings at both ends, their gables look to the city and to the mountains */
  for(const s of[-1,1])at(s*24,0,0,0,()=>{const W=6.4;for(const e of[-1,1]){slab(W1,K.log,0,F+3.2,e*16.6,W*2,6.4,.4);gable2(W,F+6.4,8.2,e*16.6,W2);for(const q of[-1,1]){box(W3,K.wood,q*W,F+3.2,e*16.6,.46,6.5,.46);box(W3,K.wood,q*W*.5,F+3.2,e*16.7,.26,6.4,.26);box(W3,K.wood,q*2.9,F+8.5,e*16.75,.24,4.6,.24,0,0,q*.55)}box(W3,K.wood,0,F+6.4,e*16.7,W*2+.7,.42,.5);box(W3,K.wood,0,F+9.6,e*16.72,W*1.05,.28,.3);for(const q of[-1,0,1])window_(q*3.2,F+3.1,e*16.81,1.3,1.9,e>0?0:PI);window_(0,F+8.2,e*16.75,1.6,1.8,e>0?0:PI);shield(0,F+11.2,e*16.70,.8,BLUE,GOLD,e>0?0:PI)}
    for(const e of[-1,1])for(const q of[-1,1]){slab(W1,K.log,q*W,F+3.2,e*14.8,.4,6.4,3.6)}
    /* over the aisles the wall goes on up to the roof of the wing */for(const q of[-1,1]){box(W3,K.wood,q*W,F+6.35,0,.4,.4,33)}
    for(const e of[-1,1]){/* it ends at the wall of the nave. Above that wall only its ridge goes on, step by step, into the great roof, so that nothing hangs in the hall */
     const R=(a,b,top,o)=>roof((W+1.3)*top/10,F+15-top,top,e>0?a:-b,e>0?b:-a,{t:.34,c:SH[1],...o});R(13,18.1,10,{snow:s<0?'all':'high',dragon:1.45,gold:false,bw:.5,cross:1.2,boards:e>0?[0,1]:[1,0]});R(10.6,13.02,9.1,{snow:'high',boards:[0,0]});R(8.35,10.62,7.65,{snow:'high',boards:[0,0]});for(const[a,b,top]of[[7.5,8.4,3.1],[6.6,7.55,2.1],[5.7,6.65,1.1]])R(a,b,top,{snow:null,boards:[0,0]})}});
 });
 HERE(()=>{/* the porch: a carved gate under its own steep gable */
  const W=4.9;for(const s of[-1,1]){slab(W1,K.log,s*W,F+3.4,15.4,.4,6.8,5.2);carved(W4,s*W,F,18.0,.44,7.0,12);carved(W4,s*2.75,F,17.9,.34,6.6,10);band(W4,s*3.85,F+3.3,17.75,1.5,6.2,.2)}box(W3,K.wood,0,F+6.75,17.9,W*2+1.4,.5,.8);band(W4,0,F+6.75,18.34,W*2+1.2,.62,.1);gable2(W,F+6.9,6.4,17.7,W2);
  for(const s of[-1,1])box(W3,K.wood,s*2.2,F+8.6,17.85,.26,4.0,.26,0,0,s*.62);put(new T.TorusGeometry(1.15,.14,7,24),GOLD,K.gold,M4(0,F+9.2,17.98));for(let i=0;i<4;i++)box(GOLD,K.gold,0,F+9.2,17.98,2.2,.1,.1,0,0,i*PI/4);
  roof(W+1.25,F+5.5,9.0,11,19.4,{t:.34,c:SH[2],snow:'low',dragon:1.75,gold:true,bw:.55,cross:1.4,boards:[0,1]});
  /* two doors that stand open */for(const s of[-1,1])at(s*2.4,F,13.1,s*1.75,()=>{slab(W3,K.board,0,2.5,0,.0001+2.3,5,.18);for(const q of[1,2.5,4])box('#2b2a31',K.plain,0,q,0,2.3,.14,.26);band(W4,0,2.5,.10,.5,4.8,.04);band(W4,0,2.5,-.10,.5,4.8,.04,PI)});
  for(const s of[-1,1]){banner(s*3.86,F+6.2,17.87,1.3,4.2,s<0?RED:BLUE,0,s>0?1:0);lantern(s*1.9,F+5.7,17.9,1.5);lampHere(s*1.9,F+5.2,18.4)}
  /* chimneys of the two big hearths, from the floor through the roof of the aisle */
  for(const s of[-1,1])at(s*11.4,0,11.0,0,()=>{box(ST3,K.stone,0,F+2.8,.6,4.0,5.6,2.4);box(ST1,K.stone,0,F+12.4,.1,1.9,20.0,1.9);box(ST2,K.stone,0,F+22.5,.1,2.3,.4,2.3);for(const q of[-1,1])cap(q*.85,F+22.7,.1,.5,2.2,.18);box(ST2,K.stone,0,F+2.7,-.7,3.4,.34,.5);box('#201d24',K.plain,0,F+1.3,-.58,2.4,2.2,.16);fire(0,F+.25,-1.0,1.0,1.3);box(ST2,K.stone,0,F+.12,-1.2,3.6,.24,1.5);const v=V(0,F+23,.1).applyMatrix4(ST.base);SMOKES.push([v.x,v.y,v.z,2.2])});
 });
 HERE(()=>{/* ---- inside ---- two rows of carved pillars */
  for(const e of[-1,1])for(let i=0;i<8;i++){const X=-22.75+i*6.5;carved(i%2?W3:W4,X,F,e*(NZ-.05),.48,8.2,12);cyl(W2,K.wood,X,F+.3,e*(NZ-.05),.62,.74,.6,10);cyl(W4,K.wood,X,F+7.8,e*(NZ-.05),.95,.5,.8,10);for(const s of[-1,1])box(W3,K.wood,X+s*1.1,F+7.4,e*(NZ-.05),.26,2.6,.26,0,0,-s*.85);/* the beam across the nave, and the rafters */
   if(e>0){box(W2,K.wood,X,F+11.6,0,.42,.5,NZ*2+.4);box(W2,K.wood,X,F+16.2,0,.32,.34,8.2);box(W2,K.wood,X,F+14,0,.34,4.6,.34);for(const s of[-1,1])box(W2,K.wood,X,F+16.4,s*4.5,.3,.34,13.2,0,s*.868)}}
  box(W2,K.wood,0,F+21.0,0,X1*2,.4,.4);
  /* two long fires with tables and benches */
  for(const s of[-1,1]){const cx=s*13.6;for(const e of[-1,1]){box(ST2,K.stone,cx,F+.24,e*1.25,14.4,.5,.42);box(ST2,K.stone,cx+e*7.1,F+.24,0,.42,.5,2.2)}box('#241f22',K.plain,cx,F+.13,0,13.9,.16,2.2);for(let i=0;i<5;i++){fire(cx-5.4+i*2.7,F+.2,0,1.05,1.25,i%2===0);for(const q of[-.5,.5])put(new T.CylinderGeometry(.13,.15,1.7,6).rotateZ(PI/2),W1,K.wood,M4(cx-5.4+i*2.7,F+.32,q*.6,[1,1,1],[0,q,0]))}
   for(const e of[-1,1]){const Z=e*4.7;slab(W3,K.board,cx,F+.95,Z,13.4,.14,1.5,0,0,0,true);for(let i=0;i<4;i++)box(W2,K.wood,cx-5.4+i*3.6,F+.45,Z,.24,.9,1.1);for(const q of[-1,1]){slab(W2,K.board,cx,F+.52,Z+q*1.35,13.2,.11,.5,0,0,0,true);for(let i=0;i<4;i++)box(W1,K.wood,cx-5.4+i*3.6,F+.24,Z+q*1.35,.18,.48,.4)}
    for(let i=0;i<9;i++){const X=cx-5.9+i*1.45,q=i%2?.42:-.42;put(new T.CylinderGeometry(.24,.17,.07,10),i%3?W4:'#9aa0ac',K.plain,M4(X,F+1.06,Z+q));put(lathe([[0,0],[.09,.01],[.11,.12],[.10,.26],[0,.24]],8),i%2?'#b56a3a':W4,K.plain,M4(X+.4,F+1.02,Z+q*.8))}for(const X of[-4.4,0,4.4]){candle(cx+X,F+1.02,Z);candle(cx+X+.16,F+1.02,Z+.08)}for(const X of[-2.6,2.6]){put(new T.CylinderGeometry(.42,.42,.06,12),W4,K.wood,M4(cx+X,F+1.05,Z));put(new T.SphereGeometry(.28,8,6),'#c07a3a',K.plain,M4(cx+X,F+1.2,Z,[1.3,.8,1]))}}}
  for(const X of[-16.25,-3.25,3.25,16.25])wheel(X,F+8.0,0);
  /* the high seat, on steps against the back wall, between two dragon posts */
  for(let i=0;i<3;i++)slab(i%2?W2:W3,K.board,0,F+.15+i*.3,-10.6-i*.45,8.2-i*1.0,.30,4.6-i*.9);at(0,F+.9,-11.4,0,()=>{slab(W3,K.board,0,.45,0,1.9,.9,1.2);slab(W3,K.board,0,1.9,-.55,2.1,3.8,.2);band(W4,0,3.95,-.5,2.6,.6,.3);for(const s of[-1,1]){box(W3,K.wood,s*.95,1.15,.05,.24,.2,1.3);band(W4,s*.92,2.0,-.42,.34,3.6,.2);at(s*1.0,3.9,-.5,s>0?0:PI,()=>prow(1.7,.62,W4,K.wood,GOLD));at(s*.95,1.2,.7,-PI/2,()=>dragonHead(-.1,-.2,0,.42,0,W4))}box('#e9edf4',K.cover,0,.95,.08,1.7,.12,1.1);tri(.0,0,0,0,W3,1)});
  for(const s of[-1,1]){at(s*3.6,F,-11.2,s>0?-.5:PI+.5,()=>{});carved(W4,s*4.7,F,-11.4,.34,5.0,10);at(s*4.7,F+4.8,-11.4,-PI/2,()=>prow(2.4,.8,W4,K.wood,GOLD));at(s*3.2,F,-7.6,0,()=>{cyl('#3a3a44',K.plain,0,.55,0,.12,.34,1.1,8);cyl('#3a3a44',K.plain,0,1.2,0,.5,.2,.36,9);fire(0,1.3,0,.7,1.4)});banner(s*8.3,F+5.0,-12.81,1.5,3.8,s<0?RED:BLUE,0,s<0?0:1);banner(s*2.2+0,F+5.0,-12.81,1.0,2.6,s<0?BLUE:RED,0,1)}
  /* shields along the nave, hung between the pillars */for(const e of[-1,1])for(let i=0;i<7;i++){const X=-19.5+i*6.5;if(!X&&e>0)continue;shield(X,F+8.35,e*(NZ-.32),.62,[RED,BLUE,GOLD][i%3],CREAM,e>0?PI:0)}
  /* the west wing: barrels and stores. The east wing: pelts, chests and weapons */
  for(let i=0;i<4;i++){barrel(-29,F+.05,10.5+i*1.1,1.05,false);barrel(-29,F+.05,-10.5-i*1.1,1.05,false);if(i<3)barrel(-29.1,F+1.02,11.0+i*1.1,1,false)}slab(W3,K.board,-24,F+1.0,-14.6,7,.14,1.4,0,0,0,true);for(const s of[-1,1])box(W2,K.wood,-24+s*3,F+.5,-14.6,.3,1,1.2);for(let i=0;i<5;i++)sack(-27+i*1.1,F+.05,14.6,1,i%2?'#b89c6e':'#a58a62');for(let i=0;i<4;i++)soft(()=>put(lathe([[0,-.1],[.3,-.3],[.34,-.8],[.2,-1.3],[0,-1.4]],8),'#a8553a',K.plain,M4(-26+i*1.4,F+3.66,-15.4)));box(W2,K.wood,-24,F+3.6,-15.4,6.6,.12,.12);for(const s of[-1,1])box(W2,K.wood,-24+s*3,F+3.6,-15.95,.12,.12,1.1);
  for(const q of[-1,1]){at(28.6,F+.05,q*13.5,-PI/2,()=>{slab(W3,K.board,0,.4,0,2.2,.8,1.1);put(new T.CylinderGeometry(.55,.55,2.2,10,1,false,-PI/2,PI).rotateZ(PI/2),W3,K.wood,M4(0,.8,0,[1,.8,1]));for(const s of[-.8,0,.8])box(GOLD,K.gold,s,.62,.56,.16,1.0,.06)})}for(let i=0;i<5;i++){const X=20.6+i*1.7;soft(()=>{cyl(W4,K.wood,X,F+1.7,-16.1,.045,.045,3.3,6);put(new T.ConeGeometry(.13,.6,4),'#aab0bc',K.plain,M4(X,F+3.6,-16.1))})}box(W2,K.wood,24,F+2.4,-16.2,8.6,.14,.14);put(new T.CylinderGeometry(1.9,1.9,.06,14),'#7a6a58',K.plain,M4(24,F+.1,10,[1.3,1,.9]));put(new T.CylinderGeometry(1.7,1.7,.06,14),'#d9d4c8',K.plain,M4(24.5,F+.1,-9,[1.3,1,.9]));for(const s of[-1,1]){wheel(s*24,F+5.8,13.2);box(W2,K.wood,s*24,F+9.3,13.2,8.6,.36,.34)}
 })};

/* =============== THE RUNE LIBRARY =============== */
const BK=['#a8362c','#2c5f96','#4f7a45','#b8862c','#6b4a7a','#8a4a2c','#d8c7a0','#3a6a6a'];
/* a run of books: n of them side by side from x on */
const books=(x,y,z,w,h=.42)=>{let a=0;while(a<w-.05){const b=rr(.10,.2),g=h*rr(.7,1);if(rnd()<.10){a+=.16;continue}box(pick(BK),K.plain,x+a+b/2,y+g/2,z,b-.015,g,.26);a+=b}};
const shelf=(w,h,n)=>{box(W1,K.wood,0,h/2,-.17,w,h,.06);for(const s of[-1,1])box(W3,K.wood,s*(w/2-.05),h/2,0,.1,h+.1,.4);for(let i=0;i<=n;i++){box(W3,K.wood,0,i*h/n+.04,0,w,.08,.4);if(i<n)books(-w/2+.12,i*h/n+.08,.02,w-.24,h/n*.72)}};
let globe=null;
export const library=()=>{const{x,z,y}=CRAG,R=6.4,FL=1.2,Y2=20.8,N=28;claim(x,z,0,9,9);claim(x+9.5,z-8.5,0,5,5);const HERE=(f,fa=2500)=>chunk(()=>at(x,y,z,0,f),fa);
 /* a piece of a round wall. a0 to a1: angles, 0 looks south */
 const ring=(r0,r1,y0,y1,a0,a1,c,k,n=N)=>{const m=max(1,Math.round((a1-a0)/TAU*n));for(let i=0;i<m;i++){const a=mix(a0,a1,(i+.5)/m),r=(r0+r1)/2,w=2*r1*Math.tan((a1-a0)/m/2)+.02;slab(c,k,sin(a)*r,(y0+y1)/2,cos(a)*r,w,y1-y0,r1-r0,a)}};
 const DA=.215,AN=2.3,AA=.30;
 HERE(()=>{/* foot of stone, with a doorway to the south and one to the reading room */
  put(new T.CylinderGeometry(R+1.5,R+1.9,FL+2.6,N),ST1,K.stone,M4(0,FL/2-1.3,0));put(new T.CylinderGeometry(R-.1,R-.1,.1,N),W2,K.wood,M4(0,FL+.03,0));for(const[a,b]of[[DA,AN-AA],[AN+AA,TAU-DA]])ring(R,R+1.0,FL,FL+3.1,a,b,ST2,K.stone);ring(R,R+.95,FL+3.1,FL+8.0,0,TAU,ST2,K.stone);put(lathe([[R+.95,FL+7.9],[R+1.3,FL+8.0],[R+1.25,FL+8.35],[R+.4,FL+8.6]],N,1),ST3,K.stone);for(let i=0;i<14;i++)cap(sin(i*TAU/14)*(R+1.0),FL+8.35,cos(i*TAU/14)*(R+1.0),2.4,.5,.12,i*TAU/14);
  for(let i=0;i<5;i++)box(i%2?ST1:ST2,K.stone,0,FL-.24*(i+1)-1,R+1.6+i*.5,3.6,2,.52);at(0,FL,R+1.0,0,()=>{for(const s of[-1,1])band(W4,s*1.5,1.65,.05,.4,3.3,.5);band(W4,0,3.4,.06,3.9,.55,.55)});at(-1.25,FL,R+.4,-1.35,()=>slab(W3,K.board,0,1.5,0,2.4,3.0,.14));
  at(0,FL,0,0,()=>{for(const s of[-1,1])at(s*2.6,0,R+2.0,0,()=>{cyl(W1,K.wood,0,.95-FL/2,0,.08,.12,3.9+FL,6);lantern(0,3.1,0,1.2);lampHere(0,3,0)})});
  /* the drum of timber */ring(R-.15,R+.35,FL+8.0,Y2+3.6,0,TAU,W2,K.board);for(let i=0;i<14;i++){const a=(i+.5)*TAU/14;box(W3,K.wood,sin(a)*(R+.42),FL+14,cos(a)*(R+.42),.4,12.2,.34,a)}for(const h of[8.9,13.4,18.6])put(new T.TorusGeometry(R+.45,.22,6,N).rotateX(PI/2),W4,K.wood,M4(0,FL+h,0));
  for(let i=0;i<7;i++)for(const[h,o]of[[11,0],[16,.5]]){const a=(i+o)*TAU/7+.1;window_(sin(a)*(R+.36),FL+h,cos(a)*(R+.36),1.0,1.9,a);at(sin(a)*(R-.18),FL+h,cos(a)*(R-.18),a+PI,()=>{put(new T.PlaneGeometry(1,1.9),WARM,K.glow);box(W3,K.wood,0,0,.02,.09,1.9,.06)})}
  for(let i=0;i<5;i++){const a=1.2+i*.95;if(abs(a-AN)<.4)continue;window_(sin(a)*(R+.97),FL+5.6,cos(a)*(R+.97),.8,1.5,a)}
 });
 HERE(()=>{/* the walk round the star room, on carved brackets */
  put(lathe([[R-.1,Y2-.32],[R+2.9,Y2-.32],[R+2.9,Y2],[R-.1,Y2]],N,1),W2,K.wood);{const g=new T.RingGeometry(R-.1,R+2.9,N).rotateX(-PI/2);put(g,W2,K.wood,M4(0,Y2+.012,0));}for(let i=0;i<14;i++){const a=(i+.5)*TAU/14,s=sin(a),c=cos(a);at(s*(R+1.5),Y2-1.3,c*(R+1.5),a,()=>{box(W3,K.wood,0,-.1,.0,.3,.3,3.6,0,-.72)});carved(W3,s*(R+2.7),Y2,c*(R+2.7),.17,3.3,8);cap(s*(R+2.7),Y2+1.1,c*(R+2.7),.01,.01,.01)}
  for(let i=0;i<28;i++){const a=i*TAU/28,s=sin(a),c=cos(a),w=2*(R+2.7)*Math.tan(TAU/56)+.06;box(W3,K.wood,s*(R+2.7),Y2+1.05,c*(R+2.7),w,.14,.18,a);box(W3,K.wood,s*(R+2.7),Y2+.35,c*(R+2.7),w,.1,.12,a);for(const q of[-.5,0,.5])box(W2,K.wood,s*(R+2.7)+c*q*.95,Y2+.6,c*(R+2.7)-s*q*.95,.08,1.0,.08,a);box(SNOW,K.cover,s*(R+2.72),Y2+1.17,c*(R+2.72),w-.1,.10,.24,a);box(W3,K.wood,s*(R+2.7),Y2+3.4,c*(R+2.7),w,.3,.3,a)}
  put(lathe([[R-.4,Y2+3.62],[R+3.5,Y2+3.30],[R+3.55,Y2+3.62],[R+.6,Y2+5.9],[2.4,Y2+10.6],[.2,Y2+15.2],[0,Y2+15.3]],N,1),SH[0],K.shingle);{const g=lathe([[0,Y2+3.6],[R+3.3,Y2+3.34]],N,1);}
  put(lathe([[R+.9,Y2+5.66],[R+3.62,Y2+3.46],[R+3.66,Y2+3.90],[R+1.4,Y2+5.62],[R+.4,Y2+6.35]],N),SNOW,K.cover);put(lathe([[2.9,Y2+9.7],[2.7,Y2+10.7],[1.4,Y2+13.0],[.3,Y2+15.5],[0,Y2+15.6]],N),SNOW,K.cover);
  put(new T.CylinderGeometry(R-.1,R-.1,.12,N),W2,K.wood,M4(0,Y2+3.66,0));
  cyl(GOLD,K.gold,0,Y2+17.2,0,.05,.12,3.8,7);put(new T.SphereGeometry(.42,10,8),GOLD,K.gold,M4(0,Y2+16.4,0));at(0,Y2+18.6,0,.6,()=>dragonHead(-.2,-.9,0,.9,0,GOLD,K.gold));
  for(let i=0;i<4;i++)at(0,Y2+5.4,0,i*PI/2+.5,()=>at(0,0,R+.2,0,()=>{slab(W1,K.log,0,1.1,-.8,1.7,2.4,2.2);tri(.85,2.3,1.0,.31,W2,1);window_(0,1.3,.31,.9,1.2);roof(1.25,2.0,1.6,-2.2,.75,{snow:'all',boards:[0,1],cross:.3,bw:.18,step:.8})}))
 });
 HERE(()=>{/* ---- inside ---- the stair winds up the wall once round, with books all the way */
  const n=65,r=(Y2-FL)/n,da=(TAU*1.02)/n,A0=DA+.35;const ang=i=>A0+da*i;
  for(let i=0;i<n;i++){const a=ang(i+.5),Y=FL+r*(i+1);at(sin(a)*(R-1.35),0,cos(a)*(R-1.35),a,()=>{slab(i%2?W3:W4,K.wood,0,Y-.09,0,(R-.3)*da+.08,.18,2.3);if(i%3===0)box(W2,K.wood,0,Y-.42,.1,.2,.55,2.1);if(i%2===0){box(W3,K.wood,0,Y+.5,-1.1,.07,1.0,.07)}});
   if(i%5===2&&i>6){const h=2.5;at(sin(a)*(R-.36),Y+.32,cos(a)*(R-.36),a+PI,()=>{if(i<n-5)shelf(2.1,h,4)})}}
  {const P=[],Q=[];for(let i=0;i<=n;i+=2){const a=ang(i+.5),p=V(sin(a)*(R-2.45),FL+r*(i+1)+1.02,cos(a)*(R-2.45));P.push(p)}limb(W4,K.wood,P,[.075,.075],120,6,0)}
  /* shelves on the ground floor, where the stair is high above */for(let i=0;i<7;i++){const a=2.95+i*.42;if(a>TAU-DA-.30)break;at(sin(a)*(R-.3),FL+.06,cos(a)*(R-.3),a+PI,()=>shelf(2.3,3.6,6))}
  /* the rune stone in the middle, ringed by a low table */put(lathe([[1.5,FL],[1.45,FL+.4],[1.1,FL+.5],[0,FL+.52]],12,1),ST3,K.stone);runeStone(0,FL+.4,0,1.5,6.2,.9,.3);
  for(const a of[3.35,4.25,5.15])at(sin(a)*2.85,FL+.05,cos(a)*2.85,a,()=>{slab(W3,K.board,0,.85,0,1.5,.1,.8);for(const s of[-1,1])box(W2,K.wood,s*.6,.42,0,.12,.85,.6);put(new T.BoxGeometry(.5,.05,.36),CREAM,K.plain,M4(-.2,.93,0,[1,1,1],[0,.2,0]));candle(.5,.9,.1)});lampHere(0,FL+3,2.6);lampHere(0,FL+10,0);
 },900);
 HERE(()=>{/* the star room */
  const n=65,A1=DA+.35+TAU*1.02,G=1.02;/* its floor leaves a gap over the last steps */
  {const m=30,a0=A1+.02,a1=A1+TAU-G;for(let i=0;i<m;i++){const a=mix(a0,a1,(i+.5)/m),w=2*(R-.1)*Math.tan((a1-a0)/m/2)+.03;const s=new T.Shape();const h=(a1-a0)/m/2+.002;s.moveTo(-sin(h)*2.5,cos(h)*2.5);s.lineTo(-sin(h)*(R-.1),cos(h)*(R-.1));s.lineTo(sin(h)*(R-.1),cos(h)*(R-.1));s.lineTo(sin(h)*2.5,cos(h)*2.5);put(new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false}).rotateX(PI/2),i%2?W3:W2,K.wood,M4(0,Y2+.015,0,[1,1,1],[0,a+0,0]))}
  put(new T.CylinderGeometry(2.55,2.55,.2,18),W3,K.wood,M4(0,Y2-.085,0));for(let i=0;i<=5;i++){const a=A1-G+.02+i*(G-.05)/5;box(W3,K.wood,sin(a)*2.62,Y2+.5,cos(a)*2.62,.09,1.0,.09,a)}{const P=[];for(let i=0;i<=5;i++){const a=A1-G+.02+i*(G-.05)/5;P.push(V(sin(a)*2.62,Y2+1.02,cos(a)*2.62))}limb(W4,K.wood,P,[.06,.06],10,6,0)}
  {const a=A1-G;for(let i=0;i<4;i++){const q=2.7+i*1.05;box(W3,K.wood,sin(a)*q,Y2+.5,cos(a)*q,.09,1.0,.09,a)}limb(W4,K.wood,[V(sin(a)*2.62,Y2+1.02,cos(a)*2.62),V(sin(a)*(R-.3),Y2+1.02,cos(a)*(R-.3))],[.06,.06],3,6,0)}}
  for(let i=0;i<4;i++){const a=A1+1.0+i*.75;at(sin(a)*(R-.42),Y2+.03,cos(a)*(R-.42),a+PI,()=>shelf(2.0,2.4,4))}lampHere(0,Y2+2.4,0);put(new T.CylinderGeometry(.5,.8,.7,10),W3,K.wood,M4(0,Y2+.35,0));cyl(GOLD,K.gold,0,Y2+.95,0,.09,.16,.6,8);
 },700);
 /* the brass model of the sky keeps turning */
 {const[g,h]=buildGeo(()=>{put(new T.TorusGeometry(1.0,.06,6,30),GOLD,K.gold);put(new T.TorusGeometry(1.0,.06,6,30).rotateX(PI/2.3),GOLD,K.gold);put(new T.TorusGeometry(.86,.05,6,28).rotateY(PI/2),'#d9913a',K.gold);put(new T.TorusGeometry(.62,.04,6,24).rotateX(1.1),GOLD,K.gold);put(new T.SphereGeometry(.24,12,8),'#ffd56a',K.glow);put(new T.SphereGeometry(.12,8,6),'#7fc4e8',K.plain,M4(.62,0,0));put(new T.SphereGeometry(.15,8,6),'#d9684a',K.plain,M4(-.72,.5,.0))});globe=new T.Group();globe.add(new T.Mesh(g,mat),new T.Mesh(h,inkM));globe.position.set(x,y+Y2+2.15,z);S.add(globe)}
 HERE(()=>at(0,0,0,AN,()=>at(0,0,R,0,()=>{/* the reading room: a timber house on a foot of stone that leans on the tower */
  const L=9.4,W=3.7,h=3.4;box(ST1,K.stone,0,FL/2-1.3,L/2+.6,W*2+.8,FL+2.6,L+1.0);slab(W2,K.board,0,FL+.03,L/2+.2,W*2,.1,L+1.2);for(const s of[-1,1])slab(W1,K.log,s*W,FL+h/2,L/2+.7,.3,h,L);slab(W1,K.log,0,FL+h/2,L+1.05,W*2,h,.3);gable2(W,FL+h,4.4,L+1.0,W2);for(const s of[-1,1]){box(W3,K.wood,s*W,FL+h/2,L+1.1,.36,h+.1,.36);for(const q of[2.6,5.6,8.4])at(s*W,FL+1.9,q,s*PI/2,()=>{window_(0,0,.16,1.1,1.4);at(0,0,-.17,PI,()=>put(new T.PlaneGeometry(1.1,1.4),WARM,K.glow))})}box(W3,K.wood,0,FL+h,L+1.1,W*2+.5,.32,.4);window_(-1.6,FL+1.9,L+1.21,1.1,1.4);window_(1.6,FL+1.9,L+1.21,1.1,1.4);window_(0,FL+5.2,L+1.12,1.0,1.1);
  roof(W+1.0,FL+h-1.15,5.6,-.4,L+2.1,{snow:'low',dragon:1.0,boards:[0,1],cross:.8});slab(W1,K.log,0,FL+4.7,.35,W*2,2.8,.3);
  /* the passage into the tower */for(const s of[-1,1]){slab(W1,K.log,s*2.0,FL+1.6,.75,.3,3.2,1.3);slab(W1,K.log,s*2.85,FL+1.7,1.25,1.7,3.4,.24)}slab(W2,K.board,0,FL+.05,.2,4.0,.1,1.6);
  for(const s of[-1,1])at(s*(W-.38),FL+.08,4.1,-s*PI/2,()=>shelf(1.7,2.9,5));slab(W3,K.board,0,FL+.95,6,2.0,.12,4.4,0,0,0,true);for(const e of[-1,1])box(W2,K.wood,0,FL+.48,6+e*1.7,1.4,.9,.2);for(const s of[-1,1]){slab(W2,K.board,s*1.65,FL+.5,6,.5,.1,4.2);for(const e of[-1,1])box(W1,K.wood,s*1.65,FL+.25,6+e*1.6,.4,.5,.16)}for(let i=0;i<4;i++)put(new T.BoxGeometry(.6,.06,.42),i%2?CREAM:pick(BK),K.plain,M4((i%2?-.4:.45),FL+1.04,4.4+i*1.0,[1,1,1],[0,i*.7,0]));candle(0,FL+1.01,5.2);candle(.1,FL+1.01,7.2);lampHere(0,FL+2.6,6);
 })),1200)};
export const turnGlobe=t=>{if(globe)globe.rotation.set(.35,t*.35,.1)};
/* a tall stone with a line of letters that shine */
export const runeStone=(x,y,z,w,h,d,ry=0,c=ST2)=>{const s=new T.Shape();const P=[[-.50,0],[-.54,.35],[-.46,.74],[-.28,.94],[.02,1],[.30,.93],[.47,.72],[.53,.32],[.50,0]];P.forEach((p,i)=>i?s.lineTo(p[0]*w,p[1]*h):s.moveTo(p[0]*w,p[1]*h));const g=new T.ExtrudeGeometry(s,{depth:d-.24,bevelEnabled:true,bevelThickness:.12,bevelSize:.10,bevelSegments:1}).translate(0,0,-(d-.24)/2);put(g,c,K.stone,M4(x,y,z,[1,1,1],[0,ry,0]));
 for(const f of[1,-1]){const n=max(3,Math.round(h*1.15)),q=new T.PlaneGeometry(.62*min(1,w*.55),h*.70),u=q.attributes.uv,o=Math.floor(rnd()*60);for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)+o,u.getY(i)*n);put(q,c,K.rune,M4(x,y,z,[1,1,1],[0,ry,0]).multiply(M4(0,h*.46,f*(d/2+.012),[1,1,1],[0,f>0?0:PI,0])))}
 const m=M4(x,y,z,[1,1,1],[0,ry,0]);put(new T.BoxGeometry(w*.62,.16,d*.9),SNOW,K.cover,m.clone().multiply(M4(0,h*1.0+.08,0)))};
