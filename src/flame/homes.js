/* Homes of a rich people: stone mansions with golden bays, arcades, roof gardens and clay roofs. A few designs, placed many times */
import * as T from 'three';
import {PI,sin,cos,abs,min,max,rnd,rr,pick,V} from '../world/palette.js';
import {M4,put,box,cyl,flat,lathe,tube} from '../world/kit.js';
import {mkVar} from '../world/instancing.js';
import {TAU,ST1,ST2,ST3,CLAY,GOLD,GOLD2,COP,RED,TEAL,DARK,LEAF,arcade,column,awin,door,gdome,hip,awning,bush,archG,hanging,crest,tongue} from './kit.js';

const WALL=['#fff3d8','#f2b878','#ec8f64','#fff0cf','#e5a052','#f7cfae','#dd7450'];
/* a short run of railing along x (or along z) with little urns */
export const rail=(x,y,z,len,ry=0,h=.95)=>{const m=M4(x,y,z,[1,1,1],[0,ry,0]),n=max(2,Math.round(len/.62));put(new T.BoxGeometry(len,.16,.34),ST2,0,m.clone().multiply(M4(0,.08,0)));put(new T.BoxGeometry(len+.1,.16,.38),ST1,0,m.clone().multiply(M4(0,h,0)));for(let i=0;i<n;i++)put(lathe([[.09,0],[.15,.18],[.07,.5],[.12,h-.12]],6),ST1,0,m.clone().multiply(M4(-len/2+(i+.5)*len/n,.1,0)));for(const s of[-1,1])put(new T.BoxGeometry(.42,h+.3,.42),ST2,0,m.clone().multiply(M4(s*len/2,h/2+.05,0)))};
const pots=(x,y,z,w,n,cs)=>{for(let i=0;i<n;i++)bush(x-w/2+(i+.5)*w/n,y,z,rr(.3,.46),pick(cs))};
const FLO=['#ff5a1f','#ffb21e','#e8361f','#5f9a36'];
/* o: w,d,f floors, wall, roof, front ('arcade','shop','door'), bay, top ('hip','terrace','dome') */
export const mansion=o=>{const{w,d,f}=o,wl=o.wall,H0=4.3,H1=3.7;box(ST3,2,0,-1.2,0,w+.9,3,d+.9);let y=.3;
 const wins=(Y,h,k)=>{const n=max(2,Math.round(w/2.7)),m=max(2,Math.round(d/3));for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n;if(!(o.bay&&abs(x)<1.7))awin(x,Y+h*.24,d/2,1.05,h*.56,0,k);awin(x,Y+h*.24,-d/2,1.05,h*.56,PI,5)}for(let i=0;i<m;i++){const z=-d/2+(i+.5)*d/m;awin(w/2,Y+h*.24,z,1.05,h*.56,PI/2,5);awin(-w/2,Y+h*.24,z,1.05,h*.56,-PI/2,5)}};
 for(let i=0;i<f;i++){const h=i?H1:H0;box(wl,i?0:2,0,y+h/2,0,w,h,d);for(const a of[-1,1])for(const b of[-1,1])for(let j=0;j<3;j++)box(j%2?ST1:ST2,0,a*w/2,y+h*(j+.5)/3,b*d/2,j%2?.62:.9,h/3-.06,j%2?.62:.9);box(ST3,0,0,y+h,0,w+.6,.34,d+.6);if(i===f-1)box(o.trim,0,0,y+h-.42,0,w+.3,.4,d+.3);
  if(i){wins(y,h,o.glass?12:5);if(i===1&&o.balc){box(ST2,2,0,y+.1,d/2+.75,w*.8,.3,1.5);rail(0,y+.24,d/2+1.4,w*.8);for(const s of[-1,1])rail(s*w*.4,y+.24,d/2+.75,1.3,PI/2);for(let j=-1;j<=1;j++)put(lathe([[0,-1],[.12,-.7],[.3,-.1],[.34,0]],6),ST3,0,M4(j*w*.33,y-.02,d/2+.5));pots(0,y+1.25,d/2+1.42,w*.7,5,FLO)}}
  else{const n=max(2,Math.round(d/3));for(let j=0;j<n;j++){const z=-d/2+(j+.5)*d/n;awin(w/2,y+1,z,1.1,2.4,PI/2);awin(-w/2,y+1,z,1.1,2.4,-PI/2)}awin(-w*.25,y+1,-d/2,1.1,2.4,PI);awin(w*.25,y+1,-d/2,1.1,2.4,PI);
   if(o.front==='shop'){door(-w*.3,y,d/2+.02,1.6,3);box('#4a2016',0,w*.12,y+1.75,d/2+.05,w*.56,2.7,.12);box('#ffcf5e',5,w*.12,y+2,d/2+.1,w*.52,2,.08);box('#8a4a26',3,w*.12,y+.55,d/2+.6,w*.56,1,1.1);for(let j=0;j<5;j++)put(new T.SphereGeometry(.26,7,5),pick(['#ff5a1f','#ffc93a','#e8361f','#ffe9bd','#8a4fd0']),0,M4(w*.12-w*.24+(j+.5)*w*.1,y+1.2,d/2+.65));awning(w*.12,y+3.3,d/2+.1,w*.62,2.1,o.aw||RED,'#ffe9bd')}
   else if(o.front==='arcade'){const k=o.w>10?4:3;for(let j=0;j<k;j++){const x=-w/2+(j+.5)*w/k,W=w/k*.66;if(j===(k>>1))door(x,y,d/2+.02,W,3.4);else awin(x,y,d/2+.02,W,3.4,0,12)}}
   else{door(0,y,d/2+.02,2,3.3);for(const s of[-1,1]){awin(s*w*.31,y+.9,d/2,1.2,2.4,0,12);column(s*1.55,y,d/2+.75,.2,3.5,ST1,8)}box(ST1,0,0,y+3.65,d/2+.6,4,.3,1.5);tongue(0,y+3.8,d/2+1,1.5,1.5,.2,GOLD)}}
  y+=h}
 if(o.bay){const Y=H0+.3;put(lathe([[0,-1.5],[.5,-1.1],[1.55,-.1],[1.6,0]],8),ST3,0,M4(0,Y,d/2+.7));put(new T.CylinderGeometry(1.5,1.5,H1-.2,8),ST1,0,M4(0,Y+H1/2-.1,d/2+.7));for(const a of[-1,0,1])awin(sin(a*PI/4)*1.38,Y+.7,d/2+.7+cos(a*PI/4)*1.38,.86,2.2,a*PI/4,12);put(new T.CylinderGeometry(1.75,1.75,.25,8),ST3,0,M4(0,Y+H1-.1,d/2+.7));gdome(0,Y+H1,d/2+.7,1.5,{n:12,ribs:6})}
 if(o.top==='hip')hip(o.roof,0,y+.22,0,w,d,min(w,d)*.34);
 else if(o.top==='terrace'){box(ST1,0,0,y+.14,0,w+.8,.3,d+.8);for(const s of[-1,1]){rail(0,y+.28,s*(d/2+.15),w+.2);rail(s*(w/2+.15),y+.28,0,d-.2,PI/2)}const W=w*.62,D=d*.5;for(const a of[-1,1])for(const b of[-1,1])cyl(ST1,0,a*W/2,y+1.7,b*D/2-d*.1,.12,.15,2.9,7);for(let i=0;i<5;i++)box('#8a4a26',3,0,y+3.2,-D/2+i*D/4-d*.1,W+.9,.14,.16);for(let i=0;i<9;i++)bush(rr(-W/2,W/2),y+3.4,rr(-D/2,D/2)-d*.1,rr(.6,.95),pick(['#ff8a1c','#7aa636','#5f9a36','#8fb33e']),.55);for(let i=0;i<4;i++)bush((i<2?-1:1)*w*.4,y+.8,(i%2?-1:1)*d*.38,.6,pick(['#5f9a36','#7aa636']))}
 else{const r=min(w,d)*.36;hip(o.roof,0,y+.22,0,w,d,1.5);put(lathe([[r*1.05,0],[r,.2],[r,2],[r*1.1,2.2],[0,2.2]],12),ST1,0,M4(0,y+1,0));for(let i=0;i<6;i++){const a=i/6*TAU;awin(sin(a)*r,y+1.3,cos(a)*r,.6,1.4,a,12)}gdome(0,y+3.2,0,r,{n:16})}
 /* climbing plants and a chimney */
 if(o.vine)for(let i=0;i<9;i++)bush((o.vine>0?1:-1)*(w/2+.02)-rr(0,.9)*o.vine*(i%2),rr(1,y-.5),d/2+rr(-.1,.25),rr(.35,.7),pick(LEAF[o.vine>0?1:0]),1);
 if(o.top==='hip'){box(ST2,2,w*.26,y+1.7,-d*.2,.9,3.4,.9);box(ST3,0,w*.26,y+3.45,-d*.2,1.2,.25,1.2)}
 o.h=y+(o.top==='hip'?min(w,d)*.34:4)};
/* far away: one box, windows painted on, and the roof */
const far=o=>()=>{const{w,d,f}=o,h=4.3+3.7*(f-1);box(ST3,0,0,-1.2,0,w+.9,3,d+.9);box(o.wall,0,0,.3+h/2,0,w,h,d);for(let i=0;i<f;i++){const y=i?4.6+3.7*(i-1)+1.9:2.2;for(let j=0;j<3;j++){const q=(j-1)*.3;for(const[x,z,r]of[[q*w,d/2+.06,0],[q*w,-d/2-.06,PI],[w/2+.06,q*d,PI/2],[-w/2-.06,q*d,-PI/2]])put(new T.PlaneGeometry(1.1,2),'#ffb83a',5,M4(x,y,z,[1,1,1],[0,r,0]))}box(ST3,0,0,.3+(i?4.3+3.7*i:4.3),0,w+.6,.34,d+.6)}
 if(o.top==='terrace')box('#6f9f34',0,0,h+3.4,-d*.1,w*.6,.6,d*.5);else{hip(o.roof,0,h+.5,0,w,d,o.top==='dome'?1.5:min(w,d)*.34);if(o.top==='dome')put(new T.SphereGeometry(min(w,d)*.36,10,6,0,TAU,0,PI/2),GOLD,10,M4(0,h+3.4,0,[1,1.2,1]))}if(o.bay)put(new T.SphereGeometry(1.5,8,5),GOLD,10,M4(0,8.6,d/2+.7))};
export const makeHomes=()=>{const L=[
 {w:9,d:8,f:3,front:'arcade',bay:1,top:'hip',vine:1},{w:10,d:8,f:2,front:'shop',balc:1,top:'hip',aw:'#dc2419'},{w:8,d:8,f:3,front:'door',top:'terrace',glass:1,vine:-1},{w:11,d:9,f:3,front:'arcade',balc:1,top:'hip',glass:1},
 {w:9,d:9,f:2,front:'door',bay:1,top:'dome'},{w:10,d:8,f:3,front:'shop',balc:1,top:'terrace',aw:'#1c8f95',vine:1},{w:7.6,d:7.6,f:4,front:'door',top:'hip',glass:1},{w:12,d:9,f:2,front:'arcade',balc:1,top:'terrace',vine:-1},
 {w:8.6,d:8,f:3,front:'shop',bay:1,top:'hip',aw:'#e04a22',vine:-1},{w:10,d:10,f:3,front:'arcade',top:'dome',glass:1,balc:1}];
 return L.map((o,i)=>{o.wall=WALL[i%WALL.length];o.trim=i%3===0?TEAL:i%3===1?RED:GOLD2;o.roof=CLAY[i%4];const v=mkVar(()=>mansion(o),far(o),80,1100);v.o=o;return v})};
