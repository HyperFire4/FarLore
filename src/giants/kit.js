/* Building kit of the giants. Everything here is measured in metres, and everything is far too big */
import {takeRoot} from './hang.js';
import * as T from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {ST} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,floor,sqrt,atan2,mix,ss,rnd,rr,pick,V} from '../world/palette.js';
import {C,M4,put,box,cyl,lathe,flat,at,soft,lump} from '../world/kit.js';
import {flock,plant} from '../forest/flock.js';
import {limb,puff,paint} from '../forest/shapes.js';
import {sculpts} from '../world/sculpt.js';

export const{load,partsOf,carve,raise,raiseAll,free}=sculpts(new URL('./giants.bin',import.meta.url));
/* stones: walls, darker walls, pale trim, carved, dark insides, floor slabs */
export const W1='#a3a894',W2='#92988a',W3='#b8baa6',CV='#b0b09a',DK='#474e45',FL='#a0a38e',WOOD='#6f5a42',MOSS='#4f6a34';
export const BLOCK=33,CARVE=34,GROUND=35,STILL=36,CLIFF=37,COLUMN=38,RUNE=39;

/* ---- outlines ---- */
/* a broken skyline from x0 to x1 (either direction): steps as wide as the blocks. f(x): the height it wavers about. amp: how ragged */
export const jag=(x0,x1,f,amp,step=5.2)=>{const n=max(1,Math.round(abs(x1-x0)/step)),o=[];let y=null;for(let i=0;i<n;i++){const a=mix(x0,x1,i/n),b=mix(x0,x1,(i+1)/n),h=Math.round((f((a+b)/2)+rr(-amp,amp))/2.6)*2.6;if(y!==null&&abs(h-y)<.1){o[o.length-1][0]=b;continue}o.push([a,h],[b-(b-a)*rr(0,.16),h]);y=h}return o};
const shape=p=>{const s=new T.Shape();p.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));return s};
/* an opening with a round or pointed head: middle, foot, width, height to the springing */
export const arch=(x,y,w,h,point=0,n=9)=>{const r=w/2,o=[[x-r,y],[x-r,y+h]];for(let i=1;i<n;i++){const a=PI-i/n*PI;o.push([x+cos(a)*r,y+h+sin(a)*r*(1+point*(1-abs(cos(a)))*.9)])}o.push([x+r,y+h],[x+r,y]);return o};
/* a wall cut from a flat outline (x along, y up), as thick as t, middle at z 0 */
export const cut=(out,holes,t,c=W1,k=BLOCK,m=new T.Matrix4())=>{/* counter clockwise, or the sides of the openings would face into the stone */let q=0;for(let i=0;i<out.length;i++){const a=out[i],b=out[(i+1)%out.length];q+=a[0]*b[1]-b[0]*a[1]}const s=shape(q<0?[...out].reverse():out);for(const h of holes)s.holes.push(new T.Path(shape(h).getPoints()));const g=new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:1}).translate(0,0,-t/2);put(g,c,k,m)};
/* a wall with openings and a broken top. y0: foot, f(x): skyline */
export const ruin=(x0,x1,y0,f,amp,holes,t,c=W1,k=BLOCK,m)=>cut([[x0,y0],...jag(x0,x1,f,amp),[x1,y0]],holes,t,c,k,m);
/* the ring of wedge stones round an opening, standing a little proud */
export const voussoir=(x,y,w,h,t,z,c=W3,point=0,b=2.2)=>{const a=arch(x,y,w,h,point),o=arch(x,y,w+b*2,h,point).reverse();cut([...a,...o],[],t,c,CARVE,M4(0,0,z))};

/* ---- columns ---- */
/* the round shaft, carved in bands every 14 metres. top: 0 whole, otherwise how ragged the break is */
export const shaft=(r0,r1,y0,y1,top=0,c=CV,k=COLUMN,seg=22)=>{const n=max(1,Math.round((y1-y0)/26)),cells=max(6,Math.round(2*PI*r0/3.4)),g=new T.CylinderGeometry(r1,r0,y1-y0,seg,n,true).translate(0,(y0+y1)/2,0),p=g.attributes.position,u=g.attributes.uv,ph=rnd()*6,lift=a=>top?top*(.55*sin(a+ph)+.3*sin(a*2.3+ph*2)+.25*(floor((sin(a*5+ph)+1)*2)/2-.5)):0;
 for(let i=0;i<p.count;i++){const y=p.getY(i),a=u.getX(i)*2*PI;if(top&&y>y1-.01)p.setY(i,y+lift(a));u.setXY(i,u.getX(i)*cells,p.getY(i)-y0)}put(g,c,k);
 if(top){const q=[],R=r1;for(let i=0;i<seg;i++){const a=i/seg*2*PI,b=(i+1)/seg*2*PI,A=[sin(a)*R,y1+lift(a),cos(a)*R],B=[sin(b)*R,y1+lift(b),cos(b)*R];q.push(...A,...B,0,y1-top*.35,0)}const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(q,3));h.setAttribute('uv',new T.Float32BufferAttribute(new Array(q.length/3*2).fill(0),2));h.computeVertexNormals();put(h,W2,CARVE)}};
const ringy=(p,c,k=CARVE,n=22)=>put(lathe(p,n),c,k);
/* a whole column with its foot and head. broken: height of the break, or 0 */
export const column=(r,h,broken=0,cap=1)=>{box(W2,BLOCK,0,r*.25-1,0,r*3.1,r*.5+2,r*3.1);ringy([[0,r*.5],[r*1.5,r*.5],[r*1.5,r*.8],[r*1.28,r*.95],[r*1.38,r*1.2],[r*1.12,r*1.45],[r*1.02,r*1.6],[0,r*1.6]],W3);const y0=r*1.55,y1=broken||h-(cap?r*1.9:0);shaft(r,r*.9,y0,y1,broken?r*.9:0);
 if(!broken&&cap){ringy([[0,y1-.4],[r*.98,y1-.4],[r*1.05,y1+r*.12],[r*.94,y1+r*.3],[r*1.05,y1+r*.6],[r*1.42,y1+r*1.15],[0,y1+r*1.15]],W3);box(W3,CARVE,0,h-r*.38,0,r*3.1,r*.76,r*3.1);for(const a of[0,1,2,3])at(0,0,0,a*PI/2,()=>put(new T.TorusGeometry(r*.34,r*.12,5,10),W3,CARVE,M4(r*1.1,h-r*1.0,r*1.36)))}};
/* a drum that has rolled away, lying on its side */
export const drum=(x,y,z,r,l,ry,tilt=0)=>at(x,y,z,ry,()=>{const g=new T.CylinderGeometry(r,r*1.02,l,18,1),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*round(r),u.getY(i)*l);put(g,CV,COLUMN,M4(0,r*.86,0,[1,1,1],[tilt,0,PI/2]))});
const round=r=>max(6,Math.round(2*PI*r/3.4));

/* a sculpted figure that has sunk and leans over. rx, rz: how far */
export const leaning=(name,x,y,z,s,ry,rx,rz,swap,mir=false)=>{const o=ST.base;ST.base=o.clone().multiply(M4(x,y,z,[1,1,1],[rx,ry,rz]));const c=raise(name,0,0,0,s,0,swap,mir);ST.base=o;return c};
/* a bow of wedge stones between two angles (0 is the right foot, PI the left). r: inner radius, b: how deep the stones are, up: how much taller than round */
export const bow=(x,y,r,b,t,a0,a1,up=1,c=W1,n=0)=>{const N=n||max(3,Math.round(abs(a1-a0)*r/9)),i=[],o=[];for(let k=0;k<=N;k++){const a=mix(a0,a1,k/N);i.push([x+cos(a)*r,y+sin(a)*r*up]);o.push([x+cos(a)*(r+b),y+sin(a)*(r*up+b)])}cut([...i,...o.reverse()],[],t,c,BLOCK);for(const z of[-1,1])for(let k=0;k<N;k+=2){const a=mix(a0,a1,(k+.5)/N);box(W3,CARVE,x+cos(a)*(r+b*.5),y+sin(a)*(r*up+b*.5),z*t/2,b*1.04,min(5,abs(a1-a0)*r/N*.7),1.2,0,0,atan2(sin(a)*up,cos(a)))}};
/* a many-arched wall between two points, two rows of arches. top(u): how high it still stands, u from 0 to 1 */
export const aqueduct=(x0,z0,x1,z1,base,h,top,bay=26)=>{const L=hypot(x1-x0,z1-z0),n=Math.round(L/bay),w=L/n,mid=h*.60,ry=atan2(-(z1-z0),x1-x0);return Array.from({length:Math.ceil(n/6)},(_,q)=>()=>at(x0,0,z0,ry,()=>{const a=q*6,b=min(n,a+6),holes=[],hs=[];for(let i=a;i<b;i++){const T0=top((i+.5)/n)*h,c=(i+.5)*w;hs.push(T0);if(T0>mid-6)holes.push(arch(c,base,w-9,mid-base-(w-9)/2-9,.1,7));else holes.push(arch(c,base,w-9,max(2,T0-base-(w-9)/2-8),.1,7));if(T0>h-7)for(const s of[-.25,.25])holes.push(arch(c+s*w,mid+4,w*.5-5,h-mid-13-(w*.5-5)/2,.1,5))}
  const sky=jag(a*w,b*w,x=>{const i=min(hs.length-1,max(0,floor((x-a*w)/w)));return hs[i]>=h-1?h:hs[i]},2,w/3).map(([x,y])=>[x,min(y,h)]);cut([[a*w,base-26],...sky,[b*w,base-26]],holes.map(o=>o.map(([x,y])=>[x,y<base+.1?base-25:y])),13,W1,BLOCK);
  for(let i=a;i<b;i++){const H0=hs[i-a],c=(i+.5)*w;if(H0>mid)for(const z of[-1,1]){box(W3,CARVE,c,mid,z*7,w,3,2.6);if(rnd()<.8)drapes(c-w*.4,c+w*.4,mid-1.4,z*8.4,1,2,z>0?0:PI)}if(H0>=h){for(const z of[-1,1])box(W3,CARVE,c,h-2,z*7,w,3.2,3);if(rnd()<.8)drapes(c-w*.4,c+w*.4,h-3.4,-8.6,1,1.8,PI)}box(W2,BLOCK,i*w,(base-26+min(mid,H0)-8)/2,0,8,min(mid,H0)-8-base+26,18)}}))};

/* ---- stairs ---- */
/* steps going up towards -z, foot at the front edge. w wide, n steps, each r high and d deep. deep: how far the stone goes down */
export const steps=(w,n,r,d,c=W2,k=CARVE,deep=3)=>{const o=[[0,-deep]];for(let i=0;i<n;i++)o.push([i*d,i*r+(i?0:0)],[i*d,(i+1)*r]);const end=[n*d,n*r];o.push(end,[n*d,-deep]);const g=new T.ExtrudeGeometry(shape(o.filter((p,i)=>!i||hypot(p[0]-o[i-1][0],p[1]-o[i-1][1])>1e-4)),{depth:w,bevelEnabled:false}).rotateY(PI/2).translate(-w/2,0,0);put(g,c,k)};

/* ---- things that hang and lie about. They are drawn from a few designs, so they cost almost nothing ---- */
const free1=new T.Vector3();let D={};
const deco=(v,x,y,z,ry,s,c,sy,rx=0)=>{const p=free1.set(x,y,z).applyMatrix4(ST.base),e=ST.base.elements,a=atan2(e[8],e[10]);return plant(v,p.x,p.y,p.z,a+ry,s,c?C(c,.05):undefined,rx,sy??s)};
const strips=(n,w,L,wild,seed,c1,c2,pad)=>()=>{const o=ST.noInk;ST.noInk=true;for(let i=0;i<n;i++){const x=(i-(n-1)/2)/n*w+rr(-.5,.5),l=L*rr(.35,1)*(1-.55*(abs(i-(n-1)/2)/n*2)**2),b=w/n*rr(1.2,2.1),z=i%3*.28,g=new T.PlaneGeometry(b,l,2,8).translate(0,-l/2,0),p=g.attributes.position,ph=rnd()*6;for(let j=0;j<p.count;j++){const t=max(0,min(1,-p.getY(j)/l)),q=p.getX(j)/b*2;p.setX(j,p.getX(j)*(1-.86*t**1.7)*(1+.18*sin(t*17+ph+q))+wild*sin(t*4+ph)*t);const e=max(0,1-t/.16);p.setZ(j,.1+z*.6+.4*(1-q*q)-.2*t+.12*sin(t*7+ph)-(1.1+z)*e*e)}g.computeVertexNormals();put(g,C(i%3?c1:c2,.06),8,M4(x,.25,0));paint((X,Y,Z,q)=>q.multiplyScalar(mix(1.15,.72,min(1,-Y/L))))}
 /* the cushion it grows from, half in the stone */
 if(pad)for(let i=0;i<n;i++){const x=((i+.5)/n-.5)*w*1.04,r=w/n*rr(.62,.95);put(new T.IcosahedronGeometry(1,1),C(i%2?c1:c2,.06),8,M4(x,rr(-.2,.1),-.12,[r,rr(.34,.6),rr(.5,.85)],[rr(-.3,.3),rnd()*6,rr(-.2,.2)]))}ST.noInk=o};
/* a block with knocked off corners */
const chip=(w,h,d,k=.16)=>{const g=mergeVertices(new T.BoxGeometry(w,h,d,2,2,2).deleteAttribute('normal').deleteAttribute('uv')),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),e=(abs(abs(x)-w/2)<.01)+(abs(abs(y)-h/2)<.01)+(abs(abs(z)-d/2)<.01);const f=e>2?1-k*rr(.4,1.9):e>1?1-k*rr(0,.7):1;p.setXYZ(i,x*f,y*f,z*f)}const q=flat(g);q.setAttribute('uv',new T.BufferAttribute(new Float32Array(q.attributes.position.count*2),2));return q};
export const trees=()=>[...D.pine,...D.oak];
export const designs=()=>{D={};
 D.moss=[0,1,2].map(i=>flock(strips(7+i*2,5+i*3,7+i*3,.3,i,'#3f5535','#5d7048',1),strips(4,5+i*3,6.4+i*2.8,.2,i,'#455b39','#596c45'),90,620,{ink:0,r:6,col:false,shade:0}));
 D.vine=[0,1,2].map(i=>flock(strips(5,3.4+i,17+i*3,.9,i,'#465c38','#6c7d4c',1),strips(3,3.4+i,16+i*3,.7,i,'#4b603a','#667748'),80,560,{ink:0,r:8,col:false,shade:0}));
 D.moss.forEach((v,i)=>{v.wide=5+i*3;v.long=7+i*3});D.vine.forEach((v,i)=>{v.wide=3.4+i;v.long=17+i*3});
 D.rock=[[5,3,4],[4,2.4,7],[3.4,4.2,3.2],[7,2.6,3]].map(a=>flock(()=>put(chip(...a),'#a5a78f',CARVE),()=>put(new T.BoxGeometry(...a.map(v=>v*.9)),'#a5a78f',CARVE),170,760,{ink:240,r:4}));
 D.stone=[0,1,2].map(i=>flock(()=>{const g=lump(1,.42).toNonIndexed();g.computeVertexNormals();put(g,'#8d9580',CLIFF,M4(0,0,0,[1,.7+.2*i,1]))},()=>put(new T.IcosahedronGeometry(1,0),'#8d9580',CLIFF),120,600,{ink:170,r:1.2}));
 /* pines: dark, narrow and old */
 const pine=(n,far)=>()=>{if(!far)limb('#5b4a38',25,[V(0,-.6,0),V(.1,3,.05),V(0,7,0),V(.05,12,0)],[.42,.3,.2,.06],6,6);else put(new T.CylinderGeometry(.2,.4,5,4,1,true),'#5b4a38',0,M4(0,2,0));
  for(let i=0;i<n;i++){const t=i/n,y=mix(2.4,11.4,t),r=mix(3.1,.7,t**.9)*rr(.85,1.12),h=mix(3.6,2.4,t),g=new T.ConeGeometry(r,h,far?6:11,far?1:2,true),p=g.attributes.position,ph=rnd()*6;if(!far)for(let j=0;j<p.count;j++){const X=p.getX(j),Z=p.getZ(j),q=hypot(X,Z)/r,a=atan2(X,Z),w=1+(q>.6?.22*sin(a*5+ph)+.12*sin(a*9+ph*2):0);p.setXYZ(j,X*w,p.getY(j)-(q>.6?.5*abs(sin(a*2.5+ph)):0),Z*w)}g.computeVertexNormals();put(g,'#2f5230',8,M4(rr(-.12,.12),y+h*.3,rr(-.12,.12),[1,1,1],[0,rnd()*6,0]));if(!far)paint((X,Y,Z,q)=>q.multiplyScalar(mix(.55,1.25,ss(y-h*.3,y+h*.6,Y)*.5+.5*hypot(X,Z)/r)))}};
 D.pine=[0,1,2].map(i=>flock(pine(6+i,0),pine(3,1),75,1000,{ink:230,r:8,col:()=>put(new T.CylinderGeometry(.3,.45,6,6).translate(0,2,0),'#5b4a38',0)}));
 /* broad old trees that found soil between the stones */
 const oak=i=>far=>()=>{const B=far?0:1;if(B){limb('#6a5742',25,[V(0,-1,0),V(.3,2.5,.2),V(-.3,5,0),V(.2,7.5,.2)],[1.0,.7,.55,.3],9,7,.2);for(let j=0;j<5;j++){const a=j*1.257+i,r=rr(3,4.4);limb('#6a5742',25,[V(-.1,rr(3.6,5.4),0),V(cos(a)*r*.5,6.4,sin(a)*r*.5),V(cos(a)*r,rr(7.4,8.6),sin(a)*r)],[.42,.26,.1],6,5)}for(let j=0;j<4;j++){const a=j*1.7+i*.6;limb('#6a5742',25,[V(0,1.2,0),V(cos(a)*1.4,.2,sin(a)*1.4),V(cos(a)*2.8,-.6,sin(a)*2.8)],[.5,.3,.1],5,5)}}else put(new T.CylinderGeometry(.5,.9,7,5,1,true),'#6a5742',0,M4(0,3,0));
  const c=['#4c6f2f','#5d7a34','#41632f'];for(let j=0;j<(far?4:14);j++){const a=j*2.4+i,r=j?rr(1.6,4.6):0;puff(cos(a)*r,j?rr(7.3,10.2)-(r>3.6?.8:0):10.6,sin(a)*r,far?rr(2.7,3.7):rr(1.4,2.3),far?.66:.74,c[j%3],far?0:1,far?0:26)}};
 D.oak=[0,1].map(i=>flock(oak(i)(0),oak(i)(1),80,900,{ink:200,r:8,col:()=>put(new T.CylinderGeometry(.6,1.1,7,7).translate(0,3,0),'#6a5742',0)}));
 D.bush=[0,1].map(i=>flock(()=>{for(let j=0;j<9;j++){const q=j?rr(.55,1.15):0;puff(cos(j*2.4+i)*q,j?rr(.25,.75):.85,sin(j*2.4+i)*q,rr(.42,.72),.85,['#4b672f','#587238','#69803f'][j%3],1,16)}},()=>puff(0,.6,0,1.7,.6,'#54742f',0,0),46,340,{ink:70,r:1.8,col:false}));
 D.grass=flock(()=>{ST.noInk=true;for(let i=0;i<13;i++){const a=i*2.4,l=rr(.6,1.3),r=rr(0,.5),g=new T.PlaneGeometry(.13,l,1,3).translate(0,l/2,0),p=g.attributes.position;for(let j=0;j<p.count;j++){const t=p.getY(j)/l;p.setX(j,p.getX(j)*(1-t));p.setZ(j,t*t*l*.4)}g.computeVertexNormals();put(g,C(i%3?'#6f8a3a':'#8c9a4a',.05),8,M4(cos(a)*r,-.05,sin(a)*r,[1,1,1],[0,a,0]))}ST.noInk=false},null,62,62,{ink:0,r:1,col:false,shade:0})};
/* what grows underfoot, see meadow.js: grass, three kinds of flowers, ferns */
const blade=(l,b,bend,c,a,r,x=0)=>{const g=new T.PlaneGeometry(b,l,1,3).translate(0,l/2,0),p=g.attributes.position;for(let j=0;j<p.count;j++){const t=p.getY(j)/l;p.setX(j,p.getX(j)*(1-t));p.setZ(j,t*t*l*bend)}g.computeVertexNormals();put(g,c,8,M4(cos(a)*r+x,-.05,sin(a)*r,[1,1,1],[0,a,0]))};
const quiet=f=>()=>{ST.noInk=true;f();ST.noInk=false};
export const herbs=()=>[
 quiet(()=>{for(let i=0;i<12;i++)blade(rr(.35,.8),.11,rr(.2,.6),C(i%3?'#6f8a3a':'#8c9a4a',.05),i*2.4,.08+i*.045)}),
 ...['#f3eed6','#e9cf62','#aebfe0'].map((c,k)=>quiet(()=>{for(let i=0;i<8;i++){const a=i*2.4+k,r=.1+i*.085,h=rr(.32,.62),x=cos(a)*r,z=sin(a)*r;put(new T.PlaneGeometry(.045,h,1,1).translate(0,h/2,0),'#6f8a3a',8,M4(x,-.04,z,[1,1,1],[0,a,0]));put(new T.ConeGeometry(rr(.09,.13),.08,5,1,true).rotateX(PI),c,5,M4(x,h,z,[1,1,1],[rr(-.4,.4),a,rr(-.4,.4)]));if(i%2)blade(rr(.25,.45),.1,.5,'#66823a',a+1,r)}})),
 quiet(()=>{for(let i=0;i<11;i++){const l=rr(.9,1.6),g=new T.PlaneGeometry(1,1,2,5).translate(0,.5,0),p=g.attributes.position;for(let j=0;j<p.count;j++){const t=p.getY(j),q=p.getX(j)*2;p.setXYZ(j,q*.13*sin(PI*min(1,.15+t*.85))+.02*q,l*(t*1.15-.62*t*t),l*t*t*.8+.1*(1-abs(q))-.05)}g.computeVertexNormals();put(g,C(i%2?'#64893f':'#557a38',.05),8,M4(0,0,0,[1,1,1],[0,i*.571+rr(-.2,.2),0]))}})];
/* pieces of what once stood here: a drum of a column, a carved block, the corner of a ledge */
export const pieces=()=>{D.piece=[()=>{put(new T.CylinderGeometry(1.9,1.95,3.4,16,1),CV,COLUMN,M4(0,0,0,[1,1,1],[PI/2,0,0]));put(new T.TorusGeometry(1.5,.12,5,16),W2,CARVE,M4(0,0,1.7))},
  ()=>{put(chip(4.4,2.6,3,.1),W1,CARVE);box(W2,CARVE,0,.05,1.45,3.2,1.5,.3);for(const x of[-.9,0,.9])box(W3,CARVE,x,.05,1.62,.5,1,.2)},
  ()=>cut([[-2.6,0],[2.6,0],[2.6,1],[2.1,1.2],[2.1,1.8],[1.3,2.1],[1.3,2.9],[-2.6,3.1]],[],2.6,W1,CARVE)].map((f,i)=>flock(f,()=>put(i?new T.BoxGeometry(4.4,2.6,2.8):new T.CylinderGeometry(1.9,1.9,3.4,8).rotateX(PI/2),W1,CARVE),120,620,{ink:210,r:3}))};
/* hanging moss from an edge at x,y,z, falling in front of a wall that faces +z */
export const drape=(x,y,z,s=1,ry=0)=>deco(pick(D.moss),x,y,z,ry,s,pick(['#ffffff','#dfe6cf','#c9d6b4']),s*rr(.8,1.4));
export const creeper=(x,y,z,s=1,ry=0)=>deco(pick(D.vine),x,y,z,ry,s,null,s*rr(.8,1.3));
export const drapes=(x0,x1,y,z,n,s=1,ry=0)=>{for(let i=0;i<n;i++)(rnd()<.3?creeper:drape)(mix(x0,x1,(i+rr(.1,.9))/n),typeof y==='function'?y(mix(x0,x1,(i+.5)/n)):y,z,s*rr(.6,1.25),ry)};
/* when everything stands: fix them to the walls */
export const root=()=>takeRoot([...D.moss,...D.vine]);
export const stoneTint=()=>pick(['#ffffff','#e9ead9','#d6dacb','#f3f1e2']);
export const rubble=(x,y,z,s,ry=rnd()*6,tilt=rr(-.35,.35))=>deco(pick(D.rock),x,y,z,ry,s,stoneTint(),s,tilt);
export const pebble=(x,y,z,s)=>deco(pick(D.stone),x,y,z,rnd()*6,s,stoneTint());
export const pine=(x,y,z,s)=>deco(pick(D.pine),x,y,z,rnd()*6,s,pick(['#ffffff','#dfe8cf','#c5d4bb']),s*rr(.9,1.25));
export const oak=(x,y,z,s)=>deco(pick(D.oak),x,y,z,rnd()*6,s,pick(['#ffffff','#e8efd0','#d2dcc0']));
export const bush=(x,y,z,s)=>deco(pick(D.bush),x,y,z,rnd()*6,s,pick(['#ffffff','#e8efd0','#d2dcc0']));
export const tuft=(x,y,z,s)=>deco(D.grass,x,y,z,rnd()*6,s,pick(['#ffffff','#d8e0b8','#b9c99a']));
export const piece=(x,y,z,s)=>deco(pick(D.piece),x,y,z,rnd()*6,s,stoneTint(),s,rr(-.28,.28));
/* a heap of fallen blocks: middle, spread, how many, how big. f gives the ground height */
export const heap=(f,x,z,r,n,s=1,h=0)=>{for(let i=0;i<n;i++){const a=rnd()*6.283,q=r*sqrt(rnd()),X=x+cos(a)*q,Z=z+sin(a)*q,k=s*rr(.35,1.25)*(1.1-.5*q/r);rubble(X,f(X,Z)+h*(1-q/r)**1.4+k*.9,Z,k)}};
export{V,T,C,M4,put,box,cyl,lathe,flat,at,soft,limb,puff,paint};
