/* The people of the City of Endless Night: how they dress, what they do, and where. They are out at every hour, for here it is always the same one */
import {PI,sin,cos,min,max,hypot,atan2,mix} from '../world/palette.js';
import {ST} from '../world/state.js';
import {STREETS,FLIGHTS,DECKS,SQ,PLAZA,CATH,COURT,GRAVE,CRYPT,GUILD,RTER,RAVENS,CHURCH,OBS,GATE,ARRIVE,CLOCK,deck,top} from '../night/land.js';
import {STALLS} from '../night/city.js';
import {LAMPS} from '../night/town.js';
import {folk,change,onGround,refresh,live} from './life.js';
import {build,draw,play,FOLK} from './crowd.js';
import {words} from './speech.js';
import {anyone,child} from './roles.js';
import * as WORDS from './nightlines.js';

let seed=1313;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646},pick=l=>l[rnd()*l.length|0],rr=(a,b)=>a+(b-a)*rnd(),TAU=PI*2;
/* ---- clothes ---- upper cloth, lower cloth, and cloak with hood: ink, wine, plum, moss and old brown */
const CLOTH=[['#6a5a7a','#2e2640','#3a2a5a'],['#5a4a42','#2a2022','#2f2733'],['#75617a','#3a2a3a','#4c2b47'],['#4a5468','#23283a','#222840'],['#85725e','#3a2e2a','#4d3629'],['#6a3844','#2a1a24','#5c2030'],['#56645a','#26302c','#26362f'],['#93889a','#4a3f56','#2b2138'],['#5f6a80','#33303f','#19191f']];
const SKIN=['#f3dccb','#ecc9ae','#cc9d7a','#8e6148','#6c4838'],HAIR=['#1c1820','#2a2028','#4a3028','#6a6470','#8a3a26','#c8c0b8'];
const M=[['hairA','sleeve','cloak','hood'],['hairA','sleeve','cloak','hood'],['hairC','sleeve','cloak','vest'],['hairA','hat','sleeve','robe','tash'],['hairC','hat','sleeve','cloak'],['hairD','sleeve','robe','beard'],['hairA','hood','sleeve','cloak','beard'],['hairB','sleeve','scarf','vest']],
 W=[['hairD','hood','sleeve','cloak'],['hairD','hood','sleeve','cloak','vest'],['hairA','sleeve','cloak'],['hairB','sleeve','cloak','vest'],['hairD','hat','sleeve','vest'],['scarfHead','sleeve','apron'],['hairC','sleeve','scarf']];
const one=(o={})=>{const sex=o.sex??(rnd()<.5?'m':'w'),old=o.old??rnd()<.17,[ca,cb,cc]=o.cloth??pick(CLOTH),skin=pick(SKIN);let wear=[...(o.wear??pick(sex==='m'?M:W))];if(sex==='w'&&!wear.includes('skirt'))wear.push('skirt');if(sex==='w')wear=wear.filter(w=>w!=='beard'&&w!=='tash');
 if(o.load){wear=wear.filter(w=>w!=='robe');wear.push(o.load)}if(old&&sex==='m'&&!wear.includes('beard')&&!wear.includes('mask')&&!wear.includes('beak'))wear.push('beard');
 return{sex,wear,skin,hair:old?'#d8d2cc':pick(HAIR),ca,cb,cc,legs:pick(['#23202a','#2e2824','#1f2430']),face:(sex==='w'?4:0)+(old?3:rnd()*3|0),size:rr(.95,1.04),stout:rr(.95,1.09),t:rnd()*6,temper:old?pick(['grumpy','proud','kind']):pick(['kind','grumpy','jolly','shy','proud','jolly']),
  greet:!o.load&&(old||rnd()<.35)?'bow':undefined,say:o.load==='basket'||o.load==='bag'?'shop':o.load==='crate'?'load':'any',...o.more}};
const of=(m,w,more,cloth,load)=>sex=>{const s=w&&m?sex??(rnd()<.5?'m':'w'):m?'m':'w';return one({sex:s,wear:s==='m'?m:w,cloth,load,more})};
const NIGHT_BLACK=['#2c2a38','#191820','#15141c'];
export const ROLE={
 guard:sex=>one({sex,wear:['hairA','hood','sleeve','cloak','vest','spear'],old:false,cloth:['#4a5674','#232a40','#26304e'],more:{does:'guard',say:'guard',temper:'guard',greet:null}}),
 watch:sex=>one({sex,wear:['hairA','hat','sleeve','cloak'],load:'lamp',old:false,cloth:['#4a5674','#232a40','#26304e'],more:{say:'guard',temper:'guard',greet:null}}),
 lamp:()=>one({sex:'m',wear:['hairA','hat','sleeve','vest','scarf'],load:'lamp',cloth:['#6a5a4a','#33281f','#a8782a'],more:{say:'lamp',temper:'jolly'}}),
 doctor:sex=>one({sex,wear:['hairA','beak','sleeve','cloak','satchel'],old:false,cloth:['#3a3640','#1b1a22','#1c1a26'],more:{say:'doctor',temper:'busy',greet:'bow'}}),
 crow:sex=>one({sex,wear:['hairA','hood','sleeve','cloak','raven'],cloth:['#4a4458','#22202e','#201d2c'],more:{say:'crow',temper:'kind'}}),
 monk:sex=>one({sex,wear:['hairD','hood','sleeve','robe'],cloth:['#5a4a6a','#3a2a4a','#2c2040'],more:{say:'monk',temper:'kind',greet:'bow'}}),
 baker:sex=>one({sex,wear:['chef','sleeve','apron'],cloth:['#8a7f8e','#4a3f56','#d8cdb8'],more:{say:'bread',temper:'jolly',stout:1.12}}),
 vendor:sex=>one({sex,wear:pick([['hairA','hood','sleeve','apron'],['hairC','sleeve','vest','apron'],['scarfHead','sleeve','apron','vest'],['hairA','hat','sleeve','vest']]).filter(w=>sex==='w'||w!=='scarfHead'),more:{does:rnd()<.65?'offer':pick(['hips','idle']),greet:null,temper:pick(['jolly','busy','kind'])}}),
 scholar:sex=>one({sex,wear:['hairD','sleeve','robe','book'],cloth:pick([['#4a5674','#2a3050','#b08a3a'],['#5a4a7a','#2e2448','#a88a5a']]),more:{does:'read',say:'star',temper:'proud'}}),
 sweep:()=>one({sex:'m',wear:['hairA','hat','sleeve','vest','broom'],cloth:['#3a3640','#201d26','#4a2a2a'],more:{say:'sweep',does:'sweep',greet:null,temper:'jolly'}}),
 digger:()=>one({sex:'m',wear:['hairD','hood','bare','vest','spade'],old:true,cloth:['#5a5040','#2f2a22','#33302a'],more:{say:'dig',does:'rest',greet:null,temper:'grumpy'}}),
 mourner:sex=>one({sex,wear:['hairD','hood','sleeve','cloak'],cloth:NIGHT_BLACK,more:{say:'mourn',does:'pray',greet:null,temper:'shy'}}),
 killer:sex=>one({sex,wear:pick([['hairD','hood','sleeve','vest','blades'],['hairD','hood','sleeve','cloak','mask'],['hairA','mask','sleeve','vest','blades'],['hairD','hood','sleeve','robe','blades']]),old:false,cloth:pick([['#3a3848','#1b1a24','#4a1420'],['#2c2a38','#191820','#2a1c3a'],['#35323c','#1c1a20','#1a1a24']]),more:{say:'guild',temper:'proud'}}),
 dancer:sex=>one({sex,wear:sex==='m'?pick([['hairA','mask','sleeve','robe'],['hairC','mask','hat','sleeve','robe'],['hairB','mask','sleeve','vest']]):pick([['hairA','mask','sleeve'],['hairB','mask','sleeve','vest'],['hairC','mask','sleeve']]),old:false,cloth:pick([['#8a2f44','#4a1428','#e8c060'],['#6a4aa0','#34205c','#efe8d8'],['#3a6a8a','#1c3450','#c9c4d6'],['#a88a4a','#4a3a20','#efe0b0'],['#3c3a4a','#1a1824','#d8b04a'],['#8a5a90','#48264e','#f4efe6'],['#3f6a58','#1c382e','#e0c070']]),more:{say:'ball',temper:'proud',greet:'bow'}}),
 bard:sex=>one({sex,wear:['hairC','mask','sleeve','lute'],cloth:['#5a2f7a','#2a1840','#e8c060'],more:{does:'lute',say:'music',greet:null,temper:'jolly'}}),
 oracle:()=>one({sex:'w',wear:['scarfHead','sleeve','cloak','raven'],old:true,cloth:['#6a4a9a','#2e2050','#4a2a7a'],more:{say:'oracle',does:'gossip',temper:'proud',greet:null}}),
 courier:sex=>one({sex,wear:['hairA','hood','sleeve','satchel','vest'],old:false,cloth:['#5a3a3a','#2a1c20','#4a1f28'],more:{say:'courier',temper:'busy'}}),
 travel:sex=>one({sex,wear:['hairC','sleeve','scarf'],load:pick(['case','bag']),old:false,cloth:pick([['#c8a070','#6a4a34','#c86a3a'],['#7a9ab0','#3a5a7a','#e0b060']]),more:{say:'travel',temper:'shy'}}),
 kid:()=>{const c=child(),k=pick(CLOTH);return{...c,wear:[c.sex==='w'?'hairC':'hairA','sleeve','cloak',...(c.sex==='w'?['skirt']:[]),...(rnd()<.4?['hood']:[])].filter((w,i,l)=>!(l.includes('hood')&&w.startsWith('hair'))),skin:pick(SKIN),hair:pick(HAIR),ca:k[0],cb:k[1],cc:k[2],legs:'#23202a'}},
};
/* ---- what there is to stand on ---- */
const FLOOR=.05;export const floor=(x,z,y)=>{if(y!=null&&y<12&&x>GUILD.x-34&&x<GUILD.x+34&&z<-146&&z>GUILD.z-28)return FLOOR;const d=deck(x,z);if(d!==null)return d+.03;
 for(const[X,z0,y0,z1,y1,w]of FLIGHTS)if(Math.abs(x-X)<w+.4&&z<z0+.1&&z>z1-.1)return mix(y0,y1,(z0-z)/(z0-z1))-.1;
 if(Math.abs(x)<38&&z<-188.4&&z>-305){if(z<-211.2)return CATH.y+.06;if(Math.abs(x)<29)return mix(CATH.y,PLAZA.y,(-211.4-z)/-23)-.1}
 if(Math.abs(x-COURT.x)<COURT.hx+.8&&Math.abs(z-COURT.z)<COURT.hz+.8)return COURT.y+(x>COURT.x+COURT.hx-5.4&&Math.abs(z-COURT.z)<6?.5:.03);
 if(Math.abs(x-CRYPT.x)<6.4&&z<-97.6&&z>-121)return CRYPT.y+.05;return top(x,z)};

/* ---- helpers ---- */
let ring=0;const put=(x,z,a,o)=>folk({x,z,a,hours:7,...o,wear:o.sat?o.wear.filter(w=>w!=='blades'&&w!=='robe'&&w!=='cloak'||o.sex==='w'&&w!=='robe'):o.wear});
const group=(x,z,l,topic,more={})=>{const g='n'+ ++ring,r=l.length>3?1.05:l.length>2?.85:.62,t=rnd()*TAU;l.forEach((o,i)=>{const a=t+i*TAU/l.length;put(x+sin(a)*r,z+cos(a)*r,a+PI,{...o,job:'talk',group:g,topic,does:undefined,...more})})};
const people=(n,o)=>Array.from({length:n},()=>one(rnd()<.25?{load:pick(['bag','basket','lamp'])}:o??{}));
const ladies=(x,z,n,m)=>group(x,z,Array.from({length:n},(_,i)=>({...one({sex:'w',load:i===1?'basket':undefined}),tells:i===1?undefined:'gossip',quiet:i===1?undefined:'hips'})),'ladies',m);
/* a point on a street, t metres from its beginning, o metres to its right */
const along=([w,...p],t,o)=>{for(let i=0;i<p.length-1;i++){const[x0,z0]=p[i],[x1,z1]=p[i+1],L=hypot(x1-x0,z1-z0);if(t<=L||i===p.length-2){const u=min(1,max(0,t/L)),dx=(x1-x0)/L,dz=(z1-z0)/L;return[mix(x0,x1,u)-dz*o,mix(z0,z1,u)+dx*o,atan2(-dz*Math.sign(o||1),dx*Math.sign(o||1))]}t-=L}};
const long=([,...p])=>p.slice(1).reduce((s,q,i)=>s+hypot(q[0]-p[i][0],q[1]-p[i][1]),0);
/* corners, posts and crates that stand in the way there */
const AVOID=[[-242.9,57.9],[70,-164],[168.2,-161],[-3,-423],[17.5,-459.6],[90.4,36.3],[-232.3,-322.5]],past=(S,t,o)=>{const q=along(S,t,o);return AVOID.some(a=>hypot(a[0]-q[0],a[1]-q[1])<6)?along(S,t,o>0?max(.2,o-2.6):min(-.2,o+2.6)):q};
/* a round on a street: up on one side, back on the other. stops: how likely they stand still for a while */
const round=(S,a,b,off,stops=.15)=>{const P=[],st=11,go=(t,o)=>{const[x,z,w]=past(S,t,o);P.push(rnd()<stops?[x,z,null,{t:rr(3,8),a:w,does:pick(['hips','listen','idle'])}]:[x,z])};for(let t=a;t<b;t+=st)go(t,off);go(b,off);for(let t=b;t>a;t-=st)go(t,-off);go(a,-off);return P};
const walker=(o,way,with_)=>{const p=folk({job:'walk',hours:7,pace:rr(.95,1.3),...o,x:0,z:0,way,from:rnd()*way.length|0,does:undefined});if(with_)folk({...with_,x:p.x+.7,z:p.z,a:0,job:'beside',lead:p,does:undefined,hours:7});return p};

/* ---- everybody in their place ---- */
const settle=()=>{
 /* the market: who sells and who buys */
 STALLS.forEach(([x,y,z,ry,w],i)=>{put(x-sin(ry)*.35,z-cos(ry)*.35,ry,{...(w==='bread'?ROLE.baker():w==='herbs'&&i%2?{...ROLE.doctor(),greet:null}:w==='feathers'?{...ROLE.crow(),greet:null}:ROLE.vendor()),does:rnd()<.7?'offer':'hips',say:w,fixed:true});
  if(i%5!==3){const o=rr(-.7,.7),X=x+sin(ry)*2.15+cos(ry)*o,Z=z+cos(ry)*2.15-sin(ry)*o,b=rnd()<.5;put(X,Z,ry+PI,{...one(b?{}:{load:pick(['bag','basket'])}),say:'shop',does:b?'browse':undefined});if(i%4===0)put(X+cos(ry)*1.0,Z-sin(ry)*1.0,ry+PI+.3,{...one({}),say:'shop',does:pick(['hips','listen'])})}});
 /* the streets: the lane is the fullest, the edge of the city the quietest */
 STREETS.forEach((S,k)=>{const L=long(S),w=S[0],lane=k===0,edge=S.slice(1).some(p=>p[0]>290||p[0]<-262||p[1]<-385);if(L<30||k>=STREETS.length-2)return;const n=lane?15:max(1,Math.round(L/(edge?85:46))),off=lane?2.2:max(1,w-1.75);
  for(let i=0;i<n;i++){const a=rr(4,max(5,L*.45)),b=min(L-4,a+rr(45,120)),o=off*rr(.55,1),q=rnd();if(b-a<14)continue;
   const who=q<.10?ROLE.watch():q<.16?ROLE.lamp():q<.22?ROLE.doctor():q<.29?ROLE.crow():q<.35?ROLE.courier():q<.43?one({load:'crate',sex:'m'}):q<.55?one({load:pick(['basket','bag'])}):q<.62?one({load:'lamp'}):{...one({}),say:rnd()<.3?'stroll':'any'};
   walker(who,round(S,a,b,o),q>.7&&rnd()<.45?{...one({}),side:.72}:undefined)}
  /* they stand together at the walls, out of the way */if(!lane)for(let t=rr(14,30),i=0;t<L-12;t+=rr(42,edge?110:62),i++){const[x,z]=past(S,t,(i%2?1:-1)*(w-1.0));if(LAMPS.some(l=>hypot(l[0]-x,l[1]-z)<1.7))continue;const q=rnd();
   q<.26?ladies(x,z,rnd()<.4?3:2):q<.52?group(x,z,people(rnd()<.35?3:2),'friends'):q<.62?group(x,z,[ROLE.vendor(),one({load:'crate',sex:'m'})],'trade'):q<.69?group(x,z,[one({sex:'w',old:false}),ROLE.kid(),ROLE.kid()],'family'):q<.76?group(x,z,[one({old:false,sex:'m'}),one({old:false,sex:'w'})],'lovers'):q<.83?group(x,z,[ROLE.crow(),one({})],'ravens'):q<.90?group(x,z,[ROLE.guard(),ROLE.guard()].map(g=>({...g,fixed:true})),'guards'):put(x,z,rnd()*TAU,rnd()<.5?ROLE.sweep():{...one({old:true}),say:'stroll'})}});
 /* in the lane itself, between the stalls */
 for(const[t,o,f]of[[20,2.9,(x,z)=>group(x,z,[ROLE.travel('m'),ROLE.travel('w')],'travel')],[37,-3.4,(x,z)=>ladies(x,z,3)],[79,3.2,(x,z)=>group(x,z,people(2),'trade')],[112,-3.1,(x,z)=>group(x,z,[one({sex:'m',load:'mug',wear:['hairC','sleeve','vest']}),one({sex:'m',load:'mug',wear:['hairA','hat','sleeve','vest']})],'inn')],[128,3.3,(x,z)=>group(x,z,people(3),'friends')]]){const[x,z]=along(STREETS[0],t,o);f(x,z)}
 put(...along(STREETS[0],60,3.6).slice(0,2),-PI/2,ROLE.oracle());
 /* the gate and the bridge of ravens */
 for(const s of[-1,1]){put(s*5.4,GATE.z+4.5,0,{...ROLE.guard(),fixed:true});put(s*4.3,247,-s*PI/2,{...ROLE.guard(),fixed:true})}
 walker(ROLE.watch(),[[-3,300],[-3,200],[3,200],[3,300]]);walker(ROLE.travel('m'),[[-1.5,325],[-1.8,200],[1.8,200],[1.5,325]],{...ROLE.travel('w'),side:.75});walker(one({load:'crate',sex:'m'}),[[2.6,205],[2.6,318],[-2.2,318],[-2.2,205]]);walker(ROLE.crow('w'),[[0,310],[1,215],[-1,215]]);
 put(4.95,268,PI/2,{...one({}),does:'rail',say:'view'});put(-5.05,229,-PI/2,{...one({sex:'w'}),does:'rail',say:'view'});put(-5.05,227.9,-PI/2,{...one({sex:'m'}),does:'rail',say:'lovers'});put(4.4,216,-PI/2,ROLE.crow('m'));
 group(8,330,[ROLE.travel('w'),ROLE.travel('m'),one({load:'lamp',sex:'m'})],'travel');put(-7,325,2.4,{...ROLE.watch(),hello:'Welcome to the City of Endless Night. Set your clock to twelve and leave it there.'});
 /* Moon Square: benches, children, a preacher of the moon, a letter carrier */
 for(let i=0;i<8;i++){const a=(i+.0)/8*TAU+PI/8+.24,x=SQ.x+sin(a)*12.4,z=SQ.z+cos(a)*12.4,o={sat:true,fixed:true,exact:SQ.y+.02,greet:null,base:0},s=(e,q)=>put(x+cos(a)*.52*e,z-sin(a)*.52*e,a+PI,{...q,...o,does:'sit'});if(i%4===3)continue;if(i%2){const g='n'+ ++ring;for(const e of[-1,1])put(x+cos(a)*.52*e,z-sin(a)*.52*e,a+PI,{...one({}),...o,job:'talk',group:g,topic:pick(['lovers','friends','inn'])})}else s(1,{...one({old:true}),say:'stroll'})}
 for(let i=0;i<4;i++)folk({...ROLE.kid(),job:'chase',x:0,z:0,pace:2.5,hours:7,from:i*2,way:[[9.5,8],[16,2],[17,-12],[9,-24],[-9,-25],[-15,-12],[-15.5,2],[-8,9]]});
 group(-17,-15,[ROLE.scholar('m'),ROLE.scholar('w')].map(o=>({...o,tells:'read',quiet:'read'})),'study');group(23.5,-7,people(3),'friends');ladies(-19,8,3);group(18,-20,[ROLE.kid(),ROLE.kid(),ROLE.kid()],'kids');put(-26.6,-20.4,.7,{...ROLE.guard(),fixed:true});put(8.6,-32,PI,{...ROLE.mourner(),say:'pilgrim'});put(3.5,1.6,PI,{...one({}),does:'pray',say:'pilgrim'});put(-7.3,-1.2,2.2,{...one({sex:'w'}),does:'pray',say:'pilgrim'});
 walker(ROLE.lamp(),Array.from({length:8},(_,i)=>{const a=i/8*TAU;return[SQ.x+sin(a)*17.5,SQ.z+cos(a)*17.5]}));for(let i=0;i<5;i++)walker(one(i%2?{load:'bag'}:{}),Array.from({length:7},(_,j)=>{const a=(j*(i%2?1:-1)+i*.4)/7*TAU,r=rr(14.6,22);return[SQ.x+sin(a)*r,SQ.z+cos(a)*r]}));
 /* up and down the grand stairs, and before the cathedral */
 for(const s of[-1,1]){walker(one({load:s>0?'basket':undefined}),[[s*2.6,-34],[s*2.6,-64],[s*2.8,-90],[s*2.6,-94],[s*2.6,-120],[s*3.4,-134],[s*1.4,-120],[s*1.4,-92],[s*1.2,-64],[s*1.4,-36]]);walker(ROLE.monk(),[[s*1.8,-132],[s*8,-150],[s*8,-187],[s*8,-212],[s*4,-214],[s*4,-188],[s*4,-150]])}
 for(const s of[-1,1]){put(s*5.4,-213.6,0,{...ROLE.guard(),fixed:true});put(s*19,-186.5,s*.4,{...ROLE.monk(),does:'pray'});put(s*30,-183,s*.2,{...ROLE.monk(),does:'pray'})}
 group(-14,-158,[ROLE.monk(),ROLE.monk()],'monks');group(16,-152,people(3),'friends');group(24,-170,[ROLE.travel('w'),ROLE.scholar('m')],'study');ladies(-24,-146,2);put(0,-176,PI,{...one({}),does:'pray',say:'pilgrim'});put(-3,-174,PI,{...one({sex:'w'}),does:'pray',say:'pilgrim'});put(34,-150,-2.4,ROLE.sweep());
 /* in the nave: those who sit and pray, and those who look after the candles */
 for(const[r,s,x]of[[1,-1,3.4],[1,1,5],[2,1,3.2],[4,-1,4.6],[5,1,4.1],[5,1,5.2],[7,-1,3.1],[8,-1,5.4],[9,1,3.4],[11,-1,4],[11,1,4.6]])put(s*x,CATH.z-12-r*3.6+.02,PI,{...one({}),sat:true,fixed:true,exact:CATH.y+.10,does:'sit',greet:null,say:'monk'});
 put(-5.8,CATH.z-66.5,PI,{...ROLE.monk('m'),does:'pray'});put(5.2,CATH.z-67.5,PI-.3,{...ROLE.monk('w'),does:'read',wear:['hairD','hood','sleeve','cloak','skirt','book']});group(-6.6,CATH.z-4.4,[ROLE.monk('m'),ROLE.monk('w')],'monks');
 /* the graveyard and the crypt */
 const{x:gx,z:gz}=GRAVE;put(gx+9.5,gz+7,-1.2,ROLE.digger());put(gx-12.2,gz-3.7,PI-.3,ROLE.mourner('w'));put(gx+15,gz+10,.8,ROLE.mourner('m'));group(gx-19,gz+4,[ROLE.mourner('w'),ROLE.mourner('m')],'mourn');put(gx+2.8,gz-20.5,.2,{...ROLE.digger(),say:'dig',does:'rest'});put(gx-2,gz+12,PI,{...ROLE.crow('w')});walker(ROLE.watch(),[[gx-3,gz+18],[gx+3,gz+12],[gx+2.4,gz-14],[gx-2.4,gz-14]]);
 /* ---- the guild ---- */
 {const{x,z}=GUILD,in_={exact:FLOOR,lvl:0},chair=(i,o)=>{const a=i/12*TAU;put(x+sin(a)*4.1,z+cos(a)*4.1,a+PI,{...ROLE.killer(),...in_,exact:FLOOR+.08,sat:true,fixed:true,greet:null,does:'sit',...o})};
  const g='n'+ ++ring;for(const i of[2,3,5])chair(i,{job:'talk',group:g,topic:'guild',does:undefined});const h='n'+ ++ring;for(const i of[8,10])chair(i,{job:'talk',group:h,topic:'guild',does:undefined});chair(7,{});
  const on={hold:true,y:FLOOR};for(const[a,b]of[[-13,3],[-9,-5]]){put(x+a,z+b,PI/2,{...ROLE.killer('m'),wear:['hairD','hood','sleeve','vest','blades'],...in_,does:'spar',say:'train',fixed:true,t:0});put(x+a+1.75,z+b,-PI/2,{...ROLE.killer('w'),wear:['hairA','mask','sleeve','vest','blades','skirt'],...in_,does:'spar',say:'train',fixed:true,t:1.2})}
  put(x-13.2,z+7.6,.1,{...ROLE.killer('m'),wear:['hairA','bare','vest','blades'],...in_,does:'spar',say:'train',fixed:true});put(x-8.0,z+7.4,.2,{...ROLE.killer('w'),wear:['hairC','bare','vest','blades','skirt'],...in_,does:'spar',say:'train',fixed:true,t:.8});
  group(x+12,z+5,[ROLE.killer('m'),ROLE.killer('w')],'guild',in_);group(x-17,z-7,[{...ROLE.killer('m'),old:true},ROLE.killer('w')],'train',in_);put(x-hallX+5.4,z+17.6,-PI/2,{...ROLE.killer('w'),wear:['hairB','sleeve','robe','skirt','book'],...in_,does:'read',say:'guild'});put(x+4.2,z+24.0-.9,2.6,{...ROLE.killer('m'),...in_,does:'listen',fixed:true,hello:'You found the stairs. So you are either lost, or late.'});
  put(x+4.5,z-13.2,PI-.3,{...ROLE.killer('m'),wear:['hairD','hood','sleeve','cloak'],...in_,does:'listen',say:'boat',fixed:true});put(x+22,z+20.6,0,{...ROLE.killer('m'),wear:['hairC','bare','apron','vest','beard'],...in_,does:'browse',say:'blades'});put(x+15,z+0,PI/2,{...ROLE.killer('w'),...in_,does:'pray'});
  folk({...ROLE.killer('m'),job:'walk',x:0,z:0,hours:7,pace:1.05,y:FLOOR,hold:true,way:[[x-20,z+17,FLOOR],[x+20,z+17,FLOOR],[x+20,z+13.4,FLOOR],[x+26,z+9,FLOOR],[x+26,z-9,FLOOR],[x+14,z-13.2,FLOOR],[x-20,z-13.2,FLOOR],[x-20,z-4,FLOOR],[x-20,z+9,FLOOR]]})}
 /* ---- the masquerade ---- */
 {const{x,z,y}=COURT;for(let i=0;i<10;i++){const inner=i>5,c={A:(inner?(i-6)/4:i/6)*TAU+.4,rx:inner?5:12,rz:inner?3.4:8.6,w:inner?-.20:.13,q:rnd()*TAU,s:inner?-1.15:1.35,t:rnd()*9,at:-1,n:0};for(const e of[-1,1]){const p=folk({...ROLE.dancer(e<0?'m':'w'),x,z,a:0,hours:7,exact:y+.03,fixed:true,does:e<0?'waltzM':'waltzW',greet:null});p.v=0;
    p.brain=(p,dt)=>{if(e<0){c.t+=dt}const A=c.A+c.t*c.w,f=c.q+c.t*c.s,X=x-1.5+cos(A)*c.rx,Z=z+sin(A)*c.rz;p.x=X+sin(f)*.31*e;p.z=Z+cos(f)*.31*e;p.a=p.base=f+(e<0?0:PI);p.home=[p.x,p.z]};p.brain(p,0)}}
  for(const[a,b,o]of[[16.4,-4,{sex:'m'}],[17.4,-1.2,{sex:'w'}],[16.6,2.2,{sex:'m'}]])put(x+a,z+b,-PI/2,{...ROLE.bard(o.sex),exact:y+.52,fixed:true});
  group(x-17,z-9.2,[ROLE.dancer('m'),ROLE.dancer('w')],'masks');group(x-12.6,z+11,[ROLE.dancer('m'),ROLE.dancer('w'),ROLE.dancer('w')],'masks');group(x+6,z+12.4,[ROLE.dancer('w'),ROLE.dancer('w')].map(o=>({...o,tells:'gossip',quiet:'hips'})),'masks');group(x+5,z-12.6,[ROLE.dancer('m'),ROLE.dancer('w')],'masks');put(x-8,z-12.8,0,{...ROLE.dancer('m'),does:'drink',wear:['hairC','mask','sleeve','robe','mug']});put(x-18.4,z+3.4,PI/2,{...ROLE.dancer('w'),does:'listen'});
  for(const s of[-1,1])put(x+s*2.6,z+17.8,0,{...ROLE.guard(),fixed:true});group(x+7,z+21.4,[ROLE.dancer('w'),one({sex:'m'})],'masks')}
 /* ---- the raven towers ---- */
 {const{x,z,y,r}=RTER;put(x+1,z+4.8,.6,{...ROLE.crow('m'),hello:'Welcome to the raven towers. Hold on to the rope, not to the birds.'});group(x-5,z-7,[ROLE.crow('w'),one({})],'ravens');put(x-6.4,z+8.8,-.63,{...one({}),does:'rail',say:'view'});put(x-1,z-11.2,PI,{...one({sex:'w'}),does:'pray',say:'pilgrim'});
  RAVENS.forEach((t,i)=>{const q=t.r+1.75,s=(a,o)=>put(t.x+sin(a)*q,t.z+cos(a)*q,a,{...o,exact:t.y+.05,fixed:true});s(2.2+i,{...ROLE.crow(),does:'rail'});if(i%2===0)s(4.7+i*.7,{...one({}),does:'rail',say:'view'});if(!i){s(.9,{...ROLE.guard()});s(5.9,{...ROLE.crow('w'),does:'offer'})}})}
 /* ---- the far bank ---- */
 {const{x,z}=CHURCH;put(x+3.4,z+13,.2,{...ROLE.monk('m')});group(x-9,z+24,[ROLE.monk('w'),one({old:true})],'monks');put(x+13,z+18,PI,{...one({}),does:'pray',say:'pilgrim'});ladies(x+8,z+30,2)}
 {const{x,z}=OBS;put(x+10.8,z+6.4,1.0,{...ROLE.scholar('m')});group(x-3,z+15,[ROLE.scholar('w'),ROLE.scholar('m')].map(o=>({...o,tells:'read',quiet:'read'})),'study');put(x+2.4,z+12.4,.1,{...one({old:true,sex:'m',wear:['hairD','hat','sleeve','robe']}),does:'point',say:'star'});group(x-13,z+6,[ROLE.kid(),one({sex:'w'})],'family')}
};
const hallX=GUILD.hx;
/* built with the city, and moved with it */
export const invite=()=>{const w={HELLO:{...WORDS.HELLO,late:[...WORDS.HELLO.any,...WORDS.HELLO.late]},BOTHER:WORDS.BOTHER,CHAT:WORDS.CHAT};change('night',w);build(true);settle();onGround(floor);refresh()};
export const moveFolk=dt=>{change('night');live(dt);draw(dt);words(dt)};
