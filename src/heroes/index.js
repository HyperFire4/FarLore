/* The characters one can play. Only the one being played is loaded, dressed and drawn */
import {WHO} from '../world/hero.js';
import {ST,P} from '../world/state.js';
import {restart} from '../world/animation.js';
import {setSize} from '../world/hero.js';
export const HEROES=[
  {id:'rider',name:'Vayren',title:'The Wind Rider',text:'Gathers the wind and leaps high over the roofs, then travels far on the great leaf.',load:null},
  {id:'assassin',name:'Corvin',title:'The Assassin',text:'Swings between towers on two grapple guns. Fights with raven blades, hooks, shadows and a night full of ravens.',ability:'Swing',load:()=>import('./assassin.js')},
  {id:'prince',name:'Ignis',title:'The Flame Prince',text:'Calls a bow of living fire into his hand, and his cape unfolds into burning wings. Fights with rain and rings of fire, and with a giant king of flame.',aim:true,
    hint:['Click or press Q to call the bow. Hold Q or the right mouse button to draw, let go to shoot at the dot. E puts the bow away. Keys 1, 2 and 3 are his special attacks, R calls the First King. Jump twice to fly, hold Shift to dive.','Press Bow to call it. Hold to draw, let go to shoot at the dot. Put away does just that. The other buttons are his special attacks. Jump twice to fly, then hold Dive.'],load:()=>import('./prince.js')},
];
/* the picture of each on the choice of characters is public/heroes/<id>.webp */
const ready={rider:{body:WHO.body,head:WHO.head,faceM:WHO.faceM,FT:WHO.FT,kit:null,leap:true}};WHO.leap=true;
export const heroNow=()=>HEROES.find(h=>h.id===WHO.id);
export const setHero=async id=>{const h=HEROES.find(o=>o.id===id);if(!h||id===WHO.id)return;
  if(!ready[id]){const m=await h.load();ready[id]=await m.make()}
  P.fling=P.flip=0;WHO.kit?.off();for(const m of[...WHO.body,...WHO.head])m.visible=false;P.charge=0;P.leap=null;Object.assign(WHO,{id,leap:false},ready[id]);for(const m of WHO.body)m.visible=true;for(const m of WHO.head)m.visible=!ST.FPV;setSize(WHO.kit?.size);WHO.kit?.on();restart();return true};
