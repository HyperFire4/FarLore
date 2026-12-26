/* Eight faces, painted like the hero's, on see-through ground so that every skin colour shows. Three rows: eyes open, eyes shut, speaking */
import * as T from 'three';
import {PI} from '../world/palette.js';
const W=256,H=384,INK='#1a141c';
/* f: woman, eye: colour, brow: colour, thick, tilt, wide: size of the eyes, age: lines, mouth */
export const FACES=[{eye:'#5a8f3a',brow:'#2a1a12',t:1,w:1,m:.5},{eye:'#8a5a24',brow:'#1a1412',t:1.35,w:.92,m:.15,tilt:.35},{eye:'#3f7fb8',brow:'#6a4422',t:.9,w:1.02,m:.8,fr:1},{eye:'#6a7f8a',brow:'#c9c4bc',t:1.6,w:.82,m:.45,age:1},
 {f:1,eye:'#4f9a58',brow:'#5a2e16',t:.7,w:1.1,m:.7},{f:1,eye:'#7a4a1e',brow:'#1f1512',t:.75,w:1.12,m:.4},{f:1,eye:'#3a86c8',brow:'#a8742e',t:.65,w:1.15,m:.9,fr:1},{f:1,eye:'#74808a',brow:'#bdb6ae',t:.8,w:.9,m:.5,age:1}];
export const faces=()=>{const c=document.createElement('canvas');c.width=W*8;c.height=H*3;const x=c.getContext('2d');x.lineCap=x.lineJoin='round';
 FACES.forEach((F,i)=>[0,1,2].forEach(row=>{x.save();x.beginPath();x.rect(i*W,row*H,W,H);x.clip();x.translate(i*W,row*H);const k=W/20,X=v=>W/2+v*k,Y=v=>(187-v)*(H/30),L=v=>v*k/32;
  const P=(p,f,s,w)=>{x.beginPath();p.forEach((q,i)=>i?q.length===4?x.quadraticCurveTo(X(q[0]),Y(q[1]),X(q[2]),Y(q[3])):x.lineTo(X(q[0]),Y(q[1])):x.moveTo(X(q[0]),Y(q[1])));if(f){x.fillStyle=f;x.fill()}if(s){x.strokeStyle=s;x.lineWidth=L(w);x.stroke()}},O=(a,b,r,q,f)=>{x.fillStyle=f;x.beginPath();x.ellipse(X(a),Y(b),L(r),L(q),0,0,7);x.fill()};
  x.globalAlpha=.30;for(const s of[-1,1])O(s*5.2,165.2,46,24,'#e0503a');x.globalAlpha=1;
  if(F.fr){x.globalAlpha=.55;for(const s of[-1,1])for(const[a,b]of[[4,165.9],[5,166.4],[5.9,165.8],[4.7,165]])O(s*a,b,6,6,'#9a5230');x.globalAlpha=1}
  for(const s of[-1,1]){const w=F.w,cx=3.75,cy=169.2,e=(a,b)=>[s*(cx+(a-cx)*w),cy+(b-cy)*w],E=(a,b,p,q)=>[...e(a,b),...e(p,q)];
   if(row===1)P([e(1.9,168.8),E(3.8,167.7,5.9,169.2)],0,INK,16);
   else{x.save();P([e(1.7,168.6),E(2.2,171,4,171.2),E(5.7,171,6,169.4),E(5.4,167.4,3.8,167.3),E(2.2,167.3,1.7,168.6)],'#fffdf6');x.clip();O(s*cx,cy,45*w,60*w,INK);O(s*cx,cy-.2,38*w,52*w,F.eye);O(s*cx,cy-.9*w,25*w,24*w,'#ffffff55');O(s*cx,cy,17*w,26*w,INK);x.fillStyle='#00000040';x.fillRect(X(-9),Y(cy+2.3*w),W,L(26));O(s*cx-.55,cy+.9*w,12,14,'#fff');x.restore();P([e(1.55,168.9),E(2.2,171.3,4.1,171.4),E(5.7,171.3,6.4,F.f?170.6:170.1)],0,INK,F.f?20:16);if(F.f)P([e(6,170.6),e(7,171.5)],0,INK,11);P([e(2.6,167.4),E(4,166.9,5.4,167.6)],0,'#5a2a1c99',6)}
   const t=F.t,d=(F.tilt||0)*-1,b=F.f?.5:0;P([e(1.4,172.5+d+b*.6),E(3.6,173.8+b,7,173+b*.6),E(4,173.9+b+t*.75,1.2,172.9+d+b*.6+t*.8)],F.brow,F.brow,5);
   if(F.age){P([e(6.6,168.6),e(7.6,168)],0,'#5a2a1c88',6);P([e(6.6,169.3),e(7.7,169.5)],0,'#5a2a1c88',6);P([[s*2.9,164.6],[s*3.9,163.4,s*3.7,161.9]],0,'#5a2a1c77',7);P([e(2.2,166.4),E(3.6,165.7,5,166.2)],0,'#5a2a1c66',6)}}
  if(F.age)for(const y of[176,177.6])P([[-3.6,y],[0,y+.5,3.6,y]],0,'#5a2a1c55',6);
  const m=F.m,mc=F.f?'#a8322e':'#6e2a1e';
  if(row===2){P([[-1.9,162.7],[0,162.9,1.9,162.7],[1.5,160.2,0,160.1],[-1.5,160.2,-1.9,162.7]],'#6a1a1a',INK,7);x.save();P([[-1.7,162.6],[0,162.8,1.7,162.6],[1.5,161.9,0,161.9],[-1.5,161.9,-1.7,162.6]],'#fff');x.restore()}
  else{P([[-2.5,162.2+m*.5],[0,162.1-m*1.1,2.5,162.2+m*.5]],0,mc,F.f?13:10);if(F.f)P([[-1,161.1-m*.2],[0,160.8-m*.2,1,161.1-m*.2]],0,'#a8322e88',9);else P([[-.8,160.4],[0,160.15,.8,160.4]],0,'#5a2a1c66',6)}
  x.restore()}));
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
