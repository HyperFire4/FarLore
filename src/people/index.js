/* The townspeople of the first town: made once, and from then on part of that place like its ships and spirits */
import {H} from '../world/land.js';
import {spec} from '../world/region.js';
import {ground} from '../world/walk.js';
import {build,draw} from './crowd.js';
import {live,onGround,refresh,change} from './life.js';
import {settle} from './town.js';
import {embark} from './voyage.js';
import {ROLE} from './roles.js';
import {words} from './speech.js';

const town=spec('town'),update=town.update;
build();settle();
embark((part,pack)=>part==='sailor'?ROLE.sailor():ROLE.travel(undefined,pack?'bag':undefined));
/* the first time from above, so that those on a bridge stand on it */
onGround((x,z,y)=>ground(x,z,y===null?H(x,z)+4:y));refresh();
town.update=(dt,c)=>{change('town');update(dt,c);live(dt);draw(dt);words(dt)};
