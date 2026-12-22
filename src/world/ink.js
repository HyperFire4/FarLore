/* Renderer and the comic material: hard shadows, hatching, ink marks and outlines */
import * as T from 'three';
import {ST} from './state.js';
import {$,min,now} from './palette.js';

/* =============== RENDERER AND COMIC MATERIAL =============== */
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});ST.pr=min(devicePixelRatio,1.5);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
const S=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.15,3000);S.fog=new T.Fog('#fff',100,900);
const sun=new T.DirectionalLight(),amb=new T.HemisphereLight();S.add(sun,sun.target,amb);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0008;sun.shadow.normalBias=.1;Object.assign(sun.shadow.camera,{left:-62,right:62,top:62,bottom:-62,near:1,far:320});
const ramp=new T.DataTexture(new Uint8Array([20,20,255,255]),4,1,T.RedFormat);ramp.minFilter=ramp.magFilter=T.NearestFilter;ramp.needsUpdate=true;
const U={sun:{value:1},hatch:{value:0},ink:{value:now.ink},w:{value:3},res:{value:new T.Vector2(1,1)},px:{value:1},time:{value:0},glow:{value:0},gold:{value:0}};
const NOISE=`float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
vec3 vor(vec2 x){vec2 n=floor(x),f=fract(x);float a=8.,b=8.;vec2 id=n;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+h2(n+g)*.8-f;float d=dot(r,r);if(d<a){b=a;a=d;id=n+g;}else if(d<b)b=d;}return vec3(sqrt(b)-sqrt(a),h2(id));}
`;
/* kinds: 0 plain 1 roof 2 stone 3 wood 4 land 5 glow 6 falls 8 leaves. Detail is drawn as ink marks, not texture. */
const mat=new T.MeshToonMaterial({gradientMap:ramp,vertexColors:true,side:T.DoubleSide});
mat.onBeforeCompile=s=>{Object.assign(s.uniforms,{uSun:U.sun,uHatch:U.hatch,uInk:U.ink,uPx:U.px,uT:U.time,uGlow:U.glow,uGold:U.gold});
 s.vertexShader='attribute float kind;varying float vK;varying vec3 wp,wn;varying vec2 vU;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vK=kind;vU=uv;vec4 W=vec4(position,1.);wn=normal;
 #ifdef USE_INSTANCING
 W=instanceMatrix*W;wn=normalize(mat3(instanceMatrix)*normal);
 #endif
 wp=(modelMatrix*W).xyz;`);
 s.fragmentShader='uniform float uSun,uHatch,uPx,uT,uGlow,uGold;uniform vec3 uInk;varying float vK;varying vec3 wp,wn;varying vec2 vU;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float K=floor(vK+.5),dist=length(vViewPosition),near=1.-smoothstep(38.,85.,dist),mark=0.;vec3 c=diffuseColor.rgb;vec3 an=abs(wn);vec2 q=an.x>an.z?wp.zy:wp.xy;
 if(K==1.){float ry=vU.y*10.,rw=floor(ry),cx=vU.x*56.+mod(rw,2.)*.5,r=h3(vec3(floor(cx),rw,3.));c*=r>.8?1.12:r<.14?.86:1.;mark=max(step(.88,fract(ry))*step(.22,h3(vec3(floor(cx*.5),rw,8.))),step(.9,fract(cx))*step(.55,r));}
 if(K==2.){float y=q.y/.85,rw=floor(y),x=q.x/1.6+mod(rw,2.)*.5+h3(vec3(rw,1.,2.)),r=h3(vec3(floor(x),rw,7.));vec2 f=vec2(fract(x),fract(y));if(an.y<.7){c*=r>.8?.88:1.;mark=max(step(f.x,.05),step(f.y,.08))*step(.5,r);}}
 if(K==3.){float l=floor(q.x*4.);mark=step(.86,fract(q.x*4.+.25*sin(q.y*1.7+l)))*step(.45,h3(vec3(l,floor(q.y*.7),2.)));}
 if(K==4.){float up=normalize(wn).y,wob=sin(wp.x*.7+sin(wp.z*.5))*.22+sin(wp.z*.9+wp.x*.3)*.2;
  if(vU.x+wob<0.){vec3 v=vor(wp.xz*.55);c=mix(vec3(.80,.64,.40),vec3(.70,.53,.32),step(.62,v.y));mark=1.-step(.075,v.x);}
  else if(vU.x+wob<.4)mark=1.;
  else if(up<.72){c=mix(vec3(.38,.40,.46),vec3(.30,.32,.38),step(.5,fract(wp.y*.28+wob*.2)));}
  else{float b=sin(wp.x*.09+2.*sin(wp.z*.05))*sin(wp.z*.08+1.5*sin(wp.x*.06));if(b>.35)c*=vec3(1.18,1.1,.8);vec2 g=wp.xz*1.3,i=floor(g),o=fract(g)-h2(i)*.7-.15;mark=step(abs(o.x-o.y*.3),.05)*step(abs(o.y),.17)*step(.6,h2(i+7.).x);}}
 if(K==8.){vec3 g=wp*1.15,i=floor(g);vec3 o=fract(g)-.5;float r=h3(i);c*=r>.82?1.14:1.;mark=step(.7,r)*step(abs(length(o.xy+vec2(0.,.12))-.3),.05)*step(0.,o.y);}
 if(K==6.){float a=sin(vU.x*37.+sin(vU.y*9.+uT*3.)*1.2)+sin(vU.x*83.+vU.y*3.);float d=fract(vU.y*2.2+uT*.55+sin(vU.x*21.)*.3);c=a>.55||d>.86?vec3(1.):a>-.6?vec3(.55,.84,.98):vec3(.2,.6,.9);}
 c=mix(c,(dot(c,vec3(.35,.45,.2))*.75+.12)*vec3(1.45,.98,.5)+c*.12,uGold*(K==4.||K==8.?1.:.45)*step(K,8.5));
 c=mix(c,uInk,mark*near*(K==4.||K==8.?.5:.72));
 diffuseColor.rgb=c;`).replace('#include <opaque_fragment>',`
 float lit=dot(reflectedLight.directDiffuse,vec3(.33))/max(dot(diffuseColor.rgb,vec3(.33)),.02)/uSun;
 vec2 hq=gl_FragCoord.xy/uPx;float ln=step(.72,fract((hq.x+hq.y)/8.));
 outgoingLight=mix(outgoingLight,uInk,ln*uHatch*(1.-smoothstep(.2,.3,lit))*.75*(1.-.75*smoothstep(60.,260.,dist)));
 if(K==5.){float bar=vU.x>-9.?max(step(abs(vU.x),.05),step(.93,fract(vU.y*1.3+.2))):0.;outgoingLight=mix(diffuseColor.rgb*mix(.5,1.35,min(1.,uGlow)),uInk,bar*.85*step(dist,90.));}
 if(K==6.)outgoingLight=mix(outgoingLight,diffuseColor.rgb*(.55+.45*min(1.,uSun)),.6);
 #include <opaque_fragment>`)};
const inkM=new T.MeshBasicMaterial({side:T.BackSide});inkM.color=now.ink;inkM.onBeforeCompile=s=>{Object.assign(s.uniforms,{uW:U.w,uRes:U.res});s.vertexShader='uniform float uW;uniform vec2 uRes;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 vec3 nn=normal;float sheet=abs(length(normal)-1.)>.4?1.:0.;
 #ifdef USE_SKINNING
 nn=objectNormal;
 #endif
 #ifdef USE_INSTANCING
 nn=mat3(instanceMatrix)*nn;
 #endif
 vec4 cn=projectionMatrix*modelViewMatrix*vec4(nn,0.);gl_Position.xy+=normalize(cn.xy+1e-5)*(length(normal)<.5?0.:uW)*2./uRes*mix(min(gl_Position.w,26.),gl_Position.w,.12);
 if(sheet>0.){float zz=mvPosition.z*1.002-.012;gl_Position.z=(projectionMatrix[2][2]*zz+projectionMatrix[3][2])/(-zz)*gl_Position.w;}`)};

export {R,S,cam,sun,amb,ramp,U,NOISE,mat,inkM};
