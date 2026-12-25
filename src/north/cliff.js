/* The Cliff Quarter: tall, narrow houses on platforms of timber that hang on a wall of rock. Stairs climb in zigzag from one to the next,
   hanging walkways join the platforms, and a great lift with wheels and ropes carries goods, and whoever steps on it, to the top */
import * as T3 from 'three';
import {K,TAU,W0,W1,W2,W3,W4,CARVE,SH,ST1,ST2,ST3,SNOW,WARM,GOLD,RED,BLUE,CREAM,slab,band,carved,extrude,cap,drift,side,roof,prow,window_,barrel,crate,sack,firewood,shield,banner,lantern,limb,
 V,T,C,M4,put,box,cyl,lathe,at,soft,PI,sin,cos,abs,min,max,hypot,atan2,mix,ss} from './kit.js';
import {chunk} from '../world/blocks.js';
import {mkVar,place} from '../world/instancing.js';
import {ST} from '../world/state.js';
import {CLIFF,H,ground} from './land.js';
import {claim,SMOKES} from './houses.js';
import {lampHere} from './civic.js';
import {homely,lowly,F,RUST,OCHRE,SEA,MOSS,TAR,LIME,ROSE,SAND,SLATE,THATCH} from './homes.js';
import {rope} from './sites.js';
import {mover} from './smith.js';

const Y=[CLIFF.foot,33.5,41,48.5,CLIFF.y],ZB=-272,ZF=-257.6,ZH=-265.2;/* heights of the floors, the back and the front edge of the platforms, the middle of the houses */
/* platforms: floor, from x to x */
const DECKS=[[1,225,250.5],[1,273,299],[2,247.5,276.5],[3,225,250.5],[3,274,300]];
/* the houses. w: breadth, l: depth (for o.lie the other way round), h: height of a storey, then what makes each its own */
const o=(w,l,h,p)=>({w,l,h,p:{foot:.1,...p}});
const HOMES=[
 o(4.8,6,2.5,{n:3,jut:.25,st:['log','plaster','plaster'],wall:[W1,LIME,LIME],trim:W0,gab:'plaster',gable:LIME,rise:5.4,snow:'low',chim:[1.1,-1.4],cw:.8}),
 o(5.6,4.6,2.6,{lie:1,n:2,st:'board',wall:[RUST,RUST],trim:'#f1ead9',gable:RUST,sh:SLATE,rise:3.6,snow:'half',chim:[-.9,1.5],cw:.8,wc:'#f1ead9'}),
 o(4.2,5.6,2.5,{n:4,st:['stone','board','board','board'],wall:[ST2,W2,W2,W2],rise:4.6,snow:'all',dragon:.5,chim:[-.9,1.0],cw:.75}),
 o(5.2,5.8,2.6,{n:2,jut:.3,st:['log','board'],wall:[W0,OCHRE],trim:W0,gable:OCHRE,rise:6.4,snow:'high',sh:SH[2],chim:[1.2,1],cw:.8}),
 o(4.6,5.4,2.5,{n:3,st:'board',wall:[SEA,SEA,SEA],trim:'#f1ead9',gable:SEA,rise:4.2,snow:'low',sh:TAR,wc:'#f1ead9',chim:[1.0,-1.2],cw:.75}),
 o(5.4,5.2,2.5,{lie:1,n:3,jut:.2,st:['stone','plaster','plaster'],wall:[ST1,ROSE,ROSE],trim:W1,gab:'plaster',gable:ROSE,rise:3.8,snow:'all',shut:MOSS,chim:[.9,-1.6],cw:.85}),
 o(5.0,6,2.8,{n:2,st:'log',wall:W1,trim:W4,rise:5.8,snow:'half',sh:THATCH,rk:K.board,dragon:.55,chim:[-1.1,-1.2],cw:.8,skip:1}),
 o(4.4,5.6,2.5,{n:3,jut:.18,st:['stone','board','board'],wall:[ST3,MOSS,MOSS],trim:CREAM,gable:MOSS,rise:5.0,snow:'high',sh:SLATE,wc:CREAM,chim:[.9,.9],cw:.75}),
 o(5.4,4.8,2.5,{lie:1,n:3,st:['log','log','board'],wall:[W0,W0,W2],trim:W4,gable:W2,rise:4.4,snow:'low',sh:SH[1],chim:[-1.0,-1.4],cw:.8}),
 o(4.6,5.4,2.6,{n:3,jut:.28,st:['log','plaster','plaster'],wall:[W1,SAND,SAND],trim:W1,gab:'plaster',gable:SAND,rise:6.0,snow:'all',shut:RUST,sh:SH[2],chim:[1.0,-1.0],cw:.8})];
/* which house stands where: platform floor (4 is the top of the cliff), x, design */
const SET=[[1,229.4,3],[1,236.4,0],[1,244.2,1],[1,277.6,5],[1,285.0,4],[1,293.2,6],[2,252.0,7],[2,259.4,9],[2,270.2,8],[3,229.6,6],[3,237.2,4],[3,245.0,2],[3,278.4,0],[3,285.8,7],[3,294.0,1],[4,232,8],[4,243,3],[4,270,9],[4,284,4]];

const rail=(x0,x1,y,z,gaps=[])=>{const n=max(1,Math.round((x1-x0)/1.7)),d=(x1-x0)/n;for(let i=0;i<=n;i++){const x=x0+i*d;if(gaps.some(g=>x>g[0]&&x<g[1]))continue;box(W2,K.wood,x,y+.55,z,.15,1.3,.15);cap(x,y+1.2,z,.22,.22,.08);if(i<n&&!gaps.some(g=>x+d>g[0]&&x<g[1]))for(const h of[.6,1.12])box(W3,K.wood,x+d/2,y+h,z,d,.11,.10)}};
const icicles=(x0,x1,y,z,k)=>soft(()=>{for(let x=x0+.2,i=0;x<x1;i++,x+=.42+.3*abs(sin(i*2.1+k))){const l=.35+1.0*abs(sin(i*1.7+k))*abs(cos(i*.9));put(new T.ConeGeometry(.085,l,5).rotateX(PI),'#cfe8f7',K.plain,M4(x,y-l/2,z))}});
/* a flight along the cliff, from the lower platform to the next, on struts */
const ZS=ZF+1.5;const flight=(x0,y0,x1,y1)=>{const n=Math.round((y1-y0)/.3),dx=(x1-x0)/n,r=(y1-y0)/n,L=hypot(x1-x0,y1-y0),a=atan2(y1-y0,x1-x0),b=abs(a)>PI/2?a-PI:a;for(let i=0;i<n;i++){slab(i%2?W3:W2,K.wood,x0+dx*(i+.5),y0+r*(i+1)-.08,ZS,abs(dx)+.12,.16,2.3,0,0,0,true);if(i%4===1)box(SNOW,K.cover,x0+dx*(i+.5),y0+r*(i+1)+.015,ZS+(i%8>3?.7:-.7),abs(dx)*.8,.05,.8)}
 const X=(x0+x1)/2,M=(y0+y1)/2;for(const s of[-1,1]){box(W1,K.wood,X,M-.18,ZS+s*1.12,L+.3,.36,.18,0,0,b);if(s>0){box(W3,K.wood,X,M+1.25,ZS+s*1.12,L,.11,.11,0,0,b);box(W3,K.wood,X,M+.75,ZS+s*1.12,L,.08,.08,0,0,b);for(let i=0;i<=6;i++){const t=i/6;box(W2,K.wood,mix(x0,x1,t),mix(y0,y1,t)+.6,ZS+s*1.12,.13,1.4,.13)}}}};
/* a small landing before a platform, and posts from it to the ground or into the rock */
const landing=(x,y,w,open)=>{slab(W3,K.board,x,y-.09,ZS,w,.18,2.5);box(W1,K.wood,x,y-.34,ZS+1.05,w,.32,.22);for(const s of[-1,1]){limb(W1,K.wood,[V(x+s*(w/2-.2),y-.3,ZS+1.0),V(x+s*(w/2-.2),y-4.4,ZF-6.2),V(x+s*(w/2-.2),y-9.4,ZF-15.5)],[.17,.17],4,6,0)}for(const h of[.6,1.12])box(W3,K.wood,x,y+h,ZS+1.12,w,.11,.10);for(const s of[-1,1]){box(W2,K.wood,x+s*w/2,y+.5,ZS+1.12,.15,1.3,.15);if(open!==s){for(const h of[.6,1.12])box(W3,K.wood,x+s*w/2,y+h,ZS,.10,.11,2.3)}}};

export const quarter=()=>{claim(CLIFF.x,-264,0,CLIFF.hx+3,12);claim(258,-236,0,17,15);const HERE=(f,d=1900)=>chunk(f,d);
 /* ---- the platforms ---- */
 const gap={1:[[247.4,250.8]],2:[[247.2,250.6],[260.6,264.2]],3:[[274.6,278.4],[286,289.6]]},from=[[232.4,235.8]];
 DECKS.forEach(([f,x0,x1],k)=>{const y=Y[f],L=x1-x0,n=Math.round(L/.62);HERE(()=>{for(let i=0;i<n;i++)slab([W2,W3,W3,W2,W4][(i*7+k)%5],K.wood,x0+(i+.5)*L/n,y-.10,(ZB+ZF)/2,L/n-.035,.2,ZF-ZB+.1*(i%3),0,0,0,true);for(const z of[ZF-.35,ZF-6,ZF-11.6])box(W1,K.wood,(x0+x1)/2,y-.42,z,L,.44,.4);
   /* struts down into the rock, and posts under the front */const m=Math.round(L/6.2);for(let i=0;i<=m;i++){const x=mix(x0+.5,x1-.5,i/m);box(W1,K.wood,x,y-.8,(ZB+ZF)/2,.36,.4,ZF-ZB-.4);limb(W1,K.wood,[V(x,y-.7,ZF-.6),V(x,y-9.0,ZF-15.2)],[.24,.24],2,7,0);limb(W2,K.wood,[V(x,y-.7,ZF-5.2),V(x,y-6.6,ZF-15.2)],[.18,.18],2,6,0);if(f===1){box(W1,K.wood,x,(y+24)/2-1,ZF-.4,.44,y-24,.44);box(ST3,K.stone,x,H(x,ZF-.4)+.1,ZF-.4,1.0,1.3,1.0);if(i<m){const x2=mix(x0+.5,x1-.5,(i+1)/m);box(W2,K.wood,(x+x2)/2,29.6,ZF-.4,hypot(x2-x,5.4),.2,.2,0,0,(i%2?1:-1)*atan2(5.4,x2-x))}}}
   const g=[...(gap[f]??[]).filter(q=>q[0]>x0-2&&q[1]<x1+2),...(k===0?from:[])];rail(x0,x1,y,ZF+.02,g);for(const[x,s]of[[x0,-1],[x1,1]]){const br=f!==2&&(k===0||k===3?s>0:s<0),lift=(k===0||k===3)&&s<0;at(x,0,0,PI/2,()=>{const q=[];/* openings for the hanging walkway and for the lift */if(br)q.push([-(ZF-1.2),-(ZF-3.6)]);if(lift)q.push([-(ZF-.2),-(ZF-5.4)]);rail(-ZF,-ZF+4.6,y,0,q)})}
   icicles(x0,x1,y-.62,ZF-.16,k);for(let i=0;i<=1;i++){const x=mix(x0+3.8,x1-5.2,i);if(k===2&&i)continue;cyl(W1,K.wood,x,y+1.7,ZF-.22,.08,.10,3.6,6);box(W1,K.wood,x,y+3.3,ZF+.1,.1,.1,.9);lantern(x,y+2.75,ZF+.4,1.05);lampHere(x,y+2.6,ZF+.4)}
   for(let i=0;i<m;i+=2){const x=mix(x0+3,x1-2,(i+.5)/m);cap(x,y-.01,ZF-3.2,2.2,.8,.12)}})});
 /* ---- the houses ---- */
 const HV=HOMES.map(h=>{const v=mkVar(()=>homely(h.w,h.l,h.h,h.p),()=>lowly(h.w,h.l,h.h,h.p),80,1900);v.q=h;return v});
 for(const[f,x,i]of SET){const v=HV[i],p=v.q.p,z=f===4?-277.5:ZH,y=f===4?min(H(x,z-3),H(x,z+3),H(x-2,z),H(x+2,z))-.04:Y[f]-.03;place(v,x,y,z,0,1);const[a,b]=p.lie?[p.chim[1],-p.chim[0]]:p.chim;SMOKES.push([x+a,y+F+p.n*v.q.h+p.rise+1.5,z+b,.85]);if(f===4)claim(x,z,0,4.4,5)}
 /* ---- stairs, from the square at the foot to the top ---- */
 HERE(()=>{flight(264.4,Y[0],251.6,Y[1]);landing(249.6,Y[1],4.0,1);box(ST2,K.stone,265.4,Y[0]-.7,ZS,2.6,1.5,3)});
 HERE(()=>{landing(233.6,Y[1],4.0,1);flight(235.6,Y[1],246.8,Y[2]);landing(248.8,Y[2],4.0,-1)});
 HERE(()=>{landing(262.2,Y[2],4.0,1);flight(264.2,Y[2],274.8,Y[3]);landing(276.8,Y[3],4.0,-1)});
 HERE(()=>{landing(287.6,Y[3],4.0,1);flight(289.6,Y[3],302.4,Y[4]);landing(304.6,Y[4],4.4,-1);slab(W3,K.board,304.6,Y[4]-.10,ZF-6.4,4.4,.2,13.6);for(const s of[-1,1]){box(W1,K.wood,304.6+s*2.0,Y[4]-.4,ZF-6.4,.3,.42,13.4);at(304.6+s*2.15,0,0,PI/2,()=>rail(-ZF+(s<0?.2:-.6),-ZF+11.4,Y[4],0))}for(const z of[-3,-7])limb(W1,K.wood,[V(304.6,Y[4]-.25,ZF+z),V(304.6,Y[4]-8.4,ZF-11)],[.24,.24],2,7,0)});
 /* ---- hanging walkways ---- */
 for(const[f,a,b]of[[1,250.3,273.2],[3,250.3,274.2]])rope(V(a,Y[f],ZF-2.4),V(b,Y[f],ZF-2.4),1.1,.95,false);
 lift();
 /* ---- the square at the foot, and the edge at the top ---- */
 HERE(()=>{for(const x of[238,271,281]){const y=H(x,-253);at(x,y,-253,x*.7%1-.5,()=>x>270?crate(0,0,0,1.2):barrel(0,0,0,1.1))}for(let x=226;x<300;x+=8.3){if(x>298)break;const y=H(x,-271.6),z=-271.6;if(abs(y-Y[4])>1)continue;box(W2,K.wood,x,y+.5,z,.18,1.6,.18);cap(x,y+1.28,z,.28,.28,.1);if(x+8.3<300&&abs(H(x+8.3,z)-Y[4])<1){for(const h of[.6,1.12])box(W3,K.wood,x+4.15,Y[4]+h,z,8.3,.12,.1);box(W2,K.wood,x+4.15,Y[4]+.5,z,.16,1.4,.16)}}},900);
 {const g=[256,-245.5],y=H(...g);HERE(()=>at(g[0],y,g[1],0,()=>{put(lathe([[1.5,-1],[1.5,.7],[1.65,.75],[1.65,.95],[1.2,.95],[1.15,.4],[1.1,-.2]],10,1),ST2,K.stone);put(new T.CylinderGeometry(1.18,1.18,.06,12),'#bfe2f4',K.ice,M4(0,.55,0));carved(W4,0,.2,0,.3,3.2,10);at(0,3.2,0,.4,()=>prow(1.8,.7,W4,K.wood,GOLD))}),700)}};

/* ---- the cargo lift ---- a tower of timber at the western end. The platform hangs on four ropes from two wheels */
const LX=220.8,LZ=ZF-2.7,LW=3.6,TOP=Y[4]+7.5;let cage,wheels,ropes,ly=0;const bottom=()=>max(H(LX,LZ),H(LX-3,LZ),H(LX+3,LZ),H(LX,LZ+3))+.12;
const lift=()=>{const b=bottom();chunk(()=>{for(const a of[-1,1])for(const c of[-1,1]){box(W1,K.wood,LX+a*LW,(TOP+b)/2-1.5,LZ+c*LW,.6,TOP-b+3,.6);box(ST3,K.stone,LX+a*LW,b-.6,LZ+c*LW,1.5,2.2,1.5)}
  const n=6,S=(TOP-b)/n;for(let i=0;i<n;i++){const y=b+S*i;for(let q=0;q<4;q++){/* the front and the side of the platforms stay open where one steps on */at(LX,0,LZ,q*PI/2,()=>{box(W2,K.wood,0,y+S-.2,LW,LW*2,.34,.3);const o1=i===0&&q===0||q===1;if(!o1&&q!==0)for(const s of[-1,1])box(W2,K.wood,0,y+S/2-.2,LW,hypot(LW*2,S)-.4,.2,.16,0,0,s*atan2(S,LW*2))})}}
  /* beams into the rock */for(const y of[Y[1]-1,Y[2],Y[3]-1])box(W1,K.wood,LX,y,LZ-LW-3.6,.5,.5,8);
  box(ST2,K.stone,LX,b-1.1,LZ,LW*2-.6,2.1,LW*2-.6);
  /* the house of the wheels */for(const s of[-1,1])box(W1,K.wood,LX,TOP+.1,LZ+s*LW,LW*2+1.6,.6,.6);for(const s of[-1,1])box(W1,K.wood,LX+s*LW,TOP+.1,LZ,.6,.6,LW*2+1.4);at(LX,0,LZ,0,()=>{for(const a of[-1,1])for(const c of[-1,1])box(W2,K.wood,a*LW,TOP+2.4,c*LW,.4,4.4,.4);for(const s of[-1,1])box(W2,K.wood,0,TOP+4.5,s*LW,LW*2+.6,.4,.4);for(const s of[-1,1])for(const z of[-1.75,1.75])box(W1,K.wood,s*3.15,TOP+1.55,z,.6,2.7,.5);roof(LW+1.1,TOP+3.75,3.8,-LW-1,LW+1,{snow:'all',dragon:1.0,cross:.8,wood:W3})});
  lantern(LX+LW,b+3.4,LZ+LW+.5,1.2);box(W1,K.wood,LX+LW,b+4.1,LZ+LW+.3,.1,.1,.6);lampHere(LX+LW,b+3.3,LZ+LW+.5);
  /* the bridge from the lift to the top of the rock */slab(W3,K.board,LX+.0,Y[4]-.1,LZ-LW-3.9,3.4,.2,7.6);for(const s of[-1,1]){box(W1,K.wood,LX+s*1.5,Y[4]-.4,LZ-LW-3.9,.3,.4,7.4);at(LX+s*1.65,0,0,PI/2,()=>rail(-(LZ-LW-.4),-(LZ-LW-6.6),Y[4],0))}
  /* short bridges to the two platforms beside it */for(const f of[1,3]){slab(W3,K.board,LX+LW+.45,Y[f]-.1,LZ,1.6,.2,LW*2-.6);box(W1,K.wood,LX+LW+.4,Y[f]-.36,LZ,1.4,.34,.4)}},1900);
 cage=mover(()=>{const w=LW-.45;for(let i=0;i<9;i++)slab(i%2?W3:W2,K.wood,-w+(i+.5)*w*2/9,-.12,0,w*2/9-.03,.22,w*2,0,0,0,true);for(const s of[-1,1]){box(W1,K.wood,0,-.36,s*(w-.4),w*2,.28,.34);box(W1,K.wood,s*(w-.4),-.36,0,.34,.28,w*2);for(const c of[-1,1]){box(W2,K.wood,s*(w-.12),1.5,c*(w-.12),.2,3.0,.2)}box(W2,K.wood,0,3.0,s*(w-.12),w*2,.22,.22);box(W2,K.wood,s*(w-.12),3.0,0,.22,.22,w*2)}for(const h of[.6,1.1])box(W3,K.wood,0,h,w-.12,w*2,.1,.1);box(W1,K.wood,0,3.05,0,.4,.36,w*2);at(-1.9,0,-1.6,.2,()=>{crate(0,0,0,1.1);crate(.1,.78,0,.8,.3)});barrel(-1.9,0,1.3,1);sack(-1.0,0,-2.2,1)});
 wheels=mover(()=>{for(const z of[-1.6,1.6]){put(new T.TorusGeometry(1.45,.2,7,26),W2,K.wood,M4(0,0,z));for(let i=0;i<6;i++)box(W3,K.wood,0,0,z,.16,2.7,.16,0,0,i*PI/6);put(new T.CylinderGeometry(.3,.3,.7,8).rotateX(PI/2),'#33343f',K.plain,M4(0,0,z))}put(new T.CylinderGeometry(.18,.18,6.6,8).rotateX(PI/2),'#33343f',K.plain);put(new T.TorusGeometry(1.45,.09,5,26),'#a88a5c',K.wood,M4(0,0,-1.6));put(new T.TorusGeometry(1.45,.09,5,26),'#a88a5c',K.wood,M4(0,0,1.6))});wheels.position.set(LX,TOP+2.0,LZ);
 ropes=mover(()=>{for(const z of[-1.6,1.6])for(const x of[-1.45,1.45])cyl('#a88a5c',K.wood,x*0+Math.sign(x)*.0+(x>0?.0:0),.5,z,.07,.07,1,6)});ropes.position.set(LX,0,LZ);moveLift(0)};
/* it waits below, goes up, waits above and comes down again. Halfway it does not stop */
const WAIT=9;export const moveLift=t=>{if(!cage)return;const b=bottom(),h=Y[4]-b,go=h/2.6,P=2*(WAIT+go),u=t%P,k=u<WAIT?0:u<WAIT+go?(u-WAIT)/go:u<2*WAIT+go?1:1-(u-2*WAIT-go)/go,e=k*k*(3-2*k);ly=b+.14+e*(h-.1);cage.position.set(LX,ly,LZ);wheels.rotation.z=-(ly-b)/1.45;const l=TOP+2.0-(ly+3.1);ropes.position.y=ly+3.1;ropes.scale.y=l};
/* what the feet stand on: the land, or the floor of the lift */
export const floor=(x,z,y)=>{if(abs(x-LX)<LW-.4&&abs(z-LZ)<LW-.4&&y>ly-1.2)return ly;return ground(x,z,y)};
