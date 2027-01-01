/* Map inspector (development only). Add ?region=flame to look at the Flame Kingdom. Finds: pieces touching nothing, beams with a loose end, bases hanging over a slope,
   visible walls you can walk through, invisible walls, and buildings that overlap. Open dev/audit.html on the dev server and call runAudit() in the console. */
import * as T from 'three';
import {MeshBVH} from 'three-mesh-bvh';
Error.stackTraceLimit=14;
const where=()=>{const l=new Error().stack.split('\n').map(s=>/(?:world|flame|north|night|hang)\/(\w+\.js)[^:]*:(\d+):(\d+)/.exec(s)).filter(m=>m&&m[1]!=='kit.js').slice(0,3);return l.map(m=>m[1].replace('.js','')+':'+m[2]+':'+m[3]).join(' < ')};
export const AUD=globalThis.AUD={parts:[],leaves:[],grp:0,n:0,pend:null,
  open(){this.prev=this.grp;return this.grp=++this.n},close(){this.grp=this.prev},
  part(g,k){const p=g.attributes.position.array.slice();this.parts.push({p,nrm:g.attributes.normal.array.slice(),k,sky:this.sky,grp:this.grp,src:where(),ends:this.pend});this.pend=null},
  ends(P,a,b,m){this.pend=[[P[0].clone().applyMatrix4(m),a],[P.at(-1).clone().applyMatrix4(m),b]]},
  leaf(i){this.leaves.push([i,where()])}};
const box3=p=>{const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let i=0;i<p.length;i+=3)for(let j=0;j<3;j++){const v=p[i+j];if(v<b[j])b[j]=v;if(v>b[j+3])b[j+3]=v}return b};
const geo=p=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));return g};
const bvh=q=>q.bvh??=(q.g=geo(q.p.slice()),new MeshBVH(q.g,{targetLeafSize:6}));
const fat=q=>{if(q.fat)return q.fat;const a=q.p.slice();for(let i=0;i<a.length;i++)a[i]+=q.nrm[i]*.05;const g=geo(a);g.boundsTree=new MeshBVH(g,{targetLeafSize:6});return q.fat=g};
const I=new T.Matrix4(),hitT={point:new T.Vector3()};
const near=(q,v,r)=>{const b=q.b;if(v.x<b[0]-r||v.y<b[1]-r||v.z<b[2]-r||v.x>b[3]+r||v.y>b[4]+r||v.z>b[5]+r)return false;const h=bvh(q).closestPointToPoint(v,hitT,0,r);if(h&&h.distance<=r)return true;const ray=new T.Ray(v,new T.Vector3(.31,.87,.38).normalize());return bvh(q).raycast(ray,T.DoubleSide).length%2===1};
class Hash{constructor(s){this.s=s;this.m=new Map}each(b,e,f){const s=this.s;for(let x=Math.floor((b[0]-e)/s);x<=Math.floor((b[3]+e)/s);x++)for(let z=Math.floor((b[2]-e)/s);z<=Math.floor((b[5]+e)/s);z++)f(x+','+z)}add(i,b){this.each(b,0,k=>{let l=this.m.get(k);l||this.m.set(k,l=[]);l.push(i)})}get(b,e){const o=new Set;this.each(b,e,k=>this.m.get(k)?.forEach(i=>o.add(i)));return o}}
const skim=(a,b)=>{const n=a.p.length/3,st=Math.max(1,Math.floor(n/24));for(let i=0;i<n;i+=st){vS.set(a.p[i*3],a.p[i*3+1],a.p[i*3+2]);if(near(b,vS,.07))return true}return false},vS=new T.Vector3();
const touch=(q,r)=>{const[A,B]=q.p.length<r.p.length?[q,r]:[r,q];return bvh(B).intersectsGeometry(fat(A),I)||skim(A,B)||skim(B,A)};
const hit=(a,b,e)=>a[0]-e<b[3]&&a[3]+e>b[0]&&a[1]-e<b[4]&&a[4]+e>b[1]&&a[2]-e<b[5]&&a[5]+e>b[2];
const cl=(o,key,at,v)=>{const q=o[key]??={n:0,max:0,at:[]};q.n++;if(v===undefined||v>q.max){q.max=v??0;q.at.unshift(at.map(x=>+x.toFixed(1)))}else q.at.push(at.map(x=>+x.toFixed(1)));if(q.at.length>6)q.at.length=6};
const list=o=>Object.entries(o).sort((a,b)=>b[1].n-a[1].n).map(([k,q])=>`${q.n}x ${q.max?'max '+q.max.toFixed(2)+' ':''}${k}  @ ${q.at.slice(0,4).map(a=>a.join('/')).join('  ')}`);
const mid=b=>[(b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2];

export async function audit(W,want='all'){
  const {VARS,H,FOL,ground,solid,obbs,paved}=W,out={};
  for(const q of AUD.parts)q.b=box3(q.p);
  const stat=AUD.parts.filter(q=>!q.grp),byG=new Map;for(const q of AUD.parts)if(q.grp){byG.get(q.grp)?.push(q)??byG.set(q.grp,[q])}
  /* which pieces touch: union-find over near pairs */
  const link=(L,onPair)=>{const h=new Hash(8),u=L.map((_,i)=>i),f=i=>{while(u[i]!==i)i=u[i]=u[u[i]];return i};L.forEach((q,i)=>h.add(i,q.b));
    L.forEach((q,i)=>{for(const j of h.get(q.b,.1)){if(j<=i)continue;const r=L[j];if(f(i)===f(j)||!hit(q.b,r.b,.06))continue;if(touch(q,r))u[f(i)]=f(j)}});return{f,h}};
  const v3=new T.Vector3();
  const loose=(L,h,ground,o,tag='')=>{L.forEach((q,i)=>{if(!q.ends)return;q.ends.forEach(([e,r],n)=>{if(ground&&e.y<H(e.x,e.z)+r+.1)return;const b=[e.x,e.y,e.z,e.x,e.y,e.z];for(const j of h.get(b,.5))if(j!==i&&near(L[j],e,r+.12))return;if(ground)for(const l of FOL)if(Math.hypot(l.x-e.x,(l.y-e.y)*l.s/l.sy,l.z-e.z)<l.s*1.15)return;cl(o,tag+q.src+' end'+n,[e.x,e.y,e.z])})})};
  const sample=(p,f)=>{for(let i=0;i<p.length;i+=9){f((p[i]+p[i+3]+p[i+6])/3,(p[i+1]+p[i+4]+p[i+7])/3,(p[i+2]+p[i+5]+p[i+8])/3);for(let j=0;j<9;j+=3)f(p[i+j],p[i+j+1],p[i+j+2])}};
  if(want==='all'||want.includes('f')){
    /* designs that are placed many times */
    const fl={},le={},hang={};let vi=0;
    for(const v of VARS){const L=byG.get(v.g.aud)||[];if(!v.list.length)continue;const{f,h}=link(L),c={};L.forEach((q,i)=>(c[f(i)]??=[]).push(i));const root=Object.values(c).sort((a,b)=>Math.min(...a.map(i=>L[i].b[1]))-Math.min(...b.map(i=>L[i].b[1])))[0];
      for(const k in c)if(c[k]!==root)for(const i of c[k])cl(fl,'design '+vi+' '+L[i].src,mid(L[i].b));
      loose(L,h,false,le,'design ');
      const lo=Math.min(...root.map(i=>L[i].b[1])),pts=[];for(const i of root)for(let j=0;j<L[i].p.length;j+=3)if(L[i].p[j+1]<lo+.15)pts.push([L[i].p[j],L[i].p[j+1],L[i].p[j+2]]);
      for(const o of v.list){let g=0,at=null;for(const p of pts){v3.set(...p).applyMatrix4(o.m);if(o.base)continue;const e=v3.y-H(v3.x,v3.z);if(e>g){g=e;at=[v3.x,v3.y,v3.z]}}if(g>.02)cl(hang,'design '+vi+' '+L[root[0]].src,at,g)}vi++}
    const{f,h}=link(stat),ok=new Set;stat.forEach((q,i)=>{let g=false;sample(q.p,(x,y,z)=>{if(!g&&(y<H(x,z)+.06||y<W.WATER(x,z)+.1||q.sky))g=true});if(g){ok.add(f(i));q.gnd=1}});
    /* leaves can hold things up, and must themselves be held */
    const LF=AUD.leaves.map(([i,s])=>({o:FOL[i],s,t:[]}));for(const l of LF){const o=l.o,b=[o.x-o.s,o.y-o.sy,o.z-o.s,o.x+o.s,o.y+o.sy,o.z+o.s];if(o.y-o.sy<H(o.x,o.z)){l.g=1;continue}for(const j of h.get(b,0))if(hit(stat[j].b,b,0)&&near(stat[j],v3.set(o.x,o.y,o.z),Math.max(o.s*.8,.3)))l.t.push(j)}
    for(let go=1;go;){go=0;for(const l of LF){if(!l.g&&l.t.some(j=>ok.has(f(j)))){l.g=1;go=1}if(l.g&&l.t.length)for(const j of l.t)if(!ok.has(f(j))){ok.add(f(j));go=1}}}
    const lf={};for(let r=0;r<4;r++)for(const l of LF)if(!l.g&&LF.some(m=>m.g&&Math.hypot(m.o.x-l.o.x,m.o.y-l.o.y,m.o.z-l.o.z)<(m.o.s+l.o.s)*.75))l.g=1;
    const vb=[];for(const v of VARS)for(const o of v.list)vb.push(o);for(const l of LF)if(!l.g&&!vb.some(o=>Math.hypot(o.x-l.o.x,o.z-l.o.z)<6))cl(lf,l.s,[l.o.x,l.o.y,l.o.z]);
    stat.forEach((q,i)=>{if(!ok.has(f(i)))cl(fl,q.src,mid(q.b))});loose(stat,h,true,le);
    /* a base that touches ground on one side only */
    const hs={};stat.forEach(q=>{if(q.ends||q.b[4]-q.b[1]<.3&&q.b[3]-q.b[0]<1)return;let g=0,at,t=0;for(let j=0;j<q.p.length;j+=3)if(q.p[j+1]<q.b[1]+.12){const e=q.p[j+1]-H(q.p[j],q.p[j+2]);if(e<=0)t=1;else if(e>g){g=e;at=[q.p[j],q.p[j+1],q.p[j+2]]}}if(t&&g>.05)cl(hs,q.src,at,g)});
    Object.assign(out,{floating:list(fl),leavesFloating:list(lf),looseEnds:list(le),designsOverSlope:list(hang),basesOverSlope:list(hs)})}
  if(want==='all'||want.includes('o')){
    /* buildings standing in each other, in streets, or with things growing through them */
    const B=[],ov={},st={};let vi=0;for(const v of VARS){if(!v.list.length)continue;const D=v.D||v.L&&{bx:v.L.w/2,bz:v.L.d/2,h:v.L.f*3.4+3};if(D)for(const o of v.list){const e=o.m.elements,a=Math.atan2(e[8],e[10]);B.push({x:e[12],z:e[14],y:e[13],c:Math.cos(a),s:Math.sin(a),hx:(D.bx-.45)*o.s,hz:(D.bz-.45)*o.s,h:D.h*o.s,R:Math.hypot(D.bx,D.bz)*o.s,n:'house '+vi,round:!!D.r})}vi++}
    const inn=(b,x,z,m=0)=>{const dx=x-b.x,dz=z-b.z;if(b.round)return Math.hypot(dx,dz)<b.hx-m;return Math.abs(dx*b.c-dz*b.s)<b.hx-m&&Math.abs(dx*b.s+dz*b.c)<b.hz-m};
    const hb=new Hash(16);B.forEach((b,i)=>hb.add(i,[b.x-b.R,0,b.z-b.R,b.x+b.R,0,b.z+b.R]));
    B.forEach((b,i)=>{for(const j of hb.get([b.x-b.R,0,b.z-b.R,b.x+b.R,0,b.z+b.R],0)){if(j<=i)continue;let k=0;for(let u=-1;u<=1;u+=.25)for(let w=-1;w<=1;w+=.25)if((!b.round||Math.hypot(u,w)<1)&&inn(B[j],b.x+u*b.hx*b.c+w*b.hz*b.s,b.z-u*b.hx*b.s+w*b.hz*b.c,.1))k++;if(k)cl(ov,'house in house',[b.x,b.y,b.z],k)}
      for(let u=-1;u<=1;u+=.5)for(let w=-1;w<=1;w+=.5){const x=b.x+u*b.hx*b.c+w*b.hz*b.s,z=b.z-u*b.hx*b.s+w*b.hz*b.c;if(paved(x,z)<-.3){cl(st,'house on street',[b.x,b.y,b.z],-paved(x,z));break}}});
    for(const q of stat){const seen=new Set;sample(q.p,(x,y,z)=>{for(const i of hb.get([x,0,z,x,0,z],0)){const b=B[i];if(!seen.has(i)&&y>b.y+.8&&y<b.y+b.h&&inn(b,x,z)){seen.add(i);cl(ov,'in house: '+q.src,[b.x,b.y,b.z])}}})}
    for(const v of VARS){if(v.D||v.L)continue;for(const o of v.list)for(const i of hb.get([o.x,0,o.z,o.x,0,o.z],0)){const e=o.m.elements;if(e[13]>B[i].y-3&&inn(B[i],e[12],e[14],.2))cl(ov,'placed in house: design aud '+v.g.aud,[e[12],e[13],e[14]])}}
    for(const o of W.lamps)for(const i of hb.get([o.x,0,o.z,o.x,0,o.z],0))if(inn(B[i],o.x-.7,o.z)&&Math.abs(o.y-B[i].y)<6)cl(ov,'lamp in house',[o.x,o.y,o.z]);
    /* trees, bushes and props standing on a road */
    const pr={};for(const q of solid)if(!q.hard&&paved(q.x,q.z)<Math.min(q.r*.5,.8))(pr['prop r'+q.r.toFixed(1)]??=[]).push([q.x,q.z,paved(q.x,q.z)].map(v=>+v.toFixed(1)));
    for(const f of FOL)if(f.y-H(f.x,f.z)<f.s*1.6&&paved(f.x,f.z)<-.4&&covered(f.x,f.z)===false)(pr['bush']??=[]).push([f.x,f.z,f.s].map(v=>+v.toFixed(1)));out.onRoad=pr;
    out.overlaps=list(ov);out.onStreet=list(st);out.houses=B.length}
  if(want==='all'||want.includes('i')){
    /* inside-out surfaces show up as black patches: more of the surface faces in than out */
    const io={};for(const q of AUD.parts){const p=q.p,c=mid(q.b);let v=0,a=0;for(let i=0;i<p.length;i+=9){const ax=p[i]-c[0],ay=p[i+1]-c[1],az=p[i+2]-c[2],bx=p[i+3]-c[0],by=p[i+4]-c[1],bz=p[i+5]-c[2],dx=p[i+6]-c[0],dy=p[i+7]-c[1],dz=p[i+8]-c[2],t=ax*(by*dz-bz*dy)-ay*(bx*dz-bz*dx)+az*(bx*dy-by*dx);v+=t;a+=Math.abs(t)}if(a>1e-6&&v/a<-.2)cl(io,(q.grp?'design ':'')+q.src,mid(q.b))}out.insideOut=list(io)}
  if(want==='all'||want.includes('w')){
    /* one big mesh of everything solid you can see near walking height */
    const P=[],owner=[];const add=(q,m,tag)=>{if(q.k===6)return;const n=q.p.length/9;let a=q.p;if(m){a=new Float32Array(q.p.length);for(let i=0;i<a.length;i+=3){v3.set(q.p[i],q.p[i+1],q.p[i+2]).applyMatrix4(m);a[i]=v3.x;a[i+1]=v3.y;a[i+2]=v3.z}}P.push(a);owner.push([n,tag+q.src])};
    for(const q of stat)add(q,null,'');let vi=0;for(const v of VARS){if(!v.list.length)continue;const L=byG.get(v.g.aud)||[];for(const o of v.list)for(const q of L)if(q.b[1]<6)add(q,o.m,'design '+vi+' ');vi++}
    let n=0;for(const a of P)n+=a.length;const A=new Float32Array(n);n=0;for(const a of P){A.set(a,n);n+=a.length}const st=[];n=0;for(const[c]of owner){st.push(n);n+=c}const own=t=>{let a=0,b=st.length-1;while(a<b){const m=a+b+1>>1;st[m]<=t?a=m:b=m-1}return owner[a][1]};
    const G=geo(A),B=new MeshBVH(G,{targetLeafSize:8,indirect:true}),seg=new T.Line3,bb=new T.Box3,c1=new T.Vector3,c2=new T.Vector3,s2=new T.Line3;
    const caps=(x,y,z,r,lo=.6,hi=1.5)=>{let f=-1;seg.start.set(x,y+lo,z);seg.end.set(x,y+hi,z);bb.min.set(x-r,y+lo-r,z-r);bb.max.set(x+r,y+hi+r,z+r);B.shapecast({intersectsBounds:b=>b.intersectsBox(bb),intersectsTriangle:(t,i)=>{if(t.closestPointToSegment(seg,c1,c2)<r){f=i;return true}}});return f};
    const D=.7,fl=W.region==='flame',X0=fl?-340:-292,Z0=fl?-660:-545,NX=Math.ceil((fl?680:584)/D),NZ=Math.ceil((fl?708:560)/D);
    const sH=new Hash(12),oH=new Hash(12);solid.forEach((o,i)=>sH.add(i,[o.x-o.r-1,0,o.z-o.r-1,o.x+o.r+1,0,o.z+o.r+1]));obbs.forEach((o,i)=>oH.add(i,[o.x-o.R-1,0,o.z-o.R-1,o.x+o.R+1,0,o.z+o.R+1]));
    const q0={x:0,y:0,z:0},blocked=(x,y,z)=>{q0.x=x;q0.y=y;q0.z=z;return W.push(q0,.28)>.1};W.caps=caps;
    const flo=(x,z,y)=>{const g=Math.max(W.ground(x,z,y),W.floorAt(x,z,y,.5,400));/* nothing steep in between */return y-g>1&&W.crosses(x,y,z,x,g+.1,z)?y+99:g};
    const L=new Set,key=(i,j,y)=>(i*4096+j)*512+Math.round(y/1.2)+40;
    const Q=[[Math.round((0-X0)/D),Math.round(((fl?34:4)-Z0)/D),{y:fl?8:0}]],seen=[],inv={};
    while(Q.length){const[i,j,c]=Q.pop();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const I2=i+a,J=j+b;if(I2<0||J<0||I2>=NX||J>=NZ)continue;const x=X0+I2*D,z=Z0+J*D,xm=x-a*D/2,zm=z-b*D/2,ym=flo(xm,zm,c.y);if(ym-c.y>.86||blocked(xm,ym,zm))continue;const y=flo(x,z,ym);if(y-ym>.86)continue;const k=key(I2,J,y);if(L.has(k))continue;{const X=X0+i*D,Z=Z0+j*D,Y=Math.max(c.y,y);if(W.crosses(X,Y,Z,x,Y,z))continue}
      if(blocked(x,y,z)){if(caps(x,y,z,.9,.3,1.9)<0&&!FOL.some(o=>o.s>.8&&Math.hypot(o.x-x,o.z-z)<o.s*1.3))cl(inv,'nothing visible',[x,y,z]);continue}L.add(k);const n=[I2,J,{y,from:c,at:[x,z]}];Q.push(n);seen.push(n)}}
    /* truly inside something closed: the first surface met is a back side in nearly every direction */
    const rayI=new T.Ray,vD=new T.Vector3,within=(x,y,z)=>{let k=0;for(let a=0;a<14;a++){rayI.origin.set(x,y+1.1,z);const e=a<10?0:.55;rayI.direction.set(Math.sin(a*.63+.1)*Math.cos(e),Math.sin(e),Math.cos(a*.63+.1)*Math.cos(e));const h=B.raycastFirst(rayI,T.DoubleSide);if(h&&h.face.normal.dot(rayI.direction)>0)k++}return k>=11};
    W.within=within;W.own=(x,y,z)=>{rayI.origin.set(x,y+1.1,z);rayI.direction.set(.8,.1,.6).normalize();const h=B.raycastFirst(rayI,T.DoubleSide);return h?own(h.faceIndex):''};
    const en={};let ne=0;for(const[i,j,c]of seen){const x=X0+i*D,z=Z0+j*D;if(within(x,c.y,z)){ne++;const T=[];for(let q=c,i=0;q&&i<40;q=q.from,i++){if(q.at){T.push([...q.at,q.y].map(v=>+v.toFixed(1)).join('/'));if(!within(q.at[0],q.y,q.at[1]))break}}cl(en,'in '+W.own(x,c.y,z)+' came '+T.slice(-3).join('<'),[x,c.y,z])}}out.enteredCells=ne;out.reallyInside=list(en);
    const th={};for(const[i,j,c]of seen){const x=X0+i*D,z=Z0+j*D,f=caps(x,c.y,z,.12);if(f>=0)cl(th,own(f),[x,c.y,z])}
    const inb={};for(const[i,j,c]of seen){const x=X0+i*D,z=Z0+j*D;for(const o of obbs){if(o.hard||Math.abs(o.x-x)>o.R||Math.abs(o.z-z)>o.R||c.y>o.top-3||o.hz<1.5||o.hx<1.5)continue;const dx=x-o.x,dz=z-o.z;if(Math.abs(dx*o.c-dz*o.s)<o.hx-1.3&&Math.abs(dx*o.s+dz*o.c)<o.hz-1.3)cl(inb,`inside building ${o.x.toFixed(0)},${o.z.toFixed(0)} size ${o.hx.toFixed(1)}x${o.hz.toFixed(1)}`,[x,c.y,z]);if(Math.abs(dx*o.c-dz*o.s)<o.hx-1.3&&Math.abs(dx*o.s+dz*o.c)<o.hz-1.3&&!o.trace){const T=[];for(let q=c,i=0;q&&i<14;q=q.from,i++)T.push(q.at?[...q.at,q.y].map(v=>+v.toFixed(1)).join('/'):'start');o.trace=T;(out.entered??={})[`${o.x.toFixed(0)},${o.z.toFixed(0)}`]=[`ry c${o.c.toFixed(2)} s${o.s.toFixed(2)} top ${o.top.toFixed(1)}`,T.join(' < ')]}}}
    out.insideBuildings=list(inb);
    out.walkThrough=list(th);out.invisibleWalls=list(inv);out.cells=seen.length;W.A=A}
  return out}
