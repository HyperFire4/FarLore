/* Finds the ways the townspeople walk, with the game's own collision, and writes src/people/routes.js.
   Run it again after houses, stalls or streets of the first town were moved:
     npx vite --port 5199        in one window
     node tools/people/routes.mjs  in another. Needs playwright */
import {createRequire} from 'module';
import fs from 'fs';
const {chromium}=createRequire(process.env.PLAYWRIGHT??'/opt/node22/lib/node_modules/')('playwright');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();
p.on('console',m=>{if(m.type()==='error'&&/Error/.test(m.text())&&!/WebSocket/.test(m.text())){console.log(m.text());process.exit(1)}});p.on('pageerror',e=>{console.log(e.stack);process.exit(1)});await p.addInitScript(()=>{window.HOLD=1});await p.goto('http://localhost:5199/');await p.waitForFunction(()=>window.farlore&&farlore.ST.mode==='home',null,{timeout:60000});
const r=await p.evaluate(async()=>{
 const C=await import('/src/world/collide.js'),L=await import('/src/world/land.js'),{STILL,TRIPS,TIERS}=await import('/src/people/town.js'),ground=farlore.ground;
 const D=.8,X0=-216,Z0=-352,NX=540,NZ=600,N=NX*NZ,ok=new Uint8Array(N),Y=new Float32Array(N),X=i=>X0+(i%NX)*D,Z=i=>Z0+Math.floor(i/NX)*D,at=(x,z)=>Math.round((z-Z0)/D)*NX+Math.round((x-X0)/D);
 for(let i=0;i<N;i++){const x=X(i),z=Z(i),h=L.H(x,z),g=ground(x,z,h+4),street=L.paved(x,z);if(street>-.1&&g-h<.12||L.WATER(x,z)>g-.3)continue;
  if(Math.abs(C.floorAt(x,z,g+.1,.6,3)-g)>.13&&C.floorAt(x,z,g+.1,.6,3)>g)continue;
  /* 2: plenty of room, 1: just enough */
  const q={x,y:g,z};if(C.push(q,.5,.5,1.6)>.01)continue;q.x=x;q.z=z;ok[i]=C.push(q,1,.5,1.6)>.01?1:2;Y[i]=g}
 for(const s of STILL){const n=2;for(let u=-n;u<=n;u++)for(let v=-n;v<=n;v++)if(Math.hypot(u,v)*D<1.3){const k=at(s[0]+u*D,s[1]+v*D);if(ok[k])ok[k]=0}}
 const NB=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
 /* only what can be reached from the market square */
 const seen=new Uint8Array(N);let st=[];for(let q=0;q<N;q++)if(ok[q]&&Math.hypot(X(q),Z(q)+118)<2){seen[q]=1;st.push(q);break}
 while(st.length){const i=st.pop();for(const[u,v]of NB){const j=i+u+v*NX;if(j<0||j>=N||!ok[j]||seen[j]||Math.abs(Y[j]-Y[i])>.45)continue;seen[j]=1;st.push(j)}}
 const near=(x,z)=>{let b=-1,d=1e9;const c=at(x,z);for(let u=-14;u<=14;u++)for(let v=-14;v<=14;v++){const j=c+u+v*NX;if(seen[j]&&ok[j]>1&&u*u+v*v<d){d=u*u+v*v;b=j}}return b};
 const hash=(a,b,s)=>{const n=Math.sin(a*127.1+b*311.7+s*74.7)*43758.5453;return n-Math.floor(n)},noise=(x,z,s)=>{const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j;return(hash(i,j,s)*(1-u)+hash(i+1,j,s)*u)*(1-v)+(hash(i,j+1,s)*(1-u)+hash(i+1,j+1,s)*u)*v};
 const go=(a,z,seed)=>{const g=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),H=[[0,a]];g[a]=0;const zx=X(z),zz=Z(z);
  const put=e=>{let i=H.length;H.push(e);while(i){const q=(i-1)>>1;if(H[q][0]<=e[0])break;H[i]=H[q];i=q}H[i]=e},get=()=>{const t=H[0],e=H.pop();if(H.length){let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=e[0])break;H[i]=H[c];i=c}H[i]=e}return t};
  while(H.length){const[f,i]=get();if(i===z)break;for(const[u,v]of NB){const j=i+u+v*NX;if(!seen[j]||Math.abs(Y[j]-Y[i])>.45||u&&v&&(!seen[i+u]||!seen[i+v*NX]))continue;const c=g[i]+Math.hypot(u,v)*(1+2.6*noise(X(j)/7,Z(j)/7,seed)+(ok[j]<2?2.5:0));if(c<g[j]){g[j]=c;from[j]=i;put([c+Math.hypot(X(j)-zx,Z(j)-zz)/D,j])}}}
  if(from[z]<0)return null;const l=[z];while(l[0]!==a)l.unshift(from[l[0]]);return l};
 const clear=(i,j)=>{const n=Math.ceil(Math.hypot(X(i)-X(j),Z(i)-Z(j))/.4),x=X(i),z=Z(i);for(let k=0;k<=n;k++)if(ok[at(x+(X(j)-x)*k/n,z+(Z(j)-z)*k/n)]<2)return false;return true};
 const thin=l=>{const o=[l[0]];let i=0;while(i<l.length-1){let j=i+1;while(j+1<l.length&&j-i<11&&clear(l[i],l[j+1]))j++;o.push(l[j]);i=j}return o};
 const R=[],AT=[],bad=[];TRIPS.forEach((t,n)=>{const S=t.map(([x,z])=>near(x,z));if(S.some(s=>s<0)){bad.push([n,'far from any street']);return}let w=[];const at=[];const loop=[...S,S[0]];for(let i=0;i<S.length;i++){const q=go(loop[i],loop[i+1],n*7+i*3+1);if(!q){bad.push([n,'no way']);return}const m=thin(q);at.push(w.length);w.push(...m.slice(0,-1))}
  AT[n]=at;R[n]=w.flatMap(i=>[Math.round(X(i)*10),Math.round(Z(i)*10)])});
 /* a map to look at */
 const c=document.createElement('canvas');c.width=NX*2;c.height=NZ*2;const x=c.getContext('2d');for(let i=0;i<N;i++){x.fillStyle=!ok[i]?'#223':!seen[i]?'#a33':ok[i]>1?'#ddd':'#999';x.fillRect((i%NX)*2,Math.floor(i/NX)*2,2,2)}
 R.forEach((w,n)=>{x.strokeStyle=`hsl(${n*47} 90% 40%)`;x.lineWidth=2;x.beginPath();for(let i=0;i<=w.length;i+=2)x.lineTo((w[i%w.length]/10-X0)/D*2,(w[(i+1)%w.length]/10-Z0)/D*2);x.stroke()});x.fillStyle='#00f';for(const s of STILL)x.fillRect((s[0]-X0)/D*2-2,(s[1]-Z0)/D*2-2,5,5);
 /* the steps of the theatre: straight down on to each seat, a little behind its edge */
 farlore.warp(-52,-280,0);for(let i=0;i<12;i++){C.prepare(-52,-296,40);await 0}
 const seats=TIERS.map(([i,d])=>{const r=9+2*i+.17,a=d*Math.PI/180,x=-52+Math.sin(a)*r,z=-296+Math.cos(a)*r;return[+x.toFixed(2),+C.floorAt(x,z,L.H(x,z)+1.5,1.5,4).toFixed(2),+z.toFixed(2)]});
 return{R,AT,seats,bad,map:c.toDataURL('image/png'),still:STILL.map((s,i)=>{const q={x:s[0],y:ground(s[0],s[1],L.H(...s)+4),z:s[1]},d=C.push(q,.3,.5,1.6);return[i,s,+d.toFixed(2),+(C.floorAt(s[0],s[1],q.y+.1,.8,3)-q.y).toFixed(2)]}).filter(s=>s[2]>.02||s[3]>.05)}});
await b.close();
if(process.argv[2])fs.writeFileSync(process.argv[2],Buffer.from(r.map.split(',')[1],'base64'));
console.log('no route:',JSON.stringify(r.bad),'\nstanding in something (number, place, how deep, how high the floor):',JSON.stringify(r.still));
fs.writeFileSync(new URL('../../src/people/routes.js',import.meta.url),'/* Made by tools/people/routes.mjs. One line a walk round town: x, z, x, z and so on, in tenths of a metre. The last point leads back to the first */\nexport const ROUTES=[\n'+r.R.map(w=>JSON.stringify(w)).join(',\n')+'\n];\n/* where on each walk the places of its trip are */\nexport const AT='+JSON.stringify(r.AT)+';\n/* the taken seats of the theatre: x, height, z */\nexport const SEATS='+JSON.stringify(r.seats)+';\n');console.log('seats',JSON.stringify(r.seats));
