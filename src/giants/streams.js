/* Wind roads. A stream of wind runs high over the city from one place to the next. Glide into it and it carries you, far faster than you can fly.
   Steer out of it sideways, or fold the glider, and it lets you go */
import * as T from 'three';
import {ST,P,intent} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,rr,rnd,now} from '../world/palette.js';
import {S,U} from '../world/ink.js';
import {TOWER,LEDGE} from './land.js';
import {rad,TOP} from './spire.js';
import {spot} from './under.js';

const spiral=()=>{const p=[],turns=2.6,n=60;for(let i=0;i<=n;i++){const t=i/n,y=60+(TOP+70-60)*t,a=.25+t*turns*2*PI,r=rad(min(1890,y))+mix(170,95,t);p.push([TOWER.x+sin(a)*r,TOWER.y+y,TOWER.z+cos(a)*r])}/* at the end it bends in over the palace and sets you down in the court */const l=p.at(-1),q=[TOWER.x+34,TOP+66,TOWER.z+86];p.push([mix(l[0],q[0],.55),TOP+92,mix(l[2],q[2],.55)],q);return p};
/* name, colour, speed, points */
export const ROADS=()=>[
 {n:'kings',gold:0,v:62,p:[[0,LEDGE.y+26,2742],[0,LEDGE.y-20,2640],[0,360,2440],[0,240,2180],[0,190,1700],[0,176,1250],[0,150,980],[-10,110,800],[0,74,660]]},
 {n:'north',gold:0,v:82,p:[[60,250,610],[40,330,520],[0,352,300],[0,348,-200],[0,340,-700],[0,352,-1130],[0,300,-1420],[20,190,-1720],[60,120,-1850]]},
 {n:'round',gold:0,v:92,loop:1,p:[[0,330,2520],[-640,300,2300],[-1220,290,1840],[-1740,280,1050],[-1960,300,240],[-1950,300,-640],[-1700,300,-1420],[-1180,320,-2060],[-660,320,-2180],[-420,330,-1900],[0,340,-1620],[420,330,-1900],[660,320,-2180],[1180,320,-2060],[1700,300,-1420],[1950,300,-640],[1960,300,240],[1740,280,1050],[1220,290,1840],[640,300,2300]]},
 {n:'spire',gold:1,v:100,p:spiral()},
 /* down into the gorge and along it, under and over its bridges, to the river */
 {n:'deep',gold:0,v:48,p:[[-.98,442,72],[-1.12,330,40],[-1.27,225,-70],[-1.5,215,-190],[-1.72,215,-290],[-1.96,215,-450],[-2.14,215,-560],[-2.36,215,-720],[-2.56,215,-820],[-2.76,212,-905],[-2.9,205,-945]].map(([a,u,y])=>{const p=spot(a,u);return[p.x,y,p.z]})}];
let R=[],mesh=null;const W=26;
export const makeStreams=()=>{R=ROADS().map(r=>{const c=new T.CatmullRomCurve3(r.p.map(p=>new T.Vector3(...p)),!!r.loop,'centripetal'),L=c.getLength(),n=Math.round(L/14),q=c.getSpacedPoints(n);if(r.loop)q.pop();return{...r,L,q,n:q.length,d:L/n,cool:0}});
 const p=[],t=[],e=[],col=[],ix=[];for(const r of R){const N=r.gold?9:6,step=2,m=Math.floor(r.n/step),end=r.loop?m:m-1;for(let k=0;k<N;k++){const ph=k/N*2*PI,o=p.length/3,rr0=r.gold?rr(3,15):rr(4,15),w=r.gold?rr(1.1,2.8):rr(.6,1.6),off=rnd();for(let i=0;i<=end;i++){const a=r.q[(i*step)%r.n],b=r.q[Math.min(i*step+1,r.loop?1e9:r.n-1)%r.n]??a,b0=r.q[r.loop?(i*step-1+r.n)%r.n:max(0,i*step-1)],tx=b.x-b0.x,ty=b.y-b0.y,tz=b.z-b0.z,l=hypot(tx,ty,tz)||1,T1=[tx/l,ty/l,tz/l],sd=hypot(T1[0],T1[2])||1,sx=T1[2]/sd,sz=-T1[0]/sd,an=ph+i*step*r.d*.0085*(k%2?1:.7),cx=cos(an)*rr0,cy=sin(an)*rr0,x=a.x+sx*cx,y=a.y+cy,z=a.z+sz*cx,s=i*step*r.d;for(const q of[-1,1]){p.push(x,y,z);t.push(...T1);e.push(q*w,s/260+off*7,r.loop?1:ss(0,120,s)*ss(r.L,r.L-120,s));col.push(r.gold)}if(i<end){const k=o+i*2;ix.push(k,k+1,k+2,k+2,k+1,k+3)}}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('q',new T.Float32BufferAttribute(t,3));g.setAttribute('e',new T.Float32BufferAttribute(e,3));g.setAttribute('g',new T.Float32BufferAttribute(col,1));g.setIndex(ix);
 mesh=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:U.time,c:{value:now.ca},n:U.spi},vertexShader:'uniform float t;attribute vec3 q,e;attribute float g;varying float a,k,d,x;void main(){vec4 m=viewMatrix*vec4(position,1.);d=-m.z;vec3 v=normalize(cross(q,cameraPosition-position)+1e-4);float f=fract(e.y-t*.24),b=smoothstep(0.,.12,f)*(1.-smoothstep(.45,.98,f));a=e.z*b;k=g;x=sign(e.x);m=viewMatrix*vec4(position+v*e.x*(.35+.65*b)*(1.+max(d,0.)*.0011),1.);gl_Position=projectionMatrix*m;}',fragmentShader:'uniform vec3 c;uniform float n;varying float a,k,d,x;void main(){vec3 w=mix(mix(vec3(.93,.98,.90),c,.2),vec3(.55,1.,.97),n),o=mix(vec3(1.,.74,.26),vec3(1.,.83,.45),.5+.5*x);float f=a*smoothstep(6.,40.,d)*mix(.62*(1.-smoothstep(900.,2600.,d)),.92*(1.-.55*smoothstep(1500.,7000.,d)),k)*(1.-.4*abs(x));if(f<.01)discard;gl_FragColor=vec4(mix(w,o,k),f);\n#include <colorspace_fragment>\n}'}));mesh.frustumCulled=false;mesh.renderOrder=7;S.add(mesh)};
/* on: the road that carries him, i: how far along, in steps, x, y: off its middle, v: speed */
const now1={on:null,i:0,x:0,y:0,v:0};
export const onStream=()=>now1.on?.n;
export const leaveStream=()=>{if(now1.on)now1.on.cool=1.6;now1.on=null};
const point=(r,s)=>{const n=r.n;s=r.loop?(s%n+n)%n:min(n-1.001,max(0,s));const i=Math.floor(s),f=s-i,a=r.q[i],b=r.q[(i+1)%n];return[mix(a.x,b.x,f),mix(a.y,b.y,f),mix(a.z,b.z,f),b.x-a.x,b.y-a.y,b.z-a.z]};
/* moves him along with the stream. Returns true while it holds him */
export const stream=dt=>{for(const r of R)r.cool=max(0,r.cool-dt);if(ST.mode!=='play'||P.ride||P.gr||P.swim&&!P.gl){now1.on=null;return false}
 const g=now1;if(!g.on){if(!P.gl)return false;let best=W+4,hit=null,at=0;for(const r of R){if(r.cool)continue;for(let i=0;i<r.n;i++){const q=r.q[i],dx=q.x-P.x;if(dx>40||dx<-40)continue;const d=hypot(dx,q.y-P.y,q.z-P.z);if(d<best&&(r.loop||i<r.n-12)){best=d;hit=r;at=i}}}if(!hit)return false;g.on=hit;g.i=at;g.v=max(12,P.v);const q=point(hit,at),l=hypot(q[3],q[5])||1,sx=q[5]/l,sz=-q[3]/l;g.x=(P.x-q[0])*sx+(P.z-q[2])*sz;g.y=P.y-q[1]}
 const r=g.on;if(!P.gl){leaveStream();return false}
 g.v+=(r.v-g.v)*(1-Math.exp(-.9*dt));g.i+=g.v*dt/r.d;if(!r.loop&&g.i>=r.n-2){P.v=min(23,g.v);P.vy=0;r.cool=4;g.on=null;return false}
 const q=point(r,g.i),l=hypot(q[3],q[5])||1,sx=q[5]/l,sz=-q[3]/l,{s}=intent();
 /* leaning to a side moves him across the stream. Without that it draws him to its middle */
 g.x+=-s*26*dt;if(abs(s)<.1)g.x*=Math.exp(-.8*dt);g.y*=Math.exp(-1.1*dt);if(abs(g.x)>W){leaveStream();P.v=23;return false}
 P.x=q[0]+sx*g.x;P.y=q[1]+g.y;P.z=q[2]+sz*g.x;P.vy=0;P.v=min(23,max(P.v,18));P.held=1;const a=atan2(q[3],q[5]);P.a+=atan2(sin(a-P.a),cos(a-P.a))*min(1,dt*5);if(!ST.drag&&ST.lookT>.8)ST.yaw+=atan2(sin(a+PI-ST.yaw),cos(a+PI-ST.yaw))*min(1,dt*2.4);return true};
