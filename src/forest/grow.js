/* Plants everything, then hands the town its random numbers back */
import {pick,rnd,rr,reseed} from '../world/palette.js';
import {old} from './index.js';
import {TRAILS,HOLLOW,hush} from '../world/wild.js';
import {clearGrove} from './grove.js';
import {finishFlocks} from './flock.js';
import {glow} from './shapes.js';
import {growAll,shroom,fiddle,fernF,fernG,bells,tuft,boulder,CAPS} from './flora.js';
import {finishGlows} from './spirits.js';

hush(true);const put=growAll(),line=TRAILS.slice(1).flat(),near={path:.55,line};
put(shroom,520,(x,y,z,s,c)=>{if(rnd()<.45)glow(x,y+1.2*s,z,3.2*s,c,.6)},2.2,CAPS,.45,1.25,near);
put(fiddle,560,(x,y,z,s,c)=>{if(rnd()<.3)glow(x,y+1.8*s,z,3*s,c,.45)},1.6,['#3fe8f0','#58f0e0','#ff7ad8','#7ab0ff'],.7,1.5,near);
put(fernG,340,null,1,['#38d8e0','#4ab8ff','#58f0c8'],.8,1.7,near);
put(fernF,1500,null,.8,['#1f7a4a','#2a8f58','#1a6a50','#2f9a4a'],.7,1.9,{path:.5,line});
put(bells,900,null,.5,['#7fe8ff','#d8a8ff','#fff0a8','#ff9ad8'],.8,1.8,{path:.7,line});
put(tuft,3200,null,.2,['#2a9a5a','#1f8a60','#38a858'],.9,2,{path:.6,line,d:.05});
put(boulder,420,null,1.4,['#ffffff','#e8f4f0'],.5,2,{path:.3,line});
hush(false);clearGrove();finishFlocks();finishGlows();reseed(old);
