/* The assassin's own moves, from Mixamo, into public/assassin-anim.json. Run: node assassin.mjs <folder with the FBX files> <out.json>
   The folder also needs Standard_Run.fbx, which gives the skeleton */
import fs from 'fs';
import {T,clip,ix,names,fk} from './read.mjs';
import {loop,phase,every,speed,near,packer} from './cut.mjs';
const C={};for(const[k,f]of Object.entries({run:'Standard_Run',nrun:'Run',njump:'Jump',nsneak:'SneakWalk',nwall:'WallRun',ncrouch:'CrouchingIdle',nidle:'NinjaIdle',nfidget:'NinjaIdle1',nflip:'FrontFlip',ntwist:'FrontTwistFlip',nland:'HardLanding',nrope:'RopeSwinging'}))C[k]=clip(f+'.fbx');
const out={},flat=c=>c.map(f=>({...f,h:[f.h[0],f.h[1],0]})),still=c=>c.map(f=>({...f,h:[0,f.h[1],0]}));
{const r=phase(loop(C.nrun,0,C.nrun.length-1));out.nrun={c:r,fps:30,speed:r.travel/(r.length/30)};
 console.log('jump to run',[0,1,2,18,19,20,21,22,23].map(f=>{const[d,i]=near(C.njump[f],r);return f+'>'+(i/r.length).toFixed(2)+'('+d.toFixed(1)+')'}).join(' '))}
{const r=phase(loop(C.nsneak,0,C.nsneak.length-1));out.nsneak={c:r,fps:30,speed:r.travel/(r.length/30)}}
out.njump={c:flat(C.njump),fps:30};
out.nidle={c:every(loop(C.nidle,0,C.nidle.length-1),2),fps:15};
out.ncrouch={c:every(loop(C.ncrouch,0,C.ncrouch.length-1),5),fps:6};
out.nfidget={c:every(C.nfidget,2),fps:15};
out.nflip={c:still(C.nflip.slice(14,46)),fps:30};out.ntwist={c:still(C.ntwist.slice(15,43)),fps:30};
out.nland={c:flat(C.nland),fps:30,z:1};
out.nrope={c:still(C.nrope.slice(16,64)),fps:30};out.nwall={c:still(C.nwall.slice(2,20)),fps:30};
for(const k of['nrun','nsneak'])console.log(k,out[k].c.length,out[k].speed);
{const c=C.nwall;for(const i of[4,7,10,13,16]){const p=fk(c[i]);console.log('wall',i,'feet to the side',(p[ix('LeftToeBase')].x-c[i].h[0]).toFixed(0),(p[ix('RightToeBase')].x-c[i].h[0]).toFixed(0),'head',(p[ix('Head')].x-c[i].h[0]).toFixed(0))}}
const enc=packer(names.map((_,i)=>i).filter(i=>!C.run.missing.includes(names[i]))),clips={};for(const k in out)clips[k]=enc(out[k]);
fs.writeFileSync(process.argv[3],JSON.stringify({clips}));console.log(fs.statSync(process.argv[3]).size,Object.entries(clips).map(([k,c])=>k+':'+c.n).join(' '));
