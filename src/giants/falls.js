/* Everything about falling water: how it leaves its lip in a bow, the white foam and the spray where it lands,
   and the way of the canals down the gorge, street by street, until they reach the river */
import * as TT from 'three';
import {PI,sin,cos,abs,min,max,hypot,mix,ss,rnd,rr} from '../world/palette.js';
import {ST} from '../world/state.js';
import {S,U} from '../world/ink.js';
import {chunk} from '../world/blocks.js';
import {FLOCKS} from '../forest/flock.js';
import {RIM,WIDE,CANAL,SRC,NEWF,OLDF,STEPS_NEW,STEPS_OLD,POOLS,SPANS,ring,spot,away,across,stream,H} from './land.js';
import {blind,taper} from './outer.js';
import {T,C,M4,put,box,lathe,at,cut,arch,soft,voussoir,drapes,W1,W2,W3,BLOCK,CARVE,STILL} from './kit.js';

/* where water lands: x, y, z, width, height of the fall */
const LAND=[];
/* white water. x,y,z: the middle of the lip, h: how far down the water below is, dir: where it runs, o: how far out it lands.
   uv: metres across and seconds since it left the lip; colour: how near the side, how far down, foam or not */
export const fall=(x,y,z,w,h,dir=0,o=2,{foam=1,spray=1}={})=>{const nx=8,ny=14,p=[],u=[],c=[],ix=[],rows=[[-1,-.06,0,0]];for(let i=0;i<=ny;i++){const t=i/ny;rows.push([o*t,-h*t*t,t*Math.sqrt(2*h/9.8),t])}rows.push([o*1.015,-h-1.6,1.02*Math.sqrt(2*h/9.8),1]);
 const ph=x*.37+z*.21;for(const[j,[Z,Y,s,t=0]]of rows.entries())for(let i=0;i<=nx;i++){const X=i/nx*2-1,k=min(1,max(0,t*4));p.push(X*w/2*(1+.14*t)+k*.03*w*sin(t*9+X*2+ph),Y+(t?0:.05),Z+k*(.9*(1-X*X)+.5*sin(X*6+ph)*t));u.push(X*w/2,s);c.push(abs(X),t,0);if(i<nx&&j<rows.length-1){const a=j*(nx+1)+i,b=a+nx+1;ix.push(a,b,a+1,a+1,b,b+1)}}
 const add=(p,u,c,ix,m)=>{let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();g=g.toNonIndexed();const k=g.attributes.color;const n=ST.noInk;ST.noInk=true;soft(()=>put(g,'#ffffff',40,m));ST.noInk=n;ST.bin.at(-1).setAttribute('color',k)};
 add(p,u,c,ix,M4(x,y,z,[1,1,1],[0,dir,0]));const X=x+sin(dir)*o,Z=z+cos(dir)*o;
 if(foam){/* where it strikes the water below */const n=22,a=[0,0,0],b=[0,0],e=[0,0,1],q=[],rx=w*.62+3,rz=min(11,w*.32+3);for(let i=0;i<=n;i++){const t=i/n*2*PI;a.push(cos(t)*rx,0,sin(t)*rz+rz*.25);b.push(cos(t)*rx,sin(t)*rz);e.push(1,0,1);if(i<n)q.push(0,i+2,i+1)}add(a,b,e,q,M4(X,y-h+.16,Z,[1,1,1],[0,dir,0]))}
 if(spray)LAND.push([X,y-h,Z,w,h,dir])};
/* fine spray drifting up from every place where water lands. One draw for all */
let SP=null;export const makeSpray=()=>{const p=[],k=[];for(const[x,y,z,w,h,d]of LAND){const n=Math.round(min(16,5+w*.25)),big=min(1.6,.45+h/260);for(let i=0;i<n;i++){const X=rr(-.55,.55)*w,Z=rr(-2,5);p.push(x+cos(d)*X+sin(d)*Z,y,z-sin(d)*X+cos(d)*Z);k.push(rnd(),(4+w*.22)*big*rr(.7,1.3),(5+w*.35)*big)}}LAND.length=0;
 const g=new TT.BufferGeometry();g.setAttribute('position',new TT.Float32BufferAttribute(p,3));g.setAttribute('k',new TT.Float32BufferAttribute(k,3));
 SP=new TT.Points(g,new TT.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:U.time,px:U.px,n:U.spi},vertexShader:'uniform float t,px;attribute vec3 k;varying float a,s;void main(){float c=fract(t*(.10+.05*k.x)+k.x*7.),u=c*(2.-c);vec3 p=position;p.y+=u*k.z*1.5-k.y*.2;p.x+=sin(k.x*40.+t*.3)*k.y*.4*c;p.z+=cos(k.x*61.+t*.27)*k.y*.4*c;vec4 m=viewMatrix*vec4(p,1.);float d=-m.z;s=k.x;float r=k.y*(.45+.75*c);a=smoothstep(0.,.12,c)*(1.-c)*(1.-c)*.62*smoothstep(3.,22.,d)*(1.-smoothstep(1400.,2600.,d));gl_PointSize=min(px*r*1150./max(d,1.),340.);gl_Position=projectionMatrix*m;}',
  fragmentShader:'uniform float n;varying float a,s;void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.+.16*sin(atan(q.y,q.x)*5.+s*40.);float e=smoothstep(1.,.25,r);if(e*a<.01)discard;gl_FragColor=vec4(mix(vec3(.80,.87,.82),vec3(.22,.38,.42),n),e*a);\n#include <colorspace_fragment>\n}'}));SP.frustumCulled=false;SP.renderOrder=6;S.add(SP)};

/* a round basin with a raised rim, full of water. y: the ground, r: the rim's outer radius, up: how high the rim stands */
export const basin=(x,y,z,r,up=5,deep=8)=>{const w=y+up-1.7;at(x,y,z,0,()=>{put(lathe([[r-6.4,-deep],[r,-deep],[r,up-1.2],[r+.8,up-1],[r+.8,up],[r-3.4,up],[r-3.6,up-2.2],[r-6.2,up-2.4],[r-6.4,-deep]],30),W3,CARVE);const n=ST.noInk;ST.noInk=true;const g=new T.CircleGeometry(r-3.4,30).rotateX(-PI/2),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,ss(r-7,r-3.4,hypot(p.getX(i),p.getZ(i)))*.96,0);soft(()=>put(g,'#0c2a28',STILL,M4(0,up-1.7,0)));ST.noInk=n});POOLS.push([x,z,r-3.4,w]);return w};
/* a stone trough that carries water out of a wall. Built at the lip, looking towards +z. w: width of the water, back: how far it reaches into the wall */
export const spout=(w,back,k=1)=>{box(W2,BLOCK,0,-2.6*k,-back/2+.4,w+4.4*k,3.2*k,back+.8);for(const s of[-1,1])box(W3,CARVE,s*(w/2+1.3*k),-.2*k,-back/2,2.6*k,5*k,back);for(const s of[-1,1])box(W1,BLOCK,s*w*.34,-6*k,-back*.55,3.4*k,7*k,back*.62,0,-.32);const n=ST.noInk;ST.noInk=true;const g=new T.PlaneGeometry(w,back-1.4).rotateX(-PI/2),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,0,0);soft(()=>put(g,'#0c2a28',STILL,M4(0,0,-back/2-.7)));ST.noInk=n};

/* no trees or loose stones in the water, under a fall or in the middle of a bridge. Called when everything stands */
export const tidy=winds=>{const lines=SPANS.map(([a,u0,u1,y0,y1])=>{const p=spot(a,u0),q=spot(a,u1),L=hypot(q.x-p.x,q.z-p.z);return{x:p.x,z:p.z,ux:(q.x-p.x)/L,uz:(q.z-p.z)/L,L,y0,y1}});
 for(const v of FLOCKS){if(v.r>8.1)continue;v.list=v.list.filter(o=>{if(v.col===null&&v.r>=6)return true;/* what hangs on walls stays */const{x,y,z}=o;for(const[a,b,r,w]of POOLS)if(abs(y-w)<14&&hypot(x-a,z-b)<r+4)return false;
  /* nor over the foot of a rising wind */for(const[a,b,r]of winds)if(hypot(x-a,z-b)<r+1+o.s*1.4&&abs(y-H(a,b))<30)return false;
  const D=away(x,z);if(D<30||D>RIM+WIDE+30)return true;const s=stream(x,z,D),u=across(x,z,D);if(s.k&&s.l<(s.k>0?27:19)&&(u<0||u>250||u<196)&&abs(y-H(x,z))<9)return false;
  for(const b of lines){const t=(x-b.x)*b.ux+(z-b.z)*b.uz;if(t<-34||t>b.L+34||t>12&&t<b.L-12||abs((x-b.x)*b.uz-(z-b.z)*b.ux)>13)continue;if(abs(y-(t<20?b.y0:b.y1))<10)return false}return true})}};

/* ---------------- the way down the gorge ---------------- */
/* flat water in the beds across the streets. half: half its width */
export const streams=mesh=>{const p=[],n=[],u=[],ix=[],sheet=(a,u0,u1,y,half)=>{const N=10,M=max(2,Math.round(abs(u1-u0)/7)),b=ring(a),o=p.length/3;for(let j=0;j<=M;j++){const c=spot(a,mix(u0,u1,j/M));for(let i=0;i<=N;i++){const X=(i/N*2-1)*half,x=c.x+b.nz*X,z=c.z-b.nx*X;p.push(x,y,z);n.push(0,1,0);u.push(1-ss(0,2.6,y-H(x,z)),0);if(i<N&&j<M){const k=o+j*(N+1)+i;ix.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}}}};
 for(const a of NEWF){sheet(a,430.5,448,CANAL,20);for(const[u0,u1]of[[377,421],[325,365],[275,313]])sheet(a,u0-.5,u1,STEPS_NEW.find(s=>s[0]===u0)[2],22)}
 for(const a of OLDF){sheet(a,-78,-.5,SRC,16);for(const[u0,u1]of[[55,9],[111,67],[163,123]])sheet(a,u0+.5,u1,STEPS_OLD.find(s=>s[0]===u0)[2],14)}
 mesh(p,n,u,null,ix,STILL,C('#0c2a28'))};
/* a humped bridge of stone over the bed, along the street */
const crossing=(L,w,rise)=>{const h=x=>.3+rise*(1-(x/L)**2),n=12,up=[],dn=[];for(let i=0;i<=n;i++){const x=(i/n*2-1)*L;up.push([x,h(x)]);dn.push([x,abs(x)>L*.74?-6:h(x)-1.5])}cut([...up,...dn.reverse()],[],w,W2,BLOCK);
 for(const s of[-1,1]){const o=[],q=[];for(let i=0;i<=n;i++){const x=(i/n*2-1)*L*.96;o.push([x,h(x)+1.5]);q.push([x,h(x)-.9])}cut([...o,...q.reverse()],[],1.5,W3,CARVE,M4(0,0,s*(w/2-.4)));for(const e of[-1,1]){box(W2,BLOCK,e*L*.96,h(L*.96)+1.6,s*(w/2-.4),2.6,5,2.6);box(W3,CARVE,e*L*.96,h(L*.96)+4.4,s*(w/2-.4),3.4,.9,3.4)}}};
/* the great sluice where a canal of the new city ends: water runs out between two towers, one can walk over it */
const sluice=()=>{cut([[-78,-18],[-78,15],[-33,15],[-33,52],[33,52],[33,15],[78,15],[78,-18]],[arch(0,-17.9,40,38,.25,10)],13,W1,BLOCK);voussoir(0,-14,40,34.1,16,0,W3,.25,3.4);box(W2,BLOCK,0,-6.2,-4,40,18.6,4);
 for(const s of[-1,1]){taper(W1,BLOCK,-20,62,9.5,13,8,11,s*31);box(W3,CARVE,s*31,63,0,20,3.4,26);box(W1,BLOCK,s*31,69,0,13,9,17);put(new T.ConeGeometry(11,12,4).rotateY(PI/4),W3,CARVE,M4(s*31,79,0));box(W3,CARVE,s*56,15.6,1,46,2.4,13);for(const f of[0,PI])at(0,0,0,f,()=>blind(s*31,24,7,20,11.4,1.8,.4,8,3))}
 box(W3,CARVE,0,53,0,48,3,16);for(const f of[-1,1]){put(new T.TorusGeometry(5.6,1.2,6,22),W3,CARVE,M4(0,44,f*7.2,[1,1,.6]));drapes(-30,30,50,f*7.6,5,1.9,f>0?0:PI);drapes(-76,-38,13,f*7.6,3,1.6,f>0?0:PI);drapes(38,76,13,f*7.6,3,1.6,f>0?0:PI)}};
/* the mouth in the foot of the old wall */
const mouth=()=>{cut([[-21,-10],[-21,27],[21,27],[21,-10]],[arch(0,-9.9,20,20,.2,10)],16,W1,BLOCK);voussoir(0,-6,20,16.1,19,0,W3,.2,2.6);box(W3,CARVE,0,28,0,47,2.6,20);for(const s of[-1,1]){box(W2,BLOCK,s*19,8,0,7,38,20);box(W3,CARVE,s*19,30.5,0,9,3,22)}const n=ST.noInk;ST.noInk=true;put(new T.PlaneGeometry(22,34),'#151a17',0,M4(0,7,-6));ST.noInk=n;drapes(-18,18,26,8.6,4,1.5)};
export const waterways=()=>{for(const[i,a]of NEWF.entries()){const n=ring(a),P=(u,f,far=900)=>chunk(()=>{const p=spot(a,u);at(p.x,0,p.z,n.ry,f)},far);
  {const p=ring(a,RIM+WIDE+8);chunk(()=>at(p.x,0,p.z,n.ry,sluice),900)}
  for(const[u,y]of[[392,-110],[338,-330],[287,-600]])P(u,()=>at(0,y,0,0,()=>crossing(30,10,2.6)));P(248,()=>at(0,-984,0,0,()=>crossing(38,9,1.5)));
  chunk(()=>{for(const[u,v,y0,y1]of STEPS_NEW){const p=spot(a,u);fall(p.x,y0,p.z,u===431?39:41,y0-y1,n.ry+PI,u-v)}},2999)}
 for(const a of OLDF){const n=ring(a),P=(u,f)=>chunk(()=>{const p=spot(a,u);at(p.x,0,p.z,n.ry,f)},900);
  {const p=ring(a,44);chunk(()=>at(p.x,0,p.z,n.ry,mouth),900)}{const p=ring(a,86);chunk(()=>at(p.x,H(p.x+n.nz*24,p.z-n.nx*24)-.3,p.z,n.ry,()=>crossing(24,8,1.6)),900)}
  for(const[u,y]of[[37,-140],[94,-380],[148,-660]])P(u,()=>at(0,y,0,0,()=>crossing(21,9,2)));P(190,()=>at(0,-984,0,0,()=>crossing(30,7,1.2)));
  chunk(()=>{for(const[u,v,y0,y1]of STEPS_OLD){const p=spot(a,u);fall(p.x,y0,p.z,u<0?24:26,y0-y1,n.ry,v-u)}},2999)}};
