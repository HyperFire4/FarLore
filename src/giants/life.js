/* What has moved in since the giants left: trees, bushes, grass, loose stones */
import {PI,sin,cos,abs,min,max,hypot,rnd,rr,pick,floor} from '../world/palette.js';
import {H,GR,out,paved,WATER,PIT,STREET,BRIDGE} from './land.js';
import {chunks} from '../world/blocks.js';
import {rubble,pebble,bush,pine,oak,tuft,piece,pieces} from './kit.js';

export const plantAll=spots=>{/* keep clear of what has been built: a coarse map of the footprints of all low corners */
 const T=new Set,C=5;for(const c of chunks){if(!c.m||c.far>1300&&!c.lo)continue;const p=c.m.geometry.attributes.position.array;for(let i=0;i<p.length;i+=9){const x=(p[i]+p[i+3]+p[i+6])/3,y=(p[i+1]+p[i+4]+p[i+7])/3,z=(p[i+2]+p[i+5]+p[i+8])/3;if(y<H(x,z)+9)T.add(floor(x/C)*4096+floor(z/C));for(let k=0;k<9;k+=3)if(p[i+k+1]<H(p[i+k],p[i+k+2])+7)T.add(floor(p[i+k]/C)*4096+floor(p[i+k+2]/C))}}
 const free=(x,z)=>!T.has(floor(x/C)*4096+floor(z/C)),slope=(x,z)=>hypot(H(x+2,z)-H(x-2,z),H(x,z+2)-H(x,z-2))/4;
 const spot=(n,f,a)=>{for(let i=0;i<n;i++){const x=rr(...a[0]),z=rr(...a[1]),y=H(x,z);if(y<WATER(x,z)+.6||y<-40)continue;const o=out(x,z);if(o>-44&&o<44)continue;if(!free(x,z)||spots.some(s=>{/* keep the view open where people arrive */const u=x-s[1],w=z-s[2],f=-sin(s[3])*u-cos(s[3])*w,q=cos(s[3])*u-sin(s[3])*w;return hypot(u,w)<9||f>-12&&f<60&&abs(q)<7+max(0,f)*.35&&s[4]===undefined}))continue;f(x,y,z,o,paved(x,z),slope(x,z))}};
 const IN=[[-690,690],[-1080,480]],wood=(x,z)=>sin(x*.017+1)*cos(z*.015-.4)+.5*sin(x*.041+z*.033);
 spot(2600,(x,y,z,o,p,s)=>{if(o>0||p<5||s>.8||wood(x,z)<.18)return;(rnd()<.66?pine:oak)(x,y-.3,z,rr(.8,1.75))},IN);
 spot(420,(x,y,z,o,p,s)=>{if(o>0||p<4||s>.8)return;(rnd()<.6?pine:oak)(x,y-.3,z,rr(.7,1.5))},IN);
 spot(2300,(x,y,z,o,p,s)=>{if(o>0||p<1.5||s>1)return;bush(x,y-.1,z,rr(.6,1.8))},IN);
 spot(900,(x,y,z,o,p,s)=>{if(o>0||p<2)return;rubble(x,y+.4,z,rr(.35,1.3))},IN);
 spot(900,(x,y,z,o,p,s)=>{if(o>0||p<.6)return;pebble(x,y,z,rr(.3,1.6))},IN);
 spot(11000,(x,y,z,o,p,s)=>{if(o>0||p<.5||s>1)return;for(let i=0;i<2;i++)tuft(x+rr(-1.5,1.5),H(x,z),z+rr(-1.5,1.5),rr(.7,1.5))},IN);
 pieces();spot(520,(x,y,z,o,p,s)=>{if(o>0||p<-2||s>.7)return;const k=rr(.4,1.15);piece(x,y+k*rr(.1,1),z,k)},IN);
 /* outside: the cliff of the portal and the far side of the gorge */
 spot(900,(x,y,z,o,p,s)=>{if(p<3||s>1.4||abs(x)<20&&z<870)return;(rnd()<.8?pine:oak)(x,y-.3,z,rr(.8,1.6))},[[-250,250],[796,1000]]);
 spot(500,(x,y,z,o,p,s)=>{if(p<1||abs(x)<16)return;(rnd()<.6?bush:pebble)(x,y-.1,z,rr(.6,1.6))},[[-160,160],[600,960]]);
 spot(1500,(x,y,z,o,p,s)=>{if(p<.5||s>1)return;tuft(x,y,z,rr(.7,1.5))},[[-130,130],[596,960]]);
 for(let i=0;i<420;i++){const a=rnd()*2*PI,r=rr(1.32,1.62),x=sin(a)*740*r,z=-300+cos(a)*830*r;if(z>520&&abs(x)<300)continue;const y=H(x,z);if(y>0)pine(x,y-.4,z,rr(1.2,2.6))}};
