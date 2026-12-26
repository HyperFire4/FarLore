/* Building kit of the north: timber, shingles, snow, knotwork and dragon heads. All measures in metres */
import * as T from 'three';
import {ST} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,sqrt,atan2,floor,mix,ss,rnd,rr,pick,V} from '../world/palette.js';
import {C,M4,put,box,cyl,lathe,tube,at,soft,flat,lump} from '../world/kit.js';
import {limb,paint} from '../forest/shapes.js';

/* the kinds of surface that only this place has, see world/ink.js */
export const K={plain:0,stone:2,wood:3,glow:5,gold:10,snow:60,shingle:61,cover:62,knot:63,board:64,fjord:65,ice:66,rune:67,log:68,river:69,spring:70};
export const TAU=PI*2;
/* timbers from dark to light, shingles, stone, snow, window light, cloth */
export const W0='#4a2f20',W1='#6b4329',W2='#84553a',W3='#a06c42',W4='#c08a52',CARVE='#d9a35c',SH=['#8a5a38','#7a4d32','#98653c'],ST1='#7d8594',ST2='#8f98a6',ST3='#676e7d',SNOW='#f4f9ff',WARM='#ffb43c',GOLD='#f0b53a',RED='#b8352c',BLUE='#2c5f96',CREAM='#efe2c4';

/* ---- pieces with a measured surface, so that boards and logs keep their size ---- */
/* a beam or panel. turn: boards run the other way. The surface is measured in metres */
export const slab=(c,k,x,y,z,w,h,d,ry=0,rx=0,rz=0,turn=false)=>{const g=new T.BoxGeometry(w,h,d),u=g.attributes.uv,n=g.attributes.normal,o=x*.37+z*.21;for(let i=0;i<u.count;i++){const nx=abs(n.getX(i)),ny=abs(n.getY(i)),a=u.getX(i)*(nx>.5?d:w)+o,b=u.getY(i)*(ny>.5?d:h);turn?u.setXY(i,b,a):u.setXY(i,a,b)}put(g,c,k,M4(x,y,z,[1,1,1],[rx,ry,rz]))};
/* a carved band: knotwork runs along its longer side. It looks out to +z, and its sides are plain wood */
export const band=(c,x,y,z,w,h,d=.12,ry=0,rx=0,rz=0)=>{const g=new T.BoxGeometry(w,h,d),u=g.attributes.uv,L=max(w,h),S=min(w,h),n=g.attributes.normal;for(let i=0;i<u.count;i++){const a=u.getX(i)-.5,b=u.getY(i)-.5;abs(n.getZ(i))>.5?u.setXY(i,(w>h?a:b)*L/S*1.0,(w>h?b:a)*2):u.setXY(i,0,.95)}put(g,c,K.knot,M4(x,y,z,[1,1,1],[rx,ry,rz]))};
/* a round post with carving wound about it */
export const carved=(c,x,y,z,r,h,seg=12)=>{const g=new T.CylinderGeometry(r,r*1.06,h,seg,1,true),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i)*h/r*.42,abs(((u.getX(i)*2)%1)*2-1)*2-1);put(g,c,K.knot,M4(x,y+h/2,z))};
export const extrude=(P,t,c,k,m,b=0)=>{const s=new T.Shape();P.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const g=new T.ExtrudeGeometry(s,{depth:t-b*2,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:1}).translate(0,0,-t/2+b);put(g,c,k,m)};
/* a skin over rings of points. rings: arrays of [x,y,z], all of one length */
export const loft=(R,c,k,{close=true,caps=true,uv=null}={})=>{const n=R[0].length,m=R.length,p=[],u=[],ix=[];for(let i=0;i<m;i++)for(let j=0;j<n+(close?1:0);j++){p.push(...R[i][j%n]);u.push(...(uv?uv(i,j):[i,j]))}const q=n+(close?1:0);for(let i=0;i<m-1;i++)for(let j=0;j<q-1;j++){const a=i*q+j,b=a+q;ix.push(a,b,a+1,b,b+1,a+1)}
 if(caps&&close)for(const i of[0,m-1]){const o=p.length/3,e=[0,0,0];for(const v of R[i])for(const a of[0,1,2])e[a]+=v[a]/n;p.push(...e);u.push(0,0);for(let j=0;j<n;j++)i?ix.push(o,i*q+j,i*q+j+1):ix.push(o,j+1,j)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();put(g,c,k)};

/* ---- snow that lies on things ---- none is laid while ST.dry is set, for work inside a building */
export const dry=f=>()=>{const o=ST.dry;ST.dry=true;f();ST.dry=o};
/* a thick quilt of snow with a wavy rim on a sloping plane. m: takes x along the ridge, y up the slope and z out of the plane into place. Covers x 0 to L, y from y0 to y1.
   hang: how far it hangs over the lower edge */
export const quilt=(m,L,y0,y1,{t=.30,lo=.12,hi=.3,step=1.5,hang=.18}={})=>{const n=max(3,Math.round(L/step)),a=[],b=[],p1=rnd()*6,p2=rnd()*6;for(let i=0;i<=n;i++){const x=mix(.05,L-.05,i/n);a.push([x,y0-hang+lo*(sin(i*1.9+p1)+.6*sin(i*4.1+p2))*(1)]);b.push([x,y1-.14-hi*(.62+.5*sin(i*1.3+p2)+.35*sin(i*3.3+p1))])}extrude([...a,...b.reverse()],t,SNOW,K.cover,m.clone().multiply(M4(0,0,t/2-.03)),min(.1,t*.32))};
/* a cap of snow on something level */
export const cap=(x,y,z,w,d,h=.22,ry=0)=>{if(ST.dry)return;const g=new T.BoxGeometry(w,h,d,2,1,2),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setX(i,p.getX(i)*.86);p.setZ(i,p.getZ(i)*.86);if(abs(p.getX(i))<.01&&abs(p.getZ(i))<.01)p.setY(i,p.getY(i)+h*.45)}g.computeVertexNormals();put(g,SNOW,K.cover,M4(x,y+h/2-.02,z,[1,1,1],[0,ry,0]))};
/* a low heap of snow against a wall or round a post */
export const drift=(x,y,z,rx,ry,rz)=>ST.dry||put(new T.SphereGeometry(1,10,5,0,TAU,0,PI/2),SNOW,K.cover,M4(x,y-.06,z,[rx,ry,rz],[0,rnd()*3,0]));

/* ---- roofs ---- */
/* one side of a roof whose ridge runs along z from z0 to z1. s: +1 or -1 side. From the ridge (x0,y0) down to the eaves (x1,y1), x measured outwards.
   snow: 'all', 'low' (shingles show under the ridge), 'high' (shingles show at the eaves), 'half', or null */
export const side=(s,x0,y0,x1,y1,z0,z1,{t=.26,c=pick(SH),k=K.shingle,snow='all',step=1.5}={})=>{const L=z1-z0,S=hypot(x1-x0,y1-y0),a=atan2(y0-y1,x1-x0),g=new T.BoxGeometry(L,S,t),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*L,(1-u.getY(i))*S);
 /* x along the ridge, y up the slope, z out of it */
 const X=V(0,0,-s),Y=V(-s*cos(a),sin(a),0),Z=V(s*sin(a),cos(a),0),m=new T.Matrix4().makeBasis(X,Y,Z).setPosition(s*x1,y1,s>0?z1:z0),q=m.clone();put(g,c,k,q.multiply(M4(L/2,S/2,0)));
 const top=m.multiply(M4(0,0,t/2));if(!snow)return;const w={all:[0,1],low:[0,rr(.5,.72)],high:[rr(.26,.42),1],half:[rr(.1,.2),rr(.62,.8)]}[snow];quilt(top,L,w[0]*S,w[1]*S,{step,hang:w[0]?-.1:.16,hi:w[1]<1?.55:.05,lo:w[0]?.3:.13})};
/* both sides, with the carved boards that cross over the gables. W: half width at the eaves, h: height of the ridge over the eaves. ends: which gables get boards. dragon: size of the heads on them, or 0 */
const MODES=['all','all','low','high','half','all'];
export const roof=(W,y,h,z0,z1,{t=.26,c=pick(SH),k=K.shingle,snow,boards=[1,1],bw=.34,dragon=0,gold=false,step=1.5,cross=.8,wood=W3}={})=>{for(const s of[-1,1])side(s,0,y+h,W,y,z0,z1,{t,c,k,snow:snow===undefined?pick(MODES):snow,step});slab(W2,K.board,0,y+h+t*.55,(z0+z1)/2,.42,.22,z1-z0+.1,0,0,0,true);cap(0,y+h+t*.55+.09,(z0+z1)/2,.5,z1-z0-.3,.16);
 const S=hypot(W,h),a=atan2(h,W);[z0,z1].forEach((z,i)=>{if(!boards[i])return;const f=i?1:-1;for(const s of[-1,1]){const l=S+cross+.25,d=(S-cross+.25)/2;band(wood,s*(W-cos(a)*(l/2-.25)),y+sin(a)*(l/2-.25)+.06,z+f*(.09+(s>0?.05:0)),l,bw+.12,.14,0,0,-s*a);}if(dragon)at(0,y+h-.25,z-f*.5,f>0?-PI/2:PI/2,()=>prow(2.7*dragon,dragon*.95,gold?'#c98a35':W3,K.wood,gold?GOLD:CARVE))})};

/* ---- dragon heads ---- cut from thick board, looking along +x. n: neck begins at the origin */
const curve=(P,n)=>new T.SplineCurve(P.map(p=>new T.Vector2(...p))).getPoints(n).map(p=>[p.x,p.y]);
const NECK=[[-.26,-.1],[-.44,.42],[-.36,.92],[-.12,1.30]],MANE=[[-.34,1.36],[-.04,1.50],[-.34,1.72],[.04,1.74],[-.18,2.05],[.26,1.88]],TOP=[[.46,1.86],[.66,1.74],[.92,1.70],[1.08,1.80],[1.20,1.66],[1.12,1.52]],MOUTH=[[.90,1.50],[.62,1.45],[.50,1.40],[.72,1.34],[.98,1.32],[1.06,1.40],[1.10,1.24],[.92,1.14]],THROAT=[[.56,1.10],[.30,.92],[.16,.58],[.22,.22],[.34,-.1]];
const HEAD=[...curve(NECK,6),...MANE,...curve(TOP,7),...MOUTH,...curve(THROAT,6)];
export const dragonHead=(x,y,z,s=1,ry=0,c=W4,k=K.wood,tilt=0)=>{const m=M4(x,y,z,[s,s,s],[0,ry,tilt]);extrude(HEAD,.30,c,k,m,.07);const w=q=>m.clone().multiply(q);for(const e of[-1,1]){put(new T.SphereGeometry(.085,7,5),k===K.gold?'#a3261c':GOLD,K.plain,w(M4(.44,1.66,e*.16)));put(new T.TorusGeometry(.17,.045,5,9,4.4),k===K.gold?'#d99a24':CARVE,k,w(M4(.05,1.18,e*.15,[1,1,1],[0,0,1.6])));for(let i=0;i<2;i++)put(new T.ConeGeometry(.045,.15,4),CREAM,K.plain,w(M4(.78+i*.17,1.45,e*.07,[1,1,1],[PI,0,0])))}};
/* a prow: a neck that rises from the origin and bends forward along +x, with a sculpted head */
export const prow=(h,s,c=W2,k=K.wood,g=GOLD)=>{const P=[V(0,-.4,0),V(h*.20,h*.30,0),V(h*.18,h*.62,0),V(h*.06,h*.84,0),V(h*.14,h*.99,0),V(h*.30,h,0)];limb(c,k,P,[.40*s,.36*s,.30*s,.27*s,.26*s,.24*s],16,8,0);
 const cv=new T.CatmullRomCurve3(P);for(let i=1;i<9;i++){const p=cv.getPointAt(.25+i*.075),d=cv.getTangentAt(.25+i*.075);put(new T.ConeGeometry(.13*s,.42*s,4),g,K.plain,M4(p.x-d.y*.36*s,p.y+d.x*.36*s,0,[1,1,.6],[0,0,atan2(d.y,d.x)+.5]))}
 at(h*.30,h,0,0,()=>{const L=(a,b,q,cc=c,kk=k)=>put(LUMP,cc,kk,M4(...a,b,q??[0,0,0]));L([.12,.04,0],[.42,.34,.32]);L([.62,.02,0],[.46,.20,.24]);L([1.0,.05,0],[.17,.15,.20]);L([.56,-.27,0],[.44,.10,.19],[0,0,-.22]);for(const e of[-1,1]){L([.32,.24,e*.20],[.18,.10,.10],[0,0,.2]);put(new T.SphereGeometry(.085,8,6),g,K.glow,M4(.40,.15,e*.26));L([1.08,.17,e*.10],[.08,.07,.07]);limb(g,K.plain,[V(.02,.22,e*.18),V(-.30,.50,e*.30),V(-.62,.56,e*.34),V(-.86,.82,e*.36)],[.09,.075,.05,.012],8,5,0);for(let i=0;i<4;i++)put(new T.ConeGeometry(.035,.15,4),CREAM,K.plain,M4(.62+i*.13,-.13,e*.15,[1,1,1],[PI,0,0]))}soft(()=>limb(RED,K.plain,[V(.4,-.14,0),V(.9,-.16,0),V(1.22,-.10,0),V(1.36,-.18,0)],[.07,.06,.045,.015],8,5,0))},s)};
const LUMP=lump(1,.06);

/* ---- doors, windows, small things ---- */
/* a window with a cross of wood, looking out to +z. Its light comes from inside */
export const window_=(x,y,z,w,h,ry=0,c=W3)=>at(x,y,z,ry,()=>{box(W0,K.plain,0,0,.02,w,h,.08);put(new T.PlaneGeometry(w-.12,h-.12),WARM,K.glow,M4(0,0,.075));for(const s of[-1,1]){box(c,K.wood,s*(w/2+.04),0,.09,.13,h+.26,.18);box(c,K.wood,0,s*(h/2+.05),.09,w+.24,.13,.2)}box(c,K.wood,0,0,.10,.07,h,.07);if(h>.7)box(c,K.wood,0,.08,.10,w,.07,.07);cap(0,h/2+.10,.12,w+.3,.24,.11)});
/* a door with a carved frame */
export const door=(x,y,z,w=1.3,h=2.2,ry=0,c=W2)=>at(x,y,z,ry,()=>{slab(c,K.board,0,h/2,.05,w,h,.14);for(const s of[-1,1])band(W4,s*(w/2+.13),h/2+.05,.08,.26,h+.1,.2);band(W4,0,h+.16,.09,w+.7,.32,.22);for(const q of[.28,.76])box('#2b2a31',K.plain,0,h*q,.14,w*.86,.09,.04);put(new T.TorusGeometry(.1,.025,5,9),'#2b2a31',K.plain,M4(w*.32,h*.48,.16))});
export const barrel=(x,y,z,s=1,lid=true)=>{put(lathe([[0,0],[.34,0],[.43,.3],[.43,.62],[.34,.92],[0,.92]],9),W2,K.wood,M4(x,y,z,[s,s,s]));for(const h of[.2,.72])put(new T.TorusGeometry(.41,.03,4,10).rotateX(PI/2),'#3a3a44',K.plain,M4(x,y+h*s,z,[s,s,s]));if(lid)cap(x,y+.9*s,z,.62*s,.62*s,.14)};
export const crate=(x,y,z,s=1,ry=0,snow=true)=>at(x,y,z,ry,()=>{slab(W3,K.board,0,.36*s,0,.9*s,.72*s,.72*s,0,0,0,true);for(const a of[-1,1])for(const b of[-1,1])box(W1,K.wood,a*.42*s,.36*s,b*.33*s,.1,.76*s,.1);if(snow)cap(0,.72*s,0,.86*s,.7*s,.15)});
export const firewood=(x,y,z,ry,n=4)=>at(x,y,z,ry,()=>{for(let j=0;j<3;j++)for(let i=0;i<n-(j>1?1:0);i++)put(new T.CylinderGeometry(.17,.17,.9,6).rotateX(PI/2),pick([W3,W2,W4]),K.wood,M4((i-(n-1)/2)*.35+(j%2?.12:0),.16+j*.30,0));for(const s of[-1,1])box(W1,K.wood,s*(n*.18+.1),.5,0,.1,1.0,.1);cap(0,.92,0,n*.34,.95,.18)});
export const sack=(x,y,z,s=1,c='#b89c6e')=>put(lathe([[0,0],[.34,.02],[.40,.25],[.30,.55],[.12,.66],[.17,.76],[0,.74]],8),c,K.plain,M4(x,y,z,[s,s,s],[0,rnd()*6,0]));
/* a round shield, looking out to +z */
export const shield=(x,y,z,r,a,b,ry=0,rx=0,g=8)=>at(x,y,z,ry,()=>{const m=M4(0,0,0,[1,1,1],[rx,0,0]);for(let i=0;i<g;i++)put(new T.CircleGeometry(r,3,i/g*TAU,TAU/g),i%2?a:b,K.plain,m.clone().multiply(M4(0,0,.05)));put(new T.TorusGeometry(r,r*.07,5,18),'#54545f',K.plain,m);put(new T.CylinderGeometry(r,r,.05,16).rotateX(PI/2),W2,K.wood,m.clone().multiply(M4(0,0,.01)));put(new T.SphereGeometry(r*.24,8,5,0,TAU,0,PI/2).rotateX(PI/2),'#8a8a96',K.plain,m.clone().multiply(M4(0,0,.04)))});
/* a long flag that hangs from a rod. It looks out to +z, and its cloth only ever waves to the front, never back into the wall */
export const banner=(x,y,z,w,h,c=RED,ry=0,sign=0)=>at(x,y,z,ry,()=>{put(new T.CylinderGeometry(.05,.05,w+.5,6).rotateZ(PI/2),W4,K.wood,M4(0,0,0));/* two pegs hold the rod on the wall */for(const s of[-1,1])box(W4,K.wood,s*w*.42,0,-.23,.07,.07,.5);const g=new T.PlaneGeometry(w,h,3,6).translate(0,-h/2,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=-p.getY(i)/h;p.setZ(i,.05+.06*v*(1+sin(v*7+x)));if(v>.99&&abs(p.getX(i))<w*.3)p.setY(i,-h*.88)}g.computeVertexNormals();soft(()=>{put(g,c,K.plain);for(const f of[1]){box(GOLD,K.plain,0,-.16,.075,w,.12,.03);const e=.05+.0264*(1+sin(3.08+x));if(sign===0)raven(0,-h*.44,e+.055,w*.34);else{put(new T.TorusGeometry(w*.24,w*.045,5,18),GOLD,K.plain,M4(0,-h*.42,e+.045));for(let i=0;i<3;i++)put(new T.TorusGeometry(w*.13,w*.03,4,12),GOLD,K.plain,M4(sin(i*TAU/3)*w*.1,-h*.42+cos(i*TAU/3)*w*.1,e+.065))}}})});
const raven=(x,y,z,s)=>{const P=[[-1,.1],[-.5,.42],[-.1,.34],[.25,.62],[.55,.60],[.95,.44],[.55,.36],[.48,.05],[.75,-.35],[.30,-.28],[.05,-.75],[-.20,-.35],[-.70,-.55],[-.52,-.18]].map(p=>[p[0]*s,p[1]*s]);extrude(P,.05,GOLD,K.plain,M4(x,y,z))};
/* a post with one or two lanterns. Gives nothing back, the light is placed with it */
export const lampPost=(two)=>{cyl(W1,K.wood,0,1.7,0,.09,.13,4.4,7);for(const s of two?[-1,1]:[1]){limb(W1,K.wood,[V(0,2.7,0),V(s*.35,3.3,0),V(s*.8,3.55,0)],[.07,.06,.05],5,5,0);box(W1,K.wood,s*.55,3.62,0,1.0,.12,.12);lantern(s*.85,2.95,0)}cap(0,3.88,0,.3,.3,.14);drift(0,0,0,.6,.26,.6)};
export const lantern=(x,y,z,s=1)=>at(x,y,z,0,()=>{put(new T.CylinderGeometry(.17,.14,.40,6),'#ffc65a',K.glow);for(let i=0;i<6;i++)box('#2b2620',K.plain,sin(i*TAU/6)*.17,0,cos(i*TAU/6)*.17,.035,.44,.035);put(new T.ConeGeometry(.27,.22,6),'#3a322a',K.plain,M4(0,.31,0));cyl('#3a322a',K.plain,0,-.24,0,.19,.16,.07,6);cyl('#3a322a',K.plain,0,.52,0,.02,.02,.26,4);ST.dry||put(new T.ConeGeometry(.20,.10,6),SNOW,K.cover,M4(0,.42,0))},s);
/* a fence of split wood from a to b, in the frame of the builder. y(t): height of the ground */
export const fence=(x0,z0,x1,z1,y,hgt=1.05)=>{const L=hypot(x1-x0,z1-z0),n=max(1,Math.round(L/2.2)),ry=atan2(-(z1-z0),x1-x0);for(let i=0;i<=n;i++){const t=i/n,x=mix(x0,x1,t),z=mix(z0,z1,t),Y=y(x,z);box(W2,K.wood,x,Y+hgt/2-.25,z,.17,hgt+.6,.17,ry);cap(x,Y+hgt+.04,z,.24,.24,.10);if(i<n){const X=mix(x0,x1,(i+1)/n),Z=mix(z0,z1,(i+1)/n),Y2=y(X,Z),l=hypot(X-x,Z-z),a=atan2(Y2-Y,l);for(const h of[.42,.86]){put(new T.BoxGeometry(hypot(l,Y2-Y)+.1,.13,.09),W3,K.wood,M4((x+X)/2,(Y+Y2)/2+h*hgt,(z+Z)/2,[1,1,1],[0,ry,a]))}put(new T.BoxGeometry(hypot(l,Y2-Y)*.9,.07,.13),SNOW,K.cover,M4((x+X)/2,(Y+Y2)/2+.86*hgt+.09,(z+Z)/2,[1,1,1],[0,ry,a]))}}};
/* steps down towards +z: top edge at the origin. w wide, n steps, r high, d deep, base: how far the stone goes down */
export const stairs=(w,n,r,d,c=ST2,k=K.stone,base=2)=>{for(let i=0;i<n;i++){const y=-r*(i+1);box(i%2?c:ST1,k,0,(y+r-r*n-base)/2,d*(i+.5),w,r*n+base+y+r-.0,d+.02)}};
/* a chimney of field stones, standing on y */
export const chimney=(x,y,z,h,w=.95)=>{box(ST3,K.stone,x,y+h/2,z,w,h,w);box(ST1,K.stone,x,y+h+.09,z,w+.26,.22,w+.26);box('#23232b',K.plain,x,y+h+.21,z,w*.55,.06,w*.55);for(const[a,b]of[[-1,0],[1,0]])cap(x+a*w*.42,y+h+.19,z,.3,w+.2,.14)};
export{V,T,C,M4,put,box,cyl,lathe,tube,at,soft,flat,lump,limb,paint,ST,PI,sin,cos,abs,min,max,hypot,sqrt,atan2,floor,mix,ss,rnd,rr,pick};
