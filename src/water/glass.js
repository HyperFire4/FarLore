/* Clear walls that hold back the sea: the roof of the hall and the tunnels. Also the curtain of water in the gate */
import * as T from 'three';
import {S,U,SEA,SEAU,NOISE} from '../world/ink.js';

export const glassM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:U.time,uGlow:U.glow,uBl:U.bl,uSun:U.sun,...SEAU},vertexShader:'varying vec3 wp,wn;varying vec2 u;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;wn=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:NOISE+SEA+`uniform float uT,uGlow,uBl,uSun;varying vec3 wp,wn;varying vec2 u;void main(){vec3 v=cameraPosition-wp;float L=length(v);v/=L;float f=pow(max(0.,1.-abs(dot(normalize(wn),v))),2.2);
  /* bands of light run along it, and a net of fine lines */float band=smoothstep(.86,1.,sin(u.y*.11-uT*2.1)),g=max(smoothstep(.47,.5,abs(fract(u.x)-.5)),smoothstep(.485,.5,abs(fract(u.y*.125)-.5)));
  float w=sn(vec3(wp.xy*.09,uT*.3)+wp.z*.09);vec3 c=mix(vec3(.12,.66,.82),vec3(.72,1.,1.),f*.7+.3*w);float al=.05+f*.42+band*.16+g*.22+.10*smoothstep(.6,.75,w);c*=(.55+.45*min(1.,uSun+uGlow*.4))*(1.+(band*.35+f*.2)*(uBl-1.));
  vec3 d=-v;float sf=seaF(cameraPosition,d,L);c=mix(c,seaC(d),sf*.9);gl_FragColor=vec4(c,clamp(al,0.,.8)*(1.-sf*.6));\n#include <colorspace_fragment>\n}`});
/* a clear wall through rings of points. uv in cells across and metres along */
export const glassOf=g=>{const m=new T.Mesh(g,glassM);m.renderOrder=5;S.add(m);return m};
/* the curtain in the gate: water that stands upright, with rings that run outwards */
export const curtain=(x,y,z,r,ry=0)=>{const m=new T.Mesh(new T.CircleGeometry(r,72),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:U.time,uBl:U.bl},vertexShader:'varying vec2 p;varying vec3 e;void main(){p=position.xy;e=(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(e,1.);}',
 fragmentShader:NOISE+`uniform float uT,uBl;varying vec2 p;varying vec3 e;void main(){float r=length(p),R=${r.toFixed(1)},q=r/R,a=atan(p.y,p.x);float n=sn(vec3(p*.16,uT*.45)),m=sn(vec3(p*.42+n*3.,uT*.7));float w=sin(r*1.15-uT*2.6+n*7.+sin(a*5.+uT)*.7);float k=.5+.5*w;k=.55*k+.45*m;vec3 c=k>.72?vec3(.88,1.,1.):k>.56?vec3(.38,.93,1.):k>.38?vec3(.10,.68,.90):vec3(.05,.46,.76);float rim=smoothstep(.80,1.,q);c=mix(c,vec3(.75,1.,1.),rim*.8);/* close to the eye it opens, or it would lay a blue veil over the whole picture when one walks through */float al=(mix(.30,.62,smoothstep(.45,.8,k))+rim*.35)*smoothstep(3.,17.,length(e));gl_FragColor=vec4(c*mix(1.,uBl*.85,max(rim,smoothstep(.70,.80,k))),min(al,.95));\n#include <colorspace_fragment>\n}`}));m.position.set(x,y,z);m.rotation.y=ry;m.renderOrder=5;S.add(m);return m};
