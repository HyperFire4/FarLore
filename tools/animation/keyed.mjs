/* Moves keyed by hand, for poses.mjs (the assassin) and rider.mjs (the wind rider).
   A key says where hips, chest, hands and feet are; arms and legs are then bent to reach. x to his left, y up, z forwards, centimetres and degrees.
   h: hips, hr: how they are turned, s: the chest against the hips, n: where he looks, l, r: feet, by: the whole body turned round.
   Hands (L, R) are given as seen from the chest: [out to his own side, up, how far stretched 0 to 1, how far the elbow points out], 0 out is straight ahead.
   With a sword in the right hand: S: [which way the blade points as seen from the chest: to his left, up; 0 is straight ahead], hilt: 1 when his right hand holds it while it is in the scabbard at
   his left hip, two: 1 when the left hand holds the grip too, scab: 1 when the left hand holds the scabbard, out: how many centimetres the sword is drawn out while hilt is 1, down: 1 when S is seen from the ground and not from the chest */
import fs from 'fs';
import * as T from 'three';
const V=(x,y,z)=>new T.Vector3(x,y,z),D=Math.PI/180,{sin,cos,min,max}=Math;
const J=f=>JSON.parse(fs.readFileSync(f)),A=J('public/hero-anim.json'),N=A.bones.map(b=>b.n),bi=n=>N.indexOf(n),PAR=A.bones.map(b=>b.p),BP=[],BQ=[];
A.bones.forEach(b=>{const q=new T.Quaternion(...b.q),t=V(...b.t);if(b.p>=0){t.applyQuaternion(BQ[b.p]).add(BP[b.p]);q.premultiply(BQ[b.p])}BP.push(t);BQ.push(q)});
/* the sword at his hip, as in src/world/hero.js: where the scabbard begins, which way the grip points, and how slanted the grip lies in his palm */
export const HIP_O=V(21.5,95,1),HIP_D=V(-.1,.66,.74).normalize(),SLANT=.42;
/* fists from one frame of the rope clip */
const rope=J('public/assassin-anim.json').clips.nrope,RQ=new Int16Array(Uint8Array.from(Buffer.from(rope.q,'base64')).buffer),FIST=new Map(A.moving.map((b,m)=>{const a=(20*A.moving.length+m)*4;return[b,new T.Quaternion(RQ[a],RQ[a+1],RQ[a+2],RQ[a+3]).normalize()]}));
const euler=(p,y,r)=>new T.Quaternion().setFromEuler(new T.Euler(p*D,y*D,r*D,'YXZ')),basis=(d,n)=>{const c=d.clone().cross(n).normalize(),m=n.clone();return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(d,m,c))};
/* the two bones of a limb from a to t, bent towards k. Gives both directions and the axis they bend round */
const limb=(a,t,l1,l2,k)=>{const d=t.clone().sub(a);const L=min(l1+l2-.6,max(Math.abs(l1-l2)+1,d.length()));d.normalize();const p=k.clone().addScaledVector(d,-k.dot(d)).normalize(),c=(l1*l1+L*L-l2*l2)/(2*l1*L),s=Math.sqrt(max(0,1-c*c)),u=d.clone().multiplyScalar(c).addScaledVector(p,s),e=a.clone().addScaledVector(u,l1),f=a.clone().addScaledVector(d,L).sub(e).normalize();return{u,f,n:d.clone().cross(p).negate().normalize()}};
const pose=k=>{const G=N.map(()=>null),base=euler(0,k.by,0),hip=base.clone().multiply(euler(...k.hr)),L=[];const set=(n,q)=>{G[bi(n)]=q};
 const hp=V(...k.h).applyQuaternion(euler(0,k.by,0));set('Hips',hip.clone().multiply(BQ[0]));let c=hip.clone();const part=new T.Quaternion().slerp(euler(...k.s),1/3);
 for(const n of['Spine','Spine1','Spine2']){c.multiply(part);set(n,c.clone().multiply(BQ[bi(n)]))}
 const look=base.clone().multiply(euler(k.n[0],k.n[1],0)),half=c.clone().slerp(look,.45);set('Neck',half.clone().multiply(BQ[bi('Neck')]));set('Head',look.clone().multiply(BQ[bi('Head')]));
 const sword=k.S&&(()=>{const b=k.down?base:c,az=k.S[0]*D,el=k.S[1]*D;return V(sin(az)*cos(el),sin(el),cos(az)*cos(el)).applyQuaternion(b)})(),hipQ=hip.clone();let grip=null,dir=null;
 for(const S of['Right','Left']){const s=S==='Left'?1:-1,w=S==='Left'?k.L:k.R,az=w[0]*D,el=w[1]*D,d=V(s*sin(az)*cos(el),sin(el),cos(az)*cos(el));
  /* the shoulder follows a raised arm a little */
  const lift=euler(0,0,s*max(0,w[1])*.16).multiply(euler(0,-s*max(-14,min(14,(50-w[0])*.12)),0)),sq=c.clone().multiply(lift);set(S+'Shoulder',sq.clone().multiply(BQ[bi(S+'Shoulder')]));
  const at=n=>pos[bi(n)];const pos=[];N.forEach((n,i)=>{const p=PAR[i],t=i?V(...A.bones[i].t).applyQuaternion(G[p]??(G[p]=BQ[p])).add(pos[p]):hp.clone();pos[i]=t;if(!G[i]&&i)G[i]=null});
  const a=at(S+'Arm'),l1=27.8,l2=28.3,t=a.clone().addScaledVector(d.applyQuaternion(c),(l1+l2)*w[2]),o=(w[3]??25)*D,pole=V(s*sin(o),-cos(o),-.35).applyQuaternion(c);
  const inHip=q=>q.sub(BP[0]).applyQuaternion(hipQ).add(hp);
  if(sword&&S==='Right'){dir=sword.clone();if(k.hilt){const u=HIP_D.clone().applyQuaternion(hipQ);dir.lerp(u.negate(),k.hilt).normalize();/* the palm is a hand's length from the wrist */t.lerp(inHip(HIP_O.clone().addScaledVector(HIP_D,19+(k.out||0))).add(V(-9,2.5,2).applyQuaternion(hipQ)),k.hilt)}}
  if(sword&&S==='Left'){if(k.two)t.lerp(grip.clone().addScaledVector(dir,-9).add(V(5,-2,-3).applyQuaternion(c)),k.two);if(k.scab)t.lerp(inHip(HIP_O.clone().addScaledVector(HIP_D,1)).add(V(5,6,-5).applyQuaternion(hipQ)),k.scab)}
  const m=limb(a,t,l1,l2,pole),d0=V(s,0,0),n0=V(0,-s,0);const b0=basis(d0,n0).invert();
  const uq=basis(m.u,m.n).multiply(b0),fq=basis(m.f,m.n).multiply(b0);let hq=fq.clone();
  if(sword){if(S==='Right')grip=a.clone().addScaledVector(m.u,l1).addScaledVector(m.f,l2+9);
   /* the fist is rolled so that the blade lies in the plane of the arm and S, and then bent at the wrist. The grip lies slanted in the palm */
   const aim=S==='Right'?dir:k.scab>.5?HIP_D.clone().applyQuaternion(hipQ):dir,wt=S==='Right'?1:max(k.two||0,k.scab||0);if(wt>.01){const f=m.f.clone(),th=aim.clone().addScaledVector(f,-aim.dot(f));if(th.length()<.12)th.copy(V(0,1,0)).addScaledVector(f,-f.y);th.normalize();
    /* in the T-pose the arm lies along s x and the thumb points to +z */const H0=new T.Matrix4().makeBasis(V(s,0,0),V(0,0,1),V(s,0,0).cross(V(0,0,1))),H1=new T.Matrix4().makeBasis(f,th,f.clone().cross(th)),q=new T.Quaternion().setFromRotationMatrix(H1).multiply(new T.Quaternion().setFromRotationMatrix(H0).invert());
    const have=Math.atan2(cos(SLANT),sin(SLANT)),want=Math.atan2(aim.dot(th),aim.dot(f)),bend=max(-1.15,min(1.15,want-have));q.premultiply(new T.Quaternion().setFromAxisAngle(f.clone().cross(th).normalize(),bend));hq.slerp(q,wt);
    /* half of the roll is done by the forearm */const roll=q.clone().premultiply(new T.Quaternion().setFromAxisAngle(f.clone().cross(th).normalize(),-bend)),r=fq.clone().invert().multiply(roll),ang=2*Math.atan2(r.x,r.w),A2=Math.atan2(sin(ang),cos(ang));fq.multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),A2*.55*wt))}}
  set(S+'Arm',uq.multiply(BQ[bi(S+'Arm')]));set(S+'ForeArm',fq.clone().multiply(BQ[bi(S+'ForeArm')]));set(S+'Hand',hq.multiply(BQ[bi(S+'Hand')]))}
 for(const S of['Left','Right']){const w=S==='Left'?k.l:k.r,s=S==='Left'?1:-1,a=V(...A.bones[bi(S+'UpLeg')].t).applyQuaternion(G[0]).add(hp),yaw=euler(0,w[3]??0,0),t=V(w[0],8.6+w[1],w[2]).applyQuaternion(base),pole=V(s*(.18+(w[5]??0)),0,1).applyQuaternion(base.clone().multiply(yaw)).normalize(),m=limb(a,t,44.4,44.5,pole),b0=basis(V(0,-1,0),V(1,0,0)).invert();
  set(S+'UpLeg',basis(m.u,m.n).multiply(b0).multiply(BQ[bi(S+'UpLeg')]));set(S+'Leg',basis(m.f,m.n).multiply(b0).multiply(BQ[bi(S+'Leg')]));
  const f=base.clone().multiply(yaw).multiply(euler(w[4]??0,0,0));set(S+'Foot',f.clone().multiply(BQ[bi(S+'Foot')]));set(S+'ToeBase',f.clone().multiply(euler(-min(45,max(0,w[4]??0)),0,0)).multiply(BQ[bi(S+'ToeBase')]))}
 const loc=[];for(let i=0;i<N.length;i++){if(!G[i]||FIST.has(i)&&/Thumb|Index|Middle|Ring|Pinky/.test(N[i])){const l=k.open&&(!k.S||/Left/.test(N[i]))&&/Thumb|Index|Middle|Ring|Pinky/.test(N[i])?new T.Quaternion(...A.bones[i].q).slerp(FIST.get(i)??new T.Quaternion(...A.bones[i].q),1-k.open):FIST.get(i)??new T.Quaternion(...A.bones[i].q);loc[i]=l;G[i]=G[PAR[i]].clone().multiply(l)}else loc[i]=PAR[i]<0?G[i]:G[PAR[i]].clone().invert().multiply(G[i])}
 return{h:hp.toArray(),q:A.moving.map(i=>loc[i])}};
/* smooth curves through the keys. Keys may leave out what stays as it was. e: 1 stops there for a moment */
const flat=k=>['h','hr','s','n','L','R','l','r'].flatMap(p=>k[p].concat(Array(6).fill(p==='L'||p==='R'?NaN:0)).slice(0,6).map((v,i)=>v!==v?(i===3?25:0):v)).concat(k.by,k.open,k.hold??0,k.S??[NaN,NaN],k.hilt??0,k.two??0,k.scab??0,k.down??0,k.out??0),back=a=>{const o={};['h','hr','s','n','L','R','l','r'].forEach((p,i)=>o[p]=a.slice(i*6,i*6+6));o.hr.length=o.s.length=o.h.length=3;[o.by,o.open]=a.slice(48);if(a[51]===a[51]){o.S=a.slice(51,53);[o.hilt,o.two,o.scab,o.down,o.out]=a.slice(53)}return o};
export const make=(keys,n)=>{let last={by:0,open:0};const K=keys.map(k=>{last={...last,...k,e:k.e};return{f:last.f,e:k.e,v:flat(last)}}),out=[];
 const tan=(i,j)=>{if(K[i].e||!K[i-1]||!K[i+1])return 0;const a=(K[i].v[j]-K[i-1].v[j])/(K[i].f-K[i-1].f),b=(K[i+1].v[j]-K[i].v[j])/(K[i+1].f-K[i].f);return a*b<=0?0:2*a*b/(a+b)};
 for(let f=0;f<n;f++){let i=0;while(i<K.length-2&&f>=K[i+1].f)i++;const a=K[i],b=K[i+1],L=b.f-a.f,t=max(0,min(1,(f-a.f)/L)),t2=t*t,t3=t2*t;out.push(pose(back(a.v.map((v,j)=>v*(2*t3-3*t2+1)+tan(i,j)*L*(t3-2*t2+t)+b.v[j]*(3*t2-2*t3)+tan(i+1,j)*L*(t3-t2)))))}return out};

/* C: name: [how many frames, keys]. add: clips are added to a file that is there already */
export const pack=(F,n)=>{const M=A.moving.length,q=new Int16Array(n*M*4);F.forEach((f,i)=>f.q.forEach((v,m)=>{v.normalize();[v.x,v.y,v.z,v.w].forEach((c,j)=>q[(i*M+m)*4+j]=Math.round(c*32767))}));return{n,fps:30,h:F.flatMap(f=>f.h.map(v=>+v.toFixed(2))),q:Buffer.from(q.buffer).toString('base64')}};
export const write=(file,C)=>{const out={};for(const[k,[n,keys]]of Object.entries(C))out[k]=pack(make(keys,n),n);fs.writeFileSync(file,JSON.stringify({clips:out}));console.log(fs.statSync(file).size,Object.keys(out).join(' '))};
