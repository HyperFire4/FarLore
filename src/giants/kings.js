/* The road of the seated kings: twelve of them, four hundred metres high, six on each side. One has lost his head, and it lies on the road */
import {PI,sin,cos,abs,min,max,mix,rnd,rr,pick} from '../world/palette.js';
import {flock,plant} from '../forest/flock.js';
import {sculpts} from '../world/sculpt.js';
import {KINGS,ROAD,H} from './land.js';
import {openSky,boulder} from './outer.js';
import {T,V,C,M4,put,box,cyl,lathe,at,cut,W1,W2,W3,CV,BLOCK,CARVE,RUNE,pine,bush} from './kit.js';

export const stone=sculpts(new URL('./kings.bin',import.meta.url));
export const SK=25;
/* throne, plinth and steps, in the measures of the sculpture */
const throne=lo=>{const b=(c,k,x,y,z,w,h,d)=>box(c,k,x,y,z,w,h,d);b(W1,BLOCK,0,2.3,.35,6.6,5.1,6.9);for(const s of[-1,1]){b(W2,BLOCK,s*2.75,5.9,1.2,1.35,2.4,7.4);if(!lo){b(W3,CARVE,s*2.85,7.02,1.2,1.62,.22,7.7);at(s*2.85,5.9,4.95,0,()=>{put(new T.TorusGeometry(.62,.17,7,20),W3,CARVE);put(new T.SphereGeometry(.3,10,7),W3,CARVE)})}else b(W3,CARVE,s*2.85,7.02,1.2,1.6,.2,7.6);b(W1,BLOCK,s*2.95,6.6,-2.6,1.3,13.6,1.7);if(!lo){b(W3,CARVE,s*2.95,13.5,-2.6,1.6,.35,2);at(s*2.95,13.6,-2.6,0,()=>put(new T.ConeGeometry(.85,2.2,4).rotateY(PI/4).translate(0,1.1,0),W3,CARVE))}}
 cut([[-2.7,-.2],[-2.7,14.2],[-1.5,15.3],[0,17.1],[1.5,15.3],[2.7,14.2],[2.7,-.2]],[],1.3,W1,BLOCK,M4(0,0,-2.7));if(!lo){put(new T.TorusGeometry(2.0,.2,7,36),W3,CARVE,M4(0,13.4,-2));for(let i=0;i<16;i++)put(new T.ConeGeometry(.16,1.1,4),W3,CARVE,M4(sin(i*PI/8)*2.75,13.4+cos(i*PI/8)*2.75,-2.02,[1,1,.5],[0,0,-i*PI/8]))}
 b(W2,BLOCK,0,-1.9,1.8,7.9,3.5,13);if(!lo){b(W3,CARVE,0,-.2,1.8,8.2,.25,13.4);for(let i=0;i<2;i++)b(i%2?W1:W2,BLOCK,0,-1.86-.09*i,8.33+i*.05,7.4+i*.3,.3-i*.1,.12);const g=new T.PlaneGeometry(7,1.1),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*20+3,u.getY(i)*3);put(g,'#8e927d',RUNE,M4(0,-1.05,8.32))}};
const seat=(n,lo)=>()=>at(0,0,0,0,()=>{stone.carve(n,0,.1,0,1,0);throne(lo)},SK),crown=n=>()=>at(0,0,0,0,()=>stone.carve(n,0,.1,0,1,0),SK);
const obelisk=lo=>()=>{cut([[-3.4,0],[-2.5,38],[0,44],[2.5,38],[3.4,0]],[],6,W1,CARVE,M4(0,2,0));box(W2,BLOCK,0,0,0,12,6,12);if(!lo){box(W3,CARVE,0,3.2,0,13,1,13);for(const s of[1,-1]){const g=new T.PlaneGeometry(3.6,32),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)+7,u.getY(i)*9);put(g,'#8e927d',RUNE,M4(0,20,s*3.05,[1,1,1],[0,s>0?0:PI,0]))}}};
export const kings=()=>{const o=(r)=>({ink:1500,r,md:1500,on:openSky,shade:1}),S=flock(seat('seat',0),seat('seat~',2),430,14000,{...o(190),mid:seat('seatM',1)}),K=['A','B','C'].map(k=>flock(crown('crown'+k),crown('crown'+k+'~'),430,14000,{...o(200),mid:crown('crown'+k+'M')}));
 const LOST=5;KINGS.forEach((k,i)=>{const y=ROAD.y+44,ry=k.side>0?-PI/2:PI/2,tilt=i===8?.055:0,c=pick(['#ffffff','#f3f0e0','#e6e8da']);plant(S,k.x,y,k.z,ry,1,c,tilt);const h=K[[0,1,2,1,0,2,2,0,1,2,1,0][i]];
  if(i!==LOST)plant(h,k.x,y,k.z,ry,1,c,tilt);
  else{/* the head on the road, a little sunk into it */const m=M4(-14,ROAD.y+38,1670,[1,1,1],[.32,2.5,1.42]).multiply(new T.Matrix4().makeTranslation(0,-13.2*SK,-1.0*SK));h.list.push({x:-14,y:ROAD.y+40,z:1670,s:1,c:C('#f3f0e0'),m})}
  /* small life on large knees */
  const L=(u,v,w)=>{const q=V(u*SK,v*SK,w*SK).applyMatrix4(M4(k.x,y,k.z,[1,1,1],[0,ry,0]));return[q.x,q.y,q.z]};if(i%2===0)pine(...L(2.3,6.9,2.2),rr(1.2,1.9));for(let j=0;j<3;j++)bush(...L(rr(-2.6,2.6),6.6,rr(1.6,4)),rr(1.4,2.6))});
 for(let i=0;i<13;i++){const x=rr(-90,60),z=1670+rr(-90,90);if(abs(x)>20||abs(z-1670)>70)boulder(x,z,rr(2,9))}
 const ob=flock(obelisk(0),obelisk(1),420,3000,{ink:900,r:26,on:openSky});for(let i=0;i<13;i++)for(const s of[-1,1]){const z=920+i*125;/* only where no throne stands */if(i%2||Math.abs(z-1670)<70&&s<0||(i*3+s)%8===2)continue;plant(ob,s*41,ROAD.y-.5,z,0,1,'#ffffff',(i*5+s)%7===0?.12:0)}};
