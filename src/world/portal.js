/* Portals: a stone arch with a burning ring. Walking into the ring takes you to another region */
import * as T from 'three';
import {PI,sin,cos,now} from './palette.js';
import {S,U} from './ink.js';
import {M4,put,box,cyl,lathe} from './kit.js';

const rings=[];
/* the shape, standing on y 0 and facing +z. c: stone, trim, spike and gem colours */
export const portalShape=(c1,c2,g1,g2,k=0)=>{for(let i=0;i<7;i++){const t=(i+1)*.288;box(i%2?c1:c2,2,0,t/2-1,0,13.4-i*.8,t+2,8.8-i*.95)}
 const n=22,R=4.7,Y=6.1;for(let i=0;i<n;i++){const a=i/n*PI*2+PI/n,m=M4(sin(a)*R,Y+cos(a)*R,0,[1,1,1],[0,0,-a]);put(new T.BoxGeometry(1.3,1.25,1.7),i%2?c1:c2,2,m);if(i%2===0)put(new T.ConeGeometry(.5,1.9,5).translate(0,1.4,0),i%4?g1:g2,k,m);put(new T.TorusGeometry(.3,.1,5,10),g1,k,M4(sin(a)*R,Y+cos(a)*R,.86))}
 put(new T.TorusGeometry(R-.72,.16,7,44),g1,k,M4(0,Y,.5));put(new T.TorusGeometry(R-.72,.16,7,44),g1,k,M4(0,Y,-.5));
 for(const s of[-1,1]){put(lathe([[1.05,-1],[1.05,.9],[.8,1.1],[.66,1.4],[.6,5.4],[.86,5.7],[1.05,6.2],[0,6.2]],9,1),c1,2,M4(s*6.1,0,0));put(new T.OctahedronGeometry(.62),g2,k,M4(s*6.1,7.2,0,[1,1.5,1]));put(new T.ConeGeometry(.2,.5,5),g1,k,M4(s*6.1,6.4,0))}};
/* the swirling surface inside the ring */
export const portalDisc=(x,y,z,ry,a,b,c)=>{const m=new T.Mesh(new T.CircleGeometry(4.05,48),new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:U.time,a:{value:new T.Color(a)},b:{value:new T.Color(b)},c:{value:new T.Color(c)},ink:{value:now.ink}},
 vertexShader:'varying vec2 p;void main(){p=position.xy/4.05;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float t;uniform vec3 a,b,c,ink;varying vec2 p;void main(){float r=length(p),g=atan(p.y,p.x);float s=sin(g*3.+log(r+.04)*5.+t*2.6)+.45*sin(g*7.-log(r+.05)*7.-t*3.4);vec3 q=s>.75?c:s>.05?b:a;q=mix(q,c,step(r,.13+.03*sin(t*5.)));if(abs(s-.05)<.07||abs(s-.75)<.05)q=mix(q,ink,.75);if(r>.94)q=c;gl_FragColor=vec4(q,1.);\n#include <colorspace_fragment>\n}`}));
 m.position.set(x,y+6.1,z);m.rotation.y=ry;S.add(m);rings.push(m);return m};
/* true when the player has stepped into the ring at p */
export const inPortal=(p,o)=>{const dx=p.x-o.x,dz=p.z-o.z,c=cos(o.ry),s=sin(o.ry),u=dx*c-dz*s,v=dx*s+dz*c;return Math.abs(u)<3.4&&Math.abs(v)<.8&&p.y-o.y<8&&p.y-o.y>-1.5};
