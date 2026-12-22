/* Clock tower, theatre, windmills and other landmarks */
import * as T from 'three';
import {PI,sin,cos,pick} from './palette.js';
import {TAU,H} from './land.js';
import {M4,put,box,cyl,roof,clump,greens} from './kit.js';
import {wall} from './solids.js';
import {chunk,win,WD} from './blocks.js';
import {take} from './instancing.js';

/* =============== LANDMARKS =============== */
const CL=[42,-152],TH=[-52,-296],HB={x:232,z:-94};
/* clock tower */
take(...CL,8);chunk(()=>{const[x,z]=CL,y=H(x,z)+.4;box('#a99f92',2,x,y-3.4,z,11,8.8,11);box('#f2dcae',2,x,y+16,z,7.6,31,7.6);for(const a of[-1,1])for(const b of[-1,1]){box('#e2c48c',2,x+a*3.7,y+16,z+b*3.7,1.5,31.4,1.5);cyl('#f2dcae',2,x+a*4.5,y+35,z+b*4.5,.8,.9,8,8);roof('#1fa7a8',x+a*4.5,y+39,z+b*4.5,1.5,4,8)}
 for(const h of[8,22])box('#e2c48c',0,x,y+h,z,8.8,.7,8.8);box('#f2dcae',2,x,y+36,z,9.4,10,9.4);box('#e2c48c',0,x,y+31,z,11,1,11);box('#e2c48c',0,x,y+41,z,11,1,11);
 for(let i=0;i<4;i++){const r=i*PI/2,c=cos(r),s=sin(r),P=(u,v,w)=>[x+s*w+c*u,y+36+v,z+c*w-s*u];const f=(g,col,k,u,v,w,rz=0)=>put(g,col,k,M4(...P(u,v,w),[1,1,1],[0,r,rz]));f(new T.CylinderGeometry(3.7,3.7,.4,28).rotateX(PI/2),WD,0,0,0,4.8);f(new T.CylinderGeometry(3.2,3.2,.4,28).rotateX(PI/2),'#fff3c4',0,0,0,4.95);for(let j=0;j<12;j++){const q=j/12*TAU;f(new T.BoxGeometry(.2,j%3?.4:.8,.12),'#1a1218',0,sin(q)*2.7,cos(q)*2.7,5.2,-q)}f(new T.BoxGeometry(.24,2.3,.14),'#1a1218',0,.55,.9,5.25,-.55);f(new T.BoxGeometry(.32,1.6,.14),'#e8431f',0,-.6,.35,5.25,1.05);for(const h of[-24,-15,-8])win(...P(0,h,3.86),1.5,3.2,r);}
 box('#5a3218',3,x-3.9,y+2.4,z,.3,4,2.4);roof('#ff6a1f',x,y+41.4,z,6,15,4);for(const a of[-1,1])for(const b of[-1,1])clump(x+a*6.3,y,z+b*6.3,1.5,pick(greens));wall(x,z,0,5,5,y+58)},900);

export {TH,HB};
