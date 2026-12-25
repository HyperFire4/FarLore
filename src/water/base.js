/* What the kingdom stands on: the sea floor in tiles, the paved floors with their canals, and the domes of light */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {sin,cos,abs,min,max,hypot,atan2,mix,ss,rnd,V,now} from '../world/palette.js';
import {S,U,mat,inkM,cam,SEA,SEAU,NOISE} from '../world/ink.js';
import {tag,view,fwd} from '../world/kit.js';
import {chunk} from '../world/blocks.js';
import {DOMES,D,G,H,HI,HALL,GATE,TERR,BED,LEVEL,domeAt,inside,inFloor,rim} from './land.js';
import {K,TAU,PEARL,GOLD,SEAG,C,M4,put,box,cyl,lathe,loft,wire,bare,soft,pillar,scallop,finial} from './kit.js';

const geo=(p,n,u,cc,ix,k,c)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(n)g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);if(!n)g.computeVertexNormals();tag(g,C(c),k);if(cc)g.setAttribute('color',new T.Float32BufferAttribute(cc,3));return g};
/* ---- sea floor: tiles of 40 cells, each in a fine and a plain version, all in one draw ---- */
const N=40;let sheet=null;const TILES=[];
const c1=C('#9fb3ab'),c2=C('#7e93a6'),c3=C('#b9b79c'),q0=new T.Color();
const patch=(I,J,st)=>{const w=N/st,s=G.s,h=G.h,at=(i,j)=>h[min(G.nz-1,max(0,j))*G.nx+min(G.nx-1,max(0,i))],p=[],n=[],u=[],cc=[],ix=[];
 const add=(X,Z,dy)=>{const x=G.x+X*s,z=G.z+Z*s,y=at(X,Z),v=V(at(X-st,Z)-at(X+st,Z),2*s*st,at(X,Z-st)-at(X,Z+st)).normalize();p.push(x,y-dy,z);n.push(v.x,v.y,v.z);u.push(9,ss(-20,-90,y)*.8+.25);q0.copy(c1).lerp(c3,ss(-.2,.8,sin(x*.013+1)*cos(z*.015))).lerp(c2,ss(-60,-150,y));cc.push(q0.r,q0.g,q0.b)};
 for(let j=0;j<=w;j++)for(let i=0;i<=w;i++)add(I+i*st,J+j*st,0);
 const hid=(i,j)=>{const x=G.x+(I+i*st)*s,z=G.z+(J+j*st)*s,l=st*s;return[[0,0],[l,0],[0,l],[l,l]].every(([a,b])=>domeAt(x+a,z+b,2)||inFloor(x+a,z+b)&&hypot(x+a-TERR.x,z+b-TERR.z)<TERR.r-4)};
 for(let j=0;j<w;j++)for(let i=0;i<w;i++)if(!hid(i,j)){const k=j*(w+1)+i,l=k+w+1;ix.push(k,l,k+1,l,l+1,k+1)}if(!ix.length)return null;
 const ring=[];for(let i=0;i<w;i++)ring.push([i,0]);for(let i=0;i<w;i++)ring.push([w,i]);for(let i=w;i>0;i--)ring.push([i,w]);for(let i=w;i>0;i--)ring.push([0,i]);const o=p.length/3;for(const[i,j]of ring)add(I+i*st,J+j*st,st>2?26:st>1?14:8);ring.forEach(([i,j],k)=>{const m=(k+1)%ring.length,a=j*(w+1)+i,b=ring[m][1]*(w+1)+ring[m][0];ix.push(a,b,o+k,b,o+m,o+k)});
 return geo(p,n,u,cc,ix,K.floor,'#fff')};
export const drawFloor=()=>{TILES.length=0;const L=[];let nv=0,ni=0;for(let J=0;J<G.nz-1;J+=N)for(let I=0;I<G.nx-1;I+=N){const t={x:G.x+(I+N/2)*G.s,z:G.z+(J+N/2)*G.s,id:[],lv:-1};TILES.push(t);for(const[k,st]of[[0,1],[1,2],[2,4]]){const g=patch(I,J,st);if(!g)continue;L.push([t,k,g]);nv+=g.attributes.position.count;ni+=g.index.count}}
 sheet=new T.BatchedMesh(L.length,nv,ni,mat);sheet.sortObjects=false;sheet.frustumCulled=false;sheet.receiveShadow=true;const one=new T.Matrix4();for(const[t,k,g]of L){const id=sheet.addInstance(sheet.addGeometry(g));sheet.setMatrixAt(id,one);sheet.setVisibleAt(id,false);t.id[k]=id}S.add(sheet)};
let ck=0;const moveFloor=p=>{if(ck++%4)return;for(const t of TILES){const d=hypot(max(0,abs(p.x-t.x)-120),max(0,abs(p.z-t.z)-120)),lv=d<170?0:d<560?1:2;if(lv===t.lv||t.id[lv]===undefined)continue;if(t.lv>=0&&t.id[t.lv]!==undefined)sheet.setVisibleAt(t.id[t.lv],false);t.lv=lv;sheet.setVisibleAt(t.id[lv],true)}};

/* ---- paved floors. Squares are cut along the line where the canal begins, so the bank is smooth ---- */
const clip=(p,f)=>{const o=[],e=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],x=f(a),y=f(b);if(x>=0)o.push(a);if(x>=0!==y>=0){const t=x/(x-y),m=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];o.push(m);e.push(m)}}return[o,e]};
export const drawPaving=()=>{for(const d of DOMES){const R=d.r+9,F={p:[],u:[],ix:[]},W={p:[],u:[],ix:[]},B={p:[],u:[],ix:[]},L={p:[],u:[],ix:[]},can=(u,v)=>{const c=d.canal(u,v);return c},poly=(o,q,y)=>{const k=o.p.length/3;for(const[u,v]of q){o.p.push(d.x+u,y,d.z+v);o.u.push(abs(can(u,v)),hypot(u,v))}for(let i=1;i<q.length-1;i++)o.ix.push(k,k+i+1,k+i)};
  const put4=(o,a,b,c,e,uv)=>{const k=o.p.length/3;for(const q of[a,b,c,e]){o.p.push(...q);o.u.push(...(uv??[0,0]))}o.ix.push(k,k+1,k+2,k,k+2,k+3)};
  const cell=(u,v,s)=>{const m=can(u+s/2,v+s/2);if(s>3.1&&abs(m)<s*1.6+1){const h=s/2;cell(u,v,h);cell(u+h,v,h);cell(u,v+h,h);cell(u+h,v+h,h);return}
   let q=[[u,v],[u+s,v],[u+s,v+s],[u,v+s]];const far=q.map(([a,b])=>hypot(a,b));if(min(...far)>R)return;if(max(...far)>R)q=clip(q,([a,b])=>R-hypot(a,b))[0];if(q.length<3)return;
   const[dry,e]=clip(q,([a,b])=>can(a,b)),wet=clip(q,([a,b])=>-can(a,b))[0];if(dry.length>2)poly(F,dry,d.y);if(wet.length>2)poly(W,wet,d.y+LEVEL);
   if(e.length===2){let[a,b]=e;const g=(x,y)=>[can(x+.2,y)-can(x-.2,y),can(x,y+.2)-can(x,y-.2)],n=g(...a);if((b[0]-a[0])*n[1]-(b[1]-a[1])*n[0]>0)[a,b]=[b,a];const X=([x,y],o,h)=>{const m=g(x,y),l=hypot(...m)||1;return[d.x+x+m[0]/l*o,d.y+h,d.z+y+m[1]/l*o]};
    /* bank, kerb and the line of light under it */
    put4(B,X(a,0,-BED),X(b,0,-BED),X(b,0,.22),X(a,0,.22));put4(B,X(a,0,.22),X(b,0,.22),X(b,.75,.22),X(a,.75,.22));put4(B,X(a,.75,.22),X(b,.75,.22),X(b,.8,-.02),X(a,.8,-.02));put4(L,X(a,-.03,-.32),X(b,-.03,-.32),X(b,-.03,-.10),X(a,-.03,-.10),[0,0])}};
  for(let u=-Math.ceil(R/12)*12;u<R;u+=12)for(let v=-Math.ceil(R/12)*12;v<R;v+=12)cell(u,v,12);
  const parts=[[F,K.pave,d.id==='garden'?'#a9d8b4':d.id==='star'?'#b9c4ea':d.id==='pearl'?'#f0d3d0':d.id==='harbour'?'#d8dcd6':'#ecdcc6'],[W,K.canal,'#19b8c9'],[B,K.pearl,'#fbf4e6'],[L,K.glow,SEAG]].filter(([o])=>o.ix.length).map(([o,k,c])=>geo(o.p,null,o.u,null,o.ix,k,c).toNonIndexed());
  const n=parts.reduce((a,g)=>a+g.attributes.position.count,0),g=new T.BufferGeometry();for(const[k,s]of[['position',3],['normal',3],['uv',2],['color',3],['kind',1]]){const a=new Float32Array(n*s);let o=0;for(const q of parts){a.set(q.attributes[k].array,o);o+=q.attributes[k].array.length}g.setAttribute(k,new T.BufferAttribute(a,s))}
  const m=new T.Mesh(g,mat);m.receiveShadow=true;S.add(m)}};

/* ---- the skin of the domes: light that holds back the sea. One draw for all ---- */
export const HIT={value:Array.from({length:4},()=>new T.Vector4(0,-9e3,0,-99))};let hi=0;
export const onSkin=()=>{HIT.value[hi++%4].set(P.x,P.y+1,P.z,ST.time)};
const RIBS=d=>d.small?8:d.r>200?24:16;
export const drawDomes=()=>{const n=DOMES.length,I=(g,m)=>{const i=new T.InstancedMesh(g,m,n);i.frustumCulled=false;DOMES.forEach((d,k)=>i.setMatrixAt(k,new T.Matrix4().makeScale(d.r,d.r*HI,d.r).setPosition(d.x,d.y,d.z)));S.add(i);return i};
 const g=new T.SphereGeometry(1,72,26,0,TAU,0,TAU/4);
 const skin=I(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:U.time,uGlow:U.glow,uBl:U.bl,uHit:HIT,uSun:U.sun,...SEAU},vertexShader:'varying vec3 wp,wn,o;varying float r;void main(){o=position;vec4 w=instanceMatrix*vec4(position,1.);wp=w.xyz;r=length(instanceMatrix[0].xyz);wn=normalize(position*vec3(1.,1.05,1.));gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:NOISE+SEA+`uniform float uT,uGlow,uBl,uSun;uniform vec4 uHit[4];varying vec3 wp,wn,o;varying float r;void main(){vec3 v=cameraPosition-wp;float L=length(v);v/=L;float nv=dot(normalize(wn),v),f=pow(max(0.,1.-abs(nv)),2.4);bool ins=nv<0.;
   float a=atan(o.x,o.z),y=asin(clamp(o.y,0.,1.));/* cells of light, faint, that flow upwards */vec2 q=vec2(a*r/22.,y*r/22.);vec3 c6=vor(q+vec2(0.,-uT*.05));float line=smoothstep(.06,.0,c6.x)*(.35+.65*sin(uT*.7+c6.y*6.28)*sin(uT*.7+c6.y*6.28));
   float w=sn(vec3(wp.xy*.03,uT*.25)+wp.z*.03);vec3 c=mix(vec3(.10,.62,.80),vec3(.62,1.,1.),f*.8+.3*w);float al=(ins?.03:.055)+f*(ins?.26:.36)+line*.10+.10*smoothstep(.55,.75,w)*f;
   float base=exp(-o.y*r*.09);al+=base*.35;/* at night the light of the streets fills the dome from below */float gl=exp(-o.y*4.5)*min(1.,uGlow)*(ins?.045:.18);al+=gl;c=mix(c,vec3(.30,.85,1.),gl);c=mix(c,vec3(.55,1.,1.),base);float hot=base*.5+line*.3;
   for(int i=0;i<4;i++){float t=uT-uHit[i].w,d=length(wp-uHit[i].xyz);if(t<3.){float k=smoothstep(2.2,.0,abs(d-t*9.))*(1.-t/3.)+.8*smoothstep(1.6,.0,abs(d-t*5.))*(1.-t/3.);al+=k*.8;c=mix(c,vec3(.8,1.,1.),k);hot+=k;}}
   c*=(.55+.45*min(1.,uSun+uGlow*.4))*(1.+hot*(uBl-1.));vec3 d=-v;float sf=seaF(cameraPosition,d,L);c=mix(c,seaC(d),sf*.9);gl_FragColor=vec4(c,clamp(al,0.,.92)*(1.-sf*.55)*mix(.12,1.,smoothstep(2.,15.,L)));
#include <colorspace_fragment>
}`}));skin.renderOrder=4;
 /* golden ribs, and lines of light between them */
 for(const small of[0,1]){const L=DOMES.filter(d=>!!d.small===!!small),o=ST.bin;ST.bin=[];const n=small?8:16,R=1.002;for(let i=0;i<n;i++){const a=(i+.5)/n*TAU,Q=[];for(let j=0;j<=9;j++){const t=j/9*(TAU/4-.10);Q.push(V(sin(a)*cos(t)*R,sin(t)*R,cos(a)*cos(t)*R))}wire(GOLD,K.gold,Q,small?.0075:.0042,20,5,small?.004:.0024)}
  for(const t of small?[.75]:[.42,.86]){const Q=[];for(let i=0;i<32;i++)Q.push(V(sin(i/32*TAU)*cos(t)*R,sin(t)*R,cos(i/32*TAU)*cos(t)*R));wire(GOLD,K.gold,Q,small?.0055:.003,small?48:96,4,small?.0055:.003,true)}
  put(new T.TorusGeometry(.10,.011,6,28).rotateX(TAU/4),GOLD,K.gold,M4(0,.996,0));bare(()=>{put(new T.OctahedronGeometry(.045),SEAG,K.glow,M4(0,1.0,0,[1,1.3,1]))});
  const g=T.BufferGeometry&&merge(ST.bin),h=shell(ST.bin);ST.bin=o;for(const[q,m]of[[g,mat],[h,inkM]]){const i=new T.InstancedMesh(q,m,L.length);i.frustumCulled=false;L.forEach((d,k)=>i.setMatrixAt(k,new T.Matrix4().makeScale(d.r,d.r*HI,d.r).setPosition(d.x,d.y,d.z)));S.add(i)}}
 /* the ring each dome stands in: pearl and gold, with crystals. Eight ways lead out into the sea */
 for(const d of DOMES)chunk(()=>{const w=d.small?1.7:3.2,h=d.small?1.6:3,n=8,gap=(d.small?5:9)/d.r;for(let i=0;i<n;i++){const a0=i/n*TAU+gap,a1=(i+1)/n*TAU-gap,m=max(3,Math.round((a1-a0)*d.r/16)),R=[];for(let j=0;j<=m;j++){const a=mix(a0,a1,j/m);R.push([[d.r-.6,-3],[d.r-.6,h*.5],[d.r+.2,h*.62],[d.r+.5,h],[d.r+w*.7,h],[d.r+w,h*.6],[d.r+w*1.05,h*.2],[d.r+w*1.5,-1],[d.r+w*1.5,-7]].map(([q,y])=>[d.x+sin(a)*q,d.y+y,d.z+cos(a)*q]).reverse())}
   put(loft(R,{caps:true}),PEARL,K.pearl);
   for(const[q,y,r]of[[d.r+w*.6,h+.12,.32],[d.r+w*1.05,h*.45,.22]])wire(GOLD,K.gold,Array.from({length:m+1},(_,j)=>{const a=mix(a0,a1,j/m);return V(d.x+sin(a)*q,d.y+y,d.z+cos(a)*q)}),r*(d.small?.6:1),m,4);
   for(const a of[a0,a1]){const[x,y,z]=rim(d,a,d.r+w*.5);put(lathe([[1.5,-3],[1.5,.6],[1.1,1],[.9,h+2.2],[1.3,h+2.8],[1.3,h+3.3],[0,h+3.4]],8),PEARL,K.pearl,M4(x,y,z,d.small?[.6,.7,.6]:[1,1,1]));bare(()=>put(new T.OctahedronGeometry(1.1),SEAG,K.glow,M4(x,y+(h+5)*(d.small?.69:1),z,d.small?[.6,1,.6]:[1,1.7,1])))}
  }},3000)};
import {mergeGeometries as merge} from 'three/addons/utils/BufferGeometryUtils.js';
import {inkShell as shell} from '../world/kit.js';

/* ---- every frame: which floor tiles, and which two domes hold air near the eye ---- */
export const moveBase=cp=>{moveFloor(cp);let a=null,b=null;for(const d of DOMES){const k=(1-hypot((cp.x-d.x)/d.r,(cp.y-d.y)/(d.r*HI),(cp.z-d.z)/d.r))*d.r;d.k=k;if(!a||k>a.k){b=a;a=d}else if(!b||k>b.k)b=d}
 U.airA.value.set(a.x,a.y,a.z,a.r);U.airB.value.set(b.x,b.y,b.z,b.r);const f=d=>ss(-190,-10,d.k);U.airW.value.set(f(a),f(b));const hh=ss(10,-4,Math.max(abs(cp.x)-HALL.hw,HALL.z0-cp.z,cp.z-GATE.z,cp.y-HALL.h));U.seaF.value=now.far*mix(1,1.15,hh)};
