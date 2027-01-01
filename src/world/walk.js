/* Walking, swimming, gliding and the camera */
import {ST,P,intent,diving} from './state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,calm,V,TIMES,WOODS,COL,NUM,now,tmp} from './palette.js';
import {TOWNLAND,CZ,PZ,TREES,SW,FH,FR,mod,R0,R1,CAN,LB,H,BRG,TAU,brP,DECKS,WATER} from './land.js';
import {TOWNLOOK,R,S,cam,sun,amb,U} from './ink.js';
import {FOL,sortLeaves} from './kit.js';
import {lamps} from './solids.js';
import {push,cast,crosses,floorAt,prepare,finishBodies,finishLeaves} from './collide.js';
import {chunks} from './blocks.js';
import {sortVars} from './instancing.js';
import {useTwin} from './far.js';
import {sortFlocks} from '../forest/flock.js';
import {moveBoats} from '../forest/lake.js';
import {moveSpirits} from '../forest/spirits.js';
import {moveMagic,ride,leave} from '../forest/magic.js';
import {moveWhale} from '../forest/whale.js';
import {moveGuardian} from '../forest/guardian.js';
import {moveRuins} from '../forest/ruins.js';
import {GROVE,SPIRIT,LAKE,ISLE,LEDGE,HOLLOW,SHRINE,RUIN,VILLAGE,GUARD,MEADOW,MOONGATE,CIRCLE,TEMPLE,STAIR,deep,boxD,lakeD,river} from './wild.js';
import {TH,HB} from './landmarks.js';
import {GLOBE,arenaY,SAILS,HY} from './library.js';
import {petalM} from './rootbridges.js';
import {plankAt} from './harbour.js';
import {YARD,moveFoes} from './yard.js';
import {moveShips,moveSmoke,skyM,sky,PL} from './ships.js';
import {A,finish,keep} from './region.js';
import {GATES,moveGrove} from '../forest/grove.js';
import {inPortal} from './portal.js';
import {hero,GL,HS,WHO} from './hero.js';
import {moveBlade,ribbons} from './skyblade.js';
import {MP,HEADI,v1,v2,animate} from './animation.js';
import {moveDust} from './dust.js';
import {SW as SEA,swim,enter,exit,tilt} from './swim.js';
import {begin,gather,gathered,calmDown,cushion,landed,moveLeap,useFloor as useAir} from './leap.js';
import {special,findEdge,letGo,useFloor,steer,pivot,rollOut} from './moves.js';
keep(ribbons);

/* =============== WALKING =============== */
const rampAt=(t,k,x,z)=>{const dx=x-t.x,dz=z-t.z,r=hypot(dx,dz);if(r<R0-.9||r>R1+.2)return null;const s=mod(t.dir*(atan2(dz,dx)-(k?t.a1:t.a0)));/* the landing at the foot of the upper one */if(k&&s>TAU-.172)return{s:0,y:t.y+FH[0]+.05};return s>SW[k]+.15?null:{s,y:t.y+.05+(k?FH[0]+(FH[1]-FH[0])*min(1,s/SW[1]):FH[0]*min(1,s/SW[0]))}};
const townGround=(x,z,y)=>{let h=H(x,z);const c=b=>{if(b!==null&&b>h&&b<=y+.9)h=b};
 for(const t of TREES){const dx=x-t.x,dz=z-t.z,q=hypot(dx,dz);if(q>80)continue;const al=dx*cos(t.ba)+dz*sin(t.ba),la=-dx*sin(t.ba)+dz*cos(t.ba);if(abs(la)<5&&al>54&&al<74)c(t.y+.1+1.7*sin((al-54)/20*PI));if(q<58)c(t.y+.3*(q>56.2));for(const k of[0,1]){const r=rampAt(t,k,x,z);if(r)c(r.y);if(q<FR)c(t.y+FH[k])}}
 for(const b of BRG){const p=brP(b,x,z);if(p)c(p.y)}
 for(const d of DECKS){const u=x-d.x,v=z-d.z;if(abs(u)>d.R||abs(v)>d.R)continue;const a=u*d.c-v*d.s,b=u*d.s+v*d.c;if(abs(a)<=d.hx&&abs(b)<=d.hz)c(mix(d.y0,d.y1,(b/d.hz+1)/2))}
 if(x>240&&x<300&&z>-125&&z<-50)c(plankAt(x,z));c(arenaY(x,z));return h};
const ground=(x,z,y)=>A.ground(x,z,y);
/* the ground, or whatever solid thing is underfoot: steps, crates, roofs */
const floorY=(x,z,y,h=.5)=>max(ground(x,z,y),floorAt(x,z,y,h));
useFloor(floorY,ground);useAir(floorY);finishBodies();finishLeaves();
const TR=(x,z,m)=>A.trees&&TREES.find(t=>hypot(x-t.x,z-t.z)<m);let onBridge=false;
/* rails: stay on ramps, floors and root bridges unless you jump */
const rails=()=>{onBridge=false;for(const b of BRG){if(!b.root)continue;const p=brP(b,P.x,P.z);if(p&&abs(p.y-P.y)<1.2){onBridge=true;const L=b.w-.4;if(p.t>.012&&p.t<.988&&abs(p.l)>L){const e=(abs(p.l)-L)*(p.l<0?-1:1);P.x-=b.nx*e;P.z-=b.nz*e}return}}
 const t=TR(P.x,P.z,56);if(!t||P.y<t.y+1)return;const dx=P.x-t.x,dz=P.z-t.z,r=hypot(dx,dz)||1,a=atan2(dz,dx);let lo=0,hi=0;for(const k of[0,1]){const q=rampAt(t,k,P.x,P.z);if(q&&abs(q.y-P.y)<1.2){hi=R1-.55;if(q.s>.16&&q.s<SW[k]-.02)lo=R0+.3}}for(const k of[0,1])if(abs(P.y-t.y-FH[k])<.7&&!lo)hi=t.inGap(k,a)?R1-.55:FR-.75;
 const q=hi&&r>hi?hi:lo&&r<lo?lo:0;if(q){P.x=t.x+dx*q/r;P.z=t.z+dz*q/r}};
const b2=BRG.filter(b=>b.root)[2],bp=b2.at(.03),SPOT=[['Forest gate',0,5,0],['Market square',7,PZ+17,.3],['Canal quarter',CAN.x+17,PZ,PI/2],['Sky harbour',HB.x-19,HB.z,-PI/2,HY],['Grand library',-2,-290,-PI/2],['Tree citadel',0,CZ+92,0],['Lantern tree',-230+90,-250,PI/2],['Blossom tree',230-90,-250,-PI/2],['Training yard',YARD.x+.4,YARD.z+8.5,0,undefined,.02],['High root bridge',bp[0],bp[2],atan2(-b2.dx,-b2.dz),bp[1]+.1],
 ['Spirit overlook',LEDGE.x-11,LEDGE.z-8,.24,LEDGE.y+.3,.13],['Great spirit tree',-511,-536,.71,undefined,-.3],['Treetop walk',-400,-131.5,-.98,undefined,.02],['River ruins',RUIN.x+13,RUIN.z+22,.5,undefined,-.06],['Mushroom hollow',HOLLOW.x-4,HOLLOW.z+34,.1,undefined,-.12],['White stag shrine',SHRINE.x-2,SHRINE.z+34,0,undefined,-.08],
 ['Forest guardian',GUARD.x+5,GUARD.z+62,.06,undefined,-.26],['Flower meadow',MEADOW.x+4,MEADOW.z+44,.12,undefined,.04],['Flight of the winds',-401,-7,.85,undefined,.04],['Moon gate',MOONGATE.x+30,MOONGATE.z+5.5,1.4,undefined,-.10],['Rune circle',CIRCLE.x-22,CIRCLE.z+18,-.88,undefined,-.02],['Floating stairs',STAIR.x-17,STAIR.z+26,-.58,undefined,-.24],['Sunken temple',TEMPLE.x+21,TEMPLE.z-22,2.39,undefined,-.06],
 ['Great lake',0,120,PI,undefined,-.04],['Lakeside village',VILLAGE.x-62,VILLAGE.z-12,-PI/2-.25,undefined,.02],['Moon pavilion',0,ISLE.z-22,PI,undefined,-.02],['Grove of portals',GROVE.x+27,GROVE.z+2,PI/2,undefined,-.03]].map((s,i)=>[s[0],s[1],s[2],s[3],s[4],'town',s[5],i>9?'wild':undefined]);
/* names of the places outside of the town */
const wildName=()=>{const n=(o,r)=>hypot(P.x-o.x,P.z-o.z)<r;if(n(SPIRIT,120))return'Great spirit tree';if(n(LEDGE,24))return'Spirit overlook';if(n(HOLLOW,56))return'Mushroom hollow';if(n(SHRINE,34))return'White stag shrine';if(n(RUIN,26))return'River ruins';if(n(GUARD,64))return'Forest guardian';if(n(MEADOW,48))return'Flower meadow';if(n(MOONGATE,32))return'Moon gate';if(n(CIRCLE,24))return'Rune circle';if(n(STAIR,22))return'Floating stairs';if(n(TEMPLE,25))return'Sunken temple';if(n({x:-362,z:-190},66)&&P.y>38)return'Treetop walk';if(n(ISLE,48))return'Moon pavilion';if(n(GROVE,42))return'Grove of portals';if(n(VILLAGE,78))return'Lakeside village';if(abs(P.x)<5&&P.z>150&&P.z<300&&P.y>LAKE.y+2)return'Long stone bridge';if(lakeD(P.x,P.z)[0]<26)return'Great lake';const r=river(P.x,P.z);if(r&&r[0]<r[1][3]+8)return'Spirit river';return deep(P.x,P.z)>.12?'Spirit forest':P.z>20?'Lake road':'Edge of the forest'};

/* the first town as a region */
finish({id:'town',title:'Town of the great trees',land:TOWNLAND,times:TIMES.slice(),look:TOWNLOOK,trees:1,spots:SPOT,ground:townGround,
 portals:GATES,...(()=>{/* coming from another place, you step out of its own portal */const o=Object.fromEntries(GATES.map(g=>[g.to,['',g.x+sin(g.ry)*8.5,g.z+cos(g.ry)*8.5,g.ry+PI]]));return{arrive:o.flame,from:o}})(),bound:p=>{p.x=min(560,max(-860,p.x));p.z=min(545,max(-920,p.z))},
 mood:p=>deep(p.x,p.z)*.92,
 aurora:1,
 name:()=>{if(boxD(P.x,P.z)>0)return wildName();const tn=TR(P.x,P.z,58);return onBridge?'Root bridge':tn&&P.y>tn.y+83?tn.name+', upper terrace':tn&&P.y>tn.y+43&&P.y<tn.y+47?tn.name+', lower terrace':tn&&P.y>tn.y+6?'The winding climb':TR(P.x,P.z,104)?.name??(hypot(P.x,P.z-PZ)<20?'Market square':P.z>-14?'Forest gate':hypot(P.x-YARD.x,P.z-YARD.z)<YARD.r+3?'Training yard':hypot(P.x-HB.x-10,P.z-HB.z)<48?'Sky harbour':abs(P.x-CAN.x)<48&&abs(P.z-CAN.z)<52?'Canal quarter':hypot(P.x-TH[0],P.z-TH[1])<25?'Open-air theatre':abs(P.z+250)<14&&abs(P.x)>84?'Night market':P.x>122&&P.z>-215?"Craftsmen's row":P.x>10&&P.x<74&&abs(P.z-LB.z)<28?'Grand library':P.z<-212?'Upper town':P.z<-94?'Market quarter':'Lantern street')},
 carry:moveShips,update:(dt,c)=>{if(!(ST.frame%2))moveSmoke();GLOBE.rotation.y=calm?0:ST.time*.25;SAILS.forEach((g,i)=>{if(!calm)g.rotation.z=ST.time*.5+i});petalM.uniforms.n.value=now.night;moveBoats(ST.time);moveSpirits(dt,c);moveMagic(dt,c);moveWhale(dt,c);moveGuardian(dt,c);moveRuins(dt,c);moveGrove(ST.time)}});

const tgt=V(0,1.5,5),tmp2=tmp.clone();
/* move somewhere at once */
const warp=(x,z,w,y)=>{Object.assign(P,{x,z,y:y??H(x,z),vy:0,v:0,gl:false,gr:true,sea:false,a:w+PI,sit:null,edge:null,climb:null,turn:null,roll:null,act:null,wind:0,swim:false,ride:null,swing:null,flip:0,fling:0});WHO.kit?.reset();calmDown();ST.yaw=w;ST.pitch=-.03;if(hypot(x-safe[0],z-safe[2])>60)been=[];safe=[x,P.y,z];lastN='';tgt.set(x,P.y+1.6,z);lp.x=x;lp.z=z;ST.frame=0};
const jump=()=>{if(P.sea){SEA.up=5;return}if(P.ride){(A.leave??leave)();return}if(letGo(true)||P.wind>0)return;if(P.turn)P.turn=P.act=null;if(P.gr&&begin())return;hop(0)};
/* held: how long the button was down before, if he waited to see whether it would become a leap of the wind */
const hop=held=>{if(P.gr&&!P.swim&&P.v<1.2&&move.move<.05){P.wind=max(.03,.14-held);return}if(P.gr||held){P.vy=P.swim?11.5:9;P.gr=false}else if(P.gl)P.gl=false;else if(P.y-floorY(P.x,P.z,P.y)>.9){P.gl=true;P.v=max(P.v,9)}};
/* fall in small steps: slide off anything too steep to stand on, and stop if wedged between two of them */
const fall=(d,g)=>{const n=Math.ceil(-d/.2);for(let i=0;i<n;i++){const ox=P.x,oy=P.y,oz=P.z;P.y=max(g,P.y+d/n);if(P.y<=g)return g;push(P,.3,.5);if(crosses(ox,oy,oz,P.x,P.y,P.z)){P.x=ox;P.y=oy;P.z=oz;return oy}if(P.x!==ox||P.z!==oz){g=floorY(P.x,P.z,P.y,.35);const W=WATER(P.x,P.z);if(g<W-1.1)g=W-1.1}}return g};
const setView=f=>{ST.FPV=f;for(const m of WHO.head)m.visible=!f;cam.near=f?.06:.15;size()};
const turn=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k,lerpR=(o,x,y,z,k)=>{o.rotation.x+=(x-o.rotation.x)*k;o.rotation.y+=(y-o.rotation.y)*k;o.rotation.z+=(z-o.rotation.z)*k};let lastN='';ST.time=0,ST.frame=0;
/* ---- the dive, for whoever flies on wings: hold it and he drops like a falcon, let go and the speed carries him on ----
   It has to be pressed anew in every flight, so that somebody who jumps off a roof at a sprint does not dive by accident. Close to the
   ground he pulls out by himself */
let level=null,fresh=false,kick=0,nose=false,near=0;
const canDive=()=>!!(P.gl&&!P.ride&&WHO.kit?.wings);
const plunge=dt=>{const want=diving(),was=P.dive;if(!canDive()){fresh=P.dive=false;return}if(!want)fresh=true;
  let go=want&&fresh;if(go){const k=P.v*.3,x=P.x+sin(P.a)*k,z=P.z+cos(P.a)*k,low=max(floorY(P.x,P.z,P.y,.35),floorY(x,z,P.y,.35),WATER(P.x,P.z),WATER(x,z));if(P.y-low<(was?max(5,-P.vy*.27+4):16)){go=false;if(was)fresh=false}}
  P.dive=go;if(!go)return;const top=A.id==='giants'?82:64;if(!was){P.ds=hypot(P.v,min(0,P.vy));nose=true}P.ds=min(top,P.ds+(P.ds<30?44:27)*dt);P.da=max(.72,min(1.42,1.03+(ST.pitch-(ST.FPV?.85:.98))*.45));P.held=0};
/* wedged in where no step leads out, whatever brought him there: back to the last place where he walked freely */
let been=[],beenT=0,trap=0,hungY=0;
const blocked=()=>{const{x,y,z}=P,out=[0,1,2,3,4,5,6,7].some(i=>{const a=i*PI/4;P.x=x;P.y=y;P.z=z;for(let k=0;k<9;k++){const ox=P.x,oz=P.z;/* as he feels ahead when he walks */if(ground(ox+sin(a)*.52,oz+cos(a)*.52,P.y)-P.y>1.1)return false;P.x+=sin(a)*.12;P.z+=cos(a)*.12;if(push(P)>.12&&push(P)>.02||crosses(ox,P.y,oz,P.x,P.y,P.z)||ground(P.x,P.z,P.y)-P.y>.86)return false;const g=floorY(P.x,P.z,P.y,.5);if(P.y-g<.95)P.y=g}return hypot(P.x-x,P.z-z)>.85&&!(floorAt(P.x,P.z,P.y+1,.6,1.1)>P.y+.1)});P.x=x;P.y=y;P.z=z;return!out};
const freed=(dt,go,moved)=>{/* caught between two things in mid-air he does not fall either */const hung=!P.gr&&!P.gl&&abs(P.y-hungY)<.03;hungY=P.y;if(ST.mode!=='play'||!P.gr&&!hung||P.act||P.edge||P.sea||P.swing){trap=0;return}if(P.gr&&moved>.02&&(beenT+=dt)>.4){beenT=0;been.push([P.x,P.y,P.z]);if(been.length>12)been.shift()}
  trap=go&&moved<.004?trap+dt:0;if(trap<.6)return;trap=0;if(!blocked())return;const o=P.x,q=P.z,w=P.y;
  while(been.length){const[x,y,z]=been.pop();if(hypot(x-o,z-q)<.8)continue;P.x=x;P.y=y;P.z=z;if(!blocked()){const p=ST.pitch;warp(x,z,ST.yaw,y);ST.pitch=p;return}}P.x=o;P.y=w;P.z=q};
/* on stairs his feet are always exactly on the step he has reached, and the body is drawn a little behind, so that he glides over the edges.
   foot: the true height of his feet, drawn: the height he was last seen at, rise: how steep the way up is, smoothed */
let foot=0,drawn=NaN,rise=0;
const move={move:0,air:0,left:0,back:false,side:0,floor:(x,z)=>floorY(x,z,P.gr&&P.y===drawn?foot:P.y,.5)};
/* ST.still: seconds in which time almost stands, when a blow lands */
function step(dt){if(ST.still>0){ST.still-=dt;dt*=.06}ST.time+=dt;U.time.value=ST.time;const{f,s,k,run}=intent();
 plunge(dt);const mx=-sin(ST.yaw)*f+cos(ST.yaw)*s,mz=-cos(ST.yaw)*f-sin(ST.yaw)*s,m=hypot(mx,mz),fast=run,top=P.dive?P.ds*cos(P.da):P.gl?min(23,max(8,12+ST.pitch*13)):m>.05?ST.speed*(WHO.kit?.pace??1)*k*(P.swim?.5:gathered()?.8:fast?1.5:ST.walkOn?.27:1)/Math.sqrt(1+.6*rise*rise):0;const fast2=top>2.4;move.move=P.gl?0:top;
 if(P.wind>0&&(P.wind-=dt)<=0){P.wind=0;if(P.gr){P.vy=9;P.gr=false}}
 gather(dt,hop,m);
 /* in the open sea he swims in every direction. The skin of a dome is where that begins and ends */
 if(A.sea){const w=!P.ride&&!P.sit&&A.sea(P.x,P.y+1,P.z);if(w&&!P.sea){P.sea=true;P.edge=P.climb=null;enter();A.onSkin?.(true);ST.onSea?.()}else if(!w&&P.sea){P.sea=false;exit(P.y-floorY(P.x,P.z,P.y));A.onSkin?.(false)}
  if(!P.sea&&!ST.FPV&&ST.pitch<-.6)ST.pitch=min(-.6,ST.pitch+dt*1.6)}
 if(P.sea){const v=swim(dt,f,s,k,run,A,floorY);move.move=v>1?3:0;move.air=0;move.side=0}else{
 const held=P.ride&&(A.ride??ride)(dt,m)||WHO.kit?.hold?.(dt)||special(dt,mx,mz,m);/* in the water, or at an edge, a roll or a turn is over, or he would stay folded up in it */if((P.roll||P.turn)&&(P.edge||P.swim&&P.gr||P.ride))P.roll=P.turn=P.act=null;
 if(held)WHO.kit?.quit?.();else{if(!P.act&&P.gr&&!P.swim&&!P.charge&&!ST.FPV&&m>.05&&fast2&&P.v>3.2){const d=atan2(sin(atan2(mx,mz)-P.a),cos(atan2(mx,mz)-P.a));if(abs(d)>2.25)pivot(d)}
 if(!WHO.kit?.move(dt,mx,mz,m)&&!steer(dt,m)){P.v+=(top-P.v)*min(1,dt*(P.dive?5:P.gl?mix(1.6,.24,ss(19,28,P.v)):P.gr?m>.05?(fast2?10:5):8:P.fling?.3:3));if(P.gl){ST.yaw-=s*dt*1.5;P.a=turn(P.a,ST.yaw+PI,min(1,dt*4))}else if(ST.FPV){P.a=turn(P.a,ST.yaw+PI,min(1,dt*18));if(m>.05)ST.mdir=atan2(mx,mz)}else if(m>.05)P.a=turn(P.a,atan2(mx,mz),min(1,dt*(P.fling&&!P.gr?2.4:12)));if(!ST.FPV||P.gl)ST.mdir=P.a}
 const on=P.gr&&!P.swim,shown=P.y;if(!on)drawn=NaN;if(shown!==drawn)foot=shown;P.y=foot;let up=0,going=0;
 if(P.v>.05){const n=Math.ceil(P.v*dt/.2),d=P.v*dt/n,L=P.gr?.86:.3;let moved=0;
  for(let i=0;i<n;i++){let ok=0;for(const o of[0,.6,-.6,1.2,-1.2]){const a=ST.mdir+o,nx=P.x+sin(a)*d*cos(o),nz=P.z+cos(a)*d*cos(o);if(ground(P.x+sin(a)*(d+.4),P.z+cos(a)*(d+.4),P.y)-P.y<L+d*2&&ground(nx,nz,P.y)-P.y<L){const ox=P.x,oz=P.z;P.x=nx;P.z=nz;if(push(P)>.12&&push(P)>.02||crosses(ox,P.y,oz,P.x,P.y,P.z)){P.x=ox;P.z=oz;continue}ok=1;const l=hypot(P.x-ox,P.z-oz);moved+=l;if(on){/* step by step, or at a sprint he would run into the stairs instead of up them */const g=floorY(P.x,P.z,P.y,.5);if(P.y-g<.95){up+=max(0,g-P.y);P.y=g}}break}}if(!ok)break}going=moved;if(on&&moved>.01)rise+=(min(1.6,up/moved)-rise)*(1-Math.exp(-moved*1.4));
  if(P.gl&&moved<P.v*dt*.25){P.gl=false;P.v=0}else if(moved<P.v*dt*.3){P.v*=1-min(1,dt*6);if(P.swim&&P.gr&&m>.05)findEdge(floorY,ground)}else if(A.sea&&P.swim&&P.gr&&m>.05&&moved<P.v*dt*.9)/* slanted banks of the winding canals */findEdge(floorY,ground)}else{const ox=P.x,oz=P.z;push(P);if(crosses(ox,P.y,oz,P.x,P.y,P.z)){P.x=ox;P.z=oz}}
 freed(dt,m>.05,going);if(P.gr)P.flip=0;
 if(P.gr&&A.trees)rails();
 A.bound(P);
 let g=floorY(P.x,P.z,P.y,P.gr?.5:.35);const W=WATER(P.x,P.z);P.swim=g<W-1.1;if(P.swim)g=W-1.1+(A.swim?A.swim(P.x,P.z):calm?0:sin(ST.time*2)*.05);
 if(P.gr){if(P.y-g>.95){P.gr=false;P.vy=0;if(P.turn||P.roll)P.turn=P.roll=P.act=null}else if(on&&!P.swim){foot=g;const d=g-shown;P.y=g-max(-.34,min(.34,d*Math.exp(-dt*(18+60*max(0,abs(d)-.1)))));drawn=P.y}else P.y+=(g-P.y)*min(1,dt*18)}else{if(P.dive)P.vy+=(-P.ds*sin(P.da)-P.vy)*(1-Math.exp(-5*dt));else if(P.gl){/* after a dive the drop turns into speed, and with a look upwards the speed into height again */const o=P.vy,sk=-min(11,max(1.3,1.9+ST.pitch*8))*(1-.7*ss(24,34,P.v))+max(0,P.v-17)*.85*ss(.04,-.30,ST.pitch);P.vy+=(sk-P.vy)*(1-Math.exp(-mix(3,4.6,ss(-12,-20,o))*dt*(1-(P.held||0))));if(o<-12)P.v=min(A.id==='giants'?62:48,P.v+(P.vy-o)*.5);P.held=0}else P.vy-=24*dt;if(!P.dive)P.vy=max(P.vy,P.gl?-90:P.leap?max(-42,cushion(g)):min(-42,P.vy+70*dt));if(P.vy>0&&cast(P.x,P.y+1.5,P.z,0,1,0,.35+P.vy*dt)<Infinity)P.vy=0;if(P.vy<0)g=fall(P.vy*dt,g);else P.y+=P.vy*dt;if(P.y<=g&&P.vy<=0){P.y=g;P.gr=true;P.imp=-P.vy;if(P.leap)landed(P.imp,P.swim);if(P.vy<-9)ST.onLand?.(-P.vy);if(P.vy<-15.5&&!P.swim){if(P.v>2.2&&move.move>0&&!ST.FPV)rollOut();else P.v*=.35}P.vy=0;if(P.gl&&P.v>17&&!P.swim){if(!ST.FPV)rollOut();P.v=14}P.gl=false}}
 if(!on)rise=0;
 {const d=max(0,P.y-g);move.air=(P.vy+Math.sqrt(P.vy*P.vy+48*d))/24}}}
 burn(dt);if(A.portals&&ST.mode==='play')for(const o of A.portals)if(inPortal(P,o)){ST.onPortal?.(o.to);break}
 /* what carries him along moves before he is drawn, never after, or he would trail it by a frame */
 A.carry?.(dt,cam.position);ST.hover?.(dt);if(A.id==='town')moveFoes(dt);
 /* pose */
 ST.turnV+=((P.gl?s:0)-ST.turnV)*min(1,dt*4);P.airT=P.gr?0:(P.airT||0)+dt;hero.position.set(P.x,P.y,P.z);hero.rotation.y=P.a;hero.visible=!P.hide;if(A.sea||SEA.tilt)tilt(hero,dt);{let d=(ST.FPV||WHO.kit?.strafe)&&!P.gl&&!P.sea&&P.v>.05?atan2(sin(ST.mdir-P.a),cos(ST.mdir-P.a)):0;move.back=abs(d)>1.75;if(move.back)d=atan2(sin(d-PI),cos(d-PI));move.side=max(-1.2,min(1.2,d))}move.left=P.v/8;animate(dt,P.v,move);moveBlade(GL,P.gl&&!WHO.kit?.wings,dt);WHO.kit?.after(dt,move.air);moveLeap(dt);moveDust(dt);if(P.gr||P.gl)P.fling=0;
 /* time of day */
 if(ST.auto&&(ST.clock+=dt)>35){ST.clock=0;ST.tod=(ST.tod+1)%3;ST.onTime?.()}const w=TIMES[ST.tod],b=1-Math.exp(-dt*(ST.auto?.35:ST.ease||3)),md=A.mood?.(P)??0,wd=WOODS[ST.tod];for(const c of COL){tmp.set(w[c]);if(md)tmp.lerp(tmp2.set(wd[c]),md);now[c].lerp(tmp,b)}for(const n of NUM)now[n]+=(mix(w[n],wd[n],md)-now[n])*b;
 U.spi.value+=((A.aurora||A.mist?SPI[ST.tod]:1)-U.spi.value)*b;if(A.mist){/* mist that fills the whole valley from a fixed height */U.mist.value+=(A.mist[ST.tod]-U.mist.value)*b;U.mistY.value=A.mistY;U.mistC.value.copy(now.low)}else{U.mist.value=A.aurora?U.spi.value**2*min(1,md*1.15):0;U.mistY.value+=(H(P.x,P.z)-U.mistY.value)*min(1,dt*1.5);U.mistC.value.copy(now.low).lerp(MISTC,.16)}
 sun.color.copy(now.sun);sun.intensity=now.sunI;amb.color.copy(now.sky);amb.groundColor.copy(now.ground);amb.intensity=now.ambI;S.fog.color.copy(now.low);S.fog.near=now.near;S.fog.far=now.far;U.hatch.value=now.hatch;U.glow.value=now.glow;U.gold.value=now.gold;U.sun.value=max(.05,now.sunI/PI*(now.sun.r+now.sun.g+now.sun.b)/3);skyM.uniforms.night.value=now.night;skyM.uniforms.mys.value=A.aurora??0;
 const sr=A.reach??62,far=sr>62?4:1,fx=P.x-sin(ST.yaw)*sr*.42,fz=P.z-cos(ST.yaw)*sr*.42,qz=sr*2/2048*4,cx=Math.round(fx/qz)*qz,cz=Math.round(fz/qz)*qz;sun.target.position.set(cx,P.y,cz);sun.position.set(cx-60*far,P.y+now.sunY*3.7*far,cz+56*far);
 PL.forEach((p,i)=>{const n=nr[i];p.intensity=n?(A.lampI??9)*now.night*(1-ss(16,26,n[0])):0;if(n){p.position.copy(n[1]);p.color.set(n[1].c??'#ffb045')}});
 A.update(dt,cam.position);
 /* camera */
 ST.lookT+=dt;
 /* in a dive the view tips down with him, and up again afterwards, unless somebody turns it by hand */
 if(!P.gl||ST.lookT<.4)nose=false;if(P.dive&&ST.lookT>.6)nose=true;if(nose&&!ST.drag){const t=P.dive?ST.FPV?.85:.98:.10;ST.pitch+=(t-ST.pitch)*(1-Math.exp(-dt*(P.dive?2.6:3.2)));if(!P.dive&&abs(t-ST.pitch)<.02)nose=false}
 /* thrown up by the wind he sees the land open up below him, and once he is down the view is as it was before */
 if(ST.lookT<.4||P.gl||ST.FPV)level=null;if(P.leap&&ST.lookT>.4&&!ST.FPV){level=P.leap.pitch;if(P.leap.t>.15&&ST.pitch<.34)ST.pitch+=(.36-ST.pitch)*(1-Math.exp(-dt*1.5*P.leap.k))}else if(level!==null&&!ST.drag){ST.pitch+=(level-ST.pitch)*(1-Math.exp(-dt*2.4));if(abs(level-ST.pitch)<.01)level=null}
 if(!calm){const t=P.gl&&WHO.kit?.wings?14*ss(22,62,hypot(P.v,P.vy)):P.leap?11*ss(8,40,P.vy):P.sea?13*max(0,SEA.flow-.15):0;kick+=(t-kick)*(1-Math.exp(-dt*4));if(abs(kick-(cam.kick||0))>.02||!t&&cam.kick&&kick<.05){cam.kick=!t&&kick<.05?0:kick;cam.fov=lens+cam.kick;cam.updateProjectionMatrix()}}
if(!ST.FPV&&P.v>1&&ST.lookT>1.6&&!ST.drag&&!(s&&!f)&&f>=0){ST.yaw=turn(ST.yaw,P.a+PI,min(1,dt*1.3))}
 {/* trails him by the same distance whether frames come evenly or not, so he never jitters on the screen */
  const E=Math.exp(-18*dt);if(hypot(P.x-lp.x,P.z-lp.z)>(P.sea?20:9)){lp.x=P.x;lp.z=P.z}if(abs(P.y-lp.y)>5)lp.y=P.y;for(const a of['x','z']){const d=(P[a]-lp[a])/max(dt,1e-4)/18;tgt[a]=P[a]-d+(tgt[a]-lp[a]+d)*E;lp[a]=P[a]}
  near+=((P.dive?1:P.leap?.5:0)-near)*(1-Math.exp(-dt*(P.leap?12:3)));const r=9+40*near,d=(P.y-lp.y)/max(dt,1e-4)/r;tgt.y=P.y+1.75-d+(tgt.y-1.75-lp.y+d)*Math.exp(-r*dt);lp.y=P.y}
 camZ+=((P.dive?.74:P.sea?1.35+.35*SEA.flow:P.gl?1.65:P.leap?1.7:WHO.kit?.zoom()??1)-camZ)*min(1,dt*2.5);const D=5.6*ST.zoom*camZ,dx=sin(ST.yaw)*cos(ST.pitch),dy=sin(ST.pitch)+.05,dz=cos(ST.yaw)*cos(ST.pitch),dl=hypot(dx,dy,dz);let dist=D;const tt=TR(tgt.x,tgt.z,54),inT=tt&&tgt.y>tt.y+1;
 for(let i=1;i<=16;i++){const d=D*i/16,x=tgt.x+dx*d,y=tgt.y+dy*d,z=tgt.z+dz*d;let hit=H(x,z)+.3>y||(inT&&(q=>q<34.5||q<FR+1&&FH.some(f=>{const Y=tt.y+f;return tgt.y>Y?y<Y+.3:y>Y-3.2&&y<Y+2}))(hypot(x-tt.x,z-tt.z)));if(!hit)for(const b of nearLeaves)if(hypot(b.x-x,(b.y-y)*1.3,b.z-z)<b.s*1.12+.25){hit=1;break}if(hit){dist=max(1.1,d-D/16);break}}
 {const q=cast(tgt.x,tgt.y,tgt.z,dx/dl,dy/dl,dz/dl,dist*dl+.35);if(q<Infinity)dist=min(dist,max(.9,(q-.35)/dl))}
 ST.camD=dist<ST.camD?mix(ST.camD,dist,min(1,dt*20)):mix(ST.camD,dist,min(1,dt*3));cam.position.set(tgt.x+dx*ST.camD,tgt.y+dy*ST.camD,tgt.z+dz*ST.camD);if(P.swim&&!P.sea)cam.position.y=max(cam.position.y,WATER(P.x,P.z)+.35);cam.lookAt(tgt.x,tgt.y+.55,tgt.z);if(ST.FPV){const q=v1.copy(MP[HEADI]).multiplyScalar(HS).applyAxisAngle(v2.set(0,1,0),P.a),k=.17,K=WHO.kit,W=K?.wall?.on&&P.swing?K.wall:null;eyeY+=(q.y-eyeY)*min(1,dt*9);
  let ex=q.x*.8-sin(ST.yaw)*k,ey=eyeY+.09,ez=q.z*.8-cos(ST.yaw)*k;
  /* on his ropes and in the air after them the eyes stay over the middle of him, or every sway of his body would shake the picture. On a wall they lean out with him */
  eyeF+=((K&&!P.gl&&(P.swing||P.fling&&!P.gr)?1:0)-eyeF)*min(1,dt*7);eyeW.lerp(W?W.n:v2.set(0,0,0),min(1,dt*7));if(eyeF>.002){const s=ST.yaw;ex=mix(ex,-sin(s)*.06+eyeW.x*.4,eyeF);ey=mix(ey,1.6,eyeF);ez=mix(ez,-cos(s)*.06+eyeW.z*.4,eyeF)}
  /* and never through a wall right in front of his nose */
  {const l=hypot(ex,ez);if(l>.05){const c=cast(P.x,P.y+ey,P.z,ex/l,0,ez/l,l+.14);if(c<Infinity){const f=max(0,c-.14)/l;ex*=f;ez*=f}}}
  cam.position.set(P.x+ex,P.y+ey,P.z+ez);cam.lookAt(cam.position.x-sin(ST.yaw)*cos(ST.pitch),cam.position.y-sin(ST.pitch),cam.position.z-cos(ST.yaw)*cos(ST.pitch));if(eyeF>.002)cam.rotateZ(-(eyeW.x*cos(ST.yaw)-eyeW.z*sin(ST.yaw))*.2*eyeF)}/* where one sees for kilometres the nearest things may be cut a little earlier, or far walls would flicker */const cn=ST.FPV?.06:A.sight&&ST.camD>3.4?.5:.15;if(cam.near!==cn){cam.near=cn;cam.updateProjectionMatrix()}WHO.kit?.view?.(cam);A.view?.(cam,dt);if(ST.cine)ST.cine(cam,dt);sky.position.copy(cam.position);
 const nm=P.ride?A.rideName?.()??'Riding the wind':P.gl&&ST.mode==='play'?'Gliding':A.name();if(nm!==lastN){lastN=nm;ST.place=nm;ST.onPlace?.(nm)}
 if(ST.frame%5===2)prepare(P.x,P.z,WHO.kit?.reach);/* what to draw is chosen every fifth frame, and at once when the view swings round or moves on quickly */
 cam.getWorldDirection(v1);ST.frame++;if(ST.frame%5===1||ST.frame-chose.f>1&&(v1.dot(chose.d)<.993||cam.position.distanceToSquared(chose.p)>9)){chose.f=ST.frame;chose.d.copy(v1);chose.p.copy(cam.position);cam.updateMatrixWorld();sortLeaves();sortVars();sortFlocks();nr=now.night>.2?lamps.filter(l=>abs(l.x-P.x)<28&&abs(l.z-P.z)<28).map(l=>[hypot(l.x-P.x,l.y-P.y-1,l.z-P.z),l]).sort((a,b)=>a[0]-b[0]):[];for(const c of chunks){const d=c.c.center.distanceTo(cam.position)-c.c.radius,F=c.far;if(c.twin&&useTwin(c,d)){c.i.visible=c.m.visible=false;continue}(c.i||c.g).visible=d<F;if(c.spi){/* pure light: no outline, no shadow, and nothing at all by day */c.i.visible=c.m.castShadow=false;c.m.visible=d<F&&U.spi.value>.02;continue}if(c.m){c.m.castShadow=d<(A.cast??70);c.m.visible=c.far>=300||d<F*1.5}if(c.lo){const f=d>c.swap;c.lo.m.visible=c.lo.i.visible=f;c.lo.m.castShadow=false;if(f)c.m.visible=c.i.visible=false}}nearLeaves=FOL.filter(o=>abs(o.x-P.x)<16&&abs(o.z-P.z)<16&&abs(o.y-P.y)<14&&o.s<5)}}
/* how much of the spirit world shows by day, at dusk and at night */
const SPI=[0,.5,1],MISTC=tmp.clone().set('#8fd0e4');
const lp={x:0,y:0,z:0},chose={f:-9,d:V(0,0,0),p:V(0,0,0)};let eyeY=1.66,eyeF=0,eyeW=V(0,0,0),nearLeaves=[],nr=[],camZ=1;
/* the last safe place to stand. Touching lava puts you back there */
let safe=[0,0,5],safeT=0;const burn=dt=>{if(!A.lava||ST.mode!=='play')return;const l=A.lava(P.x,P.z);if(l!==null&&P.y<l+.25){warp(safe[0],safe[2],ST.yaw,safe[1]+.05);ST.onBurn?.(A.id);return}if((safeT+=dt)>.4&&P.gr&&!P.swim){safeT=0;for(let i=0;i<8;i++)if(A.lava(P.x+cos(i*.785)*2.5,P.z+sin(i*.785)*2.5)!==null&&P.y<l+3)return;safe=[P.x,P.y,P.z]}};
let lens=56;const size=()=>{const w=innerWidth,h=innerHeight;R.setPixelRatio(ST.pr);R.setSize(w,h,false);cam.aspect=w/h;lens=(w<h?72:56)+(ST.FPV?16:0);cam.fov=lens+(cam.kick||0);cam.updateProjectionMatrix();U.res.value.set(w*ST.pr,h*ST.pr);U.px.value=ST.pr;U.w.value=3*ST.pr*min(1,max(.6,w/900));U.wh.value=U.w.value*.58};addEventListener('resize',size);

export {step,canDive,ground,floorY,warp,jump,setView,size,SPOT,TR,tgt};
