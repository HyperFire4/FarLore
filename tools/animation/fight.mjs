/* The assassin's fighting moves from Mixamo, laid over the hand-keyed ones of poses.mjs in public/assassin-fight.json (run that one first).
   Run from the repository: node tools/animation/fight.mjs <folder with the FBX files and Standard_Run.fbx> [look]
   look: writes whole clips to look.json in that folder instead, to choose the cuts from */
import fs from 'fs';
import {clip,names,T} from './read.mjs';
const J=f=>JSON.parse(fs.readFileSync(f)),A=J('public/assassin-fight.json'),BONES=J('public/hero-anim.json'),MOVING=BONES.moving.map(i=>names.indexOf(BONES.bones[i].n));
const pack=F=>{const M=MOVING.length,q=new Int16Array(F.length*M*4);F.forEach((f,i)=>MOVING.forEach((b,m)=>f.q[b].forEach((c,j)=>q[(i*M+m)*4+j]=Math.round(c*32767))));return{n:F.length,fps:30,h:F.flatMap(f=>f.h.map(v=>+v.toFixed(2))),q:Buffer.from(q.buffer).toString('base64')}};
if(process.argv[3]==='look'){const out={};for(const n of['DualWeaponCombo','DoubleDaggerStab','OutwardSlash','Attack360High','MagicAttack01','WideArmSpell','MagicArea02'])out['m_'+n]=pack(clip(n+'.fbx').map(f=>({h:[0,f.h[1],0],q:f.q})));fs.writeFileSync(process.argv[2]+'/look.json',JSON.stringify({clips:out}));process.exit()}
/* which clip, and which of its frames belongs to which of ours: [ours, theirs]. The blow lands on the same frame as in the keyed clip.
   The way he walks in the original is taken out, the game moves him */
const CUT={fcut1:['DualWeaponCombo',[[0,13],[3,18],[6,22],[11,26],[24,29]],1],fcut2:['DualWeaponCombo',[[0,27],[3,30],[6,34],[11,39],[24,44]],1],fcut3:['DualWeaponCombo',[[0,62],[4,70],[8,77],[15,84],[26,90]],1],
 fstab:['DoubleDaggerStab',[[0,25],[4,32],[7,37.5],[16,46],[30,76]],0],fthrow:['MagicAttack01',[[0,12],[4,27],[7,35],[15,46]],0],fstorm:['MagicArea02',[[0,26],[8,44],[12,53],[15,57],[36,68],[48,92]],0]};
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
for(const[k,[src,key,go]]of Object.entries(CUT)){const c=clip(src+'.fbx'),N=key.at(-1)[0]+1,F=[],s0=c[Math.floor(key[0][1])].h,s1=c[Math.floor(key.at(-1)[1])].h;
  for(let f=0;f<N;f++){let i=0;while(i<key.length-2&&f>key[i+1][0])i++;const[a,x]=key[i],[b,y]=key[i+1],s=x+(y-x)*(f-a)/(b-a),j=Math.min(c.length-2,Math.floor(s)),u=s-j,h=mix(c[j].h,c[j+1].h,u),w=go?(s-key[0][1])/(key.at(-1)[1]-key[0][1]):0;
    F.push({h:[h[0]-s0[0]-(s1[0]-s0[0])*w,h[1],h[2]-s0[2]-(s1[2]-s0[2])*w],q:c[j].q.map((q,m)=>new T.Quaternion(...q).slerp(new T.Quaternion(...c[j+1].q[m]),u).normalize().toArray())})}
  A.clips[k]=pack(F)}
fs.writeFileSync('public/assassin-fight.json',JSON.stringify(A));console.log(fs.statSync('public/assassin-fight.json').size,Object.keys(CUT).join(' '));
