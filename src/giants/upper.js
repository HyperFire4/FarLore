/* The upper town on both sides of the valley: towers, temples, bones, the Pit, and the giant who is not a statue */
import {ST,P} from '../world/state.js';
import {PI,sin,cos,abs,min,max,hypot,floor,atan2,mix,ss,rnd,rr,reseed,pick,now,calm} from '../world/palette.js';
import {S,U,mat,inkM} from '../world/ink.js';
import {inkShell,lump,soft,clump} from '../world/kit.js';
import {buildGeo} from '../world/instancing.js';
import {chunk,chunks} from '../world/blocks.js';
import {H,PIT,SLEEPER,TARN,TARNY,RING,paved,out,ring} from './land.js';
import {half} from './wall.js';
import {fall,basin,spout} from './falls.js';
import {T,V,C,M4,put,box,cyl,lathe,at,limb,W1,W2,W3,CV,DK,FL,WOOD,BLOCK,CARVE,COLUMN,RUNE,CLIFF,jag,arch,cut,ruin,voussoir,shaft,column,drum,steps,bow,carve,raise,leaning,drapes,drape,creeper,rubble,pebble,heap,bush,pine,oak,tuft} from './kit.js';
/* a column on uneven ground: its foot goes deep */
const rooted=(r,...a)=>{box(W2,BLOCK,0,-7,0,r*3,13,r*3);column(r,...a)};

const on=(x,z,ry,f,dy=0)=>at(x,H(x,z)+dy,z,ry,f);
/* ---- a square tower, hollow, open at the top. h: height, cut: how much one corner has lost ---- */
export const tower=(w,h,lost=.4,seed=0)=>{const t=6,lev=Math.floor((h-20)/44);for(let k=0;k<4;k++)at(0,0,0,k*PI/2,()=>{const f=u=>{const c=k===0?u/w+.5:k===1?1-(u/w+.5)*.3:k===2?.7*(1-(u/w+.5)):0;return h*(1-lost*max(0,c))+4*sin(u*.4+seed+k)},holes=[];for(let j=0;j<=lev;j++)for(const x of w>34?[-w*.22,w*.22]:[0]){const y=16+j*44,hh=20;if(y+hh+12<f(x)-10)holes.push(arch(x,y,w>34?7:9,hh,.4,7))}
  at(0,0,w/2-t/2,0,()=>{ruin(-w/2+(k%2?t:0),w/2-(k%2?t:0),-16,f,4,holes,t,W1);for(const o of holes){const x=(o[0][0]+o.at(-1)[0])/2;voussoir(x,o[0][1],o.at(-1)[0]-o[0][0],20,1.8,t/2+.5,W3,.4,1.6);if(rnd()<.8)drapes(x-3,x+3,o[0][1]-.6,t/2+.6,1,1.5)}
   for(let j=0;j<=lev;j++){const y=10+j*44;if(y+4<min(f(-w/2),f(w/2)))box(W3,CARVE,0,y,t/2+.6,w+3,2.6,3)}for(const x of[-1,1]){const e=f(x*w/2)-8;if(e>10)box(W2,BLOCK,x*(w/2-2),e/2-8,t/2,5,e+16,3)}drapes(-w*.4,w*.4,u=>f(u)-7,t/2+.4,4,2);if(rnd()<.7)creeper(rr(-w*.4,w*.4),rr(h*.3,h*.6),t/2+.6,3)})})};
/* ---- a temple with a pediment. n: columns in front, m: along the side ---- */
const temple=(n,m,gap,r,h,lost=[])=>{const W=(n-1)*gap,D=(m-1)*gap;for(let i=0;i<5;i++)box(i%2?W1:W3,BLOCK,0,-7+i*2.2,0,W+r*2+22-i*4,11,D+r*2+22-i*4);const y=7;at(0,y-9.6+.2,D/2+r+11,0,()=>steps(16,25,.40,.44,FL,CARVE,2));
 const K=[];for(let i=0;i<n;i++)for(let j=0;j<m;j++)if(i===0||i===n-1||j===0||j===m-1)K.push([i,j]);K.forEach(([i,j],q)=>{const b=lost.includes(q)?rr(.2,.6)*h:0;at((i-(n-1)/2)*gap,y,(j-(m-1)/2)*gap,0,()=>column(r,h,b))});
 const Y=y+h;box(W1,BLOCK,0,Y+3,D/2,W+r*4,6,r*3);box(W3,CARVE,0,Y+7,D/2,W+r*4.6,2,r*3.6);for(let i=0;i<n*2-1;i++)put(new T.TorusGeometry(1.7,.5,5,14),W3,CARVE,M4((i-(n-1))*gap/2,Y+3,D/2+r*1.55));const a=W/2+r*2.3,ph=a*.42;cut([[-a,0],[a*.12,ph*.88],[a*.2,ph*.7],[a*.3,ph*.72],[a,0]],[],r*2.2,W1,BLOCK,M4(0,Y+8,D/2));cut([[-a,0],[a*.12,ph*.88],[a*.14,ph*.88+2.4],[-a-3,1.6]],[],r*3.4,W3,CARVE,M4(0,Y+8,D/2));put(new T.TorusGeometry(ph*.3,1.1,6,24),W3,CARVE,M4(-a*.06,Y+8+ph*.34,D/2+r*1.2));put(new T.SphereGeometry(ph*.15,12,8),W3,CARVE,M4(-a*.06,Y+8+ph*.34,D/2+r*1.1,[1,1,.5]));
 box(W1,BLOCK,W/2*-1,Y+3,-gap*.5,r*3,6,D*.6);box(W1,BLOCK,W/2,Y+3,D*.2,r*3,6,D*.5);
 /* the inner house, open to the sky */
 at(0,y,-gap*.4,0,()=>{const w=W-gap*1.3,d=D-gap*1.9;ruin(-w/2,w/2,0,()=>h*.7,5,[arch(0,.1,11,20,.3)],4,W1,BLOCK,M4(0,0,d/2));for(const s of[-1,1])ruin(-d/2,d/2,0,u=>h*(.55+.12*s*u/d),6,[],4,W1,BLOCK,M4(s*w/2,0,0,[1,1,1],[0,PI/2,0]));ruin(-w/2,w/2,0,()=>h*.8,5,[],4,W1,BLOCK,M4(0,0,-d/2));at(0,0,-d/2+12,0,()=>{box(W2,BLOCK,0,3,0,15,6,15);box(W3,CARVE,0,6.6,0,17,1.4,17)})});
 drapes(-W/2,W/2,Y+6,D/2+r*1.9,6,1.7);drapes(-W/2,W/2,Y,D/2+r*1.5,4,1.4);return y};
/* ---- shells of giant houses and lone walls ---- */
const shell=(w,d,h)=>{for(const s of[-1,1])ruin(-w/2,w/2,-10,u=>h*(.75+.3*sin(u*.13+s*2+w)),6,[arch(-w*.22,s>0?0:14,8,14,.3),arch(w*.22,14,7,10,.3)].filter(()=>h>40),5,W1,BLOCK,M4(0,0,s*d/2));ruin(-d/2+3,d/2-3,-10,u=>h*(.6+.3*sin(u*.2+w)),5,[],5,W1,BLOCK,M4(-w/2+2.5,0,0,[1,1,1],[0,PI/2,0]));box(W3,CARVE,0,12,d/2+2.6,w,2,2);drapes(-w*.4,w*.4,h*.55,d/2+2.8,4,1.6);drapes(-w*.4,w*.4,12,d/2+4,3,1.2)};
/* ---- a crag of living rock ---- */
const crag=(x,y,z,a,b,c,ry=0,det=3)=>{const g=lump(det,.34).toNonIndexed();g.computeVertexNormals();put(g,'#7c8472',CLIFF,M4(x,y,z,[a,b,c],[0,ry,0]))};
/* ---- ribs and spine of a giant ---- */
const bones=()=>{const c='#c9c8b0';for(let i=0;i<8;i++){const z=i*15-52,r=[30,36,39,39,36,31,25,18][i],k=[.8,1,1,.6,1,1,.95,1][i];for(const s of[-1,1]){const q=s>0&&i===2?.45:s<0&&i===5?.5:k,p=[];for(let j=0;j<=8;j++){const a=PI*.5+j/8*PI*.86*q;p.push(V(-s*cos(a)*r*(1.04-.1*j/8),8+sin(a)*r*1.12,z+j*.9))}limb(c,CARVE,p,[3,2.5,2.2,1.7,.9],16,7,.06)}
  put(lathe([[0,-5.4],[4.4,-5.2],[3.4,-1],[3.4,2],[4.4,5.2],[0,5.4]],12),c,CARVE,M4(0,8+r*1.13,z,[1,1,1],[PI/2,0,0]));put(new T.ConeGeometry(2,11,5),c,CARVE,M4(0,16.4+r*1.12,z,[.6,1,1.2],[-.5,0,0]))}
 for(let i=0;i<5;i++)put(lathe([[0,-4.6],[4,-4.4],[3,0],[4,4.4],[0,4.6]],10),c,CARVE,M4(rr(-3,3)+i*2,2.4,76+i*13,[1,1,1],[PI/2,rr(-.3,.3),0]));limb(c,CARVE,[V(-34,3,-60),V(-46,5,-20),V(-50,3,26)],[4.4,2.6,2.8,4.6],12,9,.04);limb(c,CARVE,[V(40,3,-70),V(58,4,-36),V(64,2.6,6)],[4.6,2.7,2.7,4.8],12,9,.04)};
/* ---- the tent of someone small who came to look ---- */
const camp=(x,z,ry)=>chunk(()=>on(x,z,ry,()=>{for(const[u,v,r]of[[0,0,.3],[4.6,1.2,-.8]])at(u,0,v,r,()=>{const g=new T.BufferGeometry(),w=1.6,l=2,h=2.1,q=[[-w,0,l],[0,h,l],[0,h,-l],[-w,0,l],[0,h,-l],[-w,0,-l],[w,0,l],[0,h,-l],[0,h,l],[w,0,l],[w,0,-l],[0,h,-l],[-w,0,-l],[0,h,-l],[w,0,-l]].flat();g.setAttribute('position',new T.Float32BufferAttribute(q,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(30).fill(0),2));g.computeVertexNormals();put(g,u?'#c8a15a':'#b5583c',0);for(const s of[-1,1])limb('#5b4936',3,[V(0,0,s*l),V(0,h*.5,s*l),V(0,h+.3,s*l)],[.05,.05],3,5)});
 for(let i=0;i<9;i++)put(new T.DodecahedronGeometry(.26),'#8a8d7a',0,M4(2+cos(i*.698)*.85,.1,4.4+sin(i*.698)*.85));for(let i=0;i<3;i++)limb('#4a3524',3,[V(2+cos(i*2.1)*.6,.05,4.4+sin(i*2.1)*.6),V(2,.5,4.4),V(2,.7,4.4)],[.09,.07],3,5);for(let i=0;i<4;i++)put(new T.ConeGeometry(.26-.03*i,.8+.1*i,5),i%2?'#ffd257':'#ff9330',5,M4(2+cos(i*1.6)*.16,.6,4.4+sin(i*1.6)*.16));
 box('#7a5a3c',3,-2.6,.4,2.2,.9,.8,.8,.3);box('#8a6a48',3,-2.2,.3,3.4,.7,.6,.7,-.2);limb('#7a5a3c',3,[V(-.6,.25,5.8),V(.9,.27,6.2),V(2.4,.25,6.1)],[.24,.24],4,7)}),240);
export const CAMPS=[[26,452,.4],[-342,-690,2],[-70,-586,.2],[-420,34,2.6]];

export const upper=()=>{
 /* towers in the west, and a few alone */
 for(const[x,z,w,h,l,r]of[[-330,310,42,196,.35,.2],[-268,356,30,128,.5,-.4],[-392,262,34,156,.42,.7],[-226,250,26,92,.6,.1],[238,214,30,140,.45,-.2],[292,-190,34,172,.4,.5],[-268,-176,30,136,.5,1.2],[470,180,38,188,.4,-.3],[540,-180,32,150,.5,.3],[-590,90,36,170,.45,.1],[250,-620,30,124,.5,.9],[-560,-620,38,180,.4,.4],[520,-560,36,166,.5,-.6]])chunk(()=>on(x,z,r,()=>tower(w,h,l,x)),900);
 /* temples */
 chunk(()=>on(-400,-20,PI*.42,()=>temple(6,8,18,3.7,52,[3,9,14,17,20])),900);chunk(()=>on(420,250,-PI*.5,()=>temple(4,6,17,3.4,44,[2,7,10,11])),900);chunk(()=>on(-186,414,PI*.7,()=>temple(4,5,14,2.7,34,[4,8])),900);
 /* houses without roofs */
 for(const[x,z,r,w,d,h]of[[170,420,-.5,46,34,62],[226,392,.3,38,30,44],[-214,170,1.3,40,30,50],[-176,60,1.5,44,30,70],[184,110,-1.4,46,34,66],[168,-60,-1.5,38,30,54],[-190,-60,1.6,36,30,46],[326,70,.2,52,36,72],[-330,140,.1,48,36,58],[-470,150,.4,44,34,64],[560,60,.3,44,40,60],[430,-470,.8,48,36,68],[-440,-560,-.4,50,36,66],[-250,-600,.6,40,32,52],[270,-430,.2,40,30,50],[-610,-120,.9,44,34,56],[600,-340,1.1,46,34,58],[-130,480,.1,30,24,34],[128,486,-.1,34,24,38]])chunk(()=>on(x,z,r,()=>shell(w,d,h)),700);
 /* single columns and stumps along the streets */
 [[-104,398,0],[104,398,30],[-104,440,22],[104,440,0],[-60,470,0],[60,470,0],[-60,402,18],[60,402,0]].forEach(([x,z,b])=>chunk(()=>on(x,z,0,()=>{column(4.8,72,b);drapes(-4,4,(b||66)-3,5,2,1.6)}),700));
 for(const[x,z,b]of[[-250,60,26],[-286,-20,0],[282,40,34],[308,-120,0],[-320,-140,18],[-300,-380,40],[322,-250,24],[306,-400,0],[-330,-440,0],[250,300,16],[-244,290,30]])chunk(()=>on(x,z,0,()=>rooted(4.4,64,b)),500);
 /* bones */
 chunk(()=>on(350,300,.5,()=>bones()),900);heap(H,350,300,50,10,.8);
 /* a sword as tall as a tower, and the hands that come out of the ground */
 chunk(()=>on(430,-330,.5,()=>{at(0,-6,0,0,()=>{const o=ST.base;ST.base=o.clone().multiply(M4(0,0,0,[1,1,1],[.10,0,-.16]));const b='#8f9789';cut([[-9,-30],[-9.6,120],[9.6,120],[9,-30]],[],2.4,b,CARVE);cut([[-3,-30],[-3.2,118],[3.2,118],[3,-30]],[],4.2,'#a5ab9c',CARVE);box('#7e8576',CARVE,0,123,0,58,8,9);for(const s of[-1,1])put(new T.SphereGeometry(6,12,9),'#7e8576',CARVE,M4(s*30,123,0));put(new T.CylinderGeometry(3.4,3.8,36,12),'#6f7466',CARVE,M4(0,145,0));for(let i=0;i<7;i++)put(new T.TorusGeometry(3.8,.7,5,14).rotateX(PI/2),'#5f6457',CARVE,M4(0,130+i*5,0));put(new T.SphereGeometry(6.6,14,10),'#7e8576',CARVE,M4(0,167,0));const g=new T.PlaneGeometry(4.4,88),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*1,u.getY(i)*20);put(g,'#8e927d',RUNE,M4(0,66,2.3));drapes(-26,26,119,5,5,1.8);ST.base=o});crag(0,-4,0,30,9,26,.4,2);crag(16,-3,10,16,8,14,2,2)}),900);
 for(const[x,z,s,ry,rx,rz,m]of[[386,-392,13,.6,.18,-.12,0],[-268,-88,9,2.2,.12,.1,1],[-556,-500,15,1.2,.1,.12,0],[210,470,8,-.6,-.05,.1,1],[90,-430,10,-.4,.1,.16,0]]){const y=x===90?-2:H(x,z);leaning('hand',x,y+s*1.75,z,s,ry,rx,rz,260,!!m);heap(H,x,z,s*1.5,6,s*.09)}
 pine(389,H(386,-392)+13*2.0,-390,1.4);oak(-555,H(-556,-500)+15*1.95,-498,1.2);
 /* a crowned head that rolled down from somewhere */
 leaning('headC',-330,H(-330,250)+9,238,10,.6,.3,1.1,300);leaning('headB',300,H(300,-520)+12,-520,13,-1.4,-.5,-.35,300);
 /* the watching place: a ring of leaning stones round a broken dome */
 chunk(()=>on(390,-672,0,()=>{for(let i=0;i<12;i++){const a=i*PI/6;if(i===4)continue;at(sin(a)*56,-3,cos(a)*56,a,()=>{const o=ST.base;ST.base=o.clone().multiply(M4(0,0,0,[1,1,1],[rr(-.12,.12),0,rr(-.1,.1)]));cut([[-7,0],[-6,40],[-2,46],[5,43],[6.4,0]],[],7,W1,CARVE);for(const f of[1,-1]){const g=new T.PlaneGeometry(6,26),u=g.attributes.uv;for(let j=0;j<u.count;j++)u.setXY(j,u.getX(j)*2+i*3,u.getY(j)*9);put(g,'#8e927d',RUNE,M4(-.3,22,f*3.56,[1,1,1],[0,f>0?0:PI,0]))}ST.base=o});if(i%3===0&&i!==3)at(sin(a+.26)*56,43,cos(a+.26)*56,a+.26,()=>box(W2,CARVE,0,0,0,40,7,9,0,0,rr(-.04,.04)))}
  for(const[r,t,q]of[[34,2.2,.5],[29,1.8,1.3],[24,1.5,2.2]])put(new T.TorusGeometry(r,t,8,56),'#7e8576',CARVE,M4(0,30,0,[1,1,1],[q,q*1.7,.3]));put(new T.SphereGeometry(8,18,12),W3,CARVE,M4(0,30,0));cyl(W1,BLOCK,0,8,0,7,12,26,12);for(let i=0;i<3;i++)cyl(i%2?W1:W3,CARVE,0,.4+i*1,0,30-i*5,31-i*5,1.6,28)}),900);
 /* the bell that fell from its tower, beside a small dark lake */
 chunk(()=>on(-318,-690,.4,()=>{const o=ST.base;ST.base=o.clone().multiply(M4(0,9,0,[1,1,1],[1.05,0,.35]));put(lathe([[0,34],[5,33.6],[11,30],[13.4,22],[15,12],[19,3],[22,-1],[21,-2.4],[17.4,1],[13,12],[11,22],[8,28],[0,31]],30),'#6e7a68',CARVE);for(const[y,r]of[[2,19.9],[12,15.4],[25,13]])put(new T.TorusGeometry(r,.8,6,34).rotateX(PI/2),'#8b947f',CARVE,M4(0,y,0));for(let i=0;i<14;i++)put(new T.TorusGeometry(1.7,.45,5,12),'#8b947f',CARVE,M4(sin(i*.4488)*17.4,7,cos(i*.4488)*17.4,[1,1,1],[0,i*.4488,0]));put(new T.TorusGeometry(4.4,1.4,7,16),'#6e7a68',CARVE,M4(0,37,0));put(new T.SphereGeometry(5,12,9),'#5c6656',CARVE,M4(4,-1,0));ST.base=o}),700);
 for(let i=0;i<7;i++){const a=i*.9+2;pine(TARN.x+cos(a)*(TARN.r+8),H(TARN.x+cos(a)*(TARN.r+8),TARN.z+sin(a)*(TARN.r+8)),TARN.z+sin(a)*(TARN.r+8),rr(1,1.6))}
 for(const c of CAMPS)camp(...c);reseed(1030356045);/* one camp was taken away. All that follows stays where it was */
 /* two legs that still stand, and what stood on them */
 raise('legs',-470,H(-470,196)+9,196,6.4,1.1,320);chunk(()=>on(-470,196,1.1,()=>{box(W2,BLOCK,0,3,0,44,14,34);box(W3,CARVE,0,9.4,0,48,2.4,38);drapes(-20,20,9.6,19.4,5,1)}),600);leaning('bust',-420,H(-420,150)-40,150,6.4,.3,.75,.5,320);
 /* buried to the chest */
 leaning('bust',520,H(520,-10)-78,-10,8,-1.3,-.12,.16,340,true);leaning('bust',-190,H(-190,-650)-52,-640,5.4,2.4,.1,-.2,300);
 /* more of the town: walls, gateways, stumps of towers */
 let n=0;for(let k=0;k<900&&n<34;k++){const x=rr(-640,640),z=rr(-1010,440);if(abs(x)<150||out(x,z)>-96||paved(x,z)<30||TAKEN.some(([a,b,r])=>hypot(a-x,b-z)<r+34)||hypot(x/260,(z+292)/212)<1||z<-540&&abs(x)<200)continue;TAKEN.push([x,z,30]);n++;const r=rnd()*6,q=n%5;chunk(()=>on(x,z,r,()=>{if(q===0)tower(rr(22,32),rr(60,130),rr(.4,.7),x);else if(q===1)at(0,0,0,0,()=>{const h=rr(40,74);ruin(-34,34,-10,u=>h*(.5+.5*cos(u*.045))+4,6,[arch(0,-9,16,h*.45,.3)],8,W1);voussoir(0,-9,16,h*.45,2.6,4.6,W3,.3,2.2);drapes(-26,26,h*.55,4.6,5,1.7);creeper(rr(-20,20),h*.6,4.8,2)});else if(q===2)shell(rr(30,46),rr(24,36),rr(34,64));else if(q===3)for(let i=0;i<5;i++)at(i*17-34,0,8*sin(i),0,()=>rooted(3.6,54,i===2?0:rr(8,40)));else{const R=rr(18,26);at(0,R*.9,0,0,()=>{bow(0,0,R,6,9,0,rnd()<.5?PI:rr(1.4,2.4),1.1,W1);for(const s of[-1,1])box(W2,BLOCK,s*(R+3),-R*.55,0,9,R*1.4,12);for(let i=0;i<5;i++){const a=.3+i*.25;drape(cos(a)*R,sin(a)*R*1.1,5,1.5)}})}}),700);heap(H,x,z,30,7,1.2)}};
/* round about these places nothing more is put */
const TAKEN=[[-330,310,60],[-268,356,40],[-392,262,40],[-226,250,40],[238,214,40],[292,-190,40],[-268,-176,40],[470,180,44],[540,-180,40],[-590,90,44],[-560,-620,44],[520,-560,44],[-400,-20,100],[420,250,80],[350,300,90],[326,70,46],[-330,140,46],[-470,150,60],[560,60,50],[430,-470,50],[-440,-560,50],[-610,-120,44],[600,-340,44],[430,-330,80],[-268,-88,34],[-556,-500,34],[-330,238,40],[300,-520,40],[390,-672,90],[-330,-690,90],[PIT.x,PIT.z,110],[SLEEPER.x+20,SLEEPER.z,190],[-470,196,50],[-420,150,40],[520,-10,50],...[-1,1].flatMap(s=>Array.from({length:14},(_,i)=>[s*(110+i*42),50,22])),...[-1,1].flatMap(s=>Array.from({length:12},(_,i)=>[s*(100+i*42),-458-i*5.6,22]))];
/* the chains that hold the Sleeper. Each runs from a great ring in the wall to an iron cuff on his wrist or ankle. Every link hangs in the one before */
const IRON='#6b7265',IRON2='#565c52',PITCH=11.3,HALF=8.06,UP=V(0,1,0);
const frame=(o,x,n,s=[1,1,1])=>{const X=x.clone().normalize(),Z=n.clone().addScaledVector(X,-n.dot(X)).normalize(),m=new T.Matrix4().makeBasis(X,Z.clone().cross(X),Z);return m.scale(V(...s)).setPosition(o)};
/* c: middle of the cuff, ax: the way the limb runs, both as in the sculpture. r, w: how thick and how wide. a, y: where on the wall */
const chain=({c,ax,r,w,a,y,sag})=>{const S=q=>V(SLEEPER.x+q[2]*SC,floorS+q[1]*SC,SLEEPER.z-q[0]*SC),C0=S(c),axis=V(ax[2],ax[1],-ax[0]).normalize(),R=r*SC,W=ring(a,-half(y)),n=V(-W.nx,0,-W.nz),A=V(W.x,y,W.z).addScaledVector(n,9.5);
 let e=A.clone().sub(C0);e.addScaledVector(axis,-e.dot(axis)).normalize();const E=C0.clone().addScaledVector(e,R+5);
 /* a hanging curve just as long as a whole number of links */
 const N=160,line=g=>{const l=[],d=[0];for(let i=0;i<=N;i++){const t=i/N,v=A.clone().lerp(E,t);v.y-=g*4*t*(1-t);l.push(v);if(i)d.push(d[i-1]+v.distanceTo(l[i-1]))}return[l,d]};
 const k=Math.ceil((line(sag)[1][N]-2*HALF)/PITCH)+1,want=2*HALF+(k-1)*PITCH;let lo=sag,hi=sag+60;for(let i=0;i<24;i++){const g=(lo+hi)/2;line(g)[1][N]<want?lo=g:hi=g}const[l,d]=line(hi);let j=0;
 const P0=s=>{while(j>0&&d[j]>s)j--;while(j<N-1&&d[j+1]<s)j++;return l[j].clone().lerp(l[j+1],(s-d[j])/(d[j+1]-d[j]))};
 const link=i=>{const s=HALF+i*PITCH,a=P0(max(0,s-HALF)),b=P0(min(d[N],s+HALF)),x=b.clone().sub(a),side=x.clone().cross(UP).normalize(),u=side.clone().cross(x).normalize();return[a.lerp(b,.5),x,i%2?side:u,i%2?u:side]};
 for(let q=0;q<3;q++)chunk(()=>{for(let i=Math.floor(q*k/3);i<Math.floor((q+1)*k/3);i++){const[o,x,z]=link(i);put(new T.TorusGeometry(5.2,1.55,7,16),i%5===2?'#75705c':IRON,CARVE,frame(o,x,z,[1.55,1,1]))}},900);
 /* the plate in the wall: a block of stone, an iron disc with bolts, and the ring */
 chunk(()=>{at(W.x,y,W.z,atan2(n.x,n.z),()=>{const m=(X,Y,Z)=>M4(X,Y,Z,[1,1,1],[-10/RING.h,0,0]);put(new T.BoxGeometry(40,40,9),W2,CARVE,m(0,0,-.5));put(new T.BoxGeometry(31,31,5),W3,CARVE,m(0,0,3));put(new T.CylinderGeometry(12.5,13.5,2.6,20).rotateX(PI/2),IRON2,CARVE,m(0,0,6.2));put(new T.CylinderGeometry(5.4,7,5,14).rotateX(PI/2),IRON,CARVE,m(0,0,8.4));for(let i=0;i<8;i++)put(new T.SphereGeometry(1.25,8,6),IRON,CARVE,m(sin(i*PI/4)*10.2,cos(i*PI/4)*10.2,7.6))});
  const[,x,,z]=link(0);put(new T.TorusGeometry(7,2,8,20),IRON,CARVE,frame(A.clone().addScaledVector(n,.5),n,z))},1100);
 /* the cuff: a thick band with raised edges, a hinge, and an eye for the last link */
 chunk(()=>{const g=lathe([[R-.4,-w/2],[R+1.6,-w/2],[R+1.6,-w/2+1.5],[R+.9,-w/2+1.5],[R+.9,w/2-1.5],[R+1.6,w/2-1.5],[R+1.6,w/2],[R-.4,w/2]],26);const b=new T.Matrix4().makeBasis(e.clone(),axis.clone(),e.clone().cross(axis).normalize()).setPosition(C0);put(g,IRON2,CARVE,b);
  for(let i=0;i<10;i++){const t=i/10*2*PI+.31;put(new T.SphereGeometry(.7,7,5),IRON,CARVE,b.clone().multiply(M4(cos(t)*(R+1),0,sin(t)*(R+1))))}put(new T.CylinderGeometry(1.3,1.3,w+1.6,9),IRON,CARVE,b.clone().multiply(M4(-R-1.3,0,0)));put(new T.BoxGeometry(2.4,w*.8,7),IRON,CARVE,b.clone().multiply(M4(R+1.1,0,0)));
  const[,x,,z]=link(k-1);put(new T.TorusGeometry(4.6,1.5,8,18),IRON,CARVE,frame(E.clone().addScaledVector(e,-.6),e,z))},900)};
export const chains=()=>CHAINS.forEach(chain);
/* measured on the sculpture: right wrist, left wrist, right ankle, left ankle */
const CHAINS=[{c:[-2.81,5.522,4.8],ax:[.564,.236,.791],r:.262,w:8,a:-1.15,y:176,sag:34},{c:[2.646,5.366,4.775],ax:[-.638,.144,.756],r:.262,w:8,a:-2.2,y:176,sag:34},{c:[-2.744,1.977,3.313],ax:[.034,.992,-.125],r:.435,w:11,a:-1.235,y:156,sag:26},{c:[2.649,1.743,4.192],ax:[-.06,.972,-.229],r:.44,w:11,a:-2.02,y:156,sag:26}];
/* water that runs out of the wall into basins, and down from the crag */
export const falls=()=>{{const F=[[-1.75,112,20],[1.42,98,18],[2.45,140,16],[-.78,130,18]].map(([g,h,w])=>{const p=ring(g,-44),q=ring(g,-60),n=[8,-8].map(e=>H(q.x+e,q.z)+H(q.x,q.z+e));return{p,q,h,w,y:max(H(q.x,q.z),(n[0]+n[1])/4)}});
 chunk(()=>{for(const{p,h,w}of F)at(p.x,h,p.z,p.ry+PI,()=>spout(w,34))},1200);chunk(()=>{for(const f of F)f.w0=basin(f.q.x,f.y-.6,f.q.z,17,5,14)},900);
 chunk(()=>{for(const{p,h,w,w0}of F)fall(p.x,h,p.z,w,h-w0,p.ry+PI,15)},2600)}
 chunk(()=>{fall(SLEEPER.x-40,H(SLEEPER.x+70,SLEEPER.z)+76,SLEEPER.z+96,13,82,.5,8)},2600)};

/* ---------------- the Pit ---------------- */
export const pit=()=>{const R=PIT.r-6,y0=30,D=y0-PIT.deep,N=5;for(let k=0;k<N;k++)chunk(()=>at(PIT.x,0,PIT.z,0,()=>{const a=y0-D/N*k,b=y0-D/N*(k+1);const g=new T.CylinderGeometry(R,R,a-b,44,1,true).translate(0,(a+b)/2,0);put(g,k%2?W2:W1,BLOCK);put(new T.TorusGeometry(R-.4,1.5,5,44).rotateX(PI/2),W3,CARVE,M4(0,b+1.6,0));for(let i=0;i<9;i++){const t=(i+k*.5)/9*2*PI;at(sin(t)*(R-.3),b+7,cos(t)*(R-.3),t+PI,()=>{cut(arch(0,0,7,11,.3),[],.8,'#2b312b',BLOCK);cut([...arch(0,0,7,11,.3),...arch(0,0,10,11,.3).reverse()],[],2.4,W3,CARVE);if(rnd()<.6)drapes(-3,3,-.6,1,1,1.3)})}}),700);
 /* stairs that wind down along the wall. One turn and a half to the water */
 const n=390,turn=2.35*2*PI,rise=(D-4)/n,w=5.6;for(let k=0;k<6;k++)chunk(()=>at(PIT.x,0,PIT.z,0,()=>{for(let i=k*n/6;i<(k+1)*n/6;i++){if(i>214&&i<217)continue;const a=.7+i/n*turn,y=y0-.2-i*rise,r=R-w/2;box(i%9?W1:W3,CARVE,sin(a)*r,y-.9,cos(a)*r,(R*turn/n)*1.14,1.8,w,a)}}),500);
 /* the rim, the water that falls in, and a ring of stones */
 chunk(()=>at(PIT.x,y0,PIT.z,0,()=>{for(let i=0;i<34;i++){const a=i/34*2*PI,g=abs(atan2(sin(a-.62),cos(a-.62)))<.24;if(g)continue;const h=rnd()<.2?rr(1,2):3.6;box(i%3?W1:W3,BLOCK,sin(a)*(R+2.6),h/2-.8,cos(a)*(R+2.6),(R+3)*2*PI/34*.94,h,4.4,a)}for(const a of[2.2,4.1,5.3]){fall(sin(a)*(R-1),-1,cos(a)*(R-1),9,D-3,a+PI,3)}for(const[a,b]of[[1.35,0],[3.1,24],[4.7,0],[5.9,16]])at(sin(a)*(R+17),0,cos(a)*(R+17),0,()=>{column(3.6,50,b);drapes(-3,3,(b||44)-2,4,2,1.3)})}),900);
 for(let i=0;i<9;i++){const a=i*.7+1.6;rubble(PIT.x+sin(a)*(R+10),y0+1,PIT.z+cos(a)*(R+10),rr(.6,1.3))}};

/* ---------------- the Sleeper ---------------- */
/* the light round his eyes, seen from the other end of the valley */
const halo=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);float d=-m.z;m.xy+=position.xy*(15.+d*.022);m.z+=8.;gl_Position=projectionMatrix*m;}',fragmentShader:'uniform float k;varying vec2 u;void main(){float r=length(u),a=pow(max(0.,1.-r),2.6);gl_FragColor=vec4(vec3(.22,.85,.95)*a*k*1.25,1.);\n#include <colorspace_fragment>\n}'});
const SC=24,NECK=[0,7.35,2.7];let head,ink,lids=[],eyeM,look=0,nod=0,open=0,floorS=0;
export const sleeper=()=>{const{x,z}=SLEEPER,y=H(x+70,z)-4;floorS=y;
 raise('sleeper',x,y,z,SC,PI/2,420);
 /* he sits on a mountain that has grown round him */
 for(const l of[[[-10,34,-6,58,44,62,.3],[18,6,-4,48,30,54,2.1],[-34,20,56,46,58,40,1],[-34,24,-60,48,66,44,2]],[[-80,60,6,58,92,70,1.3],[-90,40,-80,54,86,60,.2],[-92,44,82,52,80,54,2.2]],[[14,6,64,34,30,26,.9],[18,4,-66,36,26,28,2.6],[60,-3,70,30,16,22,.4],[66,-4,-72,26,15,24,1.4]]])chunk(()=>at(x,y,z,0,()=>l.forEach(q=>crag(...q))),1400);
 for(const[a,b,c,k]of[[-40,78,58,1.6],[-46,84,-62,1.8],[-84,146,10,1.5],[-70,148,-14,1.2],[-90,122,84,1.4],[20,34,66,1.3],[16,30,-68,1.4],[-30,78,48,1.1]])pine(x+a,y+b-4,z+c,k);
 for(let i=0;i<16;i++){const u=rr(-1.6,1.6);drape(x+rr(36,64),y+rr(118,150),z+u*SC*1.4,rr(1.6,2.6),PI/2)}
 const mk=n=>{const b=buildGeo(()=>carve(n,0,0,0,SC,0)),g=new T.Group(),m=new T.Mesh(b[0],mat),i=new T.Mesh(b[1],inkM);m.receiveShadow=true;g.add(m,i);return g};const near=mk('sleephead'),far=mk('sleephead~');head=new T.LOD();head.addLevel(near,0);head.addLevel(far,420);head.autoUpdate=true;
 head.position.set(x+NECK[2]*SC,y+NECK[1]*SC,z-NECK[0]*SC);head.rotation.order='YXZ';head.rotation.y=PI/2;
 /* eyes: a stone ball that glows from inside when the lid has opened */
 for(const s of[-1,1]){const g=new T.Group();const E=EYE[s>0?1:0];g.position.set(E[0]*SC,E[1]*SC,E[2]*SC);const r=.166*SC;eyeM??=new T.ShaderMaterial({uniforms:{k:{value:0},t:U.time,a:{value:V(0,0,1)}},vertexShader:'varying vec3 p,v;void main(){p=normalize(position);vec4 m=modelViewMatrix*vec4(position,1.);v=m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'uniform float k,t;varying vec3 p,v;void main(){float d=acos(clamp(p.z,-1.,1.)),b=atan(p.y,p.x);vec3 c=vec3(.40,.43,.36);vec3 i=mix(vec3(.10,.55,.62),vec3(.55,1.,.95),step(.5,fract(b*3.+sin(d*14.)*.6)));if(d<.62)c=mix(c*.6,i,k);if(d<.62&&d>.54)c=vec3(.02,.05,.06);if(d<.22)c=vec3(.01,.03,.04);if(length(p.xy-vec2(-.13,.2))<.07)c=mix(c,vec3(1.),k);gl_FragColor=vec4(c*mix(.55,1.1,k),1.);\n#include <colorspace_fragment>\n}'});
  const ball=new T.Mesh(new T.SphereGeometry(r,24,16),eyeM),lg=new T.SphereGeometry(r*1.06,20,10,0,PI*2,0,PI/2);const col=new Float32Array(lg.attributes.position.count*3),kd=new Float32Array(lg.attributes.position.count).fill(CARVE),q=C('#a9a994');for(let i=0;i<kd.length;i++)col.set([q.r,q.g,q.b],i*3);lg.setAttribute('color',new T.BufferAttribute(col,3));lg.setAttribute('kind',new T.BufferAttribute(kd,1));const up=new T.Mesh(lg,mat),lo=new T.Mesh(lg,mat);lo.scale.y=-1;g.add(ball,up,lo);const hl=new T.Mesh(new T.PlaneGeometry(1,1),halo);hl.frustumCulled=false;hl.renderOrder=8;g.add(hl);head.add(g);lids.push([up,lo,ball])}
 S.add(head)};
/* where his eyes are, measured from the neck in the sculpture */
const EYE=[[-.205,.225,1.80],[.435,.29,1.74]];
const turn=(a,b,m)=>a+max(-m,min(m,b-a));
/* by day he is a mountain. At night the lids go up, slowly, and he looks for whoever is walking down there */
export const moveSleeper=(dt,cp)=>{if(!head)return;const night=ST.tod===2?1:0,o=head.position,dx=P.x-o.x,dy=P.y+1-o.y,dz=P.z-o.z,d=hypot(dx,dz);let yaw=atan2(dx,dz)-PI/2;yaw=atan2(sin(yaw),cos(yaw));const see=night&&abs(yaw)<1.9&&d<900;
 look=turn(look,see?max(-.75,min(.75,yaw)):0,dt*.16);nod=turn(nod,see?max(-.1,min(.42,atan2(-dy,d)-.12)):.10,dt*.10);open=turn(open,night,dt*(night?.14:.5));const blink=calm?0:max(0,1-abs((ST.time%11)-5)*3.2)*.95*open;head.rotation.y=PI/2+look;head.rotation.x=nod+(calm?0:.006*sin(ST.time*.5));
 const w=open*(1-blink);eyeM.uniforms.k.value=open;const ey=max(-.42,min(.42,(see?yaw:0)-look)),ex=see?max(-.3,min(.4,atan2(-dy,d)-nod)):0;for(const[u,l,b]of lids){u.rotation.x=mix(.22,-.62,w)+ex*.4*w;l.rotation.x=mix(.16,.52,w);halo.uniforms.k.value=w;b.rotation.set(ex,ey,0)}};
export const awake=()=>open>.4;
