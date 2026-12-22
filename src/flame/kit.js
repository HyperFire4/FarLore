/* Building kit of the Flame Kingdom: arches, columns, balustrades, golden domes, windows, feathers and flames */
import * as T from 'three';
import {ST} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,rnd,rr,pick,V} from '../world/palette.js';
import {M4,put,box,cyl,flat,lathe,tube,lump} from '../world/kit.js';

export const TAU=PI*2;
/* colours: cream stone, warm stone, trim, clay tile, gold, copper, banner red */
export const ST1='#fbe9c4',ST2='#eabd7c',ST3='#d4894a',CLAY=['#ec5f2a','#e04a22','#f27a34','#d9542f'],GOLD='#ffbe2e',GOLD2='#ff9d1e',COP='#f08a2c',RED='#dc2419',TEAL='#1c8f95',DARK='#6b2c1c';
export const LEAF=[['#ff8a1c','#ffab24','#f56a16'],['#e8361f','#ff5a2a','#c92a24'],['#ffc22e','#ffa91c','#ffd84a']];

const mirror=(pts)=>pts;
/* the outline of an arched opening, as a path. pt: pointed */
export const archP=(P,x,w,h,pt)=>{const s=h-w*(pt?.72:.5);P.moveTo(x-w/2,0);P.lineTo(x-w/2,s);if(pt){P.quadraticCurveTo(x-w/2,s+w*.44,x,h);P.quadraticCurveTo(x+w/2,s+w*.44,x+w/2,s)}else P.absarc(x,s,w/2,PI,0,true);P.lineTo(x+w/2,0);P.lineTo(x-w/2,0);return P};
export const archG=(w,h,d,pt,seg=5)=>new T.ExtrudeGeometry(archP(new T.Shape(),0,w,h,pt),{depth:d,bevelEnabled:false,curveSegments:seg});
/* a wall with a row of arches: len along x, centred, standing on y */
export const arcade=(c,x,y,z,len,h,n,d,o={})=>{const s=new T.Shape(),W=len/n,w=W*(o.w||.7);s.moveTo(-len/2,0);for(let i=0;i<n;i++){const q=-len/2+(i+.5)*W,a=new T.Path();s.lineTo(q-w/2,0);const H=o.h||h*.8,t=H-w*(o.pt?.72:.5);s.lineTo(q-w/2,t);if(o.pt){s.quadraticCurveTo(q-w/2,t+w*.44,q,H);s.quadraticCurveTo(q+w/2,t+w*.44,q+w/2,t)}else s.absarc(q,t,w/2,PI,0,true);s.lineTo(q+w/2,0)}s.lineTo(len/2,0);s.lineTo(len/2,h);s.lineTo(-len/2,h);
 put(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:o.seg||6}),c,o.k??2,M4(x,y,z,[1,1,1],[0,o.ry||0,0]).multiply(M4(0,0,-d/2)));
 const u=M4(x,y,z,[1,1,1],[0,o.ry||0,0]);put(new T.BoxGeometry(len+.5,h*.045+.15,d+.7),o.trim||ST3,0,u.clone().multiply(M4(0,h,0)));
 if(!o.plain)for(let i=0;i<=n;i++){const q=-len/2+i*W;put(new T.BoxGeometry(W*(1-(o.w||.7))*.9+.1,h*.035+.12,d+.45),o.trim||ST3,0,u.clone().multiply(M4(q,(o.h||h*.8)-w*(o.pt?.72:.5),0)));put(new T.BoxGeometry(W*(1-(o.w||.7))*.95+.15,h*.06,d+.5),o.trim||ST3,0,u.clone().multiply(M4(q,h*.03,0)))}};
export const column=(x,y,z,r,h,c=ST1,seg=10)=>{put(lathe([[r*1.45,0],[r*1.45,h*.03],[r*1.15,h*.05],[r,h*.08],[r*.86,h*.88],[r*1.05,h*.91],[r*1.4,h*.97],[r*1.4,h],[0,h]],seg),c,0,M4(x,y,z))};
/* a window with a raised frame. Glass: 12 flame colours, 5 plain glow */
export const awin=(x,y,z,w,h,ry=0,k=5,pt=1,frame=ST3)=>{const m=M4(x,y,z,[1,1,1],[0,ry,0]);put(archG(w+.5,h+.4,.22,pt,4),frame,0,m.clone().multiply(M4(0,-.2,-.08)));put(new T.ShapeGeometry(archP(new T.Shape(),0,w,h,pt),4),k===12?'#ffb13a':'#ffc145',k,m.clone().multiply(M4(0,0,.17)))};
export const door=(x,y,z,w,h,ry=0,c='#8a3f1f')=>{const m=M4(x,y,z,[1,1,1],[0,ry,0]);put(archG(w+.7,h+.45,.34,1,5),ST3,0,m.clone().multiply(M4(0,0,-.1)));put(archG(w,h,.1,1,5),c,3,m.clone().multiply(M4(0,0,.2)));put(new T.BoxGeometry(.08,h*.9,.06),DARK,0,m.clone().multiply(M4(0,h*.45,.32)));for(const s of[-1,1])put(new T.SphereGeometry(w*.05,6,5),GOLD,10,m.clone().multiply(M4(s*w*.12,h*.42,.36)))};
/* polished golden dome with ribs and a spire */
export const gdome=(x,y,z,r,o={})=>{const c=o.c||GOLD,hh=o.h||1.12,P=[];for(let i=0;i<=11;i++){const t=i/11*PI/2;P.push([r*cos(t)*(1+.1*sin(t*2)),r*hh*sin(t)*(1+.12*t*t/2.4)])}const n=o.n||24;put(lathe(P,n),c,10,M4(x,y,z));put(new T.TorusGeometry(r*1.03,r*.06,6,n+4).rotateX(PI/2),o.rib||GOLD2,10,M4(x,y,z));
 if(!o.plain)for(let i=0;i<(o.ribs||8);i++){const a=i/(o.ribs||8)*TAU;tube(o.rib||GOLD2,10,P.filter((_,j)=>j%2===1||j===0).map(([q,e])=>V(x+cos(a)*q*1.01,y+e,z+sin(a)*q*1.01)),r*.034,r*.02,7,4)}
 put(lathe([[0,-.3],[.3,0],[.1,.3],[.24,.6],[.06,.95],[.16,1.2],[.03,1.5],[0,2.9]],8),c,10,M4(x,y+r*hh*1.12,z,[r*.36,r*.36,r*.36]))};
/* round drum under a dome, with windows */
export const drum=(x,y,z,r,h,n=8,k=12,c=ST1)=>{put(lathe([[r*1.08,0],[r*1.08,h*.07],[r,h*.09],[r,h*.9],[r*1.1,h*.93],[r*1.1,h],[0,h]],max(16,n*2)),c,2,M4(x,y,z));for(let i=0;i<n;i++){const a=(i+.5)/n*TAU,w=r*.5*8/n;awin(x+sin(a)*r*.985,y+h*.2,z+cos(a)*r*.985,w,h*.6,a,k);const b=i/n*TAU;column(x+sin(b)*r*1.02,y+h*.06,z+cos(b)*r*1.02,r*.045,h*.86,ST2,7)}};
/* slim tower with a balcony and a small dome */
export const minaret=(x,y,z,r,h,o={})=>{put(lathe([[r*1.5,-3],[r*1.5,h*.05],[r*1.15,h*.08],[r,h*.12],[r*.9,h*.58],[r*1.5,h*.62],[r*1.5,h*.645],[r*.82,h*.65],[r*.76,h*.82],[r*1.15,h*.85],[r*1.15,h*.872],[0,h*.872]],10),o.c||ST1,2,M4(x,y,z));for(const q of[.24,.42])for(let i=0;i<4;i++){const a=i*PI/2+PI/4*0;awin(x+sin(a)*r*.93,y+h*q,z+cos(a)*r*.93,r*.5,h*.07,a,12)}
 for(let i=0;i<6;i++){const a=i/6*TAU;put(new T.CylinderGeometry(r*.09,r*.11,h*.08,6),ST2,0,M4(x+cos(a)*r*.88,y+h*.91,z+sin(a)*r*.88))}put(new T.CylinderGeometry(r*1.12,r*1.12,h*.012,12),ST3,0,M4(x,y+h*.952,z));gdome(x,y+h*.955,z,r*.98,{n:14,ribs:6,c:o.gold})};
/* clay hipped roof with a broad eave */
export const hip=(c,x,y,z,w,d,h,e=.7)=>{const g=flat(new T.CylinderGeometry(.18,Math.SQRT1_2,1,4,1,false,PI/4)),p=g.attributes.position,k=min(w,d);for(let i=0;i<p.count;i++){const top=p.getY(i)>0,X=p.getX(i),Z=p.getZ(i);p.setXYZ(i,top?Math.sign(X)*max(.12,(w-k)/2+k*.03):Math.sign(X)*(w/2+e),top?h:0,top?Math.sign(Z)*max(.12,(d-k)/2+k*.03):Math.sign(Z)*(d/2+e))}g.computeVertexNormals();put(g,c,1,M4(x,y,z));put(new T.BoxGeometry(w+e*2-.1,.26,d+e*2-.1),ST3,0,M4(x,y-.12,z));
 const q=min(w,d);for(const sx of[-1,1])for(const sz of[-1,1])tube(COP,0,[V(x+sx*(w/2+e),y+.06,z+sz*(d/2+e)),V(x+sx*max(.12,(w-q)/2+q*.03),y+h+.05,z+sz*max(.12,(d-q)/2+q*.03))],.13,.1,1,5);tube(COP,0,[V(x-(w-q)/2-.1,y+h+.05,z-(d-q)/2),V(x+(w-q)/2+.1,y+h+.05,z+(d-q)/2)],.15,.15,1,5)};
export const awning=(x,y,z,w,d,c1,c2,ry=0)=>{const n=max(4,Math.round(w/.7)),m=M4(x,y,z,[1,1,1],[0,ry,0]);for(let i=0;i<n;i++)put(new T.BoxGeometry(w/n+.01,.1,d*1.08),i%2?c1:c2,0,m.clone().multiply(M4(-w/2+(i+.5)*w/n,-d*.16,d/2,[1,1,1],[.32,0,0])));for(let i=0;i<n;i++)put(new T.CylinderGeometry(w/n/2,w/n/2,.1,8,1,false,0,PI).rotateX(PI/2).rotateZ(PI/2*3),i%2?c1:c2,0,m.clone().multiply(M4(-w/2+(i+.5)*w/n,-d*.33,d*1.02)))};
/* leaves that belong to a building (so they move with the design) */
let LG=null;export const bush=(x,y,z,s,c,sy=.8)=>put(LG??=lump(1,.2),c,8,M4(x,y,z,[s,s*sy,s],[0,rnd()*6,0]));
/* a surface from a function: u goes round, v goes up */
export const surf=(nu,nv,f,c,k,m)=>{const p=[],ix=[],u=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i/nu,j/nv);p.push(q[0],q[1],q[2]);u.push(i/nu,j/nv);if(i<nu&&j<nv){const a=j*(nu+1)+i;ix.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();put(g,c,k,m)};
/* body from rings: each ring is [y, half width x, half depth z, shift z, pleats] */
export const body=(R,c,k,m,nu=24,nv=26,pl=12)=>{const q=(j,t)=>{const a=R[max(0,j-1)],b=R[j],d=R[min(R.length-1,j+1)],e=R[min(R.length-1,j+2)];return b.map((_,i)=>.5*(2*b[i]+(d[i]-a[i])*t+(2*a[i]-5*b[i]+4*d[i]-e[i])*t*t+(3*b[i]-a[i]-3*d[i]+e[i])*t*t*t))};surf(nu,nv,(u,v)=>{const s=v*(R.length-1),j=min(R.length-2,Math.floor(s)),r=q(j,s-j),a=-u*TAU,w=1+(r[4]||0)*sin(a*pl);return[cos(a)*max(0,r[1])*w,r[0],sin(a)*max(0,r[2])*w+r[3]]},c,k,m)};

/* ---- feathers and wings ---- */
let FG=null;const fgeo=()=>{if(FG)return FG;FG=lathe([[0,0],[.3,.05],[.5,.3],[.52,.6],[.36,.85],[0,1]],6);return FG};
const vx=V(),vy=V(),vz=V();
/* one feather from a point along a direction. n: which way its flat side faces */
export const feather=(p,d,n,L,w,c,k=10,th=.16)=>{vy.copy(d).normalize();vx.crossVectors(vy,n).normalize();vz.crossVectors(vx,vy);const m=new T.Matrix4().makeBasis(vx.clone().multiplyScalar(w),vy.clone().multiplyScalar(L),vz.clone().multiplyScalar(w*th)).setPosition(p);put(fgeo(),c,k,m)};
/* a spread wing. s: side, L: span, up: how high the tip rises, cs: colours from the leading edge down */
export const wing=(o,s,L,up,cs,k=10,n=11,back=.25)=>{const P=t=>V(o.x+s*L*t*(1-.08*t),o.y+L*up*sin(t*PI*.62)*(.6+.4*t),o.z-L*back*t*t),N=V(0,0,1);
 for(let r=0;r<3;r++){const cnt=r?n-r:n+3,T0=r?.06:.1;for(let i=0;i<cnt;i++){const t=T0+(1-T0)*i/(cnt-1),a=mix(-1.62,.5,Math.pow(t,1.5)),len=L*[.62,.38,.22][r]*(.62+.55*sin(t*PI*.8)),d=V(s*cos(a),sin(a),-.05);const p=P(t).addScaledVector(d,-L*.03);p.z+=r*L*.022-(i%2)*L*.006;p.y+=L*.01;feather(p,d,N,len,L*[.075,.075,.07][r],cs[min(r,cs.length-1)],k,.2)}}
 const Q=[];for(let i=0;i<=7;i++)Q.push(P(i/7).add(V(0,L*.012,L*.05)));tube(cs[cs.length-1],k,Q,L*.05,L*.02,14,7)};
/* tongue of flame cut from stone or gold, for crests and gables. Lies in x,y */
export const flameSh=(w,h,lean=0)=>{const s=new T.Shape();s.moveTo(0,0);s.bezierCurveTo(w*.62,h*.06,w*.58,h*.36,w*.3+lean*w,h*.52);s.quadraticCurveTo(w*.3+lean*w,h*.36,w*.14+lean*w*.5,h*.34);s.bezierCurveTo(w*.22+lean*w,h*.6,w*.02+lean*w,h*.78,lean*w*1.6,h);s.bezierCurveTo(-w*.1+lean*w,h*.74,-w*.38,h*.66,-w*.24,h*.4);s.quadraticCurveTo(-w*.42,h*.46,-w*.44,h*.6);s.bezierCurveTo(-w*.66,h*.36,-w*.6,h*.06,0,0);return s};
export const tongue=(x,y,z,w,h,d,c,k=10,ry=0,lean=0,rz=0)=>put(new T.ExtrudeGeometry(flameSh(w,h,lean),{depth:d,bevelEnabled:false,curveSegments:5}),c,k,M4(x,y,z,[1,1,1],[0,ry,rz]));
/* a gable crest: a fan of tongues, tallest in the middle */
export const crest=(x,y,z,w,h,ry=0,c=GOLD,n=7)=>{const m=M4(x,y,z,[1,1,1],[0,ry,0]);for(let i=0;i<n;i++){const t=(i+.5)/n*2-1,g=new T.ExtrudeGeometry(flameSh(w/n*2.3,h*(1-.62*t*t)),{depth:.5,bevelEnabled:false,curveSegments:4});put(g,i%2?GOLD2:c,10,m.clone().multiply(M4(t*w*.46,-abs(t)*h*.12,.1*(i%2),[1,1,1],[0,0,-t*.5])))}};
/* steps going up towards -z from the front edge. w wide, n steps, base at y */
export const steps=(x,y,z,w,n,o={})=>{const R=o.rise||.32,D=o.run||.5;ST.noInk=true;for(let i=0;i<n;i++){const t=(i+1)*R;box(ST1,2,x,y+t/2-(o.deep||1),z-(i+.5)*D,w,t+(o.deep||1)*2,D+.02);box(ST3,0,x,y+t-.035,z-i*D+.03,w+.04,.07,.08)}ST.noInk=false;return[y+n*R,z-n*D]};
export const banner=(x,y,z,h,ry=0,c=RED)=>{const m=M4(x,y,z,[1,1,1],[0,ry,0]);put(new T.CylinderGeometry(.09,.12,h,7),DARK,0,m.clone().multiply(M4(0,h/2,0)));put(new T.SphereGeometry(.24,8,6),GOLD,10,m.clone().multiply(M4(0,h+.15,0)));put(new T.BoxGeometry(1.9,.12,.12),GOLD,10,m.clone().multiply(M4(0,h*.94,.12)));const s=new T.Shape();s.moveTo(-.8,0);s.lineTo(.8,0);s.lineTo(.8,-h*.5);s.lineTo(0,-h*.6);s.lineTo(-.8,-h*.5);put(new T.ShapeGeometry(s),c,0,m.clone().multiply(M4(0,h*.93,.14)));put(new T.ShapeGeometry(flameSh(1,1.5)),GOLD,0,m.clone().multiply(M4(0,h*.55,.19)))};
/* wall hanging */
export const hanging=(x,y,z,w,h,ry=0,c=RED)=>{const m=M4(x,y,z,[1,1,1],[0,ry,0]),s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,-h*.86);s.lineTo(0,-h);s.lineTo(-w/2,-h*.86);put(new T.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false}),c,0,m);put(new T.BoxGeometry(w+.4,.22,.3),GOLD,10,m.clone().multiply(M4(0,0,.05)));put(new T.ExtrudeGeometry(flameSh(w*.62,h*.4),{depth:.1,bevelEnabled:false,curveSegments:4}),GOLD,10,m.clone().multiply(M4(0,-h*.66,.06)))};
