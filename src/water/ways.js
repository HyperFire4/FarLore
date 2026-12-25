/* Swift currents: roads of bright water that carry a swimmer round the whole city. Swim into one and it takes you along, steer out sideways to leave */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,mix,ss,V} from '../world/palette.js';
import {S,U,SEA,SEAU,NOISE} from '../world/ink.js';
import {SW} from '../world/swim.js';

const ring=[];for(let i=0;i<20;i++){const a=i/20*2*PI;ring.push([sin(a)*343,66+20*sin(a*3)+(abs(sin(a))<.4&&cos(a)>0?14:0),cos(a)*343])}
const wide=[];for(let i=0;i<30;i++){const a=i/30*2*PI;{const x=sin(a)*1010,z=cos(a)*985-40,/* high over the arena, the harbour and the reactor */up=max(0,1-min(hypot(x+655,z-640),hypot(x-730,z-660)*1.1,hypot(x+930,z+330))/330);wide.push([x,mix(58+38*sin(a*4+1),142,min(1,up*1.5)),z])}}
export const WAYS=[ring,wide,[[112,40,680],[72,100,585],[20,195,470],[0,300,250],[0,345,0],[0,300,-270],[0,200,-560],[30,175,-800],[190,120,-980],[520,70,-860],[740,60,-560],[770,80,-160],[735,90,120],[715,60,380],[560,40,560],[340,40,740],[180,30,770]]].map(P0=>{const cv=new T.CatmullRomCurve3(P0.map(p=>V(...p)),true,'centripetal');cv.arcLengthDivisions=1500;const L=cv.getLength(),n=Math.round(L/4),pt=[],dir=[];for(let i=0;i<n;i++){pt.push(cv.getPointAt(i/n));dir.push(cv.getTangentAt(i/n))}return{L,n,pt,dir,step:L/n,cv}});
export const nearWay=(x,z)=>{let m=999;for(const w of WAYS)for(let i=0;i<w.n;i+=4){const p=w.pt[i];m=min(m,hypot(p.x-x,p.z-z)+max(0,p.y-150))}return m};
export const wayAt=(p,W=11)=>{for(const w of WAYS)for(let i=0;i<w.n;i+=3){const q=w.pt[i];if(abs(q.x-p.x)>W+8||abs(q.z-p.z)>W+8||abs(q.y-p.y)>W+8)continue;let b=i,e=1e9;for(let j=i-3;j<=i+6;j++){const k=(j+w.n)%w.n,o=w.pt[k],d=(o.x-p.x)**2+(o.y-p.y)**2+(o.z-p.z)**2;if(d<e){e=d;b=k}}e=Math.sqrt(e);if(e<W)return{w,i:b,d:e}}return null};
/* how fast the water moves at a point, or null. In metres a second */
export const SPEED=112;
const out={x:0,y:0,z:0};let k=0,cool=0,want=null;
export const flow=(p,dt)=>{cool-=dt;const h=wayAt({x:p.x,y:p.y+1,z:p.z});if(!h){k=max(0,k-dt*2);return null}const d=h.w.dir[h.i],c=h.w.pt[h.i];/* only while he does not push against it */const own=hypot(SW.x,SW.y,SW.z),al=own>3?(SW.x*d.x+SW.y*d.y+SW.z*d.z)/own:1;const g=al<-.35?0:1;k+=((g)-k)*min(1,dt*1.6);const e=(1-ss(7,11,h.d))*k,f=SPEED*e;/* a gentle pull to the middle, that gives way when he steers out */const q=own>3&&al<.75?.35:2.6;out.x=d.x*f+(c.x-p.x)*q*e;out.y=d.y*f+(c.y-p.y-1)*q*e;out.z=d.z*f+(c.z-p.z)*q*e;
 /* the view follows the bend */if(!ST.FPV&&e>.5&&hypot(d.x,d.z)>.3){const a=Math.atan2(d.x,d.z)+PI;let o=a-ST.yaw;o=Math.atan2(sin(o),cos(o));if(abs(o)<1.2)ST.yaw+=o*min(1,dt*1.5)}return out};
export const drawWays=()=>{for(const w of WAYS){const g=new T.TubeGeometry(w.cv,Math.round(w.L/6),7.4,12,true),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*Math.round(w.L/200)*20,u.getY(i)*12);
 const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{uT:U.time,uGlow:U.glow,uBl:U.bl,...SEAU},vertexShader:'varying vec3 wp,n;varying vec2 u;void main(){u=uv;wp=position;n=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader:NOISE+SEA+`uniform float uT,uGlow,uBl;varying vec3 wp,n;varying vec2 u;float st(float x,float y,float s){float r=floor(x),h=fract(sin(r*91.7+s)*4375.5),q=fract(y*.12*(.6+.8*h)-uT*(1.9+1.6*h)+h*7.);return smoothstep(.0,.55,q)*smoothstep(1.,.9,q)*smoothstep(.5,.1,abs(fract(x)-.5))*step(.35,h);}
  void main(){vec3 d=wp-cameraPosition;float L=length(d);d/=L;float f=1.-abs(dot(normalize(n),d));float a=st(u.y*2.+u.x*.15,u.x,1.)*.75+st(u.y*3.-u.x*.1,u.x,5.)*.4,w=sn(vec3(wp.xz*.05,wp.y*.05-uT*.8));vec3 c=mix(vec3(.05,.50,.62),vec3(.55,1.,.95),a)*(a+.10*f*f+.10*w*f);float s=seaF(cameraPosition,d,L);gl_FragColor=vec4(c*(1.-s*.85)*(.42+.5*uGlow)*mix(1.,uBl,.35*a)*smoothstep(2.,16.,L),1.);\n#include <colorspace_fragment>\n}`}));m.renderOrder=6;m.frustumCulled=true;S.add(m)}};
