/* Turns the Mixamo FBX files into public/hero-anim.json. Run: node make.mjs <folder with the FBX files> <out.json> */
import fs from 'fs';
import {T,clip,fk,ix,names,rest} from './read.mjs';
const F={run:'Standard_Run.fbx',start:'Start_Walking.fbx',idle:'Neutral_Idle.fbx',jump:'Jump.fbx',sit:'Male_Sitting_Pose.fbx',land:'Falling_To_Landing.fbx',fall:'Falling_Idle.fbx',tread:'Treading_Water.fbx',edge:'Swimming_To_Edge.fbx',swim:'Swimming.fbx',stop:'Stop_Walking.fbx',
 sprint:'Sprint.fbx',leap:'Running_Jump.fbx',hurdle:'Unarmed_Jump_Running.fbx',hop:'Jump_1.fbx',brake:'Run_To_Stop.fbx',turn:'Running_Turn_180.fbx',climb:'Braced_Hang_To_Crouch.fbx',sitdown:'Stand_To_Sit.fbx',situp:'Sit_To_Stand.fbx',sitting:'Sitting_Idle.fbx',hang:'Hanging_Idle.fbx',roll:'Falling_To_Roll.fbx',look:'Look_Around.fbx',shrug:'Warrior_Idle.fbx',stretch:'Arm_Stretching.fbx'};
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
const flat=c=>c.map(f=>({...f,h:[f.h[0],f.h[1],0]}));
{const r=phase(loop(C.run,0,C.run.length-1)),q=phase(loop(C.sprint,0,C.sprint.length-1));out.run={c:r,fps:30,speed:speed(r)};out.sprint={c:q,fps:30,speed:q.travel/(q.length/30)};
 /* which moment of the run each move starts from and ends in */
 for(const[k,F]of[['leap',[0,1,2,18,19,20,21,22,23,24]],['hurdle',[2,4,6,8,10,30,33,36,38,40,42]],['brake',[0,1,2,3]],['turn',[0,1,2,18,19,20]]])for(const[n,g]of[['run',r],['sprint',q]])console.log(k,n,F.map(f=>{const[d,i]=near(C[k][f],g);return f+'>'+(i/g.length).toFixed(2)+'('+d.toFixed(1)+')'}).join(' '))}
out.idle={c:every(loop(C.idle,0,C.idle.length-1),2),fps:15};
out.stop={c:C.stop.slice(28,63),fps:30,z:1};
out.leap={c:flat(C.leap),fps:30};out.hurdle={c:flat(C.hurdle),fps:30};out.hop={c:flat(C.hop),fps:30};
out.brake={c:C.brake,fps:30,z:1};out.climb={c:C.climb,fps:30,z:1};out.sitdown={c:C.sitdown.slice(10),fps:30,z:1};out.situp={c:C.situp,fps:30,z:1};out.sitting={c:every(loop(C.sitting,0,C.sitting.length-1),3),fps:10};out.hang={c:every(loop(C.hang,0,C.hang.length-1),2),fps:15};out.roll={c:C.roll.slice(10,60),fps:30,z:1};
/* the turn: take the turning of the hips out and store it, so the game can turn the character itself */
{const B0=new T.Quaternion(...rest[0].q),yaw=[];const c=C.turn.map(f=>{const q=Qn(f.q[0]),d=new T.Vector3(0,0,1).applyQuaternion(q.clone().multiply(B0.clone().invert()));let y=Math.atan2(d.x,d.z);const p=yaw.length?yaw.at(-1):0;while(y-p>Math.PI)y-=2*Math.PI;while(y-p<-Math.PI)y+=2*Math.PI;yaw.push(y);return{f,y}});
 const w=yaw.map((_,i)=>{if(i===0)return 0;let s=0,k=0;for(let j=-2;j<=2;j++){const m=Math.max(0,Math.min(yaw.length-1,i+j)),g=3-Math.abs(j);s+=yaw[m]*g;k+=g}return s/k});w[w.length-1]=yaw.at(-1);console.log('turn yaw',w.map(v=>v.toFixed(2)).join(' '));
 out.turn={c:c.map(({f},i)=>{const r=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-w[i]);return{h:f.h,q:[r.multiply(Qn(f.q[0])).toArray(),...f.q.slice(1)]}}),fps:30,z:1,yaw:w.map(v=>+v.toFixed(3))}}
out.fall={c:every(loop(C.fall,0,C.fall.length-1),2),fps:30*(15/29)};
out.land={c:C.land.slice(0,44).map(f=>({...f,h:[f.h[0],f.h[1],0]})),fps:30};
out.tread={c:every(loop(C.tread,0,90),2),fps:15};
{const s=loop(C.swim,0,88);out.swim={c:every(s,2),fps:15,speed:s.travel/(88/30)}}
{const r=best(C.edge,96,125,20,50);console.log('edge loop',r);out.edge={c:every(C.edge.slice(44,r[2]+1),2),fps:15,z:1,loop:(r[1]-44)/2}}
for(const k of['walk','run','sprint','idle','tread','swim'])console.log(k,out[k].c.length,'speed',out[k].speed);
const moving=names.map((n,i)=>i).filter(i=>!C.run.missing.includes(names[i])),enc=({c,z,...m})=>{const A=new Int16Array(c.length*moving.length*4);let k=0;for(const f of c)for(const i of moving){const q=Qn(f.q[i]).toArray();for(const v of q)A[k++]=Math.round(v*32767)}const z0=z?c[0].h[2]:0;return{n:c.length,...m,h:c.flatMap(f=>[f.h[0],f.h[1],f.h[2]-z0].map(v=>+v.toFixed(2))),q:Buffer.from(A.buffer).toString('base64')}};
const fix=o=>{const r={};for(const k in o)r[k]=enc(o[k]);return r},save=(f,o)=>{fs.writeFileSync(f,JSON.stringify(o));console.log(f,fs.statSync(f).size,Object.entries(o.clips).map(([k,c])=>k+':'+c.n).join(' '))};
const file=process.argv[3]||'public/hero-anim.json';save(file,{bones:rest,moving,clips:fix(out)});
/* small habits while standing still. Loaded later, because nobody needs them in the first seconds */
save(file.replace('anim','habits'),{clips:fix({look:{c:every(C.look,4),fps:7.5},shrug:{c:every(C.shrug.slice(110,250),3),fps:10},stretch:{c:every(C.stretch.slice(0,200),3),fps:10}})});
