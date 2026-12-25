/* Looks for living things: the comic paint and outline of the game, with a movement added to the shape. f: lines that bend p, id is the number of the animal */
import * as T from 'three';
import {U,mat,inkM,wear,kindsOf} from '../world/ink.js';
import {S} from '../world/ink.js';
import {buildGeo} from '../world/instancing.js';
let n=0;
/* one way of moving for all that swims, set by twelve numbers, so that they share their programs and nothing more has to be prepared while loading.
   a: how far the body bends, how often a second, how many waves, sideways 1 or up and down 0. b: from where to where it grows along the body, how far fins row back and forth, how often.
   c: from which distance to which the wings beat, how high, how often */
const SWIM='float sq=clamp((p.z-uB.x)/(uB.y-uB.x),0.,1.);sq*=sqrt(sq);float sw=sin(uT*uA.y+id*2.3+p.z*uA.z)*uA.x*sq,q=clamp((abs(p.x)-uC.x)/(uC.y-uC.x),0.,1.);p.x+=sw*uA.w;p.y+=sw*(1.-uA.w)+q*uC.z*sin(uT*uC.w+id*1.7-q);p.z+=q*uB.z*cos(uT*uB.w+id*1.7);';
export const beast=(shape,count,move,{ink=true,shadow=false,swim=null}={})=>{const k=swim?'swim':'beast'+n++,own=swim&&{uA:{value:new T.Vector4(...swim[0])},uB:{value:new T.Vector4(...swim[1])},uC:{value:new T.Vector4(...swim[2])}};if(swim)move=SWIM;const bend=`#include <begin_vertex>\n{vec3 p=transformed;float id=0.;\n#ifdef USE_INSTANCING\n id=float(gl_InstanceID);\n#endif\n${move}\ntransformed=p;}`;
 const mk=(base,m)=>{m.onBeforeCompile=s=>{base.onBeforeCompile(s);if(!/uniform float uT[,;]/.test(s.vertexShader))s.vertexShader='uniform float uT;\n'+s.vertexShader;s.uniforms.uT=U.time;if(own){Object.assign(s.uniforms,own);s.vertexShader='uniform vec4 uA,uB,uC;\n'+s.vertexShader}s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',bend)};m.customProgramCacheKey=()=>k+(base===mat?'a':'b');return m};
 const m1=mk(mat,new T.MeshToonMaterial({gradientMap:mat.gradientMap,vertexColors:true,side:T.DoubleSide})),m2=new T.MeshBasicMaterial({side:T.BackSide});m2.color=inkM.color;mk(inkM,m2);wear(m2);
 const[g,h]=buildGeo(shape);wear(m1,swim?[10,41,54]:kindsOf(g));const a=new T.InstancedMesh(g,m1,count),b=ink&&h?new T.InstancedMesh(h,m2,count):null;a.frustumCulled=false;a.instanceMatrix.setUsage(T.DynamicDrawUsage);a.castShadow=shadow;S.add(a);if(b){b.frustumCulled=false;b.instanceMatrix=a.instanceMatrix;S.add(b)}
 return{a,b,set:(i,m)=>a.setMatrixAt(i,m),done:c=>{a.count=c;a.visible=c>0;if(b){b.count=c;b.visible=c>0}a.instanceMatrix.needsUpdate=true},tint:(i,c)=>{a.setColorAt(i,c)}}};
