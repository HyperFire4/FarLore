/* Creatures that bend on the graphics card: a dragon follows its flight path, a bird beats its wings.
   Each needs one drawing and one outline, whatever it does, so they cost very little */
import * as T from 'three';
import {mat,inkM,ramp,U,wear,kindsOf} from '../world/ink.js';

export const NS=48,DLEN=46;
const DRAGON=`attribute vec3 aux;uniform vec3 uC[${NS}];uniform vec3 uN[${NS}];uniform float uK,uJaw,uTm,uPh;
void deform(inout vec3 p,inout vec3 n){float w=aux.x;
 p.x+=w*.34*sin(uTm*5.5+p.z*.9+p.y*1.7+uPh);p.y+=w*.24*sin(uTm*4.7+p.z*1.15+p.x*2.);
 if(aux.y>.0){float a=uJaw*aux.y,c=cos(a),s=sin(a);vec2 q=p.yz-vec2(-.35,.5);p.yz=vec2(q.x*c-q.y*s,q.x*s+q.y*c)+vec2(-.35,.5);n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
 p.z+=aux.z*1.1*sin(uTm*1.7+uPh);p.y+=abs(aux.z)*.35*cos(uTm*1.7+uPh);
 float e=clamp(-p.z,0.,${DLEN}.),u=e*${((NS-3)/DLEN).toFixed(5)}+1.;int i=int(min(floor(u),${NS-3}.));float f=u-float(i);
 vec3 a=uC[i-1],b=uC[i],c=uC[i+1],d=uC[i+2];
 vec3 P=.5*(2.*b+(c-a)*f+(2.*a-5.*b+4.*c-d)*f*f+(3.*b-a-3.*c+d)*f*f*f),D=.5*((c-a)+2.*(2.*a-5.*b+4.*c-d)*f+3.*(3.*b-a-3.*c+d)*f*f);
 vec3 F=-normalize(D),Y=mix(uN[i],uN[i+1],f);Y=normalize(Y-F*dot(Y,F));vec3 X=cross(Y,F);
 p=P+(X*p.x+Y*p.y+F*(p.z+e))*uK;n=normalize(X*n.x+Y*n.y+F*n.z);}
`;
/* uWg: shoulder x, wrist distance, height of the wing, speed of the flutter. wg: lift of the arm, of the hand, phase */
const BIRD=`attribute vec3 aux;attribute vec3 wg;uniform vec4 uWg;uniform float uTm;
void deform(inout vec3 p,inout vec3 n){float w=aux.x;
 p.y+=w*(sin(uTm*uWg.w+p.z*.17+wg.z)*.9-w*.35);p.x+=w*cos(uTm*uWg.w*.8+p.z*.13+wg.z+p.x*.12)*.7;
 if(aux.z>.5){float sd=sign(p.x),d=max(0.,abs(p.x)-uWg.x),k=smoothstep(uWg.y*.7,uWg.y*1.35,d),a=wg.x*smoothstep(0.,uWg.x*.8,d),b=a+wg.y*k,o=max(0.,d-uWg.y);
  vec2 q=vec2(cos(a),sin(a))*(d-o)+vec2(cos(b),sin(b))*o;float y=p.y-uWg.z;p.x=sd*(min(abs(p.x),uWg.x)+q.x-sin(b)*y);p.y=uWg.z+q.y+cos(b)*y;float nx=n.x*sd;n.x=sd*(nx*cos(b)-n.y*sin(b));n.y=nx*sin(b)+n.y*cos(b);}}
`;
/* the giant phoenix has joints: three in the neck, hip, hock and toes in each leg, shoulder and wrist in each wing, and a train that bends.
   aux.x flutter, aux.y how far up the neck (above 0) or how much it belongs to a leg (below 0, -2 for bare leg and talons), aux.z wing.
   uWi, one for each side: lift of the arm, of the hand, folding, lag of the trailing feathers. uLe: hip, hock, toes, grip. uAb: legs leaning sideways.
   uNe: neck at the base, in the middle, at the head, turn of the head. uNf: turn of the neck, tilt of the head.
   uTa: train up or down at its root, sideways curve, fan. uDr: train hanging down: how much, from where, over what length */
const PHOENIX=`attribute vec3 aux;uniform vec4 uWi[2],uLe[2],uNe;uniform vec2 uAb,uNf;uniform vec3 uTa,uDr;uniform float uTm;
void rot(inout vec2 p,inout vec2 n,vec2 o,float a){float c=cos(a),s=sin(a);mat2 m=mat2(c,s,-s,c);p=o+m*(p-o);n=m*n;}
#define RX(o,a) {vec2 P=p.yz,N=n.yz;rot(P,N,o,a);p.yz=P;n.yz=N;}
#define RY(o,a) {vec2 P=p.zx,N=n.zx;rot(P,N,o,a);p.zx=P;n.zx=N;}
#define RZ(o,a) {vec2 P=p.xy,N=n.xy;rot(P,N,o,a);p.xy=P;n.xy=N;}
void deform(inout vec3 p,inout vec3 n){float w=aux.x,d=max(0.,-5.-p.z);int e=p.x>0.?0:1;float sd=p.x>0.?1.:-1.;
 if(aux.z>.5){vec4 g=uWi[e];p.y+=w*(sin(uTm*1.7+p.z*.17)*.9-w*.35);p.x*=sd;n.x*=sd;
  float o=max(0.,p.x-1.9),root=smoothstep(0.,5.,o);p.y-=g.w*root*(3.4-p.z)*(.45+.045*o);n.z-=g.w*root*n.y;
  float k=smoothstep(8.5,17.5,o),f=g.z;RY(vec2(3.4,16.4),1.25*f*k)
  o=max(0.,p.x-1.9);float c=1.-.52*f,L=14.5,u=min(o,L);p.z-=f*2.2*sin(u*.2167);o=u*c+max(0.,o-L);k=smoothstep(8.5*c,17.5*c,o);
  float a=g.x*smoothstep(0.,3.,o),b=a+g.y*k,h=max(0.,o-L*c),y=p.y-1.4;vec2 q=vec2(cos(a),sin(a))*(o-h)+vec2(cos(b),sin(b))*h;
  p.x=min(p.x,1.9)+q.x-sin(b)*y;p.y=1.4+q.y+cos(b)*y;n.xy=vec2(n.x*cos(b)-n.y*sin(b),n.x*sin(b)+n.y*cos(b));p.x*=sd;n.x*=sd;}
 else if(aux.y<0.){vec4 g=uLe[e];float h=min(1.,-aux.y);
  if(aux.y<-1.5){float r=p.z+1.2;RX(vec2(-8.1,-1.2),g.w*clamp(r*1.4,-1.,1.)*smoothstep(7.4,8.1,-p.y))
   RX(vec2(-8.1,-1.2),g.z*smoothstep(7.6,8.1,-p.y))RX(vec2(-5.5,-1.8),g.y*smoothstep(5.1,5.9,-p.y))}
  p.x+=(e==0?uAb.x:uAb.y)*h*max(0.,-p.y-2.);RX(vec2(-2.,-1.),g.x*h)}
 else if(aux.y>0.){float s=aux.y,m=smoothstep(.80,.92,s),i=smoothstep(.44,.76,s),b=smoothstep(.12,.44,s);
  p.x+=w*.5*sin(uTm*1.9+p.z*.6);p.y+=w*.3*sin(uTm*2.3+p.z*.5);
  RZ(vec2(0.,7.6),uNf.y*m)RY(vec2(6.,0.),uNe.w*m)RX(vec2(7.3,5.8),uNe.z*m)RY(vec2(5.,0.),uNf.x*i)RX(vec2(4.6,5.),uNe.y*i)RX(vec2(1.6,3.4),uNe.x*b)}
 else if(d>0.){float v=d/33.;p.x*=1.+uTa.z*min(1.,v*2.);p.y+=w*(sin(uTm*1.5-d*.17+p.x*.05)*1.1-w*.35);p.x+=v*v*2.6*sin(uTm*.95-d*.13)+w*.5*sin(uTm*1.8-d*.2+p.x*.4);
  /* hanging down over the edge of the nest: straight, then a bow, then straight again */
  float u=clamp(d-uDr.y,0.,uDr.z),a=uDr.x*u/uDr.z,r=uDr.z/max(uDr.x,.001),y=p.y,z=min(d,uDr.y)+(uDr.x<.002?u:r*sin(a))+cos(a)*max(0.,d-uDr.y-uDr.z);
  p.y=y*cos(a)-(uDr.x<.002?0.:r*(1.-cos(a)))-sin(a)*max(0.,d-uDr.y-uDr.z);p.z=-5.-z-y*sin(a);n.yz=vec2(n.y*cos(a)+n.z*sin(a),n.z*cos(a)-n.y*sin(a));
  RX(vec2(.3,-4.),uTa.x*smoothstep(0.,6.,d))
  /* and the whole train follows the turn it has flown */
  d=max(0.,-5.-p.z);a=uTa.y*d;float t=abs(a)<.002?d:sin(a)/uTa.y,x=p.x;p.x=(abs(a)<.002?0.:(1.-cos(a))/uTa.y)+x*cos(a);p.z=-5.-t+x*sin(a);n.xz=vec2(n.x*cos(a)-n.z*sin(a),n.z*cos(a)+n.x*sin(a));}}
`;
/* which part of the phoenix hangs on which joint. Every feather moves as one piece with the spot it grows from */
const rig=g=>{const p=g.attributes.position,x=g.attributes.aux,kd=g.attributes.kind,I=g.index.array,n=p.count,up=new Uint32Array(n),N=[[0,1.4],[1.4,3.7],[3.9,4.9],[6.3,5.3],[8.2,6.6]],len=[0];for(let i=0;i<n;i++)up[i]=i;for(let i=1;i<5;i++)len[i]=len[i-1]+Math.hypot(N[i][0]-N[i-1][0],N[i][1]-N[i-1][1]);
 const top=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},join=(a,b)=>{a=top(a);b=top(b);if(a!==b)up[b]=a};
 /* sharp edges have a vertex for each side, so join by place as well */
 const at=new Map;for(let i=0;i<n;i++){const k=kd.getX(i)+','+Math.round(p.getX(i)*500)+','+Math.round(p.getY(i)*500)+','+Math.round(p.getZ(i)*500),o=at.get(k);o===undefined?at.set(k,i):join(o,i)}for(let i=0;i<I.length;i+=3){join(I[i],I[i+1]);join(I[i],I[i+2])}
 const size=new Uint32Array(n),best=new Float32Array(n).fill(1e9),S=new Float32Array(n),low=new Float32Array(n);
 const neck=i=>{const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);let d=1e9,s=0;for(let j=1;j<5;j++){const[a,b]=N[j-1],[c,e]=N[j],q=Math.min(1,Math.max(0,((Y-a)*(c-a)+(Z-b)*(e-b))/((c-a)**2+(e-b)**2))),r=Math.hypot(X,Y-a-q*(c-a),Z-b-q*(e-b));if(r<d){d=r;s=(len[j-1]+q*(len[j]-len[j-1]))/len[4]}}return[d,s]},leg=y=>{const q=Math.min(1,Math.max(0,(-y-2.3)/1.9));return q*q*(3-2*q)};
 for(let i=0;i<n;i++){const r=top(i),[d,s]=neck(i);size[r]++;if(d<best[r]){best[r]=d;S[r]=s;low[r]=p.getY(i)}}
 for(let i=0;i<n;i++){if(x.getZ(i)>.5)continue;const r=top(i),X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),body=size[r]>900,s=body?neck(i)[1]:S[r],y=body?Y:low[r];let v=0;
  if(Z>-5&&Y<-2&&Z<2&&Math.abs(X)<4.6&&(kd.getX(i)!==10||Y<-4))v=kd.getX(i)===10?-2:-leg(y);else if(Z>-3&&s>.1&&(!body||Y>.4))v=s;x.setY(i,v)}};
const make=(code,uni,...shapes)=>{const id=code===DRAGON?'dragon':code===PHOENIX?'phoenix':'bird';
 const a=new T.MeshToonMaterial({gradientMap:ramp,vertexColors:true,side:T.DoubleSide});a.onBeforeCompile=s=>{mat.onBeforeCompile(s);Object.assign(s.uniforms,uni);s.vertexShader=code+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 pD=position,objectNormal=normal;deform(pD,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=pD;').replace('vec4(position,1.);wn=normal;','vec4(pD,1.);wn=objectNormal;').replace('mat3(instanceMatrix)*normal','mat3(instanceMatrix)*objectNormal')};a.customProgramCacheKey=()=>'live-'+id;
 const b=new T.MeshBasicMaterial({side:T.BackSide});b.color=inkM.color;b.onBeforeCompile=s=>{inkM.onBeforeCompile(s);Object.assign(s.uniforms,uni);s.vertexShader=code+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position,nD=normal;deform(transformed,nD);').replace('vec3 nn=normal;','vec3 nn=nD;')};b.customProgramCacheKey=()=>'live-ink-'+id;
 return[wear(a,kindsOf(...shapes)),wear(b)]};
const v3=n=>Array.from({length:n},()=>new T.Vector3());
/* g, lo: near and far shape */
export const dragonMesh=(g,lo,k,ph)=>{const u={uC:{value:v3(NS)},uN:{value:v3(NS)},uK:{value:k},uJaw:{value:0},uTm:U.time,uPh:{value:ph}},[a,b]=make(DRAGON,u,g,lo),G=new T.Group(),near=[new T.Mesh(g,a),new T.Mesh(g,b)],far=[new T.Mesh(lo,a),new T.Mesh(lo,b)];for(const m of[...near,...far]){m.frustumCulled=false;G.add(m)}return{G,u,near,far}};
/* a group of birds with one shape. wing: [shoulder, wrist, height, flutter speed] */
export const birdMesh=(g,n,wing)=>{g=g.clone();const wg=new T.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);g.setAttribute('wg',wg);const[a,b]=make(BIRD,{uWg:{value:new T.Vector4(...wing)},uTm:U.time},g),A=new T.InstancedMesh(g,a,n),B=new T.InstancedMesh(g,b,n);B.instanceMatrix=A.instanceMatrix;A.instanceMatrix.setUsage(T.DynamicDrawUsage);A.frustumCulled=B.frustumCulled=false;return{A,B,wg}};
/* the giant phoenix, one drawing and one outline. What its joints do is up to the flight, see beasts.js */
export const phoenixMesh=g=>{g=g.clone();rig(g);const v=T.Vector4,u={uWi:{value:[new v,new v]},uLe:{value:[new v,new v]},uAb:{value:new T.Vector2},uNe:{value:new v},uNf:{value:new T.Vector2},uTa:{value:new T.Vector3},uDr:{value:new T.Vector3(0,12,14)},uTm:U.time},[a,b]=make(PHOENIX,u,g),A=new T.Mesh(g,a),B=new T.Mesh(g,b),G=new T.Group;for(const m of[A,B]){m.frustumCulled=false;G.add(m)}return{G,u}};
