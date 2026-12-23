/* The Royal Palace: a round hall of stained glass with a golden portal, a stepped tower that carries the sun, side galleries with bell towers,
   temple wings, and two streams of lava that run down into the forecourt. At the back a bridge crosses to a gate in the volcano. The gate is shut.
   Built around its own origin, facing +z. The ground is at 0 */
import * as T from 'three';
import {PI,sin,cos,abs,max,hypot,atan2,mix,rr,V} from '../world/palette.js';
import {ST} from '../world/state.js';
import {M4,put,box,lathe,tube,at,soft} from '../world/kit.js';
import {chunk,rock} from '../world/blocks.js';
import {TAU,ST1,ST2,ST3,CLAY,GOLD,GOLD2,COP,RED,DARK,archP,archG,arcade,column,awin,hip,tongue,crest,steps,hanging,flameSh} from './kit.js';
import {rail} from './homes.js';
import {L3,H} from './land.js';
import {flame,pool,splash,lavaFall} from './nature.js';
import {beacon,phoenix} from './monuments.js';

const TILE='#e8481f',TILE2='#d93f1c';
/* where things are: the round hall, how high the bridge runs and where it ends */
const HZ=-14,HR=36,HH=38,BY=19,B0=-60,B1=-106;
export const GATEWAY={z:B1,y:BY};
const leaf=(x,y,z,w,l,a,c=GOLD,d=.2)=>put(new T.OctahedronGeometry(1),c,10,M4(x-sin(a)*l/2,y+cos(a)*l/2,z,[w/2,l/2,d],[0,0,a]));
const cone=(x,y,z,r,h,n,c,k,ry=0)=>put(new T.ConeGeometry(r,h,n).rotateY(ry),c,k,M4(x,y+h/2,z));
/* gold point on a stem */
const finial=(x,y,z,s)=>{put(lathe([[.5,-.6],[.5,0],[.18,.3],[.42,.8],[.14,1.25],[.05,3.2],[0,3.3]],7),GOLD,10,M4(x,y,z,[s,s,s]))};
/* a sun with rays, facing front */
const sun=(x,y,z,r,n=12)=>{for(let i=0;i<n;i++){const a=i/n*TAU;leaf(x-sin(a)*r*.55,y+cos(a)*r*.55,z,r*.34,r*(i%2?.62:1),a,i%2?GOLD2:GOLD,.2)}};

/* ---- a gable standing in x,y, front at z 0: stone face, gold edges with leaves, gold tracery inside ---- */
const gable=(w,h,o={})=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);put(new T.ExtrudeGeometry(s,{depth:o.d||.6,bevelEnabled:false}),ST1,0,M4(0,0,-(o.d||.6)));
 const L=hypot(w/2,h),a=atan2(h,w/2),t=max(.34,w*.045);for(const e of[-1,1]){put(new T.BoxGeometry(L+t,t*1.5,t*1.7),GOLD,10,M4(e*w/4,h/2,.05,[1,1,1],[0,0,-e*a]));const n=o.n??max(3,Math.round(L/2.6));for(let i=1;i<=n;i++){const q=i/(n+.6);tongue(e*w/2*(1-q)+e*t*.5*sin(a),h*q+t*.5,-.1,t*2.2,t*3.4,.24,GOLD,10,0,0,-e*.55)}}
 if(o.fine===0)return;/* tracery: an inner triangle, a sun and scrolls */const k=.66,y0=h*.07;for(const e of[-1,1]){put(new T.BoxGeometry(L*k,t*.55,.3),GOLD2,10,M4(e*w*k/4,y0+h*k/2,.1,[1,1,1],[0,0,-e*a]));tube(GOLD,10,[V(e*w*.05,h*.12,.12),V(e*w*.2,h*.1,.16),V(e*w*.25,h*.2,.16),V(e*w*.16,h*.24,.14)],t*.26,t*.14,7,4)}put(new T.BoxGeometry(w*k,t*.55,.3),GOLD2,10,M4(0,y0,.1));sun(0,h*.3,.16,w*.085,8);leaf(0,h*.42,.14,w*.06,h*.2,0,GOLD)};
/* a wing with a steep red roof. It runs from its front at z 0 back to -d */
const arm=(x,y,z,ry,w,d,hw,hr,o={})=>at(x,y,z,ry,()=>{box(ST1,2,0,hw/2,-d/2,w,hw,d);box(GOLD,10,0,hw-.1,-d/2,w+.5,.4,d+.5);for(let i=0;i<(o.win??2);i++)awin((i-((o.win??2)-1)/2)*w*.3,hw*.16,.02,w*.15,hw*.68,0,12);
 at(0,hw,.3,0,()=>gable(w+.8,hr,{d:1,fine:o.fine}));const L=hypot(w/2+.7,hr)+.3,a=atan2(hr,w/2+.7);for(const e of[-1,1])put(new T.BoxGeometry(L,.5,d),e>0?TILE:TILE2,1,M4(e*(w/4+.25),hw+hr/2-.15,-d/2-.4,[1,1,1],[0,0,-e*a]));tube(GOLD,10,[V(0,hw+hr+.1,.2),V(0,hw+hr+.1,-d)],.26,.26,1,5);for(let i=0;i<Math.floor(d/3);i++)cone(0,hw+hr+.2,-1.6-i*3,.22,1.1,4,GOLD,10);finial(0,hw+hr+.6,0,max(.7,w*.07))});

/* ---- eight-sided turret with a red spire ---- */
const turret=(x,z,r,h)=>at(x,0,z,0,()=>{const R=r*1.08;put(lathe([[R*1.25,-1],[R*1.25,2],[R,3],[R,h*.7],[R*1.25,h*.715],[R*1.25,h*.735],[0,h*.735]],8),ST1,2);for(const q of[.36,.5,.655])put(lathe([[r*.9,-.4],[R*1.13,-.3],[R*1.13,.3],[r*.9,.4]],8),q>.6?GOLD:ST3,q>.6?10:0,M4(0,h*q,0));
 for(const q of[.4,.55])for(let i=0;i<4;i++){const a=i*PI/2;awin(sin(a)*R*.94,h*q,cos(a)*R*.94,r*.62,h*.075,a,12)}
 for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;column(sin(a)*r*.92,h*.735,cos(a)*r*.92,r*.13,h*.085,ST1,6)}put(new T.CylinderGeometry(r*.55,r*.55,h*.085,8),'#ffb13a',5,M4(0,h*.777,0));put(lathe([[r*.7,0],[R*1.22,.1],[R*1.22,.8],[0,.8]],8),GOLD,10,M4(0,h*.82,0));put(lathe([[R*1.3,0],[r*.95,h*.025],[r*.42,h*.1],[0,h*.17]],8,1),TILE,1,M4(0,h*.829,0));for(let i=0;i<8;i+=2){const a=i/8*TAU;tongue(sin(a)*R*1.05,h*.83,cos(a)*R*1.05,r*.6,r*1.1,.2,GOLD,10,a)}finial(0,h-.6,0,r*.42)});
/* ---- square bell tower ---- */
const bell=(x,z,w,h)=>at(x,0,z,0,()=>{const a=w/2;box(ST1,2,0,h*.32,0,w,h*.64+2,w);for(const s of[-1,1])for(const q of[-1,1])box(ST2,2,s*(a-.3),h*.32,q*(a-.3),1.5,h*.64,1.5);for(const q of[.42,.635])box(ST3,0,0,h*q,0,w+1,.7,w+1);box(GOLD,10,0,h*.65,0,w+1.4,.5,w+1.4);
 for(let r=0;r<4;r++)at(0,0,0,r*PI/2,()=>{put(new T.TorusGeometry(w*.24,w*.04,5,18),GOLD,10,M4(0,h*.535,a+.1));put(new T.CircleGeometry(w*.24,18),'#ffb13a',12,M4(0,h*.535,a+.12));sun(0,h*.535,a+.2,w*.13,8);for(const e of[-1,1])awin(e*w*.2,h*.44-h*.13,a,w*.2,h*.09,0,12);rail(0,h*.655,a+.3,w,0,1.1)});
 const b=w*.72;box(ST1,2,0,h*.655+h*.01,0,b,h*.02,b);for(let r=0;r<4;r++)at(0,0,0,r*PI/2,()=>arcade(ST1,0,h*.67,b/2-.5,b,h*.12,1,.9,{w:.5,h:h*.1,plain:1,trim:GOLD}));put(new T.CylinderGeometry(w*.16,w*.2,h*.08,8),'#ffb13a',5,M4(0,h*.71,0));
 put(new T.CylinderGeometry(.12,Math.SQRT1_2*(b+1.6),h*.2,4,1,false,PI/4),TILE,1,M4(0,h*.795+h*.1,0));for(let r=0;r<4;r++)at(0,h*.795,0,r*PI/2,()=>{at(0,0,b/2+.35,0,()=>gable(b*.6,h*.07,{fine:0,n:2}));tube(GOLD,10,[V(b/2+.8,0,b/2+.8),V(.1,h*.2,.1)],.2,.14,1,4)});finial(0,h-.4,0,1.2)});

/* a row of windows round the hall. skip: angles that something else covers */
const round=(R,y,n,w,h,skip,k=12)=>{for(let i=0;i<n;i++){const a=(i+.5)/n*TAU,b=i/n*TAU;if(!skip(a))awin(sin(a)*R,y,HZ+cos(a)*R,w,h,a,k);if(!skip(b)){column(sin(b)*(R+.5),y-1.4,HZ+cos(b)*(R+.5),.62,h+3,ST1,7)}}};
const front=a=>{a=abs(atan2(sin(a),cos(a)));return a<.4||a>PI-.3};

export const palace=()=>{const F=2600;
 /* the round hall */
 chunk(()=>{const S=48;put(lathe([[HR+3,-3],[HR+3,2.2],[HR+1,3],[HR,3.4],[HR,17.4],[HR+1.6,18],[HR+1.6,19],[HR,19.4],[HR,HH-2.6],[HR+1.2,HH-2.2],[HR+2.2,HH-1],[HR+2.2,HH],[0,HH]],S),ST1,2,M4(0,0,HZ));for(const[y,r]of[[18.5,HR+1.75],[HH-1.6,HR+1.9]])put(new T.TorusGeometry(r,.32,5,S).rotateX(PI/2),GOLD,10,M4(0,y,HZ));
  for(let i=0;i<S;i++){const a=(i+.5)/S*TAU;box(ST3,0,sin(a)*(HR+1.1),HH-3.2,HZ+cos(a)*(HR+1.1),.6,1.1,1.2,a)}},F);
 chunk(()=>{round(HR,5,26,4.7,10.6,front);round(HR,21.4,26,4.7,12,front)},F);
 chunk(()=>{for(let i=0;i<26;i++){const a=(i+.5)/26*TAU;if(!front(a))rail(sin(a)*(HR+1.4),HH,HZ+cos(a)*(HR+1.4),2*(HR+1.4)*Math.tan(PI/26),a,1.3)}},900);

 /* the portal: a tall gable with the sun window over golden doors */
 chunk(()=>{const w=27,z=28,h=43,hr=21;box(ST1,2,0,h/2-1,z-11,w,h+2,22);const L=hypot(w/2+.7,hr)+.3,a=atan2(hr,w/2+.7);for(const e of[-1,1])put(new T.BoxGeometry(L,.6,30),e>0?TILE:TILE2,1,M4(e*(w/4+.3),h+hr/2-.3,z-15.5,[1,1,1],[0,0,-e*a]));tube(GOLD,10,[V(0,h+hr,z),V(0,h+hr,z-30)],.3,.3,1,5);
  at(0,h,z+.4,0,()=>gable(w+1.6,hr+.6,{d:1.4,n:8}));finial(0,h+hr+1.2,z,2);
  /* nested arches round the window and the doors */
  const ring=(ow,oh,iw,ih,d,c,k,Z)=>{const S=archP(new T.Shape(),0,ow,oh,1);S.holes.push(archP(new T.Path(),0,iw,ih,1));put(new T.ExtrudeGeometry(S,{depth:d,bevelEnabled:false,curveSegments:9}),c,k,M4(0,0,Z))};
  ring(23.4,51,20.6,47.6,1.3,ST2,2,z);ring(20.8,48,19.8,46.4,1.7,GOLD,10,z);
  for(const e of[-1,1]){/* piers with niches and points */box(ST1,2,e*14.4,22,z-.4,4.6,46,5.4);for(const y of[3,20,36,44.6])box(y>40?GOLD:ST3,y>40?10:0,e*14.4,y,z-.4,5.4,.8,6.2);awin(e*14.4,5,z+2.34,1.9,12,0,12);for(let i=0;i<4;i++)leaf(e*14.4,38+i*1.5,z+2.4,1,1.7,0,i%2?GOLD2:GOLD,.16);cone(e*14.4,45,z-.4,3,10,4,ST1,0,PI/4);for(const q of[.3,.6])box(GOLD,10,e*14.4,45+10*q,z-.4,4.4*(1-q)+.4,.4,4.4*(1-q)+.4);finial(e*14.4,55.2,z-.4,1.2);hanging(e*14.4,33.6,z+2.5,3,11.6)}
  /* the sun window */
  const Y=31;put(new T.CircleGeometry(8,36),'#ffb13a',12,M4(0,Y,z+.36));for(const[r,q]of[[8.1,.55],[5.4,.26],[2.9,.4]])put(new T.TorusGeometry(r,q,6,36),GOLD,10,M4(0,Y,z+.5));for(let i=0;i<16;i++){const b=i/16*TAU;put(new T.BoxGeometry(.3,5,.4),GOLD,10,M4(sin(b)*5.4,Y+cos(b)*5.4,z+.5,[1,1,1],[0,0,-b]));const m=b+PI/16;put(new T.TorusGeometry(.95,.16,4,9),GOLD2,10,M4(sin(m)*6.6,Y+cos(m)*6.6,z+.5))}{const g=new T.CylinderGeometry(2.7,2.7,.5,28).rotateX(PI/2);g.attributes.uv.array.fill(.25);/* no window bars across the sun */put(g,'#fff0a0',5,M4(0,Y,z+.4))}
  for(let i=0;i<14;i++){const b=(i/13-.5)*3.6;leaf(sin(b)*8.9,Y+cos(b)*8.9,z+.6,1,1.6,-b,i%2?GOLD2:GOLD,.18)}
  /* the doors */
  ring(15.4,22,12.8,19.2,1.9,ST1,2,z);ring(12.9,19.4,11.6,17.8,2.4,GOLD,10,z);ring(11.7,18,10.4,16.4,1.5,ST3,0,z);put(archG(10.5,16.5,.5,1,8),GOLD2,10,M4(0,0,z));for(const e of[-1,1]){for(const[y,hh]of[[1.2,3.6],[5.4,3.6],[9.6,2.8]]){box(COP,10,e*2.55,y+hh/2,z+.55,4,hh,.24);box(GOLD,10,e*2.55,y+hh/2,z+.7,3.1,hh-.9,.2);leaf(e*2.55,y+.6,z+.86,1.2,hh-1.2,0,COP,.14)}put(new T.TorusGeometry(.55,.12,5,12),DARK,0,M4(e*.7,6.9,z+.95))}box(DARK,0,0,7.6,z+.66,.14,15,.1);
  for(const e of[-1,1]){column(e*6.9,0,z+2.3,.72,12.6,ST1,10);column(e*8.6,0,z+1.7,.72,12.6,ST2,10)}},F);
 /* round steps, and the two phoenixes that guard them */
 chunk(()=>{for(let i=0;i<5;i++)put(new T.CylinderGeometry(17-i*1.1,17-i*1.1,.32+i*.02,40),i%2?ST2:ST1,i===4?11:2,M4(0,.16+i*.3,29));for(const e of[-1,1]){const x=e*21.5,z=36;box(ST2,2,x,1.6,z,8.6,5,8.6);box(ST3,0,x,4.2,z,9.2,.6,9.2);box(ST1,2,x,5.6,z,7.4,2.4,7.4);box(GOLD,10,x,6.9,z,7.9,.4,7.9);tongue(x,1.2,z+4.4,3,3.4,.2,GOLD)}},1600);
 for(const e of[-1,1])phoenix(e*21.5,7.1,36,.36);

 /* low halls beside the portal, with a balcony along the top */
 for(const e of[-1,1])chunk(()=>{const x=e*31.4,w=30.4,z=17;box(ST1,2,x,7,z-9,w,16,18);box(ST2,2,x,0,z-9,w+1.4,2,19.4);for(let i=0;i<5;i++)awin(x+(i-2)*6,2,z,3.9,9.6,0,12);for(let i=0;i<6;i++)column(x+(i-2.5)*6,1,z+1.2,.68,12.6,ST1,9);box(ST1,2,x,14.4,z-7.6,w+1,1.6,20);box(GOLD,10,x,13.7,z+1.9,w+.6,.34,.6);for(let i=0;i<15;i++)box(ST3,0,x+(i-7)*2,13.2,z+1.6,.6,.7,.8);put(new T.BoxGeometry(w+.6,.1,19.6),ST2,11,M4(x,15.24,z-7.6));rail(x,15.25,z+1.9,w,0,1.3)},F);

 /* first crown of roofs, round the foot of the tower */
 chunk(()=>{for(const a of[.86,-.86,PI-.86,PI+.86])arm(sin(a)*31,HH,HZ+cos(a)*31,a,17,20,6,13.6);for(const e of[-1,1])arm(e*30,HH,HZ,e*PI/2,13,18,5,11,{win:1})},F);
 /* second step */
 chunk(()=>{const w=32,y=HH,h=22;box(ST1,2,0,y+h/2,HZ,w,h,w);for(let r=0;r<4;r++)at(0,y,HZ,r*PI/2,()=>{for(let i=0;i<6;i++)awin((i-2.5)*5,13.4,w/2,2.5,6,0,12);for(let i=0;i<7;i++)box(ST2,2,(i-3)*5,h/2,w/2+.2,.9,h,.9)});box(ST3,0,0,y+h-1.2,HZ,w+1.4,.8,w+1.4);box(GOLD,10,0,y+h-.3,HZ,w+2,.6,w+2);
  for(let r=0;r<4;r++){const a=r*PI/2;arm(sin(a)*17.6,y+h,HZ+cos(a)*17.6,a,r%2?15:16,10,3,r%2?9.4:10.6,{win:3})}
  for(const a of[1,-1])for(const b of[1,-1]){const X=a*(w/2-1.4),Z=HZ+b*(w/2-1.4);box(ST1,2,X,y+h+3,Z,3,6,3);cone(X,y+h+6,Z,2.5,6.4,4,TILE,1,PI/4);box(GOLD,10,X,y+h+6,Z,3.7,.4,3.7);finial(X,y+h+12.2,Z,.9)}},F);
 /* the top: a tower in gold and red that carries the sun */
 chunk(()=>{const w=18.4,y=HH+22,h=15;box(ST1,2,0,y+h/2,HZ,w,h,w);for(let r=0;r<4;r++)at(0,y,HZ,r*PI/2,()=>{for(let i=0;i<4;i++)awin((i-1.5)*4,8.4,w/2,2.1,5,0,12);for(const e of[-1,1])box(ST2,2,e*(w/2-.4),h/2,w/2-.2,1.5,h,1.5)});box(ST3,0,0,y+h-1.1,HZ,w+1.4,.7,w+1.4);box(GOLD,10,0,y+h,HZ,w+2.6,1,w+2.6);
  const Y=y+h+.5,R=24,b=w/2+.9;put(new T.CylinderGeometry(.5,b*Math.SQRT2,R,4,1,false,PI/4),TILE,1,M4(0,Y+R/2,HZ));for(let r=0;r<4;r++)at(0,Y,HZ,r*PI/2,()=>{at(0,0,b+.3,0,()=>gable(w*.7,11.5,{d:4.4,n:5}));tube(GOLD,10,[V(b,.2,b),V(.4,R,.4)],.42,.26,1,5);for(let i=0;i<7;i++){const q=(i+.6)/7.4;tongue(mix(b,.4,q),R*q,mix(b,.4,q),1.5,2.6,.26,i%2?GOLD2:GOLD,10,PI/4)}finial(b,.8,b,1.1)});
  put(lathe([[1.6,-1],[1.9,0],[.8,.9],[1.3,1.8],[.6,2.6],[.6,4.4],[0,4.4]],8),GOLD,10,M4(0,Y+R,HZ));
  const S=Y+R+9.4;put(new T.TorusGeometry(3.3,.72,7,24),GOLD,10,M4(0,S,HZ));for(let i=0;i<16;i++){const a=i/16*TAU,l=i%2?2.6:i%4?4.2:5.2;put(new T.ConeGeometry(.78,l,4),i%2?GOLD2:GOLD,10,M4(sin(a)*(3.8+l/2),S+cos(a)*(3.8+l/2),HZ,[1,1,.6],[0,0,-a]))}},F);
 flame(0,HH+22+15+24.5+7.6,HZ,3.4);

 /* turrets and bell towers */
 for(const e of[-1,1]){chunk(()=>{turret(e*33,12,3.5,68);turret(e*27,HZ-31,3.5,76)},F);chunk(()=>bell(e*63,-20,13,72),F);
  /* gallery from the hall to the bell tower */
  chunk(()=>{const x=e*46.5,w=27,z=-20;box(ST1,2,x,13,z,w,28,10);for(const s of[0,PI])at(x,0,z,s,()=>{for(let i=0;i<4;i++)awin((i-1.5)*6,17,5,3,7,0,12);box(ST3,0,0,27.2,4.9,w,.7,.9)});put(new T.BoxGeometry(w,.12,9.6),ST2,11,M4(x,27.06,z));for(const s of[-1,1]){arcade(ST1,x,27,z+s*4.4,w,9,4,1,{w:.7,h:7.4,trim:ST3});rail(x,27.1,z+s*4.6,w,0,1.1)}box(ST2,2,x,36.6,z,w,1.2,11);box(GOLD,10,x,36.3,z,w,.3,11.5);for(const s of[-1,1])rail(x,37.2,z+s*5.1,w,0,1.2)},F);
  /* temple wing: windows below, an open colonnade above */
  chunk(()=>{const x=e*76,w=34,d=52,z=-8;box(ST2,2,x,.4,z,w+2,2.8,d+2);box(ST1,2,x,8,z,w,18,d);for(const[l,n,D,q]of[[w,4,d/2,0],[w,4,d/2,PI],[d,7,w/2,e*PI/2]])at(x,0,z,q,()=>{for(let i=0;i<n;i++)awin((i-(n-1)/2)*l/n,2.6,D,l/n*.56,11.4,0,12);for(let i=0;i<=n;i++)box(ST2,2,(i-n/2)*l/n*.985,8.6,D+.2,1.3,15,1.1);box(ST3,0,0,16.4,D+.3,l+1.4,1,1.5)});box(ST1,2,x,17.4,z,w+1.6,1,d+1.6);
   box(ST1,2,x,22.6,z,w-10,10,d-10);for(const[l,n,D,q]of[[w-10,3,d/2-5,0],[w-10,3,d/2-5,PI],[d-10,6,w/2-5,e*PI/2]])at(x,0,z,q,()=>{for(let i=0;i<n;i++)awin((i-(n-1)/2)*l/n,19,D,l/n*.44,6,0,12)});
   for(const[l,n,D,r]of[[w-2,7,d/2-1,0],[w-2,7,d/2-1,PI],[d-2,11,w/2-1,PI/2],[d-2,11,w/2-1,-PI/2]])at(x,0,z,r,()=>{for(let i=0;i<n;i++)column((i-(n-1)/2)*l/(n-1),17.8,D,.62,9.6,ST1,8);box(ST1,2,0,28.2,D,l+1.4,1.6,1.5);box(GOLD,10,0,29.2,D+.3,l+2,.4,1.4)});
   hip(TILE,x,29.4,z,w-.6,d-.6,8,1.5);for(const s of[-1,1])finial(x,37.4,z+s*(d-w)/2,1.1);for(const a of[-1,1])for(const b of[-1,1])tongue(x+a*w/2,29.6,z+b*d/2,2,3.2,.3,GOLD,10,b>0?0:PI)},F);
  chunk(()=>{const x=e*76;for(const[l,D,r]of[[34,26,0],[52,17,PI/2],[52,17,-PI/2]])at(x,0,-8,r,()=>rail(0,17.9,D+.4,l,0,1.1))},900);

  /* lava runs from under the gallery down a stone channel into a basin */
  chunk(()=>{const x=e*52,z0=-14,z1=27,y0=21,y1=3.4,w=6;for(const s of[-1,1]){const S=new T.Shape();S.moveTo(-z1-1.6,-2);S.lineTo(-z1-1.6,y1+1.2);const n=7;for(let i=0;i<n;i++){const t=(i+1)/n,Z=mix(z1+1.6,z0,t),Yp=mix(y1,y0,i/n)+3.6;S.lineTo(-mix(z1+1.6,z0,i/n),Yp);S.lineTo(-Z,Yp)}S.lineTo(-z0,-2);put(new T.ExtrudeGeometry(S,{depth:1.7,bevelEnabled:false}).rotateY(PI/2),ST1,2,M4(x+s*(w/2+.8)-.85,0,0));for(let i=0;i<7;i++)box(ST3,0,x+s*(w/2+.8),mix(y1,y0,i/7)+3.7,mix(z1+1.6,z0,(i+.5)/7),2.1,.45,(z1+1.6-z0)/7+.2)}
   const L=hypot(z1-z0,y0-y1),a=atan2(y0-y1,z1-z0);put(new T.BoxGeometry(w+.4,1.2,L+2),ST2,2,M4(x,(y0+y1)/2-.7,(z0+z1)/2,[1,1,1],[a,0,0]));
   const g=new T.PlaneGeometry(w,L,2,14).rotateX(-PI/2),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)+x,p.getZ(i)+L/2);soft(()=>put(g,'#ff7a12',9,M4(x,(y0+y1)/2+.15,(z0+z1)/2,[1,1,1],[a,0,0])));
   box(ST1,2,x,(y0-2)/2,z0-1,w+3.4,y0+10,2.4);put(archG(w-.6,6.4,.4,0,6),'#ff9a2a',5,M4(x,y0+.1,z0+.1));box(GOLD,10,x,y0+8,z0-.6,w+4.4,.6,3.4);
   {const q=new T.PlaneGeometry(w-.4,3.1,3,5),U=q.attributes.uv,P=q.attributes.position;for(let i=0;i<P.count;i++){const v=.5-P.getY(i)/3.1;P.setXYZ(i,P.getX(i),-v*3.1,1.7*Math.sqrt(v));U.setXY(i,P.getX(i)+x,v*3.1+L)}q.computeVertexNormals();soft(()=>put(q,'#ff7a12',9,M4(x,y1+.1,z1+.2)))}{const v=V(x,.95,z1+2.4).applyMatrix4(ST.base);splash(v.x,v.y,v.z,5,0)};
   put(lathe([[10,-2],[10,1.4],[9.6,1.8],[8.6,1.8],[8.2,1.4],[8.2,.2],[0,.2]],8,1),ST1,2,M4(x,0,z1+8,[1,1,1],[0,PI/8,0]));put(lathe([[8.5,1.75],[10.15,1.75],[10.15,2.05],[8.5,2.05]],8,1),ST3,0,M4(x,0,z1+8,[1,1,1],[0,PI/8,0]));pool(x,.95,z1+8,8)},F)}

 /* ---- behind: a second gable over the way out to the bridge ---- */
 chunk(()=>{const z=-52;box(ST1,2,0,BY/2-2,z-1,46,BY+4,14);for(const e of[-1,1])for(const x of[8,22])box(ST2,2,e*x,BY/2-2,z-8.4,2.6,BY+2,2.6);for(let i=-1;i<2;i+=2)for(const x of[15])awin(i*x,3,z-8,4,11,PI,12);box(ST3,0,0,BY-.7,z-1,47,.8,15);put(new T.BoxGeometry(46,.12,14),ST2,11,M4(0,BY,z-1));
  at(0,BY,z+2,PI,()=>{box(ST1,2,0,13,-4,21,26,12);const L=hypot(11.2,16)+.3,a=atan2(16,11.2);for(const e of[-1,1]){put(new T.BoxGeometry(L,.6,20),e>0?TILE:TILE2,1,M4(e*5.5,26+8-.3,-8,[1,1,1],[0,0,-e*a]));box(ST1,2,e*11,14,1.4,3.6,30,4);cone(e*11,29,1.4,2.4,8,4,TILE,1,PI/4);box(GOLD,10,e*11,29,1.4,4.2,.5,4.6);finial(e*11,36.8,1.4,1);hanging(e*11,22,3.6,2.4,9)}at(0,26,2.4,0,()=>gable(22.6,16.6,{d:1.2,n:7}));finial(0,43.4,2,1.6);
   const ring=(ow,oh,iw,ih,d,c,k)=>{const S=archP(new T.Shape(),0,ow,oh,1);S.holes.push(archP(new T.Path(),0,iw,ih,1));put(new T.ExtrudeGeometry(S,{depth:d,bevelEnabled:false,curveSegments:9}),c,k,M4(0,0,2))};ring(15,23,13.2,20.8,1,ST2,2);ring(13.2,20.8,11.4,18.6,1.5,GOLD,10);put(archG(11.5,18.6,.4,1,8),GOLD2,10,M4(0,0,2));for(let i=0;i<5;i++)box(COP,10,(i-2)*2.1,7,2.5,1.3,12,.2);sun(0,13.6,2.7,2.2)})},F);
 chunk(()=>{for(const e of[-1,1]){/* rails and stairs up from the garden */rail(e*13.8,BY+.06,-59.6,17.6,0,1.2);if(e<0){rail(-22.7,BY+.06,-54.6,9.6,PI/2,1.2);continue}at(e*52.6,0,-56.4,e*PI/2,()=>steps(0,0,0,4.6,62,{rise:BY/62,run:.48,deep:1.6}));const N=8;for(let i=0;i<N;i++){const X0=52.6-i*62*.48/N,X1=52.6-(i+1)*62*.48/N;box(ST1,2,e*(X0+X1)/2,(i+1)*BY/N/2-.4,-59.1,abs(X1-X0)+.02,(i+1)*BY/N+2.2,.9);box(ST3,0,e*(X0+X1)/2,(i+1)*BY/N+.8,-59.1,abs(X1-X0)+.2,.34,1.3)}}},1400);
 /* a stream of lava leaves the hall at the back and pours from a golden dragon's head */
 {const x=-34,z0=-44,z1=-72,y0=24,y1=17.4,w=4.6,g0=max(0,H(x,-590+z1-8)-L3);chunk(()=>{const L=hypot(z0-z1,y0-y1),a=atan2(y0-y1,z0-z1);put(new T.BoxGeometry(w+3,2.4,L),ST1,2,M4(x,(y0+y1)/2-1.3,(z0+z1)/2,[1,1,1],[-a,0,0]));for(const e of[-1,1]){put(new T.BoxGeometry(1.2,2.6,L),ST1,2,M4(x+e*(w/2+.7),(y0+y1)/2+.4,(z0+z1)/2,[1,1,1],[-a,0,0]));put(new T.BoxGeometry(1.6,.4,L),ST3,0,M4(x+e*(w/2+.7),(y0+y1)/2+1.8,(z0+z1)/2,[1,1,1],[-a,0,0]))}
   const g=new T.PlaneGeometry(w,L,2,10).rotateX(-PI/2),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)+x,L/2-p.getZ(i));soft(()=>put(g,'#ff7a12',9,M4(x,(y0+y1)/2+.4,(z0+z1)/2,[1,1,1],[-a,0,0])));
   box(ST1,2,x,(y0+8)/2,z0+1,w+5,y0+8,3);put(archG(w,5.4,.4,0,6),'#ff9a2a',5,M4(x,y0-.4,z0-.55,[1,1,1],[0,PI,0]));box(GOLD,10,x,y0+8,z0+.8,w+6,.6,4);
   /* the bastion and an arch that carries the channel */
   box(ST1,2,x,y1/2-5,z1+2.4,w+6,y1+9,8);for(const e of[-1,1])for(const d of[-1,1])box(ST2,2,x+e*(w/2+2.9),y1/2-5,z1+2.4+d*3.6,1.8,y1+10,1.8);box(ST3,0,x,y1-.6,z1+2.4,w+7.4,.8,9.4);for(const e of[-1,1]){box(ST1,2,x+e*(w/2+2),y1+1.2,z1+2.4,1.6,3.4,8.6);finial(x+e*(w/2+2),y1+3.4,z1-1.2,.8)}
   /* the head */
   at(x,y1-.2,z1-1.4,PI,()=>{for(const e of[-1,1]){put(new T.BoxGeometry(1.1,3.2,6.4),GOLD,10,M4(e*2.4,.4,1.4,[1,1,1],[.1,e*-.12,0]));tongue(e*2.6,1.6,.2,2,4,.3,GOLD2,10,e*.7,0,-e*.4);tube(GOLD,10,[V(e*1.7,3.6,1.6),V(e*2.3,5.4,.4),V(e*2.9,6.6,-1.8),V(e*2.6,8,-3)],.55,.1,8,6);put(new T.SphereGeometry(.5,8,6),'#ffe27a',5,M4(e*1.9,3.1,3.7));for(let i=0;i<4;i++)cone(e*1.9,1.9-i*.06,4.2+i*.75,.2,-.9,5,ST1,0)}put(lathe([[0,-4],[1.6,-3.4],[2.6,-1],[2.5,1],[1.8,3],[1.3,4.6],[0,5.2]],9).rotateX(PI/2),GOLD,10,M4(0,2.9,1.8,[1.05,.62,1]));put(new T.BoxGeometry(3.6,.5,5.4),GOLD2,10,M4(0,-1.2,1.9,[1,1,1],[.12,0,0]));for(const e of[-1,1])put(new T.SphereGeometry(.42,7,5),GOLD2,10,M4(e*.6,3.7,6.3))});
   {const h=y1-.4-g0-1.2;at(x,y1-.4,z1-5.4,PI,()=>lavaFall(0,0,0,3.4,h,0,9,1.8))}
   put(lathe([[6.4,-4],[6.4,1.3],[6,1.7],[5.2,1.7],[4.9,1.3],[4.9,.2],[0,.2]],8,1),ST1,2,M4(x,g0,z1-8.4,[1,1,1],[0,PI/8,0]));pool(x,g0+1,z1-8.4,4.9)},F)}
 /* the bridge */
 const L=B0-B1,zc=(B0+B1)/2;
 chunk(()=>{for(const e of[-1,1])arcade(ST1,e*4.4,-8,zc,L,BY+7.4,4,1.8,{ry:PI/2,w:.72,h:BY+3,trim:ST3,seg:7});box(ST2,2,0,BY-1.4,zc,8.4,2,L);box(ST2,11,0,BY-.02,zc,10.2,.16,L+.4);for(let i=1;i<4;i++)box(ST2,2,0,BY/2-6,B0-i*L/4,12.4,BY+8,2.8)},F);
 chunk(()=>{for(const e of[-1,1])for(let i=0;i<8;i++)rail(e*4.9,BY+.06,B0-(i+.5)*L/8,L/8,PI/2,1.2)},900);
 for(const e of[-1,1])for(const i of[1,2,3])chunk(()=>beacon(e*6,BY-1.2,B0-i*L/4,.7,6,2.2,8),900);
 /* the gate of the volcano: shut, barred and sealed. Light leaks through the crack */
 chunk(()=>{const z=B1,R2='#5c4650';at(0,BY,z,0,()=>{
   for(const e of[-1,1]){box(ST1,2,e*8.9,10,1,4.4,26,4.4);for(const y of[.6,11,22.4])box(y>20?GOLD:ST3,y>20?10:0,e*8.9,y,1,5.2,.9,5.2);for(let i=0;i<5;i++)leaf(e*8.9,2.4+i*1.6,3.3,1.2,1.9,0,i%2?COP:GOLD2,.18);put(lathe([[.6,0],[.5,.4],[.7,.8],[2,1.6],[2.2,2.3],[1.7,2.1],[0,1.8]],10),'#f3ab35',10,M4(e*8.9,22.9,1));hanging(e*8.9,20.6,3.3,2.6,7.6)}
   box(ST1,2,0,20.4,0,14,5,5);box(GOLD,10,0,23.1,.2,15,.6,5.8);crest(0,23.2,1.6,15,9,0,GOLD,9);const S=archP(new T.Shape(),0,14.4,19.6,1);S.holes.push(archP(new T.Path(),0,12,16.8,1));put(new T.ExtrudeGeometry(S,{depth:2,bevelEnabled:false,curveSegments:8}),GOLD,10,M4(0,0,.6));const Q=new T.Shape();Q.moveTo(-7,0);Q.lineTo(7,0);Q.lineTo(7,18.4);Q.lineTo(-7,18.4);Q.holes.push(archP(new T.Path(),0,12.2,17,1));put(new T.ExtrudeGeometry(Q,{depth:1.6,bevelEnabled:false,curveSegments:8}),ST2,2,M4(0,0,-.6));
   put(archG(12.2,17,.9,1,8),'#6e3320',3,M4(0,0,-.5));put(new T.BoxGeometry(.36,15.4,.1),'#ffd24a',5,M4(0,7.7,.46));for(const e of[-1,1]){for(const y of[2,6.4,10.8])box('#c4702c',10,e*3.1,y,.5,5.6,.8,.36);for(const y of[2,6.4,10.8])for(let i=0;i<4;i++)put(new T.SphereGeometry(.26,6,4),GOLD,10,M4(e*(1+i*1.35),y,.75));for(const x of[1.2,5.4])box('#8c4524',3,e*x,6.6,.44,.9,13,.3)}
   /* two crossed bars and the seal of the sun */
   for(const e of[-1,1])put(new T.BoxGeometry(13,1.1,.6),'#b9651f',10,M4(0,7.8,1+e*.12,[1,1,1],[0,0,e*.52]));put(new T.CylinderGeometry(2.7,2.9,.7,20).rotateX(PI/2),GOLD,10,M4(0,7.8,1.6));sun(0,7.8,2,1.9,12);put(new T.ExtrudeGeometry(flameSh(2,3),{depth:.3,bevelEnabled:false,curveSegments:5}),RED,0,M4(0,6.5,2.1));
   box(R2,0,0,9,-12,26,30,20)})},F);
 chunk(()=>{for(const e of[-1,1])for(let i=0;i<13;i++){/* rough rock on both sides, higher towards the middle */const u=i%5,v=i/5|0,x=11.5+u*3.9+v*.9,y=mix(24,4,u/4)-v*2+((i*7)%5)*.8,z=-3.5-v*7-u*1.3,w=3.6+((i*5+(e>0?2:0))%4)*.7;rock(e*x,BY+y*.5-3,B1+z,w,max(5,y*.62),w*.95,(i+v)%2?'#4a3a44':'#5c4650')}for(let i=0;i<9;i++){const u=i%3,v=i/3|0;rock((u-1)*7.4,BY+25+v*2.4-abs(u-1)*2,B1-6-v*6,5.2,4.6+((i*3)%4)*.6,5,i%2?'#4a3a44':'#5c4650')}for(const e of[-1,1])for(let i=0;i<3;i++)rock(e*(8+i*4),BY-3-i*1.4,B1+4+i*.8,3-i*.4,2.6,2.6,'#5c4650')},F);
 for(const e of[-1,1])flame(e*8.9,BY+25,B1+1,3.6)};
