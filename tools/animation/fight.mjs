/* The assassin's fighting moves from Mixamo, laid over the hand-keyed ones of poses.mjs in public/assassin-fight.json (run that one first).
   Run from the repository: node tools/animation/fight.mjs <folder with the FBX files and Standard_Run.fbx> [look] */
import fs from 'fs';
import {clip,names,fk,ix} from './read.mjs';
const n=process.argv[3];const c=clip(n+'.fbx');console.log(n,c.length,'missing',c.missing.join());
for(let f=0;f<c.length;f+=3){const p=fk(c[f]),r=i=>[p[ix(i)].x-c[f].h[0],p[ix(i)].y,p[ix(i)].z-c[f].h[2]].map(v=>v.toFixed(0)).join();console.log(f,'hip',c[f].h.map(v=>v.toFixed(0)).join(),'L',r('LeftHand'),'R',r('RightHand'))}
