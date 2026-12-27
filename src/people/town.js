/* The people of the first town: who they are, where they stand and why, and where they walk.
   The ways through the streets are found by tools/people/routes.mjs from STILL and TRIPS, and kept in routes.js. Run it again after a change here.
   Those on the great trees, the root bridges, the harbour and at the lake follow ways given right here */
import {PI,sin,cos,hypot,atan2,mix} from '../world/palette.js';
import {PZ,TAU,TREES,FH,SW,BRG,H} from '../world/land.js';
import {HB} from '../world/landmarks.js';
import {HY} from '../world/library.js';
import {ISLE,LEDGE,VILLAGE,GROVE} from '../world/wild.js';
import {DOCKS,STONES,stoneY} from '../forest/lake.js';
import {BENCH,VIEWS,seatOf,quiet} from '../world/benches.js';
import {ground} from '../world/walk.js';
import {folk} from './life.js';
import {ROLE,anyone,child,rnd,pick} from './roles.js';
import {ROUTES,AT,SEATS} from './routes.js';

/* when they are out: 1 day, 2 dusk, 4 night */
const DAY=1,EVE=2,NIGHT=4,LATE=6,LIGHT=3,ALL=7;

/* ---- those who stay in one place: x, z, the way they face, the rest. lvl: how high, for those who are not on the ground ---- */
export const STILL=[];const PEOPLE=[];
const stay=(x,z,a,o)=>{if(o.lvl==null&&o.exact==null)STILL.push([x,z]);PEOPLE.push({x,z,a,...o})};
const as=(sex,wear,[skin,hair,ca,cb,cc,legs='#4a3a30'],o)=>({sex,wear,skin,hair,ca,cb,cc,legs,...o});
const fair='#ffd0a4',tan='#e0a578',brown='#a8693f',dark='#7a4a30',rose='#f7c0a0';
const R=(deg,r,x=0,z=PZ)=>[x+sin(deg*PI/180)*r,z+cos(deg*PI/180)*r];
let circle=0;
/* some people standing together, turned to each other. turn: which way the first one stands, in degrees. topic: what they talk about, see lines.js */
const group=(x,z,turn,l,hours=ALL,topic='friends',more={})=>{const g=++circle,r=l.length>3?1.05:l.length>2?.85:.62;l.forEach((o,i)=>{const a=turn*PI/180+i*TAU/l.length;stay(x+sin(a)*r,z+cos(a)*r,a+PI,{job:'talk',group:g,topic,hours,...o,...more})})};
const friends=(x,z,turn,n,hours,topic,more)=>group(x,z,turn,Array.from({length:n},()=>anyone(rnd()<.25?{load:'bag'}:{})),hours,topic,more);
/* two or three women with the latest news */
const ladies=(x,z,turn,n,hours,more)=>group(x,z,turn,Array.from({length:n},(_,i)=>({...(i===2?ROLE.lady():anyone({sex:'w',load:i?undefined:pick([undefined,'basket','bag'])})),tells:i===2?'idleU':i?'gossip':undefined,quiet:i===2?'idleU':'hips'})).map((o,i)=>o.wear.includes('basket')||o.wear.includes('bag')?{...o,tells:o.wear.includes('basket')?'idleB':'talk',quiet:o.wear.includes('basket')?'idleB':'idle'}:o),hours,'ladies',more);
/* sitting on bench i. s: left or right half. With both taken, they talk */
const sit=(i,s,o,hours=ALL)=>{const b=BENCH[i],[x,z,y]=seatOf(b,s);stay(x,z,b.a,{does:'sit',sat:true,fixed:true,exact:y,hours,...o})};
const pair=(i,a,b,topic='friends',hours=ALL)=>{const g=++circle;sit(i,-1,{...a,job:'talk',group:g,topic},hours);sit(i,1,{...b,job:'talk',group:g,topic},hours)};
const seated=o=>{const p=anyone(o);return{...p,greet:null}};

/* ---- the market square: stall keepers behind their counters, which stand on a step ---- */
const keeper=(deg,o)=>{const[x,z]=R(deg,14.5);stay(x,z,(deg+180)*PI/180,{lift:.34,fixed:true,hours:LIGHT,say:'fruit',temper:'jolly',greet:null,does:'offer',...o})};
keeper(30,as('m',['hairB','bare','apron','tash'],[brown,'#1c1614','#7a8fb0','#8a5a34','#f0e2c4'],{face:1}));
keeper(60,as('w',['hairA','bare','skirt','vest','apron'],[fair,'#a8542a','#c8503a','#8a2f3a','#fff0d8'],{does:'talk',face:4,t:3,say:'yarn'}));
keeper(-30,as('m',['hairD','bare','apron','beard','tash'],[rose,'#e6e2da','#5f7a4a','#8a5a34','#d9c49a'],{does:'idle',face:3,stout:1.12}));
keeper(-60,as('w',['hairD','scarfHead','bare','skirt','apron'],[tan,'#d8d4cc','#7a5a8a','#3f6a7a','#e0b04a'],{face:7,t:1.5,say:'tea'}));
keeper(120,as('w',['hairB','bare','skirt','vest'],[dark,'#231a1a','#f0c060','#2f6a8a','#fff4e0'],{does:'hips',face:5}));
keeper(150,as('m',['hairA','straw','bare','vest'],[fair,'#5a3218','#e8d8b4','#7a3a2a','#c23a2e'],{face:0,t:4}));
keeper(-120,as('m',['hairC','cap','bare','apron'],[tan,'#3a2416','#c8503a','#6a4a34','#fff0d8'],{does:'idle',face:2,t:2,say:'soap'}));
keeper(-150,as('w',['hairC','bare','skirt','apron'],[rose,'#e0a040','#6fa04a','#8a5a34','#fff4e0'],{does:'hips',face:6,t:5,say:'sweets'}));
/* customers in front of them, bent over the goods */
for(const[d,o]of[[33,{does:'browse'}],[-57,{load:'bag',does:'idle'}],[118,{load:'basket'}],[-27,{does:'browse'}],[153,{does:'browse',old:true}]]){const[x,z]=R(d,11.5);stay(x,z,d*PI/180,{...anyone(o),does:o.does,say:'shop',hours:LIGHT})}
group(...R(8,9.6),20,[as('m',['hairA','sleeve','vest'],[fair,'#6a3a1c','#f3e2c0','#2f7a4a','#c23a2e'],{face:0,temper:'jolly'}),as('w',['hairC','bare','skirt'],[rose,'#e0a040','#3a8a8a','#c86a3a','#fff4e0'],{face:6,quiet:'hips'}),as('m',['hairC','cap','sleeve','satchel'],[tan,'#3a2416','#5a7fae','#3f7a3a','#d8b060'],{face:2,temper:'grumpy'})]);
ladies(...R(-62,8.2),70,3,LIGHT);
stay(...R(75,6.4),75*PI/180,as('m',['hairC','cap','sleeve','lute'],[fair,'#d8923a','#d8503a','#2f8a4a','#ffe0a0'],{does:'lute',face:2,greet:null,say:'song',temper:'jolly'}));
stay(...R(-12,11.8),40*PI/180,{...ROLE.sweep('w'),hours:LIGHT});
stay(...R(178,12.2),PI,{...ROLE.guard('m'),hours:ALL});
pair(8,seated({old:true,sex:'m'}),seated({old:true,sex:'m'}),'friends');sit(9,1,{...ROLE.scholar('w'),does:'sit',say:'scholar'},LIGHT);pair(10,seated({sex:'w'}),seated({sex:'w'}),'ladies');sit(11,-1,{...seated({load:'bag'}),say:'shop'},LIGHT);

/* ---- from the forest gate down Lantern street ---- */
stay(3.5,-7.4,-.7,{...ROLE.guard('m')});stay(-3.5,-7.4,.7,{...ROLE.guard('w'),hours:LIGHT});
group(-3.1,-14,80,[ROLE.travel('m','pack'),{...anyone({sex:'w'}),tells:'point'}],LIGHT,'travel');ladies(3,-47,10,2,LIGHT);friends(-3.1,-66,90,2);friends(-3.2,-90,45,4);
sit(0,-1,{...seated({old:true,sex:'m'}),say:'stroll'});pair(1,seated({sex:'w',old:false}),seated({sex:'m',old:false}),'lovers');sit(2,1,{...seated({load:'bag'}),say:'shop'},LIGHT);pair(3,seated({old:true}),seated({old:true}),'friends',LIGHT);
stay(3.4,-76,-1.4,{...ROLE.sweep('m'),hours:DAY});
/* at the doors of the inns, the bakeries and the fruit shops */
stay(-7.8,-86.4,PI/2,{...ROLE.inn('m'),lift:.37,fixed:true});stay(8.8,-223.6,-PI/2,{...ROLE.inn('w'),lift:.37,fixed:true});stay(-96.4,-123.4,PI,{...ROLE.inn('m'),hours:LATE,lift:.37,fixed:true});
stay(36.4,-123.6,PI,{...ROLE.baker('m'),hours:LIGHT,lift:.37,fixed:true});stay(-7.6,-178.4,PI/2,{...ROLE.baker('w'),hours:LIGHT,lift:.37,fixed:true});
stay(-29.8,-130.3,0,{lift:.37,fixed:true,...ROLE.vendor('w'),say:'fruit',hours:LIGHT});stay(62.2,-125.1,PI,{lift:.37,fixed:true,...ROLE.vendor('m'),say:'fruit',hours:LIGHT});
/* round the small squares, by the canal and in the upper town */
friends(-71.6,-124.6,30,3);ladies(71.8,-123.4,80,3,LIGHT);friends(143.8,-124,20,2,LIGHT,'trade');friends(-143.6,-131.6,0,3);ladies(-34,-125.7,70,2,LIGHT);friends(50,-125.8,40,2);
friends(-71.6,-246.4,15,4,LATE);friends(71.4,-254,70,3);ladies(84.8,-246.4,20,2);
friends(6.8,-245,60,2);friends(-3,-206,20,2,LIGHT);group(3.1,-300,75,[ROLE.scholar('m'),anyone({old:false}),{...ROLE.scholar('w')}].map(o=>({...o,tells:o.wear.includes('book')?'read':undefined,quiet:o.wear.includes('book')?'read':undefined})),LIGHT,'study');
sit(4,-1,{...seated({sex:'m'}),say:'stroll'},LIGHT);pair(6,{...ROLE.scholar('m'),does:'sit'},seated({old:false}),'study',LIGHT);
/* two with their lines in the canal, and two on the benches there */
sit(12,1,{...seated({old:true,sex:'m'}),say:'fish'},LIGHT);pair(13,seated({sex:'m',old:false}),seated({sex:'w',old:false}),'lovers',LATE);
stay(-111.5,-111.4,-PI/2,{...ROLE.fisher('m'),hours:LIGHT});stay(-111.5,-118.4,-PI/2,{...ROLE.fisher('w'),hours:DAY});
/* scholars before the great library, a fortune teller, gardeners */
stay(10.6,-284.4,-1.9,{...ROLE.scholar('w'),hours:LIGHT});stay(10.4,-296.2,-1.2,{...ROLE.scholar('m'),hours:LIGHT});stay(-83.6,-139.6,PI/2,{...ROLE.oracle(),hours:LATE});
stay(-5.2,-26.6,-PI/2,{...ROLE.garden('w'),hours:LIGHT});stay(5.3,-60.6,PI/2,{...ROLE.garden('m'),hours:DAY});stay(-5.2,-292,-PI/2,{...ROLE.garden('w'),hours:DAY});
/* ---- a song by the open-air theatre, and those who sit on its steps ---- */
stay(-52,-293.4,0,{...ROLE.bard('w')});
for(const d of[-44,43]){const[x,z]=R(d,5.3,-52,-293.4);stay(x,z,PI+d*PI/180,{...anyone(),does:'listen',say:'crowd',greet:null})}
export const TIERS=[];/* row, degrees. The tool looks up how high their seats are */
for(const[i,d]of[[0,-20],[0,-13],[0,22],[1,8],[1,15],[2,-34],[2,30],[3,-8]])TIERS.push([i,d]);
/* ---- the craftsmen ---- */
stay(143.95,-106.7,-PI/2,{...ROLE.smith(),lift:.37,fixed:true,hours:LIGHT});stay(143.95,-184.7,-PI/2,{...ROLE.smith(),lift:.37,fixed:true,hours:LIGHT});
stay(155.4,-150.6,-PI/2,{...ROLE.potter('w'),hours:LIGHT});stay(155.6,-66,-PI/2,{...ROLE.potter('m'),hours:LIGHT});friends(147.4,-143,30,2,LIGHT,'trade');

/* ---- the night market: all but a few stalls are kept, day and night. In front of them people look at the goods ---- */
const TRADE=['fruit','lamps','sweets','yarn','soap','tea','marbles','fruit'];
for(let i=0;i<8;i++)for(const s of[-1,1])for(const v of[0,1]){const n=i*4+(s>0?2:0)+v,x=s*(94+i*7);if(n%9===4)continue;const say=TRADE[(i*3+v*5+(s>0?4:0))%8],hours=n%11===6?LATE:ALL;
 stay(x+.3,v?-242.7:-257.3,v?PI:0,{...ROLE.vendor(),say,hours,fixed:true,lift:.3});
 if(n%4===1)stay(x-.5,v?-246.1:-253.9,v?0:PI,{...anyone(n%8===1?{}:{load:pick(['bag','basket'])}),say:'shop',hours,does:n%8===1?'browse':undefined})}
friends(112,-248.2,80,3,LATE);friends(-112,-251.6,35,2,LATE);ladies(-133,-248.8,10,3,LATE);stay(-90.6,-250,PI/2,{...ROLE.guard('m'),hours:ALL});stay(136,-250,-PI/2,{...ROLE.bard('m'),hours:LATE});

/* ---- the sky harbour. Passengers and sailors are in voyage.js ---- */
{const{x,z}=HB,lvl=HY,on=(u,v,a,o)=>stay(x+u,z+v,a,{lvl,...o});
 on(12.6,3.6,-PI/2-.5,{...ROLE.captain(),wear:[...ROLE.captain().wear,'book'],does:'read',say:'master'});on(-20.4,-3.4,-PI/2+.3,{...ROLE.guard('m')});
 /* those who came to see somebody off, or only to look at the ships */
 on(51.6,.9,-PI/2+.3,{...anyone({sex:'w',old:false}),does:'wave',say:'see',hours:LIGHT});on(51.9,-.4,-PI/2+.1,{...child(),does:'cheer',say:'kid',hours:LIGHT});
 on(16.4,-1.9,PI/2+.5,{...ROLE.lady(),say:'see',hours:LIGHT});
 friends(x+7.6,z+3.9,30,2,ALL,'sail',{lvl});
 group(x+34.6,z+25.6,20,[ROLE.travel('w','case'),anyone({sex:'m'})],LIGHT,'travel',{lvl});
 pair(14,{...ROLE.travel('w','pack')},{...ROLE.travel('m','pack')},'travel');sit(15,1,{...ROLE.travel('m','pack')});sit(16,-1,{...seated({old:true}),say:'see'},LIGHT);sit(17,1,{...ROLE.travel('w','pack')},LIGHT)}

/* ---- the great trees ---- */
const onTree=(t,k,a,...o)=>beside(t,k,quiet(t,k,a),...o),beside=(t,k,ang,r,o,turn=0)=>stay(t.x+cos(ang)*r,t.z+sin(ang)*r,PI/2-ang+turn,{lvl:t.y+FH[k],...o});
TREES.forEach((t,n)=>{
 for(const{k,i,a}of VIEWS.filter(v=>v.t===t)){if((i+n)%2)pair(i,seated({old:!!(k%2)}),seated({old:!!(k%2)}),i%2?'tree':'lovers',i%4?ALL:LIGHT);else{sit(i,1,{...seated(),say:'view'});/* leaning on the railing beside the bench */beside(t,k,a+.075,44.1,{...anyone(),does:'rail',say:'view'})}}
 const b=t.ba;onTree(t,0,b+1.15,44.1,{...anyone(),does:'rail',say:'view'});onTree(t,1,b+1.5,44.1,{...ROLE.pilgrim(),does:'pray',say:'pilgrim'});
 onTree(t,0,b+3.0,43.9,{...ROLE.garden(),hours:LIGHT});onTree(t,1,b+3.1,42.6,{...ROLE.sweep(),say:'tree',hours:LIGHT},1.4);
 const g=(k,d,f)=>{const a=quiet(t,k,b+d,.06);f(t.x+cos(a)*42.8,t.z+sin(a)*42.8,{lvl:t.y+FH[k]})};
 g(0,.62,(x,z,m)=>friends(x,z,40,2+(n===0),ALL,'tree',m));g(0,4.4,(x,z,m)=>ladies(x,z,10,2,LIGHT,m));g(1,2.4,(x,z,m)=>friends(x,z,80,2,ALL,'tree',m));
 if(n===0){g(1,5.0,(x,z,m)=>stay(x,z,0,{...m,...ROLE.bard('m')}));onTree(t,0,PI/2-.16,43.9,{...ROLE.guard('w')},PI)}});

/* ---- the root bridges: people lean on the rails half way ---- */
const ROOT=BRG.filter(b=>b.root),side=(b,t,s)=>{const[x,y,z]=b.at(t,s*2.0);return[x,z,atan2(b.nx*s,b.nz*s),{lvl:y+.06}]};
[[.5,1,'pair'],[.42,-1,'one'],[.55,-1,'pair'],[.5,-1,'one'],[.36,1,'song'],[.6,1,'pair']].forEach(([t,s,w],i)=>{const b=ROOT[i];if(!b)return;const[x,z,a,m]=side(b,t,s);
 if(w==='song')return stay(x,z,a+PI,{...m,...ROLE.bard('m')});
 stay(x,z,a,{...anyone({old:false}),...m,does:'rail',say:w==='pair'?'lovers':'view'});if(w==='pair'){const[x,z,a,m]=side(b,t+1.0/b.L,s);stay(x,z,a,{...anyone({old:false}),...m,does:'rail',say:'lovers'})}});

/* ---- the lake: fishers on the landing stages, neighbours in the village, a watcher on the long bridge ---- */
{const[a,b,c,d]=DOCKS,y=-14.8,o={exact:y,fixed:true};
 stay(b[0]+1.9,b[1]+b[2]+3.7,.2,{...ROLE.fisher('m'),...o,hours:LIGHT});stay(b[0]-1.7,b[1]+b[2]+3.8,-.3,{...ROLE.fisher('w'),...o,hours:DAY});stay(d[0]-2.7,d[1]+d[2]+1.9,-PI/2,{...ROLE.fisher('m'),...o,hours:LIGHT});stay(b[0]-1.0,b[1]+14,-PI/2,{...child(),...o,does:'point',say:'fish',hours:DAY});
 const{x,z}=VILLAGE;friends(x-30,z-11.4,30,2,ALL,'trade');ladies(x+4,z-11.6,60,3,LIGHT);stay(x-14,z-12,2.4,{...ROLE.lake('w'),load:'basket',does:'hips',say:'lake'});stay(x+34,z-11.5,PI/2,{...ROLE.sweep('w'),hours:DAY});
 const zs=STONES(),m=mix(...zs,.5);stay(2.85,m,PI/2,{...anyone(),does:'rail',say:'view',exact:stoneY(m)+.05});stay(-2.85,mix(...zs,.3),-PI/2,{...ROLE.lady(),does:'idleU',exact:stoneY(mix(...zs,.3))+.05});
 /* on the island, and at the overlook in the forest */
 stay(ISLE.x-1.2,ISLE.z-9,PI,{...ROLE.pilgrim('w'),does:'pray'});friends(LEDGE.x+3,LEDGE.z-6,20,2,LIGHT,'travel')}
/* the grove of portals: a keeper, and travellers who have just come through, or are about to */
stay(GROVE.x+16,GROVE.z-5,PI/2,{...ROLE.guard('m')});stay(GROVE.x+7.5,GROVE.z+6.5,-2.4,{...ROLE.scholar('m')});group(GROVE.x+13.5,GROVE.z+3.4,20,[ROLE.travel('m','pack'),ROLE.travel('w','case'),ROLE.travel('m','case')],LIGHT,'travel');

/* ---- those who walk: places they pass, x and z, round and round. A third thing in a place is what they do there: t seconds, a which way they look ---- */
export const TRIPS=[];const WALK=[];
/* o.who: a trade, or the made-up kind. o.with: somebody at their side */
const walk=(n,o,...pts)=>{TRIPS.push(pts);WALK.push([n,o])};
const M=[0,-116],G=[0,-6],buy=(deg)=>[...R(deg,11.3),{t:9,a:deg*PI/180,does:'browse',hours:LIGHT,say:'shop'}],stall=(x,up)=>[x,up?-246.4:-253.6,{t:8,a:up?0:PI,does:'browse',say:'shop'}],look=(x,z,a,t=6)=>[x,z,{t,a,does:'hips'}];
const shop={load:'bag'},cart={load:'basket'};
walk(3,{},G,M);walk(2,{with:'love'},[2,-3],[2,-96],[14,-122]);walk(1,{},[-2,-30],M,[-30,-128],[-78,-128]);walk(1,{load:'crate'},[0,-60],[9,-118]);
walk(1,cart,buy(-60),[-60,-128],[-78,-100]);walk(2,shop,buy(150),[0,-180],[0,-230]);walk(2,{},R(180,10),[0,-245]);
walk(1,{},R(60,9),[50,-128],[78,-100],[78,-64]);walk(2,{who:()=>ROLE.travel()},G,R(100,8.6),[100,-128],[150,-97]);walk(1,{load:'crate'},[150,-100],[110,-128],R(80,10));
walk(1,shop,R(-90,9),[-100,-128],[-150,-120]);walk(1,{},R(20,9),R(110,9),R(200,9),R(290,9));walk(2,cart,buy(330),buy(240),R(150,8.4),R(70,8.6));walk(2,shop,buy(30),R(120,8),buy(210));
walk(1,{},[-78,-70],[-20,-60],[60,-60]);walk(1,{},[20,-60],[140,-60],[150,-100]);walk(1,{},[-20,-60],[-140,-60],[-150,-100]);
walk(1,{},[-78,-160],[-78,-240],[-30,-250]);walk(1,{},[78,-150],[78,-240],[30,-250]);walk(2,shop,stall(94,1),stall(115,0),[150,-250],stall(129,1),stall(108,0));walk(2,shop,stall(-101,1),stall(-122,0),[-150,-250],stall(-136,1),stall(-115,0));walk(1,{},[10,-250],[70,-256],[78,-300]);walk(1,{},[-10,-250],[-70,-256],[-78,-300]);
walk(1,{},[0,-260],[0,-330]);walk(1,{},[0,-320],[60,-325],[120,-325]);walk(1,{},[0,-324],[-60,-325],[-120,-325]);walk(1,cart,[2,-264],[-2,-316]);
walk(1,{},[150,-140],[150,-190],[150,-128]);walk(1,{load:'crate'},[-150,-140],[-150,-190]);walk(1,{},[40,-128],[78,-160],[78,-190]);walk(1,{},[-40,-128],[-78,-190]);walk(1,{},[-3,-150],[3,-200],[0,-240]);
/* a guard on patrol, the letter carrier, ladies with parasols, a mother with her child, scholars on their way */
walk(1,{who:()=>ROLE.guard('m'),hours:ALL},[0,-20],M,[-78,-128],[-78,-250],[0,-250],[78,-250],[78,-128]);walk(1,{who:()=>ROLE.guard('w'),hours:ALL},[84,-250],[150,-250],[78,-200]);
walk(2,{who:()=>ROLE.courier(),pace:1.5},[-6.2,-86],[-60,-128],[-96,-125],[-78,-190],[0,-250],[30,-128]);walk(1,{who:()=>ROLE.lady(),with:'friend'},[0,-24],R(-20,9),[-78,-128],look(-108.4,-122,-PI/2));
walk(1,{with:'child'},[0,-40],R(20,9.4),[78,-126]);walk(1,{with:'child'},[0,-250],[-60,-256],[-78,-300]);walk(1,{who:()=>ROLE.scholar('m')},[8,-290],[0,-330],[60,-325]);
/* out on the lake road and to the grove, with a pack on their back */
walk(2,{who:()=>ROLE.travel(undefined,'pack')},[0,8],[0,60],[0,104]);walk(2,{who:()=>ROLE.pick()},[1,14],[-1,90]);walk(1,{who:()=>ROLE.pilgrim('m')},[0,30],[0,112]);

/* a way with heights, from a list of places: a point every two metres, each on the ground that is there */
const climb=(pts,y)=>{const o=[];pts.forEach((p,i)=>{const q=pts[i-1];if(q){const n=Math.ceil(hypot(p[0]-q[0],p[1]-q[1])/2);for(let k=1;k<n;k++){const x=mix(q[0],p[0],k/n),z=mix(q[1],p[1],k/n);y=ground(x,z,y);o.push([x,z,y])}}y=p[3]??ground(p[0],p[1],y);o.push([p[0],p[1],y,p[2]])});return o};
/* there and back again */
const back=w=>[...w,...w.slice(1,-1).reverse().map(p=>[p[0],p[1],p[2]])];
const arc=(t,r,a,b)=>{const n=Math.max(1,Math.ceil(Math.abs(b-a)*r/2.4));return Array.from({length:n+1},(_,i)=>{const q=a+(b-a)*i/n;return[t.x+cos(q)*r,t.z+sin(q)*r]})};
const party=(o,p)=>{const kid=o==='child',q=kid?child():anyone({sex:o==='love'?(p.sex==='m'?'w':'m'):'w',old:false});folk({...q,x:p.x,z:p.z,y:p.y,job:'beside',lead:p,side:kid?.6:.74,hours:p.hours,lvl:p.y,hold:p.hold,...(kid?{say:'kid'}:{})})};
const stroll=(way,n,make,o={})=>{for(let i=0;i<n;i++){const p=folk({job:'walk',pace:1+rnd()*.3,hours:ALL,...make(i),way,from:Math.floor(way.length*(i+rnd()*.5)/n)%way.length,...o});if(o.with)party(o.with,p)}};
const ring=(x,z,r,from,n)=>Array.from({length:n},(_,i)=>R(from-360*i/n,r,x,z));

export const settle=()=>{
 for(const o of PEOPLE)folk(o);
 TIERS.forEach(([i,d],k)=>{const[x,y,z]=SEATS[k]??[];if(x!==undefined)folk({...anyone(),greet:null,x,z,exact:y-.498,a:atan2(-52-x,-293.4-z),does:'sit',sat:true,fixed:true,say:'crowd'})});
 for(let i=0;i<3;i++)folk({...child(),job:'chase',pace:2.1+i*.02,hours:LIGHT,way:ring(0,PZ,6.6+i*.25,-20-i*22,18)});
 WALK.forEach(([n,o],k)=>{const w=ROUTES[k];if(!w)return;const way=[];for(let i=0;i<w.length;i+=2)way.push([w[i]/10,w[i+1]/10]);TRIPS[k].forEach((p,i)=>{if(p[2]&&AT[k])way[AT[k][i]][3]=p[2]});
  for(let i=0;i<n;i++){const p=folk({...(o.who?o.who():anyone(o)),does:undefined,job:'walk',pace:o.pace??(o.with?.95:1+rnd()*.35),hours:o.hours??(rnd()<.42?ALL:LIGHT),way,from:Math.floor(way.length*(i+rnd()*.6)/n)%way.length});if(p.words==='any'&&rnd()<.5)p.words='stroll';if(o.with)party(o.with,p)}});
 /* round the terraces, and up and down the ramps with whatever is needed up there */
 TREES.forEach((t,n)=>{const y=t.y+FH[0],Y=t.y+FH[1],q=arc(t,41.9,0,TAU).slice(0,-1),e0=t.a0+t.dir*SW[0],e1=t.a1+t.dir*SW[1],near=(a,b)=>b+atan2(sin(a-b),cos(a-b));
  stroll(q.map(p=>[p[0],p[1],y]),1,()=>anyone({load:n===1?'basket':undefined}));stroll(q.map(p=>[p[0],p[1],Y]).reverse(),1,()=>n?ROLE.pilgrim():ROLE.guard('m'));
  const up=[...arc(t,48.2,t.a0+t.dir*.03,e0+t.dir*.02),...arc(t,42.6,e0+t.dir*.04,near(t.a1,e0))];
  stroll(back(climb(up,t.y+.4)),2,i=>[()=>ROLE.travel(undefined,'pack'),()=>ROLE.courier(),()=>anyone({load:'basket'})][(i+n)%3]());
  const up1=[...arc(t,48.2,t.a1+t.dir*.03,e1+t.dir*.02),...arc(t,42.6,e1+t.dir*.04,e1+t.dir*.5)];
  stroll(back(climb(up1,y+.4)),1,()=>n===1?ROLE.pilgrim():anyone({load:'crate',sex:'m'}))});
 /* over the root bridges from tree to tree */
 ROOT.forEach((b,i)=>{const w=[];const A=b.at(.0),Z=b.at(1),c=(p,s)=>[p[0]-b.dx/b.L*3*s,p[2]-b.dz/b.L*3*s,p[1]],n=Math.ceil(b.L/3);w.push([...c(A,1),{t:5,does:'hips'}]);for(let k=0;k<=n;k++){const p=b.at(k/n,.9);w.push([p[0],p[2],p[1]+.06])}w.push([...c(Z,-1),{t:5}]);for(let k=n;k>=0;k--){const p=b.at(k/n,-.9);w.push([p[0],p[2],p[1]+.06])}
  stroll(w,2,j=>[()=>anyone(),()=>anyone({load:'basket'}),()=>ROLE.courier(),()=>ROLE.travel(undefined,'pack'),()=>ROLE.pilgrim(),()=>anyone({load:'crate'})][(i*2+j)%6]());if(i===0)stroll(w,1,()=>anyone({old:false}),{with:'child'})});
 /* the harbour: travellers on the long stairs, and men who carry crates between the crane and the piers */
 {const{x,z}=HB,l=(u,v,s)=>[x+u,z+v,s,HY];
  stroll(back(climb([[157,z+1.2],[164,z+1.2],[208,z+1.2],[x-14,z+1.4,{t:7,a:0,does:'hips'}]],H(157,z)+.5)),2,()=>ROLE.travel());
  stroll([l(4,-5.4,{t:2.4,swap:1}),l(11,-2.4),l(22,-1.8),l(26.4,-1.9,{t:2.4,swap:-1,say:'dock'}),l(21,-1.2),l(9,-1.6)],1,()=>ROLE.dock(),{hours:ALL});
  stroll([l(23.4,1.9,{t:2.4,swap:1,say:'dock'}),l(18,1.6),l(3,3.6,{t:3,swap:-1}),l(16,2.3)],1,()=>ROLE.dock(),{hours:ALL})}
 /* along the lake front, and over the long bridge to the island */
 {const y=H,{x,z}=VILLAGE,w=[];for(let u=-52;u<=52;u+=6)w.push([x+u,z-14.2,y(x+u,z-14.2)]);stroll(back(w),3,i=>i?ROLE.lake():anyone());
  const[a,b]=STONES(),n=Math.ceil((b-a)/4),o=[],f=(s,k)=>{const q=mix(a+.5,b-.5,k/n);o.push([s*1.3,q,stoneY(q)+.02])};for(let k=0;k<=n;k++)f(1,k);for(let k=n;k>=0;k--)f(-1,k);stroll(o,3,i=>i?anyone():ROLE.pilgrim(),{hold:true});stroll(o,1,()=>anyone({old:false}),{with:'love',hold:true})}
};
