/* The sculpted creatures and colossal monuments, packed in works.bin by tools/works. Read once, when the kingdom is first opened */
import {sculpts} from '../world/sculpt.js';

export const{load:loadWorks,creature,raise,raiseAll,free:freeWorks}=sculpts(new URL('./works.bin',import.meta.url));
