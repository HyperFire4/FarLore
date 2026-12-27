/* The Flame Prince's moves with the bow, from Mixamo, into public/archer-anim.json. Run: node archer.mjs <folder with the FBX files> <out.json>
   The folder also needs Standard_Run.fbx, which gives the skeleton. All of them meet in one stance, so they can follow each other in any order */
import fs from 'fs';
import {clip,names} from './read.mjs';
import {every,packer} from './cut.mjs';
const C={};for(const[k,f]of Object.entries({draw:'Draw_Arrow',aim:'Aim_Overdraw',recoil:'Aim_Recoil'}))C[k]=clip(`Standing_${f}.fbx`);
const out={};for(const k of['draw','recoil'])out['b'+k]={c:C[k],fps:30};
out.baim={c:every(C.aim,4),fps:7.5};
const run=clip('Standard_Run.fbx'),enc=packer(names.map((_,i)=>i).filter(i=>!run.missing.includes(names[i]))),clips={};for(const k in out)clips[k]=enc(out[k]);
fs.writeFileSync(process.argv[3],JSON.stringify({clips}));console.log(fs.statSync(process.argv[3]).size,Object.entries(clips).map(([k,c])=>k+':'+c.n).join(' '));
