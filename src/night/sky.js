/* The night over the city: a sky of its own with the giant moon, sheets of fog in the depths, smoke, the shine round every lamp, blue flames, and the ravens */
import * as T from 'three';
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,mix,ss,rnd,rr,V,now} from '../world/palette.js';
import {S,U,cam,NOISE} from '../world/ink.js';
import {C} from '../world/kit.js';
import {fires,fireM,fireI,fu} from '../world/fire.js';
import {BASIN,RAVENS,CATH,SQ,GATE,CHURCH,GRAVE,inBasin,gorge} from './land.js';

const none='#include <colorspace_fragment>',TAU=PI*2;
export const A={t:U.time,near:{value:200},far:{value:2400},hh:{value:540},fog:{value:now.low},top:{value:now.top},ink:{value:now.ink},inn:{value:0},moon:{value:V(0,.3,-1)},disc:{value:now.disc},ca:{value:now.ca},cb:{value:now.cb},px:U.px};
/* =============== SKY =============== */
let dome;const makeDome=()=>{dome=new T.Mesh(new T.SphereGeometry(100,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:A,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',
 fragmentShader:`uniform float t;uniform vec3 fog,top,moon,disc,ca,cb,ink;varying vec3 d;${NOISE}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*sn(vec3(p,float(i)*3.7));p=p*2.07+vec2(3.1,1.7);a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=v.y;vec3 c=mix(fog,top,smoothstep(.0,.62,y));
 float m=acos(clamp(dot(v,moon),-1.,1.))/.150;/* 1 at the rim */
 {vec2 g=vec2(atan(v.x,-v.z),asin(clamp(v.y,-1.,1.)))*62.,i=floor(g);vec2 o=fract(g)-.15-.7*h2(i);float r=h2(i+5.).x;if(r>.86&&y>.08)c+=vec3(.7,.8,1.)*smoothstep(.055+.05*(r-.86)*7.,.0,length(o))*(.55+.35*sin(t*1.5+r*300.))*smoothstep(1.2,2.6,m);}
 c+=disc*(.34*exp(-max(m-1.,0.)*1.05)+.13*exp(-max(m-1.,0.)*.33));
 /* clouds: two banks that drift, torn, bright where the moon stands behind them */
 vec2 q=v.xz/(max(y,.0)+.16);float w1=fb(q*.62+vec2(t*.008,0.)),w2=fb(q*1.15+vec2(t*.013,4.));
 float a=smoothstep(.46,.62,w1)*smoothstep(-.02,.10,y),b=smoothstep(.50,.60,w2)*smoothstep(.0,.16,y)*.7;
 if(m<1.){vec3 r=normalize(cross(vec3(0.,1.,0.),moon)),u=cross(moon,r);vec2 s=vec2(dot(v,r),dot(v,u))/.150;vec3 n=vec3(s,sqrt(max(0.,1.-dot(s,s))));
  float se=fb(s*1.35+7.3),de=fb(s*5.+2.),cr=(de-.5)*.30;for(int i=0;i<2;i++){float f=3.4+float(i)*3.8;vec2 g=n.xy*f+float(i)*5.,j=floor(g);vec2 r0=h2(j+float(i));float z=length(fract(g)-.35-.3*r0),R=.10+.13*r0.x;cr+=(smoothstep(R*1.7,R,z)*.07-smoothstep(R,R*.5,z)*.13)*step(.55,r0.y);}
  vec3 mc=disc*mix(1.10,.70,smoothstep(.42,.60,se))*(1.+cr)*(.80+.24*n.z);c=mix(c,mc,smoothstep(1.,.985,m));}
 vec3 lc=mix(cb,ca,smoothstep(3.6,.9,m)),e1=mix(cb*.55,lc,smoothstep(.70,.48,w1));c=mix(c,e1,a*(m<1.?.42:.80));c=mix(c,mix(cb*.8,lc*1.1,.5),b*(m<1.?.30:.5));
 c=mix(c,fog,smoothstep(.10,-.01,y));gl_FragColor=vec4(c,1.);\n${none}\n}`}));dome.frustumCulled=false;dome.renderOrder=-10;S.add(dome)};
/* =============== THE SEA OF FOG =============== wide sheets that lie over one another in the gorge and in the basin, and roll slowly. They hide the depths and let towers rise out of them */
let sea;const makeSea=()=>{const L=[];const add=(x,z,r,y,k)=>L.push([x,y,z,r,k]);
 for(let i=0;i<4;i++)add(BASIN.x,BASIN.z,175,-34+i*9,i*.27+.1);const G=[];for(let x=-560;x<=300;x+=95){let z=300;for(let k=-660;k<420;k+=8)if(gorge(x,k)[0]<gorge(x,z)[0])z=k;G.push([x,z])}for(let z=140;z>-620;z-=95){let x=250;for(let k=200;k<360;k+=6)if(gorge(k,z)[0]<gorge(x,z)[0])x=k;G.push([x,z])}
 for(const[x,z]of G)for(let i=0;i<3;i++)add(x+i*14,z,78,-46+i*11,i*.3+x*.013+z*.01);
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,0,-1,1,0,-1,1,0,1,-1,0,1],3));g.setIndex([0,2,1,0,3,2]);g.setAttribute('o',new T.InstancedBufferAttribute(new Float32Array(L.flat()),5));
 g.deleteAttribute('o');g.setAttribute('o',new T.InstancedBufferAttribute(new Float32Array(L.flatMap(l=>l.slice(0,4))),4));g.setAttribute('e',new T.InstancedBufferAttribute(new Float32Array(L.map(l=>l[4])),1));g.instanceCount=L.length;
 sea=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:A,vertexShader:'attribute vec4 o;attribute float e;varying vec2 u,w;varying float k,d;void main(){u=position.xz;k=e;vec3 p=o.xyz+vec3(u.x,0.,u.y)*o.w;w=p.xz;vec4 m=viewMatrix*vec4(p,1.);d=length(p-cameraPosition);gl_Position=projectionMatrix*m;}',
 fragmentShader:`uniform float t;uniform vec3 fog,ca;varying vec2 u,w;varying float k,d;${NOISE}
void main(){vec2 p=w*.016+k*7.+vec2(t*.012,t*.007);float n=.62*sn(vec3(p,k*3.+t*.03))+.38*sn(vec3(p*2.7,k*5.-t*.04));float a=smoothstep(.30,.66,n)*smoothstep(1.,.55,length(u))*.62*smoothstep(2.,26.,d);gl_FragColor=vec4(mix(fog*.92,ca,smoothstep(.45,.85,n)*.30),a);\n${none}\n}`}));sea.frustumCulled=false;sea.renderOrder=3;S.add(sea)};
/* =============== MIST IN THE STREETS =============== soft wisps that stand near the eye and are always round him */
let wisps;const makeWisps=()=>{const n=46,p=new Float32Array(n*3);for(let i=0;i<n;i++)p.set([rnd()*90,rnd(),rnd()*90],i*3);const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('o',new T.InstancedBufferAttribute(p,3));g.instanceCount=n;
 wisps=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...A,o0:{value:cam.position},gy:{value:0}},vertexShader:'attribute vec3 o;uniform float t,gy;uniform vec3 o0;varying vec2 u;varying float a,h;void main(){u=position.xy;vec3 p=vec3(o.x+t*.5,0.,o.z+t*.22),b=vec3(o0.x-45.,0.,o0.z-45.);p.xz=mod(p.xz-b.xz,90.)+b.xz;p.y=gy+.5+o.y*1.1;h=o.y;vec4 m=viewMatrix*vec4(p,1.);float d=-m.z;a=smoothstep(4.,11.,d)*smoothstep(44.,28.,d);m.xy+=position.xy*vec2(8.+5.*o.y,1.7+o.y);gl_Position=projectionMatrix*m;}',
 fragmentShader:`uniform float t,inn;uniform vec3 fog,ca;varying vec2 u;varying float a,h;${NOISE}
void main(){float n=sn(vec3(u.x*1.6+h*9.,u.y*1.3,t*.12+h*5.)),q=max(0.,1.-length(u*vec2(1.,1.)));gl_FragColor=vec4(mix(fog,ca,.22),a*q*smoothstep(.25,.75,n)*.40*(1.-inn));\n${none}\n}`}));wisps.frustumCulled=false;wisps.renderOrder=4;S.add(wisps)};
/* =============== SHINE =============== round every lamp and flame. list: x,y,z,size,strength,colour */
let halo;export const makeShine=L=>{const n=L.length,p=new Float32Array(n*3),q=new Float32Array(n*2),k=new Float32Array(n*3),c=new T.Color();L.forEach((l,i)=>{p.set(l.slice(0,3),i*3);q.set([l[3],l[4]],i*2);c.set(l[5]);k.set([c.r,c.g,c.b],i*3)});const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('q',new T.BufferAttribute(q,2));g.setAttribute('k',new T.BufferAttribute(k,3));
 halo=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:A,vertexShader:'attribute vec2 q;attribute vec3 k;uniform float t,near,far,hh;varying float c;varying vec3 h;void main(){vec4 m=modelViewMatrix*vec4(position,1.);float d=-m.z,r=q.x;h=k;gl_PointSize=min(hh*.8,r*projectionMatrix[1][1]*hh/max(d,.1));c=q.y*(.90+.10*sin(t*2.3+position.x*3.+position.z))*smoothstep(r*.3,r*1.5,d)*(1.-.75*smoothstep(80.,700.,d));if(gl_PointSize<1.2)c=0.;m.z+=min(r*.4,d*.3);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);vec4 b=projectionMatrix*m;gl_Position.z=b.z/b.w*gl_Position.w;}',fragmentShader:`varying float c;varying vec3 h;void main(){float d=length(gl_PointCoord-.5)*2.,a=max(0.,1.-d);gl_FragColor=vec4(h*c*(a*a*.62+.45*pow(a,5.)),1.);\n${none}\n}`}));halo.frustumCulled=false;halo.renderOrder=5;S.add(halo)};
/* =============== SMOKE =============== from the chimneys, thin and slow */
let smoke;export const makeSmoke=L=>{const g=new T.InstancedBufferGeometry(),p=[],ix=[],N=18;for(let i=0;i<=N;i++)for(const s of[-1,1]){p.push(s,i/N,0);if(i<N&&s<0){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.setAttribute('o',new T.InstancedBufferAttribute(new Float32Array(L.flatMap((l,i)=>[l[0],l[1],l[2],i*2.39])),4));g.instanceCount=L.length;
 smoke=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:A,vertexShader:`uniform float t;attribute vec4 o;varying float u,h,d;vec3 way(float h){float q=o.w,T=t*.35,a=sin(h*7.5-T*1.6+q)+.45*sin(h*15.-T*2.3+q*2.);return o.xyz+vec3(a*.8*h+h*h*3.6,h*9.,cos(h*6.-T+q)*.6*h+h*h*1.4);}
void main(){u=position.x;h=position.y;vec3 c=way(h),f=normalize(way(h+.03)-way(h-.03)),v=normalize(cameraPosition-c),s=normalize(cross(f,v));vec4 m=viewMatrix*vec4(c+s*u*(.24+1.3*h)*(1.+.2*sin(h*21.-t*1.5+o.w)),1.);d=-m.z;gl_Position=projectionMatrix*m;}`,
 fragmentShader:`uniform float near,far;uniform vec3 fog,ca;varying float u,h,d;void main(){float a=(1.-u*u)*.42*smoothstep(0.,.05,h)*(1.-smoothstep(.45,1.,h))*(1.-smoothstep(160.,420.,d));if(a<.01)discard;gl_FragColor=vec4(mix(fog,ca,.35),a);\n${none}\n}`}));smoke.frustumCulled=false;smoke.renderOrder=4;S.add(smoke)};
/* =============== RAVENS IN THE AIR =============== they wheel round the towers. The highest one carries a great spiral of them */
let birds;const makeBirds=()=>{const p=[],w=[],tri=(...v)=>{for(const[x,y,z,k]of v){p.push(x,y,z);w.push(k)}};
 const B=[[0,.02,.66],[.09,.06,.30],[0,.13,.30],[-.09,.06,.30],[.10,.03,-.15],[0,.11,-.15],[-.10,.03,-.15],[.16,.02,-.66],[-.16,.02,-.66]].map(a=>[...a,0]);tri(B[0],B[1],B[2],B[0],B[2],B[3],B[1],B[4],B[5],B[1],B[5],B[2],B[2],B[5],B[6],B[2],B[6],B[3],B[4],B[7],B[5],B[5],B[8],B[6],B[5],B[7],B[8],B[1],B[3],B[6],B[1],B[6],B[4]);
 for(const s of[-1,1]){const Q=[[s*.07,.07,.24,0],[s*.07,.07,-.18,0],[s*.62,.07,.32,.5],[s*.60,.07,-.24,.5],[s*1.28,.07,.12,1],[s*1.20,.07,-.06,1],[s*1.0,.07,-.10,.9],[s*1.06,.07,-.26,.9],[s*.80,.07,-.18,.75],[s*.84,.07,-.36,.75]];tri(Q[0],Q[2],Q[1],Q[1],Q[2],Q[3],Q[2],Q[4],Q[6],Q[4],Q[5],Q[6],Q[2],Q[6],Q[8],Q[6],Q[7],Q[8],Q[2],Q[8],Q[3],Q[8],Q[9],Q[3])}
 const L=[],T0=RAVENS[0];for(let i=0;i<260;i++){const h=i/260;L.push([T0.x,T0.y+18+h*62+rr(-4,4),T0.z,16+34*Math.abs(sin(h*5))+rr(-4,16),rnd()*TAU,1,rr(.8,1.25)])}
 for(const[x,y,z,r,n,s]of[[CATH.x,CATH.y+78,CATH.z-10,40,26,-1],[SQ.x-33,52,SQ.z-20,17,9,1],[GATE.x,34,GATE.z,30,12,-1],[CHURCH.x,100,CHURCH.z,34,16,1],[GRAVE.x,44,GRAVE.z,26,10,-1],[-330,70,-330,90,30,-1],[0,62,300,60,14,1]])for(let i=0;i<n;i++)L.push([x,y+rr(-9,11),z,r*rr(.6,1.3),i/n*TAU+rnd(),s,rr(.8,1.2)]);
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('w',new T.Float32BufferAttribute(w,1));g.setAttribute('o',new T.InstancedBufferAttribute(new Float32Array(L.flatMap(e=>e.slice(0,4))),4));g.setAttribute('e',new T.InstancedBufferAttribute(new Float32Array(L.flatMap(e=>e.slice(4))),3));g.instanceCount=L.length;
 birds=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:A,vertexShader:`uniform float t;attribute float w;attribute vec4 o;attribute vec3 e;varying float d,s;void main(){float a=e.x+t*e.y*e.z*6.5/o.w,g=smoothstep(-.2,.5,sin(t*.45*e.z+e.x*5.));vec3 p=position*1.15;p.y+=w*(.10+.6*g*sin(t*8.5*e.z+e.x*9.)+.12*(1.-g))*abs(position.x);s=w;float r=o.w*(1.+.12*sin(a*2.+e.x));vec3 f=vec3(cos(a),0.,-sin(a))*e.y,rt=vec3(f.z,0.,-f.x);float b=.32*e.y;vec3 u=normalize(vec3(0.,1.,0.)-b*rt*.9);vec3 c=vec3(o.x+sin(a)*r,o.y+2.5*sin(t*.3*e.z+e.x*3.),o.z+cos(a)*r);vec4 m=viewMatrix*vec4(c+rt*p.x+u*p.y+f*p.z,1.);d=-m.z;gl_Position=projectionMatrix*m;}`,fragmentShader:`uniform vec3 fog;varying float d,s;void main(){gl_FragColor=vec4(mix(mix(vec3(.006,.007,.016),vec3(.03,.04,.09),s*.8),fog,smoothstep(120.,900.,d)*.75),1.);\n${none}\n}`}));birds.frustumCulled=false;S.add(birds)};
/* =============== FLAMES =============== amber ones, and the blue ones of the guild */
const blueF=fireM.fragmentShader.replace('vec3(1.,.96,.55)','vec3(.92,1.,1.)').replace('vec3(1.,.72,.07)','vec3(.42,.86,1.)').replace('vec3(1.,.44,.02)','vec3(.10,.55,1.)').replace('vec3(1.,.24,.012)','vec3(.03,.26,.92)').replace('vec3(.84,.07,.015)','vec3(.02,.09,.55)');
const blueM=new T.ShaderMaterial({uniforms:{...fu,ow:{value:0}},vertexShader:fireM.vertexShader,fragmentShader:blueF}),blueI=new T.ShaderMaterial({uniforms:{...fu,ow:fireI.uniforms.ow,ink:{value:new T.Color('#04123a')}},vertexShader:fireM.vertexShader,fragmentShader:blueF,side:T.BackSide});
export const makeFlames=(blue,amber)=>{if(amber.length)fires(amber);if(blue.length){const a=fires(blue);a.material=blueM;S.children.at(-1).material=blueI}};
export const makeSky=()=>{makeDome();makeSea();makeWisps();makeBirds()};
let ins=0;export const indoors=()=>ins;
export const moveSky=(dt,room=0)=>{ins+=(room-ins)*(1-Math.exp(-dt*3));A.inn.value=ins;A.hh.value=U.res.value.y;A.near.value=now.near;A.far.value=now.far;
 /* the moon stands in the north. From afar it hangs behind the spires, from the foot of the cathedral it looks out between them */
 const d=hypot(cam.position.x-CATH.x,cam.position.z-CATH.z+0),h=cam.position.z>CATH.z?mix(.80,.27,ss(75,430,d)):.42;A.moon.value.set(.045*ss(60,300,d),Math.tan(min(1,h)*1.0),-1).normalize();
 wisps.material.uniforms.gy.value+=(P.y-wisps.material.uniforms.gy.value)*min(1,dt*2);wisps.visible=!ST.dim&&ins<.97;birds.visible=ins<.97;sea.visible=ins<.97;halo.visible=!ST.dim};
