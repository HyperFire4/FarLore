/* The people of the Clockwork City: how they dress, what they do, and where. Travellers and conductors at the station, stokers at the heart, keepers behind the dials,
   pilots at the docks, and everybody else on their way through the streets. When the great clock strikes, they all look up */
import {PI,sin,cos,min,max,hypot,atan2,mix} from '../world/palette.js';
import {ST,P} from '../world/state.js';
import {P_,ROADS,BRIDGES,TOWER,HEART,HALL,TITAN,GAL,ARRIVE,LINE_X,ground,road} from '../clock/land.js';
import {STALLS} from '../clock/works.js';
import {BOX,LAMPS} from '../clock/town.js';
import {M as MACHINE} from '../clock/machine.js';
import {folk,change,onGround,refresh,live,speak} from './life.js';
import {build,draw,play,FOLK} from './crowd.js';
import {words} from './speech.js';
import {child} from './roles.js';
import * as WORDS from './clocklines.js';

let seed=2121;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646},pick=l=>l[rnd()*l.length|0],rr=(a,b)=>a+(b-a)*rnd(),TAU=PI*2;
/* ---- clothes ---- upper cloth, lower cloth, trimming: tweed, tobacco, bottle green, oxblood and cream */
const CLOTH=[['#e6d6b4','#5a3d28','#8a2f26'],['#d9c8a2','#31443c','#b88a3a'],['#c9b38a','#6a2c26','#e6d6b4'],['#8a6a48','#2f3a4a','#d8b060'],['#e8dcc4','#4a3a4e','#8a5a2c'],['#a8763e','#3d2b22','#e0c890'],['#7d8a76','#4a3424','#d9b25a'],['#b85c3a','#3a2c28','#f0dfb8'],['#5d7480','#33302e','#d8a848'],['#d8b98a','#7a4a2a','#2f5a56'],['#9a4a3a','#2c3438','#e6c98a'],['#eadfca','#2f5a56','#a04a2c']];
const SKIN=['#ffd0a4','#f3c6a0','#d69a70','#a36a44','#754630'],HAIR=['#3a2418','#5a3218','#7a3a1c','#1f1816','#a86a30','#c8b8a0'];
const M=[['hairA','bowler','sleeve','robe','tash'],['hairA','hat','sleeve','robe'],['hairC','sleeve','vest','scarf'],['hairA','goggles','sleeve','vest'],['hairD','bowler','sleeve','vest','beard'],['hairB','sleeve','robe','scarf'],['hairA','hat','sleeve','cape','tash'],['hairC','bowler','sleeve','vest','satchel'],['hairB','bare','vest','tash']],
 W=[['hairA','sleeve','vest'],['hairB','sleeve','vest','scarf'],['hairD','hat','sleeve','vest'],['hairA','sleeve','cape'],['hairC','sleeve','vest'],['hairA','goggles','sleeve','vest','satchel'],['hairD','sleeve','scarf'],['hairB','bowler','sleeve','vest'],['hairD','bare','vest']];
const one=(o={})=>{const sex=o.sex??(rnd()<.5?'m':'w'),old=o.old??rnd()<.16,[ca,cb,cc]=o.cloth??pick(CLOTH),skin=pick(SKIN);let wear=[...(o.wear??pick(sex==='m'?M:W))];if(sex==='w'){wear=wear.filter(w=>w!=='beard'&&w!=='tash');if(!wear.includes('skirt'))wear.push('skirt')}else wear=wear.filter(w=>w!=='scarfHead');
 if(o.load){wear=wear.filter(w=>w!=='cape'&&w!=='satchel').map(w=>w==='robe'&&o.load==='crate'?'vest':w);wear.push(o.load)}if(old&&sex==='m'&&!wear.includes('beard'))wear.push('beard');
 return{sex,wear,skin,hair:old?'#dcd6ca':pick(HAIR),ca,cb,cc,legs:pick(['#3a2c22','#2e2c30','#4a3a2a','#27323a']),face:(sex==='w'?4:0)+(old?3:rnd()*3|0),size:rr(.95,1.04),stout:rr(.95,1.12),t:rnd()*6,temper:old?pick(['grumpy','proud','kind']):pick(['kind','grumpy','jolly','shy','proud','jolly','kind']),
  greet:!o.load&&(old||rnd()<.3)?'bow':undefined,say:o.load==='basket'||o.load==='bag'?'shop':o.load==='crate'?'load':'any',...o.more}};
const ROLE={
 guard:sex=>one({sex,wear:['captain','hairA','sleeve','vest','spear'],old:false,cloth:['#2f4a5a','#22323e','#d8a848'],more:{does:'guard',say:'guard',temper:'guard',greet:null}}),
 conductor:sex=>one({sex,wear:['captain','hairA','sleeve','robe','tash'],old:false,cloth:['#e6d6b4','#26384e','#d8a848'],more:{say:'conductor',temper:'busy',greet:'bow'}}),
 stoker:()=>one({sex:'m',wear:[pick(['hairB','hairC']),'goggles','bare','apron',pick(['beard','tash'])],cloth:['#8a7a64','#3a2e26','#4a3626'],more:{say:'stoker',temper:'jolly',stout:1.14}}),
 engineer:sex=>one({sex,wear:[pick(['hairA','hairB']),'goggles','bare','vest','apron'],load:'wrench',old:false,cloth:pick([['#d8c49a','#5a3d28','#6a4a2c'],['#a8b0a0','#31443c','#7a5230']]),more:{say:'engineer',temper:'busy'}}),
 keeper:sex=>one({sex,wear:['hairD','goggles','sleeve','robe'],old:true,cloth:['#e8dcc4','#5a2620','#d8a848'],more:{say:'keeper',temper:'kind',greet:'bow'}}),
 porter:()=>one({sex:'m',wear:['captain','hairA','sleeve','vest','tash'],load:pick(['case','crate','case']),cloth:['#c9b38a','#6a2c26','#d8a848'],more:{say:'porter',temper:'jolly'}}),
 pilot:sex=>one({sex,wear:['hairC','goggles','sleeve','scarf',sex==='w'?'vest':'robe'],old:false,cloth:pick([['#a8763e','#5a3a22','#e8dcc4'],['#8a5a34','#3d2b22','#a03a2c']]),more:{say:'pilot',temper:'jolly'}}),
 smith:()=>one({sex:'m',wear:['hairB','goggles','bare','apron','beard','hammer'],cloth:['#7a5a42','#3a2c24','#5a3a24'],more:{say:'smith',does:'hammer',temper:'grumpy',stout:1.15,greet:null}}),
 garden:sex=>one({sex,wear:sex==='w'?['scarfHead','bare','apron','vest']:['hairC','bowler','bare','apron'],cloth:['#a8b088','#3a5240','#c8a060'],more:{say:'garden',does:'browse',greet:null}}),
 vendor:sex=>one({sex,wear:pick([['hairA','bowler','sleeve','apron','tash'],['hairB','bare','apron','vest'],['hairD','goggles','sleeve','apron'],['hairC','hat','sleeve','vest','apron']]),more:{greet:null,temper:pick(['jolly','busy','kind'])}}),
 baker:sex=>one({sex,wear:['chef','bare','apron','tash'],cloth:['#f0e6d0','#8a5a34','#f6efe0'],more:{temper:'jolly',stout:1.14,greet:null}}),
 scholar:sex=>one({sex,wear:['hairD','sleeve','robe','book'],cloth:pick([['#d8c49a','#31443c','#d8a848'],['#c9b38a','#4a3a4e','#e6d6b4']]),more:{does:'read',say:'scholar',temper:'proud'}}),
 sweep:()=>one({sex:'m',wear:['hairC','hat','sleeve','vest','broom'],cloth:['#4a423c','#2a2422','#6a2c26'],more:{say:'sweep',does:'sweep',greet:null,temper:'jolly'}}),
 courier:sex=>one({sex,wear:['captain','hairA','sleeve','vest','satchel'],old:false,cloth:['#a04a2c','#5a2a20','#e6c98a'],more:{say:'courier',temper:'busy',pace:1.6}}),
 lady:()=>one({sex:'w',wear:[pick(['hairA','hairB','hairD']),'sleeve','vest','sun'],old:false,cloth:pick([['#e8c8b0','#7a3038','#f6ead2'],['#b8ccc4','#2f5a56','#f0e2c0'],['#e6cf92','#8a5524','#fff2d8']]),more:{temper:'proud',say:'stroll'}}),
 birder:sex=>one({sex,wear:[pick(['hairA','hairC']),'goggles','sleeve','vest','bird'],more:{temper:'kind'}}),
 travel:sex=>one({sex,wear:['hairC','sleeve','scarf',pick(['vest','cape'])],load:pick(['case','case','bag']),old:false,cloth:pick([['#c86a3a','#5a4a34','#f0e0b8'],['#4f8a8a','#3a3a48','#e8c878'],['#7f6aa0','#3a3450','#f0e0c0']]),more:{say:'travel',temper:'shy'}}),
 drinker:sex=>one({sex,wear:['hairB','bowler','sleeve','vest'],load:'mug',more:{say:'inn',temper:'jolly'}}),
 kid:()=>{const c=child(),k=pick(CLOTH);return{...c,wear:[...(c.sex==='w'?['hairC','skirt']:['hairA']),'sleeve',pick(['vest','scarf']),...(rnd()<.4?['goggles']:rnd()<.3&&c.sex==='m'?['bowler']:[])],skin:pick(SKIN),hair:pick(HAIR),ca:k[0],cb:k[1],cc:k[2],legs:'#3a2c22'}},
};
/* ---- what there is to stand on ---- */
export const floor=(x,z,y)=>ground(x,z,y??1e9)+.03;

/* ---- helpers ---- */
let ring=0;const put=(x,z,a,o)=>folk({x,z,a,hours:7,...o});
const group=(x,z,l,topic,more={})=>{const g='c'+ ++ring,r=l.length>3?1.05:l.length>2?.85:.62,t=rnd()*TAU;l.forEach((o,i)=>{const a=t+i*TAU/l.length;put(x+sin(a)*r,z+cos(a)*r,a+PI,{...o,job:'talk',group:g,topic,does:undefined,...more})})};
const people=(n,o)=>Array.from({length:n},()=>one(rnd()<.2?{load:pick(['bag','basket'])}:o??{}));
const ladies=(x,z,n,m)=>group(x,z,Array.from({length:n},(_,i)=>({...(i===1?ROLE.lady():one({sex:'w'})),tells:i===1?undefined:'gossip',quiet:i===1?undefined:'hips'})),'ladies',m);
const walker=(o,way,with_)=>{const p=folk({job:'walk',hours:7,pace:rr(.95,1.35),...o,x:0,z:0,way,from:rnd()*way.length|0,does:undefined});if(with_)folk({...with_,x:p.x+.7,z:p.z,a:0,job:'beside',lead:p,does:undefined,hours:7});return p};
/* is this spot free of lamps, benches and houses */
export const free=(x,z,r=.5)=>!BOX.some(b=>{const u=x-b.x,v=z-b.z;if(u*u+v*v>(b.hx+b.hz+1)**2)return false;const c=cos(b.ry),s=sin(b.ry);return Math.abs(u*c-v*s)<b.hx+r&&Math.abs(u*s+v*c)<b.hz+r});
/* posts that stand in the way */const POSTS=[[-94.3,-190.4]];
/* a round on a circle round x, z: out at radius r, back at radius q */
export const arc=(c,a,b,r,q,stops=.15)=>{const W=[],n=max(2,Math.round(Math.abs(b-a)*r/10)),f=(t,R)=>{const A=mix(a,b,t);if(POSTS.some(q=>hypot(q[0]-c.x-sin(A)*R,q[1]-c.z-cos(A)*R)<5))R+=1.3;const x=c.x+sin(A)*R,z=c.z+cos(A)*R;W.push(rnd()<stops?[x,z,null,{t:rr(3,8),a:R===r?A+PI:A,does:pick(['hips','listen','idle'])}]:[x,z])};for(let i=0;i<=n;i++)f(i/n,r);for(let i=n;i>=0;i--)f(i/n,q);return W};
/* there and back again on a straight way, each time on the right */
export const line=(x0,z0,x1,z1,w)=>{const L=hypot(x1-x0,z1-z0),u=(x1-x0)/L,v=(z1-z0)/L,n=max(1,Math.round(L/12)),W=[];for(let i=0;i<=n;i++)W.push([mix(x0,x1,i/n)-v*w,mix(z0,z1,i/n)+u*w]);for(let i=n;i>=0;i--)W.push([mix(x0,x1,i/n)+v*w,mix(z0,z1,i/n)-u*w]);return W};
const somebody=()=>{const q=rnd();return q<.08?ROLE.courier():q<.17?ROLE.engineer():q<.25?one({load:'crate',sex:'m'}):q<.36?one({load:pick(['basket','bag'])}):q<.43?ROLE.lady():q<.50?ROLE.birder():q<.54?ROLE.scholar(undefined):q<.62?ROLE.travel():{...one({}),say:rnd()<.3?'stroll':'any'}};
const pals=(x,z)=>{const q=rnd();q<.20?ladies(x,z,rnd()<.4?3:2):q<.46?group(x,z,people(rnd()<.35?3:2),'friends'):q<.56?group(x,z,[ROLE.vendor(),one({load:'crate',sex:'m'})],'trade'):q<.64?group(x,z,[one({sex:'w',old:false}),ROLE.kid(),ROLE.kid()],'family'):q<.71?group(x,z,[one({old:false,sex:'m'}),one({old:false,sex:'w'})],'lovers'):q<.79?group(x,z,[ROLE.engineer(),ROLE.engineer()],'engine'):q<.86?group(x,z,[ROLE.birder(),one({})],'robots'):q<.92?group(x,z,[ROLE.guard(),ROLE.guard()].map(g=>({...g,fixed:true})),'guards'):put(x,z,rnd()*TAU,rnd()<.5?ROLE.sweep():{...one({old:true}),say:'stroll'})};
/* groups at the kerb of a circle */
const kerb=(c,r,step,f=pals,a0=rnd())=>{const n=Math.round(r*TAU/step);for(let i=0;i<n;i++)for(let k=0;k<6;k++){const a=a0+(i+k*.12)/n*TAU,x=c.x+sin(a)*r,z=c.z+cos(a)*r;if(free(x,z,1.3)){f(x,z,a);break}}};

/* ---- everybody in their place ---- */
const settle=()=>{
 const {south:S,clock:C,station:G,ring:R,garden:A,boiler:B,foundry:F,turning:Q,docks:D,terrace:T_}=P_;
 /* ---- the terrace: those who have just come, and those who show them round ---- */
 put(4.6,306.6,PI-.5,{...ROLE.conductor('m'),does:'offer',say:'travel',hello:'Welcome to the Clockwork City! Keep your arms inside and your watch wound.'});
 group(-7,320,[ROLE.travel('m'),ROLE.travel('w')],'travel');group(8.5,328,[ROLE.travel('w'),ROLE.travel('m'),ROLE.kid()],'travel');group(-9,336,people(2),'friends');group(-18.5,327,[ROLE.scholar('m'),ROLE.scholar('w')].map(o=>({...o,tells:'read',quiet:'read'})),'study');
 for(const[x,z,o]of[[-13,311.9,{...one({}),does:'browse'}],[13,311.9,{...ROLE.kid(),does:'browse'}]])put(x,z,PI,{...o,say:'view'});ladies(18,333,2);for(const s of[-1,1])put(s*4.2,306.4,PI,{...ROLE.guard(),fixed:true});
 walker(ROLE.porter(),[[1.5,342],[1.5,312],[-1.5,312],[-1.5,342]]);
 /* ---- the market round the fountain ---- */
 STALLS.forEach(({x,z,ry,i},n)=>{const w=['clocks','orrery','birds','fruit','bread','oil'][i],X=x-sin(ry)*1.15,Z=z-cos(ry)*1.15;put(X,Z,ry,{...(w==='bread'?ROLE.baker():w==='birds'?{...ROLE.birder(),greet:null}:ROLE.vendor()),does:rnd()<.7?'offer':'hips',say:w,fixed:true});
  const o=rr(-.6,.6),b=rnd()<.5,u=x+sin(ry)*1.5+cos(ry)*o,v=z+cos(ry)*1.5-sin(ry)*o;put(u,v,ry+PI,{...one(b?{}:{load:pick(['bag','basket'])}),say:'shop',does:b?'browse':undefined});if(n%3===0)put(u+cos(ry)*1.0,v-sin(ry)*1.0,ry+PI+.3,{...one({}),say:'shop',does:pick(['hips','listen'])})});
 for(let i=0;i<7;i++)walker(i%2?somebody():one({load:'bag'}),i<4?arc(S,i*1.6,i*1.6+TAU*.93,16.5+i%2*.5,16.9-i%2*.5):arc(S,i*2.1,i*2.1+TAU*.93,8.2,8.9));for(let i=0;i<4;i++)folk({...ROLE.kid(),job:'chase',x:0,z:0,pace:2.5,hours:3,from:i*2,way:Array.from({length:8},(_,j)=>[S.x+sin(j/8*TAU)*6.2,S.z+cos(j/8*TAU)*6.2])});
 group(S.x+5.5,S.z+17,people(3),'friends');ladies(S.x-6.5,S.z-16.5,3);put(S.x+7.6,S.z+3.5,-1.8,{...one({wear:['hairC','bowler','sleeve','vest','lute'],sex:'m'}),does:'lute',say:'inn',greet:null});
 /* ---- the streets ---- each round wheel has its ring, and ways from there to the bridges */
 const streets=(p,r,w,n,step)=>{for(let i=0;i<n;i++){const a=rnd()*TAU,b=a+rr(.5,1.6)*(rnd()<.5?1:-1),o=(w-1.5)*rr(.35,1);walker(somebody(),arc(p,a,b,r+o,r-o),rnd()<.3?{...one({}),side:.72}:undefined)}kerb(p,r+w-1.25,step)};
 streets(S,45,3.4,15,38);streets(C,47,5,18,34);streets(R,113,4.6,18,70);streets(A,26,2.6,7,52);streets(B,26,3,8,40);streets(F,27,3.2,8,46);streets(Q,49.8,3.4,10,48);
 for(const b of BRIDGES){if(b.kind==='stairs')continue;const e=b.w>5?3:b.w>3.6?2:1;for(let i=0;i<e+(b.w>5?2:0);i++)walker(somebody(),line(b.x0-b.dx*5,b.z0-b.dz*5,b.x1+b.dx*5,b.z1+b.dz*5,min(b.w-2.05,1.0+i*.85)),rnd()<.3?{...one({}),side:.7}:undefined);
  if(b.w>5)for(const[t,s]of[[.35,1],[.62,-1],[.66,-1]]){const x=mix(b.x0,b.x1,t)+b.dz*s*(b.w-.95),z=mix(b.z0,b.z1,t)-b.dx*s*(b.w-.95);put(x,z,atan2(b.dz*s,-b.dx*s),{...one({}),does:'rail',say:t>.6?'lovers':'view'})}}
 for(const[t,n]of[[5,2],[0,2]])for(let i=0;i<n;i++){const o=(i?-1:1);walker(somebody(),line(S.x,S.z+(t?22:-22),S.x,S.z+(t?70:-70),2+i*1.6))}
 /* Gear Street, between the bridge and the station */for(let i=0;i<7;i++)walker(i%3===0?ROLE.travel():i%3===1?ROLE.porter():somebody(),line(G.x-76,G.z,G.x+10,G.z,1.6+i*.95),i%2?undefined:{...one({}),side:.72});for(const[x,z]of[[-62,7],[-44,-7.2],[-26,7],[-12,-7.2],[6,6.8]])if(free(G.x+x,G.z+z,1.2))pals(G.x+x,G.z+z);for(let i=0;i<4;i++)walker(somebody(),line(G.x-38,G.z+(i%2?12:-12),G.x-38,G.z+(i%2?76:-76),1.3+i*.3));
 /* ---- the square: some always stand and look up ---- */
 for(let i=0;i<7;i++){const a=-.42+i*.14,r=33+(i%3)*1.9,x=C.x+sin(a)*r,z=C.z+cos(a)*r;if(Math.abs(x)>2.2||1)put(x,z,a+PI,{...one({}),does:pick(['point','listen','hips','idle']),say:pick(['any','view','stroll'])})}group(C.x+30,C.z+19,[ROLE.travel('m'),ROLE.travel('w'),ROLE.kid()],'travel');group(C.x-27,C.z+22,[ROLE.scholar('m'),ROLE.scholar('w')],'study');for(let i=0;i<3;i++)folk({...ROLE.kid(),job:'chase',x:0,z:0,pace:2.5,hours:3,from:i*2,way:[[25,16],[31,10],[35,18],[30,27],[22,26]].map(([x,z])=>[C.x+x,C.z+z])});
 for(const s of[-1,1]){put(C.x+s*4.4,C.z+22.8,0,{...ROLE.guard(),fixed:true});put(C.x+22.8,C.z+s*4.4,PI/2,{...ROLE.guard(),fixed:true})}
 /* in the hall at the foot, in the chamber behind the dials, and down at the heart */
 group(C.x+7.6,C.z+7.4,[ROLE.travel('w'),ROLE.keeper('m')],'study');put(C.x-7.4,C.z+7.8,2.4,{...one({}),does:'point',say:'view'});put(C.x+4.6,C.z-4.2,.6,{...ROLE.conductor('w'),does:'hips',hello:'The lift goes up to the clock and down to the heart. Look north for up, south for down.'});
 {const y=TOWER.room,o={exact:y+.03,lvl:y};put(C.x-7.6,C.z-7.4,-.6,{...ROLE.keeper('m'),...o,fixed:true,does:'hips',hello:'Ah, a visitor. You want to pull the lever. Everybody wants to pull the lever. Go on.'});put(C.x+6.2,C.z+6.0,.8,{...ROLE.keeper('w'),...o,does:'point'});put(C.x+6.0,C.z-6.4,2.4,{...ROLE.engineer('m'),...o,does:'browse'});group(C.x-6.4,C.z+6.4,[ROLE.engineer('w'),ROLE.keeper('m')],'study',o)}
 {const y=HEART.y+.03,o={exact:y,lvl:HEART.y},at=(a,r)=>[HEART.x+sin(a)*r,HEART.z+cos(a)*r];for(let i=0;i<8;i++){const a=i/8*TAU+.2,[x,z]=at(a,11);put(x,z,a+PI,{...(i%2?ROLE.stoker():one({sex:'m',wear:['hairB','goggles','bare','apron','vest'],load:'wrench',cloth:['#8a7a64','#3a2e26','#4a3626']})),...o,does:i%2?pick(['offer','palm','hips']):undefined,say:'stoker',fixed:true})}
  for(const a of[.1,1.67,3.3,4.8]){const[x,z]=at(a,31.5);group(x,z,[ROLE.stoker(),ROLE.engineer()],'engine',o)}for(let i=0;i<5;i++)folk({...(i%2?one({sex:'m',load:'crate',wear:['hairB','goggles','bare','vest']}):ROLE.engineer()),job:'walk',x:0,z:0,hours:7,y:HEART.y,hold:true,pace:1.15,from:i*2,does:undefined,way:Array.from({length:12},(_,j)=>{const a=(i%2?j:-j)/12*TAU;return[...at(a,13.3+i*.25),y]})})}
 /* ---- the station ---- */
 {const X=228,Z=HALL.z,see=(x,z,a,o)=>put(X+x,Z+z,a,o);group(X+12,Z-6.5,[ROLE.travel('m'),ROLE.travel('w')],'travel');group(X+26,Z+7,[ROLE.conductor('m'),ROLE.porter()],'train');ladies(X+33,Z-8,2);group(X+58,Z+8.4,people(3),'friends');group(X+72,Z-6.5,[ROLE.conductor('w'),ROLE.travel('m')],'train');group(X+88,Z+7.6,[one({sex:'w'}),ROLE.kid(),ROLE.kid()],'family');group(X+118,Z+7,[ROLE.travel('w'),ROLE.travel('w')],'travel');group(X+128,Z-7,[one({sex:'m'}),one({sex:'w'})],'lovers');group(X+145,Z+6.6,[ROLE.engineer('m'),ROLE.conductor('m')],'train');group(X+160,Z-7,people(3),'friends');
  for(const[x,z,a]of[[47,-11.9,PI],[64,11.9,0],[92,-11.9,PI],[108,11.9,0],[132,11.9,0]])see(x,z,a,{...ROLE.conductor(),fixed:true,does:'hips'});for(const[x,z]of[[30,11.6],[31.4,11.6]])see(x,z,0,{...ROLE.kid(),does:'point',say:'kid'});see(20,10.4,.6,{...ROLE.engineer('m'),hello:'She is twelve tons heavier than she looks, and she looks heavy.'});
  for(const[x,z]of[[40,-4.5],[66,4.6],[96,-4.8],[134,4.6]])see(x+.2,z+(z>0?-2.9:2.9),z>0?0:PI,{...one({load:pick(['bag','case'])}),say:'travel'});
  for(let i=0;i<8;i++){if(i%3===2)continue;const x=46+i*16,s=i%2?1:-1;for(const e of i%2?[-.5,.5]:[.1])see(x+e,s*1.2+(i%2?.02:-.02),i%2?0:PI,{...one({old:i%3===0}),sat:true,fixed:true,exact:HALL.y+.03,greet:null,does:'sit',say:'travel'})}
  for(let i=0;i<13;i++){const o=i%3===0?ROLE.porter():i%3===1?ROLE.travel():somebody(),a=rr(6,70),b=a+rr(40,96);walker(o,line(X+a,Z+(i%2?10.4:-10.4),X+min(b,172),Z+(i%2?10.4:-10.4),.35),i%4===1?{...ROLE.travel(),side:.75}:undefined)}
  for(let i=0;i<9;i++){const z=-26+i*6.4;if(i%4===3)group(LINE_X-5.4,Z+z,[ROLE.travel(),one({})],'travel');else put(LINE_X-3.6,Z+z,PI/2,{...(i%4?ROLE.travel():ROLE.conductor()),does:undefined,say:i%4?'travel':'conductor'})}}
 /* ---- the titan ---- those who watch over it, and those who only come to look */
 {const x=TITAN.x+43,z=TITAN.z,o={exact:12.03,lvl:12};group(x+5,z+4.5,[ROLE.scholar('m'),ROLE.engineer('w')],'titan',o);put(x-6.4,z-3.6,-PI/2,{...one({}),...o,does:'point',say:'titan'});put(x-6.8,z+3.4,-PI/2,{...ROLE.keeper('w'),...o,does:'pray',say:'titan',hello:'It is waiting for something. We take turns to be here when it happens.'});put(x+4.6,z-5,-PI/2-.4,{...ROLE.kid(),...o,does:'idle',say:'titan'});
  for(let i=0;i<9;i++){const a=i/9*TAU+.35,r=R.hole+2.5,q=free(R.x+sin(a)*r,R.z+cos(a)*r,.6);if(q)put(R.x+sin(a)*r,R.z+cos(a)*r,a+PI,{...one({}),does:'rail',say:'titan'})}
  for(let i=0;i<6;i++){const a=i/6*TAU+.55,r=R.hole-6.2;group(R.x+sin(a)*r,R.z+cos(a)*r,i%2?[ROLE.engineer('m'),ROLE.engineer('w')]:[ROLE.stoker(),one({load:'crate',sex:'m'})],i%2?'titan':'engine',{exact:GAL+.03,lvl:GAL})}
  for(let i=0;i<5;i++){const a=i*1.2+.3;folk({...(i%2?ROLE.engineer():one({sex:'m',load:'crate',wear:['hairC','goggles','bare','vest']})),job:'walk',x:0,z:0,hours:7,hold:true,y:GAL,pace:1.15,from:i,does:undefined,way:arc(R,a,a+.9,R.hole-5.2,R.hole-4.3,0).map(w=>[w[0],w[1],GAL+.03])})}
  for(const[z,o]of[[-44,ROLE.travel('m')],[-36,ROLE.conductor('m')],[-26,one({})],[-8,ROLE.travel('w')],[6,ROLE.porter()]])put(-455,z,-PI/2,{...o,does:undefined});group(-451.5,-31,[ROLE.travel('m'),ROLE.scholar('w')],'titan')}
 /* ---- the gardens ---- */
 for(const[a,r,s]of[[.7,20.6,'w'],[2.3,20.8,'m'],[3.9,31.6,'w'],[5.3,31.4,'m']])put(A.x+sin(a)*r,A.z+cos(a)*r,a+(r>25?0:PI),ROLE.garden(s));group(A.x+15,A.z-3,[ROLE.garden('m'),ROLE.garden('w')],'garden');ladies(A.x-14.5,A.z+5,3);group(A.x+6.3,A.z+4.5,[one({sex:'m',old:false}),one({sex:'w',old:false})],'lovers');put(A.x-6,A.z+3,1.9,{...ROLE.scholar('w')});for(let i=0;i<5;i++)walker(i%2?ROLE.lady():somebody(),arc(A,i*1.3,i*1.3+TAU*.93,13.9,14.3,.2));
 /* ---- boilers and the foundry ---- */
 for(const[p,n]of[[B,5],[F,6]]){for(let i=0;i<n;i++)for(let k=0;k<12;k++){const a=rnd()*TAU,r=rr(6,p.r-5),u=sin(a)*r,v=cos(a)*r;if(road(p.id,u,v)>-.6&&free(p.x+u,p.z+v,1.5)){i%2?group(p.x+u,p.z+v,[ROLE.stoker(),ROLE.engineer()],'engine'):put(p.x+u,p.z+v,rnd()*TAU,ROLE.smith());break}}}
 /* ---- the docks ---- */
 group(D.x+9,D.z-3,[ROLE.pilot('m'),ROLE.pilot('w')],'pilots');group(D.x-8,D.z+2,[ROLE.travel('w'),ROLE.travel('m')],'travel');group(D.x-17,D.z+13,[ROLE.pilot('m'),one({load:'crate',sex:'m'})],'pilots');put(D.x+3.4,D.z-36,PI-.3,{...ROLE.pilot('m'),does:'offer',hello:'All aboard for the round trip! Hold your hat. Hold my hat too.'});put(D.x-3.6,D.z-35.6,PI,{...ROLE.conductor('w')});for(const[x,z]of[[-.8,-30],[.8,-29],[-.6,-27.6],[.7,-26.4]])put(D.x+x,D.z+z,PI,{...ROLE.travel(),does:undefined});
 for(const a of[.6,1.9,4.2,5.4])if(free(D.x+sin(a)*38.7,D.z+cos(a)*38.7,.6))put(D.x+sin(a)*38.7,D.z+cos(a)*38.7,a,{...one({}),does:'rail',say:'view'});walker(one({load:'crate',sex:'m'}),[[19,2],[4,-4],[2,-32],[-2,-32],[-4,-4],[20,8]].map(([x,z])=>[D.x+x,D.z+z]));walker(ROLE.courier(),arc(D,-.85,.9,26,24));ladies(D.x+17,D.z+16,2);
};
/* ---- the strike ---- everybody near him turns to the clock, and some say what they think of it */
let said=0;const struck=()=>{said=ST.time;const l=FOLK.filter(p=>!p.hid&&hypot(p.x-P.x,p.z-P.z)<34&&Math.abs(p.y-P.y)<6).sort((a,b)=>hypot(a.x-P.x,a.z-P.z)-hypot(b.x-P.x,b.z-P.z));
 l.slice(0,18).forEach((p,i)=>{p.gaze=5+rnd()*3;if(i<9&&p.set.free&&!p.sat&&!p.once&&p.job!=='chase'&&rnd()<.7)play(p,pick(['cheer','point','startle','laugh','palm']),{once:p.job==='work'&&p.does||p.set.stay,over:.25,anew:true})});
 l.slice(0,10).sort(()=>rnd()-.5).slice(0,2).forEach((p,i)=>setTimeout(()=>{if(ST.mode==='play'&&!p.hid)speak(p,pick(WORDS.STRIKE))},600+i*1900))};
/* built with the city, and moved with it */
export const invite=()=>{seed=2121;const w={HELLO:{...WORDS.HELLO,late:[...WORDS.HELLO.any,...WORDS.HELLO.late]},BOTHER:WORDS.BOTHER,CHAT:WORDS.CHAT};change('clock',w);build('clock');settle();onGround(floor);refresh();if(!MACHINE.hooks.includes(struck))MACHINE.hooks.push(struck)};
export const moveFolk=dt=>{change('clock');live(dt);draw(dt);words(dt)};
