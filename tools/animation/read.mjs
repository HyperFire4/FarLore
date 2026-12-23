import fs from 'fs';
globalThis.window=globalThis;globalThis.document={createElementNS:()=>({})};globalThis.self=globalThis;
const T=await import('three');const {FBXLoader}=await import('three/addons/loaders/FBXLoader.js');
export {T};
export const U=process.argv[2].replace(/\/?$/,'/'),load=f=>{const b=fs.readFileSync(U+f);return new FBXLoader().parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')};
const short=n=>n.replace(/^mixamorig\d*:?/,'');
const run=load('Standard_Run.fbx'),bones=[];run.traverse(n=>{if(n.isBone)bones.push(n)});export const names=bones.map(b=>short(b.name));
export const rest=bones.map(b=>({n:short(b.name),p:b.parent.isBone?names.indexOf(short(b.parent.name)):-1,t:b.position.toArray().map(v=>+v.toFixed(3)),q:b.quaternion.toArray().map(v=>+v.toFixed(5))}));
/* every clip resampled to 30 a second. Files with a character in them can have another size of skeleton: scale the hips to ours */
export const clip=f=>{const o=load(f);const c=[...o.animations].sort((a,b)=>b.duration-a.duration)[0],m={};for(const t of c.tracks){const i=t.name.lastIndexOf('.');m[short(t.name.slice(0,i))+t.name.slice(i)]=t}
 let hb;o.traverse(n=>{if(n.isBone&&short(n.name)==='Hips')hb=n});const leg=o=>{let L=0;o.traverse(n=>{if(n.isBone&&/^(LeftLeg|LeftFoot)$/.test(short(n.name)))L+=n.position.length()});return L};const sc=leg(run)/leg(o);
 const I={};for(const k in m){const t=m[k];I[k]=t.createInterpolant?t.createInterpolant():null}
 const N=Math.round(c.duration*30)+1,fr=[];for(let f=0;f<N;f++){const s=Math.min(c.duration,f/30),h=[...I['Hips.position'].evaluate(s)].map(v=>v*sc);fr.push({h,q:names.map((n,i)=>I[n+'.quaternion']?[...I[n+'.quaternion'].evaluate(s)]:rest[i].q)})}fr.sc=sc;fr.missing=names.filter(n=>!I[n+'.quaternion']);return fr};
export const fk=f=>{const P=[],R=[];rest.forEach((b,i)=>{const q=new T.Quaternion(...f.q[i]).normalize(),t=new T.Vector3(...(b.n==='Hips'?f.h:b.t));if(b.p>=0){t.applyQuaternion(R[b.p]).add(P[b.p]);q.premultiply(R[b.p])}P.push(t);R.push(q)});return P};
export const ix=n=>names.indexOf(n);
