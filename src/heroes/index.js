/* The characters one can play. Only the one being played is loaded, dressed and drawn */
import {WHO} from '../world/hero.js';
import {ST,P} from '../world/state.js';
import {restart} from '../world/animation.js';
export const HEROES=[
  {id:'rider',name:'Wind Rider',text:'Travels far on the great leaf.',load:null},
  {id:'assassin',name:'Assassin',text:'Swings between towers on two grapple guns. Runs faster, and sneaks as a shadow.',ability:'Swing',load:()=>import('./assassin.js')},
];
/* the picture of each on the choice of characters is public/heroes/<id>.webp */
const ready={rider:{body:WHO.body,head:WHO.head,faceM:WHO.faceM,FT:WHO.FT,kit:null}};
export const heroNow=()=>HEROES.find(h=>h.id===WHO.id);
export const setHero=async id=>{const h=HEROES.find(o=>o.id===id);if(!h||id===WHO.id)return;
  if(!ready[id]){const m=await h.load();ready[id]=await m.make()}
  P.fling=P.flip=0;WHO.kit?.off();for(const m of[...WHO.body,...WHO.head])m.visible=false;Object.assign(WHO,{id},ready[id]);for(const m of WHO.body)m.visible=true;for(const m of WHO.head)m.visible=!ST.FPV;WHO.kit?.on();restart();return true};
