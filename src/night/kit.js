/* Building kit of the gothic city: pointed arches, leaded windows, slate roofs, buttresses, balustrades, iron. All measures in metres.
   Every building can be drawn twice with the same words: finely, and simply for far away (LO.on). Both have the same walls, roofs and
   the same windows in the same places with the same light, so nobody sees in the fog when one takes the place of the other */
import * as T from 'three';
import {ST} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,sqrt,atan2,floor,mix,ss,rnd,rr,pick,V} from '../world/palette.js';
import {C,M4,put,box,cyl,lathe,tube,at,soft,flat,lump} from '../world/kit.js';
import {limb} from '../forest/shapes.js';
/* the kinds of surface that only this place has, see world/ink.js */
export const K={plain:0,wood:3,glow:5,gold:10,ground:80,slate:81,stone:82,rose:83,glass:84,timber:85,plaster:86,river:87,statue:88,feather:89};
export const TAU=PI*2;
export const S0='#23272f',S1='#343a45',S2='#424955',S3='#525a67',S4='#646d7b',SL=['#262c38','#2c3240','#222834','#303644'],W0='#1c1411',W1='#2e2019',W2='#432f22',W3='#5a4030',IRON='#14151b',PL=['#5c564e','#665d50','#524f4c','#5f5a5c','#6a6156'],AMBER='#ffb347',AMB2='#ff9c30',DARK='#0c1220',VIO='#8a5cf0',BLUE='#59b8ff',GOLD='#c49a45',PURP='#4a2a66',RED='#6a1f26';
export const LO={on:false},lo=()=>LO.on;
/* run f as the far version */
export const low=f=>()=>{LO.on=true;try{f()}finally{LO.on=false}};
export const fine=f=>{if(!LO.on)f()};

/* ---- shapes ---- */
/* the outline of a pointed arch, from the left foot over the top to the right foot. w: width, h: height to the point. k: how pointed */
export const arch=(w,h,n=5,k=1)=>{const r=w*k,a0=Math.acos((r-w/2)/r),rise=sqrt(max(0,r*r-(r-w/2)**2)),y=max(0,h-rise),P=[[-w/2,0]];for(let i=0;i<=n;i++){const a=i/n*a0;P.push([-w/2+r-r*cos(a),y+r*sin(a)])}for(let i=n-1;i>=0;i--){const a=i/n*a0;P.push([w/2-r+r*cos(a),y+r*sin(a)])}P.push([w/2,0]);return P};
const shape=(P,holes=[])=>{const s=new T.Shape(P.map(p=>new T.Vector2(...p)));for(const h of holes)s.holes.push(new T.Path(h.map(p=>new T.Vector2(...p))));return s};
/* a plate with this outline, t thick, its middle in the plane */
export const plate=(P,t,c,k,m=new T.Matrix4(),holes)=>put(new T.ExtrudeGeometry(shape(P,holes),{depth:t,bevelEnabled:false,curveSegments:1}).translate(0,0,-t/2),c,k,m);
export const pane=(P,c,k,m)=>put(new T.ShapeGeometry(shape(P),1),c,k,m);
const grow=(P,d,h=1)=>{const w=max(...P.map(p=>p[0])),k=(w+d)/w,t=max(...P.map(p=>p[1]));return P.map(([x,y])=>[x*k,y<=0?-d*.5:y*(t+d*h)/t])};
export const slab=(c,k,x,y,z,w,h,d,ry=0,rx=0,rz=0)=>{const g=new T.BoxGeometry(w,h,d),u=g.attributes.uv,n=g.attributes.normal;for(let i=0;i<u.count;i++){const nx=abs(n.getX(i)),ny=abs(n.getY(i));u.setXY(i,u.getX(i)*(nx>.5?d:w),u.getY(i)*(ny>.5?d:h))}put(g,c,k,M4(x,y,z,[1,1,1],[rx,ry,rz]))};
/* a body with sloping sides: rings of [half width, half depth, y] */
export const rings=(R,c,k,x=0,z=0,cap=true)=>{const p=[],u=[],ix=[];const quad=(a,b,d,e,w)=>{const o=p.length/3;p.push(...a,...b,...d,...e);const h=hypot(a[0]-e[0],a[1]-e[1],a[2]-e[2]);u.push(0,h,w,h,w,0,0,0);ix.push(o,o+1,o+2,o,o+2,o+3)};
 for(let i=0;i<R.length-1;i++){const[a,b,y]=R[i],[d,e,Y]=R[i+1],Q=[[-1,1],[1,1],[1,-1],[-1,-1]];for(let j=0;j<4;j++){const s=Q[j],t=Q[(j+1)%4];quad([x+s[0]*a,y,z+s[1]*b],[x+t[0]*a,y,z+t[1]*b],[x+t[0]*d,Y,z+t[1]*e],[x+s[0]*d,Y,z+s[1]*e],2*(j%2?b:a))}}
 if(cap){const[a,b,y]=R.at(-1);if(a>.02)quad([x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b],[x-a,y,z-b],2*a)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);const f=g.toNonIndexed();f.computeVertexNormals();put(f,c,k)};

/* ---- roofs ---- one slope of slate. From the ridge (x0,y0) down to the eaves (x1,y1), from z0 to z1. s: which side */
export const slope=(s,x0,y0,x1,y1,z0,z1,c,t=.2)=>{const L=z1-z0,S=hypot(x1-x0,y1-y0),a=atan2(y0-y1,x1-x0),X=V(0,0,-s),Y=V(-s*cos(a),sin(a),0),Z=V(s*sin(a),cos(a),0),m=new T.Matrix4().makeBasis(X,Y,Z).setPosition(s*x1,y1,s>0?z1:z0);let g;if(LO.on)g=new T.PlaneGeometry(L,S);else g=new T.BoxGeometry(L,S,t);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*L,(1-u.getY(i))*S);if(LO.on)g=Object.assign(new T.BufferGeometry().copy(g));put(g,c,K.slate,m.multiply(M4(L/2,S/2,LO.on?t/2:0)))};
/* a gable roof whose ridge runs along z. W: half width at the eaves, h: height, over y. The gables themselves are filled with the wall */
export const gable=(W,y,h,z0,z1,o={})=>{const c=o.c??pick(SL),e=o.eave??.35,f=o.front??.35,b=o.back??.3,k=e*h/W;for(const s of[-1,1])slope(s,0,y+h,W+e,y-k,z0-b,z1+f,c);
 /* wall under it */const P=[[-W,y-.05],[W,y-.05],[0,y+h-.08]];for(const[z,d]of[[z1,-1],[z0,1]])plate(P,.3,o.wall??S2,o.wk??K.stone,M4(0,0,z+d*.15));
 fine(()=>{const S=hypot(W+e,h+k),a=atan2(h,W);if(o.barge!==0)for(const z of[z1+f+.02,z0-b-.02])for(const s of[-1,1])box(o.bw??W1,K.wood,s*(W+e)/2,y+(h-k)/2-.02,z+(s>0?.03:0),S+.12,.3,.1,0,0,-s*a);box(IRON,0,0,y+h+.10,(z0+z1+f-b)/2,.26,.16,z1-z0+f+b);if(o.spikes)spikes(y+h+.16,z0-b+.2,z1+f-.2)})};
/* iron thorns on a ridge along z */
export const spikes=(y,z0,z1,st=.95,x=0)=>{const n=max(1,Math.round((z1-z0)/st));for(let i=0;i<=n;i++){const z=mix(z0,z1,i/n);put(new T.ConeGeometry(.07,.62,4),IRON,0,M4(x,y+.36,z));put(new T.OctahedronGeometry(.11,0),IRON,0,M4(x,y+.10,z))}box(IRON,0,x,y+.12,(z0+z1)/2,.05,.05,z1-z0)};
/* a hipped or pyramid roof over a rectangle. r: half length of the ridge along z */
export const hip=(W,D,y,h,r=0,c=pick(SL),e=.35)=>rings([[W+e,D+e,y-e*h/W],[.05,max(.05,r),y+h]],c,K.slate);
/* a tall spire with n sides, with crockets up its edges */
export const spire=(x,y,z,r,h,n=8,c=SL[1],o={})=>{const N=n,g=flat(new T.CylinderGeometry(.04,r,h,N,1,true,PI/N)),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*N*r*.8,(1-u.getY(i))*h);put(g,c,o.k??K.slate,M4(x,y+h/2,z));
 fine(()=>{put(new T.CylinderGeometry(.03,.07,h*.10+.6,5),IRON,0,M4(x,y+h+.2,z));put(new T.OctahedronGeometry(.16+r*.03,0),IRON,0,M4(x,y+h+.1,z));if(o.cr!==0)for(let i=0;i<N;i++){const a=(i+.0)/N*TAU+PI/N,q=max(3,Math.round(h/(o.cs??1.7)));for(let j=1;j<q;j++){const t=j/q,R=r*(1-t)+.04;put(new T.OctahedronGeometry(.10+r*.022,0),S2,0,M4(x+sin(a)*R,y+t*h,z+cos(a)*R,[1,1.5,1]))}}})};
/* a small stone spire on a square foot, as on every buttress */
export const pinnacle=(x,y,z,w,h)=>{if(LO.on){put(flat(new T.ConeGeometry(w*.75,h,4,1,true,PI/4)),S2,K.stone,M4(x,y+h/2,z));return}box(S2,K.stone,x,y+h*.14,z,w,h*.28,w);box(S3,K.stone,x,y+h*.29,z,w*1.25,h*.035,w*1.25);for(let i=0;i<4;i++)plate([[-w*.5,0],[w*.5,0],[0,w*.95]],w*.16,S3,K.stone,M4(x+sin(i*PI/2)*w*.48,y+h*.30,z+cos(i*PI/2)*w*.48,[1,1,1],[0,i*PI/2,0]));put(flat(new T.ConeGeometry(w*.62,h*.68,4,1,true,PI/4)),S2,K.stone,M4(x,y+h*.64,z));for(let i=0;i<4;i++)for(let j=1;j<4;j++){const a=i*PI/2+PI/4,t=j/4,R=w*.62*(1-t);put(new T.OctahedronGeometry(w*.11,0),S3,0,M4(x+sin(a)*R,y+h*(.30+.68*t),z+cos(a)*R))}put(new T.OctahedronGeometry(w*.15,0),S3,0,M4(x,y+h*.99,z,[1,1.5,1]))};

/* ---- windows and doors ---- looking out to +z when ry is 0. lit: colour of the light, or null for a dark one */
export const lights=[];/* what shines in the building that is being drawn: x, y, z, reach, colour */
const outer=(P,t,f,c,k,m)=>plate(grow(P,f),t,c,k,m,[P.map(([x,y])=>[x,max(y,.02)]).reverse()]);
/* a pointed window with stone round it. n: panes side by side */
export const lancet=(x,y,z,w,h,ry=0,lit=AMBER,o={})=>{const P=arch(w,h,LO.on?2:4,o.k??1),m=M4(x,y,z,[1,1,1],[0,ry,0]),q=(a,b,d)=>m.clone().multiply(M4(a,b,d));pane(P,lit??DARK,K.glass,q(0,0,LO.on?.10:.04));fine(()=>{outer(P,.34,o.f??.2,o.c??S3,K.stone,q(0,0,.12));
  const n=o.n??(w>1.1?2:1);if(n>1){for(let i=1;i<n;i++)box(S3,0,x+cos(ry)*(i/n-.5)*w+sin(ry)*.1,y+h*.36,z-sin(ry)*(i/n-.5)*w+cos(ry)*.1,.11,h*.72,.12,ry);const R=w/n*.40;put(new T.TorusGeometry(R,.06,4,10),S3,0,q(0,h*.74,.1));for(let i=0;i<n;i++){const A=arch(w/n-.04,h*.62,3);for(let j=0;j<A.length-1;j++){if(A[j][1]<h*.3)continue}}}
  slab(o.c??S3,K.stone,x+sin(ry)*.16,y-.12,z+cos(ry)*.16,w+.6,.2,.4,ry)})};
/* a straight window with leaded panes */
export const win=(x,y,z,w,h,ry=0,lit=AMBER,o={})=>{const m=M4(x,y,z,[1,1,1],[0,ry,0]),q=(a,b,d)=>m.clone().multiply(M4(a,b,d)),c=o.c??W1,k=o.k??K.wood;const g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(u.getX(i)-.5)*w,u.getY(i)*h);put(g,lit??DARK,K.glass,q(0,0,LO.on?.08:.05));fine(()=>{const b=(a,d,W,H,t=.16)=>put(new T.BoxGeometry(W,H,t),c,k,q(a,d,.08));for(const s of[-1,1]){b(s*(w/2+.05),0,.12,h+.22);b(0,s*(h/2+.05),w+.22,.12)}const n=max(1,Math.round(w/.62));for(let i=1;i<n;i++)b((i/n-.5)*w,0,.07,h,.12);if(h>1.2)b(0,h*.14,w,.07,.12);if(o.sill!==0)put(new T.BoxGeometry(w+.4,.12,.34),k===K.wood?W2:S3,k,q(0,-h/2-.13,.14));if(o.shut)for(const s of[-1,1]){put(new T.BoxGeometry(w*.5,h+.1,.07),W2,K.wood,q(s*(w*.76+.12),0,.05));for(const e of[-1,1])put(new T.BoxGeometry(w*.46,.07,.05),IRON,0,q(s*(w*.76+.12),e*h*.32,.11))}})};
export const door=(x,y,z,w,h,ry=0,o={})=>{const P=arch(w,h,LO.on?2:4,1.0),m=M4(x,y,z,[1,1,1],[0,ry,0]),q=(a,b,d)=>m.clone().multiply(M4(a,b,d));if(LO.on){pane(P,W1,K.wood,q(0,0,.09));return}plate(P,.16,o.c??W2,K.wood,q(0,0,.05));outer(P,.5,.24,S3,K.stone,q(0,0,.14));for(const e of[.24,.62]){put(new T.BoxGeometry(w*.86,.1,.05),IRON,0,q(0,h*e,.15))}put(new T.TorusGeometry(.12,.028,5,10),IRON,0,q(w*.28,h*.46,.17));for(let i=0;i<4;i++)put(new T.BoxGeometry(.03,h*.72,.02),W0,0,q((i-1.5)*w*.22,h*.38,.135))};
/* a lantern of iron and glass. It hangs from its point, which is at the origin */
export const lantern=(x,y,z,s=1,c=AMBER)=>{if(LO.on){put(new T.OctahedronGeometry(.24*s,0),c,K.glow,M4(x,y-.45*s,z,[1,1.4,1]));return}at(x,y,z,0,()=>{put(new T.CylinderGeometry(.17,.12,.42,6),c,K.glow,M4(0,-.46,0));for(let i=0;i<6;i++){const a=(i+.5)/6*TAU;put(new T.CylinderGeometry(.018,.018,.48,4),IRON,0,M4(sin(a)*.165,-.46,cos(a)*.165,[1,1,1],[.1*cos(a),0,-.1*sin(a)]))}put(flat(new T.ConeGeometry(.27,.26,6)),IRON,0,M4(0,-.13,0));put(new T.CylinderGeometry(.14,.09,.09,6),IRON,0,M4(0,-.71,0));put(new T.OctahedronGeometry(.05,0),IRON,0,M4(0,-.80,0));put(new T.TorusGeometry(.055,.016,4,8),IRON,0,M4(0,.03,0))},s)};
/* an arm of wrought iron on a wall, with a lantern. The wall is at z 0, it reaches out l metres */
export const bracket=(x,y,z,ry=0,l=1,s=1,c=AMBER)=>at(x,y,z,ry,()=>{fine(()=>{box(IRON,0,0,0,.03,.12,.7,.06);limb(IRON,0,[V(0,.22,0),V(0,.30,l*.5),V(0,.26,l+.08)],[.035,.032,.03],8,5,0);limb(IRON,0,[V(0,-.28,.02),V(0,-.12,l*.36),V(0,.10,l*.52),V(0,.27,l*.62)],[.028,.026,.024,.02],10,5,0);put(new T.TorusGeometry(.12,.02,4,10,4.6),IRON,0,M4(0,.12,l*.22,[1,1,1],[0,PI/2,0]));put(new T.CylinderGeometry(.012,.012,.14,4),IRON,0,M4(0,.20,l))});lantern(0,.14,l,s,c);glowAt(0,-.3,l,11,c)});
/* note a light in the frame of the building */
export const glowAt=(x,y,z,r,c=AMBER,s=1)=>{const v=V(x,y,z).applyMatrix4(ST.base);lights.push([v.x,v.y,v.z,r,c,s])};
export const candle=(x,y,z,h=.22,r=.035)=>{put(new T.CylinderGeometry(r,r*1.1,h,5),'#d8cdb0',0,M4(x,y+h/2,z));put(new T.OctahedronGeometry(r*1.15,0),'#ffd27a',K.glow,M4(x,y+h+r*1.6,z,[1,2.2,1]))};
/* hanging chain between two points */
export const chain=(a,b,sag=1,s=.22,c=IRON)=>{const L=a.distanceTo(b),n=max(2,Math.round((L+sag)/(s*1.5))),p=t=>a.clone().lerp(b,t).add(V(0,-4*sag*t*(1-t),0));for(let i=0;i<n;i++){const u=p(i/n),v=p((i+1)/n),d=v.clone().sub(u),m=u.add(v).multiplyScalar(.5),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),i%2*PI/2+.3)),M=new T.Matrix4().compose(m,q,V(.62,1,1));put(new T.TorusGeometry(d.length()*.62,s*.13,4,8),c,0,M)}};
export const rope=(a,b,sag=.6,r=.04,c='#5a4a38')=>soft(()=>tube(c,0,[a,a.clone().lerp(b,.25).add(V(0,-sag*.75,0)),a.clone().lerp(b,.5).add(V(0,-sag,0)),a.clone().lerp(b,.75).add(V(0,-sag*.75,0)),b],r,r,12,4));
/* small things */
export const barrel=(x,y,z,s=1)=>{put(lathe([[0,0],[.33,0],[.42,.3],[.42,.62],[.33,.92],[0,.92]],9),W2,K.wood,M4(x,y,z,[s,s,s]));for(const h of[.2,.72])put(new T.TorusGeometry(.40,.03,4,10).rotateX(PI/2),IRON,0,M4(x,y+h*s,z,[s,s,s]))};
export const crate=(x,y,z,s=1,ry=0)=>at(x,y,z,ry,()=>{box(W2,K.wood,0,.36*s,0,.86*s,.7*s,.7*s);for(const a of[-1,1])for(const b of[-1,1])box(W1,K.wood,a*.42*s,.36*s,b*.34*s,.1,.74*s,.1);for(const e of[.05,.67])for(const b of[-1,1])box(W1,K.wood,0,e*s,b*.35*s,.86*s,.09,.06)});
export const sack=(x,y,z,s=1,c='#6a5a44')=>put(lathe([[0,0],[.34,.02],[.40,.25],[.30,.55],[.12,.66],[.17,.76],[0,.74]],8),c,0,M4(x,y,z,[s,s,s],[0,rnd()*6,0]));
/* a balustrade with small pointed openings, along x, l long, standing on 0 */
export const balus=(l,h=1.1,n=max(1,Math.round(l/.75)))=>{if(LO.on){box(S3,K.stone,0,h-.08,0,l,.18,.34);box(S2,K.stone,0,.1,0,l,.2,.36);for(let i=0;i<=n;i+=2)box(S2,K.stone,(i/n-.5)*(l-.16),h/2,0,.18,h-.2,.2);return}
 box(S3,K.stone,0,h-.07,0,l,.15,.40);box(S2,K.stone,0,.09,0,l,.18,.40);const w=l/n,P=[[-l/2,.16],[l/2,.16],[l/2,h-.13],[-l/2,h-.13]],A=arch(w*.66,h-.42,3);plate(P,.18,S2,K.stone,M4(0,0,0),Array.from({length:n},(_,i)=>A.map(([x,y])=>[x+(i+.5)*w-l/2,y+.24]).reverse()))};
/* a wall with arches standing in it: length along x from 0 to l, top at 0. n arches, t thick, going down d. pier: width between the openings */
export const arcade=(l,n,t,d,{pier=3,crown=1.6,c=S1,k=1,sup=0}={})=>{const w=(l-pier*(n+1))/n,Q=LO.on?3:7,P=[[0,0],[l,0],[l,-d]];/* from the right foot over the arches back to the left */for(let i=n-1;i>=0;i--){const x=pier+i*(w+pier)+w/2,A=arch(w,d-crown,Q,k);for(const[a,b]of[...A].reverse())P.push([x+a,b-d])}P.push([0,-d]);const c2=P.reverse();plate(c2,t,c,K.stone);
 fine(()=>{for(let i=0;i<n;i++){const x=pier+i*(w+pier)+w/2,A=arch(w,d-crown,Q,k);for(const s of[-1,1])ribs(A.map(([a,b])=>V(x+a,b-d,s*(t/2+.05))),.24,S3)}for(let i=0;i<=n;i++){const x=i*(w+pier)+pier/2;for(const s of[-1,1])rings([[pier*.42,.5,-d-.2],[pier*.36,.32,-crown-w*.7],[pier*.3,.05,-crown-w*.45]],S2,K.stone,x,s*(t/2+.12))}})};
/* a moulding that follows points */
export const ribs=(P,w,c=S3,k=K.stone)=>{for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],d=b.clone().sub(a),L=d.length();if(L<.02)continue;put(new T.BoxGeometry(w,L+w*.35,w),c,k,new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1)))}};
/* steps down towards +z: top edge at the origin. w wide, n steps, r high, d deep, base: how far the stone goes down */
export const stairs=(w,n,r,d,c=S2,base=1.5)=>{for(let i=0;i<n;i++){const t=-r*(i+1)+(i?0:0),h=r*(n-i-1)+base;box(i%2?c:S3,K.stone,0,t-h/2,d*(i+.5),w,h,d+.02)}};
/* a cloth that hangs from a rod */
export const banner=(x,y,z,w,h,c=RED,ry=0,sign=1)=>at(x,y,z,ry,()=>{put(new T.CylinderGeometry(.05,.05,w+.5,6).rotateZ(PI/2),IRON,0,M4(0,0,0));for(const s of[-1,1])box(IRON,0,s*w*.42,0,-.2,.06,.06,.44);const g=new T.PlaneGeometry(w,h,3,6).translate(0,-h/2,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=-p.getY(i)/h;p.setZ(i,.05+.07*v*(1+sin(v*7+x)));if(v>.99)p.setY(i,-h*(1.0+.10*(1-abs(p.getX(i))/(w/2))))}g.computeVertexNormals();soft(()=>{put(g,c,0);if(sign)crow(0,-h*.42,.16,w*.36)})});
export const crow=(x,y,z,s,c='#c9c4d6',k=0,m)=>{const P=[[0,.95],[.10,.72],[.16,.52],[.52,.72],[.98,.60],[.80,.30],[.86,.02],[.58,.06],[.52,-.22],[.26,-.14],[.20,-.62],[0,-.92],[-.20,-.62],[-.26,-.14],[-.52,-.22],[-.58,.06],[-.86,.02],[-.80,.30],[-.98,.60],[-.52,.72],[-.16,.52],[-.10,.72]].map(p=>[p[0]*s,p[1]*s]);plate(P,.05,c,k,(m??new T.Matrix4()).clone().multiply(M4(x,y,z)))};
export{V,T,C,M4,put,box,cyl,lathe,tube,at,soft,flat,lump,limb,ST,PI,sin,cos,abs,min,max,hypot,sqrt,atan2,floor,mix,ss,rnd,rr,pick};
