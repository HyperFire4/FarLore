/* Renderer and the comic material: hard shadows, hatching, ink marks and outlines */
import * as T from 'three';
import {ST} from './state.js';
import {$,min,now} from './palette.js';
import {REGIONS} from '../places.js';

/* fog. In a very wide place (more than 2500 metres of sight) it comes in two layers: the near distance pales as before, the far one only slowly */
T.ShaderChunk.fog_fragment=`#ifdef USE_FOG
 float fogFactor=fogFar>2500.?.25*smoothstep(fogNear,1900.,vFogDepth)+.54*smoothstep(900.,fogFar,vFogDepth):smoothstep(fogNear,fogFar,vFogDepth);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogFactor);
#endif`;
/* =============== RENDERER AND COMIC MATERIAL =============== */
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});ST.pr=min(devicePixelRatio,1.5);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
/* asking for error reports makes the browser wait for the card */R.debug.checkShaderErrors=import.meta.env.DEV;
const S=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.15,3000);S.fog=new T.Fog('#fff',100,900);
const sun=new T.DirectionalLight(),amb=new T.HemisphereLight();S.add(sun,sun.target,amb);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0008;sun.shadow.normalBias=.1;Object.assign(sun.shadow.camera,{left:-62,right:62,top:62,bottom:-62,near:1,far:320});
const ramp=new T.DataTexture(new Uint8Array([20,20,255,255]),4,1,T.RedFormat);ramp.minFilter=ramp.magFilter=T.NearestFilter;ramp.needsUpdate=true;
const U={sun:{value:1},hatch:{value:0},ink:{value:now.ink},w:{value:3},res:{value:new T.Vector2(1,1)},px:{value:1},time:{value:0},glow:{value:0},/* 1 at night, when the spirits are out. 0 by day */spi:{value:1},mist:{value:0},/* how the mist lies: starts and is full at these distances, how high it reaches, how much of it hangs everywhere */mistK:{value:new T.Vector4(7,105,1,.10)},/* heads that stand in dark water, as x, y, z and size, for its mirror */heads:{value:Array.from({length:8},()=>new T.Vector4(0,-999,0,1))},/* waves round the player on still water: height map, and its corner, 1 / size and whether it is on */rip:{value:Object.assign(new T.DataTexture(new Uint8Array(4),1,1),{needsUpdate:true})},ripO:{value:new T.Vector4()},top:{value:now.top},low:{value:now.low},mistC:{value:new T.Color('#8fd8ea')},mistY:{value:0},gold:{value:0},pave1:{value:new T.Color()},pave2:{value:new T.Color()},rock1:{value:new T.Color()},rock2:{value:new T.Color()},ash:{value:new T.Color()},/* 1 where the land goes a kilometre down: it grows dark and blue there */deep:{value:0},
/* under water: on or off, how far one sees, the light of the sun and the way to it, the two domes nearest to the eye with their weights, and how much brighter than white glowing things are drawn */sea:{value:0},seaF:{value:700},seaS:{value:new T.Color('#000')},seaB:{value:now.cb},seaD:{value:new T.Vector3(-.3,.9,.3).normalize()},airA:{value:new T.Vector4(0,-9e3,0,1)},airB:{value:new T.Vector4(0,-9e3,0,1)},airW:{value:new T.Vector2()},bl:{value:1},/* the light of all lamps on the ground under water, see water/light.js, and its corner, 1 / size */lm:{value:Object.assign(new T.DataTexture(new Uint8Array(4),1,1),{needsUpdate:true})},lmO:{value:new T.Vector4(0,0,0,0)}};
const SEAU={uSea:U.sea,uSeaF:U.seaF,uSeaT:U.time,uSeaU:U.top,uSeaH:U.low,uSeaB:U.seaB,uSeaS:U.seaS,uSeaD:U.seaD,uAirA:U.airA,uAirB:U.airB,uAirW:U.airW};
/* ground colours of the first town: paving, paving in shade, cliffs, and (unused here) volcanic ground */
const TOWNLOOK={pave1:new T.Color().setRGB(.80,.64,.40),pave2:new T.Color().setRGB(.70,.53,.32),rock1:new T.Color().setRGB(.38,.40,.46),rock2:new T.Color().setRGB(.30,.32,.38),ash:new T.Color().setRGB(.2,.2,.2)};
/* the open sea. uSea is 1 in a place under water. Its blue depends on where one looks: light above, dark below, and a glow round the sun.
   Water between the eye and a thing hides it more and more. Air inside a dome does not: uAirA and uAirB are the two domes nearest to the eye */
const SEA=`uniform float uSea,uSeaF,uSeaT;uniform vec3 uSeaU,uSeaH,uSeaB,uSeaS,uSeaD;uniform vec4 uAirA,uAirB;uniform vec2 uAirW;
float inAir(vec3 o,vec3 d,float L,vec4 e){vec3 s=vec3(1./e.w,1./(e.w*.95),1./e.w),p=(o-e.xyz)*s,q=d*s;float a=dot(q,q),b=dot(p,q),c=dot(p,p)-1.,D=b*b-a*c;if(D<=0.)return 0.;D=sqrt(D);return max(0.,min(L,(D-b)/a)-max(0.,(-b-D)/a));}
vec3 seaC(vec3 d){float u=d.y,s=max(dot(d,uSeaD),0.);vec3 c=mix(uSeaH,uSeaB,smoothstep(.04,-.62,u));c=mix(c,uSeaU,smoothstep(-.02,.95,u));return c+uSeaS*(.30*pow(s,5.)+.45*pow(s,40.));}
float seaF(vec3 o,vec3 d,float L){float w=L-inAir(o,d,L,uAirA)*uAirW.x-inAir(o,d,L,uAirB)*uAirW.y;return 1.-exp(-pow(max(w,0.)/uSeaF,1.3));}
float caus(vec2 p){p=mod(p*6.2832,6.2832)-250.;vec2 i=p;float c=1.;for(int n=0;n<3;n++){float t=uSeaT*.55*(1.-3.2/float(n+1));i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./length(vec2(p.x/(sin(i.x+t)/.005),p.y/(cos(i.y+t)/.005)));}c/=3.;return min(1.6,pow(abs(1.17-pow(c,1.4)),8.));}
`;
/* night mist: lies on the ground, is thicker further off, drifts slowly. mh: height over the ground */
const MIST=`uniform float uMist,uMT,uMistY;uniform vec4 uMK;uniform vec3 uMistC;varying float vMh;varying vec2 vMp;
/* uMK.z below 0: a sea of fog in the depths that thins out upwards, -uMK.z metres for each step. What hides a thing is all the fog between it and the eye */
float deepFog(float d){float H=-uMK.z,a=clamp((cameraPosition.y-uMistY)/H,-5.,9.),b=clamp(vMh/H,-5.,9.),q=b-a,n=.80+.40*sin(vMp.x*.013+uMT*.05+1.6*sin(vMp.y*.011-uMT*.04))*sin(vMp.y*.017+uMT*.03);float I=abs(q)<.01?exp(-a):(exp(-a)-exp(-b))/q;return uMist*(1.-exp(-uMK.w*n*I*max(0.,d-uMK.x)));}
float mist(float d){if(uMK.z<-1.5)return deepFog(d);float mz=uMK.z>1.5?.22:1.,b=.5+.5*sin(vMp.x*.045*mz+uMT*.16+1.7*sin(vMp.y*.052*mz-uMT*.11));return uMist*smoothstep(uMK.x,uMK.y,d)*(uMK.w+(.30+.26*b)*exp(-max(vMh,0.)/((5.+7.*b)*uMK.z)));}
`,MISTV=`
#ifdef USE_INSTANCING
 vec4 mW=instanceMatrix*vec4(transformed,1.);vMh=abs(uMK.z)>1.5?mW.y-uMistY:max(mW.y-instanceMatrix[3].y,mW.y-uMistY-28.);
 #else
 vec4 mW=modelMatrix*vec4(transformed,1.);vMh=mW.y-uMistY;
 #endif
 vMp=mW.xz;
 `;
const LEAFY=`/* by day the blue leaves of the Spirit Forest are plain green */
vec3 leafy(vec3 c){float k=smoothstep(.40,.75,c.b/max(c.g,.001))*step(c.r,c.b)*(1.-uSpi),g=max(c.g,c.b*.62);return mix(c,vec3(g*.50,g*1.02,g*.20),k);}
`;
/* the light that lamps throw on streets and walls, drawn once into a picture seen from above (see night/light.js). at: a place, y: its height */
const LAMP=`uniform sampler2D uLm;uniform vec4 uLmO;
#ifdef HANG
/* the hanging city has storeys: the picture holds four maps side by side, for the depths, the streets, the high walks and the cavern in the mountain (see hang/light.js) */
vec3 lampOn(vec2 q,float y,vec2 o){if(q.x<.004||q.x>.996||q.y<.004||q.y>.996)return vec3(0.);vec4 m=textureLod(uLm,(q+o)*.5,0.);float h=y-(m.a*161.9-62.);return m.rgb*m.rgb*2.*exp(-max(h-2.5,0.)/4.5)*smoothstep(-5.5,-1.2,h);}
vec3 lampAt(vec2 at,float y){vec2 q=(at-uLmO.xy)*uLmO.z;return y>74.?lampOn(q,y,vec2(1.,1.)):lampOn(q,y,vec2(0.))+(y>6.?lampOn(q,y,vec2(1.,0.)):lampOn(q,y,vec2(0.,1.)));}
#else
vec3 lampAt(vec2 at,float y){vec2 q=(at-uLmO.xy)*uLmO.z;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return vec3(0.);vec4 m=textureLod(uLm,q,0.);float h=y-(m.a*161.9-96.);return m.rgb*m.rgb*2.*exp(-max(h-2.5,0.)/6.5)*smoothstep(-7.,-2.,h);}
#endif
`;
const NOISE=`float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
/* overlapping scales, tips towards +y. x: shade, y: ink line */
vec2 scl(vec2 p){float r=floor(p.y);vec2 f=vec2(fract(p.x+mod(r,2.)*.5)*2.-1.,fract(p.y));float b=.42+.5*sqrt(max(0.,1.-f.x*f.x));return vec2(f.y<b?mix(.80,1.12,f.y/b):.66,step(abs(f.y-b),.085));}
vec3 vor(vec2 x){vec2 n=floor(x),f=fract(x);float a=8.,b=8.;vec2 id=n;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+h2(n+g)*.8-f;float d=dot(r,r);if(d<a){b=a;a=d;id=n+g;}else if(d<b)b=d;}return vec3(sqrt(b)-sqrt(a),h2(id));}
float sn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
/* kinds: 0 plain 1 roof 2 stone 3 wood 4 land 5 glow 6 falls 7 lava 8 leaves 9 lava falls 10 gold 11 flagstones 12 flame-coloured glass 13 sea 14 pool water
   15 dragon body (belly plates and scales) 16 small scales 17 living flame 18 burning feather 19 carved scales 20 rock with glowing cracks
   Spirit Forest: 21 glowing river 22 things that glow by themselves 23 lake 24 streams of light 25 old bark with moss 26 mossy rock 27 golden heart
   28 mushroom cap 29 mushroom stem and spots 30 leaves that glow 32 flowers that glow.
   City of the Giants: 33 masonry of huge blocks 34 weathered carved stone 35 its ground 36 still dark water that mirrors 37 cliffs 38 carved columns 39 runes that glow at night 40 white falling water. Water Kingdom, from 41: glow, pearl stone, paving, canal, falls, windows, lines of energy, sea floor, coral, parasols, glass roofs, stems, strands, skin of animals, warm lamps. Snowhaven, from 60: snow with rock, shingles, snow on things, carved knotwork, boards, fjord, ice, runes, logs, river, hot pools. City of Endless Night, from 80: its ground of wet cobbles, slates, gothic masonry, rose window, leaded glass, half-timbered walls seen from afar, plaster, dark river, statue stone, feathers. Clockwork City, from 90: setts, brick, dressed stone, copper roofs, tiles, brass, iron, sash windows, dials, the titan's plates, fire (101), striped cloth, planks. By day all of these are ordinary plants and stones. Detail is drawn as ink marks, not texture. */
const mat=new T.MeshToonMaterial({gradientMap:ramp,vertexColors:true,side:T.DoubleSide});
mat.onBeforeCompile=s=>{Object.assign(s.uniforms,{uSun:U.sun,uHatch:U.hatch,uInk:U.ink,uPx:U.px,uT:U.time,uGlow:U.glow,uGold:U.gold,uSpi:U.spi,uMist:U.mist,uMistC:U.mistC,uMistY:U.mistY,uMT:U.time,uMK:U.mistK,uHd:U.heads,uRip:U.rip,uRipO:U.ripO,uTop:U.top,uLow:U.low,uP1:U.pave1,uP2:U.pave2,uR1:U.rock1,uR2:U.rock2,uAsh:U.ash,uDeep:U.deep,uBl:U.bl,uLm:U.lm,uLmO:U.lmO,...SEAU});
 s.vertexShader='attribute float kind;uniform vec4 uMK;uniform float uT,uMistY;varying float vMh;varying vec2 vMp;varying float vK;varying vec3 wp,wn;varying vec2 vU;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vK=kind;vU=uv;if(kind>52.5&&kind<53.5||kind>55.5&&kind<56.5){vec3 sw=position;
 #ifdef USE_INSTANCING
 sw=instanceMatrix[3].xyz;
 #endif
 float hg=kind>54.?transformed.y*uv.y*.10:uv.y*.045;transformed.x+=hg*sin(uT*.75+sw.x*.13+sw.z*.09+uv.y*(kind>54.?2.6:.30));transformed.z+=hg*cos(uT*.6+sw.z*.12+uv.y*(kind>54.?2.2:.25));}if(kind>8.5&&kind<9.5)transformed+=normal*(.16*sin(sqrt(max(uv.y,0.)+1.)*6.-uT*7.+uv.x*.8)+.10*sin(uv.x*2.3+uT*3.));vec4 W=vec4(transformed,1.);wn=normal;
 #ifdef USE_INSTANCING
 W=instanceMatrix*W;{mat3 im=mat3(instanceMatrix);wn=normalize(im*(normal/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2]))));}
 #endif
 wp=(modelMatrix*W).xyz;if(kind>35.5&&kind<36.5&&abs(wp.y)<4.01){W.y+=.07*sin(wp.x*.11+wp.z*.07+uT*.9)+.05*sin(wp.z*.13-wp.x*.06+uT*1.3);transformed.y=W.y;}${MISTV}if(abs(kind-4.)<.1||kind>34.5&&kind<35.5&&uMK.z<1.5)vMh=0.;`);
 s.fragmentShader='uniform float uSun,uHatch,uPx,uT,uGlow,uGold,uSpi,uDeep,uBl;uniform vec3 uInk,uP1,uP2,uR1,uR2,uAsh,uTop,uLow;uniform vec4 uHd[8],uRipO;uniform sampler2D uRip;varying float vK;varying vec3 wp,wn;varying vec2 vU;\n'+LAMP+NOISE+LEAFY+MIST+SEA+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 flatN=cross(dFdx(wp),dFdy(wp));float K=floor(vK+.5),dist=length(vViewPosition),near=1.-smoothstep(38.,85.,dist),mark=0.,em=0.,ge=1.,hot=0.;vec3 c=diffuseColor.rgb;vec3 an=abs(wn);vec2 q=an.x>an.z?wp.zy:wp.xy;
#if defined(HAS_1)
 if(K==1.){float ry=vU.y*10.,rw=floor(ry),cx=vU.x*56.+mod(rw,2.)*.5,r=h3(vec3(floor(cx),rw,3.));c*=r>.8?1.12:r<.14?.86:1.;mark=max(step(.88,fract(ry))*step(.22,h3(vec3(floor(cx*.5),rw,8.))),step(.9,fract(cx))*step(.55,r));}
#endif
#if defined(HAS_2)
 if(K==2.){float y=q.y/.85,rw=floor(y),x=q.x/1.6+mod(rw,2.)*.5+h3(vec3(rw,1.,2.)),r=h3(vec3(floor(x),rw,7.));vec2 f=vec2(fract(x),fract(y));if(an.y<.7){c*=r>.8?.88:1.;mark=max(step(f.x,.05),step(f.y,.08))*step(.5,r);}}
#endif
#if defined(HAS_3)
 if(K==3.){float l=floor(q.x*4.);mark=step(.86,fract(q.x*4.+.25*sin(q.y*1.7+l)))*step(.45,h3(vec3(l,floor(q.y*.7),2.)));}
#endif
#if defined(HAS_4)
 if(K==4.){float up=normalize(wn).y,wob=sin(wp.x*.7+sin(wp.z*.5))*.22+sin(wp.z*.9+wp.x*.3)*.2;
  if(vU.x+wob<0.){vec3 v=vor(wp.xz*.55);c=mix(uP1,uP2,step(.62,v.y));if(vU.y<0.)c=mix(c,v.y>.72?vec3(.13,.27,.18):mix(vec3(.30,.36,.36),vec3(.20,.26,.28),step(.4,v.y)),-vU.y);mark=1.-step(.075,v.x);}
  else if(vU.x+wob<.4)mark=1.;
  else if(up<.72){c=mix(mix(uR1,uR2,step(.5,fract(wp.y*.28+wob*.2))),uAsh*(.75+.25*step(.5,fract(wp.y*.17+wob*.2))),max(vU.y,0.));if(vU.y<0.)c=mix(c,mix(vec3(.13,.19,.23),vec3(.09,.14,.18),step(.5,fract(wp.y*.24+wob*.2))),-vU.y);}
  else{float b=sin(wp.x*.09+2.*sin(wp.z*.05))*sin(wp.z*.08+1.5*sin(wp.x*.06));if(vU.y<0.)c=leafy(c);if(b>.35)c*=vec3(1.18,1.1,.8);vec2 g=wp.xz*1.3,i=floor(g),o=fract(g)-h2(i)*.7-.15;mark=step(abs(o.x-o.y*.3),.05)*step(abs(o.y),.17)*step(.6,h2(i+7.).x);if(vU.y<-.4&&near>.02&&uSpi>.3&&h2(i+3.).x>.955&&length(o)<.13){c=h2(i+5.).y>.4?vec3(.10,.85,.80):vec3(.50,.25,.95);em=1.;}}}
#endif
#if defined(HAS_8)
 if(K==8.){c=leafy(c);vec3 g=wp*1.15,i=floor(g);vec3 o=fract(g)-.5;float r=h3(i);c*=r>.82?1.14:1.;mark=step(.7,r)*step(abs(length(o.xy+vec2(0.,.12))-.3),.05)*step(0.,o.y);}
#endif
#if defined(HAS_6)
 if(K==6.){float a=sin(vU.x*37.+sin(vU.y*9.+uT*3.)*1.2)+sin(vU.x*83.+vU.y*3.);float d=fract(vU.y*2.2+uT*.55+sin(vU.x*21.)*.3);bool au=c.r>c.b*1.5,sp=c.r<.3;c=a>.55||d>.86?(au?vec3(1.,.70,.20):vec3(1.)):a>-.6?(au?vec3(.98,.40,.035):vec3(.55,.84,.98)):(au?vec3(.66,.20,.012):vec3(.2,.6,.9));if(sp){c=mix(c,c.r>.9?vec3(.80,1.,.98):c.r>.5?vec3(.16,.86,.86):vec3(.02,.46,.58),uSpi);em=step(.3,uSpi);}}
#endif
#if defined(HAS_7)
 if(K==7.){/* crust plates drift on the lava, their cracks breathe, and brighter streams run between them */
  vec2 m=vec2(vU.x,vU.y-uT*1.9);m.x+=sin(m.y*.13+uT*.3)*1.6+.5*sin(m.y*.37-uT*.8);m.y=m.y*.62+.45*sin(vU.x*.45+uT*.5);
  vec3 v=vor(m*.2);float lk=near*.65+.35,r=v.y,b=.5+.5*sin(uT*1.3+v.z*6.28);
  if(r>.64)c=v.x<.17+.06*b?vec3(.80,.13,.025):r>.86?vec3(.25,.04,.025):vec3(.36,.058,.028);
  else{float f=sin(vU.x*1.25+sin(vU.y*.21-uT*1.7)*1.7+r*9.)+.55*sin(vU.y*.46-uT*3.+vU.x*.7),k=fract(uT*.33+v.z*7.);c=f>1.12?vec3(1.,.66,.10):f>.15?vec3(1.,.40,.025):vec3(1.,.24,.015);if(r<.2){float e=v.x-.85+.5*k;c=e>.0&&k<.86?(e<.09?vec3(1.,.86,.28):vec3(1.,.55,.06)):c;}}
  c=v.x<(.035+.035*b)*lk?vec3(1.,.88,.30):v.x<(.11+.06*b)*lk?vec3(1.,.54,.04):c;}
#endif
#if defined(HAS_9)
 if(K==9.){/* falls faster the further it drops, in threads and clots */
  float g=sqrt(max(vU.y,0.)+1.)*2.5-uT*3.6,a=sin(vU.x*2.1+sin(g*.9)*1.2)+.6*sin(vU.x*4.7+g*.8)+.35*sin(g*2.3+vU.x);vec3 v=vor(vec2(vU.x*.62+.25*sin(g*.7),g*.62));
  c=a>.95?vec3(1.,.90,.36):a>.05?vec3(1.,.60,.06):a>-1.05?vec3(1.,.31,.02):vec3(.74,.12,.02);
  if(v.y>.74&&v.x>.20)c=v.x>.34?(v.z>.45?vec3(.40,.06,.03):vec3(1.,.95,.55)):(v.z>.45?vec3(.80,.14,.02):vec3(1.,.74,.14));}
#endif
#if defined(HAS_11)
 if(K==11.){if(an.y>.7){vec3 v=vor(wp.xz*.62);c*=v.y>.66?.84:v.y<.2?1.08:1.;mark=1.-step(.07,v.x);}else{float y=q.y/.85,x=q.x/1.6+mod(floor(y),2.)*.5;mark=max(step(fract(x),.05),step(fract(y),.08))*step(.5,h3(vec3(floor(x),floor(y),7.)));}}
#endif
#if defined(HAS_14)
 if(K==14.){vec3 v=vor(wp.xz*.55+vec2(sin(wp.z*.6+uT*.8),cos(wp.x*.6+uT*.7))*.18);c*=v.y>.55?1.1:1.;c=v.x<.06*near?vec3(1.,1.,.9):c;}
#endif
#if defined(HAS_12)
 if(K==12.){vec3 v=vor(vU*.85+3.);float r=v.y;c=r>.72?vec3(1.,.70,.10):r>.4?vec3(1.,.36,.02):r>.16?vec3(1.,.13,.01):vec3(.60,.02,.012);mark=0.;c=v.x<.075*near+.02?vec3(.12,.05,.04):c;}
#endif
#if defined(HAS_13)
 if(K==13.){vec2 m=wp.xz*.045;m+=vec2(sin(wp.z*.03+uT*.4),cos(wp.x*.03+uT*.35))*.25;vec3 v=vor(m);c*=v.y>.55?1.12:1.;c=v.x<.045*(1.-smoothstep(120.,700.,dist))?vec3(.93,1.,.95):c;}
#endif
 if(K>14.5){
  if(false){}
#if defined(HAS_15)||defined(HAS_19)
  else if(K==15.||K==19.){float a=abs(vU.x);near=K==15.?1.-smoothstep(140.,420.,dist):1.-smoothstep(170.,520.,dist);
   if(a>2.2){float r=fract(vU.y*(K==15.?1.25:1.5));c=K==15.?(c.g>.3?vec3(.62,.07,.03):vec3(.93,.60,.16)):c*1.22;c*=r>.62?.84:1.;mark=max(step(.88,r),step(a,2.26));}
   else{vec2 e=scl(vec2(vU.x*(K==15.?2.2:2.9),vU.y*(K==15.?1.7:2.3)));c*=mix(1.,e.x,near*.7+.3);mark=e.y;}}
#endif
#if defined(HAS_16)
  else if(K==16.){near=1.-smoothstep(90.,300.,dist);vec2 e=scl(vU*vec2(2.6,2.8));c*=mix(1.,e.x,near*.5+.2);mark=e.y*.55;}
#endif
#if defined(HAS_17)
  else if(K==17.){float f=(1.-abs(vU.x))*.75-vU.y*.72+.34+.13*sin(vU.y*8.-uT*9.+wp.x*.35+wp.y*.3)+.05*sin(vU.y*19.-uT*13.);c=f>.70?vec3(1.,.90,.34):f>.40?vec3(1.,.56,.05):f>.08?vec3(1.,.25,.015):vec3(.82,.07,.012);em=1.;}
#endif
#if defined(HAS_18)
  else if(K==18.){near=1.-smoothstep(60.,230.,dist);float x=abs(vU.x),e=vU.y+.05*sin(vU.x*8.+vU.y*5.)-x*.10;c=e>.90?vec3(1.,.86,.28):e>.76?vec3(1.,.50,.05):c*(x<.45?1.1:.86);mark=max(step(x,.045)*step(vU.y,.9),step(.86,fract(vU.y*6.-x*1.6))*step(.5,fract(vU.x*1.7+.3))*.6);}
#endif
#if defined(HAS_20)
  else if(K==20.){vec2 p=an.y>max(an.x,an.z)?wp.xz:q;near=1.-smoothstep(150.,560.,dist);vec3 v=vor(p*.115+vec2(0.,wp.y*.01));float hot=step(.60,h3(vec3(floor(p*.035),4.)))*step(v.y,.75);c*=v.y>.68?.86:v.y<.22?1.1:1.;float w=.035+.03*hot;if(v.x<w){if(hot>.5){c=v.x<.026?vec3(1.,.80,.22):vec3(1.,.34,.02);em=1.;}else mark=.8;}}
#endif
#if defined(HAS_21)
  else if(K==21.){/* the glowing river: bands of light winding with the current */
   vec2 m=vU;m.x+=sin(m.y*.10+uT*.35)*1.7+.7*sin(m.y*.27-uT*.9);float a=sin(m.x*.62+sin(m.y*.13-uT*.8)*2.1),b=abs(fract(m.x*.21+.33*sin(m.y*.075-uT*.42)+.10*sin(m.y*.33-uT*1.4))-.5),r=h3(vec3(floor(m.x*.21+.33*sin(m.y*.075-uT*.42)+.10*sin(m.y*.33-uT*1.4)),floor(m.y*.05-uT*.12),2.));
   c=a>.35?vec3(.015,.40,.47):a>-.5?vec3(.008,.27,.38):vec3(.005,.17,.29);if(b<.085)c=b<.028&&r>.35?vec3(.62,1.,.94):vec3(.05,.64,.66);
   if(uSpi<1.){vec3 d=a>.35?vec3(.07,.36,.50):a>-.5?vec3(.05,.28,.42):vec3(.035,.21,.34);if(b<.085)d=b<.028&&r>.35?vec3(.85,.97,1.):vec3(.16,.50,.64);c=mix(d,c,uSpi);}em=1.;}
#endif
#if defined(HAS_22)
  else if(K==22.){near=1.-smoothstep(25.,70.,dist);if(c.b>c.r*1.05){float l=dot(c,vec3(.3,.5,.2));c=mix(mix(vec3(l),c,.3)*.72,c,uSpi);ge=uSpi;}}
#endif
#if defined(HAS_28)
  else if(K==28.){near=1.-smoothstep(25.,70.,dist);c=mix(c.g>.25?vec3(.55,.33,.14):c.r>.4?vec3(.56,.09,.05):vec3(.36,.15,.07),c,uSpi);ge=uSpi;}
#endif
#if defined(HAS_29)
  else if(K==29.){near=1.-smoothstep(25.,70.,dist);c=mix(vec3(.74,.64,.46),c,uSpi);ge=uSpi;}
#endif
#if defined(HAS_30)
  else if(K==30.){near=1.-smoothstep(25.,70.,dist);float l=dot(c,vec3(.3,.5,.2));c=mix(vec3(.05,.17,.035)+l*vec3(.17,.36,.05),c,uSpi);ge=uSpi;}
#endif
#if defined(HAS_32)
  else if(K==32.){near=1.-smoothstep(25.,70.,dist);ge=uSpi;}
#endif
#if defined(HAS_23)
  else if(K==23.){float e=clamp(vU.x,0.,1.);vec2 m=wp.xz*vec2(.050,.105);m+=vec2(sin(wp.z*.09+uT*.5),cos(wp.x*.05+uT*.42))*.24;vec3 v=vor(m);float n=near=1.-smoothstep(120.,520.,dist);
   c=mix(vec3(.02,.24,.58),vec3(.05,.50,.72),e);c*=v.y>.6?1.16:v.y<.22?.88:1.;if(v.x<.05*n+.012&&v.z>.42)c=mix(c,vec3(.62,.92,1.),.8);vec2 k=wp.xz*vec2(.35,.6);float g=h3(vec3(floor(k),floor(uT*1.6)));if(g>.97&&length((fract(k)-.5)*vec2(1.,1.6))<.2)c=vec3(1.);if(e>.935+.05*sin(wp.x*.5+uT*1.3)+.04*sin(wp.z*.7-uT))c=vec3(.88,1.,1.);}
#endif
#if defined(HAS_24)
  else if(K==24.){if(uSpi<.02||h3(vec3(floor(vU.y*.5),floor(vU.x*4.),1.))>uSpi*1.05)discard;float f=fract(vU.y*.11-uT*.22+vU.x*.5);c=mix(c,vec3(.85,1.,1.),step(.72,f));if(vU.x<0.&&fract(vU.y*.55+uT*.12)>.52+.3*sin(vU.y*.13))discard;em=1.;}
#endif
#if defined(HAS_25)
  else if(K==25.){near=1.-smoothstep(160.,520.,dist);float g=fract(vU.y*7.+.35*sin(vU.x*23.)+.2*sin(vU.x*61.+vU.y*9.)),l=floor(vU.y*7.+.35*sin(vU.x*23.));c*=g<.22?.72:g>.7?1.14:1.;mark=step(g,.07)*step(.35,h3(vec3(l,floor(vU.x*9.),4.)));float t=normalize(wn).y+.22*sin(wp.x*.7+wp.y*.4)*sin(wp.z*.8);if(t>.52){c=t>.72?vec3(.12,.36,.17):vec3(.07,.25,.14);mark=0.;}}
#endif
#if defined(HAS_26)
  else if(K==26.){near=1.-smoothstep(60.,170.,dist);float t=normalize(wn).y+.18*sin(wp.x*1.1+1.)*sin(wp.z*.9);vec3 v=vor((an.y>.7?wp.xz:q)*.38+vec2(0.,wp.y*.05));c*=v.y>.66?.84:v.y<.2?1.1:1.;mark=(1.-step(.05,v.x))*.8;if(t>.60){c=t>.76?vec3(.11,.35,.18):vec3(.06,.24,.15);mark=0.;}}
#endif
#if defined(HAS_27)
  else if(K==27.){vec3 v=vor(vU*vec2(9.,.09)+vec2(0.,-uT*.13));c=v.x<.12?vec3(1.,.93,.55):v.y>.55?vec3(1.,.62,.12):vec3(1.,.48,.05);c=mix(v.x<.12?vec3(.15,.09,.05):v.y>.55?vec3(.30,.19,.10):vec3(.24,.15,.08),c,uSpi);em=step(.3,uSpi);}
#endif
#if defined(HAS_40)
  else if(K==40.){/* white water. It hangs together at the lip and tears into threads as it drops. vU: metres across, seconds of fall. c: how near the side, how far down, foam */
   if(c.b>.5){float r=c.r,n=.6*sn(vec3(wp.xz*.34+vec2(uT*.35,-uT*.22),uT*.7))+.4*sn(vec3(wp.xz*.95-vec2(uT*.5,uT*.3),uT));if(n<.16+.62*r*r)discard;c=n>.34+.55*r*r?vec3(.88,.94,.90):vec3(.52,.68,.64);}
   else{float e=c.r,v=c.g,y=vU.y-uT*.95,w=smoothstep(0.,.22,v),far=smoothstep(250.,900.,dist);float a=sn(vec3(vU.x*.42+.5*sin(y*1.7),y*1.7,1.)),b=sn(vec3(vU.x*1.7,y*1.05,5.)),k=.55*a+.45*b;if(e+.55*(sn(vec3(vU.x*.7,y*1.5,9.))-.5)*(.25+.75*w)>.93)discard;
    k+=mix(-.17,.045,w)+.10*smoothstep(.75,1.,v)-.10*smoothstep(.72,.95,e);k=mix(k,.5+.05*w,far*.35);c=k>.55?vec3(.88,.94,.90):k>.43?vec3(.62,.76,.72):k>.31?vec3(.36,.53,.50):vec3(.17,.33,.31);}
   c*=.35+.65*uSun;em=1.;}
#endif
#ifdef STONES
  else if(K>32.5&&K<39.5){
   /* px: size of a pixel out there. Lines keep their width and fade instead of flickering */
   float px=dist*.0011;near=1.;vec3 nn=normalize(wn);float qa=floor(atan(nn.x,nn.z)*2.5465+.5)*.3927,hx=wp.x*cos(qa)-wp.z*sin(qa);bool flt=abs(nn.y)>.75;vec2 g=flt?wp.xz:vec2(hx,wp.y);
   #define LN(d,w) ((1.-smoothstep((w),(w)+px*1.4,(d)))*min(1.,(w)*2.4/px))
   if(false){}
#if defined(HAS_36)
   else if(K==36.){
    vec3 v=normalize(wp-cameraPosition);vec2 m=wp.xz*.16+vec2(uT*.10,uT*.07);float rf=(sn(vec3(m*1.,uT*.12))-.5)*2.,rg=(sn(vec3(m.yx*1.9+7.,uT*.17))-.5)*2.,ca=min(1.,26./dist);vec2 rs=vec2(0.),ru=(wp.xz-uRipO.xy)*uRipO.z;float rh=0.;if(uRipO.w>.5&&ru.x>0.&&ru.y>0.&&ru.x<1.&&ru.y<1.){const float e=1./256.;rh=textureLod(uRip,ru,0.).r;rs=vec2(textureLod(uRip,ru+vec2(e,0.),0.).r-textureLod(uRip,ru-vec2(e,0.),0.).r,textureLod(uRip,ru+vec2(0.,e),0.).r-textureLod(uRip,ru-vec2(0.,e),0.).r)*2.;}vec3 r=reflect(v,normalize(vec3(rf*.045*ca+.004*rg-rs.x*.55,1.,rg*.045*ca-rs.y*.55)));r.y=max(r.y,.004);
    vec3 sk=mix(uLow,uTop,smoothstep(.02,.75,r.y)),st=mix(uLow,vec3(.30,.33,.27)*(.35+.65*uSun),.55),hit=sk;
    if(wp.z>-120.&&wp.z<332.&&abs(wp.x)<76.&&wp.y>-3.){float rx=r.x<0.?min(r.x,-.03):max(r.x,.03),t=((rx>0.?74.:-74.)-wp.x)/rx,y=wp.y+r.y*t,z=wp.z+r.z*t,cel=floor(z/17.),h=92.+46.*h3(vec3(cel,rx>0.?1.:2.,3.));if(z>326.||z<-128.)h=0.;if(y<h){float ar=abs(fract(z/17.)-.5),dk=step(ar,.27)*step(fract(y/38.),.62);hit=mix(st*(1.-.42*dk),uLow,smoothstep(90.,520.,t));}
     for(int i=0;i<8;i++){vec4 e=uHd[i];vec3 S=vec3(1.5,2.75,1.6)*e.w,o=(wp-e.xyz)/S,d=r/S;float A=dot(d,d),B=dot(o,d),C2=dot(o,o)-1.,D=B*B-A*C2;if(D>0.&&B<0.){float tt=(-B-sqrt(D))/A;vec3 nq=o+d*tt;hit=mix(vec3(.40,.42,.33)*(.4+.6*uSun)*(nq.x*-.5+nq.z*.4+nq.y*.6>.18?1.25:.72),uLow,smoothstep(60.,600.,tt+dist));}}}
    else{float h=.30+.10*sn(vec3(atan(r.x,r.z)*9.,1.,2.))+.05*h3(vec3(floor(atan(r.x,r.z)*40.),1.,2.));if(r.y<h)hit=mix(st,uLow,.45);}
    float fr=mix(.20,.80,pow(1.-min(1.,abs(v.y)),2.4));vec3 dp=mix(vec3(.008,.115,.105),vec3(.03,.20,.165),clamp(vU.x,0.,1.))*(.45+.55*uSun);c=mix(dp,hit*vec3(.80,.97,.92),fr);
    float e=clamp(vU.x,0.,1.);if(e>.955+.03*rf)c=mix(c,vec3(.62,.74,.66)*(.4+.6*uSun),.7);
    float gl=sn(vec3(wp.xz*vec2(.5,1.6),uT*.35));if(gl>.86&&dist<90.)c=mix(c,uLow,.22);{float sl=length(rs),k=rs.x*-.6+rs.y*.55;if(sl>.05)c=mix(c,k>0.?mix(uLow,vec3(.9,1.,.96),.35)*(.45+.55*uSun):c*.55,min(.5,(sl-.05)*2.2));float cr=smoothstep(.055,.07,rh)*(1.-smoothstep(.095,.115,rh));if(cr>0.)c=mix(c,mix(uLow,vec3(1.),.5)*(.45+.55*uSun),cr*.6*(1.-smoothstep(22.,34.,dist)));}em=1.;ge=0.;}
#endif
   else{
    float n=sn(wp*vec3(.055,.034,.055)),n2=sn(wp*.31),st=sn(vec3(hx*.23,wp.y*.017,qa*3.));vec3 moss=mix(vec3(.085,.155,.075),vec3(.185,.25,.125),step(.52,n2));float mo=n+.28*n2,wide=1.-.5*smoothstep(200.,900.,dist);
    if(false){}
#if defined(HAS_33)
    else if(K==33.){
     float ry=g.y/2.6,rw=floor(ry),wx=5.2*(.75+.6*h3(vec3(rw,3.,2.+qa))),cx=g.x/wx+h3(vec3(rw,9.,1.))*7.,id=h3(vec3(floor(cx),rw,5.+qa));vec2 f=vec2(fract(cx)*wx,fract(ry)*2.6);float dj=min(min(f.x,wx-f.x),min(f.y,2.6-f.y));
     c*=1.+(id-.5)*.26*wide;if(id>.972)c*=.62;c*=mix(1.,.80,smoothstep(.56,.58+px*.02,st));mark=LN(dj,.07)*.85;if(id<.34){vec3 v=vor(g*.27+3.);mark=max(mark,LN(v.x*3.,.05)*.55);}
     if(nn.y>.5?mo>.52:mo>.86+.05*step(dj,.3)){c=moss*(nn.y>.5?1.1:.85);mark*=.3;}}
#endif
#if defined(HAS_34)
    else if(K==34.){
     vec3 v=vor(g*.075+vec2(n2*.5,n));float ck=step(.42,v.y);c*=v.y>.70?.90:v.y<.18?1.07:1.;c*=mix(1.,.82,smoothstep(.57,.59,st));mark=LN(v.x*10.,.10)*ck*.8;if(dist<140.){vec3 w=vor(g*.42);mark=max(mark,LN(w.x*2.,.03)*step(.66,w.y)*.5);c*=w.z>.8?.93:1.;}
     if(nn.y>.42?mo>.60-.25*(nn.y-.42):mo>.95){c=moss*1.05;mark*=.35;}}
#endif
#if defined(HAS_35)
    else if(K==35.){
     /* a steep face is rock, whatever lies on its upper edge */float fy=abs(flatN.y)/max(1e-9,length(flatN)),up=fy<.5?min(nn.y,fy):nn.y,wob=sin(wp.x*.31+sin(wp.z*.23))*.7+sin(wp.z*.37+wp.x*.13)*.6;
     if(up<.70){float b=wp.y*.16+.5*n2+.8*n;c=mix(uR1,uR2,step(.5,fract(b)));c*=mix(1.,.8,step(.6,st));vec3 v=vor(g*.10);mark=LN(v.x*9.,.10)*step(.35,v.y)*.7;if(mo>.70)c=moss*.9;}
     else if(vU.x+wob<0.){float a=wp.x/6.4+.5,rw=floor(a),b=wp.z/(6.4*(.8+.5*h3(vec3(rw,2.,2.))))+h3(vec3(rw,4.,1.))*5.,id=h3(vec3(rw,floor(b),6.));vec2 f=vec2(fract(a)*6.4,fract(b)*6.4);float dj=min(min(f.x,6.4-f.x),min(f.y,6.4-f.y));c=mix(uP1,uP2,step(.5,id));c*=.94+.12*fract(id*7.);vec3 v=vor(wp.xz*.19);if(id>.55)mark=LN(v.x*4.6,.06)*.6;float w=.10+.38*step(.55,n2)*step(.35,n);mark=max(mark,LN(dj,.09)*.8);if(dj<w+.1&&n2>.45){c=moss;mark=0.;}if(mo>.98||vU.x+wob>-1.6&&n2>.5)c=moss*1.08;}
     else{float b=sin(wp.x*.05+2.*sin(wp.z*.03))*sin(wp.z*.045+1.5*sin(wp.x*.034));if(b>.30)c*=vec3(1.16,1.10,.86);else if(b<-.45)c*=.84;vec2 e=wp.xz*1.1,i=floor(e),o=fract(e)-h2(i)*.7-.15;near=1.-smoothstep(30.,70.,dist);mark=step(abs(o.x-o.y*.3),.05)*step(abs(o.y),.17)*step(.55,h2(i+7.).x)*.7;if(vU.y>0.&&sn(vec3(wp.xz*.12,5.))<vU.y)c=mix(uR2,uR1,step(.5,n2))*.9;}}
#endif
#if defined(HAS_37)
    else if(K==37.){float b=wp.y*.045+1.5*n+.35*n2,l=fract(b);c=mix(uR1,uR2,step(.52,l));c*=mix(1.,.78,smoothstep(.55,.57,st));vec3 v=vor(vec2(g.x*.05,g.y*.022)+n*.6);mark=LN(v.x*16.,.22)*step(.3,v.y)*.75;if(nn.y>.42?mo>.42:mo>.83)c=moss*(nn.y>.42?1.:.8);}
#endif
#if defined(HAS_38)
    else if(K==38.){
     float y=mod(vU.y,14.),k=floor(vU.y/14.),u=vU.x;vec2 q2;float ln=9.,dk=0.;
     if(y>8.6){float w=mod(k,2.);if(w<.5){q2=vec2(fract(u)-.5,(y-11.3)/2.3);float d=length(q2*vec2(2.25,1.));ln=min(abs(d-.88),abs(d-.52))*1.3;dk=step(d,.52);}
      else{q2=vec2(fract(u*1.)-.5,y-8.9);float hh=3.2,xx=abs(q2.x)*3.,yy=q2.y,d=yy<hh?abs(xx-1.):abs(length(vec2(xx,(yy-hh)*.72))-1.);if(yy<.3)d=min(d,abs(yy-.3));ln=d;dk=step(xx,.62)*step(.8,yy)*step(length(vec2(xx,max(0.,yy-hh)*.9)),.62);}
      ln=min(ln,min(abs(y-8.75),abs(y-13.85)));}
     else ln=min(abs(fract(u*2.)-.5)>.5-.001?9.:abs(abs(fract(u*2.)-.5)-.42)*1.5,abs(y-.12));
     c*=1.-.30*dk;c*=mix(1.,.82,smoothstep(.57,.59,st));mark=LN(ln,.055)*.8;vec3 v=vor(g*.12);mark=max(mark,LN(v.x*8.,.07)*step(.62,v.y)*.7);if(nn.y>.5?mo>.45:mo>.90){c=moss*.95;mark*=.3;}}
#endif
#if defined(HAS_39)
    else if(K==39.){
     c*=mix(1.,.85,step(.57,st));vec2 id=floor(vU),f=fract(vU)-.5;float d=9.;for(int i=0;i<4;i++){float e=float(i)*3.+1.;vec2 a=(floor(vec2(h3(vec3(id,e)),h3(vec3(id,e+1.)))*2.99)-1.)*.28,b=(floor(vec2(h3(vec3(id,e+2.)),h3(vec3(id,e+3.)))*2.99)-1.)*.28;if(i==0){a=vec2(0.,-.34);b=vec2(0.,.34);}vec2 ba=b-a;float hh=clamp(dot(f-a,ba)/max(dot(ba,ba),.001),0.,1.);d=min(d,length(f-a-ba*hh));}
     float w=.05,q3=1.-smoothstep(w,w+px*.5,d);if(uSpi>.25&&q3>.3){float pu=.75+.25*sin(uT*1.1+id.x*1.7+id.y*2.3);c=mix(c,vec3(.36,.95,1.)*pu,q3*uSpi);em=1.;}else mark=q3*.8;}
#endif
   }}
#endif
#ifdef NORTH
  else if(K>59.5&&K<79.5){/* Snowhaven: snow, shingles, carved wood, cold water and ice */
   vec3 nn=normalize(wn);float px=dist*.0011+.004,sh=.42+.58*uSun;
   if(false){}
#if defined(HAS_60)
   else if(K==60.){/* deep snow. Where it is steep the rock shows through in streaks, and streets are trodden down to the earth */
    float n=sn(wp*vec3(.035,.05,.035)),n2=sn(wp*.23),qa=floor(atan(nn.x,nn.z)*1.2732+.5)*.7854,hx=wp.x*cos(qa)-wp.z*sin(qa),st=sn(vec3(hx*.085,wp.y*.016,qa*3.)),s2=sn(vec3(hx*.31,wp.y*.05,qa*5.));near=1.;
    float up=mix(nn.y,min(nn.y,abs(flatN.y)/max(1e-9,length(flatN))),.25),r=up+.40*(st-.5)+.17*(s2-.5)+.12*(n-.5);
    float lg=fract(wp.y*.052+1.1*n+.35*s2+.02*st);r+=step(lg,.30+.35*up)*.11*step(.16,up);if(r<.515){float b=fract(wp.y*.05+1.3*n+.5*s2);c=mix(uR1,uR2,step(.5,b));vec3 v=vor(vec2(hx*.06,wp.y*.028)+n);mark=(1.-smoothstep(.02,.02+px*.10,v.x))*step(.3,v.y)*.7;if(r>.49)c*=.62;c=mix(c,vec3(.80,.88,.96),step(.80,n2)*step(.42,up));}
    else{float w=vU.x+.8*(n2-.5)+.5*sin(wp.x*.7+sin(wp.z*.6))*.5;
     if(w<0.){/* trodden: brown earth in the middle, packed snow at the sides */float e=sn(vec3(wp.xz*.38,3.)),e2=sn(vec3(wp.xz*1.7,7.)),k=smoothstep(0.,-2.2,w);c=mix(uP2,uP1,step(.46,e))*(.93+.14*e2);if(e+.45*e2>1.12-.42*k*.6||w>-.5-.7*e)c=vec3(.80,.86,.93)*(.94+.08*step(.5,e2));near=1.-smoothstep(30.,75.,dist);vec2 g=wp.xz*1.15,i=floor(g),o=fract(g)-h2(i)*.6-.2;float d=length(o*vec2(1.,1.5));mark=(step(abs(d-.15),.035)*step(.72,h2(i+7.).x))*.6;}
     else{/* long soft drifts, and here and there a stroke of the pen */float d=fract((wp.x*.35+wp.z*.8)*.045+1.5*n+.25*n2);c*=d<.5?1.:.965;c*=mix(1.,.94,step(.62,n)*step(up,.9));near=1.-smoothstep(70.,240.,dist);vec3 v=vor(wp.xz*.075+vec2(n2,n)*.35);mark=(1.-smoothstep(.012,.012+px*.3,v.x))*step(.80,v.y)*step(.35,s2)*.38;
      if(dist<46.&&em<.5){vec3 g=floor(wp*9.);float t=h3(g);if(t>.985&&fract(t*91.+uT*.35+dot(normalize(cameraPosition-wp),vec3(3.,5.,4.)))>.86)c=vec3(1.25);}}}
   }
#endif
#if defined(HAS_61)
   else if(K==61.){/* wooden shingles. vU: metres along the ridge, metres down the slope */
    near=1.-smoothstep(45.,150.,dist);vec2 e=scl(vec2(vU.x*1.55,-vU.y*1.45));float r=h3(vec3(floor(vU.x*1.55+mod(floor(-vU.y*1.45),2.)*.5),floor(-vU.y*1.45),2.));c*=mix(1.,e.x,near*.75+.25)*(r>.8?1.22:r<.2?.80:1.);mark=e.y*.85;}
#endif
#if defined(HAS_62)
   else if(K==62.){/* snow lying on things */
    float n=sn(wp*.6);c*=nn.y<-.2?vec3(.70,.80,.94):vec3(1.);c*=n>.62?.965:1.;near=1.-smoothstep(20.,60.,dist);}
#endif
#if defined(HAS_63)
   else if(K==63.){/* carved knotwork: three strands woven over and under. vU.x along the band, vU.y from -1 to 1 across it */
    near=1.-smoothstep(28.,95.,dist);vec3 ground=c*.36;float u=vU.x*2.1,v=vU.y,best=-9.,w=.20;vec3 k=c;float ln=0.,on=0.;
    for(int i=0;i<3;i++){float a=u+float(i)*2.0944,y=.56*sin(a),z=sin(2.*a+.3),d=abs(v-y)*inversesqrt(1.+.6*cos(a)*cos(a));if(d<w+.08&&z>best){best=z;on=step(d,w);ln=step(w-.045,d);}}
    float ed=abs(v);if(ed>.86){on=1.;ln=step(ed,.90);}c=mix(ground,k,on);c=mix(k*.72,c,near*.7+.3*step(dist,140.));mark=ln*.9;}
#endif
#if defined(HAS_64)
   else if(K==64.){/* boards. vU.x: metres across them, vU.y: metres along */
    near=1.-smoothstep(40.,130.,dist);float x=vU.x*2.5,i=floor(x),f=fract(x),r=h3(vec3(i,floor(vU.y*.21+h3(vec3(i,1.,2.))),4.));c*=r>.75?1.13:r<.3?.86:1.;float g=sin(vU.y*3.1+i*7.+1.5*sin(f*5.+vU.y*1.3));mark=max(step(f,.07),step(.965,g)*step(.4,r)*step(abs(f-.5),.33)*.6);mark=max(mark,step(fract(vU.y*.21+h3(vec3(i,1.,2.))),.014));}
#endif
#if defined(HAS_65)
   else if(K==65.){/* the fjord: dark, calm and cold. It mirrors the sky, and the lights of the city at night. vU.x: 0 at the shore */
    vec3 v=normalize(wp-cameraPosition);vec2 m=wp.xz*vec2(.09,.16);float a=min(1.,30./dist),r1=sn(vec3(m+vec2(uT*.09,uT*.05),uT*.10))-.5,r2=sn(vec3(m.yx*2.7-uT*.10,uT*.2))-.5;vec3 r=reflect(v,normalize(vec3((r1*.13+r2*.06)*(a+.12),1.,(r1*.09-r2*.09)*(a+.12))));r.y=max(r.y,.003);
    float hill=.10+.11*sn(vec3(atan(r.x,r.z)*5.,1.,2.))+.05*sn(vec3(atan(r.x,r.z)*17.,4.,2.));vec3 sk=mix(uLow,uTop,smoothstep(.02,.70,r.y));if(r.y<hill)sk=mix(sk,vec3(.42,.52,.66)*sh,.62);
    float fr=mix(.10,.74,pow(1.-min(1.,abs(v.y)),2.6));vec3 dp=mix(vec3(.05,.24,.33),vec3(.018,.095,.17),vU.x)*sh;c=mix(dp,sk,fr);float w=r1+.6*r2;c*=w>.20?1.16:w<-.22?.84:1.;
    if(uGlow>.5){float L=smoothstep(.42,1.,uGlow)*smoothstep(130.,48.,wp.z)*smoothstep(-130.,-80.,wp.x)*smoothstep(230.,190.,wp.x),s=sn(vec3(wp.x*.30+r1*1.2,wp.z*.030,2.));s=smoothstep(.62,.70,s)*step(.36,sn(vec3(wp.x*.2,wp.z*.9-uT*.25,uT*.3)));c=mix(c,vec3(1.,.62,.20),s*L*.7);}
    /* thin plates of ice near the shore */float e=1.-vU.x;vec3 p=vor(wp.xz*.16+.05*vec2(sin(uT*.25+wp.z*.05),cos(uT*.2+wp.x*.05)));if(p.y>1.22-e*.72&&p.x>.085){c=mix(vec3(.72,.86,.94)*sh,sk,.16);if(p.x<.13)c=vec3(.93,.98,1.)*sh;}else if(p.y>1.22-e*.72&&p.x>.055&&dist<120.)c*=.55;
    if(vU.x<.075+.02*sin(uT*.8+wp.x*.4))c=vec3(.86,.94,1.)*sh;em=1.;ge=0.;}
#endif
#if defined(HAS_66)
   else if(K==66.){/* ice: clear and blue, with white cracks, tracks of skates and the sky in it */
    vec3 v=normalize(wp-cameraPosition);vec3 a=vor(wp.xz*.055+.3*vec2(sn(wp*.11),sn(wp.zyx*.13))),b=vor(wp.xz*.21+4.);float n=sn(vec3(wp.xz*.045,1.)),n3=sn(vec3(wp.xz*.5,2.));vec3 r=reflect(v,normalize(vec3((n3-.5)*.03,1.,.02*(n-.5))));vec3 sk=mix(uLow,uTop,smoothstep(.0,.75,r.y));float ni=smoothstep(.62,.35,uSun);
    /* the northern lights lie on it at night */float au=smoothstep(.45,.75,sn(vec3(r.x*2.6+wp.x*.004,r.z*1.3+wp.z*.004,uT*.05)));sk=mix(sk,vec3(.12,.85,.55),au*ni*.55);
    c=mix(vec3(.20,.47,.62),vec3(.52,.78,.88),smoothstep(.3,.75,n))*sh;c=mix(c,sk,mix(.24,.72,pow(1.-min(1.,abs(v.y)),2.2)));float w1=1.-smoothstep(.012,.012+px*.25,a.x),w2=(1.-smoothstep(.014,.014+px*.6,b.x))*step(.70,b.y)*(1.-smoothstep(60.,150.,dist));c=mix(c,vec3(.92,.98,1.)*sh,max(w1*.85,w2*.5));
    if(a.y>.8)c*=1.09;/* skates */{vec2 q2=wp.xz*.055;vec2 i=floor(q2);vec2 o=(fract(q2)-.5)*2.;float rr2=.35+.5*h2(i).x,d=abs(length(o-.3*(h2(i+3.)-.5))-rr2);if(d<.006+px*.05&&dist<90.&&h2(i+9.).y>.35)c=mix(c,vec3(.95,1.,1.)*sh,.55);}
    /* snow blown over it at the rim */if(vU.x+.55*(sn(vec3(wp.xz*.09,5.))-.5)+.2*(n3-.5)<.16||n>.80)c=mix(vec3(.90,.95,1.)*sh,c,.12);em=1.;ge=0.;}
#endif
#if defined(HAS_67)
   else if(K==67.){/* rune stones: letters that shine softly. vU in letters */
    near=1.-smoothstep(60.,170.,dist);vec2 id=floor(vU),f=fract(vU)-.5;float d=9.;for(int i=0;i<4;i++){float e=float(i)*3.+1.;vec2 a=(floor(vec2(h3(vec3(id,e)),h3(vec3(id,e+1.)))*2.99)-1.)*.28,b=(floor(vec2(h3(vec3(id,e+2.)),h3(vec3(id,e+3.)))*2.99)-1.)*.28;if(i==0){a=vec2(0.,-.34);b=vec2(0.,.34);}vec2 ba=b-a;float hh=clamp(dot(f-a,ba)/max(dot(ba,ba),.001),0.,1.);d=min(d,length(f-a-ba*hh));}
    float n=sn(wp*.7);c*=n>.6?.88:1.;float g=1.-smoothstep(.055,.055+px*2.,d);if(g>.3){float pu=.80+.20*sin(uT*.9+id.x*1.7+id.y*2.3);c=mix(c,mix(vec3(.10,.55,.80),vec3(.40,.93,1.),min(1.,uGlow))*pu,g);em=1.;}else if(d<.16)c*=mix(1.,.62,near);}
#endif
#if defined(HAS_68)
   else if(K==68.){/* walls of logs or thick planks laid flat. vU.y: metres up */
    near=1.-smoothstep(40.,130.,dist);float y=vU.y*2.3,i=floor(y),f=fract(y),r=h3(vec3(i,floor(vU.x*.17+h3(vec3(i,5.,1.))),3.));c*=(r>.72?1.12:r<.3?.86:1.)*mix(.84,1.06,smoothstep(.05,.75,f));mark=max(step(f,.085),step(.95,sin(vU.x*2.3+i*5.+sin(f*6.)))*step(abs(f-.55),.3)*step(.45,r)*.6);}
#endif
#if defined(HAS_69)
   else if(K==69.){/* the river: clear and quick, white where it falls, ice along its banks. vU: metres across, metres along */
    float stp=1.-abs(flatN.y)/max(1e-9,length(flatN)),e=abs(vU.x);
    if(stp>.22){float y=wp.y*.9+uT*3.2,a=sin(vU.x*2.7+sin(y*.7))+.6*sin(vU.x*6.1+y*.8)+.4*sin(y*1.9+vU.x);c=a>.35?vec3(.95,.99,1.):a>-.55?vec3(.62,.84,.94):vec3(.24,.52,.70);if(sn(vec3(vU.x*.8,wp.y*.12,3.))>.62)c=vec3(.80,.93,1.);}
    else{vec2 m=vec2(vU.x*.42,vU.y*.13-uT*.42);float a=sn(vec3(m*1.7,uT*.25)),b=sn(vec3(vU.x*1.1,vU.y*.22-uT*1.1,4.));c=a>.60?vec3(.20,.50,.66):a>.38?vec3(.11,.37,.54):vec3(.06,.27,.43);if(b>.76)c=vec3(.88,.96,1.);if(sn(vec3(wp.xz*.35,8.))+e*.085>1.12)c=vec3(.80,.91,.97);}
    c*=sh;em=1.;ge=0.;}
#endif
#if defined(HAS_70)
   else if(K==70.){/* hot pools */
    vec3 v=vor(wp.xz*.42+vec2(sin(wp.z*.5+uT*.6),cos(wp.x*.5+uT*.5))*.22);float e=vU.x;c=mix(vec3(.06,.56,.62),vec3(.28,.86,.82),e*.8);c*=v.y>.6?1.10:v.y<.2?.90:1.;if(v.x<.022)c=mix(c,vec3(.85,1.,.97),.35);if(e>.9)c=vec3(.88,.98,.95);c*=.52+.48*uSun;c+=vec3(.0,.10,.09)*(1.-min(1.,uSun));em=1.;ge=0.;}
#endif
  }
#endif
#ifdef HANG
  else if(K>109.5){/* the Hanging City: living rock, wet planks, rusty iron */
   vec3 nn=normalize(wn),ev=normalize(wp-cameraPosition);float px=dist*.0011+.004;vec2 tg=normalize(vec2(-nn.z,nn.x)+1e-5);float al=dot(wp.xz,tg);
   if(false){}
#if defined(HAS_110)
   else if(K==110.){/* the rock of the mountain: broken into slabs, moss where it is damp. vU.x: 1 paved with flagstones */
    float n=sn(wp*.11),n2=sn(wp*.6),fl=step(.62,abs(nn.y));vec2 p=fl>.5?wp.xz*vec2(.085,.085):vec2(al*.085,wp.y*.055);vec3 v=vor(p+n*.8),w=vor(p*3.3+n*1.5);float far=1.-smoothstep(120.,420.,dist),md=1.-smoothstep(40.,130.,dist);
    c=mix(uR1,uR2,step(.5,fract(v.y*3.1+.5*n)))*(.82+.36*w.y*md);c*=1.-.30*smoothstep(.5,.8,sn(vec3(al*.5,wp.y*.05,wp.x*.1)))*(1.-fl);
    if(vU.x>.5&&nn.y>.6){vec2 g=wp.xz*.52;float r=floor(g.y),x=g.x*.8+.5*mod(r,2.)+.3*h3(vec3(r,2.,5.)),id=h3(vec3(floor(x),r,1.));vec2 f=vec2(fract(x),fract(g.y)),e=min(f,1.-f);c=mix(uP1,uP2,id)*(.9+.2*n2);mark=(1.-step(.035,min(e.x*1.2,e.y)))*.8;near=md;if(n>.60)c=mix(c,vec3(.065,.085,.045),.7*smoothstep(.60,.68,n+.15*(n2-.5)));}
    else{near=far;mark=max((1.-smoothstep(.015,.02+px*.25,v.x))*.85,(1.-smoothstep(.02,.03+px*.5,w.x))*step(.45,w.y)*.6*md);float ms=smoothstep(.55,.62,n+.22*(n2-.5)+.16*nn.y);c=mix(c,mix(vec3(.050,.068,.032),vec3(.085,.105,.040),step(.5,n2)),ms*.85);}}
#endif
#if defined(HAS_111)
   else if(K==111.){/* planks of streets and bridges. vU: metres along the way, metres across it */
    float b=vU.x/.38,i=floor(b),f=fract(b),id=h3(vec3(i,floor(wp.x*.02),4.)),lod=1.-smoothstep(22.,80.,dist);float cut=step(.5,h3(vec3(i,7.,1.)))*step(abs(vU.y-1.6*(h3(vec3(i,2.,9.))-.5)),.02);
    float gp=max(1.-step(.07,f),cut);c*=mix(1.,.74+.52*id,lod);c=mix(c,c*vec3(.80,.90,.78),step(.72,fract(id*7.)));float gr=sn(vec3(vU.y*1.1,i*3.7+f*3.,2.));c*=1.-.16*step(.60,gr)*lod;near=lod;mark=gp*.9;if(nn.y<.5)mark=step(.9,fract(wp.y*3.1))*.5;
    else{/* rain stands on them in places, and mirrors the lamps */float pd=smoothstep(.60,.66,sn(vec3(wp.xz*.22,4.))+.08*(gr-.5))*(1.-gp),fr=pow(1.-max(0.,-ev.y),4.);vec3 rf=vec3(ev.x,-ev.y,ev.z);fr=mix(.03+.30*fr,.10+.70*fr,pd);vec3 sk=mix(uLow*.85,uTop,smoothstep(0.,.5,rf.y))*.8;vec2 go=normalize(rf.xz+1e-5);vec3 lr=max(lampAt(wp.xz+go*2.,wp.y),lampAt(wp.xz+go*5.5,wp.y)*.9);lr*=smoothstep(.12,.7,max(lr.r,lr.b));c=mix(c,sk,fr*(1.-gp*.7)*(.35+.65*lod))+lr*fr*.42*lod;}}
#endif
#if defined(HAS_112)
   else if(K==112.){/* pale crystals: every face has its own light */float f=pow(1.-abs(dot(nn,ev)),1.6),id=h3(floor(nn*4.+.5)+3.);c=mix(c*(.50+.5*id),vec3(.88,.97,1.),.15+.55*f*id+.12*sin(uT*.7+wp.x*.3+wp.z*.2));em=1.;near=0.;}
#endif
#if defined(HAS_113)
   else if(K==113.){/* roots of the great trees above. Sap glows in their veins. vU.x round it, vU.y along it */float n=sn(wp*.7),v=abs(fract(vU.x*3.+.7*sin(wp.y*.35+wp.x*.2)+.9*n)-.5),g=(1.-smoothstep(.04,.11,v))*step(.42,sn(wp*.23+7.));c*=.8+.4*n;mark=step(.86,fract(vU.x*7.+n))*.6;c=mix(c,vec3(.80,.86,.16)*(.75+.25*sin(uT*.8+wp.x*.15+wp.y*.2)),g);em=step(.5,g);}
#endif
#if defined(HAS_114)
   else if(K==114.){/* iron that has hung in the rain for centuries */float n=sn(wp*1.3),m=sn(wp*4.1),r=smoothstep(.42,.62,n+.3*(m-.5)-.12*nn.y);c=mix(c,mix(vec3(.16,.052,.022),vec3(.25,.095,.036),step(.55,m)),r*.85);vec3 rf=reflect(ev,nn);c+=mix(uLow,vec3(.6,.66,.8),.4)*(1.-r)*(.05+.28*pow(max(0.,rf.y*.6+.4),6.));near=1.-smoothstep(20.,70.,dist);mark=step(.80,m)*step(n,.5)*.35;}
#endif
  }
#endif
#ifdef BRASS
  else if(K>89.5){/* the Clockwork City. Everything here is laid out in the shape's own metres (vU) and never in the place where it stands, so that it may turn and drive */
   vec3 nn=normalize(wn),ev=normalize(wp-cameraPosition);if(dot(nn,ev)>0.)nn=-nn;float px=dist*.0011+.004,lod=1.-smoothstep(34.,120.,dist);
   if(false){}
#if defined(HAS_90)
   else if(K==90.){/* setts of the streets, in fans and rows, with worn bright middles */
    float l=1.-smoothstep(18.,70.,dist);vec2 p=vU*1.25+.018*vec2(sin(vU.y*2.1),sin(vU.x*1.8));float r=floor(p.y*3.1),x=p.x*2.0+mod(r,2.)*.5+.22*h3(vec3(r,2.,5.)),id=h3(vec3(floor(x),r,1.));vec2 f=vec2(fract(x),fract(p.y*3.1)),g=abs(f-.5);float j=smoothstep(.37,.47,max(g.x*.95,g.y));
    float n=sn(vec3(vU*.10,3.)),n2=sn(vec3(vU*.5,7.));c*=mix(1.,.80+.40*id,l);c*=.86+.26*n;c=mix(c,c*vec3(.72,.70,.74),smoothstep(.58,.74,n2)*.55);mark=j*.75;near=l;
    vec3 rf=reflect(ev,normalize(nn+vec3(f.x-.5,0.,f.y-.5)*.25*l));c+=mix(uLow,uTop,smoothstep(0.,.5,rf.y))*pow(1.-max(0.,dot(-ev,nn)),4.)*.38*(1.-j);}
#endif
#if defined(HAS_91)
   else if(K==91.){/* brick */
    float l=1.-smoothstep(20.,62.,dist),r=floor(vU.y/.105),x=vU.x/.31+mod(r,2.)*.5,id=h3(vec3(floor(x),r,7.));vec2 f=vec2(fract(x),fract(vU.y/.105));float j=max(step(f.x,.07),step(f.y,.17));
    float n=sn(vec3(vU*.32,2.)),b=h3(vec3(floor(vU.x/2.6),floor(vU.y/1.9),4.));c*=mix(1.,.80+.40*id,l)*(.90+.18*n)*(.96+.08*b);if(id>.93)c=mix(c,c*vec3(.55,.52,.60),l);c=mix(c,mix(c,vec3(.50,.43,.36),.55),j*l*.8);c*=1.-.30*smoothstep(.55,.85,sn(vec3(vU.x*.7,vU.y*.08,5.)));
    /* from further away only bands of a few rows are seen */float m=(1.-l)*(1.-smoothstep(90.,260.,dist));mark=max(j*l*.10,step(fract(vU.y/.84),.07)*step(.35,h3(vec3(floor(vU.x/1.7),floor(vU.y/.84),2.)))*m*.35);near=1.;}
#endif
#if defined(HAS_92)
   else if(K==92.){/* dressed stone */
    float r=floor(vU.y/.52),x=vU.x/1.12+mod(r,2.)*.5+.3*h3(vec3(r,1.,2.)),id=h3(vec3(floor(x),r,7.));vec2 f=vec2(fract(x),fract(vU.y/.52));float j=max(step(f.x,.028),step(f.y,.06));c*=mix(1.,.90+.20*id,lod)*(.90+.18*sn(vec3(vU*.4,1.)));c*=1.-.28*smoothstep(.55,.85,sn(vec3(vU.x*.5,vU.y*.06,8.)));mark=j*.6;near=lod;}
#endif
#if defined(HAS_93)
   else if(K==93.){/* copper in long sheets with standing seams: brown when it is young, sea green when it is old. vU: along the eaves, down the slope */
    float s=vU.x/.62,i=floor(s),e=abs(fract(s)-.5),id=h3(vec3(i,3.,3.)),y=vU.y/1.9+id,w=px*.8+.03;float old=step(c.r,c.g);float n=sn(vec3(vU.x*.9,vU.y*.22,2.)),m=sn(vec3(vU*1.7,6.));
    vec3 a=old>.5?mix(c,vec3(.10,.085,.055),smoothstep(.62,.80,n+.2*m)*.55):mix(c,vec3(.13,.34,.28),smoothstep(.60,.78,n+.25*m)*.65);c=a*mix(1.,.88+.24*h3(vec3(i,floor(y),1.)),lod);mark=max(smoothstep(.5-w,.5,e)*.75,step(fract(y),.03)*.6);near=1.-smoothstep(60.,210.,dist);c*=1.+.35*lod*smoothstep(.40,.43,e)*(1.-smoothstep(.45,.47,e));vec3 rf=reflect(ev,nn);c+=c*.5*smoothstep(.25,.5,rf.y)*(1.-old*.6);}
#endif
#if defined(HAS_94)
   else if(K==94.){/* roof tiles */
    vec2 p=vec2(vU.x*2.6,-vU.y*2.7),e=vec2(fract(p.x+mod(floor(p.y),2.)*.5),fract(p.y));float r=h3(vec3(floor(p.x+mod(floor(p.y),2.)*.5),floor(p.y),2.));c*=mix(1.,mix(.78,1.12,e.y)*(r>.84?1.22:r<.18?.74:1.),lod)*(.88+.22*sn(vec3(vU*.35,4.)));mark=max(step(e.y,.12),step(e.x,.06))*.75;near=lod;float m=(1.-lod)*(1.-smoothstep(120.,320.,dist));mark=max(mark*lod,step(fract(vU.y/1.5),.06)*m*.5);near=1.;}
#endif
#if defined(HAS_95)||defined(HAS_96)
   else if(K==95.||K==96.){/* brass and iron: the sky, the dark line of the horizon and a bright edge lie in it */
    vec3 rf=reflect(ev,nn);float y=rf.y,br=K==95.?1.:0.;float sk=smoothstep(.02,.06,y),hi=smoothstep(.46,.50,y)*(1.-smoothstep(.66,.70,y)),lo=1.-smoothstep(-.55,-.50,y);
    c*=mix(.58,1.,sk)*mix(1.,1.16,lo*(1.-sk));c=mix(c,br>.5?mix(c*1.5,vec3(1.,.90,.62),.42):mix(c,uLow,.30),hi);c*=.92+.14*sn(wp*0.+vec3(vU*.8,2.));near=1.;}
#endif
#if defined(HAS_97)
   else if(K==97.){/* sash windows. vU: metres from the middle, metres from the sill. Warm ones have somebody at home */
    vec2 q2=vec2(vU.x/.42+.5*step(.5,fract(vU.x*0.)),vU.y/.56);float l=1.-smoothstep(16.,64.,dist),b=max(smoothstep(.5-.07-px*.6,.5-.04,abs(fract(q2.x+.5)-.5)),smoothstep(.5-.05-px*.5,.5-.03,abs(fract(q2.y)-.5)));float hs=h3(vec3(floor(wp.x*.37),floor(wp.y*.31),floor(wp.z*.37)));vec3 rf=reflect(ev,normalize(nn+vec3(h3(vec3(floor(q2),1.))-.5,0.,h3(vec3(floor(q2),2.))-.5)*.10));
    if(c.r>c.b*1.3){float y=vU.y,cu=smoothstep(.10,.0,abs(vU.x)-.16-.06*sin(y*3.+hs*20.)-.10*hs);c*=(.70+.42*smoothstep(0.,1.5,y))*(.93+.07*sin(uT*(.8+hs)+hs*40.));c=mix(c*vec3(.72,.50,.34),c,cu*.6+.4);c=mix(c,uTop,.10*pow(1.-abs(dot(ev,nn)),2.));em=1.;ge=0.;}
    else{c=mix(c,mix(uLow,uTop,smoothstep(.0,.7,rf.y)),.22+.6*pow(1.-abs(dot(ev,nn)),2.));c=mix(c,vec3(1.,.93,.80)*uSun,.35*step(.80,fract((vU.x*.7+vU.y)*.33+hs)));}
    c=mix(c,vec3(.055,.05,.05),b*l);}
#endif
#if defined(HAS_98)
   else if(K==98.){/* a dial of milk glass with the light behind it. vU from -1 to 1 */
    float r=length(vU),a=atan(vU.x,vU.y)/6.28318,w=px*.06+.004;vec3 d=c*(1.04-.30*r*r);float h=abs(fract(a*12.+.5)-.5)/12.*6.28318*r,mi=abs(fract(a*60.+.5)-.5)/60.*6.28318*r;float k=0.;
    /* numerals are drawn as groups of strokes, minutes as a ring of marks */float id=floor(a*12.+12.5);float s2=abs(fract((a*12.+.5-floor(a*12.+.5)-.5)*9.+.5)-.5);if(r>.66&&r<.86)k=max(k,step(h,.085)*(1.-smoothstep(.20,.26,s2)));
    k=max(k,(1.-smoothstep(.007,.007+w,abs(r-.885)))*.9);k=max(k,(1.-smoothstep(.007,.007+w,abs(r-.955)))*.9);if(r>.885&&r<.955)k=max(k,1.-smoothstep(.006,.006+w,mi));k=max(k,(1.-smoothstep(.006,.006+w,abs(r-.62)))*.8);
    /* tracery of leaves in the middle */float t=cos(a*6.28318*12.)*.06+.42,u=cos(a*6.28318*6.)*.09+.22;k=max(k,(1.-smoothstep(.008,.010+w,abs(r-t)))*.75);k=max(k,(1.-smoothstep(.008,.010+w,abs(r-u)))*.75);if(r>.10&&r<.60)k=max(k,(1.-smoothstep(.006,.006+w,h))*.6);
    c=mix(d,vec3(.10,.055,.025),k);em=1.;ge=0.;}
#endif
#if defined(HAS_99)
   else if(K==99.){/* the titan: plates of old bronze with rivets along their seams, green with age where the rain runs down. vU in metres */
    near=1.-smoothstep(110.,420.,dist);vec2 p=vU/vec2(8.5,6.2);float r=floor(p.y);p.x+=mod(r,2.)*.5;vec2 f=fract(p),e=min(f,1.-f)*vec2(8.5,6.2);float d=min(e.x,e.y),id=h3(vec3(floor(p),5.));
    float n=sn(vec3(vU*.085,1.)),n2=sn(vec3(vU*.33,4.)),st=sn(vec3(vU.x*.42,vU.y*.05,9.)),g=smoothstep(.46,.60,n*.62+n2*.25+st*.22-.02);vec3 rf=reflect(ev,nn);float y=rf.y,sk=smoothstep(.0,.05,y),hi=smoothstep(.45,.50,y)*(1.-smoothstep(.72,.78,y));
    vec3 m=c*(.86+.26*id)*mix(.62,1.,sk);m=mix(m,m*1.45+vec3(.05,.035,.01),hi*.7);vec3 o=mix(vec3(.15,.29,.25),vec3(.27,.43,.37),n2)*(.9+.2*id);c=mix(m,o,g*.82);if(n2>.66&&n<.46)c=mix(c,vec3(.34,.13,.045),.60);
    float w=.05+px*.5;mark=(1.-smoothstep(w,w+.05,d))*.85;c*=1.+.35*smoothstep(w+.05,w+.10,d)*(1.-smoothstep(w+.18,w+.26,d))*near;
    vec2 rv=vec2(e.x<e.y?vU.y:vU.x,min(e.x,e.y)-.50);float rd=length(vec2(abs(fract(rv.x/1.05)-.5)*1.05,rv.y)),rn=1.-smoothstep(70.,190.,dist);if(rd<.16)c*=1.+.5*rn;else if(rd<.23)mark=max(mark,.7*rn);}
#endif
#if defined(HAS_101)
   else if(K==101.){/* fire behind iron. vU in metres */
    vec2 m=vU*.55;float a=sn(vec3(m.x*1.3,m.y*.9-uT*1.5,uT*.5)),b=sn(vec3(m*2.8+a,uT*1.1-m.y*.2)),t=a*.65+b*.5;c=t>.74?vec3(1.,.93,.55):t>.55?vec3(1.,.66,.16):t>.36?vec3(1.,.36,.05):vec3(.62,.12,.02);em=1.;ge=0.;}
#endif
#if defined(HAS_102)
   else if(K==102.){/* striped cloth */float s=fract(vU.x/.9);if(s>.5)c=mix(c,vec3(.80,.72,.56),.85);c*=.92+.14*sn(vec3(vU*1.3,3.));mark=step(abs(s-.5),.03)*.35;near=1.-smoothstep(30.,90.,dist);}
#endif
#if defined(HAS_103)
   else if(K==103.){/* planks across the way. vU.x runs along it */
    float s=vU.x/.34,i=floor(s),f=fract(s);c*=.80+.36*h3(vec3(i,2.,2.));c*=.9+.2*sn(vec3(vU.x*6.,vU.y*.9,2.));mark=step(f,.09)*.9;near=1.-smoothstep(24.,80.,dist);vec2 nl=vec2(f-.5,abs(fract(vU.y/1.1)-.5));if(length(nl*vec2(.34,1.1))<.035*lod)c*=.4;}
#endif
  }
#endif
#ifdef GOTHIC
  else if(K>79.5){/* the City of Endless Night: wet stone, slate, leaded glass */
   vec3 nn=normalize(wn),ev=normalize(wp-cameraPosition);float px=dist*.0011+.004;vec2 tg=normalize(vec2(-nn.z,nn.x)+1e-5);float al=dot(wp.xz,tg);
   if(false){}
#if defined(HAS_80)
   else if(K==80.){/* the ground. vU.x: metres to the paving, vU.y: 1 inside the city, where steep ground is a built wall */
    float up=nn.y,n=sn(wp*.13),n2=sn(wp*.55);
    if(up<.80&&vU.x>-.8){if(vU.y+.25*(n-.5)>.5){/* walls that hold the terraces */
      float r=floor(wp.y/.62),x=al/1.25+mod(r,2.)*.5,q3=h3(vec3(floor(x),r,3.));vec2 f=vec2(fract(x),fract(wp.y/.62));c=mix(uR1,uR2,.25+.5*q3);near=1.-smoothstep(30.,85.,dist);mark=max(step(f.x,.035),step(f.y,.07))*.8;c*=1.-.35*smoothstep(.52,.8,sn(vec3(al*.5,wp.y*.05,2.)));if(n2>.72)c=mix(c,vec3(.035,.055,.035),.6);}
     else{/* cliffs: broken into tall slabs */float st=sn(vec3(al*.10,wp.y*.018,1.)),b=fract(wp.y*.045+1.4*st+.35*n);c=mix(uR1,uR2,step(.5,b));vec3 v=vor(vec2(al*.085,wp.y*.03)+n*.6);c*=v.y>.65?.80:v.y<.2?1.12:1.;near=1.-smoothstep(60.,240.,dist);mark=(1.-smoothstep(.02,.02+px*.3,v.x))*.7;if(up>.34&&n2>.42)c=mix(c,vec3(.040,.058,.036),.75);}}
    else{float w=vU.x+.5*(n2-.5);
     if(w<0.){/* wet setts in rows, a little crooked, and pools of water that mirror the sky and the lamps */
      vec2 p=wp.xz+.06*vec2(sin(wp.z*1.9),sin(wp.x*1.7));float r=floor(p.y*2.7),x=p.x*1.75+mod(r,2.)*.5+.3*h3(vec3(r,2.,5.)),id=h3(vec3(floor(x),r,1.));vec2 f=vec2(fract(x),fract(p.y*2.7)),g=abs(f-.5);
      float lod=1.-smoothstep(16.,62.,dist),ed=max(g.x*.92,g.y),jn=smoothstep(.385,.47,ed)*lod;c=mix(uP1,uP2,id*.9);c*=mix(1.,.42,jn);
      vec3 b=normalize(vec3((id-.5)*.34+(f.x-.5)*.28*lod,1.,(fract(id*7.)-.5)*.34+(f.y-.5)*.28*lod));
      float pud=smoothstep(.615,.645,sn(vec3(wp.xz*.19,4.))+.05*(n2-.5))*step(.93,up);b=normalize(mix(b,vec3(.012*sin(wp.x*3.+uT),1.,.012*sin(wp.z*2.7-uT*1.1)),pud));
      vec3 rf=reflect(ev,b);float fr=pow(1.-max(0.,dot(-ev,b)),4.);fr=mix(.05+.42*fr*(1.-jn),.16+.84*fr,pud);
      vec3 sk=mix(uLow*1.05,uTop,smoothstep(.0,.55,rf.y));sk+=vec3(.55,.68,.95)*pow(max(0.,dot(rf,normalize(vec3(0.,.42,-1.)))),mix(24.,220.,pud))*.9;
      vec2 go=normalize(rf.xz+1e-5);vec3 lr=max(lampAt(wp.xz+go*2.5,wp.y),max(lampAt(wp.xz+go*6.,wp.y)*.95,lampAt(wp.xz+go*11.,wp.y)*.85));lr*=smoothstep(.10,.75,max(lr.r,max(lr.g,lr.b)));
      c=mix(c*mix(1.,.45,pud),sk,fr)+lr*fr*mix(.62,.26+.30*smoothstep(.2,.9,sn(vec3(dot(wp.xz,vec2(-go.y,go.x))*.9,dot(wp.xz,go)*.22,uT*.2))),pud);near=lod;mark=jn*.55*(1.-pud);if(w>-.32){c=mix(uR1,uR2,.5)*.9;mark=.35*step(.88,fract(al*.0+(abs(wp.x)+abs(wp.z))*.55));}}
     else{/* bare earth, dead grass and moss */c=mix(vec3(.030,.034,.034),vec3(.044,.050,.040),step(.5,n));c=mix(c,vec3(.034,.052,.034),step(.62,n2));vec2 g=wp.xz*1.4,i=floor(g),o=fract(g)-h2(i)*.7-.15;near=1.-smoothstep(24.,60.,dist);mark=step(abs(o.x-o.y*.3),.05)*step(abs(o.y),.2)*step(.55,h2(i+7.).x);}}}
#endif
#if defined(HAS_81)
   else if(K==81.){/* slates. vU: metres along the ridge, metres down the slope */
    float lod=1.-smoothstep(28.,120.,dist);vec2 p=vec2(vU.x*2.3,-vU.y*2.5);vec2 e=vec2(fract(p.x+mod(floor(p.y),2.)*.5),fract(p.y));float r=h3(vec3(floor(p.x+mod(floor(p.y),2.)*.5),floor(p.y),2.));
    c*=mix(1.,mix(.74,1.14,e.y)*(r>.82?1.35:r<.22?.72:1.),lod);near=lod;mark=max(step(e.y,.10),step(e.x,.055))*.8;c*=1.-.28*smoothstep(.5,.75,sn(wp*.35));
    vec3 rf=reflect(ev,nn);c+=mix(uLow,vec3(.5,.62,.9),.3)*pow(1.-abs(dot(ev,nn)),3.)*(.35+.3*r)+vec3(.30,.40,.62)*pow(max(0.,dot(rf,normalize(vec3(0.,.42,-1.)))),9.)*.35;}
#endif
#if defined(HAS_82)
   else if(K==82.){/* gothic masonry: large square stones, dark with rain, with pale worn edges */
    float r=floor(wp.y/.58),wd=1.05+.35*h3(vec3(r,4.,4.)),x=al/wd+h3(vec3(r,1.,2.)),id=h3(vec3(floor(x),r,7.)),lod=1.-smoothstep(35.,120.,dist);vec2 f=vec2(fract(x),fract(wp.y/.58));
    if(abs(nn.y)<.72){c*=mix(1.,.80+.42*id,lod);float j=max(step(f.x,.032),step(f.y,.065));mark=j*.85;c*=1.+.22*lod*step(.80,f.y)*(1.-j);c*=1.-.38*smoothstep(.50,.80,sn(vec3(al*.45,wp.y*.045,3.)));if(sn(wp*.7)>.80)c=mix(c,vec3(.035,.052,.036),.55*lod);}
    else{vec3 v=vor(wp.xz*.6);c*=v.y>.6?.86:1.;mark=(1.-step(.05,v.x))*.6;}near=lod;}
#endif
#if defined(HAS_83)
   else if(K==83.){/* the great rose window. vU: from its middle, 1 at the rim */
    float r=length(vU),a=atan(vU.y,vU.x),w=px*.09+.012;float n=r<.34?12.:r<.70?24.:24.;float s=a/6.28318*n,fs=abs(fract(s)-.5);
    float ln=9.;for(int i=0;i<4;i++){float R=i==0?.12:i==1?.36:i==2?.70:.97;ln=min(ln,abs(r-R));}ln=min(ln,r>.12&&r<.70?(.5-fs)*6.283*r/n:9.);
    /* round panes in the outer ring, petals inside */float sa=(floor(a/6.28318*12.)+.5)/12.*6.28318;float d2=length(vU-.835*vec2(cos(sa),sin(sa)));if(r>.70)ln=min(ln,abs(d2-.115));float sb=(floor(a/6.28318*12.)+.5)/12.*6.28318,d3=length((vU-.53*vec2(cos(sb),sin(sb))));ln=min(ln,abs(d3-.13));
    float id=h3(vec3(floor(s),floor(r*7.),2.));vec3 vi=mix(vec3(.30,.13,.85),vec3(.66,.46,1.),id);if(id>.80)vi=vec3(.80,.86,1.);if(r<.12)vi=vec3(.95,.97,1.);if(r>.70&&d2>.115)vi=vec3(.16,.08,.42);
    c=vi*(.72+.30*sin(uT*.35+id*9.+r*3.)*.4+.25*(1.-r));c=mix(vec3(.012,.012,.022),c,smoothstep(w,w+px*.05+.006,ln));em=1.;ge=0.;}
#endif
#if defined(HAS_84)
   else if(K==84.){/* leaded glass. vU in metres. Dark panes only mirror the night */
    float lod=1.-smoothstep(14.,55.,dist);vec2 d=vec2(vU.x+vU.y*.62,vU.x-vU.y*.62)*4.6,f=abs(fract(d)-.5);float id=h3(vec3(floor(d),3.)),ln=smoothstep(.40,.45,max(f.x,f.y))*lod;float hs=h3(vec3(floor(wp.x*.4),floor(wp.y*.3),floor(wp.z*.4)));
    if(max(c.r,c.b)<.12){vec3 rf=reflect(ev,normalize(nn+vec3(id-.5,fract(id*5.)-.5,fract(id*9.)-.5)*.10));c=mix(c,mix(uLow,uTop,.35),.18+.5*pow(1.-abs(dot(ev,nn)),2.));c=mix(c,vec3(.004,.005,.010),ln*.8);}
    else{if(c.b>c.r){/* church glass: violet, silver and rose */float k=h3(vec3(floor(d*.5),9.));c=mix(c,k>.72?vec3(.74,.80,1.):k>.45?vec3(.36,.16,.88):k>.25?vec3(.58,.20,.72):c,.85*lod+.0);}
     c*=(.86+.24*id*lod)*(.90+.10*sin(uT*(1.1+hs*2.)+hs*40.)*sin(uT*.63+hs*17.));c=mix(c,vec3(.020,.012,.008),ln*.85);em=1.;ge=0.;}}
#endif
#if defined(HAS_85)
   else if(K==85.){/* half-timbered walls from further away. vU: metres along, metres up from the floor beam */
    float lod=1.-smoothstep(90.,260.,dist),fy=mod(vU.y,2.9),i=floor(vU.x/1.5),fx=vU.x-i*1.5,w=.11;float b=min(min(fx,1.5-fx),min(fy,2.9-fy));float k=h3(vec3(i,floor(vU.y/2.9),6.));if(k>.55)b=min(b,abs((k>.78?fx:1.5-fx)*1.9-fy)*.46);float o=1.-smoothstep(w,w+px*.6,b);c=mix(c,vec3(.045,.028,.022),o*mix(.45,1.,lod));c*=1.-.25*smoothstep(.5,.75,sn(wp*.6));}
#endif
#if defined(HAS_86)
   else if(K==86.){/* old plaster: stained, with cracks and places where it has come off */
    near=1.-smoothstep(16.,50.,dist);float n=sn(wp*.8),m=sn(wp*2.6);vec3 v=vor(vec2(al,wp.y)*.75+n*.5);c*=mix(1.,.70,smoothstep(.45,.78,n));mark=(1.-smoothstep(.012,.03,v.x))*step(.60,v.y)*.8;if(n+.35*m>.98){c*=.50;}c*=mix(.80,1.,smoothstep(.0,.5,fract(wp.y*.02+n)));}
#endif
#if defined(HAS_87)
   else if(K==87.){/* black water: slow, and full of the moon and the lamps */
    float a=min(1.,26./dist),r1=sn(vec3(wp.xz*.16+vec2(uT*.10,uT*.05),uT*.12))-.5,r2=sn(vec3(wp.zx*.47-uT*.13,uT*.2))-.5;vec3 b=normalize(vec3((r1*.12+r2*.07)*(a+.10),1.,(r1*.08-r2*.09)*(a+.10))),rf=reflect(ev,b);rf.y=max(rf.y,.003);
    float fr=mix(.08,.80,pow(1.-min(1.,abs(ev.y)),2.6));vec3 sk=mix(uLow*.9,uTop,smoothstep(0.,.6,rf.y));sk+=vec3(.7,.8,1.)*smoothstep(.955,.99,dot(rf,normalize(vec3(0.,.42,-1.))));vec2 go=normalize(rf.xz+1e-5);vec3 lr=max(lampAt(wp.xz+go*3.,wp.y),lampAt(wp.xz+go*8.,wp.y));c=mix(c,sk,fr)+lr*(.25+.6*fr);float w=r1+.6*r2;c*=w>.22?1.18:w<-.22?.82:1.;if(vU.x<.10+.04*sin(uT+wp.x*.5)&&vU.x>=0.)c=mix(c,vec3(.32,.42,.55),.5);em=1.;ge=0.;}
#endif
#if defined(HAS_88)
   else if(K==88.){/* statues: weathered stone. Rain has run down them, and moss holds on where it is flat */
    near=1.-smoothstep(30.,110.,dist);float n=sn(wp*.9),s=sn(vec3(wp.x*2.2,wp.y*.22,wp.z*2.2));c*=mix(1.,.66,smoothstep(.50,.74,s)*(1.-max(0.,nn.y)));c*=.90+.20*n;c=mix(c,vec3(.050,.066,.050),smoothstep(.55,.95,nn.y)*step(.52,n)*.65);vec3 v=vor(vec2(al,wp.y)*.42+n*.4);mark=(1.-smoothstep(.010,.024,v.x))*step(.80,v.y)*.6;}
#endif
#if defined(HAS_89)
   else if(K==89.){/* feathers: black, with a gleam of blue and violet that wanders with the eye */
    float f=1.-abs(dot(nn,ev));c=mix(c,vec3(.10,.10,.34),.55*pow(f,1.5));c+=vec3(.05,.10,.26)*step(.55,fract(f*2.3+wp.y*.8))*.35;near=1.-smoothstep(12.,60.,dist);}
#endif
  }
#endif
  else if(K>40.5){/* the Water Kingdom. em: shines by itself, hot: how strongly it glows */
   vec3 nn=normalize(wn);
   if(false){}
#if defined(HAS_41)
   else if(K==41.){c*=.86+.14*sin(uT*1.3+vU.x*6.28+wp.x*.05+wp.z*.04);em=1.;hot=1.;}
#endif
#if defined(HAS_42)
   else if(K==42.){/* mother of pearl: fine carved lines that wind up the stone, and a play of colour at a slant */
    near=1.-smoothstep(50.,130.,dist);vec3 v=normalize(cameraPosition-wp);float f=1.-abs(dot(nn,v)),a=atan(nn.x,nn.z),w=fract(wp.y*.42+.35*sin(a*3.)+.25*sn(wp*.22));c*=w<.5?1.:.955;mark=step(abs(w-.5),.028)*.32;c=mix(c,c*(vec3(.92,.96,1.)+.16*cos(vec3(0.,2.1,4.2)+f*5.+wp.y*.05+a)),.75);if(nn.y>.75){vec3 q3=vor(wp.xz*.5);mark=step(q3.x,.05)*.35;c*=q3.y>.6?.96:1.;}}
#endif
#if defined(HAS_43)
   else if(K==43.){/* paving with lines of light along the canals and in rings. vU: metres from a canal, metres from the middle */
    near=1.-smoothstep(45.,120.,dist);vec3 v=vor(wp.xz*.34);c*=v.y>.62?.93:v.y<.2?1.05:1.;mark=step(v.x,.06)*.45;float px=dist*.0011+.01,g=abs(vU.x-2.3),r=vU.y,k=abs(mod(r,34.)-17.);/* a walk of cooler stone round every line of light, a dark trim along the banks, and rays of inlay across */{float w=max(px*1.5,.05),wk=1.-smoothstep(4.6-w,4.6+w,k),tr=1.-smoothstep(1.5-w,1.5+w,vU.x),ed=(1.-smoothstep(.16,.16+w,abs(k-4.6)))+(1.-smoothstep(.14,.14+w,abs(vU.x-1.5)));c*=mix(vec3(1.),vec3(.74,.88,.97),wk*step(3.4,vU.x));c*=mix(vec3(1.),vec3(.46,.72,.80),tr);c=mix(c,vec3(.86,.66,.30),min(1.,ed)*step(1.2,vU.x)*.8*(1.-smoothstep(160.,420.,dist)));}float ln=1.-smoothstep(.10,.10+px*1.6,g),l2=(1.-smoothstep(.09,.09+px*1.6,abs(k-.0)))*step(3.4,vU.x);float run=.55+.45*pow(.5+.5*sin(wp.x*.16+wp.z*.13-uT*2.2),3.),L2=max(ln,l2*.8);if(k<1.3&&vU.x>3.4)c*=vec3(.90,.95,.98);if(L2>.15){c=mix(c,vec3(.10,.92,1.)*run,min(1.,L2*1.2)*min(1.,.5+uGlow));em=1.;hot=L2*.8;}}
#endif
#if defined(HAS_44)
   else if(K==44.){/* canal water */
    vec2 m=wp.xz*.21+vec2(sin(wp.z*.17+uT*.7),cos(wp.x*.15+uT*.6))*.34+(sn(vec3(wp.xz*.35,uT*.3))-.5)*.9;vec3 v=vor(m);float e=1.-clamp(vU.x*.28,0.,1.);c=mix(vec3(.02,.42,.56),vec3(.06,.74,.80),e);c*=v.y>.6?1.14:v.y<.25?.86:1.;{float cl=(1.-smoothstep(.015,.075,v.x))*(1.-smoothstep(40.,190.,dist))*(.25+.75*smoothstep(.35,.7,sn(vec3(wp.xz*.09,uT*.25))));c=mix(c,vec3(.55,.98,1.),cl*.75);}if(vU.x<.28+.1*sin(wp.x+uT*1.7))c=vec3(.85,1.,1.);c*=.45+.55*max(uSun,.6*uGlow);em=1.;hot=.12;}
#endif
#if defined(HAS_45)
   else if(K==45.){/* water falling: threads of light */
    float g=sqrt(max(vU.y,0.)*.8+1.)*2.2-uT*2.6,a=sin(vU.x*3.1+sin(g*.9))+.7*sin(vU.x*7.3+g)+.4*sin(g*2.7+vU.x*2.);if(a<-1.25)discard;c=a>.9?vec3(.92,1.,1.):a>.0?vec3(.38,.90,1.):vec3(.10,.62,.82);c*=.5+.5*max(uSun,.7*uGlow);em=1.;hot=.22;}
#endif
#if defined(HAS_46)
   else if(K==46.){/* windows and panes of light in golden lattice. vU in panes */
    vec2 f=abs(fract(vU)-.5);float r=h3(vec3(floor(vU),3.)),p=dist*.002;float b=smoothstep(.43-p,.43,max(f.x,f.y));float g=.72+.28*sin(uT*(.5+r)+r*40.);c=mix(c*g*(.75+.5*(fract(vU.y))),vec3(.80,.58,.18),b*near);em=1.;hot=(1.-b*near)*.55*min(1.,.45+uGlow*.6);}
#endif
#if defined(HAS_47)
   else if(K==47.){/* energy running through a line. vU.y: metres along */
    float a=fract(vU.y*.03-uT*.55),b=fract(vU.y*.011-uT*.23+.4);c=mix(c*.75,vec3(.92,1.,1.),smoothstep(.72,1.,a)*.9)+c*smoothstep(.6,1.,b)*.6;em=1.;hot=.8+.8*smoothstep(.7,1.,a);}
#endif
#if defined(HAS_48)
   else if(K==48.){/* sea floor: sand in ripples, rock where it is steep, and patches of small lights. vU.y: how much grows here */
    float fy=nn.y+.10*sn(wp*.16)-.05,n=sn(wp*vec3(.05,.03,.05)),n2=sn(wp*.24);near=1.-smoothstep(60.,220.,dist);if(fy<.80){float b=wp.y*.06+1.8*n;c=mix(uR1,uR2,smoothstep(.45,.55,fract(b)))*(.9+.2*n2);vec3 v=vor(q*.075+n);c*=v.y>.6?.86:1.;mark=step(v.x,.05)*.6;if(n2>.60&&fy>.35)c=mix(c,vec3(.36,.16,.40),.55);}
    else{float w=fract((wp.x*.8+wp.z*.35)*.28+1.6*n+.6*n2);c*=w<.5?1.:.93;c=mix(c,vec3(.30,.24,.44),smoothstep(.55,.7,n)*.6);}
    float sp=step(.5,vU.y*(.5+n));if(sp>.0){vec3 g=wp*.45,i=floor(g);float r=h3(i),l=length(fract(g)-.5-.25*(vec3(r,fract(r*7.),fract(r*13.))-.5));if(r>.70&&l<.16*(1.-smoothstep(120.,260.,dist))){c=r>.90?vec3(1.,.38,.72):r>.80?vec3(.35,1.,.70):vec3(.25,.90,1.);c*=.7+.3*sin(uT*1.3+r*60.);em=1.;hot=.7;}}}
#endif
#if defined(HAS_49)||defined(HAS_56)
   else if(K==49.||K==56.){/* corals and fins: ribs, and tips that glow. vU.y: 0 at the root, 1 at the tip */
    near=1.-smoothstep(40.,110.,dist);float r=fract(vU.x*9.);c*=r<.16?.80:1.;float t=smoothstep(.55,1.,vU.y),l=.55+.45*sin(uT*.9+wp.x*.21+wp.z*.17);c=mix(c,min(vec3(1.),c*1.5+.22),t);ge=t*l;hot=t*l*(.25+.55*uGlow);}
#endif
#if defined(HAS_50)
   else if(K==50.){/* the great parasols: a thin skin with light in it. vU.x: angle, vU.y: 0 in the middle, 1 at the rim */
    near=1.-smoothstep(120.,420.,dist);float a=vU.x*3.8197,rb=abs(fract(a)-.5),y=vU.y;float vein=smoothstep(.10,.0,rb)+.7*smoothstep(.07,.0,abs(fract(a*2.+.8*sin(y*9.))-.5))*step(.45,y);vec3 w=min(vec3(1.),c*1.35+.25);float pu=.5+.5*sin(y*9.-uT*1.1+wp.x*.01);float sp=step(.86,h3(vec3(floor(a*3.),floor(y*14.),2.)))*step(length(vec2(fract(a*3.)-.5,fract(y*14.)-.5)),.26);c=mix(c*(.38+.62*y),w,min(1.,vein*.75+sp));c+=c*.45*pu*pow(y,3.);c*=1.-.20*smoothstep(.2,-.6,nn.y);if(y>.975)c=mix(w,vec3(.92,1.,1.),.6);em=1.;hot=(.10+.34*vein+.7*sp+.35*step(.975,y))*(.30+.62*min(1.,uGlow));}
#endif
#if defined(HAS_51)
   else if(K==51.){/* roof of glass tiles with golden seams. vU in tiles */
    near=1.-smoothstep(90.,320.,dist);vec2 e=scl(vU);float r=h3(vec3(floor(vU.x+mod(floor(vU.y),2.)*.5),floor(vU.y),1.));c*=mix(1.,e.x,near*.7+.3)*(r>.75?1.18:r<.2?.82:1.);if(e.y>.5&&near>.3){c=vec3(.88,.66,.22);}hot=.10*r;ge=.4;}
#endif
#if defined(HAS_52)
   else if(K==52.){/* ribbed stems and spires with rows of small lights. vU.x: 0 to 1 round, vU.y: metres up */
    near=1.-smoothstep(80.,260.,dist);float a=vU.x*14.,r=abs(fract(a)-.5);c*=.72+.56*smoothstep(.5,.1,r);mark=step(.44,r)*.5;float y=vU.y*.38;vec2 f=vec2(r,abs(fract(y)-.5));float id=h3(vec3(floor(a),floor(y),4.));if(id>.52&&length(f*vec2(1.,.8))<.21){c=id>.9?vec3(1.,.72,.95):id>.72?vec3(.62,1.,.95):vec3(.35,.80,1.);c*=.75+.25*sin(uT*1.1+id*50.);em=1.;hot=1.;}else hot=.0;}
#endif
#if defined(HAS_53)
   else if(K==53.){/* hanging strands of light */
    if(dist<70.){/* from near they are beads on a thread */float f=vU.y*1.7,q=length(vec2((vU.x-.5)*.42,(fract(f)-.5)*.59)),w=.10+.09*h3(vec3(floor(f),floor(wp.xz*.5)));if(q>w&&abs(vU.x-.5)>.05+dist*.002)discard;}
    float b=fract(vU.y*.42+h3(vec3(floor(wp.xz*.2),1.)));float r=fract(vU.y*.035-uT*.09);c=mix(c*.55,min(vec3(1.),c*1.4+.2),step(.55,b))*(.65+.6*smoothstep(.75,1.,r));em=1.;hot=(.25+.8*step(.55,b))*(.4+.6*min(1.,uGlow));}
#endif
#if defined(HAS_54)
   else if(K==54.){/* smooth skin of the animals: dark back, pale belly, spots of light along the side. vU.y: along the body in metres */
    near=1.-smoothstep(60.,200.,dist);c=mix(c,vec3(.80,.90,.94),smoothstep(-.05,-.55,nn.y)*.85);float s=step(.80,h3(vec3(floor(vU*vec2(5.,.9)),6.)))*step(length(fract(vU*vec2(5.,.9))-.5),.24)*step(abs(nn.y),.62);if(s>.5){c=vec3(.45,.95,1.);em=1.;hot=.9;}}
#endif
#if defined(HAS_57)
   else if(K==57.){/* painted metal and glass of things that move: smooth and bright, with the sea mirrored in it. Nothing in it hangs on the place where it is,
      or the pattern would run over the body while it drives */
    near=1.;vec3 v=normalize(cameraPosition-wp),r=reflect(-v,nn);float dk=1.-smoothstep(.10,.42,dot(c,vec3(.33)));float up=smoothstep(-.015,.015,r.y-.10),st=smoothstep(.0,.012,r.y-.40)*(1.-smoothstep(.0,.012,r.y-.52));
    c*=mix(.84,1.,up);c=mix(c,mix(uTop,vec3(1.),.45),(up*.16+st*.34)*mix(.55,1.,dk));}
#endif
#if defined(HAS_55)
   else if(K==55.){/* lit city windows from afar and lamps: warm */
    c*=.9+.1*sin(uT*3.+wp.x);em=1.;hot=.75*min(1.,.3+uGlow);}
#endif
  }
 }
 c=mix(c,(dot(c,vec3(.35,.45,.2))*.75+.12)*vec3(1.45,.98,.5)+c*.12,uGold*(K==4.||K==8.?1.:.45)*step(K,8.5));
 c=mix(c,uInk,mark*near*(1.-em)*(K==4.||K==8.?.5:.72));
 diffuseColor.rgb=c;`).replace('#include <opaque_fragment>',`
 float lit=dot(reflectedLight.directDiffuse,vec3(.33))/max(dot(diffuseColor.rgb,vec3(.33)),.02)/uSun;
 vec2 hq=gl_FragCoord.xy/uPx;float ln=step(.72,fract((hq.x+hq.y)/8.));
 outgoingLight=mix(outgoingLight,uInk,ln*uHatch*(1.-smoothstep(.2,.3,lit))*.75*(1.-.75*smoothstep(60.,260.,dist)));
 if(K>40.5&&K<59.5||K>59.5&&em>.5)outgoingLight=em>.5?diffuseColor.rgb*mix(.82,1.10,min(1.,uGlow)):mix(outgoingLight,diffuseColor.rgb*1.05,min(.85,hot));
 if(K==5.){float bar=vU.x>-9.?max(step(abs(vU.x),.05),step(.93,fract(vU.y*1.3+.2))):0.;outgoingLight=mix(diffuseColor.rgb*mix(.5,1.35,min(1.,uGlow)),uInk,bar*.85*step(dist,90.));}
 if(em>.5||K==7.||K==9.)outgoingLight=K==36.||K==40.?diffuseColor.rgb:diffuseColor.rgb*(K>20.5||K==4.?mix(.82,1.18,min(1.,uGlow)):1.08);
 if(K==22.||K>27.5&&K<32.5)outgoingLight=mix(outgoingLight,diffuseColor.rgb*mix(.80,1.06,smoothstep(.2,.3,lit)),(.30+.62*min(1.,uGlow))*ge);
 if(K==12.)outgoingLight=diffuseColor.rgb*mix(.72,1.25,min(1.,uGlow));
 if(K==10.){vec3 vN=normalize(normal),vV=normalize(vViewPosition);float f=dot(vN,vV);
#if NUM_DIR_LIGHTS>0
 float s=dot(reflect(-directionalLights[0].direction,vN),vV);outgoingLight=mix(outgoingLight,vec3(1.,.95,.66)*min(1.,uSun+.25),.7*step(.9,s));outgoingLight*=1.+.22*step(.42,s)*step(s,.56);
#endif
 outgoingLight*=mix(.72,1.,step(.3,f));}
 if(K==6.)outgoingLight=mix(outgoingLight,diffuseColor.rgb*(.55+.45*min(1.,uSun)),.6);
#ifdef GOTHIC
 if(em<.5&&K!=5.){/* moonlight is blue in the shade. Lamps throw warm light on what stands round them, and wet stone shows a rim of moon */
  vec3 gd=normalize(cameraPosition-wp),gn=normalize(wn);if(dot(gn,gd)<0.)gn=-gn;vec3 ll=lampAt(wp.xz+gn.xz*.8,wp.y);
  outgoingLight+=(diffuseColor.rgb*1.15+.012)*ll*mix(1.,.62,abs(gn.y));
  float rm=pow(1.-max(0.,dot(gn,gd)),3.);outgoingLight+=vec3(.20,.30,.52)*rm*(.16+.5*max(0.,-gn.z))*(K==88.||K==89.?1.6:.75)*(1.-smoothstep(120.,420.,dist))*step(.02,uMist);}
#endif
#ifdef BRASS
 if(em<.5){/* lamps throw warm light on what stands round them, and metal flashes in the sun */
  vec3 gd=normalize(cameraPosition-wp),gn=normalize(wn);if(dot(gn,gd)<0.)gn=-gn;
#if NUM_DIR_LIGHTS>0
  if(K==95.||K==96.||K==99.){float s=dot(reflect(-directionalLights[0].direction,normalize(normal)),normalize(vViewPosition));outgoingLight=mix(outgoingLight,vec3(1.,.90,.62)*min(1.1,uSun+.15),(K==96.?.35:.62)*step(K==99.?.95:.90,s)*step(.3,lit));}
#endif
  outgoingLight+=(diffuseColor.rgb*1.1+.010)*lampAt(wp.xz+gn.xz*.8,wp.y)*mix(1.,.62,abs(gn.y))*min(1.,uGlow);}
#endif
#ifdef UNDERSEA
 if(uSea>.5){/* light dances over everything that looks up, and water lies between the eye and the thing */
  vec3 sd=normalize(wp-cameraPosition);float L=length(wp-cameraPosition),uy=normalize(wn).y;if(em<.5&&K!=57.&&uy>-.1&&L<240.)outgoingLight*=1.+(caus(wp.xz*.021+wp.y*.012)*1.2-.08)*smoothstep(-.1,.5,uy)*smoothstep(.12,.3,lit)*(1.-smoothstep(110.,240.,L))*min(1.,uSun*1.2);
  if(em<.5){/* shade is blue, not grey, and gold keeps its warmth in the dark */outgoingLight*=mix(vec3(.80,.96,1.16),vec3(1.05,1.01,.95),smoothstep(.12,.35,lit));if(K==10.)outgoingLight+=diffuseColor.rgb*vec3(.34,.17,.05)*(1.-min(1.,uSun));
   /* the light of the lamps, trees and canals nearby. It comes from above the street, so roofs get little */
   if(L<900.){vec2 q=(wp.xz-uLmO.xy)*uLmO.z;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 m=textureLod(uLm,q,0.);float h=wp.y-(m.a*161.9-96.),nk=smoothstep(.5,1.25,uGlow);/* the hall of the palace is always lit by its heart */if(dot(wp.xz,wp.xz)<5600.&&wp.y>19.&&wp.y<70.)nk=1.1;
     vec3 l=m.rgb*m.rgb*2.*exp(-max(h-2.,0.)/9.)*smoothstep(-9.,-3.,h)*mix(.72,1.,abs(uy));outgoingLight+=(diffuseColor.rgb+.02)*l*mix(.04,.80,nk);
     /* where a wall meets the street it is a little darker */if(abs(uy)<.6&&K!=10.)outgoingLight*=mix(1.,mix(.74,1.,smoothstep(-.2,3.2,h)),smoothstep(-3.,-1.,h));}}
   /* a thin edge of sea light round every shape */{float fr=pow(1.-abs(dot(normalize(wn),sd)),4.);outgoingLight+=mix(uSeaU,vec3(.35,.95,1.),.4)*fr*(.10+.16*min(1.,uGlow))*(1.-smoothstep(60.,300.,L));}}
  if(K==5.)hot=.5;outgoingLight*=1.+hot*(uBl-1.);outgoingLight=mix(outgoingLight*(1.-.5*smoothstep(-80.,-210.,wp.y)),seaC(sd),seaF(cameraPosition,sd,L)*(1.-.45*min(1.,hot)));}
#endif
 float dpt=uDeep*smoothstep(-50.,-820.,wp.y)*(1.-.62*smoothstep(700.,2300.,dist));if(dpt>.001&&(em<.5||K==36.||K==40.))outgoingLight*=mix(vec3(1.),vec3(.30,.50,.62),dpt);vec3 dpc=vec3(.012,.055,.085)*(.55+.45*uSun);
 if(uMist>.004)outgoingLight=mix(outgoingLight,mix(uMistC,dpc,min(1.,dpt*1.5)),mist(dist)*(1.-.62*max(K==36.?-.25:em,max(step(K,22.5)*step(21.5,K),uMK.z<-1.5?step(K,5.5)*step(4.5,K):0.))));
 outgoingLight=max(outgoingLight,vec3(0.));
 #include <opaque_fragment>`).replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>\n if(K==35.&&abs(flatN.y)<.5*length(flatN))normal=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));`).replace('#include <fog_fragment>',T.ShaderChunk.fog_fragment.replace('fogColor,','mix(fogColor,pow(dpc,vec3(.4545)),min(1.,dpt*1.5)),'))};
const inkM=new T.MeshBasicMaterial({side:T.BackSide});inkM.color=now.ink;inkM.onBeforeCompile=s=>{Object.assign(s.uniforms,{uW:U.w,uRes:U.res,uMist:U.mist,uMistC:U.mistC,uMistY:U.mistY,uMT:U.time,uMK:U.mistK,...SEAU});s.fragmentShader='varying float vMz;varying vec3 vWs;\n'+MIST+SEA+s.fragmentShader.replace('#include <opaque_fragment>','\n#ifdef UNDERSEA\nif(uSea>.5){vec3 sd=normalize(vWs-cameraPosition);float L=length(vWs-cameraPosition);outgoingLight=mix(outgoingLight,seaC(sd),min(1.,seaF(cameraPosition,sd,L)*1.15));}\n#endif\nif(uMist>.004)outgoingLight=mix(outgoingLight,uMistC,mist(vMz));\n#include <opaque_fragment>');s.vertexShader='uniform float uMistY;uniform vec4 uMK;varying float vMh,vMz;varying vec2 vMp;varying vec3 vWs;uniform float uW;uniform vec2 uRes;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 ${MISTV}vWs=mW.xyz;vMz=-mvPosition.z;vec3 nn=normal;float sheet=abs(length(normal)-1.)>.4?1.:0.;
 #ifdef USE_SKINNING
 nn=objectNormal;
 #endif
 #ifdef USE_INSTANCING
 nn=mat3(instanceMatrix)*nn;
 #endif
 vec4 cn=projectionMatrix*modelViewMatrix*vec4(nn,0.);gl_Position.xy+=normalize(cn.xy+1e-5)*(length(normal)<.5?0.:uW)*2./uRes*mix(min(gl_Position.w,26.),gl_Position.w,.12);
 if(sheet>0.){float zz=mvPosition.z*1.002-.012;gl_Position.z=(projectionMatrix[2][2]*zz+projectionMatrix[3][2])/(-zz)*gl_Position.w;}`)};

/* ---- only what a place shows ---- The paint above knows more than fifty kinds of surface. A graphics card needs long to prepare all of them, so every place
   leaves out the kinds it does not have (places.js lists them), and things with a paint of their own keep just theirs */
const WORN=[];let here={kinds:[],sea:false};
const cut=w=>{const m=w.m,d=m.isMeshToonMaterial?{TOON:''}:{};if(here.sea)d.UNDERSEA=1;if(m.isMeshToonMaterial)for(const k of w.kinds??here.kinds){d['HAS_'+k]=1;if(k>32&&k<40)d.STONES=1;if(k>59&&k<80)d.NORTH=1;if(k>79&&k<90)d.GOTHIC=1;if(k>89&&k<110)d.BRASS=1;if(k>109)d.HANG=1}m.defines=d;m.needsUpdate=true};
/* m: a paint or outline made from mat or inkM. kinds: a list, or nothing for all of the place */
const wear=(m,kinds)=>{const w={m,kinds};WORN.push(w);cut(w);return m};
const place=p=>{if(p.kinds===here.kinds)return;here=p;WORN.forEach(cut)};
/* the kinds that some shapes use */
const kindsOf=(...g)=>[...new Set(g.flatMap(q=>[...new Set(q.attributes.kind.array)]))].sort((a,b)=>a-b);
place(REGIONS.town);wear(mat);wear(inkM);

export {wear,place,kindsOf,SEA,SEAU,TOWNLOOK,R,S,cam,sun,amb,ramp,U,NOISE,mat,inkM};
