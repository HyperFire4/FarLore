/* Building kit of the Clockwork City: gear wheels, riveted iron, lattice girders, brick and stone, copper roofs, pipes, lamps.
   As in the other late places everything can be said twice: finely, and simply for far away (LO.on) */
import * as T from 'three';
import {ST} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,sqrt,atan2,floor,mix,ss,rnd,rr,pick,V} from '../world/palette.js';
import {C,M4,put,box,cyl,lathe,tube,at,soft,flat,lump} from '../world/kit.js';
import {limb} from '../forest/shapes.js';
import {LO,low,fine,slab,rings,plate,pane,arch,ribs,chain,rope} from '../night/kit.js';
export const K={plain:0,glow:5,sett:90,brick:91,stone:92,copper:93,tile:94,brass:95,iron:96,glass:97,dial:98,titan:99,fire:101,cloth:102,plank:103};
export const TAU=PI*2;
export const BR=['#8a4630','#7a3b2a','#94543a','#7d4a36','#a0623f'],SAND=['#a98d68','#b39a74','#98805f'],ST0='#6f6252',ST1='#8c7c66',ST2='#a8977c',ST3='#bfae90',VERD=['#3f7a68','#4a8672','#37705f'],COPP=['#8a4a2a','#9c5530','#7c4126'],RUST=['#8f3f26','#a04a2c','#7f3a28'],BRASS='#c08a38',BRASS2='#9a6a2a',BRASS3='#dcb060',IRON='#33302f',IRON2='#4a4541',IRON3='#5d5650',LIT='#ffb04a',LIT2='#ff9a34',DARK='#2b3038',GREEN='#24483d',TEAL='#2c5f5c',OXB='#6a2620',NAVY='#26384e',WOOD='#6b4528',WOOD2='#4e301c',WOOD3='#8a5d38',PIPE='#a5602f';

/* ---- shapes ---- */
/* a length of something round that follows points, with the metres along it in uv.y */
export const hose=(c,k,P,r,seg=16,rad=8,closed=false)=>{const cv=new T.CatmullRomCurve3(P,closed),g=new T.TubeGeometry(cv,LO.on?max(2,seg/2|0):seg,r,LO.on?4:rad,closed),L=cv.getLength(),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i)*r*6.3,u.getX(i)*L);put(g,c,k)};
/* turned on a lathe, uv in metres */
export const turn=(pts,n,c,k,m=new T.Matrix4(),fl)=>{if(pts[0][1]>pts.at(-1)[1])pts=[...pts].reverse();let g=new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n,PI/n);const u=g.attributes.uv,N=pts.length,S=[0],r=max(...pts.map(p=>p[0]));for(let i=1;i<N;i++)S.push(S[i-1]+hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));for(let i=0;i<=n;i++)for(let j=0;j<N;j++)u.setXY(i*N+j,i/n*TAU*r,S[j]);put(fl?flat(g):g,c,k,m)};
/* outline of a toothed wheel. n teeth, each a trapezoid, d deep */
export const cog=(r,n,d,w=.5)=>{const P=[],s=TAU/n;for(let i=0;i<n;i++)for(const[a,q]of[[-.5*w-.12,0],[-.5*w+.02,1],[.5*w-.02,1],[.5*w+.12,0]]){const b=(i+a)*s;P.push([sin(b)*(r-d+d*q),cos(b)*(r-d+d*q)])}return P.reverse()};
const circ=(r,n,x=0,y=0)=>Array.from({length:n},(_,i)=>[x+sin(i/n*TAU)*r,y+cos(i/n*TAU)*r]);
/* a wheel with spokes, lying in the plane of x and y, t thick, its middle at 0 */
export const gear=(r,n,t,c=BRASS,o={})=>{const d=o.d??r*.13,sp=o.sp??6,ri=r-d,h=o.hub??r*.26,rim=o.rim??r*.17,k=o.k??K.brass,m=o.m??new T.Matrix4(),q=LO.on?1:3,holes=[];
 if(sp){const g=min(.28,.5*r*.12/(h+.01)),a1=TAU/sp;for(let i=0;i<sp;i++){const P=[],w=(o.sw??r*.055),f=R=>Math.asin(min(.9,w/R)),R0=h*1.05,R1=ri-rim,b0=i*a1+f(R0),b1=(i+1)*a1-f(R0),c0=i*a1+f(R1),c1=(i+1)*a1-f(R1),N=LO.on?2:5;for(let j=0;j<=N;j++){const b=mix(c0,c1,j/N);P.push([sin(b)*R1,cos(b)*R1])}for(let j=q;j>=0;j--){const b=mix(b0,b1,j/q);P.push([sin(b)*R0,cos(b)*R0])}holes.push(P)}}
 const out=LO.on&&n>30?circ(r-d*.5,24).reverse():cog(r,n,d);plate(out,t,c,k,m,holes);
 fine(()=>{const a=(R,z,T_,c2,N=18)=>put(new T.CylinderGeometry(R,R,T_,N).rotateX(PI/2),c2,k,m.clone().multiply(M4(0,0,z)));a(h*.72,0,t*1.7,o.c2??BRASS3);a(h*.34,0,t*2.3,o.c3??IRON,10);if(o.ring!==0)put(new T.TorusGeometry(ri-rim*.5,min(t*.2,rim*.2),4,LO.on?16:36),o.c2??BRASS3,k,m.clone().multiply(M4(0,0,t*.5)));if(sp&&r>1.2)for(let i=0;i<sp;i++)for(const z of[-1,1]){const b=(i+.5)*TAU/sp;put(new T.SphereGeometry(r*.03,6,4),o.c2??BRASS3,k,m.clone().multiply(M4(sin(b)*(ri-rim*.5),cos(b)*(ri-rim*.5),z*t*.5)))}})};
/* a bar of iron from a to b */
export const bar=(a,b,w,c=IRON,k=K.iron,h=w)=>{const d=b.clone().sub(a),L=d.length();if(L<.01)return;const z=d.clone().normalize(),up=abs(z.y)>.97?V(1,0,0):V(0,1,0),x=up.clone().cross(z).normalize(),y=z.clone().cross(x);put(new T.BoxGeometry(w,h,L),c,k,new T.Matrix4().makeBasis(x,y,z).setPosition(a.clone().add(b).multiplyScalar(.5)))};
/* a lattice girder from a to b, h high (upwards), with crossed bars. n: fields */
export const lattice=(a,b,h,o={})=>{const w=o.w??.22,c=o.c??IRON2,L=a.distanceTo(b),n=o.n??max(2,Math.round(L/(h*1.05))),U=V(0,h,0),p=t=>a.clone().lerp(b,t);bar(a,b,w*1.5,c);bar(a.clone().add(U),b.clone().add(U),w*1.5,c);if(LO.on){for(let i=0;i<n;i+=1)bar(p(i/n).add(i%2?U:V(0,0,0)),p((i+1)/n).add(i%2?V(0,0,0):U),w*1.3,c);return}for(let i=0;i<=n;i++)bar(p(i/n),p(i/n).add(U),w,c);for(let i=0;i<n;i++){bar(p(i/n),p((i+1)/n).add(U),w*.7,c);bar(p(i/n).add(U),p((i+1)/n),w*.7,c)}};
/* railing of iron along x, l long, standing on 0 */
export const rail=(l,h=1.15,n=max(1,Math.round(l/2)))=>{const c=IRON;box(c,K.iron,0,h,0,l,.09,.11);box(c,K.iron,0,.16,0,l,.06,.06);if(LO.on){for(let i=0;i<=n;i++)box(c,K.iron,(i/n-.5)*l,h/2,0,.09,h,.09);return}box(c,K.iron,0,h-.20,0,l,.045,.05);for(let i=0;i<=n;i++){const x=(i/n-.5)*l;box(c,K.iron,x,h/2,0,.11,h,.11);put(new T.SphereGeometry(.10,7,5),BRASS,K.brass,M4(x,h+.12,0))}const m=Math.round(l/.24);for(let i=0;i<m;i++)box(c,K.iron,((i+.5)/m-.5)*l,(h-.04)/2+.06,0,.028,h-.28,.028);for(let i=0;i<n;i++)put(new T.TorusGeometry(.11,.02,4,10),c,K.iron,M4(((i+.5)/n-.5)*l,h-.11,0,[1,.8,1]))};
/* ---- walls ---- */
/* four walls of a storey: w along x, d along z, from y0 to y1, with stone at the corners */
export const storey=(w,d,y0,y1,c,k=K.brick,q=ST2)=>{slab(c,k,0,(y0+y1)/2,0,w,y1-y0,d);if(!q)return;fine(()=>{const n=Math.round((y1-y0)/.46);for(const a of[-1,1])for(const b of[-1,1])for(let i=0;i<n;i++){const L=i%2?.62:.38,M=i%2?.38:.62,h=(y1-y0)/n;box(q,K.plain,a*(w/2+.035-L/2),y0+(i+.5)*h,b*(d/2+.035-M/2),L,h-.045,M)}})};
export const band=(w,d,y,h=.24,o=.16,c=ST2)=>slab(c,K.stone,0,y,0,w+o*2,h,d+o*2);
/* ---- roofs ---- */
/* a slope between two levels round a rectangle: half sizes below and above, heights. uv as the roofs want it */
export const skirt=(a,b,y,A,B,Y,c,k=K.copper)=>rings([[a,b,y],[A,B,Y]],c,k,0,0,false);
/* ---- windows ---- facing +z when ry is 0 */
export const lights=[];
export const glowAt=(x,y,z,r,c=LIT,s=1)=>{const v=V(x,y,z).applyMatrix4(ST.base);lights.push([v.x,v.y,v.z,r,c,s])};
/* arched: the head is round. f: frame */
export const sash=(x,y,z,w,h,ry=0,lit=LIT,o={})=>{const m=M4(x,y,z,[1,1,1],[0,ry,0]),q=(a,b,d)=>m.clone().multiply(M4(a,b,d)),c=o.c??ST2,r=o.round?w/2:o.seg?w*.16:0,P=[[-w/2,0],[w/2,0]],N=LO.on?3:8;if(r)for(let i=0;i<=N;i++){const a=i/N*PI;P.push([w/2*cos(a),h-r+r*sin(a)])}else P.push([w/2,h],[-w/2,h]);pane(P,lit??DARK,K.glass,q(0,0,LO.on?.09:.045));
 fine(()=>{const F=P.map(([a,b])=>[a*(1+.34/w),b<=0?-.02:b+.19]);plate(F,.20,c,K.plain,q(0,0,.02),[P.map(([a,b])=>[a,max(b,.01)]).reverse()]);if(o.key!==0)put(new T.BoxGeometry(.24,.36,.30),o.c2??ST3,K.plain,q(0,h+.10,.03));put(new T.BoxGeometry(w+.5,.13,.36),o.c2??ST3,K.plain,q(0,-.07,.10));if(o.box)flowers(q,w)})};
const flowers=(q,w)=>{put(new T.BoxGeometry(w*.95,.22,.26),WOOD2,K.plain,q(0,.10,.30));soft(()=>{for(let i=0;i<7;i++)put(new T.IcosahedronGeometry(.12,0),i%3?'#3f6a34':i%2?'#d8553a':'#e6b04a',K.plain,q((i/6-.5)*w*.85,.27+(i%2)*.05,.30))})};
export const door=(x,y,z,w,h,ry=0,c=GREEN)=>{const m=M4(x,y,z,[1,1,1],[0,ry,0]),q=(a,b,d)=>m.clone().multiply(M4(a,b,d));if(LO.on){put(new T.PlaneGeometry(w,h),c,K.plain,q(0,h/2,.09));return}put(new T.BoxGeometry(w+.5,h+.3,.22),ST2,K.plain,q(0,h/2+.12,0));put(new T.BoxGeometry(w,h,.1),c,K.plain,q(0,h/2,.10));for(const a of[-1,1])for(const[b,e]of[[.27,.34],[.66,.30]])put(new T.BoxGeometry(w*.36,h*e,.05),c,K.plain,q(a*w*.23,h*b,.16));put(new T.SphereGeometry(.05,6,5),BRASS3,K.brass,q(w*.1,h*.46,.19));const g=new T.PlaneGeometry(w,.5),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,(u.getX(i)-.5)*w,u.getY(i)*.5);put(g,LIT,K.glass,q(0,h-.32,.17));put(new T.BoxGeometry(w+1.0,.16,.6),ST3,K.plain,q(0,h+.34,.16))};
/* ---- lamps ---- a lantern of four panes that stands on its point */
export const lantern=(x,y,z,s=1)=>{if(LO.on){put(new T.OctahedronGeometry(.26*s,0),LIT,K.glow,M4(x,y+.3*s,z,[1,1.3,1]));return}at(x,y,z,0,()=>{put(flat(new T.CylinderGeometry(.24,.13,.52,4)),'#ffc870',K.glow,M4(0,.30,0));for(let i=0;i<4;i++){const a=i*PI/2;bar(V(sin(a)*.14,.03,cos(a)*.14),V(sin(a)*.26,.57,cos(a)*.26),.035,IRON)}put(flat(new T.CylinderGeometry(.06,.34,.22,4)),IRON,K.iron,M4(0,.68,0));put(new T.CylinderGeometry(.07,.05,.16,6),IRON,K.iron,M4(0,.86,0));put(new T.SphereGeometry(.06,6,5),BRASS,K.brass,M4(0,.98,0));put(new T.CylinderGeometry(.15,.06,.08,6),IRON,K.iron,M4(0,.0,0))},s)};
export const bracket=(x,y,z,ry=0,l=.9,s=1)=>at(x,y,z,ry,()=>{fine(()=>{box(IRON,K.iron,0,0,.03,.14,.6,.07);limb(IRON,K.iron,[V(0,-.2,0),V(0,-.24,l*.5),V(0,-.08,l*.86),V(0,.05,l)],[.035,.035,.035,.035],8,5,0);limb(IRON,K.iron,[V(0,.2,0),V(0,.14,l*.4),V(0,-.14,l*.62)],[.026,.022,.02],6,4,0)});lantern(0,.04,l,s);glowAt(0,0,l+.2,10,LIT,1)});
/* pipes of copper with sleeves at the bends */
export const pipe=(P,r=.14,c=PIPE)=>{for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],d=b.clone().sub(a),L=d.length(),m=new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1));put(new T.CylinderGeometry(r,r,L,LO.on?4:8,1,true),c,K.brass,m);fine(()=>{if(L>1.6)for(const e of[-.3,.3])put(new T.CylinderGeometry(r*1.28,r*1.28,r*.7,8),c,K.brass,m.clone().multiply(M4(0,e*L,0)))})}fine(()=>{for(const p of P)put(new T.SphereGeometry(r*1.3,8,6),c,K.brass,M4(p.x,p.y,p.z))})};
/* small things */
export const barrel=(x,y,z,s=1,c=WOOD)=>{put(lathe([[0,0],[.33,0],[.42,.3],[.42,.62],[.33,.92],[0,.92]],10),c,K.plain,M4(x,y,z,[s,s,s]));for(const h of[.2,.72])put(new T.TorusGeometry(.40,.03,4,12).rotateX(PI/2),IRON2,K.iron,M4(x,y+h*s,z,[s,s,s]))};
export const crate=(x,y,z,s=1,ry=0)=>at(x,y,z,ry,()=>{box(WOOD3,K.plain,0,.40,0,.78,.78,.78);for(const a of[-1,1]){for(const b of[-1,1]){box(WOOD,K.plain,a*.37,.40,b*.37,.13,.84,.13);box(WOOD,K.plain,0,.40+a*.36,b*.38,.80,.12,.1);box(WOOD,K.plain,b*.38,.40+a*.36,0,.1,.12,.80)}box(WOOD,K.plain,0,.4,a*.385,.1,.9,.07,0,0,.78)}},s);
export const sack=(x,y,z,s=1,c='#9a8360')=>put(lathe([[0,0],[.34,.02],[.40,.25],[.30,.55],[.12,.66],[.17,.76],[0,.74]],9),c,K.plain,M4(x,y,z,[s,s,s],[0,rnd()*6,0]));
/* a dome of copper sheets with ribs and a finial. flag: a pennant on top */
export const cupola=(x,y,z,r,c=COPP[0],o={})=>at(x,y,z,0,()=>{const P=[],h=o.h??r*1.05,n=LO.on?4:9;for(let i=0;i<=n;i++){const t=i/n*PI/2*.97;P.push([r*cos(t),h*sin(t)])}turn(P,LO.on?10:24,c,K.copper);fine(()=>{put(new T.TorusGeometry(r*1.01,r*.05,6,28).rotateX(PI/2),BRASS2,K.brass);for(let i=0;i<8;i++){const a=i/8*TAU;hose(BRASS2,K.brass,P.filter((_,j)=>j%2===0).map(([q,e])=>V(sin(a)*q*1.01,e,cos(a)*q*1.01)),r*.028,8,5)}});turn([[r*.26,h*.95],[r*.26,h*1.05],[r*.17,h*1.1],[r*.17,h*1.28],[r*.22,h*1.3],[r*.12,h*1.42],[r*.05,h*1.5],[.03+r*.01,h*1.95],[0,h*1.98]],LO.on?5:10,BRASS2,K.brass);
 if(o.flag)soft(()=>{const g=new T.PlaneGeometry(r*.5,r*.24,4,1).translate(r*.25,0,0),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i),p.getY(i)*(1-p.getX(i)/r*1.2),.06*r*sin(p.getX(i)/r*9));g.computeVertexNormals();put(g,o.flag,K.plain,M4(0,h*1.84,0))})});
/* steps from the origin down towards +z */
export const steps=(w,n,r,d,c=ST2,base=1.2,k=K.stone)=>{for(let i=0;i<n;i++)slab(i%2?c:ST3,k,0,-r*(i+1)-base/2+r/2,d*(i+.5),w,base+r,d+.02)};
export{LO,low,fine,slab,rings,plate,pane,arch,ribs,chain,rope,V,T,C,M4,put,box,cyl,lathe,tube,at,soft,flat,lump,limb,ST,PI,sin,cos,abs,min,max,hypot,sqrt,atan2,floor,mix,ss,rnd,rr,pick};
