/* The characters one can play. Only the one being played is loaded, dressed and drawn */
import {WHO} from '../world/hero.js';
import {ST,P} from '../world/state.js';
import {restart} from '../world/animation.js';
import {setSize} from '../world/hero.js';
export const HEROES=[
  {id:'rider',name:'Vayren',title:'The Wind Rider',text:'Leaps high over the roofs and surfs the sky on a blade of wind. His sword cuts the air itself, and the cut lands wherever he aims.',aim:true,
    hint:['Click or press Q to cut the air at the dot. Hold Q or the right mouse button and let go for one great cut. Keys 1, 2 and 3 are his special attacks, R calls the Storm Shrine. Hold Space to leap with the wind.','Press Cut to cut the air at the dot, hold it for one great cut. The other buttons are his special attacks. Hold Jump to leap with the wind.'],load:()=>import('./rider.js')},
  {id:'assassin',name:'Corvin',title:'The Assassin',text:'Swings between towers on two grapple guns. Fights with raven blades, hooks, shadows and a night full of ravens.',ability:'Swing',load:()=>import('./assassin.js')},
  {id:'prince',name:'Ignis',title:'The Flame Prince',text:'Calls a bow of living fire into his hand, and his cape unfolds into burning wings. Fights with rain and rings of fire, and with a giant king of flame.',aim:true,
    hint:['Click or press Q to call the bow. Hold Q or the right mouse button to draw, let go to shoot at the dot. E puts the bow away. Keys 1, 2 and 3 are his special attacks, R calls the First King. Jump twice to fly, hold Shift to dive.','Press Bow to call it. Hold to draw, let go to shoot at the dot. Put away does just that. The other buttons are his special attacks. Jump twice to fly, then hold Dive.'],load:()=>import('./prince.js')},
  {id:'naia',name:'Naia',title:'The Tide Princess',text:'Throws her trident and appears where it lands, in a burst of water. She pulls her enemies together, traps them and drowns them.',ability:'Leap',aim:true,
    hint:['Hold F or the right mouse button to aim her trident, let go and she appears where it lands. It works twice in the air, and in a wall she hangs from it. Click or press Q to strike, hold Q to throw it. Keys 1, 2 and 3 are her special attacks, R drowns the world. Jump twice to glide, hold Shift to dive.','Hold Leap to aim her trident, let go and she appears where it lands. It works twice in the air, and in a wall she hangs from it. Press Tide to strike, hold it to throw. The other buttons are her special attacks. Jump twice to glide, then hold Dive.'],load:()=>import('./naia.js')},
];
/* the picture of each on the choice of characters is public/heroes/<id>.webp */
const ready={rider:{body:WHO.body,head:WHO.head,faceM:WHO.faceM,FT:WHO.FT,kit:null,leap:true}};WHO.leap=true;
export const heroNow=()=>HEROES.find(h=>h.id===WHO.id);
/* the first hero can be played from the start. What he does with his sword is fetched once the game runs */
let arming=null;export const arm=()=>arming??=HEROES[0].load().then(m=>m.make()).then(r=>{Object.assign(ready.rider,r);if(WHO.id==='rider'&&!WHO.kit){WHO.kit=r.kit;WHO.kit.on();ST.onHero?.()}}).catch(e=>{arming=null;console.error(e)});
export const setHero=async id=>{const h=HEROES.find(o=>o.id===id);if(!h||id===WHO.id)return;
  if(id==='rider')await arm();if(!ready[id]){const m=await h.load();ready[id]=await m.make()}
  P.fling=P.flip=0;WHO.kit?.off();for(const m of[...WHO.body,...WHO.head])m.visible=false;P.charge=0;P.leap=null;Object.assign(WHO,{id,leap:false},ready[id]);for(const m of WHO.body)m.visible=true;for(const m of WHO.head)m.visible=!ST.FPV;setSize(WHO.kit?.size);WHO.kit?.on();restart();return true};
