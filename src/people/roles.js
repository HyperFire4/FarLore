/* Who lives here: how each trade dresses, talks and behaves. Everybody is a little different */
/* its own row of random numbers, so that the town around them stays as it is */
let seed=4711;export const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646},pick=l=>l[rnd()*l.length|0];
const fair='#ffd0a4',tan='#e0a578',brown='#a8693f',dark='#7a4a30',rose='#f7c0a0';
const HAIR={[fair]:['#5a3218','#a8542a','#d8a048','#2a1c1a','#7a2f16'],[rose]:['#c8702a','#e0a040','#5a3218','#8a4a1c'],[tan]:['#3a2416','#4a2a18','#1f1614'],[brown]:['#1c1614','#2a1a14'],[dark]:['#1a1412','#231a1a']},GREY='#dcd8d0';
/* upper cloth, lower cloth, trimming: each set goes well together */
const CLOTH=[['#f3e2c0','#2f7a4a','#c23a2e'],['#3a8a8a','#c86a3a','#fff4e0'],['#5a7fae','#8a5a34','#e8b84a'],['#c8503a','#8a2f3a','#fff0d8'],['#e8d8b4','#7a3a2a','#c23a2e'],['#6fa04a','#6a4a34','#f0dca0'],['#4f7fc0','#e0a63a','#fff4e0'],['#e8e0d0','#8a3a4a','#4a6a4a'],['#c8b48a','#4a5a7a','#2f6a4a'],['#c86a8a','#5a7a4a','#fff4e0'],['#d8b060','#2f5a7a','#e8c878'],['#7a5a8a','#3f6a7a','#e0b04a'],['#e08a4a','#4a6a8a','#fff0d0'],['#8fb0a0','#7a4a5a','#f0e0b8']];
const MEN=[['hairA','sleeve','vest'],['hairC','cap','sleeve','satchel'],['hairA','straw','bare','vest'],['hairB','sleeve','cape'],['hairC','bare','vest','beard'],['hairA','sleeve','scarf','tash'],['hairB','bare','satchel'],['hairC','sleeve','robe'],['hairA','sleeve','satchel','cape','tash']],
 WOMEN=[['hairC','bare','skirt'],['hairD','sleeve','skirt','cape'],['hairA','bare','skirt','vest'],['hairB','sleeve','skirt','scarf'],['hairA','straw','bare','skirt'],['hairD','bare','skirt','vest'],['hairC','sleeve','skirt','apron'],['scarfHead','bare','skirt','apron']];
const HANDS=['basket','crate','broom','case','bag','sun','can','rod','book','mug','spear','lute'];
/* somebody nobody has described: made up from the lists. load: what is in their hands */
export const anyone=(o={})=>{const sex=o.sex??(rnd()<.5?'m':'w'),skin=pick([fair,tan,brown,dark,rose]),old=o.old??rnd()<.16,[ca,cb,cc]=o.cloth??pick(CLOTH),wear=[...(o.wear?[...o.wear,...(sex==='w'?['skirt']:[])]:pick(sex==='m'?MEN:WOMEN))];let load=o.load;if(load==='crate'&&sex==='w')load='basket';
 if(load){for(const k of['satchel','cape'])if(wear.includes(k))wear.splice(wear.indexOf(k),1);const r=wear.indexOf('robe');if(r>=0&&load!=='book')wear[r]='vest';wear.push(load)}
 if(old&&sex==='m'&&!wear.includes('beard'))wear.push('beard');
 return{sex,wear,skin,hair:old?GREY:pick(HAIR[skin]),ca,cb,cc,legs:pick(['#4a3a30','#5a4636','#3a3a44','#4a4a38']),face:(sex==='w'?4:0)+(old?3:rnd()*3|0),size:.95+rnd()*.09,stout:.96+rnd()*.13,t:rnd()*6,greet:!load&&(old||rnd()<.2)?'bow':undefined,
  temper:o.temper??(old?pick(['kind','grumpy','proud','grumpy']):pick(['kind','kind','grumpy','grumpy','jolly','jolly','shy','proud'])),say:load==='basket'||load==='bag'?'shop':load==='crate'?'load':'any'}};
const hair=()=>pick(['hairA','hairB','hairC']),her=()=>pick(['hairA','hairB','hairC','hairD','scarfHead']);
const of=(sex,m,w,o={},p={})=>{const s=sex??(rnd()<.5?'m':'w');return{...anyone({...o,sex:s,wear:s==='m'?m:w}),...p}};
/* the trades. sex may be left open */
export const ROLE={
 vendor:s=>of(s,[pick([hair(),'cap','straw']),'bare','apron',pick(['tash','beard','vest'])],[her(),'bare','apron',pick(['vest','scarf'])],{},{does:rnd()<.7?'offer':'hips',greet:null}),
 baker:s=>of(s,['chef','bare','apron','tash'],['chef','bare','apron'],{cloth:['#f6efe0','#c8a070','#fff8ea']},{does:'offer',say:'baker',temper:'jolly',stout:1.13,greet:null}),
 inn:s=>of(s,[hair(),'bare','apron','beard','mug'],[her(),'bare','apron','mug'],{cloth:['#c8503a','#6a4a34','#f6efe0']},{does:'drink',say:'inn',temper:'jolly',stout:1.1}),
 guard:s=>of(s,['helm','sleeve','vest','spear'],['helm','sleeve','vest','spear'],{old:false,cloth:['#2f6a8a','#24506a','#e8b84a']},{does:'guard',say:'guard',temper:'guard',greet:null}),
 smith:()=>of('m',[hair(),'bare','apron','beard','hammer'],[],{cloth:['#6a4a3a','#4a3428','#d8a048']},{does:'hammer',say:'smith',stout:1.14,greet:null,temper:'grumpy'}),
 potter:s=>of(s,[hair(),'bare','apron'],[her(),'bare','apron'],{cloth:['#b87a54','#7a4a34','#e0c8a0']},{say:'potter',does:'browse'}),
 scholar:s=>of(s,[pick(['hairC','hairD']),'sleeve','robe','book',pick(['beard','tash'])],[pick(['hairB','hairD']),'sleeve','cape','book'],{cloth:pick([['#4a5a9a','#3a4a7a','#e8b84a'],['#6a4a8a','#4a3a6a','#e0c080'],['#3a6a5a','#2a4a44','#e8d8a0']])},{does:'read',say:'scholar',temper:'proud'}),
 fisher:s=>of(s,['straw','hairA','bare','rod',pick(['beard','vest'])],['straw','hairA','bare','rod'],{},{does:'fish',say:'fish',temper:'grumpy',greet:null}),
 garden:s=>of(s,['straw','hairA','bare','apron','can'],['straw','hairA','bare','apron','can'],{cloth:['#8ab05a','#5a7a3a','#c8a060']},{does:'water',say:'garden',greet:null}),
 sweep:s=>of(s,[pick(['cap','hairD']),'bare','apron','broom'],['scarfHead','bare','apron','broom'],{},{does:'sweep',say:'sweep',greet:'rest',temper:'grumpy'}),
 travel:(s,luggage)=>of(s,['hairC',pick(['cap','sleeve']),'sleeve',pick(['vest','scarf']),...(luggage==='pack'?['pack']:[])],[pick(['hairB','hairD']),'sleeve','scarf',...(luggage==='pack'?['pack']:[])],{load:luggage==='pack'?undefined:luggage??pick(['case','case','bag'])},{say:'travel'}),
 sailor:()=>of('m',[pick(['scarf','cap']),hair(),'bare','vest'],[],{old:false,cloth:pick([['#f3ede0','#2f5a8a','#c8372a'],['#5a8ab8','#2a4a6a','#f3ede0']])},{say:'sailor',temper:'jolly'}),
 captain:()=>of('m',['captain','sleeve','robe','beard'],[],{old:true,cloth:['#2a4a7a','#c8372a','#e8b84a']},{say:'master',temper:'proud',greet:'bow'}),
 dock:()=>of('m',[pick(['cap','hairB']),'bare','vest',pick(['tash','scarf'])],[],{old:false,cloth:['#b88a5a','#6a4a34','#c8503a']},{say:'dock',temper:'grumpy',stout:1.08}),
 lady:()=>of('w',[],[pick(['hairB','hairD']),'sleeve','sun'],{old:false,cloth:pick([['#e8a0b0','#a84a6a','#fff4e0'],['#a0c0e0','#4a6aa0','#fff4e0'],['#f0d890','#b86a3a','#fff4e0']])},{temper:'proud',say:'stroll'}),
 pilgrim:s=>of(s,['hairD','sleeve','robe','cape'],[pick(['hairD','scarfHead']),'sleeve','cape'],{cloth:pick([['#d8cdb0','#8a7a5a','#6a8a5a'],['#b0a0c8','#5a4a7a','#e8d8a0']])},{say:'pilgrim',temper:'kind',greet:'bow'}),
 courier:s=>of(s,['cap','hairC','sleeve','satchel'],['cap','hairA','sleeve','satchel'],{old:false,cloth:['#4f7fc0','#2a4a7a','#e8b84a']},{say:'courier',temper:'busy'}),
 bard:s=>of(s,['cap','hairC','sleeve','lute'],['hairC','sleeve','lute'],{old:false},{does:'lute',say:'song',greet:null,temper:'jolly'}),
 oracle:()=>of('w',[],['scarfHead','sleeve','cape'],{old:true,cloth:['#5a3a8a','#3a2a5a','#e8b84a']},{say:'oracle',does:'gossip',temper:'proud'}),
 pick:s=>of(s,['straw','hairA','bare'],['scarfHead','bare','apron'],{load:'basket'},{say:'pick'}),
 lake:s=>of(s,['cap','hairB','bare','beard'],[her(),'bare','apron'],{},{say:'lake'}),
};
/* a child, much alike but for hair and clothes. It has a large head and short legs */
let kids=0;export const child=()=>{const g=kids++%2,skin=pick([fair,rose,tan,brown,dark]);return{sex:g?'w':'m',wear:g?[pick(['hairB','hairC']),'bare','skirt']:[pick(['hairA','hairB']),'bare',pick(['scarf','vest'])],skin,hair:pick(HAIR[skin]),...(([ca,cb,cc])=>({ca,cb,cc}))(pick([['#e86a3a','#8a5a34','#3a9ad8'],['#f08aa8','#c84a7a','#fff4f0'],['#f0d060','#3a7a5a','#fff'],['#7fb0d8','#e0a63a','#fff4e0'],['#8ab05a','#6a4a34','#fff']])),legs:'#4a3a30',face:g?pick([5,6]):pick([1,2]),size:.55+rnd()*.08,head:1.28,temper:'kid',say:'kid',t:rnd()*5}};
