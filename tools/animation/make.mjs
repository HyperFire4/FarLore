/* Turns the Mixamo FBX files into public/hero-anim.json. Run: node make.mjs <folder with the FBX files> <out.json> */
import fs from 'fs';
import {T,clip,fk,ix,names,rest} from './read.mjs';
const F={run:'Standard_Run.fbx',start:'Start_Walking.fbx',idle:'Neutral_Idle.fbx',jump:'Jump.fbx',sit:'Male_Sitting_Pose.fbx',land:'Falling_To_Landing.fbx',fall:'Falling_Idle.fbx',tread:'Treading_Water.fbx',edge:'Swimming_To_Edge.fbx',swim:'Swimming.fbx',stop:'Stop_Walking.fbx'};
const C={};for(const k in F)C[k]=clip(F[k]);
const Qn=a=>new T.Quaternion(...a).normalize();
const dist=(a,b)=>{let s=0;a.q.forEach((q,i)=>{const d=Math.abs(q[0]*b.q[i][0]+q[1]*b.q[i][1]+q[2]*b.q[i][2]+q[3]*b.q[i][3]);s+=1-d});return s+Math.abs(a.h[1]-b.h[1])*.02};
/* cut a loop and spread the small mismatch over the whole cycle */
const loop=(W,a,b)=>{const L=b-a,o=[];const d=[0,1,2].map(j=>W[b].h[j]-W[a].h[j]);for(let f=0;f<L;f++){const k=f/L,F=W[a+f];o.push({h:[F.h[0]-W[a].h[0]*0-d[0]*k,F.h[1]-d[1]*k,F.h[2]-W[a].h[2]-d[2]*k],q:F.q.map((v,i)=>{const e=Qn(W[a].q[i]).multiply(Qn(W[b].q[i]).invert());return new T.Quaternion().slerp(e.w<0?new T.Quaternion(-e.x,-e.y,-e.z,-e.w):e,k).multiply(Qn(v)).toArray()})})}o.travel=d[2];return o};
const best=(W,i0,i1,l0,l1)=>{let r=[9e9];for(let i=i0;i<i1;i++)for(let j=i+l0;j<W.length&&j<=i+l1;j++){const d=dist(W[i],W[j]);if(d<r[0])r=[d,i,j]}return r};
const phase=c=>{const z=c.map(f=>{const p=fk(f);return p[ix('LeftFoot')].z-p[ix('RightFoot')].z}),m=z.indexOf(Math.max(...z));const o=[...c.slice(m),...c.slice(0,m)];o.m=m;o.travel=c.travel;return o};
const every=(c,n)=>{const o=c.filter((_,i)=>i%n===0);o.travel=c.travel;return o};
const speed=(c,s)=>{const P=c.map(fk),v=[];for(let f=0;f<c.length;f++)for(const S of['Left','Right']){const i=ix(S+'ToeBase'),A=P[f][i],B=P[(f+1)%c.length][i];if(A.y<3&&B.y<3)v.push((A.z-B.z)*30)}v.sort((x,y)=>x-y);return v[v.length>>1]};
const near=(f,c)=>{let r=[9e9,0];c.forEach((g,i)=>{const d=dist({...f,h:[0,0,0]},{...g,h:[0,0,0]});if(d<r[0])r=[d,i]});return r};
const out={};
{const[,a,b]=best(C.start,35,65,24,44),w=loop(C.start,a,b);const wl=phase(w);out.walk={c:wl,fps:30,speed:speed(wl)};
 out.start={c:C.start.slice(16,a+1),fps:30,z:1,to:((w.length-wl.m)%w.length)/w.length};console.log('walk',a,b,w.length,'start ends at phase',out.start.to)}
{const r=phase(loop(C.run,0,C.run.length-1));out.run={c:r,fps:30,speed:speed(r)};
 for(const f of[0,1,2,3,4,20,22,24,26,28,30,32,33])console.log('jump',f,'run frame',near(C.jump[f],r).map(v=>+v.toFixed(3)))}
out.idle={c:every(loop(C.idle,0,C.idle.length-1),2),fps:15};
out.stop={c:C.stop.slice(28,63),fps:30,z:1};
out.jump={c:C.jump.map(f=>({...f,h:[f.h[0],f.h[1],0]})),fps:30};
out.fall={c:every(loop(C.fall,0,C.fall.length-1),2),fps:30*(15/29)};
out.land={c:C.land.slice(0,44).map(f=>({...f,h:[f.h[0],f.h[1],0]})),fps:30};
out.tread={c:every(loop(C.tread,0,90),2),fps:15};
{const s=loop(C.swim,0,88);out.swim={c:every(s,2),fps:15,speed:s.travel/(88/30)}}
{const r=best(C.edge,96,125,20,50);console.log('edge loop',r);out.edge={c:every(C.edge.slice(44,r[2]+1),2),fps:15,z:1,loop:(r[1]-44)/2}}
out.sit={c:[C.sit[0]],fps:30};
for(const k of['walk','run','idle','tread','swim'])console.log(k,out[k].c.length,'speed',out[k].speed);
const moving=names.map((n,i)=>i).filter(i=>!C.run.missing.includes(names[i])),enc=({c,z,...m})=>{const A=new Int16Array(c.length*moving.length*4);let k=0;for(const f of c)for(const i of moving){const q=Qn(f.q[i]).toArray();for(const v of q)A[k++]=Math.round(v*32767)}const z0=z?c[0].h[2]:0;return{n:c.length,...m,h:c.flatMap(f=>[f.h[0],f.h[1],f.h[2]-z0].map(v=>+v.toFixed(2))),q:Buffer.from(A.buffer).toString('base64')}};
const clips={};for(const k in out)clips[k]=enc(out[k]);
fs.writeFileSync(process.argv[3]||'public/hero-anim.json',JSON.stringify({bones:rest,moving,clips}));console.log(fs.statSync(process.argv[3]||'public/hero-anim.json').size,Object.entries(clips).map(([k,c])=>k+':'+c.n).join(' '));
