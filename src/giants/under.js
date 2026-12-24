/* The city under the city. The gorge goes down a kilometre in steps, and every step is a street: temples and gates cut into the cliffs,
   bridges at several levels, most of them broken, water that falls from the canals above, and small blue lights in the dark */
import * as TT from 'three';
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,rnd,rr,pick,floor} from '../world/palette.js';
import {ST} from '../world/state.js';
import {S,U,cam} from '../world/ink.js';
import {chunk} from '../world/blocks.js';
import {flock,plant} from '../forest/flock.js';
import {RING,RIM,WIDE,DEEP,RIVER,CANAL,SPOKES,FLIGHTS,FW,ring,away,across,narrow,H} from './land.js';
import {fall} from './nature.js';
import {dark,blind,taper,boulder} from './outer.js';
import {T,V,C,M4,put,box,lathe,at,cut,arch,soft,W1,W2,W3,CV,DK,FL,BLOCK,CARVE,COLUMN,STILL,RUNE,carve,drapes,bush,pine,rubble} from './kit.js';

/* seen only from inside the gorge, from its edge, or from high up */
const D0=()=>away(cam.position.x,cam.position.z);
export const openGorge=()=>{const d=D0(),y=cam.position.y;return d>30&&d<RIM+WIDE+90||y>70&&d>-20||y>280};
/* a place in the gorge: angle, how far across, height */
export const spot=(a,u)=>{const b=ring(a,300),k=narrow(b.x,b.z),p=ring(a,RIM+u*k);return p};
const col=(x,z,r,h,lo,b=0)=>at(x,0,z,0,()=>{const q=b||h;if(lo){put(new T.CylinderGeometry(r*.9,r,q,5,1),CV,COLUMN,M4(0,q/2,0));return}box(W2,BLOCK,0,1,0,r*3,2.4,r*3);const g=new T.CylinderGeometry(r*.88,r,q-2,12,1),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*8,u.getY(i)*q);put(g,CV,COLUMN,M4(0,q/2+1,0));if(!b)box(W3,CARVE,0,h-r*.7,0,r*3,r*1.4,r*3)});
/* what is cut into the cliff. The rock is at z 0, they look towards +z */
const FACES=[
 /* temple front */ lo=>()=>{const h=62,w=66;box(W1,BLOCK,0,h/2+14,-4,w+10,h+50,20);if(lo<2){box(W3,CARVE,0,3,16,w+8,8,26);box(W2,BLOCK,0,-2,18,w+16,8,34)}dark(0,7,w*.8,h-6,6.2);if(lo<2)for(let i=0;i<6;i++)col((i-2.5)*12.4,22,3,h,lo,i===4?26:0);box(W1,BLOCK,0,h+4,14,w+6,9,30);const a=w/2+6;cut([[-a,0],[0,24],[a,0]],[],22,W1,BLOCK,M4(0,h+8,14));if(!lo){box(W3,CARVE,0,h+9,14,w+12,2.4,34);put(new T.TorusGeometry(6.5,1.3,6,20),W3,CARVE,M4(0,h+17,26));blind(0,0,16,30,7,2.4,.3,9,2)}},
 /* gate as high as a tower */ lo=>()=>{box(W1,BLOCK,0,62,-6,58,150,24);if(lo){dark(0,2,30,84,6.4);if(lo<2){box(W3,CARVE,0,110,6,64,6,14);for(const s of[-1,1])box(W2,BLOCK,s*25,55,8,9,112,10)}return}blind(0,0,30,66,7,5,.35,13,3);blind(0,0,19,52,8,2.4,.35,11,4);for(const s of[-1,1]){box(W2,BLOCK,s*25,55,8,9,112,10);box(W3,CARVE,s*25,112,8,12,5,13);box(W3,CARVE,s*25,2,9,13,6,14)}box(W3,CARVE,0,116,6,66,6,16);const g=new T.PlaneGeometry(48,12),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*6+3,u.getY(i)*1.5);put(g,'#8e927d',RUNE,M4(0,102,6.6));for(const x of[-18,0,18])blind(x,121,7,8,6,1.2,.3,6,1.4);for(let i=0;i<3;i++)box(i%2?W2:W3,CARVE,0,2-i*1.4,14+i*4,36+i*5,1.8,8)},
 /* houses one upon the other */ lo=>()=>{for(const[y,w,h,d,x]of[[0,62,46,22,0],[46,52,42,14,-4],[88,36,40,7,4]]){box(W1,BLOCK,x,y+h/2-(y?0:8),d/2-6,w,h+(y?0:16),d+12);if(lo){dark(x,y+(y?14:4),w*.7,lo>1?16:14,d);if(lo<2)box(W3,CARVE,x,y+h-1.5,d/2-4,w+3,3,d+14);continue}box(W3,CARVE,x,y+h-1.5,d/2-4,w+3,3,d+14);const n=Math.round(w/12);for(let i=0;i<n;i++)blind(x+(i-(n-1)/2)*w*.9/n,y+(y?12:0),6,y?12:20,d,1.4,.3,6,1.4);for(let i=0;i<n+1;i++)if((i+y)%4)box(W2,BLOCK,x-w/2+i*w/n,y+h+2,d-1,2.4,4,2.4)}},
 /* long arcade in two rows */ lo=>()=>{box(W1,BLOCK,0,30,-6,70,84,18);if(lo>1){dark(0,2,60,22,3.4);dark(0,40,60,14,3.4);return}for(const[y,h,w,z]of[[0,20,12,17],[38,12,9,12]]){const q=[-26,-8.7,8.7,26];cut([[-35,y-(y?0:10)],[-35,y+34],[35,y+34],[35,y-(y?0:10)]],q.map(x=>arch(x,y-(y?-.1:9.9),w,h+(y?0:9.9),.1,lo?4:8)),4,W1,BLOCK,M4(0,0,z));dark(0,y,68,30,3.6);box(W2,BLOCK,0,y+33,z/2,70,4,z+4);if(!lo){box(W3,CARVE,0,y+35.4,z/2+1,73,2,z+6);for(const x of q)cut([...arch(x,y,w,h,.1,8),...arch(x,y,w+3.4,h,.1,8).reverse()],[],1.6,W3,CARVE,M4(0,0,z+2.4))}}},
 /* square tower */ lo=>()=>{taper(W1,BLOCK,-12,18,24,24,18,18,0,8);taper(W1,BLOCK,18,150,18,18,15,15,0,8);if(lo<2)box(W3,CARVE,0,152,8,36,5,36);for(let i=0;i<4;i++)box(W1,BLOCK,-10.5+i*7,160,20,4,11,4);for(let j=0;j<3;j++)if(lo)dark(0,30+j*40,8,20,26-j*1.1);else blind(0,30+j*40,8,16,25.4-j*1.1,2,.4,8,1.6);if(!lo){blind(0,-1,12,18,27,2.6,.2,8,6);for(const s of[-1,1])for(let j=0;j<3;j++)at(0,0,8,s*PI/2,()=>blind(0,30+j*40,7,14,17.2-j,1.8,.4,7,1.4))}}
];
const LINES=[[10,-140,1,1.15,1],[68,-380,1,1.5,1],[124,-660,1,1.7,1],[176,DEEP,1,1.6,0],[262,DEEP,-1,1.6,0],[312,-600,-1,1.7,1],[364,-330,-1,1.5,1],[420,-110,-1,.86,1]];
const wrap=a=>atan2(sin(a),cos(a));
export const underCity=()=>{const o=[96,120,110,60,150].map(r=>({ink:640,r:r*.6,on:openGorge,md:900})),F=FACES.map((f,i)=>flock(f(0),f(2),300,6000,{...o[i],mid:f(1)})),ST2=['sentinel','legs'].map((n,i)=>flock(()=>{carve(n,0,10,0,[4.4,5.4][i],0);box(W2,BLOCK,0,3,0,34,14,28);box(W3,CARVE,0,10,0,37,2,31)},()=>{carve(n+'~',0,10,0,[4.4,5.4][i],0);box(W2,BLOCK,0,3,0,34,14,28)},260,2200,{ink:600,r:44,on:openGorge}));
 for(const[L,[u,y,side,sy,wide]]of LINES.entries()){let s=0;const p=ring(0,RIM+u);for(let a=0;a<2*PI;){const q=spot(a,u),R=hypot(q.x-RING.x,q.z-RING.z),gap=rr(70,96)*(wide?1:1.5);a+=gap/R;const w=wrap(a);if(narrow(q.x,q.z)<.99)continue;
   if(FLIGHTS.some(f=>f.y1===y&&(side>0?f.u<200:f.u>200)&&w>min(f.a0,f.a1)-.05&&w<max(f.a0,f.a1)+.05))continue;if(side<0&&SPOKES.some(c=>abs(wrap(c.a-w))<.055))continue;if(rnd()<.16)continue;
   const e=spot(a,u-side*3),n=ring(a),ry=n.ry+(side>0?0:PI),k=rnd();if(k<.07&&wide){const g=spot(a,u+side*20);plant(pick(ST2),g.x,y,g.z,ry,1,C('#f0eede'));continue}const v=k<.27?0:k<.46?1:k<.68?2:k<.86?3:4;plant(F[v],e.x,y-1,e.z,ry,wide?1:.8,pick(['#ffffff','#eef0e2','#e0e4d6','#f4eedc']),0,(wide?1:.8)*sy*rr(.85,1.12))}}
 /* loose stone, bushes and small trees along the streets */
 for(let i=0;i<900;i++){const L=pick(LINES),a=rnd()*2*PI,p=spot(a,L[0]+L[2]*rr(24,42)*(L[4]?1:.35));if(narrow(p.x,p.z)<.99)continue;const y=H(p.x,p.z);if(abs(y-L[1])>3)continue;const k=rnd();if(k<.4)boulder(p.x,p.z,rr(.8,3.4),y);else if(L[1]>-500)(k<.8?bush:pine)(p.x,y-.2,p.z,rr(.8,2));else rubble(p.x,y+.5,p.z,rr(.6,2))}};
/* ---------------- bridges ---------------- */
/* angle, from and to across, their heights, whether its middle has fallen, half width */
export const SPANS=[[PI,-3,434,12.2,20.4,0,17],[-1.62,-3,434,12.2,16,1,15],[1.24,-3,434,12.2,16,.6,15],[.93,54,380,-140,-110,1,13],[1.98,54,380,-140,-110,0,13],[-1.12,54,380,-140,-110,0,13],[-2.36,54,380,-140,-110,1,13],[2.72,54,380,-140,-110,.7,13],[1.42,110,328,-380,-330,0,12],[-.78,110,328,-380,-330,1,12],[-1.96,110,328,-380,-330,.8,12],[2.4,110,328,-380,-330,1,12],[.72,162,278,-660,-600,1,11],[-1.4,162,278,-660,-600,0,11],[2.05,162,278,-660,-600,1,11],[-2.7,162,278,-660,-600,0,11]];
const span=([a,u0,u1,y0,y1,br,hw])=>{const p=spot(a,u0),q=spot(a,u1),L=hypot(q.x-p.x,q.z-p.z),ry=atan2(-(q.z-p.z),q.x-p.x),top=x=>mix(y0,y1,x/L)+.25,g0=.5-.13*br+rr(-.04,.04),g1=.5+.13*br+rr(-.04,.04);
 at(p.x,0,p.z,ry,()=>{/* x runs from the old side to the new one */const R=L/2-6,sp=min(L*.42,170),und=x=>{const t=min(1,abs(x-L/2)/R);return top(x)-13-sp*(1-Math.sqrt(max(0,1-t*t*.985)))},n=26;
  const part=(a,b,ta,tb)=>{const up=[],dn=[];for(let i=0;i<=n;i++){const x=mix(a,b,i/n);up.push([x,top(x)]);dn.push([x,und(x)])}
   /* torn ends */if(ta){up[0][0]+=rr(3,9);up[0][1]-=rr(2,5);dn[0][0]+=rr(5,14)}if(tb){up[n][0]-=rr(3,9);up[n][1]-=rr(2,5);dn[n][0]-=rr(5,14)}
   const holes=[];for(let x=14;x<L-14;x+=19){const h=top(x)-und(x)-16;if(x<a+13||x>b-13||h<16)continue;holes.push(arch(x,min(und(x-7),und(x+7))+9+(abs(x-L/2)/L)*22,11,max(3,h-26-(abs(x-L/2)/L)*20),.1,7).map(([X,Y])=>[X,min(Y,top(X)-7)]))}
   cut([...up,...dn.reverse()],holes.filter(h=>h[1][1]>h[0][1]+3),hw*2,W1,BLOCK);
   for(const s of[-1,1]){cut([[a+8*ta,top(a)-2.4],[a+8*ta,top(a)+.6],[b-8*tb,top(b)+.6],[b-8*tb,top(b)-2.4]],[],3,W3,CARVE,M4(0,0,s*(hw-.4)));for(let x=a+10;x<b-10;x+=12)if(rnd()<.8)box(W1,BLOCK,x,top(x)+(rnd()<.2?1.2:2.4),s*(hw-1.2),7.6,rnd()<.2?2:4.6,2.4);drapes(a+10,b-10,x=>top(x)-1.6,s*(hw+1.2),max(2,floor((b-a)/26)),1.8,s>0?0:PI)}
   for(let i=0;i<n;i+=3){const x=(a+b)/2+(i/n-.5)*(b-a)*.9;for(const s of[-1,1])box(W3,CARVE,x,und(x)+3,s*hw,9,3,2)}};
  if(br){part(0,L*g0,0,1);part(L*g1,L,1,0)}else part(0,L,0,0);
  /* gate posts at both ends */for(const x of[7,L-7])for(const s of[-1,1]){box(W2,BLOCK,x,top(x)+8,s*(hw+1),8,26,8);box(W3,CARVE,x,top(x)+21.6,s*(hw+1),10,2.4,10);at(x,top(x)+22,s*(hw+1),0,()=>put(new T.ConeGeometry(4.4,11,4).rotateY(PI/4).translate(0,6,0),W1,CARVE))}})};
export const underBridges=()=>{for(const s of SPANS)chunk(()=>span(s),900);/* the old bridge before the gate stands on legs that go all the way down */
 chunk(()=>{for(const z of[690,748]){taper(W1,BLOCK,-1000,-150,40,13,22,13,0,z);for(const y of[-300,-520,-760])box(W3,CARVE,0,y,z,mix(48,82,(-y-150)/850),8,34);for(const y of[-240,-450,-680])for(const s of[1,-1])at(0,y,z,s>0?0:PI,()=>blind(0,0,20,60,13,3,.4,9,3))}},900)};
/* ---------------- water ---------------- */
export const underFalls=()=>{for(const part of[0,1,2])chunk(()=>{const o=ST.noInk;ST.noInk=true;SPOKES.forEach((c,i)=>{if(i%3!==part)return;const n=ring(c.a),dir=n.ry+PI;for(const[u,y0,y1,w]of[[431,CANAL+.4,-110,46],[376,-109,-330,40],[324,-329,-600,36],[274,-599,RIVER,34]]){const p=spot(c.a,u);fall(p.x,y0,p.z,w,y0-y1,dir,16)}
   /* across each terrace it runs in a shallow bed */for(const[a,b,y]of[[374,419,-109.6],[322,363,-329.6],[272,311,-599.6]]){const p=spot(c.a,(a+b)/2);soft(()=>put(new T.PlaneGeometry(38,b-a+10).rotateX(-PI/2),'#0c2a28',STILL,M4(p.x,y,p.z,[1,1,1],[0,n.ry,0])))}});
  /* and water from under the old wall */for(const a of[[1.9,-1.28],[-2.86,2.92],[-.62,2.02]][part]){const n=ring(a),dir=n.ry;for(const[u,y0,y1,w]of[[1,9,-140,18],[56,-139,-380,20],[112,-379,-660,22],[164,-659,DEEP,24]]){const p=spot(a,u);fall(p.x,y0,p.z,w,y0-y1,dir,15)}}ST.noInk=o},2999)};
/* ---------------- lights ---------------- */
export const underLights=()=>{const p=[],k=[],add=(x,y,z,s)=>{p.push(x,y,z);k.push(s,rnd())};
 for(const[u,y,side,,wide]of LINES)for(let i=0;i<(y<-500?190:y<-300?110:50);i++){const a=rnd()*2*PI,q=spot(a,u+side*rr(3,wide?40:14));if(rnd()<.45)add(q.x,y+rr(1.4,3.4),q.z,rr(.7,1.4));else{const e=spot(a,u+side*2);add(e.x,y+rr(6,120)*(rnd()<.6?.5:1),e.z,rr(.6,1.2))}}
 for(let i=0;i<260;i++){const q=spot(rnd()*2*PI,rr(196,244));add(q.x,RIVER+rr(.6,14),q.z,rr(.5,1.1))}
 const g=new TT.BufferGeometry();g.setAttribute('position',new TT.Float32BufferAttribute(p,3));g.setAttribute('k',new TT.Float32BufferAttribute(k,2));
 lights=new TT.Points(g,new TT.ShaderMaterial({transparent:true,depthWrite:false,blending:TT.AdditiveBlending,uniforms:{t:U.time,n:U.spi,px:U.px},vertexShader:'uniform float t,px,n;attribute vec2 k;varying float a,s;void main(){vec3 p=position;p.y+=sin(t*.5+k.y*40.)*.8;vec4 m=viewMatrix*vec4(p,1.);float d=-m.z;s=k.y;a=mix(.55,1.,n)*(.75+.25*sin(t*1.7+k.y*90.))*smoothstep(-70.,-420.,p.y+n*160.)*(1.-smoothstep(1500.,2800.,d))*smoothstep(1.,6.,d);gl_PointSize=px*clamp(k.x*1500./max(d,1.),2.4,34.);gl_Position=projectionMatrix*m;}',fragmentShader:'uniform float n;varying float a,s;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float c=smoothstep(.34,.18,r),h=pow(1.-r,2.4);vec3 q=s>.86?vec3(1.,.74,.36):vec3(.16,.92,.86);gl_FragColor=vec4((q*h*.8+mix(q,vec3(1.),.6)*c)*a,1.);\n#include <colorspace_fragment>\n}'}));lights.frustumCulled=false;lights.renderOrder=7;S.add(lights)};
let lights=null;export const moveUnder=()=>{if(lights)lights.visible=openGorge()};
