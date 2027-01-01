/* What hangs from the mountain: towers whose spires point down, houses with their roofs below them, the walks round the towers,
   bridges of rope, wooden streets on chains, and the railings of all of them */
import {K,Q,LO,low,fine,both,design,set,shine,chunk,lights,deck,disc,beam,rod,links,link,timber,downRoof,downSpire,gateway,armLamp,lantern,lancet,win,slab,rings,plate,glowAt,limb,barrel,crate,sack,chain,STEEL,RUST,RUST2,CREAM,DK1,DK2,ROPE,SLATE,PLA,W0,W1,W2,W3,S1,S2,S3,S4,AMBER,AMB2,T,V,C,M4,put,box,cyl,lathe,tube,at,flat,soft,ST,PI,sin,cos,abs,min,max,hypot,atan2,mix,ss,rnd,rr,pick} from './kit.js';
import {PLATS,AT,WAYS,wayY,gapsOf,into,outof,clear,roofY,edgeR,HUB,LIFT,TAU} from './land.js';
import {WALL} from './rock.js';

/* its own row of random numbers inside of a design, the same for the near and the far version */
let seed=1;const sow=n=>{seed=n*7919+13},R=()=>(seed=(seed*16807)%2147483647)/2147483647;const lit=(p=.68)=>R()<p?(R()<.6?AMBER:AMB2):null;

/* =============== TOWERS =============== 0 is the height of the walk. h: half width. They reach 72 metres up, into the rock, and far down */
const UP=72;
const tower=o=>{sow(o.seed);const{h,dn,sp}=o,w=h*2,st=o.st??S2,sl=SLATE[o.seed%4];
 const seg=(y0,y1,k,c=st)=>{slab(c,K.stone,0,(y0+y1)/2,0,w*k,y1-y0,w*k);fine(()=>slab(S4,K.stone,0,y0,0,w*k+.5,.42,w*k+.5))};
 seg(8.2,UP,1);seg(0,8.2,1);seg(-dn*.55,0,.97,S2);seg(-dn,-dn*.55,.90,S2);
 /* buttresses at the corners, tapering downwards */fine(()=>{for(const a of[-1,1])for(const b of[-1,1]){rings([[.2,.2,-dn*.8],[.62,.62,-dn*.45],[.62,.62,20],[.2,.2,24]],S3,K.stone,a*h*.97,b*h*.97)}});
 for(let a=0;a<4;a++){const A=a*PI/2;at(0,0,0,A,()=>{
   /* the door to the walk, a lamp beside it */if(!LO.on)gateway(0,.02,h+.02,1.5,2.7);armLamp(1.5,2.9,h+.05,0,.9,1.25);fine(()=>{plate([[-1.6,3.0],[1.6,3.0],[1.2,3.9],[0,4.5],[-1.2,3.9]],.4,S4,K.stone,M4(0,0,h+.1))});
   for(const e of[-1,1]){lancet(e*h*.60,1.2,h+.02,.9,2.0,0,lit(.8));}
   for(const y of[5.2,31,39,47,55])lancet((a%2?-1:1)*h*(y>30?.35:0),y,h+.02,1.0,2.4,0,lit(y>40?.4:.7));
   for(let y=-6;y>-dn+4;y-=6.2)lancet((Math.round(y)+a)%2?h*.4:-h*.4,y,h*(y>-dn*.55?.97:.90)+.02,.95,2.2,0,lit(.55))})}
 /* a storey of timber that grows out of the stone */const J=o.jet;if(J){const[y0,y1,j]=J;timber((h+j)*2,(h+j)*2,y0,y1,PLA[o.seed%4]);for(let a=0;a<4;a++)at(0,0,0,a*PI/2,()=>{const n=3;for(let f=0;f<Math.round((y1-y0)/2.9);f++)for(let k=0;k<n;k++)win(((k+.5)/n-.5)*(w+j),y0+1.5+f*2.9,h+j+.02,1.05,1.4,0,lit(.75));fine(()=>{for(let k=0;k<5;k++)plate([[0,0],[j+.1,0],[j,-.3],[.15,-1.6],[0,-1.6]],.3,W1,K.wood,M4((k/4-.5)*(w-.6),y0,h,[1,1,1],[0,-PI/2,0]))})});
  /* a little roof on top of it */rings([[h+j+.35,h+j+.35,y1],[h+.02,h+.02,y1+j*1.5]],sl,K.slate,0,0,false)}
 /* the spire that points down, and its four small brothers */const r=h*.90;downSpire(r*1.30,-dn,sp,o.n??4,sl);fine(()=>slab(S3,K.stone,0,-dn+.1,0,r*2+.6,.7,r*2+.6));for(const a of[-1,1])for(const b of[-1,1]){if(LO.on){put(flat(new T.ConeGeometry(.9,6.5,4,1,false,PI/4).rotateX(PI)),S2,K.stone,M4(a*r*.98,-dn-2.2,b*r*.98));continue}slab(S3,K.stone,a*r*.98,-dn-.4,b*r*.98,1.3,2,1.3);put(flat(new T.ConeGeometry(.92,5,4,1,false,PI/4).rotateX(PI)),S2,K.stone,M4(a*r*.98,-dn-3.8,b*r*.98))}
 lantern(0,-dn-sp-.6,0,LO.on?3:2.4)};
/* round towers, slimmer, for the crowd of towers that nobody can walk to */
const needle=o=>{sow(o.seed);const{r,dn,sp}=o,n=8,sl=SLATE[o.seed%4],q=(y0,y1,a,b,c=S2)=>{const g=flat(new T.CylinderGeometry(b,a,y1-y0,n,1,true,PI/n)),u=g.attributes.uv;put(g,c,K.stone,M4(0,(y0+y1)/2,0))};q(0,UP,r,r);q(-dn,0,r*.86,r);const t=o.top??9;q(t,t+1.4,r,r*1.35);q(t+1.4,t+6.6,r*1.35,r*1.35,S3);q(t+6.6,t+8,r*1.35,r);
 for(let i=0;i<n;i++){const a=i*TAU/n,c=cos(PI/n);if(i%2)lancet(sin(a)*r*1.35*c,t+2.2,cos(a)*r*1.35*c,1,2.8,a,lit(.85));for(let y=-dn+3;y<t-3;y+=6.4)if((i+Math.floor(y))%3===0)lancet(sin(a)*r*c*(y<0?.93:1),y,cos(a)*r*c*(y<0?.93:1),.8,2,a,lit(.6));if(i%2===0)for(const y of[t+14,t+24,t+36])lancet(sin(a)*r*c,y,cos(a)*r*c,.8,2,a,lit(.45))}
 fine(()=>{for(const y of[-dn+.2,0]){put(flat(new T.CylinderGeometry(r*1.08,r*1.08,.5,n,1,false,PI/n)),S4,K.stone,M4(0,y,0))}});downSpire(r*1.05,-dn,sp,n,sl);lantern(0,-dn-sp-.5,0,LO.on?2.6:2)};

/* the walk round a tower: planks on brackets, the inside open for the tower. h: half width of the tower, w: how wide */
/* where the second flight of stairs comes up through the upper walk */const hatch=h=>{const l=h>7?13:10.4;return[-(h+.05)+.62*l,-(h+.05)+l+.04,1.9]};
const walk=(h,w,up)=>{const o=h+w,[u0,u1,b]=hatch(h),hole=x=>up&&x>u0-4&&x<u1+.1;for(let a=0;a<4;a++)at(0,0,0,a*PI/2,()=>{if(up&&a===3){/* an opening for the stairs, with a rail round it */deck(h*2,w-b,0,0,h+b+(w-b)/2-.02,0,DK1);deck(u0+h,b+.02,0,(u0-h)/2,h+b/2-.02,0,DK1);deck(h-u1,b+.02,0,(u1+h)/2,h+b/2-.02,0,DK1);const A=V(u0,1.05,h+.1),B=V(u0,1.05,h+b),C=V(u1-.1,1.05,h+b);rod(A,B,.06,W2,K.wood);rod(B,C,.06,W2,K.wood);for(let i=0;i<5;i++)box(W1,K.wood,mix(u0,u1-.1,i/4),.5,h+b,.12,1.1,.12)}else deck(o*2-(a%2?w*2:0),w,0,0,h+w/2-.02,0,a%2?DK1:DK2);box(W1,K.wood,0,-.26,o-.16,o*2,.34,.3);
  fine(()=>{const n=Math.round(h/1.6);for(let i=-n;i<=n;i++){const x=i/n*(o-.3);if(a===3&&hole(x)&&x>u0)continue;beam(V(x,-.3,h-.1),V(x,-.3,o-.1),.22,W2)}for(const x of[-h*.9,-h*.3,h*.3,h*.9]){if(a===3&&hole(x))continue;beam(V(x,-3.6,h-.1),V(x,-.45,o-.4),.26,W1);beam(V(x,-3.9,h),V(x,-.3,h),.24,W2)}for(const x of[-o+.5,0,o-.5])box(STEEL,Q.iron,x,-.2,o,.34,.52,.1)})})};
/* a flight of steps along the wall of a tower, l long, up by u, going towards +x. It starts at the left */
const flight=(l,u,w)=>{const n=Math.round(u/.3);if(LO.on){beam(V(-l/2,0,0),V(l/2,u-.2,0),w,W2,K.wood,.3);return}for(let i=0;i<n;i++){const t=(i+.5)/n;box(i%2?DK1:DK2,K.wood,(t-.5)*l,(i+1)*u/n-.06,0,l/n+.06,.12,w)}for(const s of[-1,1]){beam(V(-l/2,-.1,s*(w/2-.08)),V(l/2,u-.22,s*(w/2-.08)),.16,W1,K.wood,.34)}
 const s=1;rod(V(-l/2,1.05,s*w/2),V(l/2,u+1.0,s*w/2),.05,W2,K.wood);for(let i=0;i<=6;i++){const t=i/6;box(W1,K.wood,(t-.5)*l,t*u+.5,s*w/2,.12,1.1,.12)}};

/* =============== HOUSES =============== the door looks to +z and opens on the height 0. f: floors above it, d: floors below. Four chains hold them */
const house=o=>{sow(o.seed);const{w,l,f,d}=o,u=2.9,pl=PLA[o.seed%4],sl=SLATE[(o.seed+1)%4],j=.35;let y=0;
 if(o.stone)slab(S2,K.stone,0,u/2,0,w,u,l);else timber(w,l,0,u,pl);
 gateway(o.dx??0,.02,l/2+.03,1.25,2.35);armLamp((o.dx??0)+(o.dx>0?-1.3:1.3),2.55,l/2+.05,0,.75,1);
 const wins=(y,W,D,p)=>{for(const[L,a,q]of[[W,0,D/2],[W,PI,D/2],[D,PI/2,W/2],[D,-PI/2,W/2]]){const n=max(1,Math.round(L/2.5));for(let k=0;k<n;k++){const x=((k+.5)/n-.5)*L;if(y<u&&y>0&&a===0&&abs(x-(o.dx??0))<1.5)continue;const c=lit(p),X=x*cos(a)+sin(a)*(q+.02),Z=-x*sin(a)+cos(a)*(q+.02);win(X,y,Z,.95,1.3,a,c)}}};
 wins(1.55,w,l,.7);for(let i=1;i<f;i++){const k=i*j*(o.out??1);timber(w+k*2,l+k*2,i*u,(i+1)*u,pl);wins(i*u+1.5,w+k*2,l+k*2,.66)}
 for(let i=0;i<d;i++){const k=-(i)*.55;timber(w+k*2,l+k*2,-(i+1)*u,-i*u,pl);wins(-(i+1)*u+1.5,w+k*2,l+k*2,.7)}
 const k=-max(0,d-1)*.55,W=w/2+k,L=l/2+k;downRoof(W,L,-d*u,o.rh,sl);
 /* on top: a lid of beams, with the eyes for the chains */const t=f*u,K1=(f-1)*j*(o.out??1),A=w/2+K1,B=l/2+K1;if(o.lid==='flat'){box(W1,K.wood,0,t+.15,0,A*2+.7,.3,B*2+.7);fine(()=>{for(const s of[-1,1])box(W2,K.wood,s*A*.6,t+.45,0,.34,.34,B*2+.9);crate(.3,t+.3,-.4,.9,.3);barrel(-1.2,t+.3,.6)})}else{rings([[A+.35,B+.35,t],[A*.45,B*.45,t+2.2],[A*.42,B*.42,t+2.3]],sl,K.slate);for(const s of[-1,1])box(W1,K.wood,s*A*.72,t+.5,0,.3,.9,.3)}
 for(const a of[-1,1])for(const b of[-1,1]){rod(V(a*A*.86,t,b*B*.86),V(a*A*.5,t+5,b*B*.5),.09,'#4a3e38');rod(V(a*A*.5,t+5,b*B*.5),V(0,t+8.2,0),.09,'#4a3e38')}put(new T.TorusGeometry(.55,.14,5,12),STEEL,Q.iron,M4(0,t+8.5,0));
 /* porch */if(o.porch!==0){deck(w*.9,1.9,0,0,l/2+.93);fine(()=>{for(const s of[-1,1])beam(V(s*w*.36,-2.0,l/2-.05),V(s*w*.36,-.2,l/2+1.7),.2,W1);box(W1,K.wood,0,-.26,l/2+1.75,w*.9,.26,.22)})}
 if(o.lamp)lantern(0,-d*u-o.rh-.7,0,LO.on?2:1.5);
 if(o.bal){const y=-u*.0-u+.05;at(0,y,-l/2,PI,()=>{deck(w*.7,1.3,0,0,.6);fine(()=>{rod(V(-w*.35,1,1.2),V(w*.35,1,1.2),.05,W2,K.wood);for(let i=0;i<=6;i++)box(W2,K.wood,(i/6-.5)*w*.7,.5,1.2,.1,1,.1);for(const s of[-1,1])beam(V(s*w*.28,-1.2,0),V(s*w*.28,-.1,1.1),.16,W1)})})}};
export const HOMES=[{w:7,l:6.6,f:2,d:1,rh:5.4,lamp:1},{w:6.2,l:6,f:1,d:2,rh:6,lid:'flat',bal:1},{w:8.4,l:7,f:2,d:2,rh:5.6,dx:-1.8,bal:1,lamp:1},{w:5.6,l:5.6,f:3,d:1,rh:7,stone:1},{w:7.4,l:6.2,f:1,d:1,rh:6.4,dx:1.4,out:0,stone:1,lamp:1},{w:9.4,l:7.4,f:3,d:1,rh:5,dx:2,lid:'flat'}];

/* =============== DESIGNS =============== */
export let TOW=[],NEED=[],HV=[],D={};
export const designs=()=>{
 TOW=[{h:7.5,dn:24,sp:19,seed:3,jet:[21,26.8,1.8]},{h:7.5,dn:20,sp:24,seed:4,n:8,st:S3},{h:6,dn:22,sp:17,seed:6,jet:[21.5,27.3,1.6]},{h:6,dn:28,sp:20,seed:9,n:8}].map(o=>Object.assign(design(()=>tower(o),75,1600),{o}));
 NEED=[{r:3.4,dn:16,sp:14,seed:11},{r:4.4,dn:25,sp:19,seed:12,top:12},{r:2.7,dn:11,sp:11,seed:14,top:6}].map(o=>Object.assign(design(()=>needle(o),70,1600),{o}));
 HV=HOMES.map((o,i)=>{o.seed=i+5;return Object.assign(design(()=>house(o),58,1400),{o})});
 D.walk75=design(()=>walk(7.5,3.4),90,900);D.walk6=design(()=>walk(6,3.4),90,900);D.walk75u=design(()=>walk(7.5,3.4,true),90,900);D.walk6u=design(()=>walk(6,3.4,true),90,900);
 D.fl75=design(()=>flight(13,7.95,1.5),70,500);D.fl6=design(()=>flight(10.4,7.95,1.5),70,500);
 D.land=design(()=>{deck(1.9,1.9,0,0,0);for(const s of[-1,1])beam(V(s*.7,-1.8,-.9),V(s*.7,-.15,.7),.18,W1)},70,400);
 /* a bridge of ropes, two metres of it along z */
 D.rope=design(()=>{if(LO.on)deck(2.3,2,0);else{soft(()=>deck(1.9,2.02,-.05,0,0,0,DK1,.02));for(let i=0;i<5;i++){const b=(i*7%5)*.05;put(new T.BoxGeometry(2.36+b,.07,.33),[DK2,DK1,'#705640'][i%3],K.wood,M4(0,-.035,(i+.5)*.4-1))}}
  for(const s of[-1,1]){const X=s*1.2;for(const y of[1.1,-.06])rod(V(X,y,-1.02),V(X,y,1.02),y>0?.055:.07,ROPE,0,LO.on?3:5);fine(()=>{rod(V(X,.55,-1.02),V(X,.55,1.02),.03,ROPE,0,4);for(const z of[-.5,.5])rod(V(X,-.06,z),V(X,1.1,z),.03,ROPE,0,4)})}},75,700);
 D.post=design(()=>{for(const s of[-1,1]){box(W1,K.wood,s*1.34,.7,0,.32,2.6,.32);fine(()=>{box(STEEL,Q.iron,s*1.34,1.35,0,.38,.16,.38);put(new T.ConeGeometry(.24,.3,4,1).rotateY(PI/4),W2,K.wood,M4(s*1.34,2.14,0));put(new T.TorusGeometry(.2,.06,4,8).rotateX(PI/2),ROPE,0,M4(s*1.34,1.08,0))})}},80,500);
 /* a wooden street on chains, four metres of it. Rails at both sides */
 D.way=design(()=>{deck(4.2,4.02,0);for(const s of[-1,1]){box(W1,K.wood,s*1.95,-.34,0,.3,.42,4.02)}fine(()=>{for(const z of[-1.5,0,1.5])box(W2,K.wood,0,-.28,z,4.1,.2,.24);for(const s of[-1,1])box(STEEL,Q.iron,s*2.0,.012,0,.16,.03,4.02)});for(const s of[-1,1])at(s*2.02,0,0,PI/2,()=>rail(4.02))},80,800);
 D.hang=design(()=>{for(const s of[-1,1])box(STEEL,Q.iron,s*2.2,-.2,0,.3,.7,.5);box(W1,K.wood,0,-.62,0,5,.36,.4)},80,500);
 /* railings: posts of wood, a rail, thin iron bars. 2.4 metres along x */
 D.rail=design(()=>rail(2.4),75,520);
 D.chain=design(()=>links(6,.10,10),26,500);D.big=design(()=>links(9,.27,8),60,1000);D.cable=design(()=>rod(V(0,0,0),V(0,-6,0),.045,ROPE,0,LO.on?3:5),80,260);
 for(const k of['chain','big','cable'])D[k].air=k!=='big';
 D.lamp=design(()=>{links(1.6,.05,LO.on?2:6);lantern(0,-1.6,0,1.35);glowAt(0,-2.2,0,11)},70,500);D.lamp.air=true;
 /* an iron cage with something in it, or nobody */D.cage=design(()=>{const r=1.15,h=2.7;links(3,.07,LO.on?4:8);at(0,-3,0,0,()=>{put(flat(new T.ConeGeometry(r*1.05,.8,8,1,true)),'#3f3a3a',Q.iron,M4(0,-.4,0));for(const y of[-.8,-2.1,-.8-h])put(new T.TorusGeometry(r,.06,4,LO.on?8:16).rotateX(PI/2),'#4a3e38',Q.iron,M4(0,y,0));for(let i=0;i<(LO.on?6:12);i++){const a=i/(LO.on?6:12)*TAU;rod(V(sin(a)*r,-.8,cos(a)*r),V(sin(a)*r,-.8-h,cos(a)*r),.035,'#4a3e38')}put(new T.CylinderGeometry(r,r,.12,8),W1,K.wood,M4(0,-.8-h,0))})},70,500);
 D.bowl=design(()=>{for(let i=0;i<3;i++){const a=i*2.1;rod(V(0,0,0),V(sin(a)*.7,-2.4,cos(a)*.7),.03)}put(lathe([[0,-.55],[.5,-.45],[.78,-.1],[.85,.12],[.72,.1],[.4,-.2],[0,-.25]],LO.on?6:12),'#4a3e38',Q.iron,M4(0,-2.5,0));put(new T.ConeGeometry(.42,.9,6),'#ff9a30',K.glow,M4(0,-2.1,0));put(new T.ConeGeometry(.24,1.1,5),'#ffd27a',K.glow,M4(.1,-2.0,.1));glowAt(0,-2.2,0,13,'#ff9a3a',1.1)},70,420);D.bowl.air=true;
 D.stuff=[design(()=>{barrel(0,0,0);barrel(.9,0,.2,.9);crate(.3,0,1,.9,.4)},60,140,{lo:null}),design(()=>{crate(0,0,0,1,.1);crate(1,0,.1,.9,-.2);crate(.4,.72,0,.8,.5);sack(-.9,0,.2)},60,140,{lo:null}),design(()=>{sack(0,0,0);sack(.6,0,.2,.9);barrel(1.3,0,0,.9);coil(.4,0,-.9)},60,140,{lo:null}),design(()=>{coil(0,0,0,1.3);coil(.2,.26,.1,1.1);crate(1.2,0,0,1)},60,140,{lo:null})]};
/* a coil of rope on the floor */
export const coil=(x,y,z,s=1)=>{for(let i=0;i<3;i++)put(new T.TorusGeometry((.42-i*.02)*s,.085*s,5,14).rotateX(PI/2),ROPE,0,M4(x,y+(.085+i*.15)*s,z))};
const rail=l=>{const n=Math.max(1,Math.round(l/1.25));box(W1,K.wood,0,1.08,0,l,.13,.17);box(W1,K.wood,0,.2,0,l,.1,.12);for(let i=0;i<n;i++)box(W2,K.wood,((i+.5)/n-.5)*l,.56,0,.16,1.14,.16);fine(()=>{const m=Math.round(l/.26);for(let i=0;i<m;i++)put(new T.BoxGeometry(.035,.86,.035),STEEL,0,M4(((i+.5)/m-.5)*l,.62,0))})};

/* =============== PUTTING IT UP =============== */
/* chains from this height up into the rock */
export const hangUp=(x,y,z,big=false,top=null)=>{const v=big?D.big:D.chain,l=big?9:6,t=(top??roofY(x,z)??y+80)+1.5,n=Math.ceil((t-y)/l);for(let i=0;i<n;i++)set(v,x,y+(i+1)*l,z,(i%2)*PI/2*0)};
const cordUp=(x,y,z)=>{const t=(roofY(x,z)??y+60)+1,n=Math.ceil((t-y)/18);for(let i=0;i<n;i++)set(D.cable,x,y+(i+1)*18,z,0,[1,3,1])};
/* a row of railing from a to b. skip: gaps, as [x, z, half width] */
export const fence=(x0,z0,x1,z1,y,gaps=[])=>{const L=hypot(x1-x0,z1-z0),n=max(1,Math.round(L/2.4)),k=L/n/2.4,ry=atan2(-(z1-z0),x1-x0);/* whole pieces, but shorter ones next to a gap */let run=null;const m=Math.round(L/.3),free=t=>{const x=mix(x0,x1,t),z=mix(z0,z1,t);return!gaps.some(g=>hypot(g[0]-x,g[1]-z)<g[2]+.16)};
 const lay=(a,b)=>{const l=(b-a)*L;if(l<.5)return;const q=max(1,Math.round(l/2.4));for(let i=0;i<q;i++){const t=mix(a,b,(i+.5)/q);set(D.rail,mix(x0,x1,t),y,mix(z0,z1,t),ry,[l/q/2.4,1,1])}};
 for(let i=0;i<=m;i++){const ok=i<m&&free((i+.5)/m);if(ok&&run===null)run=i/m;if(!ok&&run!==null){lay(run,i/m);run=null}}};
const edge=(p,d=.14)=>{const g=gapsOf(p),E=[];if(p.r){const n=p.r>20?30:p.r>9?12:10;for(let i=0;i<n;i++)E.push([p.x+sin(i/n*TAU)*(p.r-d),p.z+cos(i/n*TAU)*(p.r-d)])}else for(const[a,b]of[[-1,1],[1,1],[1,-1],[-1,-1]])E.push(outof(p,a*(p.hx-d),b*(p.hz-d)));return[E,g]};
export const railings=()=>{for(const p of PLATS){if(p.id==='cav'||p.id==='yard')continue;const[E,g]=edge(p);if(p.id==='mk')g.push(...[[p.x-p.hx,p.z,999]]);if(p.id==='sq')g.push([LIFT.x,LIFT.z+2.6,0]);E.forEach((a,i)=>{const b=E[(i+1)%E.length];if(p.id==='mk'){/* the rock is its other side */if(a[0]<p.x&&b[0]<p.x)return;fence(...a,...b,p.y,g.slice(0,-1));return}if(p.pier&&a[0]<p.x-p.hx+1&&b[0]<p.x-p.hx+1)return;if(p.pier&&a[0]>p.x+p.hx-1&&b[0]>p.x+p.hx-1&&p.id==='p3')return;/* the gliders leap off there */fence(...a,...b,p.y,g)})}};
export const bridges=()=>{for(const w of WAYS){const ry=atan2(w.dx,w.dz);if(w.kind==='rope'){const n=Math.round(w.L/2);for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,y0=wayY(w,t0),y1=wayY(w,t1),l=w.L/n,s=hypot(l,y1-y0),t=(t0+t1)/2;set(D.rope,mix(w.x0,w.x1,t),(y0+y1)/2,mix(w.z0,w.z1,t),ry,[1,1,s/2*1.01],-atan2(y1-y0,l))}for(const[x,z,y]of[[w.x0,w.z0,w.y0],[w.x1,w.z1,w.y1]])set(D.post,x,y,z,ry);
   /* lanterns on the way */const m=Math.floor(w.L/17);for(let i=1;i<=m;i++){const t=i/(m+1),s=i%2?1:-1,x=mix(w.x0,w.x1,t)+w.dz*s*1.2,z=mix(w.z0,w.z1,t)-w.dx*s*1.2;set(D.lamp,x,wayY(w,t)+.0,z,0,.9)}}
  else{const n=max(1,Math.round(w.L/4)),l=w.L/n;if(w.L<2)continue;for(let i=0;i<n;i++){const t=(i+.5)/n,y0=wayY(w,i/n),y1=wayY(w,(i+1)/n);set(D.way,mix(w.x0,w.x1,t),(y0+y1)/2,mix(w.z0,w.z1,t),ry,[1,1,hypot(l,y1-y0)/4],-atan2(y1-y0,l))}
   const m=max(1,Math.round(w.L/13));for(let i=0;i<m;i++){const t=(i+.5)/m,x=mix(w.x0,w.x1,t),z=mix(w.z0,w.z1,t),y=wayY(w,t);set(D.hang,x,y,z,ry);for(const s of[-1,1]){const X=x+w.dz*s*2.3,Z=z-w.dx*s*2.3;hangUp(X,y-.4,Z);if((i+(s>0))%2)set(D.lamp,X-w.dz*s*.12,y+5,Z+w.dx*s*.12)}}}}};
/* the walks, with the towers in their middle */
export const towers=()=>{const kind={t1:0,t3:3,t4:1,t5:2,t6:0,t7:2,v1:3};for(const p of PLATS){if(!p.in)continue;const base=p.up?AT[p.id.slice(0,-1)]:p;if(!p.up)set(TOW[kind[p.id]],p.x,p.y,p.z,p.ry);set(p.up?p.in>7?D.walk75u:D.walk6u:p.in>7?D.walk75:D.walk6,p.x,p.y,p.z,p.ry);
  if(p.up){/* stairs up to it: two flights along two sides, with a landing at the corner. 16 metres in all */const h=p.in,l=h>7?13:10.4,F=h>7?D.fl75:D.fl6,b=base;const st=(a,y,x0)=>{const A=b.ry+a,c=cos(A),s=sin(A),u=x0,v=h+.95;set(F,b.x+u*c+v*s,b.y+y,b.z-u*s+v*c,A)};/* the first ends at the landing, the second begins there */st(PI,0,h+.05-l/2);st(PI*1.5,8.0,l/2-h-.05);const A=b.ry+PI,c=cos(A),s=sin(A),u=h+.95,v=h+.95;set(D.land,b.x+u*c+v*s,b.y+7.98,b.z-u*s+v*c,A)}}
};
/* planks for everything that is no walk */
export const floors=()=>{for(const p of PLATS){if(!p.wood||p.r)continue;both(()=>at(p.x,p.y,p.z,p.ry,()=>{const n=max(1,Math.round(p.hz/18));for(let i=0;i<n;i++)deck(p.hx*2,p.hz*2/n,0,0,((i+.5)/n-.5)*p.hz*2,0,i%2?DK1:DK2);for(const s of[-1,1]){box(W1,K.wood,s*(p.hx-.2),-.42,0,.4,.6,p.hz*2);if(!p.pier)box(W1,K.wood,0,-.42,s*(p.hz-.2),p.hx*2,.6,.4)}fine(()=>{for(let z=-p.hz+1.6;z<p.hz;z+=3.2)box(W2,K.wood,0,-.4,z,p.hx*2-.2,.44,.34);for(const s of[-1,1])box(STEEL,Q.iron,s*(p.hx-.5),.015,0,.3,.03,p.hz*2);for(const s of[-1,1])for(let z=-p.hz+1;z<p.hz;z+=4)box(STEEL,Q.iron,s*p.hx,-.3,z,.1,.7,.5)})}),110)}
 /* the chains that hold them */for(const p of PLATS){if(!p.wood||p.r||p.pier||p.long)continue;const big=p.id==='arr';for(const a of[-1,1])for(const b of[-1,1]){const[x,z]=outof(p,a*(p.hx-.55),b*(p.hz-.75));hangUp(x,p.y-.3,z,big);set(D.lamp,x-a*.0,p.y+4.6,z,0,1.1)}}};

/* the square: planks that run round, bands of iron, two giant chains that come down from the winches, and a well with stairs in its middle */
export const square=()=>{const p=AT.sq,n=30;both(()=>at(p.x,p.y,p.z,0,()=>{disc(p.well,11,n,0,DK2,.3);disc(11,19,n,0,DK1,.3);disc(19,p.r,n,0,DK2,.3);for(const r of[11,19,p.r-.25]){const q=LO.on?20:60;put(new T.TorusGeometry(r,.16,4,q).rotateX(PI/2).scale(1,.35,1),STEEL,Q.iron,M4(0,.0,0))}
   for(let i=0;i<10;i++){const a=i/10*TAU+.2;beam(V(sin(a)*p.well,-.6,cos(a)*p.well),V(sin(a)*(p.r-.4),-.6,cos(a)*(p.r-.4)),.5,W1,K.wood,.7)}put(new T.TorusGeometry(p.r-.3,.34,5,LO.on?30:60).rotateX(PI/2),W1,K.wood,M4(0,-.5,0));put(new T.TorusGeometry(15,.3,5,LO.on?20:40).rotateX(PI/2),W1,K.wood,M4(0,-.75,0));
   /* the anchors of the giant chains */for(const s of[-1,1])at(s*11.5,0,0,0,()=>{cyl(STEEL,Q.iron,0,.25,0,2.6,2.9,.5,LO.on?8:16);box('#5a4a42',Q.iron,0,1.5,0,1.1,2.6,2.4);put(new T.CylinderGeometry(.5,.5,3.2,LO.on?6:12).rotateX(PI/2),STEEL,Q.iron,M4(0,2.4,0));fine(()=>{for(let i=0;i<8;i++){const a=i/8*TAU;put(new T.SphereGeometry(.2,6,4),'#6a5a50',Q.iron,M4(sin(a)*2.2,.52,cos(a)*2.2))}})})}),150);
 for(const s of[-1,1])both(()=>at(p.x+s*11.5,0,p.z,0,()=>{const n=22,h=(HUB.floor+15-1.2)/n;for(let i=0;i<n;i++)put(link(1.15,h/2+.50,.42),'#5a4a42',Q.iron,M4(0,1.9+(i+.5)*h,0,[1,1,1],[0,i%2?PI/2:0,0]))}),140);
 /* the railing of the well, open on one side */const q=10;for(let i=0;i<q;i++){if(i===q-1)continue;const a=(i+.5)/q*TAU,b=(i-.0)/q*TAU,c=(i+1)/q*TAU,r=p.well+.15;fence(p.x+sin(b)*r,p.z+cos(b)*r,p.x+sin(c)*r,p.z+cos(c)*r,0)}
 /* the stairs: one turn of them, hung on a pole, stacked one under the other */
 const turn=gap=>design(()=>{const n=20,r0=.45,r1=3.7;put(new T.CylinderGeometry(r0,r0,6,LO.on?6:12),'#5a4a42',Q.iron,M4(0,-3,0));for(let i=0;i<(LO.on?10:n);i++){const m=LO.on?10:n,a=-(i+.5)/m*TAU,g=new T.CylinderGeometry(r1,r1,.14,1,1,false,-PI/m*1.06,TAU/m*1.06);const s=(LO.on?1:1);const sh=new T.Shape();const w=TAU/m*.54;sh.moveTo(-sin(w)*r0,cos(w)*r0);sh.lineTo(-sin(w)*r1,cos(w)*r1);sh.lineTo(sin(w)*r1,cos(w)*r1);sh.lineTo(sin(w)*r0,cos(w)*r0);put(new T.ExtrudeGeometry(sh,{depth:.14,bevelEnabled:false}).rotateX(-PI/2).rotateY(PI),i%2?DK1:DK2,K.wood,M4(0,-(i+1)*6/m-.14,0,[1,1,1],[0,a,0]))}
  const rl=(y)=>{const P=[];for(let i=0;i<=12;i++){const a=-i/12*TAU;P.push(V(sin(a+PI*0)*r1,y-i/12*6,cos(a)*r1))}for(let i=0;i<12;i++)if(gap===undefined||i<gap||i>gap+1)rod(P[i],P[i+1],.055,W2,K.wood,LO.on?3:5)};rl(1.0);rl(-.25);fine(()=>{for(let i=0;i<12;i++){if(i===gap||i===gap+1)continue;const a=-(i+.5)/12*TAU;rod(V(sin(a)*r1,-(i+.5)/12*6-.2,cos(a)*r1),V(sin(a)*r1,-(i+.5)/12*6+1,cos(a)*r1),.045,W1,K.wood,5)}})},75,520);
 const TN=turn(),TG=turn(5),TT=turn(0);/* one steps in at the top, and the fifth turn lets one out under the square */for(let i=0;i<9;i++)set(i===4?TG:i?TN:TT,p.x,-i*6,p.z,0);
 both(()=>{for(const[a0,a1,y]of[[-.64,.03,-.02],[-PI-.5,-PI+.5,-27.02]])for(let i=0;i<4;i++){const a=mix(a0,a1,(i+.5)/4);box(i%2?DK1:DK2,K.wood,p.x+sin(a)*3.92,y-.08,p.z+cos(a)*3.92,(a1-a0)/4*4.5,.16,.95,a)}},60);
 /* the landings below */for(const id of['mid','low']){const k=AT[id];both(()=>at(k.x,k.y,k.z,0,()=>{const n=LO.on?10:20;disc(k.well??.5,k.r,n,0,DK2,.26);put(new T.TorusGeometry(k.r-.2,.24,5,n*2).rotateX(PI/2),W1,K.wood,M4(0,-.4,0));for(let i=0;i<6;i++){const a=i/6*TAU;beam(V(sin(a)*(k.well??.5),-.5,cos(a)*(k.well??.5)),V(sin(a)*(k.r-.3),-.5,cos(a)*(k.r-.3)),.3,W1);}if(id==='low'){/* the lantern: as large as a house, and the last light before the storm */const b=-3.2;for(let i=0;i<8;i++){const a=i/8*TAU;rod(V(sin(a)*3.4,-.4,cos(a)*3.4),V(sin(a)*3.0,b-5.4,cos(a)*3.0),.16);rod(V(sin(a)*3.0,b-5.4,cos(a)*3.0),V(0,b-8.6,0),.14)}put(flat(new T.CylinderGeometry(2.9,2.5,4.8,8)),'#ffb347',K.glow,M4(0,b-2.6,0));put(flat(new T.ConeGeometry(4.2,2.2,8)),'#4a3e38',Q.iron,M4(0,b+1.1,0));put(flat(new T.ConeGeometry(2.9,3.2,8).rotateX(PI)),'#4a3e38',Q.iron,M4(0,b-6.9,0))}}),100)}
 for(let i=0;i<6;i++){const a=i/6*TAU+.25,k=AT.low;for(let j=0;j<4;j++)set(D.chain,k.x+sin(a)*(k.r-.4),k.y+6.3*(j+1)+1.6,k.z+cos(a)*(k.r-.4),0,[1,1.08,1]);if(i%2)set(D.lamp,k.x+sin(a)*(k.r-.4),k.y+4,k.z+cos(a)*(k.r-.4))}
 for(let i=0;i<6;i++){const a=i/6*TAU+.5,k=AT.mid;for(let j=0;j<5;j++)set(D.chain,k.x+sin(a)*(k.r-.4),k.y+5.3*(j+1)-.2,k.z+cos(a)*(k.r-.4),0,[1,.9,1]);if(i%2)set(D.lamp,k.x+sin(a)*(k.r-.4),k.y+4,k.z+cos(a)*(k.r-.4))}
 shine(0,-58,-30,60,'#ffb347',1.2,false);
 /* lamps and chains round the square */for(let i=0;i<10;i++){const a=i/10*TAU+.31,x=p.x+sin(a)*(p.r-.5),z=p.z+cos(a)*(p.r-.5);hangUp(x,-.3,z);if(i%2)set(D.lamp,x-sin(a)*.3,5,z-cos(a)*.3,0,1.2);else set(D.bowl,x-sin(a)*.9,5.4,z-cos(a)*.9)}};

/* =============== HOUSES, AND THE CROWD OF TOWERS =============== */
/* a house with its door at x, z on the height y, looking along ry. Its chain goes up to the rock */
export const USED=[];
export const home=(i,x,y,z,ry,o={})=>{const v=HV[i],q=v.o,d=q.l/2+(o.out??1.7),X=x-sin(ry)*d,Z=z-cos(ry)*d;set(v,X,y,Z,ry);USED.push([X,Z,max(q.w,q.l)/2+1.6,y]);if(o.chain!==0)hangUp(X,y+q.f*2.9+8.6,Z);return[X,Z]};
const tight=(x,z,r,y,h=30)=>USED.some(u=>hypot(u[0]-x,u[1]-z)<u[2]+r&&abs(u[3]-y)<h);
export const houses=()=>{const sq=AT.sq,G=gapsOf(sq);
 /* round the square, in the gaps between the bridges, with their doors to it */
 for(const[a,i]of[[16,4],[49,0],[101,3],[133,2],[167,1],[200,0],[-162,4],[-50,2],[-26,5]]){const A=a*PI/180,x=sq.x+sin(A)*(sq.r+.15),z=sq.z+cos(A)*(sq.r+.15);if(G.some(g=>hypot(g[0]-x,g[1]-z)<6.2)||USED.some(u=>hypot(u[0]-x,u[1]-z)<7.5))continue;home(i,x,0,z,A+PI,{out:1.75});DOORS.push([x,z])}
 /* undertown: a house or two on every platform down there */
 for(const[id,l]of Object.entries({u1:[[0,-1,2],[1,0,1]],u2:[[0,-1,0],[-1,0,4]],u3:[[0,-1,3],[1,0,0]],u4:[[0,-1,5],[-1,0,1]]})){const p=AT[id];for(const[a,b,i]of l){const[x,z]=outof(p,a*(p.hx+.1),b*(p.hz+.1));home(i,x,p.y,z,p.ry+atan2(-a,-b),{chain:0});DOORS.push([x,z,p.y]);const v=HV[i].o,X=x-sin(p.ry+atan2(-a,-b))*(v.l/2+1.7),Z=z-cos(p.ry+atan2(-a,-b))*(v.l/2+1.7);hangUp(X,p.y+v.f*2.9+8.6,Z)}}
 {const p=AT.loft,[x,z]=outof(p,0,-p.hz-.1);home(1,x,p.y,z,p.ry);DOORS.push([x,z,p.y])}
};
export const DOORS=[];
/* hundreds of them, all round. Nobody walks there, but whoever glides may land on their roofs */
export const crowd=()=>{let n=0;const put1=(r0,r1,N,far)=>{for(let i=0,k=0;i<N*30&&k<N;i++){const a=rnd()*TAU,r=mix(r0,r1,Math.sqrt(rnd())),x=HUB.x+sin(a)*r,z=HUB.z+cos(a)*r,y=rr(-26,26);if(r>edgeR(a)-9)continue;const t=rnd();
   /* the rock of the market, and the docks */if(abs(x-WALL.x)<WALL.rx+7&&abs(z-WALL.z)<WALL.rz+6||x>140&&z>-150&&z<30||hypot(x-AT.arr.x,z-AT.arr.z)<30)continue;
   const q=t<.16?8.6:t<.56?5.6:6.4;if(tight(x,z,q,y)||!clear(x,z,q+2.2,y-50,t<.56?200:y+40)||!clear(x,z,q+2.2,-1,8))continue;if(t<.56&&PLATS.some(p=>p.id==='sq'&&hypot(x-p.x,z-p.z)<p.r+12))continue;
   k++;n++;const ry=Math.floor(rnd()*8)*PI/8;if(t<.16){set(TOW[rnd()*4|0],x,y,z,ry);USED.push([x,z,q,0]);USED.at(-1)[3]=y}else if(t<.56){set(NEED[rnd()*3|0],x,y,z,ry,rr(.9,1.25));USED.push([x,z,q,y])}else{const j=rnd()*HV.length|0;set(HV[j],x,y,z,ry);hangUp(x,y+HV[j].o.f*2.9+8.6,z);USED.push([x,z,q,y])}}};
 put1(36,105,46);put1(95,235,150);return n};
/* cages, lamps and ropes that hang about in the air */
export const loose=()=>{for(let i=0,n=0;i<600&&n<30;i++){const a=rnd()*TAU,r=rr(34,125),x=HUB.x+sin(a)*r,z=HUB.z+cos(a)*r,y=rr(-24,10);if(roofY(x,z)===null||!clear(x,z,3.4)||tight(x,z,2.5,y,40)||x<-95)continue;n++;if(n%3===0){set(D.cage,x,y,z,a);cordUp(x,y,z)}else if(n%3===1){set(D.lamp,x,y,z,0,2.0);cordUp(x,y,z)}else{set(D.bowl,x,y,z,0,1.3);cordUp(x,y,z)}USED.push([x,z,1.5,y])}};
