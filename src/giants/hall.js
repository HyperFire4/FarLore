/* The Throne Hall: a nave without a roof, columns like towers, and an empty throne at its end */
import {PI,sin,cos,abs,min,max,hypot,floor,atan2,mix,ss,rnd,rr,pick} from '../world/palette.js';
import {chunk} from '../world/blocks.js';
import {tag,soft} from '../world/kit.js';
import {HALL as Y,H} from './land.js';
import {T,V,C,M4,put,box,cyl,lathe,at,W1,W2,W3,CV,DK,FL,BLOCK,CARVE,COLUMN,RUNE,STILL,jag,arch,cut,ruin,voussoir,shaft,column,drum,steps,bow,raise,drapes,drape,creeper,rubble,pebble,heap,bush,pine,oak,tuft,puff} from './kit.js';

export const CX=43,ROWS=[-628,-668,-708,-748,-788,-828,-868],CH=122,THRONE=-944;
const flatY=()=>Y;
/* what still stands: height of the break, or 0 for whole */
const LEFT=[0,0,74,0,0,46,0],RIGHT=[0,92,0,0,28,0,0];
export const pools=[[-13,-650,15,9],[17,-700,12,16],[-19,-770,13,12],[12,-812,18,10],[-8,-592,10,6]];
const wheelWindow=(x,y,z,r)=>{for(const[q,t]of[[r,3.6],[r*.56,2.4]])put(new T.TorusGeometry(q,t,6,34),W3,CARVE,M4(x,y,z));for(let i=0;i<12;i++){if(i===2||i===3||i===7)continue;const a=i*PI/6+.26;box(W3,CARVE,x+sin(a)*r*.78,y+cos(a)*r*.78,z,2.4,r*.42,3,0,0,-a)}};
export const hall=()=>{
 /* the great stair: a flight for people in the middle, blocks as high as a house for the others */
 chunk(()=>{at(0,-1.7,-484,0,()=>steps(40,114,.401,.6575,FL,CARVE,6));for(const s of[-1,1]){for(let i=0;i<9;i++)box(i%2?W1:W2,BLOCK,s*34,i*5.1-9,-489-i*8.33,27.6,20,8.4);for(let i=0;i<4;i++)drapes(s*34-12,s*34+12,i*10.2+1,-484.4-i*16.66,2,.7)}},900);
 for(const s of[-1,1]){chunk(()=>{box(W2,BLOCK,s*55,18,-522,14,74,76);box(W3,CARVE,s*55,55.6,-522,17,2.4,79);for(const z of[-490,-552])at(s*55,56.8,z,0,()=>{box(W1,BLOCK,0,5,0,12,10,12);put(lathe([[2.4,10],[3.6,11.4],[2,13.6],[2,17],[7,20.6],[8.6,24.6],[7.8,24.6],[4,21.6],[0,21.6]],16),'#7f8674',CARVE)});for(let i=0;i<6;i++)drape(s*46.4,54.6,-492-i*11.5,rr(1.4,2.4),-s*PI/2)},700);
  chunk(()=>at(s*92,Y,-566,0,()=>{/* pylons */
   const q=(y0,y1,w,d,c=W1,k=BLOCK)=>box(c,k,0,(y0+y1)/2,0,w,y1-y0,d);q(-34,58,52,34);q(58,63,56,38,W3,CARVE);const top=s>0?148:104;ruin(-23,23,60,u=>top-6-(s>0?0:abs(u-20)*.8),6,[arch(0,72,12,s>0?36:14,.4)],28,W1);for(const z of[-14.6,14.6])voussoir(0,72,12,s>0?36:14,2.4,z,W3,.4,2.6);const g=arch(0,2,22,30,.4);cut(g,[],1.4,DK,BLOCK,M4(0,0,17));cut([...g,...arch(0,2,28,30,.4).reverse()],[],5,W3,CARVE,M4(0,0,17));drapes(-22,22,62,19.4,6,2);drapes(-20,20,top-10,14.6,5,2.2);for(let i=0;i<4;i++)creeper(rr(-20,20),rr(80,top-14),14.8,2)}),900);
  raise('sentinel',s*92,Y+3,-541,2.35,0,300,s<0);}
 /* floor slabs that have shifted */
 for(let k=0;k<3;k++)chunk(()=>{for(let i=0;i<26;i++){const x=rr(-34,34),z=-600-k*118-rr(0,112);if(pools.some(p=>hypot((x-p[0])/(p[2]+4),(z-p[1])/(p[3]+4))<1))continue;box(pick([FL,W2,W3]),CARVE,x,Y-.35+rr(0,.16),z,rr(5,9),1,rr(5,9),rr(-.08,.08),rr(-.03,.03),rr(-.03,.03))}},420);
 /* columns, two and two */
 ROWS.forEach((z,i)=>chunk(()=>{for(const s of[-1,1]){const b=(s<0?LEFT:RIGHT)[i];at(s*CX,Y,z,0,()=>{column(7.4,CH,b);drapes(-6,6,b?b-3:CH-9,8.6,3,rr(1.6,2.4));drapes(-6,6,b?b-3:CH-9,8.6,2,rr(1.4,2.2),-s*PI/2);if(rnd()<.7)creeper(rr(-3,3),rr(50,90),7.6,2.4,-s*PI/2)})}},900));
 /* pieces of the fallen ones */
 chunk(()=>{drum(-30,Y,-716,6.9,15,1.1);drum(-17,Y,-728,6.8,12,.4);drum(-1,Y,-735,6.6,13,-.3,.1);drum(24,Y,-792,6.9,14,2.1);drum(9,Y,-776,6.7,17,.8);drum(-30,Y,-838,6.8,13,.2);at(-6,Y+3,-756,.6,()=>{put(lathe([[0,0],[7.2,0],[7.6,1],[6.9,2],[7.8,4.4],[10.4,8.5],[0,8.5]],20),W3,CARVE,M4(0,0,0,[1,1,1],[1.2,0,.3]))})},700);
 /* ribs of the vault: bows from column to column, most of them broken */
 const rib=(z,a,b,y=Y+CH)=>at(0,y,z,0,()=>{bow(0,0,CX-3,5.6,6.4,a,b,1.12,W1)});
 chunk(()=>{rib(ROWS[0],0,PI);rib(ROWS[1],2.35,PI);rib(ROWS[2],0,.72)},900);chunk(()=>{rib(ROWS[3],0,PI);rib(ROWS[4],1.75,PI);rib(ROWS[5],0,1.05)},900);chunk(()=>{rib(ROWS[6],0,PI)},900);
 for(const[i,a,b]of[[0,.4,2.7],[1,2.4,2.9],[2,.2,.7],[3,.4,2.7],[4,1.8,2.8],[5,.2,1],[6,.4,2.7]])for(let k=0;k<6;k++){const t=mix(a,b,k/5);drape(cos(t)*(CX-3),Y+CH+sin(t)*(CX-3)*1.12+1,ROWS[i]+3.8,rr(1.6,3),0)}
 /* beams along the top of the columns, and the walls of the aisles with their high windows */
 for(const s of[-1,1])for(let k=0;k<4;k++)chunk(()=>at(s*82,Y,-610-k*76,-s*PI/2,()=>{/* +z looks into the hall */
  const h=[[112,128,96,118],[124,70,110,130]][s>0?1:0][k],W=76,u=s;ruin(-38,38,-8,x=>h-8+10*sin(x*.09+k*2+s),7,[...[-25,0,25].flatMap(x=>h>88?[arch(x,48,11,h>105?28:16,.35)]:[arch(x,34,11,10,.35)])],11,W1);
  for(const x of[-25,0,25]){voussoir(x,h>88?48:34,11,h>105?28:h>88?16:10,2.4,6,W3,.35,1.9);const a=arch(x,0,13,20,.35);cut(a,[],1,DK,BLOCK,M4(0,0,5.6));cut([...a,...arch(x,0,17,20,.35).reverse()],[],3,W3,CARVE,M4(0,0,6.4));if(rnd()<.8)drapes(x-5,x+5,h>88?47:33,6.4,2,1.8)}
  for(const x of[-38,-12.5,12.5]){box(W2,BLOCK,x,(h-22)/2-4,7,5,h-14,5);box(W3,CARVE,x,h-16,7.4,7,3,7)}box(W3,CARVE,0,39,6.4,W,3,4);drapes(-36,36,38,8.4,5,2);drapes(-34,34,h-16,6,5,2.4)}),900);
 for(const s of[-1,1])chunk(()=>at(s*CX,Y+CH,(ROWS[3]+ROWS[6])/2,PI/2,()=>{ruin(-60,s>0?60:18,0,()=>14,3,[],9,W1);box(W3,CARVE,s>0?0:-21,1.4,0,s>0?122:80,2.8,12);drapes(-56,s>0?56:14,.4,s*-6.4,6,2.4,0)}),900);
 /* the end wall with its round window */
 chunk(()=>at(0,Y,-1002,0,()=>{const R=26,c=[];for(let i=0;i<26;i++){const a=i/26*2*PI;c.push([cos(a)*R,104+sin(a)*R])}ruin(-92,92,-20,u=>150-abs(u)*.35+8*sin(u*.13),8,[c,arch(-60,40,15,40,.4),arch(60,40,15,40,.4)],15,W1);wheelWindow(0,104,2,R-1);for(const s of[-1,1]){voussoir(s*60,40,15,40,2.4,8,W3,.4,2.6);box(W2,BLOCK,s*37,62,9,9,130,8);box(W3,CARVE,s*37,128,9,12,5,11);box(W2,BLOCK,s*86,52,9,9,110,8)}drapes(-36,36,72,8,8,2.4);drapes(-80,-44,38,8,4,2);drapes(44,80,38,8,4,2);for(let i=0;i<10;i++)creeper(pick([-1,1])*rr(40,86),rr(70,120),8.4,3)}),900);
 /* the throne */
 chunk(()=>at(0,Y,THRONE,0,()=>{const n=6,r=3.4;for(let i=0;i<n;i++)box(i%2?W1:W3,BLOCK,0,i*r+r/2-1,-4-i*2.2,104-i*8,r+2,74-i*9.2);at(0,0,39.8,0,()=>steps(24,52,.393,.78,FL,CARVE,1));const y=n*r;
  at(0,y,-18,0,()=>{box(CV,CARVE,0,10,0,38,20,30);box(W3,CARVE,0,20.6,1,42,2.6,33);for(const s of[-1,1]){box(CV,CARVE,s*20,16,2,8,32,32);box(W3,CARVE,s*20,33,3,10,3,36);put(new T.CylinderGeometry(5,5,10,18).rotateZ(PI/2),W3,CARVE,M4(s*20,33.5,20));put(new T.TorusGeometry(3.1,.8,6,16),CV,CARVE,M4(s*25.2,33.5,20,[1,1,1],[0,PI/2,0]));for(let i=0;i<3;i++)box(W2,CARVE,s*24.4,6+i*8,4,1,5,24);cut([[0,0],[0,52],[4,74],[9,58],[11,30],[8,0]],[],8,W1,CARVE,M4(s>0?18:-18-11*0,20,-13,[s,1,1]))}
   cut([[-18,18],[-18,66],[-12,78],[-6,74],[0,96],[6,74],[12,78],[18,66],[18,18]],[],9,CV,CARVE,M4(0,0,-14));cut([[-13,26],[-13,62],[0,76],[13,62],[13,26]],[],2.4,W2,CARVE,M4(0,0,-9));
   const R=9;for(const q of[R,R*.55])put(new T.TorusGeometry(q,.9,6,24),W3,CARVE,M4(0,55,-7.4));for(let i=0;i<8;i++)box(W3,CARVE,sin(i*PI/4)*7.2,55+cos(i*PI/4)*7.2,-7.4,1.1,5,1.2,0,0,-i*PI/4);
   const g=new T.PlaneGeometry(20,14),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*6,u.getY(i)*4);put(g,'#8e927d',RUNE,M4(0,36,-7.7));
   drapes(-16,16,64,-9,4,1.4);drapes(-18,18,20,17.6,6,1.1);drapes(-24,24,32,20,2,1.2)})}),900);
 /* water that stands in the broken floor */
 chunk(()=>soft(()=>{for(const[x,z,a,b]of pools){const g=new T.CircleGeometry(1,30).rotateX(-PI/2),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const q=atan2(p.getX(i),p.getZ(i)),r=hypot(p.getX(i),p.getZ(i)),k=r*(1+.16*sin(q*3+x)+.1*sin(q*5+z));p.setXYZ(i,x+p.getX(i)*a*k,Y+.24,z+p.getZ(i)*b*k);u.setXY(i,ss(.5,1,r),0)}g.type='CircleGeometry';put(g,'#0c2a28',STILL)}}),2600);
 heap(flatY,-22,-706,16,12,1.1,1.5);heap(flatY,28,-806,15,12,1.1,1.5);heap(flatY,34,-770,10,6,.9);heap(flatY,-58,-820,18,12,1.4,2);heap(flatY,60,-690,20,14,1.4,3);heap(flatY,-62,-640,12,8,1);heap(flatY,0,-986,40,16,1.4,1);
 for(const[x,z,k]of[[-26,-884,1.25],[29,-896,1.4],[-60,-930,1.5],[58,-948,1.3],[-34,-960,1.1],[24,-640,1],[-60,-746,1.4],[62,-860,1.2],[-28,-794,.9]])pine(x,Y-.2,z,k);for(const[x,z,k]of[[64,-622,1.1],[-64,-690,1.2],[30,-738,.9],[-66,-880,1.2]])oak(x,Y-.3,z,k);
 for(let i=0;i<70;i++){const x=rr(-76,76),z=rr(-986,-596);if(abs(x)<11&&rnd()<.8)continue;bush(x,Y-.05,z,rr(.5,1.5))}};
