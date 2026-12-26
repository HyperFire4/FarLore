/* How the flying ships are built. Every hull is one closed body: planked sides, a bulwark with thickness, a deck, a transom. All that stands on it grows out of it.
   Wings and turbines move in the graphics card: each corner of them knows what it turns about (attribute mv), so a ship stays one single drawing */
import * as T from 'three';
import {ST} from './state.js';
import {PI,sin,cos,abs,min,max,hypot,sqrt,atan2,mix,ss,V} from './palette.js';
import {TAU} from './land.js';
import {mat,inkM,U} from './ink.js';
import {M4,put,box,cyl,lathe,tube,at,roof,dome,soft} from './kit.js';
import {win,WD,tower} from './blocks.js';

const GOLD='#ffbf2f',CREAM='#fff0cc',DECK='#e0a060',OAK='#a8683c',LIGHT='#ffc94a';
/* pieces made inside of f move: 1 and -1 a wing on that side, 2 and 3 a turbine, turning one way or the other. x, y, z: the hinge or the axle */
const MV=[];const moving=(x,y,z,w,f)=>{const a=ST.bin.length;f();for(let i=a;i<ST.bin.length;i++)ST.bin[i].mv=[x,y,z,w];return a};
/* cloth of the wings: its outline runs only along the edge, or the line of the lower skin shows through the folds of the upper */
const cloth=f=>{const a=ST.bin.length;f();for(let i=a;i<ST.bin.length;i++)ST.bin[i].sheet=true};
/* the same numbers for the drawing and for its outline. The outline is welded from the same corners, so a corner is looked up by its place */
export const hinges=(g,h,list)=>{const n=g.attributes.position.count,a=new Float32Array(n*4),key=(p,i)=>Math.round(p.getX(i)*500)+','+Math.round(p.getY(i)*500)+','+Math.round(p.getZ(i)*500),m=new Map;let o=0;
 for(const q of list){const c=q.attributes.position.count;if(q.mv)for(let i=o;i<o+c;i++){a.set(q.mv,i*4);m.set(key(g.attributes.position,i),q.mv)}o+=c}g.setAttribute('mv',new T.BufferAttribute(a,4));
 const k=h.attributes.position.count,b=new Float32Array(k*4);for(let i=0;i<k;i++){const v=m.get(key(h.attributes.position,i));if(v)b.set(v,i*4)}h.setAttribute('mv',new T.BufferAttribute(b,4))};
const TURN=`attribute vec4 mv;uniform vec3 uFly;
void turn(inout vec3 p,inout vec3 n){if(mv.w==0.)return;vec3 q=p-mv.xyz;float a;if(abs(mv.w)<1.5){float o=q.z*mv.w,l=max(0.,o);/* the tips come after the shoulders */a=uFly.y+uFly.z*sin(uFly.x-l*.17)-.10*uFly.z*l*.12*cos(uFly.x-l*.17);a*=-mv.w;}else a=uFly.x*(mv.w>2.5?-1.:1.)*3.4;
 float c=cos(a),s=sin(a);p=mv.xyz+vec3(q.x,c*q.y-s*q.z,s*q.y+c*q.z);n=vec3(n.x,c*n.y-s*n.z,s*n.y+c*n.z);}
`;
/* the paint of one ship. fly: how far the wings are in their beat, how high they are held, how wide they beat. The wood keeps to the ship, not to the place it flies through */
export const coat=()=>{const fly={value:new T.Vector3(0,.3,.3)},a=mat.clone(),b=inkM.clone(),A=mat.onBeforeCompile,B=inkM.onBeforeCompile;b.color=inkM.color;a.defines={TOON:'',HAS_0:1,HAS_1:1,HAS_2:1,HAS_3:1,HAS_5:1};b.defines={};
 a.onBeforeCompile=s=>{A.call(a,s);s.uniforms.uFly=fly;s.vertexShader='varying vec3 vO;'+TURN+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 tP=position,tN=normal;vO=position;turn(tP,tN);vec3 objectNormal=tN;').replace('#include <begin_vertex>','vec3 transformed=tP;').replace('wn=normal;','wn=normal;');
  s.fragmentShader='varying vec3 vO;\n'+s.fragmentShader.replace('vec2 q=an.x>an.z?wp.zy:wp.xy;','vec2 q=K==3.?(an.y>.72?vO.zx:an.x>.8?vO.zy:vO.yx):an.x>an.z?vO.zy:vO.xy;')};
 b.onBeforeCompile=s=>{B.call(b,s);s.uniforms.uFly=fly;s.vertexShader=TURN+s.vertexShader.replace('#include <begin_vertex>','vec3 tP=position,tN=normal;turn(tP,tN);vec3 transformed=tP;').replace('vec3 nn=normal;','vec3 nn=tN;')};
 a.customProgramCacheKey=()=>'ship paint';b.customProgramCacheKey=()=>'ship line';return{a,b,fly:fly.value}};

/* ---- shapes ---- */
/* a surface through rows of points, each row from one side to the other */
const skin=(rows,c,k,flip)=>{const n=rows[0].length,p=[],u=[],ix=[];rows.forEach((r,i)=>r.forEach((v,j)=>{p.push(v.x,v.y,v.z);u.push(j/(n-1),i/(rows.length-1))}));for(let i=0;i<rows.length-1;i++)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+1,d=a+n,e=d+1;flip?ix.push(a,d,b,b,d,e):ix.push(a,b,d,b,e,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();put(g,c,k)};
/* a flat piece with thickness, drawn as an outline in x and y */
const plate=(pts,d,c,k,m)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(...p)));put(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:1}).translate(0,0,-d/2),c,k,m)};
const rod=(c,a,b,r=.12,n=6,k=0)=>{const d=b.clone().sub(a),l=d.length();put(new T.CylinderGeometry(r,r,l,n).translate(0,l/2,0).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())).translate(a.x,a.y,a.z),c,k)};

/* o: L, B, D length, breadth and depth. deck: its height. wall: how high the bulwark stands above it. aft: from which x back the ship is raised, and up to where.
   gate: x of a gap in the bulwark on both sides, and half its width. Gives back measuring functions */
const hull=o=>{const{L,B,D,deck,wall,c,c2,aft,gate}=o,h=L/2,th=.045*B;
 const br=x=>{const t=x/h;return t<0?B/2*(1-.30*abs(t)**2.6):B/2*sqrt(max(0,1-t**2.5))*(1-.10*t)+.012*B},
  low=x=>{const t=x/h;return deck+wall+(t>0?D*.42*t**2.6:D*.12*t*t)},sheer=x=>aft&&x<aft[0]?aft[1]+wall*.32:low(x),
  keel=x=>{const t=x/h;return-D*(1-(t>0?t**3.2*1.02:abs(t)**4*.62))};
 const X=[];const N=o.n??15;for(let i=0;i<=N;i++)X.push(mix(-h,h*.96,i/N));X.push(h*.985,h);const cut=(x,e=.03)=>{X.push(x-e,x+e)};if(aft)cut(aft[0]);if(gate){cut(gate[0]-gate[1]);cut(gate[0]+gate[1])}X.sort((a,b)=>a-b);
 const inGate=x=>gate&&abs(x-gate[0])<gate[1],top=x=>inGate(x)?deck+.02:sheer(x);
 /* the ribs: from one rail down to the keel and up to the other */
 const K=6,side=(x,v)=>{const b=br(x),y0=low(x),k=keel(x),q=v*PI/2;return[b*cos(q)**.62,mix(y0,k,sin(q)**1.25)]};
 const rib=x=>{const t=top(x),l=low(x),r=[];for(const s of[1,-1]){const q=[];if(t>=l-.01)q.push(V(x,t,s*br(x)*(t>l+.5?.97:1)));for(let i=0;i<=K;i++){const[z,y]=side(x,i/K);q.push(V(x,min(y,t),s*z))}while(q.length<K+2)q.unshift(q[0].clone());r.push(q)}return[...r[0],...r[1].reverse().slice(1)]};
 const R=X.map(rib);skin(R,c,3,true);
 /* the transom closes it at the stern */{const r=R[0],m=V(-h,(r[0].y+keel(-h))/2,0),p=[],u=[];for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];p.push(...m.toArray(),...b.toArray(),...a.toArray());u.push(0,0,0,0,0,0)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();put(g,c,3)}
 /* the inside of the bulwark, and the deck between */
 const inn=x=>max(.02,br(x)-th),D0=X.filter(x=>!aft||x>=aft[0]-.04),fl=(l,y,c)=>skin(l.map(x=>[V(x,y,-inn(x)-th*.5),V(x,y,0),V(x,y,inn(x)+th*.5)]),c,3);
 fl(D0,deck,DECK);for(const s of[1,-1])skin(D0.map(x=>[V(x,max(top(x),deck),s*inn(x)),V(x,deck-.02,s*inn(x))]),c,3,s<0);
 if(aft){const A=X.filter(x=>x<=aft[0]);fl(A,aft[1],DECK);for(const s of[1,-1])skin(A.map(x=>[V(x,sheer(x),s*(inn(x)-.03*B)),V(x,aft[1]-.02,s*(inn(x)-.03*B))]),c,3,s<0);
  /* the front wall of the cabin, and a beam along its edge */const b=br(aft[0])*2-.1;box(OAK,3,aft[0]-.1,(deck+aft[1])/2,0,.2,aft[1]-deck+.02,b);box(c2,0,aft[0]-.02,aft[1]-.06,0,.42,.3,b+.1)}
 /* rails lie along every edge, round the stern and past the gates */
 const rr=.062*D*(o.rail??1),run=(a,b,y=sheer,q=0)=>{for(const s of[-1,1]){const l=X.filter(x=>x>a+.02&&x<b-.02);const P=[a,...l,b].map(x=>V(x,y(x),s*(br(x)-th*.45-q)));/* at the bow both rails run into the stem */if(b>h*.9)P.push(V(h*1.012,y(h)+.02*D,s*.01));tube(GOLD,0,P,rr,rr,(l.length+1)*2+4,6)}};
 const from=aft?aft[0]+.02:-h;if(gate){run(from,gate[0]-gate[1]);run(gate[0]+gate[1],h*.975);for(const s of[-1,1])for(const e of[-1,1]){const x=gate[0]+e*gate[1];cyl(GOLD,0,x,(deck+low(x))/2+.05,s*(br(x)-th*.45),rr*1.25,rr*1.25,low(x)-deck+rr*2.6,7)}}else run(from,h*.975);
 if(aft){run(-h,aft[0]-.04,sheer,.0);for(const s of[-1,1])cyl(GOLD,0,aft[0]-.04,aft[1]+wall*.15,s*(br(aft[0])-th*.45),rr*1.2,rr*1.2,wall*.6,7)}
 rod(GOLD,V(-h,top(-h),-br(-h)),V(-h,top(-h),br(-h)),rr,6);
 /* two wales, sunk halfway into the planks */
 for(const[v,col,r]of[[.205,GOLD,.055],[.40,c2,.05]])for(const s of[-1,1]){const P=[];for(let i=0;i<=12;i++){const x=mix(-h+.02,h*.95,i/12),[z,y]=side(x,v);P.push(V(x,y,s*z))}P.push(V(h*1.0,side(h,v)[1],s*.02));tube(col,0,P,D*r,D*r*.8,24,5)}
 /* the keel runs from the sternpost along the bottom, up the stem, and ends in a curl */
 {const P=[V(-h-.02,top(-h)*.4,0)];for(let i=0;i<=8;i++){const x=mix(-h,h*.93,i/8);P.push(V(x,keel(x)+.01*D,0))}tube(WD,3,P,D*.085,D*.085,30,6);const y=low(h*.97);tube(GOLD,0,[V(h*.93,keel(h*.93)+.02*D,0),V(h*1.0,mix(keel(h*.93),y,.65),0),V(h*1.05,y+.12*D,0),V(h*1.17,y+.42*D,0),V(h*1.30,y+.46*D,0),V(h*1.335,y+.28*D,0),V(h*1.27,y+.22*D,0)],D*.115,D*.05,20,7);put(new T.SphereGeometry(D*.085,8,6),GOLD,0,M4(h*1.265,y+.22*D,0))}
 return{br,sheer,keel,side,deck,h,inn,top}};

/* a sail: two skins of cloth with a belly between two yards */
const sail=(x,y,w,h,c,b=.2)=>soft(()=>{const F=(o,e)=>{const r=[];for(let i=0;i<=4;i++){const v=i/4,q=[];for(let j=0;j<=6;j++){const u=j/3-1;q.push(V(x+(1-u*u*.8)*sin(v*PI*.92+.12)*w*b+o*(e?1:0),y+h*v,u*w/2*(1.1-.2*v)))}r.push(q)}return r};skin(F(0,0),c,0,true);skin(F(-.07,1),c,0,false)});
/* a mast with its yards, a cap and a pennant. s: the sails from below, as [height of the foot, height, width, colour] */
const mast=(x,y,h,l,c,r=.24)=>{cyl(WD,3,x,y+h/2-.3,0,r*.6,r,h+.6,8);cyl(GOLD,0,x,y+.12,0,r*1.7,r*1.9,.3,9);for(const[a,k,w,col]of l){for(const[e,q]of[[0,1.12],[1,.92]]){rod(WD,V(x+.16,y+a+e*k,-w*q/2),V(x+.16,y+a+e*k,w*q/2),r*.52,6,3);cyl(GOLD,0,x+.05,y+a+e*k,0,r*1.25,r*1.25,r*1.3,7)}sail(x+.2,y+a,w,k,col)}put(new T.SphereGeometry(r*1.1,8,6),GOLD,0,M4(x,y+h,0));
 soft(()=>plate([[0,.0],[-h*.13,.09*h*.3],[-h*.10,.0],[-h*.13,-.09*h*.3]].map(([a,b])=>[a,b]).concat([[0,-.05*h]]),.06,c,0,M4(x+.02,y+h*.965,0)))};
/* ropes: always from something to something */
const stay=(a,b,r=.05)=>soft(()=>rod('#3a2a26',a,b,r,4));

/* a wing: a shoulder, an arm, four fingers and the skin between them, with thickness. It lies flat. How high it is held, the paint decides */
const FING=[[.62,.92],[.10,1.06],[-.42,.98],[-.80,.60]];
const wing=(x,y,z,l,c,s)=>soft(()=>moving(x,y,z,s,()=>{const tip=([a,b],k=1)=>V(x+a*l*k,y,z+s*b*l*k),root=[V(x+.14*l,y,z),V(x-.52*l,y,z)],up=.018*l;
 /* skin: from finger to finger, with a hollow between the tips and a little belly */
 const E=[...FING.map(f=>tip(f)),root[1]];for(let i=0;i<4;i++){const A=E[i],C=E[i+1],o=root[0],rows=q=>[0,.33,.66,1].map(v=>[0,.25,.5,.75,1].map(u=>{const p=A.clone().lerp(C,u),d=1-.16*sin(u*PI)*(i<3?1:.35);return o.clone().lerp(p,max(.02,v*d)).add(V(0,q-sin(u*PI)*sin(v*PI*.8)*l*.045,0))}));cloth(()=>{skin(rows(up),c,0,s>0);skin(rows(-up),c,0,s<0)});
  /* the seam along the edge */const m=o.clone().lerp(A.clone().lerp(C,.5),1-.16*(i<3?1:.35));tube(WD,3,[A,m.clone().lerp(A,.45).lerp(m,.12),m,m.clone().lerp(C,.45).lerp(m,.12),C],up*1.5,up*1.5,8,4)}
 FING.forEach((f,i)=>{const e=tip(f,1.03);put(new T.CylinderGeometry(l*.011,l*.026,e.distanceTo(root[0]),6).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),e.clone().sub(root[0]).normalize())).translate((e.x+root[0].x)/2,y,(e.z+root[0].z)/2),WD,3);put(new T.SphereGeometry(l*.026,7,5),GOLD,0,M4(e.x,e.y,e.z))});
 put(new T.SphereGeometry(l*.062,9,7),GOLD,0,M4(root[0].x,y,z));rod(WD,V(x+.2*l,y,z),V(x-.55*l,y,z),l*.035,7,3)}));
/* the hinge that holds a wing: a block on the hull with two rings round the rod */
const wings=(x,y,z,l,c)=>{for(const s of[-1,1]){box(OAK,3,x-.17*l,y-.02*l,s*(z-.05*l),l*.86,l*.13,l*.16);for(const u of[.17,-.17,-.5])put(new T.TorusGeometry(l*.045,l*.018,6,10).rotateY(PI/2),GOLD,0,M4(x+u*l,y,s*z));wing(x,y,s*z,l,c,s)}};

/* a turbine on an axle along x: hub, blades set at a slant, and a ring that ties their tips together */
const turbine=(x,y,z,r,n,dir=2,ring=true,c=GOLD)=>soft(()=>moving(x,y,z,dir,()=>{put(new T.CylinderGeometry(r*.16,r*.21,r*.34,10).rotateZ(PI/2),WD,3,M4(x,y,z));put(new T.ConeGeometry(r*.17,r*.34,10).rotateZ(PI/2),GOLD,0,M4(x-r*.32,y,z));
 for(let i=0;i<n;i++){const a=i/n*TAU,q=new T.BoxGeometry(r*.07,r*.86,r*.36,1,1,1),p=q.attributes.position;for(let j=0;j<p.count;j++)if(p.getY(j)<0)p.setZ(j,p.getZ(j)*.5);q.translate(0,r*.53,0).applyMatrix4(new T.Matrix4().makeRotationY((dir>2?-1:1)*.62)).rotateX(a);put(q.toNonIndexed(),c,0,M4(x,y,z))}
 if(ring)put(new T.TorusGeometry(r*.97,r*.075,6,22).rotateY(PI/2),WD,3,M4(x,y,z))}));
const lamp=(x,y,z,r)=>{cyl(WD,3,x,y-r*.9,z,r*.3,r*.4,r*1.5,6);put(new T.SphereGeometry(r,8,6),LIGHT,5,M4(x,y+r*.3,z));put(new T.ConeGeometry(r*.95,r*.8,8),GOLD,0,M4(x,y+r*1.35,z))};
/* a window that lies in the slope of a side */
const port=(H,x,y,s,w,h)=>{const z=H.br(x),dz=(H.br(x+.4)-H.br(x-.4))/.8;win(x,y,s*(z-.02),w,h,(s>0?0:PI)-s*Math.atan(dz))};

/* ---- the ships ---- */
/* three-hour ships that lie at the harbour and circle the town. c: sails and wings, c2: trimming */
export const merchant=(c,c2)=>()=>{const H=hull({L:26,B:7.4,D:4.2,deck:.29,wall:.72,c:OAK,c2,aft:[-6.5,3.15],gate:[5,.85]}),q=3.15;
 /* the cabin under the raised deck: a door, windows in the sides and at the stern */
 box('#5a3218',0,-6.36,1.4,-.9,.16,2.3,1.3);box('#7a4120',3,-6.3,1.36,-.9,.16,2.1,1.0);put(new T.SphereGeometry(.08,6,5),GOLD,0,M4(-6.2,1.4,-.55));win(-6.34,1.75,-2.3,.8,1.1,PI/2);
 for(const s of[-1,1])for(const x of[-11.2,-9.6,-8])port(H,x,2.0,s,.8,1.15);for(const z of[-1.55,0,1.55])win(-13.02,2.15,z,.95,1.25,-PI/2);
 /* steps up to it */
 for(let i=0;i<8;i++)box(i%2?'#c9824a':'#b87238',3,-4.32-i*.30,(.29+.36*(i+1))/2+.14,1.95,.32,.36*(i+1)+.02,1.25);for(const s of[1.26,2.64]){rod(WD,V(-4.2,.29,s),V(-4.2,1.55,s),.07,6,3);rod(WD,V(-4.2,1.5,s),V(-6.5,q+.95,s),.07,6,3);rod(WD,V(-6.5,q-.3,s),V(-6.5,q+1.0,s),.07,6,3)}
 /* a rail along the edge, and the wheel */
 for(const z of[-2.9,-2.0,-1.1,-.2,.5])rod(WD,V(-6.55,q-.1,z),V(-6.55,q+.95,z),.07,6,3);rod(GOLD,V(-6.55,q+.95,-3.05),V(-6.55,q+.95,1.26),.10,6);cyl(WD,3,-7.7,q+.45,-.4,.12,.2,1.0,7);put(new T.TorusGeometry(.52,.07,6,16).rotateY(PI/2),GOLD,0,M4(-7.55,q+1.05,-.4));for(let i=0;i<3;i++)box(WD,3,-7.55,q+1.05,-.4,.08,1.4,.09,0,i*PI/3);box(WD,3,-7.62,q+.98,-.4,.3,.14,.14);
 /* four posts bear the roof over the helm */
 for(const x of[-12.1,-8.3])for(const s of[-1,1]){const z=s*1.75;cyl(WD,3,x,q+1.35,z,.13,.17,2.8,7);box(GOLD,0,x,q+.12,z,.5,.26,.5)}for(const x of[-12.1,-8.3])box(WD,3,x,q+2.66,0,.24,.26,4.2);for(const s of[-1,1])box(WD,3,-10.2,q+2.72,s*1.75,4.6,.26,.24);box(c2,0,-10.2,q+2.92,0,5.6,.24,5.0);roof(c,-10.2,q+3.04,0,2.95,2.3,4);
 for(const s of[-1,1])lamp(-12.75,q+.95,s*2.05,.3);
 mast(-2.2,.29,16.4,[[3.3,5.6,8.8,c],[9.7,4.5,6.8,CREAM]],c,.33);mast(6.6,.29,13,[[2.9,4.5,6.8,CREAM],[8.0,3.5,5.2,c]],c,.27);
 stay(V(-2.2,16.3,0),V(6.6,12.9,0));stay(V(6.6,12.9,0),V(16.3,H.sheer(12.6)+1.7,0));stay(V(-2.2,16.3,0),V(-10.2,q+5.6,0));for(const s of[-1,1])for(const[x,h]of[[-2.2,15.4],[6.6,12]])for(const e of[-1.5,-.2])stay(V(x,h,0),V(x+e-(x>0?.6:0),H.sheer(x+e),s*(H.br(x+e-(x>0?.6:0))-.12)));
 for(const s of[-1,1])for(const x of[-4.6,1.2,9.4])lamp(x,H.sheer(x)+.42,s*(H.br(x)-.12),.27);
 /* barrels and crates, lashed to the deck */
 for(const[x,z]of[[1.4,-2.6],[2.2,-2.75]])put(lathe([[0,0],[.34,0],[.42,.45],[.34,.9],[0,.9]],9),'#a9632f',3,M4(x,.28,z));box('#b98652',3,.4,.66,-2.55,.8,.76,.8,.2);
 wings(-1,.62,3.62,7.4,c);
 /* the turbine at the stern: its axle comes out of the transom, two struts hold the bearing */
 const A=V(-14.6,.15,0);rod(WD,V(-12.6,.15,0),A,.17,8,3);cyl(GOLD,0,-13.05,.15,0,.01,.01,.01,5);put(new T.CylinderGeometry(.36,.5,.7,10).rotateZ(PI/2),GOLD,0,M4(-13.25,.15,0));turbine(-14.75,.15,0,1.95,6)};
/* small ones with a single sail */
export const taxi=c=>()=>{const H=hull({L:8,B:3,D:1.8,deck:.14,wall:.42,c,c2:GOLD,n:11,gate:[1.7,.55],rail:1.15});mast(-.35,.14,5.4,[[1.35,3.1,3.3,CREAM]],GOLD,.13);stay(V(-.35,5.4,0),V(5.1,1.65,0),.03);for(const s of[-1,1])stay(V(-.35,5.1,0),V(-.9,H.sheer(-.9),s*(H.br(-.9)-.06)),.03);
 for(const x of[-2.7,.55])box('#b87238',3,x,.36,0,.5,.1,H.inn(x)*2+.1);lamp(3.25,H.sheer(3.25)+.2,0,.2);cyl(WD,3,3.25,.5,0,.07,.09,1.0,6);wings(-.55,.32,1.49,3.0,CREAM);
 rod(WD,V(-3.8,.05,0),V(-4.55,.05,0),.08,7,3);put(new T.CylinderGeometry(.17,.24,.3,8).rotateZ(PI/2),GOLD,0,M4(-4.12,.05,0));turbine(-4.62,.05,0,.72,4)};
/* the great airship */
const envelope=(x,y,L,D,c,c2)=>{const r0=t=>sqrt(max(0,1-t*t))*D/2*(1+.12*t),P=[];for(let i=0;i<=16;i++){const t=-1+i/8;P.push([r0(t),t*L/2])}put(lathe(P,18).rotateZ(-PI/2),c,0,M4(x,y,0));for(let i=0;i<8;i++){const a=i/8*TAU;tube(c2,0,P.map(([r,q])=>V(x+q,y+cos(a)*r,sin(a)*r)),D*.018,D*.018,16,5)}for(const q of[-.55,0,.55])put(new T.TorusGeometry(r0(q),D*.017,5,28).rotateY(PI/2),GOLD,0,M4(x+q*L/2,y,0));
 for(let i=0;i<4;i++){const a=i*PI/2+PI/4,m=M4(x-L*.36,y,0,[1,1,1],[a,0,0]);plate([[L*.02,D*.18],[-L*.13,D*.60],[-L*.20,D*.56],[-L*.19,D*.24],[-L*.12,D*.05]],D*.022,c2,0,m);put(new T.CylinderGeometry(D*.012,D*.018,D*.56,6).translate(0,D*.30,0).rotateZ(.62),WD,3,m)}
 put(new T.CylinderGeometry(0,D*.07,D*.42,9).rotateZ(-PI/2),GOLD,0,M4(x+L/2+D*.17,y,0));put(new T.SphereGeometry(D*.075,10,7),GOLD,0,M4(x+L/2,y,0));return u=>r0(u/(L/2))};
export const flagship=()=>{const H=hull({L:74,B:19,D:12,deck:.75,wall:1.7,c:'#8a4a2a',c2:'#1fa7a8',n:19,rail:.7}),d=.75;
 /* the castle at the stern in two floors, the forecastle, all standing on the deck */
 const block=(x,y0,w,h,b)=>{box(OAK,3,x,y0+h/2,0,w,h,b);box(GOLD,0,x,y0+h-.1,0,w+.9,.6,b+.9);box(WD,3,x,y0+.2,0,w+.3,.5,b+.3);const n=Math.floor(w/3);for(let i=0;i<n;i++)for(const s of[-1,1])win(x-w/2+(i+.5)*w/n,y0+h*.52,s*(b/2+.05),1.5,h*.5,s>0?0:PI);return y0+h};
 const y1=block(-24,d-.2,19,9.4,12.6),y2=block(-26,y1-.1,13,6.4,10);block(24.5,d-.2,10,5.2,8.6);for(let i=0;i<4;i++)win(-33.56,5.2,-4.6+i*3.07,1.8,4.6,-PI/2);for(const z of[-3.4,3.4])win(-14.44,4.6,z,1.7,4.4,PI/2);box('#7a4120',3,-14.4,3.0,0,.3,4.6,2.6);
 roof('#1fa7a8',-26,y2,0,7.2,6.4,4,1,.8);dome(GOLD,-16.9,y1+.1,0,2.4);for(const s of[-1,1]){tower(-32,2.6,s*7.0,.82,'#ff6a1f',14);put(lathe([[0,-9.4],[.7,-9],[1.0,-7.4],[2.1,-4.6],[3.3,-1.2],[3.4,-.4],[0,-.3]],10),'#cdb48a',2,M4(-32,.4,s*7.0,[.86,.86,.86]));for(let i=0;i<8;i++){const x=-11+i*5,[z,y]=H.side(x,.2),a=PI/2;put(new T.CylinderGeometry(1.1,1.25,.9,12).rotateX(PI/2),GOLD,0,M4(x,y,s*(z-.15)));put(new T.CircleGeometry(.8,12),LIGHT,5,M4(x,y,s*(z+.32),[1,1,1],[0,s>0?0:PI,0]))}}
 const E=envelope(0,40,88,29,'#e8431f',CREAM);
 /* ropes from the rail to the ring round the balloon */
 for(const x of[-28,-14,0,14,28])for(const s of[-1,1]){const r=E(x*1.04),a=.42;tube('#1a1218',0,[V(x,H.sheer(x),s*(H.br(x)-.3)),V(x*1.02,16,s*(H.br(x)+.9)),V(x*1.04,40-r*a,s*r*sqrt(1-a*a))],.22,.2,6,5);put(new T.SphereGeometry(.5,7,5),GOLD,0,M4(x,H.sheer(x)+.2,s*(H.br(x)-.3)));put(new T.SphereGeometry(.5,7,5),GOLD,0,M4(x*1.04,40-r*a,s*r*sqrt(1-a*a)))}
 wings(-3,-.2,9.55,25,'#ff6a1f');wings(21.5,.6,8.0,14,GOLD);
 /* two engines on arms, and the great turbine at the stern */
 for(const s of[-1,1]){const y=-4.6,z=12.4;for(const x of[-21.5,-18.5])tube(WD,3,[V(x,H.side(x,.34)[1],s*(H.side(x,.34)[0]-.8)),V(x,y+.6,s*(z-2.6)),V(x,y,s*z)],.55,.45,6,7);put(new T.CylinderGeometry(2.0,2.5,7,12).rotateZ(PI/2),'#c9973f',0,M4(-20,y,s*z));for(const x of[-22.8,-17.2])put(new T.TorusGeometry(x<-20?2.42:2.1,.22,6,18).rotateY(PI/2),GOLD,0,M4(x,y,s*z));put(new T.SphereGeometry(2.0,12,8),GOLD,0,M4(-16.5,y,s*z,[.8,1,1]));rod(WD,V(-23,y,s*z),V(-25,y,s*z),.5,8,3);turbine(-25.3,y,s*z,5,5,s>0?2:3,false,OAK)}
 rod(WD,V(-36,-1.2,0),V(-39.4,-1.2,0),.6,9,3);put(new T.CylinderGeometry(1.1,1.6,1.8,12).rotateZ(PI/2),GOLD,0,M4(-37.6,-1.2,0));turbine(-40,-1.2,0,5.6,8,2);
 mast(10,d,17,[[4,6.4,10,'#ff3127'],[11.4,4.4,7.6,CREAM]],'#1fa7a8',.42);
 /* the great flag at the tail */cyl(WD,3,-36.2,15.5,0,.2,.32,27,7);soft(()=>plate([[0,0],[-8,-.4],[-6.6,-2],[-8,-3.8],[0,-4]],.16,'#ff3127',0,M4(-36.2,28.6,0)))};
/* a wreck: the hull and the stump of a mast */
export const wreck=()=>{hull({L:26,B:7.4,D:4.2,deck:.29,wall:.72,c:'#6a5a5a',c2:'#8a7a6a',aft:[-6.5,3.15]});mast(-2,.29,9.4,[[3.2,4.2,6,'#cfc4b0']],'#8a7a6a',.33)};
