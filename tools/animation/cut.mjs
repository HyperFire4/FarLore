/* Shared by the scripts that cut the Mixamo clips: loops, phases and packing */
import {T,fk,ix} from './read.mjs';
export const Qn=a=>new T.Quaternion(...a).normalize();
export const dist=(a,b)=>{let s=0;a.q.forEach((q,i)=>{const d=Math.abs(q[0]*b.q[i][0]+q[1]*b.q[i][1]+q[2]*b.q[i][2]+q[3]*b.q[i][3]);s+=1-d});return s+Math.abs(a.h[1]-b.h[1])*.02};
/* cut a loop and spread the small mismatch over the whole cycle */
export const loop=(W,a,b)=>{const L=b-a,o=[];const d=[0,1,2].map(j=>W[b].h[j]-W[a].h[j]);for(let f=0;f<L;f++){const k=f/L,F=W[a+f];o.push({h:[F.h[0]-W[a].h[0]*0-d[0]*k,F.h[1]-d[1]*k,F.h[2]-W[a].h[2]-d[2]*k],q:F.q.map((v,i)=>{const e=Qn(W[a].q[i]).multiply(Qn(W[b].q[i]).invert());return new T.Quaternion().slerp(e.w<0?new T.Quaternion(-e.x,-e.y,-e.z,-e.w):e,k).multiply(Qn(v)).toArray()})})}o.travel=d[2];return o};
export const best=(W,i0,i1,l0,l1)=>{let r=[9e9];for(let i=i0;i<i1;i++)for(let j=i+l0;j<W.length&&j<=i+l1;j++){const d=dist(W[i],W[j]);if(d<r[0])r=[d,i,j]}return r};
export const phase=c=>{const z=c.map(f=>{const p=fk(f);return p[ix('LeftFoot')].z-p[ix('RightFoot')].z}),m=z.indexOf(Math.max(...z));const o=[...c.slice(m),...c.slice(0,m)];o.m=m;o.travel=c.travel;return o};
export const every=(c,n)=>{const o=c.filter((_,i)=>i%n===0);o.travel=c.travel;return o};
export const speed=(c,s)=>{const P=c.map(fk),v=[];for(let f=0;f<c.length;f++)for(const S of['Left','Right']){const i=ix(S+'ToeBase'),A=P[f][i],B=P[(f+1)%c.length][i];if(A.y<3&&B.y<3)v.push((A.z-B.z)*30)}v.sort((x,y)=>x-y);return v[v.length>>1]};
export const near=(f,c)=>{let r=[9e9,0];c.forEach((g,i)=>{const d=dist({...f,h:[0,0,0]},{...g,h:[0,0,0]});if(d<r[0])r=[d,i]});return r};
/* moving: the bones that a clip stores, in this order */
export const packer=moving=>({c,z,...m})=>{const A=new Int16Array(c.length*moving.length*4);let k=0;for(const f of c)for(const i of moving){const q=Qn(f.q[i]).toArray();for(const v of q)A[k++]=Math.round(v*32767)}const z0=z?c[0].h[2]:0;return{n:c.length,...m,h:c.flatMap(f=>[f.h[0],f.h[1],f.h[2]-z0].map(v=>+v.toFixed(2))),q:Buffer.from(A.buffer).toString('base64')}};
