/* Looks for living things: the comic paint and outline of the game, with a movement added to the shape. f: lines that bend p, id is the number of the animal */
import * as T from 'three';
import {U,mat,inkM,wear,kindsOf} from '../world/ink.js';
import {S} from '../world/ink.js';
import {buildGeo} from '../world/instancing.js';
let n=0;
export const beast=(shape,count,move,{ink=true,shadow=false}={})=>{const k='beast'+n++,bend=`#include <begin_vertex>\n{vec3 p=transformed;float id=0.;\n#ifdef USE_INSTANCING\n id=float(gl_InstanceID);\n#endif\n${move}\ntransformed=p;}`;
 const mk=(base,m)=>{m.onBeforeCompile=s=>{base.onBeforeCompile(s);if(!/uniform float uT[,;]/.test(s.vertexShader))s.vertexShader='uniform float uT;\n'+s.vertexShader;s.uniforms.uT=U.time;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',bend)};m.customProgramCacheKey=()=>k+(base===mat?'a':'b');return m};
 const m1=mk(mat,new T.MeshToonMaterial({gradientMap:mat.gradientMap,vertexColors:true,side:T.DoubleSide})),m2=new T.MeshBasicMaterial({side:T.BackSide});m2.color=inkM.color;mk(inkM,m2);wear(m2);
 const[g,h]=buildGeo(shape);wear(m1,kindsOf(g));const a=new T.InstancedMesh(g,m1,count),b=ink&&h?new T.InstancedMesh(h,m2,count):null;a.frustumCulled=false;a.instanceMatrix.setUsage(T.DynamicDrawUsage);a.castShadow=shadow;S.add(a);if(b){b.frustumCulled=false;b.instanceMatrix=a.instanceMatrix;S.add(b)}
 return{a,b,set:(i,m)=>a.setMatrixAt(i,m),done:c=>{a.count=c;a.visible=c>0;if(b){b.count=c;b.visible=c>0}a.instanceMatrix.needsUpdate=true},tint:(i,c)=>{a.setColorAt(i,c)}}};
