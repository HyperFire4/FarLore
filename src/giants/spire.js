/* The great tower in the north, two kilometres high. Hollow, torn open in the west, with a broken floor every two hundred metres,
   water pouring from its arches, giants who carry the arcade round its foot, and above the clouds what is left of a palace */
import {PI,sin,cos,abs,min,max,hypot,floor,mix,ss,rnd,rr,pick} from '../world/palette.js';
import {ST} from '../world/state.js';
import {chunk} from '../world/blocks.js';
import {flock,plant} from '../forest/flock.js';
import {TOWER,H} from './land.js';
import {openSky,boulder,taper,blind,AQ} from './outer.js';
import {stone} from './kings.js';
import {fall,basin,spout} from './falls.js';
import {tower as smallTower} from './upper.js';
import {T,V,C,M4,put,box,cyl,lathe,at,jag,arch,cut,ruin,voussoir,column,drum,bow,steps,soft,W1,W2,W3,CV,DK,FL,BLOCK,CARVE,COLUMN,STILL,RUNE,rubble,pine,oak,bush,tuft,drapes} from './kit.js';

export const N=16,TIER=210,TIERS=9,Y0=TOWER.y,TOP=Y0+TIERS*TIER;
/* outer radius to the middle of a side, at height y above the yard */
export const rad=y=>y<70?mix(286,252,ss(0,70,y)):mix(252,156,((y-70)/(TIERS*TIER-70))**.92);
const SH=96;/* the open shaft in the middle */
/* where the walls are torn away: side, storey. The great wound faces south west, where one comes from */
const torn=(i,k)=>{const d=(a,b)=>{const q=abs(a-b)%N;return min(q,N-q)};const e=hypot(d(i,14.6)*1.0,(k-4.1)*.95);if(e<1.75)return 1;if(e<2.35)return 2;const f=hypot(d(i,5.5),(k-6.6)*1.2);if(f<.9)return 1;if(f<1.5)return 2;return 0};
const place=(i,r,y,f)=>{const a=i/N*2*PI;at(TOWER.x+sin(a)*r,Y0+y,TOWER.z+cos(a)*r,a,f)};
const storey=k=>{const y0=k*TIER,y1=y0+TIER,r0=rad(y0+(k?0:40)),r1=rad(y1),w=r=>r*Math.tan(PI/N),tilt=-(r0-r1)/TIER;
 for(let i=0;i<N;i++){const t=torn(i,k);if(t!==1)place(i,r0,y0,()=>{const m=(z=0)=>M4(0,0,z,[1,1,1],[tilt,0,0]),W=w(r0),W1_=w(r1),big=k===0?i%2===0:(i+k)%2===0,holes=big?[/* doors reach below the ground, so that nobody stumbles over a sill */arch(0,k?22:-2.4,k?W*.62:50,k?96:94.5,.3,9)]:[arch(-W*.36,40,W*.34,66,.4,7),arch(W*.36,40,W*.34,66,.4,7)];
   let o=[[-W,-4],[-W1_,TIER],[W1_,TIER],[W,-4]];if(t===2){/* a torn edge */const h=jag(-W,W,x=>TIER*(.34+.3*sin(i*2.1+k)+.004*x*(i%2?1:-1)),26,W/3.4).map(([x,y])=>[x,min(TIER,y)]);o=[[-W,-4],...h,[W,-4]];holes.length=0}
   cut(o,holes,20,W1,BLOCK,m(-10));if(t===2)return;
   for(const h of holes){const x=(h[0][0]+h.at(-1)[0])/2,a=h.at(-1)[0]-h[0][0],y=h[0][1],hh=h[1][1]-y;cut([...arch(x,y,a,hh,big?.3:.4,9),...arch(x,y,a+(big?12:8),hh,big?.3:.4,9).reverse()],[],8,W3,CARVE,m(2));if(k)box(W3,CARVE,x,y-3+0,-tilt*0+4-((r0-r1)/TIER)*y,a+16,5,14)}
   if(!big&&k)put(new T.TorusGeometry(9,2,6,20),W3,CARVE,M4(0,150,3+tilt*150));if(k%3===1&&big){const g=new T.PlaneGeometry(W*1.5,20),u=g.attributes.uv;for(let j=0;j<u.count;j++)u.setXY(j,u.getX(j)*8+i,u.getY(j)*2+k);put(g,'#8e927d',RUNE,M4(0,164,1.6+tilt*164,[1,1,1],[tilt,0,0]))}});
  /* a rib at the corner */
  const t2=torn((i+1)%N,k);if(t===1&&t2===1)continue;const a=(i+.5)/N*2*PI,s=1/cos(PI/N);at(TOWER.x+sin(a)*r0*s,Y0+y0,TOWER.z+cos(a)*r0*s,a,()=>{const h=t||t2?TIER*rr(.4,.8):TIER,b=-(r0-r1)/TIER*h,d=k===0?34:k<4?24:18;const q=[[-1,-1],[1,-1],[1,1],[-1,1]],v=[];const P=(j,y,o)=>[q[j][0]*(y?11:12.5),y?h:-4,q[j][1]*d*.5+4+o];for(let j=0;j<4;j++){const n=(j+1)%4,A=P(j,0,0),B=P(n,0,0),E=P(j,1,b),F=P(n,1,b);v.push(...B,...A,...E,...B,...E,...F)}v.push(...P(0,1,b),...P(3,1,b),...P(2,1,b),...P(0,1,b),...P(2,1,b),...P(1,1,b));const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(v.length/3*2).fill(0),2));g.computeVertexNormals();put(g,W2,BLOCK)})}
 /* the ledge between this storey and the next, and the floor inside: wedges with a shaft in the middle */
 for(let i=0;i<N;i++){const t=torn(i,k),u=torn(i,k+1);const a0=(i-.5)/N*2*PI,a1=(i+.5)/N*2*PI,s=1/cos(PI/N),wedge=(ri,ro,y,h,c,kk)=>{const p=(r,a,Y)=>[TOWER.x+sin(a)*r*s,Y0+Y,TOWER.z+cos(a)*r*s],A=p(ri,a0,y),B=p(ri,a1,y),D=p(ro,a1,y),E=p(ro,a0,y),dn=q=>[q[0],q[1]-h,q[2]],v=[];const f=(a,b,c,d)=>v.push(...a,...b,...c,...a,...c,...d);f(E,D,B,A);f(dn(A),dn(B),dn(D),dn(E));f(dn(E),dn(D),D,E);f(dn(B),dn(A),A,B);f(dn(A),dn(E),E,A);f(dn(D),dn(B),B,D);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(v.length/3*2).fill(0),2));g.computeVertexNormals();put(g,c,kk)};
  if(t!==1||u!==1)wedge(r1-24,r1+(t||u?8:17),y1+4,12,W3,CARVE);
  /* a floor with holes where it has fallen in */
  const gone=k<TIERS-1&&(i*7+k*5)%9<2,half=(i*5+k*3)%7===3;if(!gone)wedge(k===TIERS-1?28:half?mix(SH,r1,.45):SH,r1-22,y1+4,k===TIERS-1?16:10,FL,CARVE);
  if(!gone&&!half&&k<TIERS-1){const a=(i+.02)/N*2*PI,r=SH+16;at(TOWER.x+sin(a)*r,Y0+y1+4,TOWER.z+cos(a)*r,a,()=>column(5,k%2?150:120,(i+k)%4?rr(16,70):0));if((i+k)%3===0)at(TOWER.x+sin(a+.1)*(r+34),Y0+y1+4,TOWER.z+cos(a+.1)*(r+34),a,()=>{box(W1,BLOCK,0,5,0,18,12,13,.4,.1,.05);box(W2,BLOCK,13,3,6,9,8,10,1)})}}};
/* ---------------- the yard ---------------- */
const yard=()=>{const A=flock(()=>at(0,0,0,0,()=>stone.carve('atlas',0,0,0,1,0),6.6),()=>at(0,0,0,0,()=>stone.carve('atlas~',0,0,0,1,0),6.6),420,9000,{ink:1200,r:70,on:openSky}),R=372,M=14,y=Y0+16;
 for(let i=0;i<M;i++){const a=(i+.5)/M*2*PI,x=TOWER.x+sin(a)*R,z=TOWER.z+cos(a)*R,lost=i===3||i===9;
  if(!lost)plant(A,x,y,z,a,1,pick(['#ffffff','#f3f0e0','#e9eadb']));
  chunk(()=>{at(x,Y0,z,a,()=>{box(W2,BLOCK,0,4,-4,58,26,66);box(W3,CARVE,0,16.4,-4,62,3,70);const h=lost?rr(40,80):126;box(W1,BLOCK,0,16+h/2,-24,32,h,22);if(!lost){box(W1,BLOCK,0,149,-8,66,16,64);box(W3,CARVE,0,158,-8,72,4,70);box(W3,CARVE,0,140,-8,70,3,68)}});
   /* the great ledge from one giant to the next, where it has not come down */
   if(![2,3,6,8,9,12].includes(i)){const b=(i+1)/M*2*PI,c=cos(PI/M)*R,l=2*R*sin(PI/M);at(TOWER.x+sin(b)*c,Y0,TOWER.z+cos(b)*c,b,()=>{const w=l/2-26;cut([[-w,96],[-w,157],[w,157],[w,96]],[arch(0,90,w*1.5,8,.0,11).map(([x,y])=>[x,y<96?90:y])],30,W1,BLOCK,M4(0,0,-8));box(W3,CARVE,0,158,-8,w*2,4,40);for(let j=-2;j<3;j++)box(W1,BLOCK,j*w*.4,167,6,w*.2,14,8)})}
   /* a buttress leaps from the giant's back to the tower */
   if(i%2===0&&!lost)at(x,Y0,z,a,()=>{const o=[],p=[],n=9;for(let j=0;j<=n;j++){const t=j/n,X=-t*98;o.push([X,150+t*96+26*sin(t*PI*.5)]);p.push([X,118+t*70+46*sin(t*PI*.5)-18*sin(t*PI)])}cut([...o,...p.reverse()],[],20,W1,BLOCK,M4(0,0,0,[1,1,1],[0,-PI/2,0]))})},900)}
 /* an outer ring of old arcades, open towards the south */
 for(let i=0;i<30;i++){const a=(i+.5)/30*2*PI;if(cos(a)>.965||cos(a)<-.98||(i*7)%10<3)continue;const r=478;plant(AQ[(i*3)%5===1?1:0],TOWER.x+sin(a)*r,Y0-1,TOWER.z+cos(a)*r,a+(i%2?PI:0),1,'#f4efdc')}
 for(let i=0;i<54;i++){const a=rnd()*2*PI,r=rr(300,470);boulder(TOWER.x+sin(a)*r,TOWER.z+cos(a)*r,rr(2,i%6?6:13))}
 /* what fell out of the wound */
 for(let i=0;i<44;i++){const a=14.6/N*2*PI+rr(-.45,.45),r=rr(270,430);boulder(TOWER.x+sin(a)*r,TOWER.z+cos(a)*r,rr(5,17)*(1.2-(r-270)/260))}
 for(let i=0;i<260;i++){const a=rnd()*2*PI,r=rr(300,520),x=TOWER.x+sin(a)*r,z=TOWER.z+cos(a)*r;if(abs(x)<40&&z>TOWER.z||H(x,z)<16)continue;const k=rnd();(k<.4?bush:k<.7?pine:oak)(x,H(x,z)-.3,z,rr(1,2.6))}};
/* water that runs out of the great arches over a stone trough and falls into a basin at the foot. side, storey, width */
const FOOT=312,FALLS=[[2,2,22],[11,3,18],[7,1,26],[1,5,15],[10,6,13],[4,4,18]];
const falls=()=>{chunk(()=>{for(const[i,k,w]of FALLS){const a=i/N*2*PI,y=k*TIER+25.5,r=rad(y)+24;at(TOWER.x+sin(a)*r,Y0+y,TOWER.z+cos(a)*r,a,()=>spout(w,52,1.15))}},1500);
 chunk(()=>{for(const[i]of FALLS){const a=i/N*2*PI;basin(TOWER.x+sin(a)*FOOT,Y0,TOWER.z+cos(a)*FOOT,24,6)}},1200);
 chunk(()=>{for(const[i,k,w]of FALLS){const a=i/N*2*PI,y=k*TIER+25.5,r=rad(y)+24;fall(TOWER.x+sin(a)*r,Y0+y,TOWER.z+cos(a)*r,w,y-4.3,a,FOOT+2-r)}},2999)};
/* ---------------- the palace on top ---------------- */
const palace=()=>{const y=TOP+4,cx=TOWER.x,cz=TOWER.z,R=140;const on=(x,z,ry,f)=>at(cx+x,y,cz+z,ry,f);
 const SP=[[.2,150,20],[.9,210,24],[1.75,120,20],[2.5,170,22],[3.35,250,26],[4.1,110,20],[4.9,190,23],[5.7,90,20]];
 for(const[i,[a,h,w]]of SP.entries())chunk(()=>on(sin(a)*R,cos(a)*R,a,()=>{taper(W1,BLOCK,-60,0,w*.55,w*.55,w*.85,w*.85);const b=h*(i%3===1?.62:.8);taper(W1,BLOCK,0,b,w*.62,w*.62,w*.5,w*.5);box(W3,CARVE,0,b,0,w*1.3,4,w*1.3);for(let q=0;q<4;q++)at(0,0,0,q*PI/2,()=>{for(let j=0;j<floor(b/42);j++)blind(0,14+j*42,w*.34,18,w*.58-j*42*w*.12/b,1.5,.5,6,1.4)});if(i%3!==1){taper(W1,BLOCK,b+2,b+16,w*.6,w*.6,w*.6,w*.6);put(new T.ConeGeometry(w*.72,h*.34,8,1),W2,BLOCK,M4(0,b+16+h*.17,0));}else for(let q=0;q<5;q++)box(W1,BLOCK,rr(-w,w)*.34,b+rr(2,9),rr(-w,w)*.34,w*.3,rr(8,24),w*.3)}),1300);
 /* walls between the spires, with tall windows full of sky */
 for(let i=0;i<8;i++){const a=SP[i][0],b=SP[(i+1)%8][0]+(i===7?2*PI:0),m=(a+b)/2,l=2*R*sin((b-a)/2)-SP[i][2],d=R*cos((b-a)/2);if(i===7)continue;chunk(()=>on(sin(m)*d,cos(m)*d,m,()=>{const h=[54,66,40,72,80,44,60][i];ruin(-l/2,l/2,-14,u=>h*(.8+.2*sin(u*.09+i)),9,[-.3,0,.3].map(q=>arch(q*l,8,l*.16,h*.36,.7,8)),7,W1);for(const q of[-.3,0,.3])cut([...arch(q*l,8,l*.16,h*.36,.7,8),...arch(q*l,8,l*.16+4,h*.36,.7,8).reverse()],[],9,W3,CARVE);box(W3,CARVE,0,4,0,l,3,10)}),1100)}
 /* the way in, from the south, and the hall */
 chunk(()=>on(0,112,0,()=>{ruin(-46,46,-6,u=>52-abs(u)*.5+(u>14?-16:0),6,[arch(0,-5.9,20,26,.4,10)],9,W1);voussoir(0,-6,20,26,11,0,W3,.4,3);for(const s of[-1,1])at(s*30,0,14,0,()=>column(4,48,s>0?20:0))}),900);
 for(let i=0;i<5;i++)for(const s of[-1,1])chunk(()=>on(s*30,82-i*32,0,()=>column(4.4,66,(i*3+s)%5===2?rr(18,40):0)),700);
 chunk(()=>on(0,-92,0,()=>{for(let i=0;i<6;i++)box(i%2?W2:W3,CARVE,0,i*1.6-.6,20-i*3.2,70-i*5,2.4,4+(5-i)*0);box(W2,BLOCK,0,4,-8,62,10,36);box(W1,BLOCK,0,16,-14,22,16,16);box(W1,BLOCK,0,34,-22,24,54,7);for(const s of[-1,1]){box(W2,BLOCK,s*12,27,-12,5,8,18);put(new T.ConeGeometry(4,14,4),W3,CARVE,M4(s*10,66,-22))}put(new T.ConeGeometry(5,20,4),W3,CARVE,M4(0,70,-22));put(new T.TorusGeometry(26,2.6,8,40),W3,CARVE,M4(0,56,-27));for(let i=0;i<16;i++){const a=i*PI/8;if(i!==3&&i!==4)put(new T.ConeGeometry(2.4,15,4),W3,CARVE,M4(sin(a)*35,56+cos(a)*35,-27,[1,1,.5],[0,0,-a]))}}),1200);
 /* half a dome over the throne */
 chunk(()=>on(0,-70,0,()=>{for(let i=0;i<7;i++){const a=PI*.62+i*PI*.127;at(sin(a)*52,0,cos(a)*52,a,()=>{const o=[],p=[],n=8,h=58,len=[1,.8,1,.55,1,.9,.7][i];box(W1,BLOCK,0,h/2,0,9,h,9);for(let j=0;j<=n;j++){const t=j/n*PI/2*len;o.push([-(1-cos(t))*52,h+sin(t)*44]);p.push([-(1-cos(t))*52+4*cos(t)+4,h+sin(t)*44-6*sin(t)-1])}cut([...o,...p.reverse()],[],5,W3,CARVE,M4(0,0,0,[1,1,1],[0,-PI/2,0]))})}}),1000);
 for(let i=0;i<46;i++){const a=rnd()*2*PI,r=rr(40,128),x=cx+sin(a)*r,z=cz+cos(a)*r;if(abs(x-cx)<18)continue;const k=rnd();if(k<.3)rubble(x,y+.8,z,rr(.6,2));else if(k<.6)bush(x,y-.1,z,rr(1,2.4));else if(k<.8)oak(x,y-.3,z,rr(.7,1.3));else for(let j=0;j<4;j++)tuft(x+rr(-3,3),y,z+rr(-3,3),rr(1,2))}};
export const spire=()=>{for(let k=0;k<TIERS;k++)chunk(()=>storey(k),1500)};
export const spireYard=()=>{yard();falls()},spirePalace=palace;
