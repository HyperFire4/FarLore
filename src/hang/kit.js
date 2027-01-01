/* Building kit of the Hanging City: what hangs on chains, what is made of wet planks, and houses whose roofs point downwards.
   It builds on the kit of the gothic city. Everything can be drawn finely, or simply for far away (LO.on) */
export * from '../night/kit.js';
import {K,LO,low,fine,S1,S2,S3,S4,W0,W1,W2,W3,AMBER,AMB2,DARK,lights,slab,rings,plate,lancet,win,lantern,glowAt,limb,V,T,C,M4,put,box,cyl,lathe,tube,at,soft,flat,ST,PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,rnd,rr,pick} from '../night/kit.js';
import {chunk,chunks} from '../world/blocks.js';
import {mkVar} from '../world/instancing.js';
import {lamps} from '../world/solids.js';
/* surfaces that only this place has, see world/ink.js */
export const Q={rock:110,deck:111,crystal:112,root:113,iron:114};
export const STEEL='#4a4d55',RUST='#6b3018',RUST2='#8a4020',CREAM='#c9b48c',DK1='#5b4330',DK2='#6a4f38',ROPE='#8a7250',SLATE=['#39424e','#414b58','#343c48','#46505c'],PLA=['#8f8370','#9a8c74','#857a6a','#a09078'];

/* ---- lights and designs ---- x, y, z, reach on the deck, colour, strength */
export const LIGHTS=[];
export const shine=(x,y,z,r=11,c=AMBER,s=1,near=true)=>{LIGHTS.push([x,y,z,r,c,s]);if(near)lamps.push(Object.assign(V(x,y,z),{c}))};
/* a design that may bring lights: noted once, in its own frame, and put down with every copy. lo: another one for afar, null for none */
export const design=(f,nd,fd,o={})=>{lights.length=0;const v=mkVar(f,o.lo===null?null:low(o.lo??f),nd*.84,fd);const n=lights.length/(o.lo===null||o.lo?1:2);v.shine=lights.slice(0,Math.round(n));lights.length=0;if(o.air)v.air=true;return v};
/* put it down. s: size, or [x, y, z]. rx: tipped forwards */
export const set=(v,x,y,z,ry=0,s=1,rx=0,rz=0)=>{const S=Array.isArray(s)?s:[s,s,s],m=M4(x,y,z,S,[rx,ry,rz]),q=max(...S);v.list.push({x,y:y+4*q,z,s:q,m});for(const[a,b,d,r,k,e]of v.shine??[]){const p=V(a,b,d).applyMatrix4(m);shine(p.x,p.y,p.z,r*min(1.3,q),k,e,r>8)}};
/* something large that stands once. Beyond swap metres a simpler twin takes over. All twins together are one drawing, see world/far.js */
export const both=(f,swap=170)=>{lights.length=0;chunk(f,2600);for(const l of lights)shine(...l,l[3]>8);lights.length=0;const c=chunks.at(-1);c.near=swap;return c};

/* ---- planks ---- a floor of boards l long (along z) and w wide, its top at y. The boards lie across */
export const deck=(w,l,y=0,x=0,z=0,ry=0,c=DK2,t=.16)=>{const g=new T.BoxGeometry(w,t,l),u=g.attributes.uv,p=g.attributes.position,o=(x*7.3+z*3.1)%50;for(let i=0;i<u.count;i++)u.setXY(i,p.getZ(i)+o+60,p.getX(i));put(g,c,Q.deck,M4(x,y-t/2,z,[1,1,1],[0,ry,0]))};
/* a round one with n sides and a hole in it. The boards run round */
export const disc=(r0,r1,n,y=0,c=DK2,t=.2,a0=0)=>{const p=[],u=[],ix=[],k=max(1,Math.round((r1-r0)/3)),ring=(R,Y,i,v)=>{const a=a0+i/n*PI*2;p.push(sin(a)*R,Y,cos(a)*R);u.push(i/n*PI*2*(r0+r1)*.5+40,v)};const quad=(f)=>{const o=p.length/3;f();ix.push(o,o+1,o+2,o,o+2,o+3)};
 for(let i=0;i<n;i++){for(let j=0;j<k;j++){const A=mix(r0,r1,j/k),B=mix(r0,r1,(j+1)/k);quad(()=>{ring(A,y,i,A);ring(B,y,i,B);ring(B,y,i+1,B);ring(A,y,i+1,A)})}quad(()=>{ring(r1,y,i,r1);ring(r1,y-t,i,r1);ring(r1,y-t,i+1,r1);ring(r1,y,i+1,r1)});quad(()=>{ring(r0,y-t,i,0);ring(r0,y,i,0);ring(r0,y,i+1,0);ring(r0,y-t,i+1,0)});quad(()=>{ring(r1,y-t,i,r1);ring(r0,y-t,i,r0);ring(r0,y-t,i+1,r0);ring(r1,y-t,i+1,r1)})}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);const f=g.toNonIndexed();f.computeVertexNormals();put(f,c,Q.deck)};
/* a beam from a to b */
export const beam=(a,b,w=.26,c=W2,k=K.wood,h=w)=>{const d=b.clone().sub(a),L=d.length();const up=abs(d.y)>L*.98?V(1,0,0):V(0,1,0);d.normalize();const x=up.cross(d).normalize(),y=d.clone().cross(x);put(new T.BoxGeometry(w,h,L),c,k,new T.Matrix4().makeBasis(x,y,d).setPosition((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2))};
export const rod=(a,b,r=.06,c=STEEL,k=Q.iron,n=6)=>{const d=b.clone().sub(a),L=d.length();put(new T.CylinderGeometry(r,r,L,n,1),c,k,new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1)))};
/* a piece of chain that hangs straight down from 0 to -l. s: thickness of the iron. Links stand crosswise by turns */
export const links=(l,s,n,c='#5a4a42')=>{const p=l/n,L=p/2+s*1.05,w=L*.62;for(let i=0;i<n;i++){const g=link(w,L,s);put(g,c,Q.iron,M4(0,-(i+.5)*p,0,[1,1,1],[0,i%2?PI/2:0,0]))}};
/* one link: an oval ring, w half wide, L half high to the middle of its iron */
export const link=(w,L,s)=>{const a=[],N=LO.on?6:12,h=max(0,L-w);for(let i=0;i<N;i++){const t=i/N*PI*2;a.push(V(sin(t)*w,cos(t)*w+(cos(t)>=0?h:-h),0))}const cv=new T.CatmullRomCurve3(a,true,'catmullrom',.35);return new T.TubeGeometry(cv,LO.on?6:s>.2?16:12,s,LO.on?3:s>.2?7:5,true)};
/* an iron strap with rivets round a beam */
export const strap=(x,y,z,w,h,d,c=STEEL)=>{box(c,Q.iron,x,y,z,w,h,d)};

/* ---- houses ---- walls of timber and plaster: painted, with real beams at the corners */
export const timber=(w,d,y0,y1,pl,x=0,z=0)=>{const u=y1-y0;for(const[W,a,X,Z]of[[w,0,0,d/2],[w,PI,0,-d/2],[d,PI/2,w/2,0],[d,-PI/2,-w/2,0]]){const g=new T.PlaneGeometry(W,u),q=g.attributes.uv,n=max(1,Math.round(u/2.9));for(let i=0;i<q.count;i++)q.setXY(i,q.getX(i)*Math.max(2,Math.round(W/1.5))*1.5,q.getY(i)*2.9*n);put(g,pl,K.timber,M4(x+X,(y0+y1)/2,z+Z,[1,1,1],[0,a,0]))}
 fine(()=>{for(const a of[-1,1])for(const b of[-1,1])box(W1,K.wood,x+a*w/2,(y0+y1)/2,z+b*d/2,.3,u,.3);for(const y of[y0+.1,y1-.1])box(W1,K.wood,x,y,z,w+.26,.28,d+.26)});put(new T.BoxGeometry(w-.1,.1,d-.1),W1,K.wood,M4(x,y0,z));put(new T.BoxGeometry(w-.1,.1,d-.1),W1,K.wood,M4(x,y1,z))};
/* a roof that hangs: slates that run down to a point, with a small lamp or a thorn at its tip. half sizes at the top, h: how deep */
export const downRoof=(a,b,y,h,c,o={})=>{const e=o.e??.3;rings([[.05,.05,y-h],[(a+e)*.30,(b+e)*.30,y-h*.58],[a+e,b+e,y]],c,K.slate,o.x??0,o.z??0);fine(()=>{put(new T.ConeGeometry(.10,1.5,5).rotateX(PI),STEEL,Q.iron,M4(o.x??0,y-h-.5,o.z??0));put(new T.OctahedronGeometry(.2,0),STEEL,Q.iron,M4(o.x??0,y-h+.05,o.z??0));box(W1,K.wood,o.x??0,y+.02,o.z??0,(a+e)*2+.06,.22,(b+e)*2+.06)})};
/* a spire with n sides that points down */
export const downSpire=(r,y,h,n,c,x=0,z=0)=>{const g=flat(new T.CylinderGeometry(r,.05,h,n,1,true,PI/n)),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*n*r*.8,(1-u.getY(i))*h);put(g,c,K.slate,M4(x,y-h/2,z));fine(()=>{put(new T.ConeGeometry(.12,h*.10+1,5).rotateX(PI),STEEL,Q.iron,M4(x,y-h-.4,z));put(new T.OctahedronGeometry(.16+r*.05,0),STEEL,Q.iron,M4(x,y-h+.1,z));for(let i=0;i<n;i++){const a=i/n*PI*2;/* ribs of lead along its edges */rod(V(x+sin(a)*r,y,z+cos(a)*r),V(x,y-h,z),.07,S2,K.stone,4)}})};
/* a door with a stone or timber frame, and the lamp beside it. Looks to +z */
export const gateway=(x,y,z,w=1.35,h=2.5,ry=0,o={})=>at(x,y,z,ry,()=>{box(o.c??W2,K.wood,0,h/2,.06,w,h,.14);fine(()=>{for(const s of[-1,1])box(W1,K.wood,s*(w/2+.12),h/2+.05,.1,.24,h+.2,.3);box(W1,K.wood,0,h+.14,.1,w+.6,.28,.34);for(const e of[.24,.72])box(STEEL,Q.iron,0,h*e,.15,w*.9,.1,.05);put(new T.TorusGeometry(.1,.025,5,9),STEEL,Q.iron,M4(w*.3,h*.46,.17));for(let i=-1;i<2;i++)box(W0,0,i*w*.25,h/2,.135,.03,h*.94,.01)})});
/* a lamp on an arm at a wall */
export const armLamp=(x,y,z,ry=0,l=.8,s=1.1)=>at(x,y,z,ry,()=>{fine(()=>{box(STEEL,Q.iron,0,0,.03,.14,.5,.07);rod(V(0,.15,0),V(0,.15,l+.06),.035);rod(V(0,-.2,.03),V(0,.12,l*.7),.025)});lantern(0,.12,l,s);glowAt(0,-.3,l,11)});
export{chunk,chunks};
