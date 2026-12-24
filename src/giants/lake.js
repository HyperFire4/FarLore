/* The lake of the Fallen King, and the long arched water bridges that end in the air */
import {PI,sin,cos,abs,min,max,hypot,mix,ss,rnd,rr,pick} from '../world/palette.js';
import {chunk} from '../world/blocks.js';
import {skin} from '../world/skin.js';
import {H,LAKE,STREET} from './land.js';
import {T,V,C,M4,put,box,cyl,at,soft,W1,W2,W3,CV,FL,WOOD,BLOCK,CARVE,raise,partsOf,aqueduct,arch,ruin,cut,steps,shaft,column,drum,drapes,rubble,heap,pebble,bush,pine,oak} from './kit.js';

/* he lies on his back across the lake, head to the west, one hand open towards the street */
export const KING={x:152,y:10,z:-312,s:14.5};
/* from the sculpture's own measures to the world */
export const onKing=(x,y,z)=>[KING.x+z*KING.s,KING.y+y*KING.s,KING.z-x*KING.s];
/* the way over his arm, and the way to his chest */
export const CLIMB=[[[-94,-250],[-97.2,-251],[-98.4,-248.6],[-101.5,-242],[-104,-236],[-106,-231],[-109,-222],[-112,-212]],[[-98,-251],[-96,-262],[-90,-272],[-86,-280],[-72,-291],[-64,-302],[-46,-312],[-20,-306]]];
let top=null;
export const king=()=>{raise('fallen',KING.x,KING.y,KING.z,KING.s,PI/2,400);top=skin(partsOf('fallen'),KING.x,KING.y,KING.z,KING.s,PI/2,{low:1});
 /* stones that came down with him */
 for(const[x,z,n]of[[-168,-268,9],[-176,-350,10],[-60,-226,7],[10,-246,8],[60,-370,8],[150,-280,9],[120,-352,7],[-20,-392,8]])heap(()=>-4.5,x,z,20,n,2.4,5);
 /* grass and small trees that live on him now */
 for(const[x,y,z,k]of[[.6,1.45,-14,1],[-.8,1.4,-13.2,.8],[.3,1.35,-11.8,.7]]){const[a,b,c]=onKing(x,y,z);k>.7?pine(a,b-.6,c,k):bush(a,b-.4,c,k*2)}};
/* a broken road of slabs from the south shore to his elbow */
export const CAUSE=[[-128,-128],[-122,-150],[-113,-172],[-103,-190],[-95,-208],[-91,-227]];
export const causeway=()=>chunk(()=>{for(let i=0;i<CAUSE.length-1;i++){const[a,b]=CAUSE[i],[c,d]=CAUSE[i+1],n=3;for(let k=0;k<n;k++){const t=(k+.5)/n;box(k%2?FL:W2,CARVE,mix(a,c,t)+rr(-.6,.6),-3.6+rr(0,.35),mix(b,d,t),11+rr(-1.5,2),10,7.6,.26+rr(-.12,.12),rr(-.03,.03),rr(-.03,.03))}}
 /* a small wooden landing where the boat comes in */
 at(-103.1,.22,-174,PI/2,()=>{steps(3.6,5,.30,.56,WOOD,3,.7)});for(const z of[-176,-172])cyl('#5b4936',3,-103.4,.2,z,.16,.2,4,6);
 /* a broad slab at the foot of the king's stair */
 box(FL,CARVE,-87.4,-3.43,-222.8,10.5,9.9,11.5,.236);
 /* steps cut into a fallen block, up onto his forearm. From there his arm leads to the open hand */
 at(-87,1.2,-228,.236,()=>{steps(5.4,21,.30,1.05,FL,CARVE,8);for(const s of[-1,1])box(W2,BLOCK,s*3.6,-2.6,-14,1.8,12,18,0,.30)});
 /* and planks that small people have nailed over the rims of his armour. Feet walk on the unseen surface just under them */
 soft(()=>{for(const l of CLIMB)for(let i=0;i<l.length-1;i++){const[a,b]=l[i],[c,d]=l[i+1],L=hypot(c-a,d-b),ry=Math.atan2(c-a,d-b),n=Math.round(L/.62);for(let k=0;k<n;k++){const u=(k+.5)/n,x=mix(a,c,u),z=mix(b,d,u),[y,up]=top(x,z);if(up<.3)continue;box(WOOD,3,x,y-.09,z,3+rr(-.3,.3),.16,.54,ry+rr(-.05,.05));if(k%3===1)for(const s of[-1,1]){const X=x+cos(ry)*s*1.25,Z=z-sin(ry)*s*1.25;box(WOOD,3,X,y-up/2-.25,Z,.2,up+.4,.2,ry)}}}})},500);
export const aqueducts=()=>{const go=l=>l.forEach(f=>chunk(f,900));
 /* over the western and eastern town, towards the street */
 go(aqueduct(-690,70,-104,54,20,104,u=>u<.30?1:u<.36?.62:u<.62?1:u<.68?.45:u<.90?1:.72));
 go(aqueduct(104,54,690,30,20,104,u=>u<.10?.66:u<.34?1:u<.40?.36:u<.74?1:u<.80?.6:1));
 /* on both sides of the great stair, broken off over the water */
 go(aqueduct(-560,-520,-88,-458,18,96,u=>u<.45?1:u<.5?.5:u<.9?1:.62));
 go(aqueduct(92,-456,560,-530,18,96,u=>u<.08?.45:u<.55?1:u<.66?.3:1));
 for(const[x,z]of[[-452,66],[-300,62],[-512,64],[330,44],[610,34],[-330,-492],[380,-502],[-96,40],[120,54]])heap(H,x,z,20,9,1.8,2)};
