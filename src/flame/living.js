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
const make=(code,uni,...shapes)=>{const id=code===DRAGON?'dragon':'bird';
 const a=new T.MeshToonMaterial({gradientMap:ramp,vertexColors:true,side:T.DoubleSide});a.onBeforeCompile=s=>{mat.onBeforeCompile(s);Object.assign(s.uniforms,uni);s.vertexShader=code+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 pD=position,objectNormal=normal;deform(pD,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=pD;').replace('vec4(position,1.);wn=normal;','vec4(pD,1.);wn=objectNormal;').replace('mat3(instanceMatrix)*normal','mat3(instanceMatrix)*objectNormal')};a.customProgramCacheKey=()=>'live-'+id;
 const b=new T.MeshBasicMaterial({side:T.BackSide});b.color=inkM.color;b.onBeforeCompile=s=>{inkM.onBeforeCompile(s);Object.assign(s.uniforms,uni);s.vertexShader=code+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position,nD=normal;deform(transformed,nD);').replace('vec3 nn=normal;','vec3 nn=nD;')};b.customProgramCacheKey=()=>'live-ink-'+id;
 return[wear(a,kindsOf(...shapes)),wear(b)]};
const v3=n=>Array.from({length:n},()=>new T.Vector3());
/* g, lo: near and far shape */
export const dragonMesh=(g,lo,k,ph)=>{const u={uC:{value:v3(NS)},uN:{value:v3(NS)},uK:{value:k},uJaw:{value:0},uTm:U.time,uPh:{value:ph}},[a,b]=make(DRAGON,u,g,lo),G=new T.Group(),near=[new T.Mesh(g,a),new T.Mesh(g,b)],far=[new T.Mesh(lo,a),new T.Mesh(lo,b)];for(const m of[...near,...far]){m.frustumCulled=false;G.add(m)}return{G,u,near,far}};
/* a group of birds with one shape. wing: [shoulder, wrist, height, flutter speed] */
export const birdMesh=(g,n,wing)=>{g=g.clone();const wg=new T.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);g.setAttribute('wg',wg);const[a,b]=make(BIRD,{uWg:{value:new T.Vector4(...wing)},uTm:U.time},g),A=new T.InstancedMesh(g,a,n),B=new T.InstancedMesh(g,b,n);B.instanceMatrix=A.instanceMatrix;A.instanceMatrix.setUsage(T.DynamicDrawUsage);A.frustumCulled=B.frustumCulled=false;return{A,B,wg}};
