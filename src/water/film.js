/* The film: a camera that goes along outside of a train or a ship, and moves from shot to shot. A scene says what it follows:
   key: the thing itself, x: points along it (place and heading), first the front, lift: how high above them it looks, look: head => [yaw, pitch, distance, point],
   dist: how far away a view by hand is, soft: how quickly it turns, close: whether houses may push it nearer,
   cut: it is there at once, instead of gliding over from behind him */
import {ST,P} from '../world/state.js';
import {PI,sin,cos,min,max,atan2,mix,ss,V} from '../world/palette.js';
import {cast} from '../world/collide.js';
import {domeAt,raw} from './land.js';
const F={k:0,yaw:0,pit:0,d:0,c:0,on:false,clear:1,hand:false,key:null},mid=V(),want=V(),back=V(),tn=x=>atan2(sin(x),cos(x));
export const cut=()=>{F.on=false};
/* called with the camera when everything else has placed it */
export const follow=(cam,dt,s)=>{if(!s){F.on=false;F.k=F.cut?0:max(0,F.k-dt/.7);if(F.k>0&&cam.position.distanceTo(want)>130)F.k=0;if(F.k>0){/* back to him */const e=ss(0,1,F.k);back.copy(cam.position);cam.position.lerp(want,e);const f=mid.distanceTo(want)||1;P.hide=false;cam.lookAt(mix(P.x,mid.x,e),mix(P.y+2.3,mid.y,e),mix(P.z,mid.z,e))}return}
 const x=s.x;if(!F.on||F.key!==s.key){F.on=true;F.clear=1;F.fresh=F.key!==s.key||F.k<=0;F.key=s.key}
 const at=c=>{c=max(0,min(x.length-1,c));const i=min(x.length-2,Math.floor(c)),f=c-i,a=x[i],b=x[i+1];return[mix(a.x,b.x,f),mix(a.y,b.y,f)+s.lift,mix(a.z,b.z,f),a.a+tn(b.a-a.a)*f]};
 let[yw,pt,D,c]=s.look(at(1)[3]);
 /* whoever turns the view by hand leads it himself, until he lets go for a while */const hand=ST.drag||ST.lookT<4.5;if(hand){if(!F.hand){ST.yaw=F.yaw;ST.pitch=F.pit;F.hand=true}yw=ST.yaw;pt=max(-.25,min(1.25,ST.pitch));D=s.dist*ST.zoom}else F.hand=false;
 const k=F.fresh?1:1-Math.exp(-dt*(hand?14:s.soft??1.5)),head=at(1)[3];if(F.fresh){F.yaw=yw;F.pit=pt;F.d=D;F.c=c}else{/* it turns with the bend, and only the shot is smoothed */if(!s.free)F.yaw+=tn(head-F.h);F.yaw+=tn(yw-F.yaw)*k;F.pit+=(pt-F.pit)*k;F.d+=(D-F.d)*k;F.c+=(c-F.c)*k}F.h=head;F.fresh=false;
 const[tx,ty,tz]=at(F.c),cp=cos(F.pit),dx=sin(F.yaw)*cp,dy=sin(F.pit),dz=cos(F.yaw)*cp;/* houses and towers in the way: closer */let free=F.d;const y0=ty+2.6,hit=cast(tx,y0,tz,dx,dy,dz,F.d);if(hit<Infinity)free=max(s.near??9,hit-1.2);const g=s.close||hand?free/F.d:1;F.clear+=(g-F.clear)*(1-Math.exp(-dt*(g<F.clear?6:1.1)));const R=F.d*F.clear;
 mid.set(tx,ty,tz);want.set(tx+dx*R,y0+dy*R,tz+dz*R);const fl=domeAt(want.x,want.z)?-1e9:raw(want.x,want.z)+3;if(want.y<fl)want.y=fl;
 F.cut=!!s.cut;F.k=s.cut?1:min(1,F.k+dt/1.5);const w=ss(0,1,F.k);cam.position.lerp(want,w);cam.lookAt(mix(P.x,mid.x,w),mix(P.y+2.3,mid.y,w),mix(P.z,mid.z,w));const far=.5;if(cam.near<far&&w>.5){cam.near=far;cam.updateProjectionMatrix()}};
