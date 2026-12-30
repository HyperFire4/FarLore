/* Regions: separate places, one of them active at a time.
   Everything a place is made of lives in one group plus a few lists. Switching swaps the lists and takes the old place off the
   graphics card, so a second town never slows down the first. */
import {ST} from './state.js';
import {TIMES} from './palette.js';
import * as T from 'three';
import {S,U,sun,amb,cam,place} from './ink.js';
import {REGIONS} from '../places.js';
import {FOL,leafs} from './kit.js';
import {solid,obbs,lamps,bodies,covers} from './solids.js';
import {chunks} from './blocks.js';
import {VARS} from './instancing.js';
import {buildTwins,FAR} from './far.js';
import {FLOCKS} from '../forest/flock.js';
import {LAND} from './land.js';
import {newWorld,useWorld} from './collide.js';
import {hero} from './hero.js';
import {dust} from './dust.js';
import {sky,cloudI,PL} from './ships.js';

const LISTS={chunks,VARS,FLOCKS,FOL,solid,obbs,lamps,bodies,covers};
const KEEP=new Set([sun,sun.target,amb,hero,dust,sky,cloudI,...PL,...leafs]);
/* things that belong to the hero and not to a place, such as ropes: they stay when he travels */
export const keep=(...o)=>{for(const x of o)KEEP.add(x)};
const REG={};
export let A=null;
const fill=(a,b)=>{a.length=0;for(const v of b)a.push(v)};
/* begin: park the active place and start with empty lists. The new place is built into S and the shared lists */
export const begin=land=>{if(A)park(A);A=null;Object.assign(LAND,land);for(const k in LISTS)LISTS[k].length=0;newWorld()};
const park=r=>{r.lists={};for(const k in LISTS)r.lists[k]=LISTS[k].slice();r.world=useWorld(null);if(r.group){/* what was added after it was finished, such as moving lights, belongs to it too */for(const o of [...S.children])if(!KEEP.has(o)&&o!==r.group)r.group.add(o);S.remove(r.group);r.group.traverse(o=>{o.geometry?.dispose();if(o.isInstancedMesh)o.dispose()})}};
/* end: collect what was built. spec: id, title, land, times, look, ground, name, bound, update, spots, letters, lava... */
export const finish=spec=>{buildTwins(chunks);const g=new T.Group();for(const o of [...S.children])if(!KEEP.has(o))g.add(o);S.add(g);spec.group=g;spec.lm=[U.lm.value,U.lmO.value.clone()];REG[spec.id]=spec;activate(spec);return spec};
const activate=r=>{A=r;place(REGIONS[r.id]);Object.assign(LAND,r.land);fill(TIMES,r.times);for(const k in r.look)U[k].value.set(r.look[k]);U.mistK.value.set(...(r.mistK??[7,105,1,.10]));U.deep.value=r.deep??0;/* how far one can see, and the clouds of the first town */cam.far=r.sight??3000;cam.updateProjectionMatrix();FAR.cut=r.sight?.0085:.003;cloudI.visible=!r.sight;sky.visible=!r.sea&&!r.vault;/* the light of lamps, kept as a picture, belongs to one place */if(r.lm){U.lm.value=r.lm[0];U.lmO.value.copy(r.lm[1])}U.sea.value=r.sea?1:0;reach(r.reach??62)};
/* how far round the player shadows are drawn, in metres. A place with giant buildings needs more */
const reach=n=>{const c=sun.shadow.camera;Object.assign(c,{left:-n,right:n,top:n,bottom:-n,far:n>62?1100:320});c.updateProjectionMatrix();sun.shadow.normalBias=n>62?.22:.1};
export const has=id=>!!REG[id];
export const swap=id=>{const r=REG[id];if(!r||r===A)return;if(A)park(A);for(const k in LISTS)fill(LISTS[k],r.lists[k]);useWorld(r.world);S.add(r.group);activate(r)};
/* a new place failed to build: clear what is there and go back to one that works */
export const abort=id=>{if(A)return;for(const o of [...S.children])if(!KEEP.has(o))S.remove(o);A=null;swap(id)};
export const spec=id=>REG[id];
