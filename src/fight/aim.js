/* What lies under the small mark in the middle of the picture, for a hero whose attacks go exactly there */
import * as T from 'three';
import {P} from '../world/state.js';
import {abs,min,max,hypot,V} from '../world/palette.js';
import {S as SCENE,R,cam} from '../world/ink.js';
import {A} from '../world/region.js';
import {H,WATER} from '../world/land.js';
import {lookRound,castFar} from '../world/collide.js';
import {floorY} from '../world/walk.js';
import {FOES} from '../world/yard.js';

export const RANGE=110;
/* p: the spot, on: {d: how far beyond him, kind, foe}, or null for the sky */
export const AIM={p:V(0,0,0),on:null,dir:V(0,0,1)};
const eye=V(0,0,0),u=V(0,0,0),chest=V(0,0,0),{dir}=AIM;
/* the first thing on a line. The ground is felt with steps that grow with the distance. Bridges and floors count too */
const trace=(o,d,len,fat)=>{let best=castFar(o.x,o.y,o.z,d.x,d.y,d.z,len),foe=null,kind=best<Infinity?'wall':null;best=min(best,len);
 {const low=(k,y0)=>{const x=o.x+d.x*k,z=o.z+d.z*k,y=o.y+d.y*k;return max(H(x,z),A.ground(x,z,max(y,y0)))>y};let p=0;for(let k=.4;;k+=max(.4,min(3,k*.06))){const q=min(k,best),y0=o.y+d.y*p;if(low(q,y0)){let a=p,b=q;for(let i=0;i<8;i++){const m=(a+b)/2;low(m,y0)?b=m:a=m}if(b<best||!kind){best=max(0,b);kind='ground'}break}if(q>=best)break;p=q}}
 if(d.y<0){const W=WATER(o.x,o.z),k=(W-o.y)/d.y;if(k>=0&&k<best){const x=o.x+d.x*k,z=o.z+d.z*k,W2=WATER(x,z);if(W2>H(x,z)+.05&&abs(W2-W)<.5){best=k;kind='water'}}}
 if(A.id==='town')for(const f of FOES){if(f.down)continue;const r=f.r+fat,x=o.x-f.x,z=o.z-f.z,a=d.x*d.x+d.z*d.z,B=x*d.x+z*d.z,c=x*x+z*z-r*r,q=B*B-a*c;if(q<0||a<1e-6)continue;const k=max(0,(-B-Math.sqrt(q))/a);if(c>0&&-B<0||k>best)continue;const y=o.y+d.y*k-f.y;if(y>-.2&&y<f.h+fat){best=k;kind='foe';foe=f}}
 return kind?{d:best,kind,foe}:null};
/* only the one point in the middle is drawn again, beyond him, and its depth read back: so every leaf counts. It costs a little, so only the great attacks ask for it, once */
let probe=null;const peek=from=>{if(!probe){const t=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)}),o=new T.WebGLRenderTarget(1,1),s=new T.Scene();t.isXRRenderTarget=true;t.texture.colorSpace=T.SRGBColorSpace;s.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{d:{value:t.depthTexture}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform highp sampler2D d;void main(){float z=texture2D(d,vec2(.5)).r;vec3 k=fract(z*vec3(1.,255.,65025.));k.xy-=k.yz/255.;gl_FragColor=vec4(k,z<1.?1.:0.);}'})));s.children[0].frustumCulled=false;probe={t,o,s,c:new T.PerspectiveCamera(.12,1,1,500),q:new T.Camera(),px:new Uint8Array(4)}}
 const{t,o,s,c,q,px}=probe,was=R.getRenderTarget(),sh=R.shadowMap.autoUpdate;c.near=max(.2,from);c.updateProjectionMatrix();c.position.copy(eye);c.quaternion.copy(cam.quaternion);c.updateMatrixWorld();R.shadowMap.autoUpdate=false;
 try{R.setRenderTarget(t);R.clear();R.render(SCENE,c);R.setRenderTarget(o);R.render(s,q);R.readRenderTargetPixels(o,0,0,1,1,px)}catch(e){px[3]=9}R.setRenderTarget(was);R.shadowMap.autoUpdate=sh;if(px[3]===9)return undefined;if(!px[3])return null;
 const z=px[0]/255+px[1]/65025+px[2]/16581375,n=c.near,f=c.far;return n*f/(f-z*(f-n))};
/* fine: down to the leaf. near: how far from him it must at least be */
let seen=-9,sx=0,sz=0;
export const aim=(fine,time=0)=>{if(time-seen>.7||time<seen||hypot(P.x-sx,P.z-sz)>9){seen=time;sx=P.x;sz=P.z;lookRound(P.x,P.y,P.z,RANGE)}
 cam.getWorldDirection(dir);cam.getWorldPosition(eye);chest.set(P.x,P.y+1.45,P.z);const t0=max(0,u.copy(chest).sub(eye).dot(dir)+.6);u.copy(eye).addScaledVector(dir,t0);let h=trace(u,dir,RANGE,.12);
 if(fine){const from=u.distanceTo(eye),d=peek(from);if(d===null){if(h?.kind!=='water')h=null}else if(d!==undefined&&!(h?.kind==='water'&&h.d+from<d)){const same=h&&abs(h.d+from-d)<1.2;h={d:max(d-from,.5),kind:same?h.kind:'wall',foe:same?h.foe:null}}}
 AIM.on=h;AIM.p.copy(u).addScaledVector(dir,h?max(h.d,2.2):60);return AIM};
/* the ground at that spot, at most far away: o the place, for attacks that need something to stand on */
export const place=(o,far,time)=>{aim(true,time);const h=AIM.on;if(h?.kind==='foe')o.set(h.foe.x,h.foe.y,h.foe.z);else{o.copy(AIM.p);if(h?.kind==='wall')o.addScaledVector(dir,-min(.7,h.d*.5))}
 const x=o.x-P.x,z=o.z-P.z,l=hypot(x,z)||1,cut=l>far;let r=min(l,far);if(cut){o.x=P.x+x/l*r;o.z=P.z+z/l*r;o.y=max(H(o.x,o.z),P.y)}let g=floorY(o.x,o.z,o.y+.6,1);
 /* over an edge there is nothing to cut: back towards him, onto firm ground */if(max(g,WATER(o.x,o.z))<P.y-14)for(;r>1;r-=1){o.set(P.x+x/l*r,P.y,P.z+z/l*r);g=floorY(o.x,o.z,o.y+1.2,1);if(g>P.y-8)break}
 if(g>-1e4)o.y=g;o.y=max(o.y,WATER(o.x,o.z));return o};
