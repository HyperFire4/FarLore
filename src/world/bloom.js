/* Real glow: the picture is drawn into a buffer that can hold light brighter than white, the bright part is blurred at quarter size
   and laid over it. Only for places that ask for it (bloom, in finish), and never on the lower drawing qualities */
import * as T from 'three';
import {ST} from './state.js';
import {R,U} from './ink.js';

const half={type:T.HalfFloatType,depthBuffer:false,generateMipmaps:false};
let main=null,A=[],B=[],w=0,h=0;const LEV=4;
const quad=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)));quad.frustumCulled=false;const scene=new T.Scene();scene.add(quad);const eye=new T.Camera();
const pass=(uniforms,f)=>new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+f});
/* what is brighter than white, with the edge softened so that small sparks do not flicker */
const pick=pass({t:{value:null},p:{value:new T.Vector2()}},'uniform sampler2D t;uniform vec2 p;vec3 g(vec2 o){vec3 c=texture2D(t,u+o*p).rgb;float m=c.r+c.g+c.b;/* one broken point (not a number) would be blurred over half the picture */if(!(m>=0.&&m<1e4))return vec3(0.);c=clamp(c,vec3(0.),vec3(6.));m=max(c.r,max(c.g,c.b));return c*smoothstep(1.02,1.9,m);}void main(){gl_FragColor=vec4((g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.25,1.);}');
const blur=pass({t:{value:null},p:{value:new T.Vector2()}},'uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,u).rgb*.2270;c+=(texture2D(t,u+p*1.3846).rgb+texture2D(t,u-p*1.3846).rgb)*.3162;c+=(texture2D(t,u+p*3.2308).rgb+texture2D(t,u-p*3.2308).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
/* light over white keeps its colour instead of bleaching */
const last=pass({t:{value:null},a:{value:null},b:{value:null},c:{value:null},d:{value:null},k:{value:1}},`uniform sampler2D t,a,b,c,d;uniform float k;void main(){vec3 q=texture2D(t,u).rgb;if(!(q.r+q.g+q.b<1e4))q=vec3(0.);q=max(q,vec3(0.));q+=(texture2D(a,u).rgb*.42+texture2D(b,u).rgb*.36+texture2D(c,u).rgb*.32+texture2D(d,u).rgb*.30)*k;float m=max(q.r,max(q.g,q.b));if(m>.82){float n=.82+.18*(1.-exp(-(m-.82)/.42));q=mix(q*(n/m),vec3(n),.30*smoothstep(1.2,4.,m));}gl_FragColor=vec4(q,1.);
#include <colorspace_fragment>
}`);
const size=()=>{const s=R.getDrawingBufferSize(new T.Vector2());if(s.x===w&&s.y===h&&main)return;w=s.x;h=s.y;drop();main=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,/* very sharp screens need fewer samples, and four would fill the memory of a small card */samples:w*h>3.4e6?2:4,generateMipmaps:false});let x=w>>1,y=h>>1;for(let i=0;i<LEV;i++){x=Math.max(2,x>>1);y=Math.max(2,y>>1);A.push(new T.WebGLRenderTarget(x,y,half));B.push(new T.WebGLRenderTarget(x,y,half))}};
export const drop=()=>{main?.dispose();for(const r of[...A,...B])r.dispose();main=null;A=[];B=[];};
const run=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(scene,eye)};
/* where the scene is drawn to: the buffer with the glow, or straight onto the screen */
export const target=on=>{if(!on||ST.dim)return null;size();return main};
/* draws the scene. on: whether this place wants the glow */
export const draw=(S,cam,on)=>{if(!on||ST.dim){if(main)drop();U.bl.value=1;R.setRenderTarget(null);R.render(S,cam);return}
 size();U.bl.value=2.1;R.setRenderTarget(main);R.render(S,cam);const auto=R.info.autoReset;R.info.autoReset=false;
 pick.uniforms.t.value=main.texture;pick.uniforms.p.value.set(1/w,1/h);run(pick,A[0]);
 for(let i=0;i<LEV;i++){const a=A[i],b=B[i];if(i){blur.uniforms.t.value=A[i-1].texture;blur.uniforms.p.value.set(.6/A[i-1].width,.6/A[i-1].height);run(blur,a)}
  blur.uniforms.t.value=a.texture;blur.uniforms.p.value.set(1/a.width,0);run(blur,b);blur.uniforms.t.value=b.texture;blur.uniforms.p.value.set(0,1/a.height);run(blur,a)}
 const q=last.uniforms;q.t.value=main.texture;q.a.value=A[0].texture;q.b.value=A[1].texture;q.c.value=A[2].texture;q.d.value=A[3].texture;run(last,null);R.info.autoReset=auto};
