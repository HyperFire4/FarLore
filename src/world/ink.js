/* Renderer and the comic material: hard shadows, hatching, ink marks and outlines */
import * as T from 'three';
import {ST} from './state.js';
import {$,min,now} from './palette.js';

/* =============== RENDERER AND COMIC MATERIAL =============== */
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});ST.pr=min(devicePixelRatio,1.5);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
const S=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.15,3000);S.fog=new T.Fog('#fff',100,900);
const sun=new T.DirectionalLight(),amb=new T.HemisphereLight();S.add(sun,sun.target,amb);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0008;sun.shadow.normalBias=.1;Object.assign(sun.shadow.camera,{left:-62,right:62,top:62,bottom:-62,near:1,far:320});
const ramp=new T.DataTexture(new Uint8Array([20,20,255,255]),4,1,T.RedFormat);ramp.minFilter=ramp.magFilter=T.NearestFilter;ramp.needsUpdate=true;
const U={sun:{value:1},hatch:{value:0},ink:{value:now.ink},w:{value:3},res:{value:new T.Vector2(1,1)},px:{value:1},time:{value:0},glow:{value:0},/* 1 at night, when the spirits are out. 0 by day */spi:{value:1},mist:{value:0},mistC:{value:new T.Color('#8fd8ea')},mistY:{value:0},gold:{value:0},pave1:{value:new T.Color()},pave2:{value:new T.Color()},rock1:{value:new T.Color()},rock2:{value:new T.Color()},ash:{value:new T.Color()}};
/* ground colours of the first town: paving, paving in shade, cliffs, and (unused here) volcanic ground */
const TOWNLOOK={pave1:new T.Color().setRGB(.80,.64,.40),pave2:new T.Color().setRGB(.70,.53,.32),rock1:new T.Color().setRGB(.38,.40,.46),rock2:new T.Color().setRGB(.30,.32,.38),ash:new T.Color().setRGB(.2,.2,.2)};
/* night mist: lies on the ground, is thicker further off, drifts slowly. mh: height over the ground */
const MIST=`uniform float uMist,uMT;uniform vec3 uMistC;varying float vMh;varying vec2 vMp;
float mist(float d){float b=.5+.5*sin(vMp.x*.045+uMT*.16+1.7*sin(vMp.y*.052-uMT*.11));return uMist*smoothstep(7.,105.,d)*(.10+(.30+.26*b)*exp(-max(vMh,0.)/(5.+7.*b)));}
`,MISTV=`
#ifdef USE_INSTANCING
 vec4 mW=instanceMatrix*vec4(transformed,1.);vMh=max(mW.y-instanceMatrix[3].y,mW.y-uMistY-28.);
 #else
 vec4 mW=modelMatrix*vec4(transformed,1.);vMh=mW.y-uMistY;
 #endif
 vMp=mW.xz;
 `;
const LEAFY=`/* by day the blue leaves of the Spirit Forest are plain green */
vec3 leafy(vec3 c){float k=smoothstep(.40,.75,c.b/max(c.g,.001))*step(c.r,c.b)*(1.-uSpi),g=max(c.g,c.b*.62);return mix(c,vec3(g*.50,g*1.02,g*.20),k);}
`;
const NOISE=`float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
/* overlapping scales, tips towards +y. x: shade, y: ink line */
vec2 scl(vec2 p){float r=floor(p.y);vec2 f=vec2(fract(p.x+mod(r,2.)*.5)*2.-1.,fract(p.y));float b=.42+.5*sqrt(max(0.,1.-f.x*f.x));return vec2(f.y<b?mix(.80,1.12,f.y/b):.66,step(abs(f.y-b),.085));}
vec3 vor(vec2 x){vec2 n=floor(x),f=fract(x);float a=8.,b=8.;vec2 id=n;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+h2(n+g)*.8-f;float d=dot(r,r);if(d<a){b=a;a=d;id=n+g;}else if(d<b)b=d;}return vec3(sqrt(b)-sqrt(a),h2(id));}
`;
/* kinds: 0 plain 1 roof 2 stone 3 wood 4 land 5 glow 6 falls 7 lava 8 leaves 9 lava falls 10 gold 11 flagstones 12 flame-coloured glass 13 sea 14 pool water
   15 dragon body (belly plates and scales) 16 small scales 17 living flame 18 burning feather 19 carved scales 20 rock with glowing cracks
   Spirit Forest: 21 glowing river 22 things that glow by themselves 23 lake 24 streams of light 25 old bark with moss 26 mossy rock 27 golden heart
   28 mushroom cap 29 mushroom stem and spots 30 leaves that glow 32 flowers that glow. By day all of these are ordinary plants and stones. Detail is drawn as ink marks, not texture. */
const mat=new T.MeshToonMaterial({gradientMap:ramp,vertexColors:true,side:T.DoubleSide});
mat.onBeforeCompile=s=>{Object.assign(s.uniforms,{uSun:U.sun,uHatch:U.hatch,uInk:U.ink,uPx:U.px,uT:U.time,uGlow:U.glow,uGold:U.gold,uSpi:U.spi,uMist:U.mist,uMistC:U.mistC,uMistY:U.mistY,uMT:U.time,uP1:U.pave1,uP2:U.pave2,uR1:U.rock1,uR2:U.rock2,uAsh:U.ash});
 s.vertexShader='attribute float kind;uniform float uT,uMistY;varying float vMh;varying vec2 vMp;varying float vK;varying vec3 wp,wn;varying vec2 vU;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vK=kind;vU=uv;if(kind>8.5&&kind<9.5)transformed+=normal*(.16*sin(sqrt(max(uv.y,0.)+1.)*6.-uT*7.+uv.x*.8)+.10*sin(uv.x*2.3+uT*3.));vec4 W=vec4(transformed,1.);wn=normal;
 #ifdef USE_INSTANCING
 W=instanceMatrix*W;{mat3 im=mat3(instanceMatrix);wn=normalize(im*(normal/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2]))));}
 #endif
 wp=(modelMatrix*W).xyz;${MISTV}if(abs(kind-4.)<.1)vMh=0.;`);
 s.fragmentShader='uniform float uSun,uHatch,uPx,uT,uGlow,uGold,uSpi;uniform vec3 uInk,uP1,uP2,uR1,uR2,uAsh;varying float vK;varying vec3 wp,wn;varying vec2 vU;\n'+NOISE+LEAFY+MIST+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float K=floor(vK+.5),dist=length(vViewPosition),near=1.-smoothstep(38.,85.,dist),mark=0.,em=0.,ge=1.;vec3 c=diffuseColor.rgb;vec3 an=abs(wn);vec2 q=an.x>an.z?wp.zy:wp.xy;
 if(K==1.){float ry=vU.y*10.,rw=floor(ry),cx=vU.x*56.+mod(rw,2.)*.5,r=h3(vec3(floor(cx),rw,3.));c*=r>.8?1.12:r<.14?.86:1.;mark=max(step(.88,fract(ry))*step(.22,h3(vec3(floor(cx*.5),rw,8.))),step(.9,fract(cx))*step(.55,r));}
 if(K==2.){float y=q.y/.85,rw=floor(y),x=q.x/1.6+mod(rw,2.)*.5+h3(vec3(rw,1.,2.)),r=h3(vec3(floor(x),rw,7.));vec2 f=vec2(fract(x),fract(y));if(an.y<.7){c*=r>.8?.88:1.;mark=max(step(f.x,.05),step(f.y,.08))*step(.5,r);}}
 if(K==3.){float l=floor(q.x*4.);mark=step(.86,fract(q.x*4.+.25*sin(q.y*1.7+l)))*step(.45,h3(vec3(l,floor(q.y*.7),2.)));}
 if(K==4.){float up=normalize(wn).y,wob=sin(wp.x*.7+sin(wp.z*.5))*.22+sin(wp.z*.9+wp.x*.3)*.2;
  if(vU.x+wob<0.){vec3 v=vor(wp.xz*.55);c=mix(uP1,uP2,step(.62,v.y));if(vU.y<0.)c=mix(c,v.y>.72?vec3(.13,.27,.18):mix(vec3(.30,.36,.36),vec3(.20,.26,.28),step(.4,v.y)),-vU.y);mark=1.-step(.075,v.x);}
  else if(vU.x+wob<.4)mark=1.;
  else if(up<.72){c=mix(mix(uR1,uR2,step(.5,fract(wp.y*.28+wob*.2))),uAsh*(.75+.25*step(.5,fract(wp.y*.17+wob*.2))),max(vU.y,0.));if(vU.y<0.)c=mix(c,mix(vec3(.13,.19,.23),vec3(.09,.14,.18),step(.5,fract(wp.y*.24+wob*.2))),-vU.y);}
  else{float b=sin(wp.x*.09+2.*sin(wp.z*.05))*sin(wp.z*.08+1.5*sin(wp.x*.06));if(vU.y<0.)c=leafy(c);if(b>.35)c*=vec3(1.18,1.1,.8);vec2 g=wp.xz*1.3,i=floor(g),o=fract(g)-h2(i)*.7-.15;mark=step(abs(o.x-o.y*.3),.05)*step(abs(o.y),.17)*step(.6,h2(i+7.).x);if(vU.y<-.4&&near>.02&&uSpi>.3&&h2(i+3.).x>.955&&length(o)<.13){c=h2(i+5.).y>.4?vec3(.10,.85,.80):vec3(.50,.25,.95);em=1.;}}}
 if(K==8.){c=leafy(c);vec3 g=wp*1.15,i=floor(g);vec3 o=fract(g)-.5;float r=h3(i);c*=r>.82?1.14:1.;mark=step(.7,r)*step(abs(length(o.xy+vec2(0.,.12))-.3),.05)*step(0.,o.y);}
 if(K==6.){float a=sin(vU.x*37.+sin(vU.y*9.+uT*3.)*1.2)+sin(vU.x*83.+vU.y*3.);float d=fract(vU.y*2.2+uT*.55+sin(vU.x*21.)*.3);bool au=c.r>c.b*1.5,sp=c.r<.3;c=a>.55||d>.86?(au?vec3(1.,.70,.20):vec3(1.)):a>-.6?(au?vec3(.98,.40,.035):vec3(.55,.84,.98)):(au?vec3(.66,.20,.012):vec3(.2,.6,.9));if(sp){c=mix(c,c.r>.9?vec3(.80,1.,.98):c.r>.5?vec3(.16,.86,.86):vec3(.02,.46,.58),uSpi);em=step(.3,uSpi);}}
 if(K==7.){/* crust plates drift on the lava, their cracks breathe, and brighter streams run between them */
  vec2 m=vec2(vU.x,vU.y-uT*1.9);m.x+=sin(m.y*.13+uT*.3)*1.6+.5*sin(m.y*.37-uT*.8);m.y=m.y*.62+.45*sin(vU.x*.45+uT*.5);
  vec3 v=vor(m*.2);float lk=near*.65+.35,r=v.y,b=.5+.5*sin(uT*1.3+v.z*6.28);
  if(r>.64)c=v.x<.17+.06*b?vec3(.80,.13,.025):r>.86?vec3(.25,.04,.025):vec3(.36,.058,.028);
  else{float f=sin(vU.x*1.25+sin(vU.y*.21-uT*1.7)*1.7+r*9.)+.55*sin(vU.y*.46-uT*3.+vU.x*.7),k=fract(uT*.33+v.z*7.);c=f>1.12?vec3(1.,.66,.10):f>.15?vec3(1.,.40,.025):vec3(1.,.24,.015);if(r<.2){float e=v.x-.85+.5*k;c=e>.0&&k<.86?(e<.09?vec3(1.,.86,.28):vec3(1.,.55,.06)):c;}}
  c=v.x<(.035+.035*b)*lk?vec3(1.,.88,.30):v.x<(.11+.06*b)*lk?vec3(1.,.54,.04):c;}
 if(K==9.){/* falls faster the further it drops, in threads and clots */
  float g=sqrt(max(vU.y,0.)+1.)*2.5-uT*3.6,a=sin(vU.x*2.1+sin(g*.9)*1.2)+.6*sin(vU.x*4.7+g*.8)+.35*sin(g*2.3+vU.x);vec3 v=vor(vec2(vU.x*.62+.25*sin(g*.7),g*.62));
  c=a>.95?vec3(1.,.90,.36):a>.05?vec3(1.,.60,.06):a>-1.05?vec3(1.,.31,.02):vec3(.74,.12,.02);
  if(v.y>.74&&v.x>.20)c=v.x>.34?(v.z>.45?vec3(.40,.06,.03):vec3(1.,.95,.55)):(v.z>.45?vec3(.80,.14,.02):vec3(1.,.74,.14));}
 if(K==11.){if(an.y>.7){vec3 v=vor(wp.xz*.62);c*=v.y>.66?.84:v.y<.2?1.08:1.;mark=1.-step(.07,v.x);}else{float y=q.y/.85,x=q.x/1.6+mod(floor(y),2.)*.5;mark=max(step(fract(x),.05),step(fract(y),.08))*step(.5,h3(vec3(floor(x),floor(y),7.)));}}
 if(K==14.){vec3 v=vor(wp.xz*.55+vec2(sin(wp.z*.6+uT*.8),cos(wp.x*.6+uT*.7))*.18);c*=v.y>.55?1.1:1.;c=v.x<.06*near?vec3(1.,1.,.9):c;}
 if(K==12.){vec3 v=vor(vU*.85+3.);float r=v.y;c=r>.72?vec3(1.,.70,.10):r>.4?vec3(1.,.36,.02):r>.16?vec3(1.,.13,.01):vec3(.60,.02,.012);mark=0.;c=v.x<.075*near+.02?vec3(.12,.05,.04):c;}
 if(K==13.){vec2 m=wp.xz*.045;m+=vec2(sin(wp.z*.03+uT*.4),cos(wp.x*.03+uT*.35))*.25;vec3 v=vor(m);c*=v.y>.55?1.12:1.;c=v.x<.045*(1.-smoothstep(120.,700.,dist))?vec3(.93,1.,.95):c;}
 if(K>14.5){
  if(K==15.||K==19.){float a=abs(vU.x);near=K==15.?1.-smoothstep(140.,420.,dist):1.-smoothstep(170.,520.,dist);
   if(a>2.2){float r=fract(vU.y*(K==15.?1.25:1.5));c=K==15.?(c.g>.3?vec3(.62,.07,.03):vec3(.93,.60,.16)):c*1.22;c*=r>.62?.84:1.;mark=max(step(.88,r),step(a,2.26));}
   else{vec2 e=scl(vec2(vU.x*(K==15.?2.2:2.9),vU.y*(K==15.?1.7:2.3)));c*=mix(1.,e.x,near*.7+.3);mark=e.y;}}
  else if(K==16.){near=1.-smoothstep(90.,300.,dist);vec2 e=scl(vU*vec2(2.6,2.8));c*=mix(1.,e.x,near*.5+.2);mark=e.y*.55;}
  else if(K==17.){float f=(1.-abs(vU.x))*.75-vU.y*.72+.34+.13*sin(vU.y*8.-uT*9.+wp.x*.35+wp.y*.3)+.05*sin(vU.y*19.-uT*13.);c=f>.70?vec3(1.,.90,.34):f>.40?vec3(1.,.56,.05):f>.08?vec3(1.,.25,.015):vec3(.82,.07,.012);em=1.;}
  else if(K==18.){near=1.-smoothstep(60.,230.,dist);float x=abs(vU.x),e=vU.y+.05*sin(vU.x*8.+vU.y*5.)-x*.10;c=e>.90?vec3(1.,.86,.28):e>.76?vec3(1.,.50,.05):c*(x<.45?1.1:.86);mark=max(step(x,.045)*step(vU.y,.9),step(.86,fract(vU.y*6.-x*1.6))*step(.5,fract(vU.x*1.7+.3))*.6);}
  else if(K==20.){vec2 p=an.y>max(an.x,an.z)?wp.xz:q;near=1.-smoothstep(150.,560.,dist);vec3 v=vor(p*.115+vec2(0.,wp.y*.01));float hot=step(.60,h3(vec3(floor(p*.035),4.)))*step(v.y,.75);c*=v.y>.68?.86:v.y<.22?1.1:1.;float w=.035+.03*hot;if(v.x<w){if(hot>.5){c=v.x<.026?vec3(1.,.80,.22):vec3(1.,.34,.02);em=1.;}else mark=.8;}}
  else if(K==21.){/* the glowing river: bands of light winding with the current */
   vec2 m=vU;m.x+=sin(m.y*.10+uT*.35)*1.7+.7*sin(m.y*.27-uT*.9);float a=sin(m.x*.62+sin(m.y*.13-uT*.8)*2.1),b=abs(fract(m.x*.21+.33*sin(m.y*.075-uT*.42)+.10*sin(m.y*.33-uT*1.4))-.5),r=h3(vec3(floor(m.x*.21+.33*sin(m.y*.075-uT*.42)+.10*sin(m.y*.33-uT*1.4)),floor(m.y*.05-uT*.12),2.));
   c=a>.35?vec3(.015,.40,.47):a>-.5?vec3(.008,.27,.38):vec3(.005,.17,.29);if(b<.085)c=b<.028&&r>.35?vec3(.62,1.,.94):vec3(.05,.64,.66);
   if(uSpi<1.){vec3 d=a>.35?vec3(.07,.36,.50):a>-.5?vec3(.05,.28,.42):vec3(.035,.21,.34);if(b<.085)d=b<.028&&r>.35?vec3(.85,.97,1.):vec3(.16,.50,.64);c=mix(d,c,uSpi);}em=1.;}
  else if(K==22.){near=1.-smoothstep(25.,70.,dist);if(c.b>c.r*1.05){float l=dot(c,vec3(.3,.5,.2));c=mix(mix(vec3(l),c,.3)*.72,c,uSpi);ge=uSpi;}}
  else if(K==28.){near=1.-smoothstep(25.,70.,dist);c=mix(c.g>.25?vec3(.55,.33,.14):c.r>.4?vec3(.56,.09,.05):vec3(.36,.15,.07),c,uSpi);ge=uSpi;}
  else if(K==29.){near=1.-smoothstep(25.,70.,dist);c=mix(vec3(.74,.64,.46),c,uSpi);ge=uSpi;}
  else if(K==30.){near=1.-smoothstep(25.,70.,dist);float l=dot(c,vec3(.3,.5,.2));c=mix(vec3(.05,.17,.035)+l*vec3(.17,.36,.05),c,uSpi);ge=uSpi;}
  else if(K==32.){near=1.-smoothstep(25.,70.,dist);ge=uSpi;}
  else if(K==23.){float e=clamp(vU.x,0.,1.);vec2 m=wp.xz*vec2(.050,.105);m+=vec2(sin(wp.z*.09+uT*.5),cos(wp.x*.05+uT*.42))*.24;vec3 v=vor(m);float n=near=1.-smoothstep(120.,520.,dist);
   c=mix(vec3(.02,.24,.58),vec3(.05,.50,.72),e);c*=v.y>.6?1.16:v.y<.22?.88:1.;if(v.x<.05*n+.012&&v.z>.42)c=mix(c,vec3(.62,.92,1.),.8);vec2 k=wp.xz*vec2(.35,.6);float g=h3(vec3(floor(k),floor(uT*1.6)));if(g>.97&&length((fract(k)-.5)*vec2(1.,1.6))<.2)c=vec3(1.);if(e>.935+.05*sin(wp.x*.5+uT*1.3)+.04*sin(wp.z*.7-uT))c=vec3(.88,1.,1.);}
  else if(K==24.){if(uSpi<.02||h3(vec3(floor(vU.y*.5),floor(vU.x*4.),1.))>uSpi*1.05)discard;float f=fract(vU.y*.11-uT*.22+vU.x*.5);c=mix(c,vec3(.85,1.,1.),step(.72,f));if(vU.x<0.&&fract(vU.y*.55+uT*.12)>.52+.3*sin(vU.y*.13))discard;em=1.;}
  else if(K==25.){near=1.-smoothstep(160.,520.,dist);float g=fract(vU.y*7.+.35*sin(vU.x*23.)+.2*sin(vU.x*61.+vU.y*9.)),l=floor(vU.y*7.+.35*sin(vU.x*23.));c*=g<.22?.72:g>.7?1.14:1.;mark=step(g,.07)*step(.35,h3(vec3(l,floor(vU.x*9.),4.)));float t=normalize(wn).y+.22*sin(wp.x*.7+wp.y*.4)*sin(wp.z*.8);if(t>.52){c=t>.72?vec3(.12,.36,.17):vec3(.07,.25,.14);mark=0.;}}
  else if(K==26.){near=1.-smoothstep(60.,170.,dist);float t=normalize(wn).y+.18*sin(wp.x*1.1+1.)*sin(wp.z*.9);vec3 v=vor((an.y>.7?wp.xz:q)*.38+vec2(0.,wp.y*.05));c*=v.y>.66?.84:v.y<.2?1.1:1.;mark=(1.-step(.05,v.x))*.8;if(t>.60){c=t>.76?vec3(.11,.35,.18):vec3(.06,.24,.15);mark=0.;}}
  else if(K==27.){vec3 v=vor(vU*vec2(9.,.09)+vec2(0.,-uT*.13));c=v.x<.12?vec3(1.,.93,.55):v.y>.55?vec3(1.,.62,.12):vec3(1.,.48,.05);c=mix(v.x<.12?vec3(.15,.09,.05):v.y>.55?vec3(.30,.19,.10):vec3(.24,.15,.08),c,uSpi);em=step(.3,uSpi);}
 }
 c=mix(c,(dot(c,vec3(.35,.45,.2))*.75+.12)*vec3(1.45,.98,.5)+c*.12,uGold*(K==4.||K==8.?1.:.45)*step(K,8.5));
 c=mix(c,uInk,mark*near*(1.-em)*(K==4.||K==8.?.5:.72));
 diffuseColor.rgb=c;`).replace('#include <opaque_fragment>',`
 float lit=dot(reflectedLight.directDiffuse,vec3(.33))/max(dot(diffuseColor.rgb,vec3(.33)),.02)/uSun;
 vec2 hq=gl_FragCoord.xy/uPx;float ln=step(.72,fract((hq.x+hq.y)/8.));
 outgoingLight=mix(outgoingLight,uInk,ln*uHatch*(1.-smoothstep(.2,.3,lit))*.75*(1.-.75*smoothstep(60.,260.,dist)));
 if(K==5.){float bar=vU.x>-9.?max(step(abs(vU.x),.05),step(.93,fract(vU.y*1.3+.2))):0.;outgoingLight=mix(diffuseColor.rgb*mix(.5,1.35,min(1.,uGlow)),uInk,bar*.85*step(dist,90.));}
 if(em>.5||K==7.||K==9.)outgoingLight=diffuseColor.rgb*(K>20.5||K==4.?mix(.82,1.18,min(1.,uGlow)):1.08);
 if(K==22.||K>27.5)outgoingLight=mix(outgoingLight,diffuseColor.rgb*mix(.80,1.06,smoothstep(.2,.3,lit)),(.30+.62*min(1.,uGlow))*ge);
 if(K==12.)outgoingLight=diffuseColor.rgb*mix(.72,1.25,min(1.,uGlow));
 if(K==10.){vec3 vN=normalize(normal),vV=normalize(vViewPosition);float f=dot(vN,vV);
#if NUM_DIR_LIGHTS>0
 float s=dot(reflect(-directionalLights[0].direction,vN),vV);outgoingLight=mix(outgoingLight,vec3(1.,.95,.66)*min(1.,uSun+.25),.7*step(.9,s));outgoingLight*=1.+.22*step(.42,s)*step(s,.56);
#endif
 outgoingLight*=mix(.72,1.,step(.3,f));}
 if(K==6.)outgoingLight=mix(outgoingLight,diffuseColor.rgb*(.55+.45*min(1.,uSun)),.6);
 if(uMist>.004)outgoingLight=mix(outgoingLight,uMistC,mist(dist)*(1.-.62*max(em,step(K,22.5)*step(21.5,K))));
 #include <opaque_fragment>`)};
const inkM=new T.MeshBasicMaterial({side:T.BackSide});inkM.color=now.ink;inkM.onBeforeCompile=s=>{Object.assign(s.uniforms,{uW:U.w,uRes:U.res,uMist:U.mist,uMistC:U.mistC,uMistY:U.mistY,uMT:U.time});s.fragmentShader='varying float vMz;\n'+MIST+s.fragmentShader.replace('#include <opaque_fragment>','if(uMist>.004)outgoingLight=mix(outgoingLight,uMistC,mist(vMz));\n#include <opaque_fragment>');s.vertexShader='uniform float uMistY;varying float vMh,vMz;varying vec2 vMp;uniform float uW;uniform vec2 uRes;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 ${MISTV}vMz=-mvPosition.z;vec3 nn=normal;float sheet=abs(length(normal)-1.)>.4?1.:0.;
 #ifdef USE_SKINNING
 nn=objectNormal;
 #endif
 #ifdef USE_INSTANCING
 nn=mat3(instanceMatrix)*nn;
 #endif
 vec4 cn=projectionMatrix*modelViewMatrix*vec4(nn,0.);gl_Position.xy+=normalize(cn.xy+1e-5)*(length(normal)<.5?0.:uW)*2./uRes*mix(min(gl_Position.w,26.),gl_Position.w,.12);
 if(sheet>0.){float zz=mvPosition.z*1.002-.012;gl_Position.z=(projectionMatrix[2][2]*zz+projectionMatrix[3][2])/(-zz)*gl_Position.w;}`)};

export {TOWNLOOK,R,S,cam,sun,amb,ramp,U,NOISE,mat,inkM};
