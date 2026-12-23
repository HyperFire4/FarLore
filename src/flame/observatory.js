/* The Sun Observatory: golden rings, each hung inside the next, turning slowly round a burning sun */
import * as T from 'three';
import {ST} from '../world/state.js';
import {PI,sin,cos,abs,max,hypot,atan2,mix,calm,V} from '../world/palette.js';
import {S,mat,inkM,cam} from '../world/ink.js';
import {M4,put,box,cyl,lathe,tube,at} from '../world/kit.js';
import {chunk} from '../world/blocks.js';
import {buildGeo} from '../world/instancing.js';
import {solid} from '../world/solids.js';
import {SUN} from './land.js';
import {TAU,ST1,ST2,ST3,GOLD,GOLD2,RED,tongue,steps} from './kit.js';
import {fires,along,flame} from './nature.js';
import {rails,fireBowl} from './city.js';
import * as M from './monuments.js';

const UP=34;                                               /* how high the sun hangs over the floor */
const band=(R,h,t,c)=>put(new T.LatheGeometry([[R,-h],[R+t,-h],[R+t,h],[R,h],[R,-h]].map(a=>new T.Vector2(...a)),72).toNonIndexed(),c,10);
const mesh=(p,f)=>{const[g,h]=buildGeo(f);g.computeBoundingSphere();h.computeBoundingSphere();const m=new T.Group();m.add(new T.Mesh(g,mat),new T.Mesh(h,inkM));p.add(m);return m};
/* a ring with marks for the hours, hung on two pins and carrying two for the next one */
const ring=(R,h,t,c,n,k)=>()=>{band(R,h,t,c);band(R+t*.35,h*1.35,t*.3,GOLD2);for(let i=0;i<n;i++){const a=i/n*TAU,b=i%(n/12)===0;put(new T.BoxGeometry(b?.42:.16,h*(b?2.5:2.1),t*(b?1.3:1.12)),b?RED:'#a8601c',b?0:10,M4(sin(a)*(R+t/2),0,cos(a)*(R+t/2),[1,1,1],[0,a,0]))}
 for(const s of[-1,1]){tube(GOLD2,10,[V(s*(R+t),0,0),V(s*(R+t+1.6),0,0)],.34,.34,1,8);put(new T.SphereGeometry(.72,10,8),GOLD,10,M4(s*(R+t+.7),0,0))}
 for(let i=0;i<k;i++){const a=i/k*TAU+.7+R,r=[1.35,.8,1][i%3];put(new T.SphereGeometry(r,14,10),['#e8541c','#7fd8e8','#ffe2a0','#b8432a'][(i+k)%4],i%3===1?5:0,M4(sin(a)*(R+t/2),h+r*.75,cos(a)*(R+t/2)));put(new T.TorusGeometry(r*1.02,.14,5,16).rotateX(PI/2),GOLD,10,M4(sin(a)*(R+t/2),h+r*.3,cos(a)*(R+t/2)))}};
let R1,R2,R3,R4,ORB,COR,root,K;
export const observatory=()=>{const{x,y,z}=SUN;solid.push({x,z,r:33,top:300,bot:-99,hard:0});
 /* floor of three steps with the paths of the planets let into it */
 chunk(()=>at(x,y,z,0,()=>{for(let i=0;i<3;i++)put(new T.CylinderGeometry(27-i*.9,27.2-i*.9,3+i*.35,48),i%2?ST2:ST1,i<2?2:11,M4(0,-1.15+i*.175,0));for(const[r,c]of[[22.6,GOLD],[18.4,RED],[14.2,GOLD]])put(new T.TorusGeometry(r,.26,4,64).rotateX(PI/2).scale(1,.3,1),c,c===GOLD?10:0,M4(0,1.08,0));for(let i=0;i<12;i++){const a=i/12*TAU;put(new T.CylinderGeometry(.9,.9,.1,16),i%3?GOLD2:RED,i%3?10:0,M4(sin(a)*20.5,1.1,cos(a)*20.5))}}),1300);
 /* a round dais under the sun, with stairs from the street side and the far side */
 chunk(()=>at(x,y+1.05,z,PI/2,()=>{put(lathe([[9.6,-.4],[9.6,.5],[8.8,.8],[8.6,4],[9.4,4.4],[9.4,4.75],[0,4.75]],24,1),ST2,2);put(new T.CylinderGeometry(9.2,9.2,.12,24),ST1,11,M4(0,4.76,0));for(const s of[0,PI])at(0,0,0,s,()=>steps(0,0,16.4,6,15,{rise:.32,run:.52,deep:.4}));put(new T.CylinderGeometry(5.2,5.2,.12,36),RED,0,M4(0,4.8,0));for(let i=0;i<16;i++){const a=i/16*TAU;put(new T.ConeGeometry(.5,i%2?1.7:2.6,3).rotateX(PI/2),i%2?GOLD2:GOLD,10,M4(sin(a)*(i%2?3.2:3.6),4.86,cos(a)*(i%2?3.2:3.6),[1,.14,1],[0,a,0]))}put(new T.CylinderGeometry(2.4,2.4,.16,24),GOLD,10,M4(0,4.86,0));for(let i=0;i<10;i++){const a=(i+.5)/10*TAU;if(abs(sin(a))<.35)continue;M.panel(sin(a)*8.75,2.4,cos(a)*8.75,2.4,2.4,a)}}),1000);
 for(let i=0;i<20;i++){const a=(i+.5)/20*TAU,b=a+TAU/20;if(abs(sin((a+b)/2))>.92)continue;const r=8.8;rails(x+sin(a)*r,y+5.8,z+cos(a)*r,x+sin(b)*r,y+5.8,z+cos(b)*r)}
 /* eight great ribs rise like flames and hold the outer ring */
 chunk(()=>at(x,y+1,z,0,()=>{for(let i=0;i<8;i++){const a=(i+.5)/8*TAU,P=(r,h)=>V(sin(a)*r,h,cos(a)*r);tube(ST1,2,[P(24.6,-1),P(26.6,7),P(27.2,16),P(25.6,26),P(23.4,UP-1.8)],1.7,.85,14,8);tube(GOLD,10,[P(23.6,UP-2.6),P(24.6,UP+3),P(26.6,UP+7),P(25.6,UP+12)],1,.06,10,8);put(lathe([[2.6,-1],[2.6,1],[1.9,1.6],[0,1.6]],8,1),ST2,2,M4(sin(a)*24.6,0,cos(a)*24.6));for(const h of[6,15.5,25])put(new T.TorusGeometry(h<10?1.66:h<20?1.45:1.2,.26,6,14).rotateX(PI/2),GOLD,10,M4(sin(a)*(h<10?26.4:h<20?27.2:25.8),h,cos(a)*(h<10?26.4:h<20?27.2:25.8)));tongue(sin(a)*24.9,7.4,cos(a)*24.9,1.7,3.8,.35,GOLD2,10,a+PI)}
  at(0,UP,0,0,()=>{band(22.2,.75,1.2,GOLD);band(22.5,1.05,.4,GOLD2);for(let i=0;i<72;i++){const a=i/72*TAU,b=i%6===0;put(new T.BoxGeometry(b?.5:.16,b?2.1:1.7,1.4),b?RED:'#a8601c',b?0:10,M4(sin(a)*22.8,0,cos(a)*22.8,[1,1,1],[0,a,0]))}})}),2600);
 for(let i=0;i<8;i++){const a=i/8*TAU;if(i%4===2&&i===2)continue;fireBowl(x+sin(a)*23.6,z+cos(a)*23.6,1.2,y+1.05)}
 /* two long star glasses of brass, for the sky watchers */
 for(const s of[-1,1])chunk(()=>at(x-15,y+1.05,z+s*15.5,-PI/2+s*.9,()=>{put(lathe([[1.6,0],[1.5,.4],[.6,.8],[.45,3.2],[.8,3.6],[0,3.8]],12),ST1,2);const d=V(0,.56,.83),P=t=>V(0,4.1,0).addScaledVector(d,t);tube(GOLD,10,[P(-2.6),P(1.6)],.42,.52,1,12);tube('#c4702c',10,[P(1.4),P(4.6)],.62,.66,1,12);tube(GOLD,10,[P(4.4),P(7.2)],.80,.90,1,12);for(const t of[-2.6,1.5,4.5,7.2])tube(GOLD2,10,[P(t-.16),P(t+.16)],t<0?.6:t<2?.76:t<5?.96:1.06,t<0?.6:t<2?.76:t<5?.96:1.06,1,12);tube('#8fe4f0',5,[P(7.2),P(7.42)],.8,.8,1,12)}),420);
 /* the rings and the sun */
 root=new T.Group();root.position.set(x,y+1+UP,z);S.add(root);
 R1=mesh(root,ring(18.6,.8,1.3,GOLD,72,3));R2=mesh(R1,ring(15.1,.7,1.15,'#f0a830',60,2));R3=mesh(R2,ring(11.9,.6,1,GOLD,48,2));R4=mesh(R3,ring(9,.5,.85,'#f0a830',36,1));
 ORB=new T.Group();root.add(ORB);{const[g,h]=buildGeo(()=>{const o=new T.SphereGeometry(4.6,28,20),u=o.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*34,u.getY(i)*16);put(o,'#ff7a12',7)});ORB.add(new T.Mesh(g,mat),new T.Mesh(h,inkM))}
 K=[];const n=34;for(let i=0;i<n;i++){const q=1-2*(i+.5)/n,a=i*2.39996,r=Math.sqrt(1-q*q);K.push(V(cos(a)*r,q,sin(a)*r))}COR=fires(K.map(()=>({x:0,y:0,z:0,s:1,h:1})),ORB);K.forEach((d,i)=>COR.setMatrixAt(i,along(V().copy(d).multiplyScalar(4.1),d,2.0+.5*(i%3),3.0+1.1*((i*7)%4)/3)));for(const m of ORB.children)m.frustumCulled=true;
 for(const m of[COR,ORB.children.at(-1)]){m.boundingSphere=new T.Sphere(V(0,0,0),12);m.frustumCulled=true}
 flame(x,y+1+UP-5,z,.01)};
/* the slow dance of the rings. Far away it moves every third frame */
export const moveSun=c=>{if(!root)return;const t=calm?8:ST.time,d=hypot(c.x-root.position.x,c.z-root.position.z);if(d>300&&ST.frame%3)return;R1.rotation.x=t*.11+.5;R2.rotation.z=t*.15+1.1;R3.rotation.x=-t*.19+.4;R4.rotation.z=-t*.25+.9;ORB.rotation.y=t*.12;const far=d>420;for(const r of[R1,R2,R3,R4])r.children[1].visible=!far};
