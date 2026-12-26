/* The people of the first town: who they are, where they stand, and where they walk.
   The ways themselves are found by tools/people/routes.mjs from STILL and TRIPS, and kept in routes.js. Run it again after a change here */
import {PI,sin,cos,hypot} from '../world/palette.js';
import {PZ,TAU} from '../world/land.js';
import {folk} from './life.js';
import {ROUTES} from './routes.js';

/* its own row of random numbers, so that the town around them stays as it is */
let seed=4711;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646},pick=l=>l[rnd()*l.length|0];
/* when they are out: 1 day, 2 dusk, 4 night */
const DAY=1,EVE=2,NIGHT=4,ALL=7;
const fair='#ffd0a4',tan='#e0a578',brown='#a8693f',dark='#7a4a30',rose='#f7c0a0';
const HAIR={[fair]:['#5a3218','#a8542a','#d8a048','#2a1c1a','#7a2f16'],[rose]:['#c8702a','#e0a040','#5a3218','#8a4a1c'],[tan]:['#3a2416','#4a2a18','#1f1614'],[brown]:['#1c1614','#2a1a14'],[dark]:['#1a1412','#231a1a']},GREY='#dcd8d0';
/* upper cloth, lower cloth, trimming: each set goes well together */
const CLOTH=[['#f3e2c0','#2f7a4a','#c23a2e'],['#3a8a8a','#c86a3a','#fff4e0'],['#5a7fae','#8a5a34','#e8b84a'],['#c8503a','#8a2f3a','#fff0d8'],['#e8d8b4','#7a3a2a','#c23a2e'],['#6fa04a','#6a4a34','#f0dca0'],['#4f7fc0','#e0a63a','#fff4e0'],['#e8e0d0','#8a3a4a','#4a6a4a'],['#c8b48a','#4a5a7a','#2f6a4a'],['#c86a8a','#5a7a4a','#fff4e0'],['#d8b060','#2f5a7a','#e8c878'],['#7a5a8a','#3f6a7a','#e0b04a'],['#e08a4a','#4a6a8a','#fff0d0'],['#8fb0a0','#7a4a5a','#f0e0b8']];
const MEN=[['hairA','sleeve','vest'],['hairC','cap','sleeve','satchel'],['hairA','straw','bare','vest'],['hairB','sleeve','cape'],['hairC','bare','vest','beard'],['hairA','sleeve','scarf','tash'],['hairB','bare','satchel'],['hairC','sleeve','robe'],['hairA','sleeve','satchel','cape','tash']],
 WOMEN=[['hairC','bare','skirt'],['hairD','sleeve','skirt','cape'],['hairA','bare','skirt','vest'],['hairB','sleeve','skirt','scarf'],['hairA','straw','bare','skirt'],['hairD','bare','skirt','vest'],['hairC','sleeve','skirt','apron'],['scarfHead','bare','skirt','apron']];
const HELLO=['Good day to you.','Hello there!','What a lovely day!','Good to see you!','Safe travels, friend.','Have you tried the melons?','The great trees keep us well.','Peace to you.','Off to the market?','Mind the cobbles!','I heard the whale sing last night.','They say the forest glows after dark.','Have you been up the Tree citadel?','My feet! These stairs.','The bread is still warm today.','Is that a new coat?','Nice weather for gliding.','The Great library has a new globe.','Careful by the canal.','Well met, traveller!'],
 LATE=['Good evening.','A fine night for a walk.','The lanterns are pretty, are they not?','Sleep well, traveller.','Off to the night market?','Listen. The forest is humming.','Late again! They will be waiting.'],CRY=['Whoa!','Eek!','Watch out!','Hey, slow down!','Oh my!','Careful!'];
/* somebody nobody has described: made up from the lists */
const anyone=(o={})=>{const sex=o.sex??(rnd()<.5?'m':'w'),skin=pick([fair,tan,brown,dark,rose]),old=rnd()<.16,[ca,cb,cc]=pick(CLOTH),wear=[...pick(sex==='m'?MEN:WOMEN)];let load=o.load;if(load==='crate'&&sex==='w')load='basket';
 if(load){for(const k of['satchel','cape'])if(wear.includes(k))wear.splice(wear.indexOf(k),1);const r=wear.indexOf('robe');if(r>=0)wear[r]='vest';wear.push(load)}
 if(old&&sex==='m'&&!wear.includes('beard'))wear.push('beard');
 return{sex,wear,skin,hair:old?GREY:pick(HAIR[skin]),ca,cb,cc,legs:pick(['#4a3a30','#5a4636','#3a3a44','#4a4a38']),face:(sex==='w'?4:0)+(old?3:rnd()*3|0),size:.95+rnd()*.09,stout:.96+rnd()*.13,hello:pick(HELLO),late:pick(LATE),cry:pick(CRY),t:rnd()*6,greet:!load&&(old||rnd()<.25)?'bow':undefined}};

/* ---- those who stay in one place: x, z, the way they face, the rest. Filled in below ---- */
export const STILL=[];const PEOPLE=[];
const stay=(x,z,a,o)=>{STILL.push([x,z]);PEOPLE.push({x,z,a,...o})};
const as=(sex,wear,[skin,hair,ca,cb,cc,legs='#4a3a30'],o)=>({sex,wear,skin,hair,ca,cb,cc,legs,...o});
const R=(deg,r,x=0,z=PZ)=>[x+sin(deg*PI/180)*r,z+cos(deg*PI/180)*r];
let circle=0;
/* some people standing together, turned to each other. turn: which way the first one stands, in degrees */
const group=(x,z,turn,l,hours=ALL)=>{const g=++circle,r=l.length>2?.85:.62;l.forEach((o,i)=>{const a=turn*PI/180+i*TAU/l.length;stay(x+sin(a)*r,z+cos(a)*r,a+PI,{job:'talk',group:g,hours,...o})})};
const chat=(x,z,turn,n,hours)=>group(x,z,turn,Array.from({length:n},()=>anyone()),hours);
const child=(i,o)=>[as('m',['hairB','bare','scarf'],[fair,'#8a4a1c','#e86a3a','#fff','#3a9ad8'],{face:2,size:.62,head:1.26,hello:'Catch me!'}),as('w',['hairC','bare','skirt'],[rose,'#e8b050','#f08aa8','#c84a7a','#fff4f0'],{face:6,size:.58,head:1.28,hello:'Wait for me!'}),as('m',['hairA','bare','vest'],[dark,'#1a1412','#f0d060','#3a7a5a','#fff'],{face:2,size:.55,head:1.3,hello:'Can you fly?'}),as('w',['hairB','bare','skirt','scarf'],[tan,'#3a2416','#7fb0d8','#e0a63a','#fff4e0'],{face:5,size:.6,head:1.27,hello:'You are it!'}),as('m',['hairC','cap','bare'],[brown,'#1c1614','#8ab05a','#6a4a34','#fff'],{face:1,size:.57,head:1.28,hello:'Faster, faster!'})][i];

/* the market square: stall keepers behind their counters, which stand on a step */
const keeper=(deg,o)=>{const[x,z]=R(deg,14.5);stay(x,z,(deg+180)*PI/180,{lift:.34,fixed:true,hours:DAY|EVE,...o})};
keeper(30,as('m',['hairB','bare','apron','tash'],[brown,'#1c1614','#7a8fb0','#8a5a34','#f0e2c4'],{does:'talk',face:1,hello:'Fresh apples! Sweet as honey!',greet:null}));
keeper(60,as('w',['hairA','bare','skirt','vest','apron'],[fair,'#a8542a','#c8503a','#8a2f3a','#fff0d8'],{does:'talk',face:4,t:3,hello:'Good morning, traveller!',late:'Last ones of the day!'}));
keeper(-30,as('m',['hairD','bare','apron','beard','tash'],[rose,'#e6e2da','#5f7a4a','#8a5a34','#d9c49a'],{does:'idle',face:3,hello:'Best melons in town.',stout:1.12}));
keeper(-60,as('w',['hairD','scarfHead','bare','skirt','apron'],[tan,'#d8d4cc','#7a5a8a','#3f6a7a','#e0b04a'],{does:'talk',face:7,t:1.5,hello:'Come and look, dear!'}));
keeper(120,as('w',['hairB','bare','skirt','vest'],[dark,'#231a1a','#f0c060','#2f6a8a','#fff4e0'],{does:'hips',face:5,hello:'Lemons from the lake!'}));
keeper(150,as('m',['hairA','straw','bare','vest'],[fair,'#5a3218','#e8d8b4','#7a3a2a','#c23a2e'],{does:'talk',face:0,t:4,hello:'Three for a copper!'}));
keeper(-120,as('m',['hairC','cap','bare','apron'],[tan,'#3a2416','#c8503a','#6a4a34','#fff0d8'],{does:'idle',face:2,t:2,hello:'All picked this morning.'}));
keeper(-150,as('w',['hairC','bare','skirt','apron'],[rose,'#e0a040','#6fa04a','#8a5a34','#fff4e0'],{does:'hips',face:6,t:5,hello:'Something for the road?'}));
group(...R(8,9.6),20,[as('m',['hairA','sleeve','vest'],[fair,'#6a3a1c','#f3e2c0','#2f7a4a','#c23a2e'],{face:0,hello:'Oh, hello there!',cry:'Whoa!'}),as('w',['hairC','bare','skirt'],[rose,'#e0a040','#3a8a8a','#c86a3a','#fff4e0'],{face:6,quiet:'hips',cry:'Eek!'}),as('m',['hairC','cap','sleeve','satchel'],[tan,'#3a2416','#5a7fae','#3f7a3a','#d8b060'],{face:2,cry:'Watch out!'})]);
group(...R(-62,10.4),70,[as('m',['hairD','beard','tash','bare','robe'],[fair,'#e6e2da','#8a6a3a','#5a4a8a','#e8b84a'],{face:3,greet:'bow',hello:'Peace to you, young one.'}),as('w',['hairB','sleeve','skirt','cape'],[brown,'#1f1614','#8a3f6a','#3f5fa8','#c8923a'],{face:5})],DAY|EVE);
stay(...R(50,7),50*PI/180,as('m',['hairC','cap','sleeve','lute'],[fair,'#d8923a','#d8503a','#2f8a4a','#ffe0a0'],{does:'lute',face:2,greet:null,hello:'\u266A La la, the wind and the leaf \u266A'}));
stay(...R(-12,11.8),40*PI/180,as('w',['bare','skirt','broom','apron','scarfHead'],[tan,'#8a4a2a','#6a8f5a','#7a5a3a','#d8433a'],{does:'sweep',face:4,greet:'rest',hello:'Mind your feet, please.',hours:DAY|EVE}));
/* from the forest gate down Lantern street */
stay(3.3,-8,-.9,{...anyone({sex:'m'}),greet:'wave',hello:'Welcome to the town of the great trees!',late:'Welcome! The lanterns are lit.'});
chat(-3.1,-14,80,2);chat(-3,-31,60,2);chat(3,-47,10,3,DAY|EVE);chat(-3.1,-66,90,2);chat(-3.2,-90,45,3);
stay(3.4,-76,-1.4,as('m',['hairD','bare','broom','apron','beard'],[tan,'#d8d4cc','#5a7fae','#6a4a34','#d8b060'],{does:'sweep',face:3,greet:'rest',hello:'Every leaf in town ends up here.',hours:DAY}));
/* round the small squares, by the canal and in the upper town */
chat(-71.6,-124.6,30,3);chat(71.8,-123.4,80,2);chat(143.8,-124,20,2,DAY|EVE);chat(-143.6,-131.6,0,3);chat(-34,-125.7,70,2,DAY|EVE);chat(50,-125.8,40,2);
chat(-71.6,-246.4,15,3,EVE|NIGHT);chat(-84.4,-254,50,2);chat(71.4,-254,70,3,EVE|NIGHT);chat(84.8,-246.4,20,2);chat(112,-247.6,80,3,EVE|NIGHT);chat(-112,-252.4,35,2,EVE|NIGHT);
chat(6.8,-245,60,2);chat(-3,-206,20,2,DAY|EVE);chat(3.1,-300,75,2);chat(3,-168,30,2);
/* a song by the open-air theatre */
stay(-52,-293.4,0,as('w',['hairC','sleeve','skirt','lute'],[brown,'#1c1614','#7a5a8a','#3f6a7a','#e0b04a'],{does:'lute',face:5,lift:0,greet:null,hello:'\u266A Seven lanterns, one for you \u266A'}));
for(const d of[-44,-15,14,43]){const[x,z]=R(d,5.3,-52,-293.4);stay(x,z,PI+d*PI/180,{...anyone(),does:'listen',hello:'Shh, listen!',late:'Shh, listen!',greet:null})}
/* the smiths at their anvils */
stay(143.95,-106.7,-PI/2,as('m',['hairB','bare','apron','beard','hammer'],[fair,'#7a2f16','#6a4a3a','#4a3428','#d8a048'],{does:'hammer',lift:.37,face:0,stout:1.14,greet:null,fixed:true,hello:'Mind the sparks!',hours:DAY|EVE}));

/* ---- those who walk: places they pass, x and z, round and round ---- */
export const TRIPS=[];const WALK=[];
const walk=(n,o,...pts)=>{TRIPS.push(pts);WALK.push([n,o])};
const M=[0,-116],G=[0,-6];
walk(4,{},G,M);walk(3,{},[2,-3],[2,-96],[14,-122]);walk(2,{},[-2,-30],M,[-30,-128],[-78,-128]);walk(2,{load:'crate'},[0,-60],[9,-118]);
walk(2,{load:'basket'},R(-60,9),[-60,-128],[-78,-100]);walk(2,{load:'basket'},R(150,10),[0,-180],[0,-230]);walk(3,{},R(180,10),[0,-245]);
walk(2,{},R(60,9),[50,-128],[78,-100],[78,-64]);walk(2,{},R(100,8.6),[100,-128],[140,-128]);walk(2,{load:'crate'},[150,-100],[110,-128],R(80,10));
walk(2,{},R(-90,9),[-100,-128],[-150,-120]);walk(1,{},R(20,9),R(110,9),R(200,9),R(290,9));walk(1,{load:'basket'},R(330,10),R(240,8.4),R(150,8.4),R(70,8.6));walk(1,{},R(0,10.5),R(120,8),R(230,10));
walk(2,{},[-78,-70],[-20,-60],[60,-60]);walk(1,{},[20,-60],[140,-60],[150,-100]);walk(1,{},[-20,-60],[-140,-60],[-150,-100]);
walk(2,{},[-78,-160],[-78,-240],[-30,-250]);walk(2,{},[78,-150],[78,-240],[30,-250]);walk(2,{hours:EVE|NIGHT},[84,-250],[150,-250]);walk(2,{hours:EVE|NIGHT},[-84,-250],[-150,-250]);walk(2,{},[10,-250],[70,-256],[78,-300]);walk(2,{},[-10,-250],[-70,-256],[-78,-300]);
walk(2,{},[0,-260],[0,-330]);walk(2,{},[0,-320],[60,-325],[120,-325]);walk(2,{},[0,-324],[-60,-325],[-120,-325]);walk(1,{load:'basket'},[2,-264],[-2,-316]);
walk(2,{},[150,-140],[150,-190],[150,-128]);walk(1,{load:'crate'},[-150,-140],[-150,-190]);walk(2,{},[40,-128],[78,-160],[78,-190]);walk(2,{},[-40,-128],[-78,-190]);walk(1,{},[-3,-150],[3,-200],[0,-240]);

const ring=(x,z,r,from,n)=>Array.from({length:n},(_,i)=>R(from-360*i/n,r,x,z));
export const settle=()=>{
 for(const o of PEOPLE)folk(o);
 for(const[i,k]of[0,1,2].entries())folk({...child(k),job:'chase',pace:2.1+i*.02,startle:false,hours:DAY|EVE,way:ring(0,PZ,6.9+i*.25,-20-i*22,18)});
 WALK.forEach(([n,o],k)=>{const w=ROUTES[k];if(!w)return;const way=[];for(let i=0;i<w.length;i+=2)way.push([w[i]/10,w[i+1]/10]);
  for(let i=0;i<n;i++)folk({...anyone(o),job:'walk',pace:1+rnd()*.35,hours:o.hours??(rnd()<.42?ALL:DAY|EVE),way,from:Math.floor(way.length*(i+rnd()*.6)/n)%way.length})})};
