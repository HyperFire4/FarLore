/* FARLORE as giant broken stone letters. They stand in the scene behind the home screen and nowhere else: they are not part of a place,
   nothing bumps into them, and they are put away as soon as the game starts. */
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {S,mat,inkM,wear} from './ink.js';
import {ST} from './state.js';
import {put,box,M4,inkShell} from './kit.js';

const FACE='#fff0c4',SIDE='#2b3550',RUBBLE='#4a5670',BLOCK=33,CARVE=34,{PI}=Math;
const arc=(cx,cy,r,a0,a1,n)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return[cx+Math.cos(a)*r,cy+Math.sin(a)*r]});
/* each letter: outline, holes, width. A letter is 10 high */
const GLYPH={
 F:[[[0,0],[3.3,0],[3.3,3.7],[6.1,3.7],[6.5,6.1],[3.3,6.1],[3.3,7.5],[7.1,7.5],[7.7,10],[0,10]],[],7.4],
 A:[[[0,0],[1.7,10],[6.9,10],[8.6,0],[5.9,0],[5.9,2.2],...arc(4.3,2.2,1.6,0,PI,8).slice(1),[2.7,0]],[arc(4.3,6.7,1.05,0,2*PI,12).slice(0,-1)],8.6],
 R:[[[0,0],[3,0],[3,3.3],[3.9,3.3],[5.2,0],[8.5,0],[6.7,3.9],[7.8,5],[7.8,8.5],[6.3,10],[0,10]],[[[3,5.8],[4.6,5.8],[5,6.2],[5,7.3],[4.6,7.7],[3,7.7]]],8.3],
 L:[[[0,0],[7,0],[6.6,2.7],[3.3,2.7],[3.3,10],[0,10]],[],6.9],
 O:[arc(5,5,5.1,0,2*PI,28).slice(0,-1),[arc(5,5,2.7,0,2*PI,22).slice(0,-1)],10],
 E:[[[0,0],[7.4,0],[7,2.6],[3.3,2.6],[3.3,3.8],[6.2,3.8],[6.2,6.1],[3.3,6.1],[3.3,7.4],[7,7.4],[7.4,10],[0,10]],[],7.4]};
const GAP=.75,wide=t=>[...t].reduce((s,c)=>s+GLYPH[c][2]+GAP,-GAP);
/* one line of letters for wide windows, two blocks on top of each other for upright ones */
const ROWS={wide:[['FARLORE',0]],tall:[['LORE',0],['FAR',10.1]]};
/* how each letter leans, and how deep it has sunk in */
const LEAN={wide:[0,-.012,.01,.045,-.02,0,-.035],tall:[.012,0,-.01,.02,.0,-.02,.03]},SINK=[.2,.3,.1,.5,.35,.2,.7];

const ccw=p=>p.reduce((q,v,i)=>{const w=p[(i+1)%p.length];return q+v[0]*w[1]-w[0]*v[1]},0)<0?[...p].reverse():p;
/* the same outline, d further out */
const grown=(o,d)=>{const p=ccw(o),n=p.length;return p.map((v,i)=>{const a=p[(i+n-1)%n],b=p[(i+1)%n],u=[v[0]-a[0],v[1]-a[1]],w=[b[0]-v[0],b[1]-v[1]],lu=Math.hypot(...u)||1,lw=Math.hypot(...w)||1,
  n1=[-u[1]/lu,u[0]/lu],n2=[-w[1]/lw,w[0]/lw],k=d/Math.max(.35,1+n1[0]*n2[0]+n1[1]*n2[1]);return[v[0]+(n1[0]+n2[0])*k,v[1]+(n1[1]+n2[1])*k]})};
const path=p=>p.map(q=>new T.Vector2(...q));
const cut=(out,holes,depth,c,k,m)=>{const s=new T.Shape(path(ccw(out)));for(const h of holes)s.holes.push(new T.Path(path(h)));put(new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:1}).translate(0,0,-depth/2),c,k,m)};

const build=(kind,s)=>{const D=s*3,big=p=>p.map(([a,b])=>[a*s,b*s]);let n=0;
 for(const[text,up]of ROWS[kind]){let x=-wide(text)/2;for(const ch of text){const[o,h,w]=GLYPH[ch],y=up?up:-SINK[n],side=(n%2?1:-1)*s*.3,m=z=>M4(x*s,y*s,side+z,[1,1,1],[0,0,LEAN[kind][n]]);
  cut(big(grown(o,-.32)),h.map(q=>big(grown(q,.32))),D,SIDE,BLOCK,m(0));cut(big(o),h.map(big),s*.6,FACE,CARVE,m(D/2));x+=w+GAP;n++}}
 const tot=wide(ROWS[kind][0][0]);for(let i=0;i<26;i++){const a=Math.sin(i*91.7)*.5+.5,b=Math.sin(i*37.1)*.5+.5,q=s*(.15+.5*b*b);box(RUBBLE,BLOCK,(a-.5)*tot*1.05*s,q*.25,s*(2.2+3*b),q*1.5,q,q*1.2,a*3,b,.2)}};

/* carved stone belongs to the City of the Giants, no other place paints it (places.js). So the letters bring a paint of their own */
let stone=null;const paint=()=>{if(!stone){stone=mat.clone();stone.onBeforeCompile=mat.onBeforeCompile;wear(stone,[BLOCK,CARVE])}return stone};
let mesh=null,made='';
export const hideTitle=()=>{mesh?.removeFromParent()};
/* kind: wide or tall. s: a tenth of the height of a letter, in metres */
export const showTitle=(kind,s,x,y,z,yaw)=>{const id=kind+s;
 if(made!==id){if(mesh){mesh.removeFromParent();for(const m of[mesh,mesh.children[0]])m.geometry.dispose()}
  const o=ST.bin,b=ST.base;ST.bin=[];ST.base=new T.Matrix4();build(kind,s);mesh=new T.Mesh(mergeGeometries(ST.bin),paint());mesh.add(new T.Mesh(inkShell(ST.bin),inkM));mesh.receiveShadow=true;ST.bin=o;ST.base=b;made=id}
 mesh.position.set(x,y,z);mesh.rotation.y=yaw;S.add(mesh)};
