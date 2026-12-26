/* The Water Kingdom: the shape of the sea floor, the domes, their canals, and where there is air.
   North is -z. The gate stands in the south, a hall of glass leads from it to the great dome in the middle, the other domes lie round it on
   rocks of their own with deep clefts between them */
import {PI,sin,cos,abs,min,max,hypot,atan2,mix,ss} from '../world/palette.js';

/* how high a dome is, in parts of its radius */
export const HI=.95,TOPY=620;
const ring=(q,r,w)=>abs(q-r)-w;
/* canal: metres from the edge of the water, below 0 in it. u to the east, v to the south, from the middle of the dome */
export const DOMES=[
 {id:'crown',name:'Dome of the crown',x:0,z:0,y:0,r:300,canal:(u,v)=>{const q=hypot(u,v),a=abs(abs(u)-abs(v))*.7071;/* two rings, joined by four straight ones that begin under the falls at the skin */return min(ring(q,138,9),ring(q,226,8),q>138?a-6:99)}},
 {id:'market',name:'Market of the tides',x:-480,z:262,y:-14,r:172,canal:(u,v)=>min(abs(u-34*sin(v*.026+.5))-9,max(abs(v-20-18*sin(u*.03))-6,40-u))},
 {id:'harbour',name:'Harbour of the deep',x:480,z:262,y:-22,r:172,canal:(u,v)=>min(hypot(u,v)-62,max(abs(u)-13,-v),max(abs(v)-9,abs(u)-172))},
 {id:'garden',name:'Hanging gardens',x:-566,z:-236,y:18,r:146,canal:(u,v)=>min(hypot(u-40,v+36)-34,hypot(u+44,v-40)-28,max(abs(v+u*.9)*.74-5,hypot(u,v)-60),ring(hypot(u,v),108,6))},
 {id:'star',name:'Hall of the stars',x:566,z:-236,y:12,r:146,canal:(u,v)=>ring(hypot(u,v),74,7)},
 {id:'pearl',name:'Pearl quarter',x:-292,z:-598,y:-8,r:122,canal:(u,v)=>abs(u+26*sin(v*.034))-7},
 {id:'coral',name:'Coral quarter',x:292,z:-598,y:-4,r:122,canal:(u,v)=>abs(v-26*sin(u*.034))-7},
 {id:'tide',name:'Temple of the tide',x:0,z:-812,y:30,r:112,canal:(u,v)=>ring(hypot(u,v),62,7)},
 {id:'arena',name:'Tidal Arena',x:-655,z:640,y:-26,r:124,canal:()=>99},
 {id:'g1',name:'Kelp garden',x:-262,z:590,y:-30,r:56,small:1,canal:(u,v)=>hypot(u,v)-17},
 {id:'g2',name:'Moon garden',x:262,z:590,y:-36,r:56,small:1,canal:(u,v)=>hypot(u,v)-17},
 {id:'g3',name:'Western lookout',x:-850,z:20,y:-34,r:60,small:1,canal:(u,v)=>hypot(u,v)-15},
 {id:'g4',name:'Eastern lookout',x:850,z:20,y:-28,r:60,small:1,canal:(u,v)=>hypot(u,v)-15},
 /* the dry halls of the harbour, right behind its quay. A hair lower than the quay, so that the two floors do not fight */
 {id:'port',name:'Leviathan Terminal',x:985,z:660,y:-40.05,r:116,apron:5,canal:(u,v)=>hypot(u,v)-19}];
export const D=Object.fromEntries(DOMES.map(d=>[d.id,d]));
/* the hall between gate and great dome, and the terrace in front of the gate */
export const HALL={z0:284,z1:556,hw:19,y:0,h:27},GATE={z:566,y:0,R:27,cy:29},TERR={x:0,z:640,y:0,r:76},PORTAL={x:0,z:694,y:0,ry:PI};
/* two great places in the open sea (s: the scale at which the harbour is built): the harbour of the whale ships, open to the west, and the crack in the sea floor from which the kingdom draws its power */
export const HARB={x:695,z:660,y:-40,floor:-63,r:240,ry:-PI/2,s:1.2},REACT={x:-930,z:-330,y:-84,r:128};
/* how far a point lies from the edge of the crack: below 0 in it */
export const crack=(u,v)=>abs(u+7*sin(v*.045)+3*sin(v*.13+1))-(19+3*sin(v*.09+2))*max(0,1-(v/136)**4);
/* the ball of water that floats in the arena, and the streams that rise to it. One can swim in both */
export const BALL={x:-655,z:640,y:26,r:19,r0:5.4,y0:-23.4};
export const inBall=(x,y,z)=>{const u=x-BALL.x,v=z-BALL.z;if(u*u+v*v>400)return false;const k=y-BALL.y;return u*u+v*v+k*k<BALL.r**2?2:y>BALL.y0&&y<BALL.y&&u*u+v*v<(y<BALL.y0+6?13.6:BALL.r0)**2?1:false};
/* half width of the hall at a height */
export const vault=y=>y<8?HALL.hw:HALL.hw*Math.sqrt(max(0,1-((y-8)/(HALL.h-8))**2));

/* the dome over a point, or null */
export const domeAt=(x,z,m=0)=>{for(const d of DOMES){const u=x-d.x,v=z-d.z,R=d.r+m;if(u*u+v*v<R*R)return d}return null};
/* how far a point lies inside the skin of a dome, 1 in its middle, 0 at the skin, below 0 outside */
export const inside=(d,x,y,z)=>1-hypot((x-d.x)/d.r,(y-d.y)/(d.r*HI),(z-d.z)/d.r);
export const inHall=(x,y,z)=>z>HALL.z0-20&&z<GATE.z&&y>-3&&y<HALL.h&&abs(x)<vault(y);
/* open water? */
export const sea=(x,y,z)=>{for(const d of DOMES)if(inside(d,x,y,z)>0)return d.id==='arena'&&!!inBall(x,y,z);return !inHall(x,y,z)};

const n2=(x,z)=>sin(x*.011+1.3)*cos(z*.012+.4)+.5*sin(x*.029+z*.021)+.25*sin(z*.061-x*.047);
const fold=(x,z)=>{const q=sin(x*.0052+1.4*sin(z*.0041+1))*cos(z*.0056+1.2*sin(x*.0037));return 1-abs(q)};
/* rocks that stand alone in the open sea: x, z, radius, height of the top */
export const ROCKS=[[-160,470,34,-18],[170,455,30,-26],[-340,40+20,26,-30],[910,-440,66,-26],[-200,-330,0,0],[560,-560,52,-34],[-590,-590,56,-30],[-1010,300,80,-44],[1020,280,76,-50],[0,860,90,-60],[-420,880,60,-64],[430,900,64,-60],[-160,-1010,60,-40],[230,-1010,70,-46]].filter(r=>r[2]);
export const raw=(x,z)=>{const far=hypot(x,z+60);let h=-104+n2(x,z)*15-88*ss(.80,.97,fold(x,z))-60*ss(1150,1500,far);
 for(const o of[HARB,REACT]){const q=hypot(x-o.x,z-o.z);if(q<o.r+90)h=mix((o.floor??o.y)+n2(x*2,z*2)*.5,h,ss(o.r,o.r+90,q+9*sin(atan2(z-o.z,x-o.x)*5)))}
 {const u=x-REACT.x,v=z-REACT.z;if(abs(u)<60&&abs(v)<150)h-=112*(1-ss(7,17,crack(u,v)))*(1-ss(118,140,abs(v)))}
 /* every dome stands on a rock with one or two steps in its cliff */
 let top=-999;for(const d of DOMES){const q=hypot(x-d.x,z-d.z),e=d.r+(d.apron??16);if(q>e+210)continue;const a=atan2(z-d.z,x-d.x),w=(sin(a*5+d.x)*7+sin(a*11+d.z)*4+sin(a*23)*2)*ss(e-6,e+30,q),o=q+w;let y;const s1=e+20,s2=s1+26+10*sin(a*3+d.x*.01),s3=s2+18,b=d.y-1.2;
  if(o<e)y=b;else if(o<s1)y=mix(b,b-30-6*sin(a*4),ss(e,s1,o));else{const y1=b-30-6*sin(a*4)-3*sin(o*.2);y=o<s2?y1:o<s3?mix(y1,b-66,ss(s2,s3,o)):mix(b-66,h,ss(s3+6,s3+90,o))}top=max(top,y)}
 for(const[a,b,r,y]of ROCKS){const u=x-a,v=z-b,w=r+80;if(u*u+v*v>w*w)continue;const q=hypot(x-a,z-b)+6*sin(atan2(z-b,x-a)*5+a)+3*sin(atan2(z-b,x-a)*12);if(q<r+70)top=max(top,mix(y+n2(x*2,z*2)*2,h,ss(r,r+48,q)))}
 /* a ridge carries the hall, and widens to the terrace */
 if(abs(x)<190&&z>200&&z<820){const k=z<TERR.z-20?38:0,q=max(abs(x)-(z<560?36:0),0),t=hypot(x-TERR.x,z-TERR.z)-TERR.r-16,wob=5*sin(z*.09+x*.05)+3*sin(z*.21);const e=min(z<TERR.z?max(q+wob,z-TERR.z,200-z):999,t+wob);top=max(top,e<0?-1.2:mix(-1.2,h,ss(0,58,e)*.62+.38*ss(4,20,e)))}
 return max(h,top)};

/* the grid that is drawn and walked on outside of the domes */
export const G={x:-1560,z:-1590,s:6,nx:521,nz:521};G.h=new Float32Array(G.nx*G.nz);
export const fill=(a,b)=>{for(let j=a;j<min(b,G.nz);j++)for(let i=0;i<G.nx;i++)G.h[j*G.nx+i]=raw(G.x+i*G.s,G.z+j*G.s)};
const grid=(x,z)=>{const u=min(G.nx-1.001,max(0,(x-G.x)/G.s)),v=min(G.nz-1.001,max(0,(z-G.z)/G.s)),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*G.nx+i,h=G.h;/* the same two triangles that are drawn */return a+b<1?h[k]+(h[k+1]-h[k])*a+(h[k+G.nx]-h[k])*b:h[k+G.nx+1]+(h[k+G.nx]-h[k+G.nx+1])*(1-a)+(h[k+1]-h[k+G.nx+1])*(1-b)};
export const BED=3.1,LEVEL=-.6;
export const inFloor=(x,z)=>abs(x)<HALL.hw+4&&z>HALL.z0-10&&z<GATE.z+16||hypot(x-TERR.x,z-TERR.z)<TERR.r;
export const H=(x,z)=>{const d=domeAt(x,z,8);if(d){return d.canal(x-d.x,z-d.z)<0?d.y-BED:d.y}return inFloor(x,z)?0:grid(x,z)};
/* water in the canals. Out in the sea there is another kind of swimming, see world/swim.js */
export const WATER=(x,z)=>{const d=domeAt(x,z,-1);return d&&d.canal(x-d.x,z-d.z)<0?d.y+LEVEL:-1e4};
export const paved=(x,z)=>domeAt(x,z,8)||inFloor(x,z)?-5:5;
/* a point on the rim of a dome towards an angle: 0 is south, PI/2 east */
export const rim=(d,a,r=d.r,y=0)=>[d.x+sin(a)*r,d.y+y,d.z+cos(a)*r];
/* the glass tunnels: from dome, to dome. They leave each skin at half height and hang in a shallow curve between */
export const TUBES=[['crown','market',30],['crown','harbour',30],['crown','garden',34],['crown','star',34],['crown','pearl',26],['crown','coral',26],['pearl','tide',30],['coral','tide',30],['market','garden',22],['harbour','star',22]];
