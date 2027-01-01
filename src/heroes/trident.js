/* Naia's trident: two long prongs of gold round a blade of light, a grip of teal with gold wound round it. One mesh and its outline.
   Centimetres, along y: the middle of the grip is 0, the points are at the top */
import * as T from 'three';
import {PI,sin,cos,V} from '../world/palette.js';
import {mat,wear,kindsOf} from '../world/ink.js';
import {TOOLS,buf,mkBuf,inkH} from '../world/hero.js';
const {add,into,tubeR,cord}=TOOLS,TAU=PI*2,GOLD='#e0ad4a',GOLD2='#8f6420',PALE='#f6d88c',SEA='#1f6f84',GLOW='#58f2ff',G=10,none=()=>[['Hips',1]];
export const TOP=76,BUTT=-116;
const cast=(P,d,c,k,holes)=>{const s=new T.Shape(P.map(p=>new T.Vector2(...p)));if(holes)s.holes.push(new T.Path(holes.map(p=>new T.Vector2(...p))));const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:d*.55+.25,bevelSize:.45,bevelOffset:-.35,bevelSegments:1,curveSegments:2}).translate(0,0,-d/2);g.computeVertexNormals();add([[g,c,k]],none)},flip=P=>P.map(([x,y])=>[-x,y]).reverse();
const smooth=P=>{const c=new T.CatmullRomCurve3(P.map(p=>V(...p,0)),true,'catmullrom',.35);return c.getPoints(P.length*2).map(p=>[p.x,p.y]).slice(0,-1)};
export const makeTrident=()=>{const B=mkBuf();into(B);
 /* the outer prongs */{const P=[[9.9,67],[10.9,61],[12.6,54.4],[10.1,57],[10.5,52],[13.7,43.2],[12,38],[9.9,34.2],[7.2,36.8],[3.4,32.6],[1.8,38.6],[5,40.4],[7.3,43.6],[7.9,49.6],[7.2,56.2],[7.8,62]];cast(P,1.1,GOLD,G);cast(flip(P),1.1,GOLD,G);
  for(const s of[-1,1]){cord([[9.6,64],[9.0,56],[9.3,50],[10.6,43.4],[8,39.2],[4,37.2]].map(([x,y])=>[s*x,y,1.15]),.28,PALE,none,G,5,.12);cord([[9.6,64],[9.0,56],[9.3,50],[10.6,43.4],[8,39.2],[4,37.2]].map(([x,y])=>[s*x,y,-1.15]),.28,PALE,none,G,5,.12)}}
 /* the blade in the middle: gold at its point, light below */cast([[0,TOP],[2.4,67.5],[4.3,61],[2.6,62.2],[2.9,56],[3.9,48.4],[2.5,46.6],[3,42],[0,38],[-3,42],[-2.5,46.6],[-3.9,48.4],[-2.9,56],[-2.6,62.2],[-4.3,61],[-2.4,67.5]],1.1,GOLD,G);
 cast([[0,61.5],[1.7,57],[2.7,49.4],[1.2,46],[0,43.6],[-1.2,46],[-2.7,49.4],[-1.7,57]],2.1,GLOW,5);
 /* where they meet, and the two small hooks below */cast([[0,45],[3.9,38.4],[5.2,35],[2.2,27],[3.6,24],[1.6,19],[-1.6,19],[-3.6,24],[-2.2,27],[-5.2,35],[-3.9,38.4]],2.2,GOLD,G);const H=[[5.8,33.4],[5.9,29],[3.8,26.4],[1.8,23.6],[1.6,26.6],[3.6,28.8],[4.1,31]];cast(H,.8,GOLD,G);cast(flip(H),.8,GOLD,G);
 const jewel=(y,a,b)=>{const g=new T.OctahedronGeometry(1,0).toNonIndexed().scale(a,b,2.7).translate(0,y,0);g.computeVertexNormals();add([[g,GLOW,5]],none);for(const z of[-1.95,1.95])cord([[0,b+1],[a+.8,0],[0,-b-1],[-a-.8,0],[0,b+1]].map(([x,q])=>[x,y+q,z]),.3,PALE,none,G,5)};jewel(37.6,1.6,3.6);jewel(24.4,1,2.2);
 /* shaft */const R=(r,c,k=0,N=12)=>add([[tubeR('y',r.map(([y,w])=>[y,w,w]),N,1),c,k]],none);R([[17,1.7],[17.4,2.4],[18.6,2.5],[19.4,2]],GOLD,G);R([[-20,1.55],[17.4,1.55]],SEA);R([[-21,1.6],[-20.6,2.3],[-19,2.3],[-18.6,1.6]],GOLD,G);R([[-101,1.35],[-20,1.5]],GOLD,G);
 for(const o of[0,PI])cord(Array.from({length:15},(_,i)=>{const t=i/14,a=o+t*TAU*2.2;return[cos(a)*1.62,16.6-t*34.6,sin(a)*1.62]}),.24,PALE,none,G,4);for(const o of[0,PI])cord(Array.from({length:9},(_,i)=>{const t=i/8,a=o+t*TAU*.9;return[cos(a)*1.5,-80-t*19,sin(a)*1.5]}),.4,GOLD2,none,G,4);
 R([[-104,1.5],[-103.6,2.3],[-101.6,2.4],[-100.8,1.6]],GOLD,G);R([[-107,1.2],[-104,1.5]],GOLD2,G);cast([[0,-105.6],[2.9,-109],[0,BUTT],[-2.9,-109]],1,GOLD,G,[[0,-107.6],[-1.1,-109.2],[0,-111.4],[1.1,-109.2]]);
 const g=buf(B),paint=mat.clone();paint.onBeforeCompile=mat.onBeforeCompile;wear(paint,kindsOf(g));const m=new T.Mesh(g,paint),e=new T.Mesh(buf(B,1),inkH);for(const q of[g,e.geometry]){q.deleteAttribute('skinIndex');q.deleteAttribute('skinWeight')}m.castShadow=true;for(const q of[m,e]){q.matrixAutoUpdate=false;q.frustumCulled=false;q.visible=false}return[m,e]};
