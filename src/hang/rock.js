/* The floating mountain: its broken belly from which everything hangs, its peaks, the cavern inside of it with the hole in its floor and the shaft
   of light in its roof, great pendants of rock, roots, ivy, iron rings as large as houses, and crystals */
import {K,Q,LO,fine,both,design,set,shine,chunk,lights,links,link,rod,beam,limb,chain,STEEL,RUST,W0,W1,W2,S1,S2,S3,S4,slab,T,V,C,M4,put,box,cyl,lathe,tube,at,flat,soft,ST,PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,rnd,rr,pick} from './kit.js';
import {bodies} from '../world/solids.js';
import {S,mat} from '../world/ink.js';
import {inkShell} from '../world/kit.js';
import {inkM} from '../world/ink.js';
import {HUB,AT,noise,fbm,edgeR,belly,roofY,peakY,clear,TAU,CLOUDS} from './land.js';

const ROCK='#4a4f55';
/* a surface through rings of points. Every ring has the same number of corners */
const loft=(R,c,k,flip=false,ux=0)=>{const p=[],u=[],n=R[0].length;const f=(a,b,d)=>{for(const v of flip?[a,d,b]:[a,b,d]){p.push(v.x,v.y,v.z);u.push(ux,0)}};for(let i=0;i<R.length-1;i++)for(let j=0;j<n;j++){const a=R[i][j],b=R[i][(j+1)%n],d=R[i+1][j],e=R[i+1][(j+1)%n];if((i+j)%2){f(a,b,d);f(b,e,d)}else{f(a,b,e);f(a,e,d)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();put(g,c,k)};
/* the mountain would lay its shadow over the whole city. It throws none, and the clouds light the city from below */
const big=(f,line=true)=>{const o=ST.bin;ST.bin=[];f();const L=ST.bin;ST.bin=o;for(const q of L){q.computeBoundingSphere();const m=new T.Mesh(q,mat);m.receiveShadow=true;S.add(m);if(line)S.add(new T.Mesh(inkShell([q]),inkM));bodies.push({g:q,soft:null})}};
const N=112,pt=(a,r,y)=>V(HUB.x+sin(a)*r,y,HUB.z+cos(a)*r),round=(f)=>Array.from({length:N},(_,i)=>f(i/N*TAU,i));
export const mountain=()=>{
 big(()=>{const R=[],M=30;for(let j=0;j<=M;j++)R.push(round(a=>{const t=j/M,r=mix(HUB.hole,edgeR(a),t),q=pt(a,r,0),w=j&&j<M?3.2:0;q.x+=w*(noise(q.x*.13,q.z*.13)-.5);q.z+=w*(noise(q.x*.11+9,q.z*.12)-.5);q.y=belly(q.x,q.z);return q}));loft(R,ROCK,Q.rock,false)});
 big(()=>{/* its rim, and the peaks over it */const R=[round(a=>{const q=pt(a,edgeR(a),0);q.y=belly(q.x,q.z);return q})];for(const[e,h]of[[1.035,7],[1.02,15]])R.push(round(a=>{const q=pt(a,edgeR(a)*e*(1+.03*noise(a*9,e*40)),0),b=pt(a,edgeR(a),0);q.y=belly(b.x,b.z)+h+4*noise(a*14,h);return q}));const M=26;for(let j=1;j<=M;j++)R.push(round(a=>{const q=pt(a,mix(edgeR(a),HUB.shaft,(j/M)**.9),0);q.y=max(peakY(q.x,q.z),belly(q.x,q.z)+14);if(j===M)q.y=TOP;return q}));loft(R,ROCK,Q.rock,false)});
};
export const TOP=206;
/* ---- the cavern ---- */
export const cavern=()=>{const F=HUB.floor,G=HUB.cave;
 big(()=>{/* the way through the floor */loft([round(a=>{const q=pt(a,HUB.hole,0);q.y=F-3;return q}),round(a=>{const q=pt(a,HUB.hole,0);q.y=belly(q.x,q.z);return q})],ROCK,Q.rock,false);
  /* walls and roof, up to the light */const R=[];for(const[r,y,w]of[[G+1,F-1,0],[G+1.5,F+6,1.5],[G+3,F+14,3],[G+2,F+22,3],[G-4,F+31,4],[G-14,F+40,5],[G-28,F+48,5],[HUB.shaft+7,F+55,3],[HUB.shaft+1,F+64,1.5],[HUB.shaft,F+80,1],[HUB.shaft,TOP,0]])R.push(round(a=>pt(a,r+w*(noise(a*5+3,y*.09)*2-1)+w*.7*(noise(a*13,y*.2)*2-1),y+(w>2?w*.8*(noise(a*7,y)-.5):0))));loft(R,ROCK,Q.rock,true)},false);
 big(()=>loft([round(a=>pt(a,G+1.2,F)),round(a=>pt(a,HUB.hole+14,F)),round(a=>pt(a,HUB.hole,F))],ROCK,Q.rock,false,1));
 big(()=>{/* the masonry ring round the hole, held by iron */const q=(a,b)=>round(i=>pt(i,a,b)),r=HUB.hole;loft([q(r,F+.02),q(r-.55,F+.02),q(r-.55,F-3.4),q(r+.2,F-3.4)],S2,K.stone,false)});
};
/* ---- great pieces of rock that hang from the belly ---- p: 2 is round, more is squarer. cut: height at which it is flat on top */
const crag=(x,z,rx,rz,top,bot,sd,{p=2.6,cut=null,n=22,w=.13}={})=>big(()=>{const R=[],M=9,ring=(y,f)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,s=sin(a),c=cos(a),e=(abs(s)**p+abs(c)**p)**(-1/p),q=f*(1-w+w*2*noise(a*3.1+sd,y*.05+sd)*(.6)+w*.5*(noise(a*8+sd,y*.13)-.5));return V(x+s*e*rx*min(1,q),y+(cut===null||y<cut-.5?3*(noise(i*3.3,y*.3+sd)-.5)*min(1,(1-f)*3+.3):0),z+c*e*rz*min(1,q))});
  if(cut!==null)R.push(Array.from({length:n},()=>V(x,cut,z)),ring(cut,1).map(v=>V(v.x,cut,v.z)));const y0=cut??top;for(let j=cut===null?0:1;j<=M;j++){const t=j/M,y=mix(y0,bot,t);R.push(ring(y,t>.995?.03:(1-t**2.3)**.8*(.9+.1*(1-t))))}loft(R,ROCK,Q.rock,true,0)});
export const WALL={x:-142,z:-38,rx:29,rz:92};
export const crags=()=>{crag(WALL.x,WALL.z,WALL.rx,WALL.rz,80,-74,3,{p:7,n:34,w:.07});
 crag(190,-38,31,50,2,-78,8,{p:5,cut:2,n:30,w:.09});crag(186,-101,22,21,96,-52,5,{});crag(150,-112,15,17,92,-24,11,{});
 crag(-176,60,26,30,90,-50,21,{});crag(-24,-196,30,20,84,-46,31,{});crag(104,-182,24,22,86,-30,41,{});crag(-112,-170,26,24,86,-64,51,{});
 /* stones that have hung there for ever */
 const ST3=[0,1,2].map(k=>design(()=>{const n=LO.on?6:8,R=[];for(const[y,r]of[[3,1.15],[-.5,1],[-3.2,.66],[-5.6,.42],[-8.4,.2],[-10.5,.02]])R.push(Array.from({length:n},(_,i)=>{const a=i/n*TAU;const q=r*(1+.5*(noise(i*2.1+k*7,y*.4+k)-.5));return V(sin(a)*q*2.3+.3*sin(y*.5+k),y,cos(a)*q*2.3)}));loft(R,ROCK,Q.rock,true)},140,900));
 for(let i=0,n=0;i<900&&n<110;i++){const a=rnd()*TAU,r=mix(24,edgeR(a)*.97,Math.sqrt(rnd())),x=HUB.x+sin(a)*r,z=HUB.z+cos(a)*r,s=rr(.5,1.7),y=roofY(x,z);if(y===null||!clear(x,z,4,20))continue;n++;set(pick(ST3),x,y,z,rnd()*6,[s,s*rr(.8,1.5),s])}};

/* ---- roots and ivy ---- */
export const green=()=>{
 const ROOT=[0,1,2].map(k=>design(()=>{for(let i=0;i<(LO.on?5:11);i++){const a=i*2.4+k,l=rr(4,11),d=rr(5,15),b=rr(.18,.5);const P=[V(sin(a)*.6,2,cos(a)*.6),V(sin(a)*l*.45,-.6-rnd(),cos(a)*l*.45),V(sin(a+.3)*l*.8,-d*.3,cos(a+.3)*l*.8),V(sin(a+.1)*l*.95+rr(-1,1),-d,cos(a+.1)*l*.95+rr(-1,1))];limb(pick(['#3b2c22','#463427','#32261e']),K.wood,P,[b,b*.8,b*.5,.04],LO.on?5:12,LO.on?3:5,.15);if(!LO.on&&i%2)soft(()=>limb('#3b2c22',K.wood,[P[2],P[2].clone().add(V(rr(-2,2),-3,rr(-2,2))),P[2].clone().add(V(rr(-2.5,2.5),-7,rr(-2.5,2.5)))],[b*.45,b*.3,.03],7,4,.1))}},110,700));
 for(const o of ROOT)o.air=true;
 let n=0;for(let i=0;i<500&&n<26;i++){const a=rnd()*TAU,r=rr(34,200),x=HUB.x+sin(a)*r,z=HUB.z+cos(a)*r,y=roofY(x,z);if(y===null||!clear(x,z,6,16))continue;n++;set(pick(ROOT),x,y,z,rnd()*6,rr(.8,1.7))}
 const IVY=[0,1].map(k=>design(()=>soft(()=>{const m=LO.on?4:9;for(let i=0;i<m;i++){const x=(i/(m-1)-.5)*3.4,l=rr(2.5,7),z=rr(-.5,.5);put(new T.BoxGeometry(.05,l,.05),'#2c3a22',0,M4(x,-l/2,z));const q=LO.on?4:Math.round(l*2.6);for(let j=0;j<q;j++){const s=(LO.on?.9:.42)*(1-.5*j/q),g=new T.PlaneGeometry(s*1.1,s*1.5),t=rnd()*6;put(g,pick(['#4d6a2c','#3d5826','#5f7c34','#34491f']),0,M4(x+sin(t)*.16,-(j+.4)/q*l,z+cos(t)*.16,[1,1,1],[.5,t,0]))}}}),70,420));for(const o of IVY)o.air=true;
 n=0;for(let i=0;i<900&&n<90;i++){const a=rnd()*TAU,r=mix(20,edgeR(a)*.99,Math.sqrt(rnd())),x=HUB.x+sin(a)*r,z=HUB.z+cos(a)*r,y=roofY(x,z);if(y===null||noise(x*.02+4,z*.02)<.42)continue;n++;set(pick(IVY),x,y+.3,z,rnd()*6,rr(.9,2.1))}
 /* over the edge of the market wall and under the walks */for(let i=0;i<20;i++){const z=-112+i*8;set(pick(IVY),WALL.x+WALL.rx-.6,rr(-4,-1.5),z,PI/2,rr(.8,1.4))}for(const[id,k]of[['arr',5],['gate',5],['loft',3],['u1',3],['u3',3]])for(let i=0;i<k;i++){const p=AT[id];set(pick(IVY),p.x+(i/(k-1)-.5)*p.hx*1.6,p.y-.3,p.z+p.hz*(i%2?1:-1),p.ry,rr(.5,.9))}
 /* pines on the back of the mountain */const PINE=design(()=>{put(new T.CylinderGeometry(.18,.3,3,5),'#3b2c22',K.wood,M4(0,.5,0));for(let i=0;i<4;i++)put(flat(new T.ConeGeometry(2.1-i*.42,3.1,LO.on?5:8)),['#2c4430','#34503a'][i%2],0,M4(0,2.4+i*1.5,0,[1,1,1],[0,i,0]))},130,1400);
 for(let i=0,m=0;i<900&&m<150;i++){const a=rnd()*TAU,r=rr(40,edgeR(a)*.98),x=HUB.x+sin(a)*r,z=HUB.z+cos(a)*r;if(noise(x*.03,z*.03)<.45)continue;m++;set(PINE,x,peakY(x,z)-.8,z,rnd()*6,rr(.9,2))}};

/* ---- iron ---- rings in the rock, and chains across the sky */
export const irons=()=>{const RING=design(()=>{box(STEEL,Q.iron,0,1.2,0,1.5,3.4,1.5);box(STEEL,Q.iron,0,-.5,0,2.3,.7,2.3);put(new T.TorusGeometry(2.6,.46,LO.on?5:9,LO.on?12:26),'#6a5348',Q.iron,M4(0,-3.0,0));at(0,-5.4,0,0,()=>links(13,.26,LO.on?5:9))},130,900);
 for(const[x,z,a]of[[-26,92,.3],[38,78,1.2],[-84,48,.2],[24,-76,.9],[-20,-78,2],[92,-64,.4],[104,70,1],[-60,-140,1.8],[60,-150,.5],[140,10,.6],[-26,40,1.5],[30,18,2.4]])set(RING,x,roofY(x,z)-.5,z,a);
 const B=(a,b,sag,s)=>both(()=>{const L=a.distanceTo(b),n=Math.round((L+sag*.6)/(s*5.2)),p=t=>a.clone().lerp(b,t).add(V(0,-4*sag*t*(1-t),0));for(let i=0;i<n;i++){const u=p(i/n),v=p((i+1)/n),d=v.clone().sub(u),l=d.length(),m=u.add(v).multiplyScalar(.5);put(link(s*1.75,l/2+s*.95,s),'#5a4a42',Q.iron,new T.Matrix4().compose(m,new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),i%2*PI/2+.35)),V(1,1,1)))}},120);
 const r=(x,z,d=0)=>V(x,(roofY(x,z)??70)+1-d,z);
 B(r(64,112),r(-6,70),16,.62);B(r(20,118),r(92,60),20,.62);B(r(-84,92),r(-26,52),13,.5);B(r(-90,-120),r(-20,-150),18,.55);B(r(120,-80),r(66,-132),16,.55)};

/* ---- crystals ---- pale blue ones, in the cavern and here and there in the rock */
export const crystals=()=>{const CR=[0,1].map(k=>design(()=>{const n=LO.on?4:8;for(let i=0;i<n;i++){const a=i*2.4+k,t=i?rr(.25,.85):0,l=(i?rr(1.4,2.9):3.9),r=l*.16;const g=flat(new T.CylinderGeometry(r,r*.9,l,6)),h=flat(new T.ConeGeometry(r*.9,r*1.9,6).rotateX(PI));const m=M4(sin(a)*.5*(i?1:0),.3,cos(a)*.5*(i?1:0),[1,1,1],[cos(a)*t*-1,0,sin(a)*t]);const c=pick(['#6fc8f0','#8ad8fa','#5ab0ea']);put(g,c,Q.crystal,m.clone().multiply(M4(0,-l/2,0)));put(h,c,Q.crystal,m.clone().multiply(M4(0,-l-r*.95,0)))}glowAt_(0,-3,0)},110,700));
 const F=HUB.floor;for(let i=0;i<26;i++){const a=i*2.4+.4,r=rr(18,46),h=F+mix(54,33,ss(16,48,r)),s=rr(.9,2);set(CR[i%2],HUB.x+sin(a)*r,h,HUB.z+cos(a)*r,rnd()*6,s);shine(HUB.x+sin(a)*r*.9,F+5,HUB.z+cos(a)*r*.9,15,'#6fc8f0',.34,false)}
 for(const[x,z]of[[-70,-20],[44,-44],[-30,70],[96,10],[-80,-110],[26,-150],[-10,-66]])set(CR[0],x,roofY(x,z)+.2,z,rnd()*6,rr(1.2,2.2));
 /* roots of the trees above break through the roof of the cavern. Their sap glows */
 both(()=>{for(let i=0;i<7;i++){const a=i/7*TAU+.3,P=[],q=k=>V(HUB.x+sin(a+k*.13)*k,0,HUB.z+cos(a+k*.13)*k);for(const[r,y]of[[9,F+74],[15,F+53],[26,F+43],[38,F+33],[46,F+24]]){const v=q(r);v.y=y+rr(-2,2);P.push(v)}const R=rr(.9,1.5);limb('#3d3022',Q.root,P,[R*1.2,R,R*.75,R*.5,.1],LO.on?9:22,LO.on?5:8,.2);for(let j=0;j<(LO.on?2:5);j++){const k=1+j%3,b=P[k],e=rr(-1,1);limb('#44361f',Q.root,[b,b.clone().add(V(rr(-4,4),-3,rr(-4,4))),b.clone().add(V(rr(-7,7),-6-rnd()*3,rr(-7,7))),b.clone().add(V(rr(-8,8),-11-rnd()*6,rr(-8,8)))],[R*.45,R*.32,R*.2,.04],LO.on?5:12,LO.on?3:5,.15)}}},90)};
const glowAt_=()=>{};
/* ---- other mountains, far out in the storm, with lights under them ---- */
export const islands=TOW=>{const A=[[-620,-420,70,1.5],[560,-640,96,1.7],[820,120,50,1.25],[-760,300,40,1.1],[-180,-900,120,2.0],[420,620,30,.9]];
 for(const[x,z,y,s]of A){both(()=>at(x,y,z,x,()=>{const n=18,R=[];for(const[h,r]of[[-26,.05],[-12,.45],[2,.9],[9,1],[18,.92],[40,.62],[66,.34],[84,.03]])R.push(Array.from({length:n},(_,i)=>{const a=i/n*TAU,q=r*(1+.34*(noise(a*2+x,h*.05)-.5)+.18*(noise(a*6+x,h*.2)-.5));return V(sin(a)*q*84,h+8*(noise(i*1.7+x,h)-.5)*(r<.9?1:.3),cos(a)*q*70)}));loft(R,ROCK,Q.rock,false)},s),300);
  for(let i=0;i<13;i++){const a=rnd()*TAU,r=Math.sqrt(rnd())*52*s;set(pick(TOW),x+sin(a)*r,y-rr(8,26)*s,z+cos(a)*r*.84,rnd()*6,rr(.8,1.3))}}};
