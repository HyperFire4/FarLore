/* The houses of the city: one builder with many words, and twenty houses made with it. Each has a far version with the same walls, roofs and lit windows */
import {K,LO,low,fine,S0,S1,S2,S3,S4,SL,W0,W1,W2,W3,IRON,PL,AMBER,AMB2,DARK,PURP,RED,lights,slab,rings,gable,hip,spire,spikes,pinnacle,plate,pane,arch,lancet,win,door,bracket,lantern,barrel,crate,banner,arcade,ribs,balus,limb,glowAt,
 V,T,C,M4,put,box,cyl,lathe,at,soft,flat,PI,sin,cos,abs,min,max,hypot,atan2,mix,rnd,rr,pick,ST} from './kit.js';
import {beast} from './beasts.js';

/* its own row of random numbers, the same for the near and the far version */
let seed=1;const R=()=>(seed=(seed*16807)%2147483647)/2147483647,RP=l=>l[Math.floor(R()*l.length)];
const LIT=[AMBER,AMBER,AMB2,'#ffc566'];
/* one house. w: width along the street, l: depth, f: floors, the lowest is always stone. up: 'timber', 'stone' or 'plaster'. jet: how far each upper floor leans out over the street.
   roof: 'front' (gable to the street), 'side' (ridge along the street), 'hip', 'mansard', 'step', 'twin'. The door looks to +z, the middle of the ground floor is the origin */
export const build=o=>{seed=o.seed*7919+13;const{w,l,f}=o,g=o.g??3.5,u=o.u??2.95,jet=o.jet??0,up=o.up??'timber',st=o.st??S2,pl=o.pl??PL[o.seed%5],sl=o.sl??SL[o.seed%4],lit=(p=.62)=>R()<p?RP(LIT):null;
 const F=i=>l/2+(i?jet*min(i,o.jn??9):0),Y=i=>i?g+(i-1)*u:0,top=g+(f-1)*u;
 /* ground floor */slab(st,K.stone,0,g/2-.9,0,w,g+1.8,l);fine(()=>{slab(S1,K.stone,0,-.55,0,w+.3,1.5,l+.3);for(const s of[-1,1])for(let j=0;j<4;j++)box(j%2?S3:S2,K.stone,s*(w/2-.22),.55+j*.78,l/2+.05,j%2?.62:.46,.72,.2)});
 const dx=o.dx??0;door(dx,.02,l/2+.02,1.35,2.6,0);fine(()=>slab(S3,K.stone,dx,-.12,l/2+.42,2.0,.26,.7));
 /* windows below. o.shop: a wide one */
 if(o.shop){const s=dx>0?-1:1,x=dx+s*(w*.36+.1);lancet(x,.95,l/2+.02,w*.36,2.0,0,AMBER,{n:3,k:1.4});glowAt(x,1.6,l/2+1.2,8,AMBER,.8)}else for(const s of[-1,1]){const x=s*(w/2-1.05);if(abs(x-dx)>1.5)lancet(x,1.0,l/2+.02,.8,1.55,0,lit(.6))}
 for(let i=1;i<f;i++){const y=Y(i),z1=F(i),z0=-l/2,D=z1-z0,zc=(z0+z1)/2,tim=up==='timber'||up==='mix'&&i===f-1;
  if(tim)frame(w,D,u,y,zc,pl,R());else slab(up==='plaster'?pl:st,up==='plaster'?K.plaster:K.stone,0,y+u/2,zc,w,u,D);
  fine(()=>{if(!tim)slab(S3,K.stone,0,y,zc,w+.24,.2,D+.24)});
  /* what carries a floor that leans out */if(jet&&(i<=(o.jn??9)))fine(()=>{const n=max(2,Math.round(w/1.9));for(let k=0;k<=n;k++){const x=(k/n-.5)*(w-.3);plate([[0,0],[jet+.25,0],[jet+.25,-.16],[.10,-.78],[0,-.78]],.2,W1,K.wood,M4(x,y-.02,F(i-1)-.04,[1,1,1],[0,-PI/2,0]))}});
  /* windows to the street and to the yard */const n=o.n??max(2,Math.round(w/2.3)),ow=o.oriel===i;for(let k=0;k<n;k++){const x=((k+.5)/n-.5)*(w-.5);if(ow&&abs(x-(o.ox??0))<1.6)continue;const wh=up==='stone'?1.75:1.35;if(up==='stone'||o.pt)lancet(x,y+.65,z1+.02,.85,1.85,0,lit());else win(x,y+1.42,z1+.02,k%2&&o.wide?1.5:.95,wh,0,lit(),{shut:o.shut&&R()<.5,k:tim||up==='plaster'?K.wood:K.stone})}
  for(let k=0;k<n-1;k++)win(((k+.5)/(n-1)-.5)*(w-1),y+1.42,z0-.02,.85,1.25,PI,lit(.45),{sill:0});
  for(const s of[-1,1])if(R()<(o.gap??.55))win(s*(w/2+.02),y+1.42,zc+rr0(D*.22),.85,1.25,s*PI/2,lit(.5),{sill:0});
  if(ow)oriel(o.ox??0,y,z1,2.4,u*(o.oh??1),sl);if(o.balcony===i)balcony(o.bx??0,y,z1,2.8)}
 /* roof */const z1=F(f-1),z0=-l/2,D=z1-z0,zc=(z0+z1)/2,rh=o.rh??w*.72,wall={wall:up==='stone'?st:pl,wk:up==='stone'?K.stone:up==='timber'?K.timber:K.plaster,c:sl};
 if(o.roof==='front'||o.roof==='step'){gable(w/2,top,rh,z0,z1,{...wall,front:o.roof==='step'?-.15:.55,spikes:o.sp,barge:o.roof==='step'?0:1});if(o.roof==='step')steps(w,top,rh,z1,st);const n=rh>5?2:1;for(let k=0;k<n;k++)win(0,top+.95+k*2.1,z1+.02,k?.7:1.0,k?.9:1.25,0,lit(.8),{});if(o.hoist)fine(()=>{box(W1,K.wood,0,top+rh-1.0,z1+.9,.22,.22,1.9);put(new T.TorusGeometry(.14,.04,5,10),IRON,0,M4(0,top+rh-1.28,z1+1.6))});for(const s of[-1,1])if(o.dor)dormer(0,top,s,w/2,rh,zc,sl,lit(.7),true)}
 else if(o.roof==='side'){at(0,0,zc,PI/2,()=>{gable(D/2,top,rh,-w/2,w/2,{...wall,front:.12,back:.12,spikes:o.sp});});const n=o.dor??0;for(let k=0;k<n;k++)dorm(((k+.5)/n-.5)*w*.92,top,z1,D/2,rh,sl,lit(.75),wall)}
 else if(o.roof==='hip'){at(0,0,zc,0,()=>{const r=max(0,w-D)/2;rings([[w/2+.35,D/2+.35,top-.3],[max(.06,r),.06,top+rh]],sl,K.slate);fine(()=>{if(r>.5)at(0,0,0,PI/2,()=>spikes(top+rh,-r,r));else put(new T.ConeGeometry(.08,1.6,5),IRON,0,M4(0,top+rh+.6,0))})});const n=o.dor??0;for(let k=0;k<n;k++)dorm(((k+.5)/n-.5)*w*.7,top,z1,D/2,rh,sl,lit(.75),wall)}
 else if(o.roof==='mansard'){rings([[w/2+.3,D/2+.3,top-.05],[w/2-.7,D/2-.7,top+2.9],[w/2-.75,D/2-.75,top+2.92],[max(.1,w/2-D/2),.1,top+rh]],sl,K.slate,0,zc);fine(()=>{slab(S3,K.stone,0,top+.02,zc,w+.5,.26,D+.5)});const n=o.dor??3;for(let k=0;k<n;k++){const x=((k+.5)/n-.5)*w*.86;at(x,top+.25,z1-.1,0,()=>{slab(st,K.stone,0,1.1,-.5,1.35,2.2,1.4);lancet(0,.35,.22,.85,1.7,0,lit(.75));gable(.75,2.2,.9,-1.7,.2,{c:sl,wall:st,eave:.12,front:.12,back:0,barge:0})})}}
 else if(o.roof==='twin'){for(const s of[-1,1])at(s*w/4,0,0,0,()=>{gable(w/4,top,rh,z0,z1,{...wall,eave:.12,front:.5,spikes:o.sp});win(0,top+1.0,z1+.02,.85,1.2,0,lit(.8))})}
 /* chimneys */for(const[a,b,h]of o.ch??[[.3,-.2,2.2]]){const x=a*w,z=zc+b*D,y=top+rh*(o.roof==='side'?1-abs(b)*2:o.roof==='front'||o.roof==='step'?1-abs(a)*2:.55)-.8;slab(S1,K.stone,x,y+h/2-.6,z,1.0,h+1.2,.75);fine(()=>{slab(S3,K.stone,x,y+h+.05,z,1.25,.2,1.0);for(const e of[-.24,.24])cyl('#3a2a26',0,x+e,y+h+.42,z,.12,.15,.6,7)});(o.smoke??=[]).length||o.smoke.push(x,y+h+.7,z)}
 if(o.lamp!==0){const s=(o.lx??1);bracket(dx+s*1.25,2.75,l/2+.02,0,.95,1.05)}
 if(o.sign)fine(()=>sign(dx-1.7,3.0,l/2,o.sign));
 if(o.garg)fine(()=>{for(const s of[-1,1])beast(s*(w/2-.3),top-.15,z1+.25,.13,s*.35)});
 o.extra?.({top,rh,z0,z1,zc,D,lit,Y,F,st,pl,sl})};
const rr0=a=>(R()*2-1)*a;
/* a floor of timber and plaster. The far version is painted (kind 85) with the same measures */
const frame=(w,D,u,y,zc,pl,r)=>{if(LO.on){for(const[W,x,z,a]of[[w,0,zc+D/2,0],[w,0,zc-D/2,PI],[D,w/2,zc,PI/2],[D,-w/2,zc,-PI/2]]){const g=new T.PlaneGeometry(W,u),q=g.attributes.uv;for(let i=0;i<q.count;i++)q.setXY(i,q.getX(i)*W,q.getY(i)*2.9);put(g,pl,K.timber,M4(x,y+u/2,z,[1,1,1],[0,a,0]))}return}
 slab(pl,K.plaster,0,y+u/2,zc,w-.06,u,D-.06);const B=(W,x,z,a)=>at(x,0,z,a,()=>{for(const e of[.11,u-.11])box(W1,K.wood,0,y+e,.02,W+.08,.24,.16);const n=max(2,Math.round(W/1.5));for(let i=0;i<=n;i++)box(i%2?W2:W1,K.wood,(i/n-.5)*(W-.1),y+u/2,.015,.2,u,.14);for(let i=0;i<n;i++){const k=Math.abs(sin((i+1)*12.9+y*3.1+r*40));const c=((i+.5)/n-.5)*(W-.1),q=W/n;if(k>.62){const a=atan2(u-.3,q-.1);box(W2,K.wood,c,y+u/2,.0,hypot(u-.3,q-.1),.17,.11,0,0,k>.8?a:-a)}else if(k<.25)box(W2,K.wood,c,y+.62,0,q,.15,.11)}});
 B(w,0,zc+D/2,0);B(w,0,zc-D/2,PI);B(D,w/2,zc,PI/2);B(D,-w/2,zc,-PI/2)};
/* a window that leans out on carved brackets, two floors high at most */
const oriel=(x,y,z,w,h,sl)=>{at(x,y,z,0,()=>{slab(LO.on?W1:W1,K.wood,0,h/2-.02,.45,w,h,.9);win(0,h*.55,.92,w-.5,h*.56,0,AMBER,{});for(const s of[-1,1])win(s*(w/2+.02),h*.55,.45,.5,h*.56,s*PI/2,AMBER,{sill:0});rings([[w/2+.2,.6,h],[w/2-.7,.05,h+1.1]],sl,K.slate,0,.42);fine(()=>{for(const s of[-1,0,1])plate([[0,0],[.95,0],[.9,-.2],[.1,-1.0],[0,-1.0]],.22,W2,K.wood,M4(s*(w/2-.25),0,0,[1,1,1],[0,-PI/2,0]));box(W2,K.wood,0,.05,.48,w+.2,.2,1.04)})});glowAt(x,y+1,z+1.6,8,AMBER,.6)};
const balcony=(x,y,z,w)=>at(x,y,z,0,()=>{box(W1,K.wood,0,-.06,.6,w,.16,1.3);fine(()=>{const n=Math.round(w/.17);for(let i=0;i<=n;i++)put(new T.CylinderGeometry(.018,.018,1.0,4),IRON,0,M4((i/n-.5)*w,.5,1.2));for(const s of[-1,1]){for(let i=0;i<6;i++)put(new T.CylinderGeometry(.018,.018,1.0,4),IRON,0,M4(s*w/2,.5,.12+i*.19));box(IRON,0,s*w/2,1.0,.62,.05,.05,1.2);plate([[0,0],[1.15,0],[.1,-.8],[0,-.8]],.14,IRON,0,M4(s*w*.36,-.1,0,[1,1,1],[0,-PI/2,0]))}box(IRON,0,0,1.0,1.2,w,.05,.05);box(IRON,0,0,.12,1.2,w,.04,.04)})});
/* small gabled windows in a roof slope that falls to +z */
const dorm=(x,top,z1,W,rh,sl,li,wall)=>{const h=1.0,y=top+rh*.16,d=W*(1-.16);at(x,y,z1-W*.16,0,()=>{slab(wall.wall,wall.wk===K.timber?K.plaster:wall.wk,0,.75,-.85,1.3,1.6,1.9);win(0,.85,.12,.8,1.05,0,li,{sill:0});gable(.66,1.5,.95,-min(d-.3,2.3),.1,{c:sl,wall:wall.wall,wk:K.plaster,eave:.2,front:.2,back:0,bw:W1})})};
/* the same in a roof whose ridge runs to the street. s: which side */
const dormer=(x,top,s,W,rh,zc,sl,li)=>at(0,0,zc,s*PI/2,()=>dorm(0,top,W,W,rh,sl,li,{wall:PL[0],wk:K.plaster}));
/* a gable that climbs in steps */
const steps=(w,top,rh,z,st)=>{const n=6;for(let i=0;i<n;i++){const W=w*(1-i/n)+.1,h=(rh+.7)/n;slab(st,K.stone,0,top+(i+.5)*h,z-.16,W,h+.02,.62);fine(()=>{for(const s of[-1,1])slab(S3,K.stone,s*(W/2-w/n/4),top+(i+1)*h+.05,z-.16,w/n/2+.2,.14,.8)})}fine(()=>pinnacle(0,top+rh+.7,z-.16,.6,1.9))};
export const sign=(x,y,z,k)=>at(x,y,z,0,()=>{box(IRON,0,0,.02,.62,.05,.06,1.24);limb(IRON,0,[V(0,-.35,.02),V(0,-.10,.35),V(0,0,.7)],[.025,.022,.02],6,4,0);put(new T.OctahedronGeometry(.07,0),IRON,0,M4(0,.02,1.27));const m=(a,b,c,s=[1,1,1])=>M4(c??0,a,b,s,[0,PI/2,0]);plate([[-.42,-.5],[-.28,-.62],[.28,-.62],[.42,-.5],[.42,.5],[.28,.62],[-.28,.62],[-.42,.5]],.09,W2,K.wood,m(-.82,.7));for(const s of[-1,1])box(IRON,0,0,-.12,.7+s*.28,.03,.2,.03);const c='#c9a45a';for(const e of[-1,1]){const q=(a,b)=>m(-.82+a,.7+b,e*.06);
 if(k===1){put(new T.CylinderGeometry(.13,.10,.34,6),c,0,q(0,0));put(new T.ConeGeometry(.17,.16,6),c,0,q(.25,0))}else if(k===2){put(lathe([[0,-.26],[.17,-.24],[.2,-.08],[.06,.08],[.06,.24],[0,.24]],8),'#7a5aa8',0,q(0,0))}else if(k===3){put(new T.SphereGeometry(.19,10,6),c,0,q(0,0));put(new T.TorusGeometry(.26,.02,4,14),c,0,q(0,0))}else if(k===4){put(new T.CylinderGeometry(.13,.11,.3,8),c,0,q(0,0));put(new T.TorusGeometry(.10,.025,4,8),c,0,q(0,.17))}else{plate([[-.2,.16],[0,.08],[.2,.16],[.16,-.10],[0,-.24],[-.16,-.10]],.05,c,0,M4(e*.06,-.8,.7,[1,1,1],[0,PI/2,0]))}}});

/* ---- the designs ---- set: a the lane of lanterns and the old streets round it, b good houses of the middle and upper town, c small houses at the edge, k corner and landmark houses */
const turret=(x,z,r,y0,y1,h,sl,st=S2)=>q=>{put(flat(new T.CylinderGeometry(r,r,y1-y0,LO.on?8:10,1,true)),st,K.stone,M4(x,(y0+y1)/2,z));if(y0>1)put(flat(new T.CylinderGeometry(r,.1,r*1.5,LO.on?8:10)),st,K.stone,M4(x,y0-r*.75,z));spire(x,y1,z,r*1.22,h,8,sl,{cr:0});for(let i=0;i<4;i++){const a=i*PI/2+.5;for(let y=y0+.8;y<y1-1.5;y+=3.1)lancet(x+sin(a)*r*.97,y,z+cos(a)*r*.97,.5,1.3,a,(i+Math.floor(y))%3?AMBER:null)}fine(()=>put(new T.TorusGeometry(r*1.04,.1,5,14).rotateX(PI/2),S3,K.stone,M4(x,y1-.1,z)))};
export const DESIGNS=[
 {set:'a',w:6.4,l:9,f:3,jet:.55,roof:'front',oriel:1,ox:-.7,dx:1.3,sign:1,rh:6.2},
 {set:'a',w:7.6,l:8.4,f:3,jet:.6,roof:'side',rh:4.6,dor:2,balcony:1,bx:-.9,dx:-1.6,sign:2},
 {set:'a',w:5.4,l:9.6,f:4,jet:.45,roof:'front',rh:6.4,hoist:1,dx:-1.0,wide:1},
 {set:'a',w:9.2,l:8.6,f:3,jet:.5,roof:'twin',rh:4.6,dx:.4,shop:1,shut:1},
 {set:'ab',w:7,l:9,f:3,up:'mix',jet:.35,roof:'front',rh:5.8,dor:1,oriel:1,ox:.6,dx:-1.8,sign:4},
 {set:'ab',w:8.4,l:8.6,f:4,up:'mix',jet:.3,roof:'side',rh:4.9,dor:3,dx:2,shop:1},
 {set:'b',w:9.6,l:9.4,f:3,up:'stone',g:3.9,u:3.3,roof:'side',rh:5.6,dor:3,dx:0,garg:1,sp:1,ch:[[-.38,0,2.2],[.38,0,2.2]]},
 {set:'b',w:8,l:10,f:3,up:'stone',g:3.9,u:3.3,roof:'step',rh:7,dx:0,n:3},
 {set:'b',w:12.4,l:10,f:3,up:'stone',g:4.1,u:3.3,roof:'mansard',rh:4.6,dor:4,dx:0,n:5,ch:[[-.36,0,2.6],[.36,0,2.6]],garg:1},
 {set:'b',w:7.4,l:9,f:4,up:'stone',g:3.8,u:3.1,roof:'front',rh:7.4,dx:-1.5,oriel:2,ox:.4,sp:1},
 {set:'bk',w:9,l:9,f:3,up:'stone',g:3.8,u:3.2,roof:'hip',rh:5.4,dor:2,dx:-1,extra:q=>turret(4.3,4.3,1.75,3.2,q.top+2.2,6.6,q.sl)(q)},
 {set:'ck',w:8.2,l:7.6,f:2,jet:.4,roof:'side',rh:4.6,dor:1,dx:1.6},
 {set:'c',w:6.6,l:7.8,f:2,up:'timber',jet:.35,roof:'front',rh:5.2,dx:0},
 {set:'c',w:7.4,l:7,f:2,up:'plaster',roof:'side',rh:4.2,dor:2,dx:-1.8,shut:1},
 {set:'c',w:6,l:7.4,f:1,g:3.3,roof:'front',rh:4.8,dx:0,up:'stone'},
 {set:'bc',w:7.2,l:8.6,f:3,up:'plaster',jet:.3,roof:'hip',rh:4.6,dor:1,dx:1.4,shut:1},
 {set:'k',w:6.4,l:6.4,f:5,up:'stone',g:4,u:3.5,roof:'hip',rh:11,dx:0,n:2,ch:[],garg:1,extra:q=>{for(const a of[-1,1])for(const b of[-1,1])pinnacle(a*3.1,q.top-.3,b*3.1,.8,3.4)}},
 {set:'k',w:10.4,l:9.4,f:4,jet:.45,roof:'twin',rh:5.2,dx:0,balcony:2,shop:0,sign:4,extra:q=>turret(-5,-4,1.6,0,q.top+3,7,q.sl)(q)},
 {set:'a',w:5.8,l:8.4,f:4,jet:.5,up:'timber',roof:'side',rh:5.2,dor:1,oriel:2,ox:0,dx:1.2,sign:3},
 {set:'ab',w:7.8,l:9.2,f:3,up:'plaster',jet:.55,roof:'front',rh:6.6,oriel:1,ox:1.4,dx:-1.7,sign:5,wide:1},
];
DESIGNS.forEach((d,i)=>{d.seed=i+3;d.ch??=[[(i%2?1:-1)*.28,-.18,2.0]]});
